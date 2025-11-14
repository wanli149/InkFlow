import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SignInService } from './sign-in.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { SignInResult } from './entities/sign-in-result.entity';
import { SignInStats } from './entities/sign-in-stats.entity';
import { SignInHistory } from './entities/sign-in-history.entity';
import { MonthlyCalendar } from './entities/monthly-calendar.entity';

@Resolver()
export class SignInResolver {
  constructor(private signInService: SignInService) {}

  @Query(() => Boolean, { description: '检查今天是否可以签到' })
  @UseGuards(AuthGuard)
  async canSignInToday(@CurrentUser() user: any): Promise<boolean> {
    return await this.signInService.canSignInToday(user.id);
  }

  @Mutation(() => SignInResult, { description: '用户签到' })
  @UseGuards(AuthGuard)
  async signIn(@CurrentUser() user: any): Promise<SignInResult> {
    return await this.signInService.signIn(user.id);
  }

  @Query(() => SignInStats, { description: '获取签到统计信息' })
  @UseGuards(AuthGuard)
  async signInStats(@CurrentUser() user: any): Promise<SignInStats> {
    return await this.signInService.getSignInStats(user.id);
  }

  @Query(() => SignInHistory, { description: '获取签到历史记录' })
  @UseGuards(AuthGuard)
  async signInHistory(
    @CurrentUser() user: any,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 30 })
    limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 })
    offset: number,
  ): Promise<SignInHistory> {
    return await this.signInService.getSignInRecords(user.id, limit, offset);
  }

  @Query(() => MonthlyCalendar, { description: '获取月度签到日历' })
  @UseGuards(AuthGuard)
  async monthlySignInCalendar(
    @CurrentUser() user: any,
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<MonthlyCalendar> {
    return await this.signInService.getMonthlyCalendar(user.id, year, month);
  }
}
