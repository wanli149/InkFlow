import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { OrderService } from './order.service';
import { Order, OrderStats } from './entities/order.entity';
import { CreateOrderInput } from './dto/create-order.input';
import { OrderStatus } from '../../node_modules/.prisma/monetization-client';
import { ServiceRegistry, RateLimit, RateLimitGuard } from '@inkflow/shared-utils';

/**
 * 订单 GraphQL Resolver
 */
@Resolver(() => Order)
export class OrderResolver {
  private readonly authServiceUrl: string;

  constructor(
    private readonly orderService: OrderService,
    private readonly httpService: HttpService,
  ) {
    this.authServiceUrl = ServiceRegistry.getUrl('auth');
  }

  /**
   * 创建订单
   */
  @Mutation(() => Order, { description: '创建支付订单' })
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 60000, maxRequests: 10 }) // 每分钟最多 10 次创建订单请求
  async createOrder(
    @Args('input') input: CreateOrderInput,
    @Context() context: any,
  ): Promise<Order> {
    // 从 Context 获取用户 ID（由 Gateway 注入）
    const userId = context.user?.id;
    
    if (!userId) {
      throw new UnauthorizedException('用户未登录');
    }

    return this.orderService.createOrder(
      userId,
      input.amount,
      input.paymentMethod,
      input.metadata,
    );
  }

  /**
   * 查询订单详情
   */
  @Query(() => Order, { description: '查询订单详情' })
  async order(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<Order> {
    const order = await this.orderService.findById(id);
    
    // 验证订单所有权
    const userId = context.user?.id;
    if (order.userId !== userId && context.user?.role !== 'ADMIN') {
      throw new UnauthorizedException('无权访问此订单');
    }

    return order;
  }

  /**
   * 查询用户的订单列表
   */
  @Query(() => [Order], { description: '查询用户的订单列表' })
  async myOrders(
    @Args('status', { nullable: true, type: () => OrderStatus }) status: OrderStatus,
    @Args('skip', { nullable: true, defaultValue: 0 }) skip: number,
    @Args('take', { nullable: true, defaultValue: 10 }) take: number,
    @Context() context: any,
  ): Promise<Order[]> {
    const userId = context.user?.id;
    
    if (!userId) {
      throw new UnauthorizedException('用户未登录');
    }

    return this.orderService.findByUserId(userId, { status, skip, take });
  }

  /**
   * 查询所有订单（管理员专用）
   */
  @Query(() => [Order], { description: '查询所有订单（管理员专用）' })
  async allOrders(
    @Args('status', { nullable: true, type: () => OrderStatus }) status: OrderStatus,
    @Args('skip', { nullable: true, defaultValue: 0 }) skip: number,
    @Args('take', { nullable: true, defaultValue: 100 }) take: number,
    @Context() context: any,
  ): Promise<Order[]> {
    // 调试日志
    console.log('[allOrders] Context:', {
      hasReq: !!context.req,
      hasUser: !!context.req?.user,
      user: context.req?.user,
      headers: context.req?.headers ? {
        'x-user-id': context.req.headers['x-user-id'],
        'x-user-role': context.req.headers['x-user-role'],
      } : null,
    });

    // 验证管理员权限
    const userRole = context.user?.role;
    if (userRole !== 'ADMIN') {
      throw new UnauthorizedException('需要管理员权限');
    }

    return this.orderService.findAll({ status, skip, take });
  }

  /**
   * 查询订单统计信息
   */
  @Query(() => OrderStats, { description: '查询用户的订单统计' })
  async myOrderStats(@Context() context: any): Promise<OrderStats> {
    const userId = context.user?.id;
    
    if (!userId) {
      throw new UnauthorizedException('用户未登录');
    }

    return this.orderService.getOrderStats(userId);
  }

  /**
   * 取消订单
   */
  @Mutation(() => Order, { description: '取消订单' })
  async cancelOrder(
    @Args('orderId') orderId: string,
    @Context() context: any,
  ): Promise<Order> {
    const order = await this.orderService.findById(orderId);
    
    // 验证订单所有权
    const userId = context.user?.id;
    if (order.userId !== userId) {
      throw new UnauthorizedException('无权取消此订单');
    }

    return this.orderService.cancelOrder(orderId);
  }
}
