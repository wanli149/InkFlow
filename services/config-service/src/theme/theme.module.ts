import { Module } from '@nestjs/common';
import { ThemeResolver } from './theme.resolver';
import { ThemeService } from './theme.service';
import { ThemeValidatorService } from './services/theme-validator.service';
import { HtmlSanitizerService } from './services/html-sanitizer.service';
import { ThemeSchemaValidatorService } from './services/theme-schema-validator.service';

@Module({
  providers: [
    ThemeResolver,
    ThemeService,
    ThemeValidatorService,
    HtmlSanitizerService,
    ThemeSchemaValidatorService,
  ],
  exports: [ThemeService],
})
export class ThemeModule {}
