import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { PointsService } from './points.service';
import { PointsPackageEntity } from './entities/points-package.entity';
import { PointsTransactionEntity } from './entities/points-transaction.entity';
import { PointsTransactionHistory } from './entities/points-transaction-history.entity';
import { PointsStatsEntity } from './entities/points-stats.entity';
import { PointsExchangeConfigEntity } from './entities/points-exchange-config.entity';
import { CreatePointsPackageInput } from './dto/create-points-package.input';
import { UpdatePointsPackageInput } from './dto/update-points-package.input';
import { RecordPointsTransactionInput } from './dto/record-points-transaction.input';

@Resolver()
export class PointsResolver {
  constructor(private pointsService: PointsService) {}

  @Query(() => [PointsPackageEntity], { description: '获取积分套餐列表' })
  async pointsPackages(): Promise<PointsPackageEntity[]> {
    return await this.pointsService.getPointsPackages();
  }

  @Query(() => PointsPackageEntity, { description: '获取单个积分套餐' })
  async pointsPackage(@Args('id') id: string): Promise<PointsPackageEntity> {
    return await this.pointsService.getPointsPackage(id);
  }

  @Query(() => PointsTransactionHistory, { description: '获取用户积分交易历史' })
  async userPointsTransactions(
    @Args('userId') userId: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 })
    limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 })
    offset: number,
  ): Promise<PointsTransactionHistory> {
    return await this.pointsService.getUserTransactions(userId, limit, offset);
  }

  @Query(() => PointsStatsEntity, { description: '获取用户积分统计' })
  async userPointsStats(@Args('userId') userId: string): Promise<PointsStatsEntity> {
    return await this.pointsService.getPointsStats(userId);
  }

  @Query(() => PointsExchangeConfigEntity, { description: '获取积分兑换比例配置' })
  async pointsExchangeConfig(): Promise<PointsExchangeConfigEntity> {
    return await this.pointsService.getExchangeConfig();
  }

  @Mutation(() => PointsTransactionEntity, { description: '记录积分交易' })
  async recordPointsTransaction(
    @Args('input') input: RecordPointsTransactionInput,
  ): Promise<PointsTransactionEntity> {
    return await this.pointsService.recordTransaction(
      input.userId,
      input.type,
      input.amount,
      input.balance,
      input.reason,
      input.relatedOrderId,
    );
  }

  @Mutation(() => PointsPackageEntity, { description: '创建积分套餐（管理员）' })
  async createPointsPackage(
    @Args('input') input: CreatePointsPackageInput,
  ): Promise<PointsPackageEntity> {
    return await this.pointsService.createPointsPackage(input);
  }

  @Mutation(() => PointsPackageEntity, { description: '更新积分套餐（管理员）' })
  async updatePointsPackage(
    @Args('id') id: string,
    @Args('input') input: UpdatePointsPackageInput,
  ): Promise<PointsPackageEntity> {
    return await this.pointsService.updatePointsPackage(id, input);
  }

  @Mutation(() => Boolean, { description: '删除积分套餐（管理员）' })
  async deletePointsPackage(@Args('id') id: string): Promise<boolean> {
    return await this.pointsService.deletePointsPackage(id);
  }

  @Mutation(() => PointsExchangeConfigEntity, {
    description: '更新积分兑换比例配置（管理员）',
  })
  async updatePointsExchangeConfig(
    @Args('exchangeRate', { type: () => Number }) exchangeRate: number,
  ): Promise<PointsExchangeConfigEntity> {
    return await this.pointsService.updateExchangeConfig(exchangeRate);
  }
}
