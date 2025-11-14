import { Injectable, BadRequestException } from '@nestjs/common';
import { OrderStatus } from '../../node_modules/.prisma/monetization-client';

/**
 * 订单状态管理服务
 * 负责订单状态转换的业务逻辑和验证
 */
@Injectable()
export class OrderStateService {
  /**
   * 验证订单状态转换是否合法
   */
  canTransition(currentStatus: OrderStatus, newStatus: OrderStatus): boolean {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ['PAID', 'CANCELLED', 'EXPIRED'],
      PAID: ['REFUNDED'],
      CANCELLED: [], // 已取消的订单不能再转换
      REFUNDED: [], // 已退款的订单不能再转换
      EXPIRED: [], // 已过期的订单不能再转换
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }

  /**
   * 验证并转换订单状态
   */
  validateTransition(currentStatus: OrderStatus, newStatus: OrderStatus): void {
    if (!this.canTransition(currentStatus, newStatus)) {
      throw new BadRequestException(
        `订单状态不能从 ${currentStatus} 转换为 ${newStatus}`,
      );
    }
  }

  /**
   * 判断订单是否可以支付
   */
  canPay(status: OrderStatus): boolean {
    return status === 'PENDING';
  }

  /**
   * 判断订单是否可以退款
   */
  canRefund(status: OrderStatus): boolean {
    return status === 'PAID';
  }

  /**
   * 判断订单是否已完成（不可再修改）
   */
  isFinal(status: OrderStatus): boolean {
    return ['PAID', 'CANCELLED', 'REFUNDED', 'EXPIRED'].includes(status);
  }

  /**
   * 获取订单状态的中文描述
   */
  getStatusDescription(status: OrderStatus): string {
    const descriptions: Record<OrderStatus, string> = {
      PENDING: '待支付',
      PAID: '已支付',
      CANCELLED: '已取消',
      REFUNDED: '已退款',
      EXPIRED: '已过期',
    };

    return descriptions[status] || status;
  }
}
