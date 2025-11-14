import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { PointsTransactionType } from '@inkflow/shared-types';

/**
 * Monetization Service HTTP 客户端
 * 用于调用 Monetization Service 的内部 API
 */
@Injectable()
export class MonetizationClientService {
  private readonly logger = new Logger(MonetizationClientService.name);
  private readonly httpClient: AxiosInstance;
  private readonly baseUrl: string;

  constructor() {
    // 从环境变量读取 Monetization Service 的地址
    this.baseUrl =
      process.env.MONETIZATION_SERVICE_URL || 'http://localhost:4003';

    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.logger.log(`Monetization Service URL: ${this.baseUrl}`);
  }

  /**
   * 记录积分交易
   */
  async recordTransaction(
    userId: string,
    type: PointsTransactionType,
    amount: number,
    balance: number,
    reason: string,
    relatedOrderId?: string,
  ) {
    try {
      const response = await this.httpClient.post(
        '/internal/points/record-transaction',
        {
          userId,
          type,
          amount,
          balance,
          reason,
          relatedOrderId,
        },
      );

      this.logger.log(
        `Recorded transaction for user ${userId}: ${amount} points (${type})`,
      );

      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Failed to record transaction: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to record transaction: ${error.message}`);
    }
  }

  /**
   * 获取用户积分交易历史
   */
  async getUserTransactions(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ) {
    try {
      const response = await this.httpClient.get(
        '/internal/points/user-transactions',
        {
          params: {
            userId,
            limit,
            offset,
          },
        },
      );

      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Failed to get user transactions: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to get user transactions: ${error.message}`);
    }
  }
}
