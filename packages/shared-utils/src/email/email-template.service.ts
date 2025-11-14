import { Injectable } from '@nestjs/common';
import { EmailTemplate, EmailTemplateData } from './email.types';
import * as templates from './templates';

/**
 * 邮件模板服务
 * 负责渲染邮件模板
 */
@Injectable()
export class EmailTemplateService {
  /**
   * 渲染邮件模板
   */
  render(template: EmailTemplate, data: EmailTemplateData): { subject: string; html: string; text: string } {
    switch (template) {
      case EmailTemplate.PASSWORD_RESET:
        return templates.passwordResetTemplate(data as any);
      case EmailTemplate.WELCOME:
        return templates.welcomeTemplate(data as any);
      case EmailTemplate.SUBSCRIPTION_EXPIRY:
        return templates.subscriptionExpiryTemplate(data as any);
      default:
        throw new Error(`未知的邮件模板: ${template}`);
    }
  }
}
