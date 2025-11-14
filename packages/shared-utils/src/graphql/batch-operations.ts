/**
 * 批量操作辅助工具
 */

import { BatchResult, BatchError } from '@inkflow/shared-types';

/**
 * 批量操作配置
 */
export interface BatchOperationConfig {
  /**
   * 批次大小
   */
  batchSize?: number;

  /**
   * 是否并行执行
   */
  parallel?: boolean;

  /**
   * 并行数量
   */
  concurrency?: number;

  /**
   * 失败时是否继续
   */
  continueOnError?: boolean;

  /**
   * 操作超时（毫秒）
   */
  timeout?: number;
}

/**
 * 批量操作执行器
 */
export class BatchOperationExecutor<T, R> {
  private config: Required<BatchOperationConfig>;

  constructor(config: BatchOperationConfig = {}) {
    this.config = {
      batchSize: config.batchSize || 100,
      parallel: config.parallel ?? false,
      concurrency: config.concurrency || 5,
      continueOnError: config.continueOnError ?? true,
      timeout: config.timeout || 30000,
    };
  }

  /**
   * 执行批量操作
   */
  async execute(
    items: T[],
    operation: (item: T) => Promise<R>,
    getId: (item: T) => string
  ): Promise<BatchResult> {
    const result: BatchResult = {
      successCount: 0,
      failedCount: 0,
      totalCount: items.length,
      successIds: [],
      failedIds: [],
      errors: [],
    };

    if (this.config.parallel) {
      await this.executeParallel(items, operation, getId, result);
    } else {
      await this.executeSequential(items, operation, getId, result);
    }

    return result;
  }

  /**
   * 串行执行
   */
  private async executeSequential(
    items: T[],
    operation: (item: T) => Promise<R>,
    getId: (item: T) => string,
    result: BatchResult
  ): Promise<void> {
    for (const item of items) {
      const id = getId(item);
      try {
        await this.executeWithTimeout(operation(item));
        result.successCount++;
        result.successIds.push(id);
      } catch (error) {
        result.failedCount++;
        result.failedIds.push(id);
        result.errors.push({
          id,
          message: error instanceof Error ? error.message : 'Unknown error',
          code: (error as any).code,
        });

        if (!this.config.continueOnError) {
          throw error;
        }
      }
    }
  }

  /**
   * 并行执行
   */
  private async executeParallel(
    items: T[],
    operation: (item: T) => Promise<R>,
    getId: (item: T) => string,
    result: BatchResult
  ): Promise<void> {
    const chunks = this.chunkArray(items, this.config.concurrency);

    for (const chunk of chunks) {
      const promises = chunk.map(async (item) => {
        const id = getId(item);
        try {
          await this.executeWithTimeout(operation(item));
          result.successCount++;
          result.successIds.push(id);
        } catch (error) {
          result.failedCount++;
          result.failedIds.push(id);
          result.errors.push({
            id,
            message: error instanceof Error ? error.message : 'Unknown error',
            code: (error as any).code,
          });

          if (!this.config.continueOnError) {
            throw error;
          }
        }
      });

      await Promise.all(promises);
    }
  }

  /**
   * 带超时的执行
   */
  private async executeWithTimeout<T>(promise: Promise<T>): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(
          () => reject(new Error('Operation timeout')),
          this.config.timeout
        )
      ),
    ]);
  }

  /**
   * 分块数组
   */
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

/**
 * 批量删除辅助函数
 */
export async function batchDelete<T>(
  prisma: any,
  model: string,
  ids: string[],
  soft: boolean = false
): Promise<BatchResult> {
  const executor = new BatchOperationExecutor<string, void>({
    parallel: true,
    concurrency: 10,
    continueOnError: true,
  });

  return executor.execute(
    ids,
    async (id) => {
      if (soft) {
        await prisma[model].update({
          where: { id },
          data: { deletedAt: new Date() },
        });
      } else {
        await prisma[model].delete({
          where: { id },
        });
      }
    },
    (id) => id
  );
}

/**
 * 批量更新辅助函数
 */
export async function batchUpdate<T>(
  prisma: any,
  model: string,
  ids: string[],
  data: Partial<T>
): Promise<BatchResult> {
  const executor = new BatchOperationExecutor<string, void>({
    parallel: true,
    concurrency: 10,
    continueOnError: true,
  });

  return executor.execute(
    ids,
    async (id) => {
      await prisma[model].update({
        where: { id },
        data,
      });
    },
    (id) => id
  );
}

/**
 * 批量创建辅助函数
 */
export async function batchCreate<T>(
  prisma: any,
  model: string,
  items: T[]
): Promise<BatchResult> {
  const executor = new BatchOperationExecutor<T, void>({
    parallel: false, // 创建操作通常需要串行
    continueOnError: true,
  });

  return executor.execute(
    items,
    async (item) => {
      await prisma[model].create({
        data: item,
      });
    },
    (item: any) => item.id || `temp-${Date.now()}`
  );
}

/**
 * 验证批量操作输入
 */
export function validateBatchInput(
  ids: string[],
  maxBatchSize: number = 1000
): { valid: boolean; error?: string } {
  if (!ids || ids.length === 0) {
    return {
      valid: false,
      error: 'IDs array cannot be empty',
    };
  }

  if (ids.length > maxBatchSize) {
    return {
      valid: false,
      error: `Batch size cannot exceed ${maxBatchSize}`,
    };
  }

  // 检查重复 ID
  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== ids.length) {
    return {
      valid: false,
      error: 'Duplicate IDs found in batch',
    };
  }

  return { valid: true };
}

/**
 * 创建批量操作结果
 */
export function createBatchResult(
  successIds: string[],
  errors: BatchError[]
): BatchResult {
  return {
    successCount: successIds.length,
    failedCount: errors.length,
    totalCount: successIds.length + errors.length,
    successIds,
    failedIds: errors.map((e) => e.id),
    errors,
  };
}
