import { Module } from '@nestjs/common';
import { SiteSettingsService } from './site-settings.service';
import { SiteSettingsResolver } from './site-settings.resolver';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { SettingsValidatorService } from './services/settings-validator.service';
import { HtmlSanitizerService } from './services/html-sanitizer.service';
import { CryptoService } from './services/crypto.service';

@Module({
  imports: [PrismaModule, RedisModule],
  providers: [
    SiteSettingsService,
    SiteSettingsResolver,
    SettingsValidatorService,
    HtmlSanitizerService,
    CryptoService,
  ],
  exports: [SiteSettingsService],
})
export class SiteSettingsModule {}
