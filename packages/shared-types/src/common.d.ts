export interface BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface FilterInput {
    field: string;
    operator: 'EQ' | 'NE' | 'GT' | 'GTE' | 'LT' | 'LTE' | 'IN' | 'NOT_IN' | 'CONTAINS' | 'STARTS_WITH' | 'ENDS_WITH';
    value: any;
}
export type ErrorCode = 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'VALIDATION_ERROR' | 'PAYMENT_REQUIRED' | 'RATE_LIMITED' | 'INTERNAL_ERROR';
export interface GraphQLError {
    message: string;
    code: ErrorCode;
    statusCode: number;
    details?: any;
}
//# sourceMappingURL=common.d.ts.map