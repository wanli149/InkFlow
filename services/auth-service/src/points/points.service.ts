import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { PointsTransactionType } from '@inkflow/shared-types';
import { MonetizationClientService } from './monetization-client.service';

@Injectable()
export class PointsService {
  constructor(
    private prisma: PrismaService,
    private monetizationClient: MonetizationClientService,
  ) {}

  /**
   * 获取用户当前积分
   */
  async getUserPoints(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        points: true,
        totalPoints: true,
      },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  /**
   * 获取用户积分历史记录
   * 调用 Monetization Service 获取交易历史
   */
  async getPointsHistory(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ) {
    return await this.monetizationClient.getUserTransactions(
      userId,
      limit,
      offset,
    );
  }

  /**
   * 增加用户积分
   */
  async addPoints(
    userId: string,
    amount: number,
    type: PointsTransactionType,
    reason: string,
    relatedOrderId?: string,
  ) {
    // 更新用户积分
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        points: { increment: amount },
        totalPoints: { increment: amount },
      },
    });

    // 调用 Monetization Service 记录积分交易
    const transaction = await this.monetizationClient.recordTransaction(
      userId,
      type,
      amount,
      user.points,
      reason,
      relatedOrderId,
    );

    return {
      user,
      transaction,
    };
  }

  /**
   * 扣除用户积分
   */
  async deductPoints(
    userId: string,
    amount: number,
    type: PointsTransactionType,
    reason: string,
    relatedOrderId?: string,
  ) {
    // 检查用户积分是否足够
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { points: true },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    if (user.points < amount) {
      throw new Error('积分不足');
    }

    // 扣除积分
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        points: { decrement: amount },
      },
    });

    // 调用 Monetization Service 记录积分交易
    const transaction = await this.monetizationClient.recordTransaction(
      userId,
      type,
      -amount, // 负数表示扣除
      updatedUser.points,
      reason,
      relatedOrderId,
    );

    return {
      user: updatedUser,
      transaction,
    };
  }

  /**
   * 管理员调整用户积分
   */
  async adjustPoints(
    userId: string,
    amount: number,
    reason: string,
    adminId: string,
  ) {
    if (amount > 0) {
      return await this.addPoints(
        userId,
        amount,
        PointsTransactionType.ADMIN_ADJUST,
        `管理员调整: ${reason}`,
      );
    } else {
      return await this.deductPoints(
        userId,
        Math.abs(amount),
        PointsTransactionType.ADMIN_ADJUST,
        `管理员调整: ${reason}`,
      );
    }
  }

  /**
   * 获取积分统计信息
   * 注意：详细的统计数据由 Monetization Service 提供
   * 这里只返回用户的基本积分信息
   */
  async getPointsStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        points: true,
        totalPoints: true,
      },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return {
      currentPoints: user.points,
      totalEarned: user.totalPoints,
      totalSpent: user.totalPoints - user.points,
    };
  }
}
