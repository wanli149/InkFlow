import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { OrderService } from './order.service';
import { OrderResolver } from './order.resolver';
import { OrderStateService } from './order-state.service';
import { PaymentGatewayService } from '../payment/payment-gateway.service';
import { RateLimiterService, RateLimitGuard } from '@inkflow/shared-utils';

@Module({
  imports: [HttpModule],
  providers: [
    OrderService,
    OrderResolver,
    OrderStateService,
    PaymentGatewayService,
    RateLimitGuard,
    {
      provide: RateLimiterService,
      useFactory: () => new RateLimiterService(process.env['REDIS_URL']),
    },
  ],
  exports: [OrderService, OrderStateService],
})
export class OrderModule {}
