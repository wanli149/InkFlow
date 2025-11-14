import { Module } from '@nestjs/common';
import { MonetizationIntegrationService } from './monetization-integration.service';

@Module({
  providers: [MonetizationIntegrationService],
  exports: [MonetizationIntegrationService],
})
export class MonetizationIntegrationModule {}