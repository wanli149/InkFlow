import DOMPurify from 'isomorphic-dompurify';

/**
 * 输入数据清理工具
 */
export class InputSanitizer {
  /**
   * 清理 HTML 内容
   * 使用白名单策略，只允许安全的标签和属性
   */
  static sanitizeHtml(html: string, options?: SanitizeHtmlOptions): string {
    const config = {
      ALLOWED_TAGS: options?.allowedTags || [
        'p', 'br', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'blockquote', 'code', 'pre',
        'img', 'figure', 'figcaption',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'div', 'span',
      ],
      ALLOWED_ATTR: options?.allowedAttributes || [
        'href', 'title', 'target', 'rel',
        'src', 'alt', 'width', 'height',
        'class', 'id',
      ],
      ALLOW_DATA_ATTR: false,
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    } as const;

    return DOMPurify.sanitize(html, config);
  }

  /**
   * 清理纯文本（移除所有 HTML 标签）
   */
  static sanitizeText(text: string): string {
    return DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
  }

  /**
   * 清理 URL
   */
  static sanitizeUrl(url: string): string {
    try {
      const parsed = new URL(url);
      
      // 只允许 http 和 https 协议
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Invalid protocol');
      }

      return parsed.toString();
    } catch {
      return '';
    }
  }

  /**
   * 清理文件名
   */
  static sanitizeFilename(filename: string): string {
    // 移除路径分隔符和特殊字符
    return filename
      .replace(/[\/\\]/g, '')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .substring(0, 255);
  }

  /**
   * 清理 JSON 对象中的 HTML 内容
   */
  static sanitizeJsonHtml(obj: any, htmlFields: string[]): any {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.sanitizeJsonHtml(item, htmlFields));
    }

    const sanitized: any = {};

    for (const [key, value] of Object.entries(obj)) {
      if (htmlFields.includes(key) && typeof value === 'string') {
        sanitized[key] = this.sanitizeHtml(value);
      } else if (typeof value === 'object') {
        sanitized[key] = this.sanitizeJsonHtml(value, htmlFields);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * 转义特殊字符（用于防止 XSS）
   */
  static escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      '/': '&#x2F;',
    };

    return text.replace(/[&<>"'/]/g, (char) => map[char] || char);
  }
}

export interface SanitizeHtmlOptions {
  allowedTags?: string[];
  allowedAttributes?: string[];
}
