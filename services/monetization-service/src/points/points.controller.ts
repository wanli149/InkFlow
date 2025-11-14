import { Controller, Post, Body, Get, Query, UseGuards } from '@nestjs/common';
import { PointsService } from './points.service';
import { PointsTransactionType } from '@inkflow/shared-types';

/**
 * Points Controller - 内部 HTTP API
 * 供其他微服务调用，不对外暴露
 */
@Controller('internal/points')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  /**
   * 记录积分交易（内部 API）
   * 供 Auth Service 等其他服务调用
   */
  @Post('record-transaction')
  async recordTransaction(
    @Body()
    body: {
      userId: string;
      type: PointsTransactionType;
      amount: number;
      balance: number;
      reason: string;
      relatedOrderId?: string;
    },
  ) {
    return await this.pointsService.recordTransaction(
      body.userId,
      body.type,
      body.amount,
      body.balance,
      body.reason,
      body.relatedOrderId,
    );
  }

  /**
   * 获取用户积分交易历史（内部 API）
   */
  @Get('user-transactions')
  async getUserTransactions(
    @Query('userId') userId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return await this.pointsService.getUserTransactions(
      userId,
      limit ? parseInt(limit) : 20,
      offset ? parseInt(offset) : 0,
    );
  }
}
