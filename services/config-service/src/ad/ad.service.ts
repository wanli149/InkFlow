import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AdSlot, AdCampaign } from './entities/ad-slot.entity';
import { CreateAdSlotInput } from './dto/create-ad-slot.input';
import { UpdateAdSlotInput } from './dto/update-ad-slot.input';
import { CreateAdCampaignInput } from './dto/create-ad-campaign.input';
import { TrackAdEventInput, AdEventType } from './dto/track-ad-event.input';

@Injectable()
export class AdService {
  private readonly logger = new Logger(AdService.name);
  private readonly CACHE_PREFIX = 'ad:slot:';
  private readonly CACHE_TTL = parseInt(
    process.env['AD_SLOT_CACHE_TTL'] || '1800',
    10,
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  // ==================== 广告位 CRUD ====================

  /**
   * 获取广告位（带缓存）
   */
  async getAdSlot(slotId: string): Promise<AdSlot | null> {
    // 尝试从缓存获取
    const cacheKey = this.getCacheKey(slotId);
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      this.logger.debug(`从缓存获取广告位: ${slotId}`);
      return JSON.parse(cached);
    }

    // 从数据库获取
    const adSlot = await this.prisma.adSlot.findUnique({
      where: { slotId },
    });

    if (!adSlot) {
      return null;
    }

    // 写入缓存
    await this.redis.set(
      cacheKey,
      JSON.stringify(adSlot),
      this.CACHE_TTL,
    );

    this.logger.debug(`从数据库获取广告位: ${slotId}`);
    return adSlot as AdSlot;
  }

  /**
   * 获取所有激活的广告位
   */
  async getAllAdSlots(): Promise<AdSlot[]> {
    const slots = await this.prisma.adSlot.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    
    return slots as AdSlot[];
  }

  /**
   * 创建广告位
   */
  async createAdSlot(input: CreateAdSlotInput): Promise<AdSlot> {
    const adSlot = await this.prisma.adSlot.create({
      data: {
        slotId: input.slotId,
        name: input.name,
        adCode: input.adCode || null,
        isActive: input.isActive ?? true,
      },
    });

    this.logger.log(`创建广告位成功: ${input.slotId}`);
    return adSlot as AdSlot;
  }

  /**
   * 更新广告位
   */
  async updateAdSlot(
    slotId: string,
    input: UpdateAdSlotInput,
  ): Promise<AdSlot> {
    // 检查广告位是否存在
    const existing = await this.prisma.adSlot.findUnique({
      where: { slotId },
    });

    if (!existing) {
      throw new NotFoundException(`广告位不存在: ${slotId}`);
    }

    // 更新广告位
    const updated = await this.prisma.adSlot.update({
      where: { slotId },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.adCode !== undefined && { adCode: input.adCode }),
        ...(input.isActive !== undefined && { isActive: input.isActive }),
      },
    });

    // 失效缓存
    await this.invalidateCache(slotId);

    this.logger.log(`更新广告位成功: ${slotId}`);
    return updated as AdSlot;
  }

  /**
   * 删除广告位
   */
  async deleteAdSlot(slotId: string): Promise<boolean> {
    // 检查广告位是否存在
    const existing = await this.prisma.adSlot.findUnique({
      where: { slotId },
    });

    if (!existing) {
      throw new NotFoundException(`广告位不存在: ${slotId}`);
    }

    // 删除广告位（级联删除关联的广告活动）
    await this.prisma.adSlot.delete({
      where: { slotId },
    });

    // 失效缓存
    await this.invalidateCache(slotId);

    this.logger.log(`删除广告位成功: ${slotId}`);
    return true;
  }

  // ==================== 广告活动管理 ====================

  /**
   * 创建广告活动
   */
  async createAdCampaign(input: CreateAdCampaignInput): Promise<AdCampaign> {
    // 检查广告位是否存在
    const adSlot = await this.prisma.adSlot.findUnique({
      where: { slotId: input.slotId },
    });

    if (!adSlot) {
      throw new NotFoundException(`广告位不存在: ${input.slotId}`);
    }

    // 创建广告活动
    const campaign = await this.prisma.adCampaign.create({
      data: {
        slotId: adSlot.id,
        campaignName: input.campaignName,
        startDate: input.startDate ? new Date(input.startDate) : null,
        endDate: input.endDate ? new Date(input.endDate) : null,
        clickCount: 0,
        impressionCount: 0,
      },
    });

    this.logger.log(`创建广告活动成功: ${input.campaignName}`);
    return campaign as AdCampaign;
  }

  /**
   * 获取广告位的所有活动
   */
  async getCampaignsBySlot(slotId: string): Promise<AdCampaign[]> {
    const adSlot = await this.prisma.adSlot.findUnique({
      where: { slotId },
    });

    if (!adSlot) {
      throw new NotFoundException(`广告位不存在: ${slotId}`);
    }

    const campaigns = await this.prisma.adCampaign.findMany({
      where: { slotId: adSlot.id },
      orderBy: { createdAt: 'desc' },
    });

    return campaigns as AdCampaign[];
  }

  /**
   * 获取单个广告活动
   */
  async getCampaign(campaignId: string): Promise<AdCampaign | null> {
    const campaign = await this.prisma.adCampaign.findUnique({
      where: { id: campaignId },
    });

    return campaign as AdCampaign | null;
  }

  /**
   * 获取所有广告活动
   */
  async getAllCampaigns(): Promise<AdCampaign[]> {
    const campaigns = await this.prisma.adCampaign.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        slot: {
          select: {
            id: true,
            name: true,
            slotId: true,
          },
        },
      },
    });

    // 转换字段名以匹配 GraphQL schema
    return campaigns.map((campaign: any) => ({
      ...campaign,
      adSlot: campaign.slot,
    })) as any[];
  }

  /**
   * 删除广告活动
   */
  async deleteCampaign(campaignId: string): Promise<boolean> {
    const campaign = await this.prisma.adCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new NotFoundException(`广告活动不存在: ${campaignId}`);
    }

    await this.prisma.adCampaign.delete({
      where: { id: campaignId },
    });

    this.logger.log(`删除广告活动成功: ${campaign.campaignName}`);
    return true;
  }

  // ==================== 广告追踪 ====================

  /**
   * 追踪广告事件（展示或点击）
   */
  async trackAdEvent(input: TrackAdEventInput): Promise<boolean> {
    const { campaignId, eventType } = input;

    // 检查活动是否存在
    const campaign = await this.prisma.adCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new NotFoundException(`广告活动不存在: ${campaignId}`);
    }

    // 更新计数
    if (eventType === AdEventType.IMPRESSION) {
      await this.prisma.adCampaign.update({
        where: { id: campaignId },
        data: {
          impressionCount: { increment: 1 },
        },
      });
      this.logger.debug(`记录广告展示: ${campaignId}`);
    } else if (eventType === AdEventType.CLICK) {
      await this.prisma.adCampaign.update({
        where: { id: campaignId },
        data: {
          clickCount: { increment: 1 },
        },
      });
      this.logger.debug(`记录广告点击: ${campaignId}`);
    }

    return true;
  }

  /**
   * 获取广告活动统计数据
   */
  async getCampaignStats(campaignId: string): Promise<{
    campaignId: string;
    campaignName: string;
    impressionCount: number;
    clickCount: number;
    clickRate: number;
  }> {
    const campaign = await this.prisma.adCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new NotFoundException(`广告活动不存在: ${campaignId}`);
    }

    const clickRate =
      campaign.impressionCount > 0
        ? (campaign.clickCount / campaign.impressionCount) * 100
        : 0;

    return {
      campaignId: campaign.id,
      campaignName: campaign.campaignName,
      impressionCount: campaign.impressionCount,
      clickCount: campaign.clickCount,
      clickRate: parseFloat(clickRate.toFixed(2)),
    };
  }

  // ==================== 缓存管理 ====================

  /**
   * 失效广告位缓存
   */
  private async invalidateCache(slotId: string): Promise<void> {
    const cacheKey = this.getCacheKey(slotId);
    await this.redis.del(cacheKey);
    this.logger.debug(`失效广告位缓存: ${slotId}`);
  }

  /**
   * 获取缓存键
   */
  private getCacheKey(slotId: string): string {
    return `${this.CACHE_PREFIX}${slotId}`;
  }

  // ==================== 广告观看记录 ====================

  /**
   * 开始观看广告
   */
  async startAdView(
    userId: string | null,
    adSlotId: string,
    resourceId?: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    // 检查广告位是否存在
    const adSlot = await this.prisma.adSlot.findUnique({
      where: { slotId: adSlotId },
    });

    if (!adSlot) {
      throw new NotFoundException(`广告位不存在: ${adSlotId}`);
    }

    // 检查今日观看次数
    if (userId) {
      const config = await this.getActiveRewardConfig();
      if (config) {
        const todayViews = await this.getTodayViewCount(userId);
        if (todayViews >= config.dailyLimit) {
          throw new Error(`今日观看次数已达上限（${config.dailyLimit}次）`);
        }

        // 检查冷却时间
        const lastView = await this.getLastAdView(userId);
        if (lastView) {
          const timeSinceLastView = Date.now() - lastView.createdAt.getTime();
          if (timeSinceLastView < config.cooldownSeconds * 1000) {
            const remainingSeconds = Math.ceil(
              (config.cooldownSeconds * 1000 - timeSinceLastView) / 1000,
            );
            throw new Error(`请等待 ${remainingSeconds} 秒后再观看广告`);
          }
        }
      }
    }

    // 创建观看记录
    const adView = await this.prisma.adView.create({
      data: {
        userId: userId || null,
        adSlotId: adSlot.id,
        resourceId: resourceId || null,
        viewDuration: 0,
        isCompleted: false,
        rewardGranted: false,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    });

    this.logger.log(`开始观看广告: ${adView.id}`);
    return adView;
  }

  /**
   * 完成观看广告
   */
  async completeAdView(adViewId: string, duration: number) {
    const adView = await this.prisma.adView.findUnique({
      where: { id: adViewId },
    });

    if (!adView) {
      throw new NotFoundException(`广告观看记录不存在: ${adViewId}`);
    }

    if (adView.isCompleted) {
      throw new Error('该广告已经完成观看');
    }

    // 获取奖励配置
    const config = await this.getActiveRewardConfig();
    if (!config) {
      throw new Error('广告奖励配置不存在');
    }

    // 检查是否达到要求的观看时长
    const isCompleted = duration >= config.requiredDuration;
    const rewardGranted = isCompleted;

    // 更新观看记录
    const updated = await this.prisma.adView.update({
      where: { id: adViewId },
      data: {
        viewDuration: duration,
        isCompleted,
        rewardGranted,
      },
    });

    this.logger.log(
      `完成观看广告: ${adViewId}, 时长: ${duration}秒, 奖励: ${rewardGranted}`,
    );

    return {
      success: true,
      adViewId: updated.id,
      rewardGranted,
      message: rewardGranted ? '恭喜获得1次免费获取资源机会' : '观看时长不足',
    };
  }

  /**
   * 获取用户今日观看次数
   */
  async getTodayViewCount(userId: string): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return await this.prisma.adView.count({
      where: {
        userId,
        createdAt: { gte: today },
      },
    });
  }

  /**
   * 获取用户最后一次观看记录
   */
  async getLastAdView(userId: string) {
    return await this.prisma.adView.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 获取用户的广告观看统计
   */
  async getUserAdViewStats(userId: string) {
    const config = await this.getActiveRewardConfig();
    const todayViews = await this.getTodayViewCount(userId);

    const totalViews = await this.prisma.adView.count({
      where: { userId },
    });

    const completedViews = await this.prisma.adView.count({
      where: { userId, isCompleted: true },
    });

    const rewardsGranted = await this.prisma.adView.count({
      where: { userId, rewardGranted: true },
    });

    return {
      totalViews,
      completedViews,
      rewardsGranted,
      todayViews,
      remainingToday: config ? Math.max(0, config.dailyLimit - todayViews) : 0,
    };
  }

  /**
   * 获取所有广告观看记录（管理后台）
   */
  async getAllAdViews(
    limit: number = 20,
    offset: number = 0,
    userId?: string,
    adSlotId?: string,
  ) {
    const where: any = {};

    if (userId) {
      where.userId = userId;
    }

    if (adSlotId) {
      const adSlot = await this.prisma.adSlot.findUnique({
        where: { slotId: adSlotId },
      });
      if (adSlot) {
        where.adSlotId = adSlot.id;
      }
    }

    const [views, total] = await Promise.all([
      this.prisma.adView.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.adView.count({ where }),
    ]);

    return {
      views,
      total,
      hasMore: offset + limit < total,
    };
  }

  // ==================== 广告奖励配置 ====================

  /**
   * 创建广告奖励配置
   */
  async createAdRewardConfig(data: {
    name: string;
    requiredDuration: number;
    dailyLimit: number;
    cooldownSeconds: number;
  }) {
    // 停用所有旧配置
    await this.prisma.adRewardConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    // 创建新配置
    const config = await this.prisma.adRewardConfig.create({
      data: {
        name: data.name,
        requiredDuration: data.requiredDuration,
        dailyLimit: data.dailyLimit,
        cooldownSeconds: data.cooldownSeconds,
        isActive: true,
      },
    });

    this.logger.log(`创建广告奖励配置: ${config.name}`);
    return config;
  }

  /**
   * 更新广告奖励配置
   */
  async updateAdRewardConfig(
    id: string,
    data: {
      name?: string;
      requiredDuration?: number;
      dailyLimit?: number;
      cooldownSeconds?: number;
      isActive?: boolean;
    },
  ) {
    const config = await this.prisma.adRewardConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('广告奖励配置不存在');
    }

    // 如果要激活此配置，先停用其他配置
    if (data.isActive === true) {
      await this.prisma.adRewardConfig.updateMany({
        where: { id: { not: id }, isActive: true },
        data: { isActive: false },
      });
    }

    const updated = await this.prisma.adRewardConfig.update({
      where: { id },
      data,
    });

    this.logger.log(`更新广告奖励配置: ${updated.name}`);
    return updated;
  }

  /**
   * 获取当前激活的奖励配置
   */
  async getActiveRewardConfig() {
    return await this.prisma.adRewardConfig.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 获取所有奖励配置
   */
  async getAllRewardConfigs() {
    return await this.prisma.adRewardConfig.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 删除奖励配置
   */
  async deleteAdRewardConfig(id: string) {
    const config = await this.prisma.adRewardConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('广告奖励配置不存在');
    }

    await this.prisma.adRewardConfig.delete({
      where: { id },
    });

    this.logger.log(`删除广告奖励配置: ${config.name}`);
    return true;
  }
}
