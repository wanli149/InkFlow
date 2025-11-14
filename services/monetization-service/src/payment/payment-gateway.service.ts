import { Injectable } from '@nestjs/common';
import { PaymentMethod } from '../../node_modules/.prisma/monetization-client';
import * as crypto from 'crypto';

export interface PaymentCredentials {
  paymentUrl?: string;
  qrCodeUrl?: string;
  externalOrderId: string;
}

export interface PaymentCallbackData {
  externalOrderId: string;
  externalTransactionId: string;
  amount: number;
  status: 'SUCCESS' | 'FAILED';
  rawData: any;
}

@Injectable()
export class PaymentGatewayService {
  /**
   * 创建支付凭证（支付链接/二维码）
   */
  async createPayment(
    orderId: string,
    amount: number,
    paymentMethod: PaymentMethod,
    userId: string,
  ): Promise<PaymentCredentials> {
    switch (paymentMethod) {
      case 'WECHAT_PAY':
        return this.createWechatPayment(orderId, amount, userId);
      case 'ALIPAY':
        return this.createAlipayPayment(orderId, amount, userId);
      default:
        throw new Error(`不支持的支付方式: ${paymentMethod}`);
    }
  }

  /**
   * 验证支付回调签名
   */
  async verifyPaymentCallback(
    paymentMethod: PaymentMethod,
    signature: string,
    data: any,
  ): Promise<boolean> {
    switch (paymentMethod) {
      case 'WECHAT_PAY':
        return this.verifyWechatSignature(signature, data);
      case 'ALIPAY':
        return this.verifyAlipaySignature(signature, data);
      default:
        return false;
    }
  }

  /**
   * 解析支付回调数据
   */
  parsePaymentCallback(
    paymentMethod: PaymentMethod,
    rawData: any,
  ): PaymentCallbackData {
    switch (paymentMethod) {
      case 'WECHAT_PAY':
        return this.parseWechatCallback(rawData);
      case 'ALIPAY':
        return this.parseAlipayCallback(rawData);
      default:
        throw new Error(`不支持的支付方式: ${paymentMethod}`);
    }
  }

  // ==================== 微信支付实现 ====================

  private async createWechatPayment(
    orderId: string,
    amount: number,
    userId: string,
  ): Promise<PaymentCredentials> {
    // TODO: 集成真实的微信支付 SDK
    // 这里是模拟实现，实际应该调用微信支付 API
    
    const appId = process.env['WECHAT_APP_ID'] || 'wx_test_app_id';
    const mchId = process.env['WECHAT_MCH_ID'] || 'test_mch_id';
    const externalOrderId = `WX${Date.now()}${orderId.slice(0, 8)}`;
    
    // 模拟生成支付二维码 URL
    const qrCodeUrl = `weixin://wxpay/bizpayurl?pr=${externalOrderId}`;
    
    console.log(`📱 创建微信支付订单: ${externalOrderId}, 金额: ¥${amount}`);
    
    return {
      qrCodeUrl,
      externalOrderId,
    };
  }

  private verifyWechatSignature(signature: string, data: any): boolean {
    // TODO: 实现真实的微信支付签名验证
    // 这里是模拟实现
    
    const apiKey = process.env['WECHAT_API_KEY'] || 'test_api_key';
    
    // 微信支付签名算法：MD5(参数排序后拼接 + key)
    const sortedParams = Object.keys(data)
      .filter(key => key !== 'sign' && data[key])
      .sort()
      .map(key => `${key}=${data[key]}`)
      .join('&');
    
    const stringToSign = `${sortedParams}&key=${apiKey}`;
    const calculatedSign = crypto
      .createHash('md5')
      .update(stringToSign)
      .digest('hex')
      .toUpperCase();
    
    return calculatedSign === signature;
  }

  private parseWechatCallback(rawData: any): PaymentCallbackData {
    return {
      externalOrderId: rawData.out_trade_no,
      externalTransactionId: rawData.transaction_id,
      amount: parseFloat(rawData.total_fee) / 100, // 微信支付金额单位是分
      status: rawData.result_code === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
      rawData,
    };
  }

  // ==================== 支付宝实现 ====================

  private async createAlipayPayment(
    orderId: string,
    amount: number,
    userId: string,
  ): Promise<PaymentCredentials> {
    // TODO: 集成真实的支付宝 SDK
    // 这里是模拟实现
    
    const appId = process.env['ALIPAY_APP_ID'] || 'alipay_test_app_id';
    const externalOrderId = `ALI${Date.now()}${orderId.slice(0, 8)}`;
    
    // 模拟生成支付宝支付链接
    const paymentUrl = `https://openapi.alipay.com/gateway.do?out_trade_no=${externalOrderId}&total_amount=${amount}`;
    
    console.log(`💳 创建支付宝订单: ${externalOrderId}, 金额: ¥${amount}`);
    
    return {
      paymentUrl,
      externalOrderId,
    };
  }

  private verifyAlipaySignature(signature: string, data: any): boolean {
    // TODO: 实现真实的支付宝签名验证
    // 这里是模拟实现
    
    const publicKey = process.env['ALIPAY_PUBLIC_KEY'] || 'test_public_key';
    
    // 支付宝使用 RSA2 签名算法
    // 实际应该使用支付宝提供的 SDK 进行验证
    
    return true; // 模拟验证通过
  }

  private parseAlipayCallback(rawData: any): PaymentCallbackData {
    return {
      externalOrderId: rawData.out_trade_no,
      externalTransactionId: rawData.trade_no,
      amount: parseFloat(rawData.total_amount),
      status: rawData.trade_status === 'TRADE_SUCCESS' ? 'SUCCESS' : 'FAILED',
      rawData,
    };
  }
}
