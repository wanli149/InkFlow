/**
 * 邮件相关类型定义
 */

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export enum EmailTemplate {
  PASSWORD_RESET = 'PASSWORD_RESET',
  WELCOME = 'WELCOME',
  SUBSCRIPTION_EXPIRY = 'SUBSCRIPTION_EXPIRY',
  SUBSCRIPTION_SUCCESS = 'SUBSCRIPTION_SUCCESS',
  ORDER_CONFIRMATION = 'ORDER_CONFIRMATION',
}

export interface EmailTemplateData {
  [key: string]: any;
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}
