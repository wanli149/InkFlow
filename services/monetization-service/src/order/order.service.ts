import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentGatewayService } from '../payment/payment-gateway.service';
import { OrderStateService } from './order-state.service';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentGateway: PaymentGatewayService,
    private readonly orderState: OrderStateService,
  ) {}

  /**
   * 创建订单
   */
  async createOrder(
    userId: string,
    amount: number,
    paymentMethod: any,
    metadata?: any,
  ): Promise<any> {
    // 验证金额
    if (amount <= 0) {
      throw new BadRequestException('订单金额必须大于 0');
    }

    // 创建订单
    const order = await this.prisma.order.create({
      data: {
        userId,
        amount,
        paymentMethod,
        status: 'PENDING',
        metadata: metadata || {},
      },
    });

    // 生成支付凭证
    const paymentCredentials = await this.paymentGateway.createPayment(
      order.id,
      amount,
      paymentMethod,
      userId,
    );

    // 更新订单的支付信息
    const updatedOrder = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        paymentUrl: paymentCredentials.paymentUrl || paymentCredentials.qrCodeUrl || null,
        externalOrderId: paymentCredentials.externalOrderId,
      },
    });

    this.logger.log(`创建订单成功: ${order.id}, 外部订单号: ${paymentCredentials.externalOrderId}`);

    return updatedOrder;
  }

  /**
   * 根据 ID 查询订单
   */
  async findById(orderId: string): Promise<any> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`订单不存在: ${orderId}`);
    }

    return order;
  }

  /**
   * 根据外部订单号查询订单
   */
  async findByExternalOrderId(externalOrderId: string): Promise<any | null> {
    return this.prisma.order.findUnique({
      where: { externalOrderId },
    });
  }

  /**
   * 查询用户的订单列表
   */
  async findByUserId(
    userId: string,
    options?: {
      status?: any;
      skip?: number;
      take?: number;
    },
  ): Promise<any[]> {
    const where: any = {
      userId,
      ...(options?.status && { status: options.status }),
    };

    const query: any = {
      where,
      orderBy: { createdAt: 'desc' },
    };
    
    if (options?.skip !== undefined) {
      query.skip = options.skip;
    }
    
    if (options?.take !== undefined) {
      query.take = options.take;
    }
    
    return this.prisma.order.findMany(query);
  }

  /**
   * 查询所有订单（管理员专用）
   */
  async findAll(
    options?: {
      status?: any;
      skip?: number;
      take?: number;
    },
  ): Promise<any[]> {
    const where: any = {
      ...(options?.status && { status: options.status }),
    };

    const query: any = {
      where,
      orderBy: { createdAt: 'desc' },
    };
    
    if (options?.skip !== undefined) {
      query.skip = options.skip;
    }
    
    if (options?.take !== undefined) {
      query.take = options.take;
    }
    
    return this.prisma.order.findMany(query);
  }

  /**
   * 更新订单状态
   */
  async updateStatus(
    orderId: string,
    newStatus: any,
  ): Promise<any> {
    const order = await this.findById(orderId);

    // 验证状态转换是否合法
    this.orderState.validateTransition(order.status, newStatus);

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus },
    });
  }

  /**
   * 取消订单
   */
  async cancelOrder(orderId: string): Promise<any> {
    const order = await this.findById(orderId);

    if (!this.orderState.canTransition(order.status, 'CANCELLED')) {
      throw new BadRequestException('该订单不能被取消');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    });
  }

  /**
   * 标记订单为已支付
   */
  async markAsPaid(
    orderId: string,
    externalTransactionId: string,
    gatewayResponse: any,
  ): Promise<any> {
    const order = await this.findById(orderId);

    if (!this.orderState.canPay(order.status)) {
      throw new BadRequestException('该订单不能被支付');
    }

    // 使用事务确保订单和交易记录的原子性更新
    return this.prisma.$transaction(async (tx: any) => {
      // 更新订单状态
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: 'PAID' },
      });

      // 创建交易记录
      await tx.transaction.create({
        data: {
          orderId,
          externalTransactionId,
          paymentGateway: order.paymentMethod,
          amount: order.amount,
          gatewayResponse,
        },
      });

      this.logger.log(`订单支付成功: ${orderId}, 交易号: ${externalTransactionId}`);

      return updatedOrder;
    });
  }

  /**
   * 获取订单统计信息
   */
  async getOrderStats(userId: string) {
    const [total, paid, pending] = await Promise.all([
      this.prisma.order.count({ where: { userId } }),
      this.prisma.order.count({ where: { userId, status: 'PAID' } }),
      this.prisma.order.count({ where: { userId, status: 'PENDING' } }),
    ]);

    const totalAmount = await this.prisma.order.aggregate({
      where: { userId, status: 'PAID' },
      _sum: { amount: true },
    });

    return {
      total,
      paid,
      pending,
      totalAmount: totalAmount._sum.amount ? Number(totalAmount._sum.amount) : 0,
    };
  }
}
