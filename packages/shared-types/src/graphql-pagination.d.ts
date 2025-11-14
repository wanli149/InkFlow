/**
 * GraphQL 分页和批量操作类型定义
 * 遵循 Relay Cursor Connections 规范
 */
/**
 * 分页信息
 */
export interface PageInfo {
    /**
     * 是否有下一页
     */
    hasNextPage: boolean;
    /**
     * 是否有上一页
     */
    hasPreviousPage: boolean;
    /**
     * 起始游标
     */
    startCursor?: string | null;
    /**
     * 结束游标
     */
    endCursor?: string | null;
}
/**
 * 边（Edge）- 包含节点和游标
 */
export interface Edge<T> {
    /**
     * 节点数据
     */
    node: T;
    /**
     * 游标
     */
    cursor: string;
}
/**
 * 连接（Connection）- 分页结果
 */
export interface Connection<T> {
    /**
     * 边列表
     */
    edges: Edge<T>[];
    /**
     * 分页信息
     */
    pageInfo: PageInfo;
    /**
     * 总数（可选）
     */
    totalCount?: number;
}
/**
 * 分页输入参数（基于游标）
 */
export interface CursorPaginationInput {
    /**
     * 向前获取 N 条
     */
    first?: number | null;
    /**
     * 在此游标之后
     */
    after?: string | null;
    /**
     * 向后获取 N 条
     */
    last?: number | null;
    /**
     * 在此游标之前
     */
    before?: string | null;
}
/**
 * 分页输入参数（基于偏移）
 */
export interface OffsetPaginationInput {
    /**
     * 每页数量
     */
    limit?: number;
    /**
     * 跳过数量
     */
    offset?: number;
    /**
     * 页码（从 1 开始）
     */
    page?: number;
}
/**
 * 排序方向
 */
export declare enum SortOrder {
    ASC = "ASC",
    DESC = "DESC"
}
/**
 * 排序输入
 */
export interface SortInput {
    /**
     * 排序字段
     */
    field: string;
    /**
     * 排序方向
     */
    order: SortOrder;
}
/**
 * 批量操作结果
 */
export interface BatchResult {
    /**
     * 成功数量
     */
    successCount: number;
    /**
     * 失败数量
     */
    failedCount: number;
    /**
     * 总数
     */
    totalCount: number;
    /**
     * 成功的 ID 列表
     */
    successIds: string[];
    /**
     * 失败的 ID 列表
     */
    failedIds: string[];
    /**
     * 错误信息
     */
    errors: BatchError[];
}
/**
 * 批量操作错误
 */
export interface BatchError {
    /**
     * 失败的 ID
     */
    id: string;
    /**
     * 错误消息
     */
    message: string;
    /**
     * 错误代码
     */
    code?: string;
}
/**
 * 批量删除输入
 */
export interface BatchDeleteInput {
    /**
     * 要删除的 ID 列表
     */
    ids: string[];
    /**
     * 是否软删除
     */
    soft?: boolean;
}
/**
 * 批量更新输入
 */
export interface BatchUpdateInput<T> {
    /**
     * 要更新的 ID 列表
     */
    ids: string[];
    /**
     * 更新数据
     */
    data: Partial<T>;
}
/**
 * 搜索输入
 */
export interface SearchInput {
    /**
     * 搜索关键词
     */
    query: string;
    /**
     * 搜索字段
     */
    fields?: string[];
    /**
     * 过滤条件
     */
    filters?: Record<string, any>;
    /**
     * 排序
     */
    sort?: SortInput[];
    /**
     * 分页
     */
    pagination?: OffsetPaginationInput;
}
/**
 * 搜索结果
 */
export interface SearchResult<T> {
    /**
     * 结果列表
     */
    items: T[];
    /**
     * 总数
     */
    totalCount: number;
    /**
     * 高亮信息
     */
    highlights?: Record<string, string[]>;
    /**
     * 搜索耗时（毫秒）
     */
    took?: number;
}
/**
 * 聚合结果
 */
export interface AggregationResult {
    /**
     * 聚合名称
     */
    name: string;
    /**
     * 聚合值
     */
    value: number | string;
    /**
     * 子聚合
     */
    buckets?: AggregationBucket[];
}
/**
 * 聚合桶
 */
export interface AggregationBucket {
    /**
     * 桶键
     */
    key: string;
    /**
     * 文档数量
     */
    docCount: number;
    /**
     * 子聚合
     */
    subAggregations?: AggregationResult[];
}
/**
 * 导出输入
 */
export interface ExportInput {
    /**
     * 导出格式
     */
    format: 'CSV' | 'JSON' | 'XLSX';
    /**
     * 过滤条件
     */
    filters?: Record<string, any>;
    /**
     * 导出字段
     */
    fields?: string[];
    /**
     * 最大行数
     */
    maxRows?: number;
}
/**
 * 导出结果
 */
export interface ExportResult {
    /**
     * 文件 URL
     */
    fileUrl: string;
    /**
     * 文件名
     */
    fileName: string;
    /**
     * 文件大小（字节）
     */
    fileSize: number;
    /**
     * 导出行数
     */
    rowCount: number;
    /**
     * 过期时间
     */
    expiresAt: Date;
}
//# sourceMappingURL=graphql-pagination.d.ts.map