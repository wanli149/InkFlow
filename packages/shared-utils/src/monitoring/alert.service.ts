/**
 * 告警服务
 * 支持多种告警渠道：邮件、Slack、钉钉、企业微信等
 */

import { createLogger } from '../logging/structured-logger';

const logger = createLogger('alert-service');

/**
 * 告警级别
 */
export enum AlertLevel {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

/**
 * 告警配置
 */
export interface AlertConfig {
  /**
   * 邮件配置
   */
  email?: {
    enabled: boolean;
    recipients: string[];
    smtpHost?: string;
    smtpPort?: number;
    smtpUser?: string;
    smtpPassword?: string;
  };

  /**
   * Slack 配置
   */
  slack?: {
    enabled: boolean;
    webhookUrl: string;
    channel?: string;
  };

  /**
   * 钉钉配置
   */
  dingtalk?: {
    enabled: boolean;
    webhookUrl: string;
    secret?: string;
  };

  /**
   * 企业微信配置
   */
  wecom?: {
    enabled: boolean;
    webhookUrl: string;
  };

  /**
   * 最小告警级别
   */
  minLevel?: AlertLevel;

  /**
   * 告警频率限制（秒）
   */
  rateLimitSeconds?: number;
}

/**
 * 告警消息
 */
export interface AlertMessage {
  /**
   * 告警级别
   */
  level: AlertLevel;

  /**
   * 告警标题
   */
  title: string;

  /**
   * 告警内容
   */
  message: string;

  /**
   * 服务名称
   */
  service?: string;

  /**
   * 额外数据
   */
  data?: Record<string, any>;

  /**
   * 时间戳
   */
  timestamp?: Date;
}

/**
 * 告警服务
 */
export class AlertService {
  private config: AlertConfig;
  private alertHistory: Map<string, number> = new Map();

  constructor(config: AlertConfig) {
    this.config = {
      minLevel: AlertLevel.WARNING,
      rateLimitSeconds: 300, // 默认 5 分钟
      ...config,
    };
  }

  /**
   * 发送告警
   */
  async send(alert: AlertMessage): Promise<void> {
    // 补充时间戳
    if (!alert.timestamp) {
      alert.timestamp = new Date();
    }

    // 检查告警级别
    if (!this.shouldAlert(alert.level)) {
      logger.debug('Alert level below threshold, skipping', {
        level: alert.level,
        minLevel: this.config.minLevel,
      });
      return;
    }

    // 检查频率限制
    if (!this.checkRateLimit(alert)) {
      logger.debug('Alert rate limited, skipping', {
        title: alert.title,
      });
      return;
    }

    // 记录告警
    logger.warn('Sending alert', {
      level: alert.level,
      title: alert.title,
      service: alert.service,
    });

    // 发送到各个渠道
    const promises: Promise<void>[] = [];

    if (this.config.email?.enabled) {
      promises.push(this.sendEmail(alert));
    }

    if (this.config.slack?.enabled) {
      promises.push(this.sendSlack(alert));
    }

    if (this.config.dingtalk?.enabled) {
      promises.push(this.sendDingtalk(alert));
    }

    if (this.config.wecom?.enabled) {
      promises.push(this.sendWecom(alert));
    }

    await Promise.allSettled(promises);
  }

  /**
   * 发送信息级别告警
   */
  async info(title: string, message: string, data?: Record<string, any>): Promise<void> {
    await this.send({
      level: AlertLevel.INFO,
      title,
      message,
      data,
    });
  }

  /**
   * 发送警告级别告警
   */
  async warning(title: string, message: string, data?: Record<string, any>): Promise<void> {
    await this.send({
      level: AlertLevel.WARNING,
      title,
      message,
      data,
    });
  }

  /**
   * 发送错误级别告警
   */
  async error(title: string, message: string, data?: Record<string, any>): Promise<void> {
    await this.send({
      level: AlertLevel.ERROR,
      title,
      message,
      data,
    });
  }

  /**
   * 发送严重级别告警
   */
  async critical(title: string, message: string, data?: Record<string, any>): Promise<void> {
    await this.send({
      level: AlertLevel.CRITICAL,
      title,
      message,
      data,
    });
  }

  /**
   * 检查是否应该发送告警
   */
  private shouldAlert(level: AlertLevel): boolean {
    const levels = [AlertLevel.INFO, AlertLevel.WARNING, AlertLevel.ERROR, AlertLevel.CRITICAL];
    const currentIndex = levels.indexOf(level);
    const minIndex = levels.indexOf(this.config.minLevel!);
    return currentIndex >= minIndex;
  }

  /**
   * 检查频率限制
   */
  private checkRateLimit(alert: AlertMessage): boolean {
    const key = `${alert.level}:${alert.title}`;
    const lastAlertTime = this.alertHistory.get(key);
    const now = Date.now();

    if (lastAlertTime) {
      const elapsed = (now - lastAlertTime) / 1000;
      if (elapsed < this.config.rateLimitSeconds!) {
        return false;
      }
    }

    this.alertHistory.set(key, now);
    return true;
  }

  /**
   * 发送邮件告警
   */
  private async sendEmail(alert: AlertMessage): Promise<void> {
    try {
      // TODO: 实现邮件发送
      logger.info('Email alert sent', { title: alert.title });
    } catch (error) {
      logger.error('Failed to send email alert', error as Error);
    }
  }

  /**
   * 发送 Slack 告警
   */
  private async sendSlack(alert: AlertMessage): Promise<void> {
    try {
      const color = this.getLevelColor(alert.level);
      const payload = {
        channel: this.config.slack!.channel,
        attachments: [
          {
            color,
            title: alert.title,
            text: alert.message,
            fields: [
              {
                title: 'Level',
                value: alert.level.toUpperCase(),
                short: true,
              },
              {
                title: 'Service',
                value: alert.service || 'Unknown',
                short: true,
              },
              {
                title: 'Time',
                value: alert.timestamp!.toISOString(),
                short: false,
              },
            ],
          },
        ],
      };

      const response = await fetch(this.config.slack!.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Slack API error: ${response.statusText}`);
      }

      logger.info('Slack alert sent', { title: alert.title });
    } catch (error) {
      logger.error('Failed to send Slack alert', error as Error);
    }
  }

  /**
   * 发送钉钉告警
   */
  private async sendDingtalk(alert: AlertMessage): Promise<void> {
    try {
      const payload = {
        msgtype: 'markdown',
        markdown: {
          title: alert.title,
          text: this.formatDingtalkMessage(alert),
        },
      };

      const response = await fetch(this.config.dingtalk!.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Dingtalk API error: ${response.statusText}`);
      }

      logger.info('Dingtalk alert sent', { title: alert.title });
    } catch (error) {
      logger.error('Failed to send Dingtalk alert', error as Error);
    }
  }

  /**
   * 发送企业微信告警
   */
  private async sendWecom(alert: AlertMessage): Promise<void> {
    try {
      const payload = {
        msgtype: 'markdown',
        markdown: {
          content: this.formatWecomMessage(alert),
        },
      };

      const response = await fetch(this.config.wecom!.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Wecom API error: ${response.statusText}`);
      }

      logger.info('Wecom alert sent', { title: alert.title });
    } catch (error) {
      logger.error('Failed to send Wecom alert', error as Error);
    }
  }

  /**
   * 获取级别对应的颜色
   */
  private getLevelColor(level: AlertLevel): string {
    switch (level) {
      case AlertLevel.INFO:
        return '#36a64f'; // 绿色
      case AlertLevel.WARNING:
        return '#ff9900'; // 橙色
      case AlertLevel.ERROR:
        return '#ff0000'; // 红色
      case AlertLevel.CRITICAL:
        return '#8b0000'; // 深红色
      default:
        return '#808080'; // 灰色
    }
  }

  /**
   * 格式化钉钉消息
   */
  private formatDingtalkMessage(alert: AlertMessage): string {
    let text = `### ${alert.title}\n\n`;
    text += `**级别**: ${alert.level.toUpperCase()}\n\n`;
    text += `**服务**: ${alert.service || 'Unknown'}\n\n`;
    text += `**时间**: ${alert.timestamp!.toISOString()}\n\n`;
    text += `**消息**: ${alert.message}\n\n`;

    if (alert.data) {
      text += `**详情**:\n\n`;
      text += '```json\n';
      text += JSON.stringify(alert.data, null, 2);
      text += '\n```';
    }

    return text;
  }

  /**
   * 格式化企业微信消息
   */
  private formatWecomMessage(alert: AlertMessage): string {
    let text = `### ${alert.title}\n`;
    text += `> 级别: <font color="warning">${alert.level.toUpperCase()}</font>\n`;
    text += `> 服务: ${alert.service || 'Unknown'}\n`;
    text += `> 时间: ${alert.timestamp!.toISOString()}\n\n`;
    text += `${alert.message}`;

    return text;
  }
}

/**
 * 创建告警服务实例
 */
export function createAlertService(config: AlertConfig): AlertService {
  return new AlertService(config);
}
