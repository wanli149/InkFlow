import { Module } from '@nestjs/common';
import { AdResolver, AdViewResolver, AdRewardConfigResolver } from './ad.resolver';
import { AdService } from './ad.service';

@Module({
  providers: [AdResolver, AdViewResolver, AdRewardConfigResolver, AdService],
  exports: [AdService],
})
export class AdModule {}
