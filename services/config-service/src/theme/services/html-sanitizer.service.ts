import { Injectable } from '@nestjs/common';
import { JSDOM } from 'jsdom';
import DOMPurify from 'dompurify';

@Injectable()
export class HtmlSanitizerService {
  private purify: any;

  constructor() {
    // 创建 JSDOM 窗口用于 DOMPurify
    const window = new JSDOM('').window;
    this.purify = DOMPurify(window as any);

    // 配置允许的标签和属性
    this.configurePurify();
  }

  /**
   * 清理 HTML 内容，移除潜在的危险代码
   */
  sanitizeHtml(html: string): string {
    if (!html || typeof html !== 'string') {
      return '';
    }

    return this.purify.sanitize(html, {
      ALLOWED_TAGS: [
        // 文本格式
        'p', 'br', 'span', 'div',
        'strong', 'b', 'em', 'i', 'u', 's',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        // 列表
        'ul', 'ol', 'li',
        // 链接和图片
        'a', 'img',
        // 表格
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        // 其他
        'blockquote', 'code', 'pre',
      ],
      ALLOWED_ATTR: [
        'href', 'title', 'target', 'rel',
        'src', 'alt', 'width', 'height',
        'class', 'id', 'style',
      ],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
      KEEP_CONTENT: true,
      RETURN_TRUSTED_TYPE: false,
    });
  }

  /**
   * 递归清理配置对象中的所有 HTML 内容
   */
  sanitizeConfig(config: any): any {
    if (!config || typeof config !== 'object') {
      return config;
    }

    if (Array.isArray(config)) {
      return config.map((item) => this.sanitizeConfig(item));
    }

    const sanitized: any = {};

    for (const [key, value] of Object.entries(config)) {
      if (typeof value === 'string') {
        // 检查是否可能包含 HTML（简单启发式）
        if (this.mightContainHtml(value)) {
          sanitized[key] = this.sanitizeHtml(value);
        } else {
          sanitized[key] = value;
        }
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeConfig(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * 检查字符串是否可能包含 HTML
   */
  private mightContainHtml(str: string): boolean {
    return /<[a-z][\s\S]*>/i.test(str);
  }

  /**
   * 配置 DOMPurify 的安全策略
   */
  private configurePurify(): void {
    // 添加钩子以移除所有事件处理器
    this.purify.addHook('afterSanitizeAttributes', (node: any) => {
      // 移除所有 on* 事件属性
      if (node instanceof Element) {
        Array.from(node.attributes).forEach((attr) => {
          if (attr.name.startsWith('on')) {
            node.removeAttribute(attr.name);
          }
        });

        // 清理 style 属性中的危险内容
        if (node.hasAttribute('style')) {
          const style = node.getAttribute('style') || '';
          const cleanStyle = this.sanitizeStyle(style);
          if (cleanStyle) {
            node.setAttribute('style', cleanStyle);
          } else {
            node.removeAttribute('style');
          }
        }

        // 为外部链接添加安全属性
        if (node.tagName === 'A' && node.hasAttribute('href')) {
          const href = node.getAttribute('href') || '';
          if (href.startsWith('http://') || href.startsWith('https://')) {
            node.setAttribute('rel', 'noopener noreferrer');
            if (node.getAttribute('target') === '_blank') {
              // 保持 target="_blank"
            } else {
              node.removeAttribute('target');
            }
          }
        }
      }
    });
  }

  /**
   * 清理 CSS 样式字符串
   */
  private sanitizeStyle(style: string): string {
    // 移除危险的 CSS 属性
    const dangerousProps = [
      'behavior',
      'expression',
      'moz-binding',
      '-moz-binding',
      'javascript:',
      'vbscript:',
    ];

    let cleanStyle = style;

    for (const prop of dangerousProps) {
      const regex = new RegExp(prop, 'gi');
      cleanStyle = cleanStyle.replace(regex, '');
    }

    // 移除 url() 中的 javascript: 等危险协议
    cleanStyle = cleanStyle.replace(
      /url\s*\(\s*['"]?\s*(?:javascript|data|vbscript):/gi,
      'url(',
    );

    return cleanStyle.trim();
  }
}
