import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PointsTransactionType } from '@inkflow/shared-types';

@Injectable()
export class PointsService {
  constructor(private prisma: PrismaService) {}

  /**
   * 记录积分交易
   * 这是 Monetization Service 提供给其他服务的核心方法
   */
  async recordTransaction(
    userId: string,
    type: PointsTransactionType,
    amount: number,
    balance: number,
    reason: string,
    relatedOrderId?: string,
  ) {
    return await this.prisma.pointsTransaction.create({
      data: {
        userId,
        type,
        amount,
        balance,
        reason,
        relatedOrderId,
      },
    });
  }

  /**
   * 获取用户积分交易历史
   */
  async getUserTransactions(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ) {
    const transactions = await this.prisma.pointsTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await this.prisma.pointsTransaction.count({
      where: { userId },
    });

    return {
      transactions,
      total,
      hasMore: offset + limit < total,
    };
  }

  /**
   * 获取积分套餐列表
   */
  async getPointsPackages() {
    return await this.prisma.pointsPackage.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  /**
   * 获取单个积分套餐
   */
  async getPointsPackage(id: string) {
    const pkg = await this.prisma.pointsPackage.findUnique({
      where: { id },
    });

    if (!pkg) {
      throw new NotFoundException('积分套餐不存在');
    }

    return pkg;
  }

  /**
   * 创建积分套餐（管理员）
   */
  async createPointsPackage(data: {
    name: string;
    points: number;
    price: number;
    bonus?: number;
    description?: string;
    sortOrder?: number;
  }) {
    return await this.prisma.pointsPackage.create({
      data: {
        name: data.name,
        points: data.points,
        price: data.price,
        bonus: data.bonus || 0,
        description: data.description,
        sortOrder: data.sortOrder || 0,
        isActive: true,
      },
    });
  }

  /**
   * 更新积分套餐（管理员）
   */
  async updatePointsPackage(
    id: string,
    data: {
      name?: string;
      points?: number;
      price?: number;
      bonus?: number;
      description?: string;
      sortOrder?: number;
      isActive?: boolean;
    },
  ) {
    const pkg = await this.prisma.pointsPackage.findUnique({
      where: { id },
    });

    if (!pkg) {
      throw new NotFoundException('积分套餐不存在');
    }

    return await this.prisma.pointsPackage.update({
      where: { id },
      data,
    });
  }

  /**
   * 删除积分套餐（管理员）
   */
  async deletePointsPackage(id: string) {
    const pkg = await this.prisma.pointsPackage.findUnique({
      where: { id },
    });

    if (!pkg) {
      throw new NotFoundException('积分套餐不存在');
    }

    await this.prisma.pointsPackage.delete({
      where: { id },
    });

    return true;
  }

  /**
   * 获取积分兑换比例配置
   */
  async getExchangeConfig() {
    const config = await this.prisma.pointsExchangeConfig.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!config) {
      // 返回默认配置
      return {
        exchangeRate: 0.9, // 1积分 = 0.9元
      };
    }

    return {
      exchangeRate: Number(config.exchangeRate),
    };
  }

  /**
   * 更新积分兑换比例配置（管理员）
   */
  async updateExchangeConfig(exchangeRate: number) {
    if (exchangeRate <= 0) {
      throw new BadRequestException('兑换比例必须大于0');
    }

    // 停用所有旧配置
    await this.prisma.pointsExchangeConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    // 创建新配置
    return await this.prisma.pointsExchangeConfig.create({
      data: {
        name: `兑换比例配置 ${new Date().toISOString()}`,
        exchangeRate,
        isActive: true,
      },
    });
  }

  /**
   * 获取积分统计
   */
  async getPointsStats(userId: string) {
    // 获取总获得积分
    const earned = await this.prisma.pointsTransaction.aggregate({
      where: {
        userId,
        amount: { gt: 0 },
      },
      _sum: {
        amount: true,
      },
    });

    // 获取总消耗积分
    const spent = await this.prisma.pointsTransaction.aggregate({
      where: {
        userId,
        amount: { lt: 0 },
      },
      _sum: {
        amount: true,
      },
    });

    // 按类型统计
    const byType = await this.prisma.pointsTransaction.groupBy({
      by: ['type'],
      where: { userId },
      _sum: {
        amount: true,
      },
    });

    return {
      totalEarned: earned._sum.amount || 0,
      totalSpent: Math.abs(spent._sum.amount || 0),
      byType: byType.map((item: any) => ({
        type: item.type,
        amount: item._sum.amount || 0,
      })),
    };
  }
}
