import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Donation, DonationStatus } from './entities/donation.entity';
import { CreateDonationInput } from './dto/create-donation.input';
import { PaymentGatewayService } from '../payment/payment-gateway.service';

@Injectable()
export class DonationService {
  constructor(
    private prisma: PrismaService,
    private paymentGateway: PaymentGatewayService,
  ) {}

  /**
   * 创建打赏订单
   */
  async create(input: CreateDonationInput, userId: string): Promise<Donation & { paymentUrl?: string | null; qrCodeUrl?: string | null }> {
    // 验证金额
    if (input.amount < 1 || input.amount > 10000) {
      throw new BadRequestException('打赏金额必须在 1-10000 元之间');
    }

    // 创建打赏记录
    const donation = await this.prisma.donation.create({
      data: {
        postId: input.postId,
        userId,
        amount: input.amount,
        message: input.message || null,
        paymentMethod: input.paymentMethod,
        status: DonationStatus.PENDING,
      },
    });

    // 调用支付网关生成支付凭证
    try {
      const paymentCredentials = await this.paymentGateway.createPayment(
        donation.id,
        input.amount,
        input.paymentMethod,
        userId,
      );

      // 更新打赏记录的外部订单ID
      await this.prisma.donation.update({
        where: { id: donation.id },
        data: {
          externalOrderId: paymentCredentials.externalOrderId,
        },
      });

      // 返回打赏记录和支付凭证
      return {
        ...this.mapToEntity(donation),
        paymentUrl: paymentCredentials.paymentUrl || null,
        qrCodeUrl: paymentCredentials.qrCodeUrl || null,
      };
    } catch (error) {
      // 如果支付接口调用失败，标记为失败状态
      await this.prisma.donation.update({
        where: { id: donation.id },
        data: { status: DonationStatus.FAILED },
      });
      throw error;
    }
  }

  /**
   * 获取文章的打赏列表
   */
  async findByPostId(postId: string, limit: number = 10): Promise<Donation[]> {
    const donations = await this.prisma.donation.findMany({
      where: {
        postId,
        status: DonationStatus.PAID,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return donations.map((d: any) => this.mapToEntity(d));
  }

  /**
   * 获取用户的打赏记录
   */
  async findByUserId(userId: string, limit: number = 10): Promise<Donation[]> {
    const donations = await this.prisma.donation.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return donations.map((d: any) => this.mapToEntity(d));
  }

  /**
   * 根据 ID 获取打赏记录
   */
  async findById(id: string): Promise<Donation | null> {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
    });

    if (!donation) {
      return null;
    }

    return this.mapToEntity(donation);
  }

  /**
   * 更新打赏状态（支付回调使用）
   */
  async updateStatus(
    id: string,
    status: DonationStatus,
    transactionId?: string,
  ): Promise<Donation> {
    const donation = await this.prisma.donation.update({
      where: { id },
      data: {
        status,
        ...(transactionId && { transactionId }),
      },
    });

    return this.mapToEntity(donation);
  }

  /**
   * 获取文章的打赏统计
   */
  async getPostDonationStats(postId: string): Promise<{
    totalAmount: number;
    totalCount: number;
  }> {
    const result = await this.prisma.donation.aggregate({
      where: {
        postId,
        status: DonationStatus.PAID,
      },
      _sum: {
        amount: true,
      },
      _count: true,
    });

    return {
      totalAmount: Number(result._sum.amount || 0),
      totalCount: result._count,
    };
  }

  /**
   * 根据外部订单ID查找打赏记录
   */
  async findByExternalOrderId(externalOrderId: string): Promise<Donation | null> {
    const donation = await this.prisma.donation.findFirst({
      where: { externalOrderId },
    });

    if (!donation) {
      return null;
    }

    return this.mapToEntity(donation);
  }

  /**
   * 映射为实体
   */
  private mapToEntity(donation: any): Donation {
    return {
      id: donation.id,
      postId: donation.postId,
      userId: donation.userId,
      amount: Number(donation.amount),
      message: donation.message,
      status: donation.status as DonationStatus,
      paymentMethod: donation.paymentMethod,
      transactionId: donation.transactionId,
      externalOrderId: donation.externalOrderId,
      createdAt: donation.createdAt,
      updatedAt: donation.updatedAt,
    };
  }
}
