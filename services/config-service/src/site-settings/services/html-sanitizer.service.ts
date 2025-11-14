import { Injectable, Logger } from '@nestjs/common';
import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';

@Injectable()
export class HtmlSanitizerService {
  private readonly logger = new Logger(HtmlSanitizerService.name);
  private readonly purify: ReturnType<typeof createDOMPurify>;

  constructor() {
    // 创建 JSDOM 窗口环境
    const window = new JSDOM('').window;
    this.purify = createDOMPurify(window as any);

    // 配置 DOMPurify
    this.purify.setConfig({
      ALLOWED_TAGS: [
        // 基本标签
        'p', 'br', 'span', 'div', 'a', 'strong', 'em', 'u', 's',
        // 标题
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        // 列表
        'ul', 'ol', 'li',
        // 表格
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        // 媒体
        'img', 'video', 'audio', 'source',
        // 代码
        'code', 'pre',
        // 引用
        'blockquote', 'cite',
        // 其他
        'hr', 'small', 'sub', 'sup',
      ],
      ALLOWED_ATTR: [
        'href', 'src', 'alt', 'title', 'class', 'id',
        'width', 'height', 'style', 'target', 'rel',
        'controls', 'autoplay', 'loop', 'muted',
      ],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
      ALLOW_DATA_ATTR: false,
      ALLOW_UNKNOWN_PROTOCOLS: false,
      SAFE_FOR_TEMPLATES: true,
    });

    this.logger.log('HTML sanitizer initialized');
  }

  /**
   * 清理 HTML 内容
   */
  sanitize(html: string): string {
    if (!html || typeof html !== 'string') {
      return '';
    }

    const cleaned = this.purify.sanitize(html, {
      RETURN_DOM: false,
      RETURN_DOM_FRAGMENT: false,
    });

    this.logger.debug(`Sanitized HTML: ${html.length} -> ${cleaned.length} chars`);

    return cleaned;
  }

  /**
   * 递归清理对象中的所有 HTML 字段
   * 用于清理配置对象中可能包含 HTML 的字段
   */
  sanitizeObject(obj: any, htmlFields: string[] = []): any {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.sanitizeObject(item, htmlFields));
    }

    const cleaned: any = {};

    for (const [key, value] of Object.entries(obj)) {
      if (htmlFields.includes(key) && typeof value === 'string') {
        // 清理 HTML 字段
        cleaned[key] = this.sanitize(value);
      } else if (typeof value === 'object' && value !== null) {
        // 递归处理嵌套对象
        cleaned[key] = this.sanitizeObject(value, htmlFields);
      } else {
        // 保持原值
        cleaned[key] = value;
      }
    }

    return cleaned;
  }

  /**
   * 清理基本设置中的 HTML 内容
   */
  sanitizeBasicSettings(settings: any): any {
    return this.sanitizeObject(settings, [
      'customCode', // analytics.customCode
    ]);
  }

  /**
   * 清理 SEO 设置中的 HTML 内容
   */
  sanitizeSeoSettings(settings: any): any {
    // SEO 设置通常不包含 HTML，但为了安全起见还是清理
    return this.sanitizeObject(settings, []);
  }

  /**
   * 根据设置类型清理
   */
  sanitizeSettings(key: string, settings: any): any {
    switch (key) {
      case 'basic_settings':
        return this.sanitizeBasicSettings(settings);
      case 'seo_settings':
        return this.sanitizeSeoSettings(settings);
      default:
        // 其他设置类型，清理常见的 HTML 字段
        return this.sanitizeObject(settings, ['customCode', 'html', 'content']);
    }
  }
}
