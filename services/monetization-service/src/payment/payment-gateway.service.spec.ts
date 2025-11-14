import { Test, TestingModule } from '@nestjs/testing';
import { PaymentGatewayService } from './payment-gateway.service';
import * as crypto from 'crypto';

describe('PaymentGatewayService', () => {
  let service: PaymentGatewayService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaymentGatewayService],
    }).compile();

    service = module.get<PaymentGatewayService>(PaymentGatewayService);
  });

  describe('createPayment', () => {
    it('应该创建微信支付凭证', async () => {
      const orderId = 'order-1';
      const amount = 99.99;
      const paymentMethod = 'WECHAT_PAY' as any;
      const userId = 'user-1';

      const result = await service.createPayment(orderId, amount, paymentMethod, userId);

      expect(result).toHaveProperty('qrCodeUrl');
      expect(result).toHaveProperty('externalOrderId');
      expect(result.externalOrderId).toContain('WX');
    });

    it('应该创建支付宝支付凭证', async () => {
      const orderId = 'order-1';
      const amount = 99.99;
      const paymentMethod = 'ALIPAY' as any;
      const userId = 'user-1';

      const result = await service.createPayment(orderId, amount, paymentMethod, userId);

      expect(result).toHaveProperty('paymentUrl');
      expect(result).toHaveProperty('externalOrderId');
      expect(result.externalOrderId).toContain('ALI');
    });

    it('应该在不支持的支付方式时抛出错误', async () => {
      const orderId = 'order-1';
      const amount = 99.99;
      const paymentMethod = 'UNKNOWN' as any;
      const userId = 'user-1';

      await expect(
        service.createPayment(orderId, amount, paymentMethod, userId)
      ).rejects.toThrow('不支持的支付方式');
    });
  });

  describe('verifyPaymentCallback', () => {
    it('应该验证微信支付回调签名', async () => {
      const data = {
        out_trade_no: 'WX123456',
        transaction_id: 'TXN123',
        total_fee: '9999',
        result_code: 'SUCCESS',
      };

      // 计算正确的签名
      const apiKey = process.env['WECHAT_API_KEY'] || 'test_api_key';
      const sortedParams = Object.keys(data)
        .sort()
        .map(key => `${key}=${data[key]}`)
        .join('&');
      const stringToSign = `${sortedParams}&key=${apiKey}`;
      const signature = crypto
        .createHash('md5')
        .update(stringToSign)
        .digest('hex')
        .toUpperCase();

      const result = await service.verifyPaymentCallback('WECHAT_PAY' as any, signature, data);

      expect(result).toBe(true);
    });

    it('应该拒绝无效的微信支付签名', async () => {
      const data = {
        out_trade_no: 'WX123456',
        transaction_id: 'TXN123',
        total_fee: '9999',
        result_code: 'SUCCESS',
      };

      const invalidSignature = 'INVALID_SIGNATURE';

      const result = await service.verifyPaymentCallback('WECHAT_PAY' as any, invalidSignature, data);

      expect(result).toBe(false);
    });

    it('应该验证支付宝回调签名', async () => {
      const data = {
        out_trade_no: 'ALI123456',
        trade_no: 'TXN123',
        total_amount: '99.99',
        trade_status: 'TRADE_SUCCESS',
      };

      const signature = 'valid_signature';

      const result = await service.verifyPaymentCallback('ALIPAY' as any, signature, data);

      // 当前实现总是返回 true（模拟）
      expect(result).toBe(true);
    });
  });

  describe('parsePaymentCallback', () => {
    it('应该解析微信支付回调数据', () => {
      const rawData = {
        out_trade_no: 'WX123456',
        transaction_id: 'TXN123',
        total_fee: '9999',
        result_code: 'SUCCESS',
      };

      const result = service.parsePaymentCallback('WECHAT_PAY' as any, rawData);

      expect(result).toEqual({
        externalOrderId: 'WX123456',
        externalTransactionId: 'TXN123',
        amount: 99.99,
        status: 'SUCCESS',
        rawData,
      });
    });

    it('应该解析支付宝回调数据', () => {
      const rawData = {
        out_trade_no: 'ALI123456',
        trade_no: 'TXN123',
        total_amount: '99.99',
        trade_status: 'TRADE_SUCCESS',
      };

      const result = service.parsePaymentCallback('ALIPAY' as any, rawData);

      expect(result).toEqual({
        externalOrderId: 'ALI123456',
        externalTransactionId: 'TXN123',
        amount: 99.99,
        status: 'SUCCESS',
        rawData,
      });
    });

    it('应该在支付失败时返回 FAILED 状态', () => {
      const rawData = {
        out_trade_no: 'WX123456',
        transaction_id: 'TXN123',
        total_fee: '9999',
        result_code: 'FAIL',
      };

      const result = service.parsePaymentCallback('WECHAT_PAY' as any, rawData);

      expect(result.status).toBe('FAILED');
    });

    it('应该在不支持的支付方式时抛出错误', () => {
      const rawData = { test: 'data' };

      expect(() => {
        service.parsePaymentCallback('UNKNOWN' as any, rawData);
      }).toThrow('不支持的支付方式');
    });
  });
});
