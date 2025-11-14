import { Resolver, Query, Mutation, Args, ID, Int } from '@nestjs/graphql';
import { ObjectType, Field } from '@nestjs/graphql';
import { AdService } from './ad.service';
import { AdSlot, AdCampaign } from './entities/ad-slot.entity';
import { AdView, AdRewardConfig, AdViewStats } from './entities/ad-view.entity';
import { CreateAdSlotInput } from './dto/create-ad-slot.input';
import { UpdateAdSlotInput } from './dto/update-ad-slot.input';
import { CreateAdCampaignInput } from './dto/create-ad-campaign.input';
import { TrackAdEventInput } from './dto/track-ad-event.input';
import { StartAdViewInput } from './dto/start-ad-view.input';
import { CompleteAdViewInput } from './dto/complete-ad-view.input';
import { CreateAdRewardConfigInput } from './dto/create-ad-reward-config.input';
import { UpdateAdRewardConfigInput } from './dto/update-ad-reward-config.input';

@ObjectType()
class AdCampaignStats {
  @Field(() => String)
  campaignId!: string;

  @Field(() => String)
  campaignName!: string;

  @Field(() => Number)
  impressionCount!: number;

  @Field(() => Number)
  clickCount!: number;

  @Field(() => Number)
  clickRate!: number;
}

@Resolver(() => AdSlot)
export class AdResolver {
  constructor(private readonly adService: AdService) {}

  // ==================== 广告位 Queries ====================

  @Query(() => AdSlot, { 
    nullable: true,
    description: '获取指定广告位' 
  })
  async adSlot(
    @Args('slotId', { type: () => String }) slotId: string,
  ): Promise<AdSlot | null> {
    return this.adService.getAdSlot(slotId);
  }

  @Query(() => [AdSlot], { 
    description: '获取所有激活的广告位' 
  })
  async adSlots(): Promise<AdSlot[]> {
    return this.adService.getAllAdSlots();
  }

  // ==================== 广告位 Mutations ====================

  @Mutation(() => AdSlot, {
    description: '创建广告位'
  })
  async createAdSlot(
    @Args('input') input: CreateAdSlotInput,
  ): Promise<AdSlot> {
    return this.adService.createAdSlot(input);
  }

  @Mutation(() => AdSlot, {
    description: '更新广告位'
  })
  async updateAdSlot(
    @Args('slotId', { type: () => String }) slotId: string,
    @Args('input') input: UpdateAdSlotInput,
  ): Promise<AdSlot> {
    return this.adService.updateAdSlot(slotId, input);
  }

  @Mutation(() => Boolean, {
    description: '删除广告位'
  })
  async deleteAdSlot(
    @Args('slotId', { type: () => String }) slotId: string,
  ): Promise<boolean> {
    return this.adService.deleteAdSlot(slotId);
  }

  // ==================== 广告活动 Queries ====================

  @Query(() => [AdCampaign], {
    description: '获取所有广告活动'
  })
  async allAdCampaigns(): Promise<AdCampaign[]> {
    return this.adService.getAllCampaigns();
  }

  @Query(() => [AdCampaign], {
    description: '获取广告位的所有活动'
  })
  async adCampaignsBySlot(
    @Args('slotId', { type: () => String }) slotId: string,
  ): Promise<AdCampaign[]> {
    return this.adService.getCampaignsBySlot(slotId);
  }

  @Query(() => AdCampaign, {
    nullable: true,
    description: '获取单个广告活动'
  })
  async adCampaign(
    @Args('campaignId', { type: () => String }) campaignId: string,
  ): Promise<AdCampaign | null> {
    return this.adService.getCampaign(campaignId);
  }

  @Query(() => AdCampaignStats, {
    description: '获取广告活动统计数据'
  })
  async adCampaignStats(
    @Args('campaignId', { type: () => String }) campaignId: string,
  ): Promise<AdCampaignStats> {
    return this.adService.getCampaignStats(campaignId);
  }

  // ==================== 广告活动 Mutations ====================

  @Mutation(() => AdCampaign, {
    description: '创建广告活动'
  })
  async createAdCampaign(
    @Args('input') input: CreateAdCampaignInput,
  ): Promise<AdCampaign> {
    return this.adService.createAdCampaign(input);
  }

  @Mutation(() => Boolean, {
    description: '删除广告活动'
  })
  async deleteAdCampaign(
    @Args('id', { type: () => String }) id: string,
  ): Promise<boolean> {
    return this.adService.deleteCampaign(id);
  }

  @Mutation(() => Boolean, {
    description: '追踪广告事件（展示或点击）'
  })
  async trackAdEvent(
    @Args('input') input: TrackAdEventInput,
  ): Promise<boolean> {
    return this.adService.trackAdEvent(input);
  }
}

@ObjectType()
class AdViewResult {
  @Field()
  success!: boolean;

  @Field(() => ID)
  adViewId!: string;

  @Field()
  rewardGranted!: boolean;

  @Field()
  message!: string;
}

@ObjectType()
class AdViewsResult {
  @Field(() => [AdView])
  views!: AdView[];

  @Field(() => Int)
  total!: number;

  @Field()
  hasMore!: boolean;
}

@Resolver(() => AdView)
export class AdViewResolver {
  constructor(private readonly adService: AdService) {}

  // ==================== 广告观看 Mutations ====================

  @Mutation(() => AdView, {
    description: '开始观看广告'
  })
  async startAdView(
    @Args('input') input: StartAdViewInput,
    @Args('userId', { type: () => ID, nullable: true }) userId?: string,
  ): Promise<AdView> {
    return this.adService.startAdView(
      userId || null,
      input.adSlotId,
      input.resourceId,
      input.ipAddress,
      input.userAgent,
    );
  }

  @Mutation(() => AdViewResult, {
    description: '完成观看广告'
  })
  async completeAdView(
    @Args('input') input: CompleteAdViewInput,
  ): Promise<AdViewResult> {
    return this.adService.completeAdView(input.adViewId, input.duration);
  }

  // ==================== 广告观看 Queries ====================

  @Query(() => AdViewStats, {
    description: '获取用户的广告观看统计'
  })
  async myAdViewStats(
    @Args('userId', { type: () => ID }) userId: string,
  ): Promise<AdViewStats> {
    return this.adService.getUserAdViewStats(userId);
  }

  @Query(() => AdViewsResult, {
    description: '获取所有广告观看记录（管理后台）'
  })
  async allAdViews(
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 }) limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 }) offset: number,
    @Args('userId', { type: () => ID, nullable: true }) userId?: string,
    @Args('adSlotId', { nullable: true }) adSlotId?: string,
  ): Promise<AdViewsResult> {
    return this.adService.getAllAdViews(limit, offset, userId, adSlotId);
  }
}

@Resolver(() => AdRewardConfig)
export class AdRewardConfigResolver {
  constructor(private readonly adService: AdService) {}

  // ==================== 广告奖励配置 Queries ====================

  @Query(() => AdRewardConfig, {
    nullable: true,
    description: '获取当前激活的广告奖励配置'
  })
  async activeAdRewardConfig(): Promise<AdRewardConfig | null> {
    return this.adService.getActiveRewardConfig();
  }

  @Query(() => [AdRewardConfig], {
    description: '获取所有广告奖励配置'
  })
  async allAdRewardConfigs(): Promise<AdRewardConfig[]> {
    return this.adService.getAllRewardConfigs();
  }

  // ==================== 广告奖励配置 Mutations ====================

  @Mutation(() => AdRewardConfig, {
    description: '创建广告奖励配置'
  })
  async createAdRewardConfig(
    @Args('input') input: CreateAdRewardConfigInput,
  ): Promise<AdRewardConfig> {
    return this.adService.createAdRewardConfig(input);
  }

  @Mutation(() => AdRewardConfig, {
    description: '更新广告奖励配置'
  })
  async updateAdRewardConfig(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateAdRewardConfigInput,
  ): Promise<AdRewardConfig> {
    return this.adService.updateAdRewardConfig(id, input);
  }

  @Mutation(() => Boolean, {
    description: '删除广告奖励配置'
  })
  async deleteAdRewardConfig(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.adService.deleteAdRewardConfig(id);
  }
}
