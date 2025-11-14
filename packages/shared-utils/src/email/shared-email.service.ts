import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as nodemailer from 'nodemailer';
import { EmailOptions, EmailTemplate, EmailTemplateData } from './email.types';
import { EmailTemplateService } from './email-template.service';
import { ServiceRegistry } from '../config/service-registry';

/**
 * 共享邮件服务
 * 统一的邮件发送服务，供所有微服务使用
 */
@Injectable()
export class SharedEmailService {
  private readonly logger = new Logger(SharedEmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(
    private readonly httpService: HttpService,
    private readonly templateService: EmailTemplateService,
  ) {}

  /**
   * 初始化邮件服务
   */
  async initialize(): Promise<void> {
    try {
      const emailSettings = await this.getEmailSettings();
      
      if (!emailSettings?.smtp) {
        this.logger.warn('邮件服务未配置，将使用日志模式');
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: emailSettings.smtp.host,
        port: emailSettings.smtp.port,
        secure: emailSettings.smtp.secure || false,
        auth: {
          user: emailSettings.smtp.auth.user,
          pass: emailSettings.smtp.auth.pass,
        },
      });

      await this.transporter.verify();
      this.logger.log('邮件服务初始化成功');
    } catch (error) {
      this.logger.error('邮件服务初始化失败:', error);
      this.transporter = null;
    }
  }

  /**
   * 发送邮件
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      if (!this.transporter) {
        // 日志模式 - 用于开发环境
        this.logger.log('📧 [邮件日志模式]');
        this.logger.log(`收件人: ${options.to}`);
        this.logger.log(`主题: ${options.subject}`);
        this.logger.log(`内容: ${options.text || options.html.substring(0, 100)}...`);
        return true;
      }

      const info = await this.transporter.sendMail({
        from: options.from || process.env['EMAIL_FROM'] || 'noreply@inkflow.com',
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`邮件发送成功: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error('邮件发送失败:', error);
      return false;
    }
  }

  /**
   * 使用模板发送邮件
   */
  async sendTemplateEmail(
    template: EmailTemplate,
    to: string,
    data: EmailTemplateData,
  ): Promise<boolean> {
    const { subject, html, text } = this.templateService.render(template, data);
    
    return this.sendEmail({
      to,
      subject,
      html,
      text,
    });
  }

  /**
   * 发送密码重置邮件
   */
  async sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
    const frontendUrl = ServiceRegistry.getUrl('theme-client');
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

    return this.sendTemplateEmail(
      EmailTemplate.PASSWORD_RESET,
      email,
      { resetUrl, expiresIn: '1 小时' },
    );
  }

  /**
   * 发送欢迎邮件
   */
  async sendWelcomeEmail(email: string, username: string): Promise<boolean> {
    return this.sendTemplateEmail(
      EmailTemplate.WELCOME,
      email,
      { username },
    );
  }

  /**
   * 发送订阅到期提醒邮件
   */
  async sendSubscriptionExpiryReminder(
    email: string,
    username: string,
    daysLeft: number,
    tierName: string,
  ): Promise<boolean> {
    const frontendUrl = ServiceRegistry.getUrl('theme-client');
    const renewUrl = `${frontendUrl}/subscription`;

    return this.sendTemplateEmail(
      EmailTemplate.SUBSCRIPTION_EXPIRY,
      email,
      { username, daysLeft, tierName, renewUrl },
    );
  }

  /**
   * 从配置服务获取邮件设置
   */
  private async getEmailSettings(): Promise<any> {
    try {
      const configServiceUrl = ServiceRegistry.getUrl('config');
      const query = `
        query GetEmailSettings {
          emailSettings {
            key
            settings
          }
        }
      `;

      const response = await firstValueFrom(
        this.httpService.post(`${configServiceUrl}/graphql`, { query }),
      );

      return (response as any).data?.data?.emailSettings?.settings;
    } catch (error) {
      this.logger.error('获取邮件配置失败:', error);
      return null;
    }
  }
}
