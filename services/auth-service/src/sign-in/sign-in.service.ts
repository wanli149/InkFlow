import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PointsService } from '../points/points.service';
import { Prisma } from '@prisma/client';
import { PointsTransactionType } from '@inkflow/shared-types';

@Injectable()
export class SignInService {
  constructor(
    private prisma: PrismaService,
    private pointsService: PointsService,
  ) {}

  /**
   * 检查用户今天是否已签到
   */
  async canSignInToday(userId: string): Promise<boolean> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySignIn = await this.prisma.signInRecord.findFirst({
      where: {
        userId,
        signInDate: {
          gte: today,
        },
      },
    });

    return !todaySignIn;
  }

  /**
   * 用户签到
   */
  async signIn(userId: string) {
    // 检查今天是否已签到
    const canSignIn = await this.canSignInToday(userId);
    if (!canSignIn) {
      throw new BadRequestException('今天已经签到过了');
    }

    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 获取用户当前连续签到天数
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          consecutiveSignIns: true,
          lastSignInAt: true,
        },
      });

      if (!user) {
        throw new BadRequestException('用户不存在');
      }

      // 计算新的连续签到天数
      let consecutiveDays = 1;
      if (user.lastSignInAt) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        const lastSignInDate = new Date(user.lastSignInAt);
        lastSignInDate.setHours(0, 0, 0, 0);

        if (lastSignInDate.getTime() === yesterday.getTime()) {
          // 连续签到
          consecutiveDays = user.consecutiveSignIns + 1;
        }
      }

      // 计算签到奖励积分（根据连续天数）
      const pointsEarned = this.calculateSignInPoints(consecutiveDays);

      // 更新用户签到信息
      await tx.user.update({
        where: { id: userId },
        data: {
          lastSignInAt: new Date(),
          consecutiveSignIns: consecutiveDays,
        },
      });

      // 创建签到记录
      const signInRecord = await tx.signInRecord.create({
        data: {
          userId,
          signInDate: new Date(),
          pointsEarned,
          consecutiveDays,
        },
      });

      // 增加用户积分
      await this.pointsService.addPoints(
        userId,
        pointsEarned,
        PointsTransactionType.SIGN_IN,
        `连续签到${consecutiveDays}天`,
      );

      return {
        success: true,
        pointsEarned,
        consecutiveDays,
        message: `签到成功！获得${pointsEarned}积分`,
      };
    });
  }

  /**
   * 计算签到奖励积分
   * 第1天: 1积分
   * 第2天: 2积分
   * ...
   * 第7天: 10积分（周奖励）
   * 第8天: 重新开始
   */
  private calculateSignInPoints(consecutiveDays: number): number {
    const dayInCycle = ((consecutiveDays - 1) % 7) + 1;

    if (dayInCycle === 7) {
      return 10; // 第7天周奖励
    }

    return dayInCycle; // 第1-6天
  }

  /**
   * 获取用户签到记录
   */
  async getSignInRecords(
    userId: string,
    limit: number = 30,
    offset: number = 0,
  ) {
    const records = await this.prisma.signInRecord.findMany({
      where: { userId },
      orderBy: { signInDate: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await this.prisma.signInRecord.count({
      where: { userId },
    });

    return {
      records,
      total,
      hasMore: offset + limit < total,
    };
  }

  /**
   * 获取用户签到统计
   */
  async getSignInStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        consecutiveSignIns: true,
        lastSignInAt: true,
      },
    });

    if (!user) {
      throw new BadRequestException('用户不存在');
    }

    // 获取总签到天数
    const totalSignIns = await this.prisma.signInRecord.count({
      where: { userId },
    });

    // 获取本月签到天数
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const monthlySignIns = await this.prisma.signInRecord.count({
      where: {
        userId,
        signInDate: {
          gte: thisMonth,
        },
      },
    });

    // 获取签到获得的总积分
    const totalPointsEarned = await this.prisma.signInRecord.aggregate({
      where: { userId },
      _sum: {
        pointsEarned: true,
      },
    });

    // 检查今天是否可以签到
    const canSignInToday = await this.canSignInToday(userId);

    return {
      consecutiveDays: user.consecutiveSignIns,
      totalSignIns,
      monthlySignIns,
      totalPointsEarned: totalPointsEarned._sum.pointsEarned || 0,
      lastSignInAt: user.lastSignInAt,
      canSignInToday,
      nextReward: this.calculateSignInPoints(user.consecutiveSignIns + 1),
    };
  }

  /**
   * 获取本月签到日历
   */
  async getMonthlyCalendar(userId: string, year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    endDate.setHours(23, 59, 59, 999);

    const records = await this.prisma.signInRecord.findMany({
      where: {
        userId,
        signInDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { signInDate: 'asc' },
    });

    // 转换为日历格式
    const calendar = records.map((record: any) => ({
      date: record.signInDate,
      pointsEarned: record.pointsEarned,
      consecutiveDays: record.consecutiveDays,
    }));

    return {
      year,
      month,
      signInDays: calendar,
      totalDays: records.length,
    };
  }
}
