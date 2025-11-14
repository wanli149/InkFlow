import validator from 'validator';

export class ValidationUtils {
  static isValidEmail(email: string): boolean {
    return validator.isEmail(email);
  }

  static isValidPassword(password: string): boolean {
    // At least 8 characters, contains uppercase, lowercase, number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  }

  static isValidUsername(username: string): boolean {
    // 3-30 characters, alphanumeric and underscores only
    const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
    return usernameRegex.test(username);
  }

  static isValidSlug(slug: string): boolean {
    // Lowercase letters, numbers, and hyphens only
    const slugRegex = /^[a-z0-9-]+$/;
    return slugRegex.test(slug);
  }

  static isValidUrl(url: string): boolean {
    return validator.isURL(url, {
      protocols: ['http', 'https'],
      require_protocol: true,
    });
  }

  static sanitizeHtml(html: string): string {
    // Basic HTML sanitization - remove script tags and dangerous attributes
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/on\w+="[^"]*"/gi, '')
      .replace(/javascript:/gi, '');
  }

  static isValidFileType(mimeType: string, allowedTypes: string[]): boolean {
    return allowedTypes.includes(mimeType);
  }

  static isValidFileSize(size: number, maxSize: number): boolean {
    return size <= maxSize;
  }

  static validatePostTitle(title: string): string | null {
    if (!title || title.trim().length === 0) {
      return 'Title is required';
    }
    if (title.length > 500) {
      return 'Title must be less than 500 characters';
    }
    return null;
  }

  static validatePostContent(content: string): string | null {
    if (!content || content.trim().length === 0) {
      return 'Content is required';
    }
    if (content.length > 100000) {
      return 'Content must be less than 100,000 characters';
    }
    return null;
  }
}

// Export validation utilities
export * from './validation/input-sanitizer';
export * from './validation/json-schema-validator';
export * from './validation/file-validator';