"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PointsTransactionType = exports.PaymentMethod = exports.OrderType = exports.OrderStatus = void 0;
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["PENDING"] = "PENDING";
    OrderStatus["PAID"] = "PAID";
    OrderStatus["CANCELLED"] = "CANCELLED";
    OrderStatus["REFUNDED"] = "REFUNDED";
    OrderStatus["EXPIRED"] = "EXPIRED";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
var OrderType;
(function (OrderType) {
    OrderType["RESOURCE_ACCESS"] = "RESOURCE_ACCESS";
    OrderType["POINTS_PURCHASE"] = "POINTS_PURCHASE";
    OrderType["DONATION"] = "DONATION";
    OrderType["SPONSORSHIP"] = "SPONSORSHIP";
})(OrderType || (exports.OrderType = OrderType = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["WECHAT_PAY"] = "WECHAT_PAY";
    PaymentMethod["ALIPAY"] = "ALIPAY";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var PointsTransactionType;
(function (PointsTransactionType) {
    PointsTransactionType["PURCHASE"] = "PURCHASE";
    PointsTransactionType["SIGN_IN"] = "SIGN_IN";
    PointsTransactionType["INVITE"] = "INVITE";
    PointsTransactionType["RESOURCE_USE"] = "RESOURCE_USE";
    PointsTransactionType["ADMIN_ADJUST"] = "ADMIN_ADJUST";
    PointsTransactionType["REFUND"] = "REFUND";
    PointsTransactionType["SYSTEM_CLEAR"] = "SYSTEM_CLEAR";
})(PointsTransactionType || (exports.PointsTransactionType = PointsTransactionType = {}));
//# sourceMappingURL=monetization.js.map