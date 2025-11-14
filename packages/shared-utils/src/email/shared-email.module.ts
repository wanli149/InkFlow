import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SharedEmailService } from './shared-email.service';
import { EmailTemplateService } from './email-template.service';

/**
 * 共享邮件模块
 * 使用 @Global() 装饰器使其在整个应用中可用
 */
@Global()
@Module({
  imports: [HttpModule.register({})],
  providers: [SharedEmailService, EmailTemplateService],
  exports: [SharedEmailService],
})
export class SharedEmailModule {}
