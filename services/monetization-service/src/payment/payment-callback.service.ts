import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderService } from '../order/order.service';
import { PaymentGatewayService } from './payment-gateway.service';
import { DonationService } from '../donation/donation.service';

/**
 * 支付回调处理服务
 * 负责验证签名、处理支付结果、更新订单状态和用户权益
 */
@Injectable()
export class PaymentCallbackService {
  private readonly logger = new Logger(PaymentCallbackService.name);
  private readonly processedCallbacks = new Set<string>(); // 简单的幂等性缓存

  constructor(
    private readonly prisma: PrismaService,
    private readonly orderService: OrderService,
    private readonly paymentGateway: PaymentGatewayService,
    private readonly donationService: DonationService,
  ) {}

  /**
   * 验证微信支付回调签名
   */
  async verifyWechatCallback(signature: string, data: any): Promise<boolean> {
    return this.paymentGateway.verifyPaymentCallback('WECHAT_PAY', signature, data);
  }

  /**
   * 验证支付宝回调签名
   */
  async verifyAlipayCallback(signature: string, data: any): Promise<boolean> {
    return this.paymentGateway.verifyPaymentCallback('ALIPAY', signature, data);
  }

  /**
   * 处理微信支付回调
   */
  async processWechatCallback(rawData: any): Promise<void> {
    const callbackData = this.paymentGateway.parsePaymentCallback('WECHAT_PAY', rawData);
    await this.processPaymentCallback(callbackData);
  }

  /**
   * 处理支付宝回调
   */
  async processAlipayCallback(rawData: any): Promise<void> {
    const callbackData = this.paymentGateway.parsePaymentCallback('ALIPAY', rawData);
    await this.processPaymentCallback(callbackData);
  }

  /**
   * 统一处理支付回调
   * 使用数据库事务确保原子性
   */
  private async processPaymentCallback(callbackData: any): Promise<void> {
    const { externalOrderId, externalTransactionId, amount, status, rawData } = callbackData;

    // 幂等性检查：防止重复处理
    if (this.processedCallbacks.has(externalTransactionId)) {
      this.logger.warn(`回调已处理，跳过: ${externalTransactionId}`);
      return;
    }

    // 查询订单
    const order = await this.orderService.findByExternalOrderId(externalOrderId);
    if (!order) {
      throw new BadRequestException(`订单不存在: ${externalOrderId}`);
    }

    // 检查订单状态
    if (order.status !== 'PENDING') {
      this.logger.warn(`订单状态不是待支付，跳过处理: ${order.id}, 当前状态: ${order.status}`);
      return;
    }

    // 验证金额
    if (Math.abs(Number(order.amount) - amount) > 0.01) {
      throw new BadRequestException(
        `订单金额不匹配: 预期 ${order.amount}, 实际 ${amount}`,
      );
    }

    // 处理支付结果
    if (status === 'SUCCESS') {
      await this.handleSuccessfulPayment(order, externalTransactionId, rawData);
    } else {
      await this.handleFailedPayment(order, rawData);
    }

    // 标记为已处理
    this.processedCallbacks.add(externalTransactionId);

    // 定期清理缓存（避免内存泄漏）
    if (this.processedCallbacks.size > 10000) {
      this.processedCallbacks.clear();
    }
  }

  /**
   * 处理打赏支付回调
   */
  async processDonationCallback(callbackData: any): Promise<void> {
    const { externalOrderId, externalTransactionId, amount, status, rawData } = callbackData;

    // 幂等性检查
    if (this.processedCallbacks.has(externalTransactionId)) {
      this.logger.warn(`打赏回调已处理，跳过: ${externalTransactionId}`);
      return;
    }

    // 查询打赏记录
    const donation = await this.donationService.findByExternalOrderId(externalOrderId);
    if (!donation) {
      throw new BadRequestException(`打赏记录不存在: ${externalOrderId}`);
    }

    // 检查状态
    if (donation.status !== 'PENDING') {
      this.logger.warn(`打赏状态不是待支付，跳过: ${donation.id}, 当前状态: ${donation.status}`);
      return;
    }

    // 验证金额
    if (Math.abs(Number(donation.amount) - amount) > 0.01) {
      throw new BadRequestException(
        `打赏金额不匹配: 预期 ${donation.amount}, 实际 ${amount}`,
      );
    }

    // 处理支付结果
    if (status === 'SUCCESS') {
      await this.handleSuccessfulDonation(donation, externalTransactionId, rawData);
    } else {
      await this.handleFailedDonation(donation, rawData);
    }

    // 标记为已处理
    this.processedCallbacks.add(externalTransactionId);
  }

  /**
   * 处理打赏支付成功
   */
  private async handleSuccessfulDonation(
    donation: any,
    externalTransactionId: string,
    gatewayResponse: any,
  ): Promise<void> {
    this.logger.log(`处理打赏支付成功: ${donation.id}, 交易号 ${externalTransactionId}`);

    await this.prisma.$transaction(async (tx: any) => {
      // 更新打赏状态
      await tx.donation.update({
        where: { id: donation.id },
        data: {
          status: 'PAID',
          externalTransactionId,
        },
      });

      // 创建交易记录
      await tx.transaction.create({
        data: {
          orderId: donation.id,
          externalTransactionId,
          paymentGateway: donation.paymentMethod,
          amount: donation.amount,
          gatewayResponse,
        },
      });

      this.logger.log(`✅ 打赏支付成功: ${donation.id}`);
    });
  }

  /**
   * 处理打赏支付失败
   */
  private async handleFailedDonation(donation: any, gatewayResponse: any): Promise<void> {
    this.logger.warn(`打赏支付失败: ${donation.id}`);

    await this.prisma.donation.update({
      where: { id: donation.id },
      data: {
        status: 'FAILED',
      },
    });
  }

  /**
   * 处理支付成功
   * 使用事务确保订单状态和用户权益的原子性更新
   */
  private async handleSuccessfulPayment(
    order: any,
    externalTransactionId: string,
    gatewayResponse: any,
  ): Promise<void> {
    this.logger.log(`处理支付成功: 订单 ${order.id}, 交易号 ${externalTransactionId}`);

    await this.prisma.$transaction(async (tx: any) => {
      // 1. 更新订单状态为已支付
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'PAID' },
      });

      // 2. 创建交易记录
      await tx.transaction.create({
        data: {
          orderId: order.id,
          externalTransactionId,
          paymentGateway: order.paymentMethod,
          amount: order.amount,
          gatewayResponse,
        },
      });

      this.logger.log(`✅ 订单支付成功: ${order.id}`);
    });
  }

  /**
   * 处理支付失败
   */
  private async handleFailedPayment(order: any, gatewayResponse: any): Promise<void> {
    this.logger.warn(`支付失败: 订单 ${order.id}`);

    await this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'CANCELLED',
        metadata: {
          ...order.metadata,
          failureReason: gatewayResponse,
        },
      },
    });
  }
}
