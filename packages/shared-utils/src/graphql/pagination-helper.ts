/**
 * GraphQL 分页辅助工具
 */

import {
  Connection,
  Edge,
  PageInfo,
  CursorPaginationInput,
  OffsetPaginationInput,
} from '@inkflow/shared-types';

/**
 * 编码游标
 */
export function encodeCursor(value: string | number): string {
  return Buffer.from(String(value)).toString('base64');
}

/**
 * 解码游标
 */
export function decodeCursor(cursor: string): string {
  return Buffer.from(cursor, 'base64').toString('utf-8');
}

/**
 * 从偏移量创建游标
 */
export function offsetToCursor(offset: number): string {
  return encodeCursor(offset);
}

/**
 * 从游标获取偏移量
 */
export function cursorToOffset(cursor: string): number {
  return parseInt(decodeCursor(cursor), 10);
}

/**
 * 创建连接（Connection）
 */
export function createConnection<T>(
  items: T[],
  totalCount: number,
  pagination: CursorPaginationInput,
  getCursorValue: (item: T, index: number) => string | number = (_item: T, index: number) => index
): Connection<T> {
  const edges: Edge<T>[] = items.map((item, index) => ({
    node: item,
    cursor: encodeCursor(getCursorValue(item, index)),
  }));

  const pageInfo: PageInfo = {
    hasNextPage: false,
    hasPreviousPage: false,
    startCursor: edges.length > 0 ? edges[0]!.cursor : null,
    endCursor: edges.length > 0 ? edges[edges.length - 1]!.cursor : null,
  };

  // 计算是否有下一页
  if (pagination.first) {
    const afterOffset = pagination.after ? cursorToOffset(pagination.after) : 0;
    pageInfo.hasNextPage = afterOffset + pagination.first < totalCount;
  }

  // 计算是否有上一页
  if (pagination.last) {
    const beforeOffset = pagination.before
      ? cursorToOffset(pagination.before)
      : totalCount;
    pageInfo.hasPreviousPage = beforeOffset - pagination.last > 0;
  }

  return {
    edges,
    pageInfo,
    totalCount,
  };
}

/**
 * 解析游标分页参数为 Prisma 查询参数
 */
export function parseCursorPagination(
  input: CursorPaginationInput
): {
  take: number;
  skip: number;
  cursor?: { id: string };
} {
  const defaultLimit = 20;
  const maxLimit = 100;

  let take = defaultLimit;
  let skip = 0;
  let cursor: { id: string } | undefined;

  if (input.first) {
    take = Math.min(input.first, maxLimit);
    if (input.after) {
      cursor = { id: decodeCursor(input.after) };
      skip = 1; // 跳过游标本身
    }
  } else if (input.last) {
    take = -Math.min(input.last, maxLimit); // 负数表示向后查询
    if (input.before) {
      cursor = { id: decodeCursor(input.before) };
      skip = 1;
    }
  }

  return { take, skip, cursor };
}

/**
 * 解析偏移分页参数
 */
export function parseOffsetPagination(
  input: OffsetPaginationInput = {}
): {
  take: number;
  skip: number;
} {
  const defaultLimit = 20;
  const maxLimit = 100;

  let take = defaultLimit;
  let skip = 0;

  if (input.limit) {
    take = Math.min(input.limit, maxLimit);
  }

  if (input.offset !== undefined) {
    skip = input.offset;
  } else if (input.page !== undefined) {
    skip = (input.page - 1) * take;
  }

  return { take, skip };
}

/**
 * 创建简单的分页结果
 */
export function createPaginatedResult<T>(
  items: T[],
  totalCount: number,
  pagination: OffsetPaginationInput = {}
): {
  items: T[];
  totalCount: number;
  pageInfo: {
    currentPage: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
} {
  const { take, skip } = parseOffsetPagination(pagination);
  const currentPage = Math.floor(skip / take) + 1;
  const totalPages = Math.ceil(totalCount / take);

  return {
    items,
    totalCount,
    pageInfo: {
      currentPage,
      pageSize: take,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
}

/**
 * 验证分页参数
 */
export function validatePaginationInput(
  input: CursorPaginationInput | OffsetPaginationInput
): { valid: boolean; error?: string } {
  // 游标分页验证
  if ('first' in input || 'last' in input) {
    const cursorInput = input as CursorPaginationInput;

    if (cursorInput.first && cursorInput.last) {
      return {
        valid: false,
        error: 'Cannot use both "first" and "last" parameters',
      };
    }

    if (cursorInput.first && cursorInput.first < 0) {
      return {
        valid: false,
        error: '"first" must be a positive number',
      };
    }

    if (cursorInput.last && cursorInput.last < 0) {
      return {
        valid: false,
        error: '"last" must be a positive number',
      };
    }

    if (cursorInput.after && cursorInput.before) {
      return {
        valid: false,
        error: 'Cannot use both "after" and "before" parameters',
      };
    }
  }

  // 偏移分页验证
  if ('limit' in input || 'offset' in input || 'page' in input) {
    const offsetInput = input as OffsetPaginationInput;

    if (offsetInput.limit && offsetInput.limit < 0) {
      return {
        valid: false,
        error: '"limit" must be a positive number',
      };
    }

    if (offsetInput.offset && offsetInput.offset < 0) {
      return {
        valid: false,
        error: '"offset" must be a positive number',
      };
    }

    if (offsetInput.page && offsetInput.page < 1) {
      return {
        valid: false,
        error: '"page" must be greater than 0',
      };
    }
  }

  return { valid: true };
}
