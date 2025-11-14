import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { PointsService } from './points.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { UserPoints } from './entities/user-points.entity';
import { PointsHistory } from './entities/points-history.entity';
import { PointsStats } from './entities/points-stats.entity';
import { PointsTransactionEntity } from './entities/points-transaction.entity';

@Resolver()
export class PointsResolver {
  constructor(private pointsService: PointsService) {}

  @Query(() => UserPoints, { description: '获取当前用户积分' })
  @UseGuards(AuthGuard)
  async myPoints(@CurrentUser() user: any): Promise<UserPoints> {
    return await this.pointsService.getUserPoints(user.id);
  }

  @Query(() => PointsHistory, { description: '获取积分历史记录' })
  @UseGuards(AuthGuard)
  async pointsHistory(
    @CurrentUser() user: any,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 })
    limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 })
    offset: number,
  ): Promise<PointsHistory> {
    return await this.pointsService.getPointsHistory(user.id, limit, offset);
  }

  @Query(() => PointsStats, { description: '获取积分统计信息' })
  @UseGuards(AuthGuard)
  async pointsStats(@CurrentUser() user: any): Promise<PointsStats> {
    return await this.pointsService.getPointsStats(user.id);
  }

  @Mutation(() => PointsTransactionEntity, {
    description: '管理员调整用户积分',
  })
  @UseGuards(AuthGuard)
  async adjustUserPoints(
    @CurrentUser() admin: any,
    @Args('userId') userId: string,
    @Args('amount', { type: () => Int }) amount: number,
    @Args('reason') reason: string,
  ): Promise<PointsTransactionEntity> {
    // TODO: 添加管理员权限检查
    const result = await this.pointsService.adjustPoints(
      userId,
      amount,
      reason,
      admin.id,
    );
    return result.transaction;
  }
}
