import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PointsService } from '../points/points.service';
import { Prisma } from '@prisma/client';
import { PointsTransactionType } from '@inkflow/shared-types';
import * as crypto from 'crypto';

@Injectable()
export class InviteService {
  constructor(
    private prisma: PrismaService,
    private pointsService: PointsService,
  ) {}

  /**
   * 生成唯一邀请码
   */
  generateInviteCode(userId: string): string {
    const hash = crypto
      .createHash('md5')
      .update(`${userId}-${Date.now()}-${Math.random()}`)
      .digest('hex');
    return hash.substring(0, 8).toUpperCase();
  }

  /**
   * 获取或创建用户邀请码
   */
  async getOrCreateInviteCode(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { inviteCode: true },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // 如果已有邀请码，直接返回
    if (user.inviteCode) {
      return user.inviteCode;
    }

    // 生成新的邀请码
    let inviteCode = '';
    let isUnique = false;

    while (!isUnique) {
      inviteCode = this.generateInviteCode(userId);

      // 检查邀请码是否唯一
      const existing = await this.prisma.user.findUnique({
        where: { inviteCode },
      });

      if (!existing) {
        isUnique = true;
      }
    }

    // 保存邀请码
    await this.prisma.user.update({
      where: { id: userId },
      data: { inviteCode },
    });

    return inviteCode;
  }

  /**
   * 使用邀请码（注册时）
   */
  async useInviteCode(inviteeId: string, inviteCode: string) {
    // 查找邀请人
    const inviter = await this.prisma.user.findUnique({
      where: { inviteCode },
    });

    if (!inviter) {
      throw new BadRequestException('邀请码无效');
    }

    if (inviter.id === inviteeId) {
      throw new BadRequestException('不能使用自己的邀请码');
    }

    // 检查是否已经使用过邀请码
    const invitee = await this.prisma.user.findUnique({
      where: { id: inviteeId },
      select: { invitedBy: true },
    });

    if (invitee?.invitedBy) {
      throw new BadRequestException('已经使用过邀请码');
    }

    // 获取邀请奖励配置
    const config = await this.getActiveInviteRewardConfig();

    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 更新被邀请人的邀请关系
      await tx.user.update({
        where: { id: inviteeId },
        data: { invitedBy: inviter.id },
      });

      // 创建邀请记录
      const inviteRecord = await tx.inviteRecord.create({
        data: {
          inviterId: inviter.id,
          inviteeId,
          status: 'REGISTERED',
          rewardPoints: config.registerReward,
        },
      });

      // 给邀请人发放注册奖励积分
      if (config.registerReward > 0) {
        await this.pointsService.addPoints(
          inviter.id,
          config.registerReward,
          PointsTransactionType.INVITE,
          `邀请好友注册奖励`,
        );
      }

      // 给被邀请人发放注册奖励积分
      if (config.inviteeRegisterReward > 0) {
        await this.pointsService.addPoints(
          inviteeId,
          config.inviteeRegisterReward,
          PointsTransactionType.INVITE,
          `使用邀请码注册奖励`,
        );
      }

      return {
        success: true,
        inviterReward: config.registerReward,
        inviteeReward: config.inviteeRegisterReward,
      };
    });
  }

  /**
   * 处理被邀请人首次付费
   */
  async handleInviteeFirstPayment(inviteeId: string) {
    // 查找邀请记录
    const inviteRecord = await this.prisma.inviteRecord.findFirst({
      where: {
        inviteeId,
        status: 'REGISTERED',
      },
    });

    if (!inviteRecord) {
      return; // 没有邀请记录，不处理
    }

    // 获取邀请奖励配置
    const config = await this.getActiveInviteRewardConfig();

    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 更新邀请记录状态
      await tx.inviteRecord.update({
        where: { id: inviteRecord.id },
        data: {
          status: 'PAID',
          rewardPoints: inviteRecord.rewardPoints + config.firstPayReward,
        },
      });

      // 给邀请人发放首次付费奖励积分
      if (config.firstPayReward > 0) {
        await this.pointsService.addPoints(
          inviteRecord.inviterId,
          config.firstPayReward,
          PointsTransactionType.INVITE,
          `邀请好友首次付费奖励`,
        );
      }

      // 给被邀请人发放首次付费奖励积分
      if (config.inviteeFirstPayReward > 0) {
        await this.pointsService.addPoints(
          inviteeId,
          config.inviteeFirstPayReward,
          PointsTransactionType.INVITE,
          `首次付费奖励`,
        );
      }

      return {
        success: true,
        inviterReward: config.firstPayReward,
        inviteeReward: config.inviteeFirstPayReward,
      };
    });
  }

  /**
   * 获取用户邀请信息
   */
  async getInviteInfo(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { inviteCode: true },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // 确保用户有邀请码
    const inviteCode = user.inviteCode || (await this.getOrCreateInviteCode(userId));

    // 统计邀请数据
    const totalInvites = await this.prisma.inviteRecord.count({
      where: { inviterId: userId },
    });

    const registeredInvites = await this.prisma.inviteRecord.count({
      where: {
        inviterId: userId,
        status: { in: ['REGISTERED', 'PAID'] },
      },
    });

    const paidInvites = await this.prisma.inviteRecord.count({
      where: {
        inviterId: userId,
        status: 'PAID',
      },
    });

    // 计算总奖励积分
    const totalRewards = await this.prisma.inviteRecord.aggregate({
      where: { inviterId: userId },
      _sum: {
        rewardPoints: true,
      },
    });

    // 生成邀请链接
    const inviteUrl = `${process.env.FRONTEND_URL}/register?invite=${inviteCode}`;

    return {
      inviteCode,
      inviteUrl,
      totalInvites,
      registeredInvites,
      paidInvites,
      totalRewards: totalRewards._sum.rewardPoints || 0,
    };
  }

  /**
   * 获取邀请记录
   */
  async getInviteRecords(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ) {
    const records = await this.prisma.inviteRecord.findMany({
      where: { inviterId: userId },
      include: {
        invitee: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await this.prisma.inviteRecord.count({
      where: { inviterId: userId },
    });

    return {
      records,
      total,
      hasMore: offset + limit < total,
    };
  }

  /**
   * 获取活跃的邀请奖励配置
   */
  private async getActiveInviteRewardConfig() {
    const config = await this.prisma.inviteRewardConfig.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!config) {
      // 返回默认配置
      return {
        registerReward: 5,
        firstPayReward: 20,
        inviteeRegisterReward: 3,
        inviteeFirstPayReward: 5,
      };
    }

    return config;
  }

  /**
   * 创建或更新邀请奖励配置（管理员）
   */
  async upsertInviteRewardConfig(data: {
    name: string;
    registerReward: number;
    firstPayReward: number;
    inviteeRegisterReward: number;
    inviteeFirstPayReward: number;
  }) {
    // 停用所有旧配置
    await this.prisma.inviteRewardConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    // 创建新配置
    return await this.prisma.inviteRewardConfig.create({
      data: {
        ...data,
        isActive: true,
      },
    });
  }

  /**
   * 获取邀请奖励配置
   */
  async getInviteRewardConfig() {
    return await this.getActiveInviteRewardConfig();
  }
}
