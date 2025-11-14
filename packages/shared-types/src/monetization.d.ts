import { BaseEntity } from './common';
export declare enum OrderStatus {
    PENDING = "PENDING",
    PAID = "PAID",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED",
    EXPIRED = "EXPIRED"
}
export declare enum OrderType {
    RESOURCE_ACCESS = "RESOURCE_ACCESS",
    POINTS_PURCHASE = "POINTS_PURCHASE",
    DONATION = "DONATION",
    SPONSORSHIP = "SPONSORSHIP"
}
export declare enum PaymentMethod {
    WECHAT_PAY = "WECHAT_PAY",
    ALIPAY = "ALIPAY"
}
export declare enum PointsTransactionType {
    PURCHASE = "PURCHASE",
    SIGN_IN = "SIGN_IN",
    INVITE = "INVITE",
    RESOURCE_USE = "RESOURCE_USE",
    ADMIN_ADJUST = "ADMIN_ADJUST",
    REFUND = "REFUND",
    SYSTEM_CLEAR = "SYSTEM_CLEAR"
}
export interface Order extends BaseEntity {
    userId: string;
    amount: number;
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    paymentUrl?: string;
    externalOrderId?: string;
}
export interface Transaction extends BaseEntity {
    orderId: string;
    externalTransactionId?: string;
    paymentGateway: string;
    gatewayResponse: Record<string, any>;
    processedAt: Date;
}
export interface SubscriptionStatus {
    userId: string;
    currentTier?: {
        id: string;
        name: string;
        level: number;
    };
    expiresAt?: Date;
    isActive: boolean;
}
export interface CreateOrderInput {
    amount: number;
    paymentMethod: PaymentMethod;
    description?: string;
}
export interface CreateSubscriptionInput {
    tierId: string;
    paymentMethod: PaymentMethod;
}
export interface PaymentCallback {
    orderId: string;
    externalOrderId: string;
    status: string;
    amount: number;
    signature: string;
    timestamp: number;
    [key: string]: any;
}
export interface PointsPackage extends BaseEntity {
    name: string;
    points: number;
    price: number;
    bonus: number;
    isActive: boolean;
    sortOrder: number;
    description?: string;
}
export interface PointsTransaction extends BaseEntity {
    userId: string;
    type: PointsTransactionType;
    amount: number;
    balance: number;
    reason: string;
    relatedOrderId?: string;
}
export interface PointsExchangeConfig extends BaseEntity {
    name: string;
    exchangeRate: number;
    isActive: boolean;
}
//# sourceMappingURL=monetization.d.ts.map