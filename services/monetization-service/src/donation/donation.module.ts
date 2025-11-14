import { Module, forwardRef } from '@nestjs/common';
import { DonationService } from './donation.service';
import { DonationResolver } from './donation.resolver';
import { PrismaModule } from '../prisma/prisma.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [PrismaModule, forwardRef(() => PaymentModule)],
  providers: [DonationService, DonationResolver],
  exports: [DonationService],
})
export class DonationModule {}
