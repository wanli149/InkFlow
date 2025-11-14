import { Module, forwardRef } from '@nestjs/common';
import { PaymentGatewayService } from './payment-gateway.service';
import { PaymentCallbackService } from './payment-callback.service';
import { PaymentCallbackController } from './payment-callback.controller';
import { OrderModule } from '../order/order.module';
import { DonationModule } from '../donation/donation.module';

@Module({
  imports: [OrderModule, forwardRef(() => DonationModule)],
  controllers: [PaymentCallbackController],
  providers: [PaymentGatewayService, PaymentCallbackService],
  exports: [PaymentGatewayService, PaymentCallbackService],
})
export class PaymentModule {}
