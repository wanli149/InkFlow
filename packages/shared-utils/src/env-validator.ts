/**
 * 环境变量验证工具
 * 用于在服务启动时验证必需的环境变量
 */

export interface EnvValidationRule {
  key: string;
  required: boolean;
  type?: 'string' | 'number' | 'boolean' | 'url' | 'email';
  pattern?: RegExp;
  defaultValue?: string;
  validator?: (value: string) => boolean;
  errorMessage?: string;
}

export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export class EnvValidator {
  private rules: EnvValidationRule[] = [];

  /**
   * 添加验证规则
   */
  addRule(rule: EnvValidationRule): this {
    this.rules.push(rule);
    return this;
  }

  /**
   * 批量添加验证规则
   */
  addRules(rules: EnvValidationRule[]): this {
    this.rules.push(...rules);
    return this;
  }

  /**
   * 验证环境变量
   */
  validate(): EnvValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const rule of this.rules) {
      const value = process.env[rule.key];

      // 检查必需字段
      if (rule.required && !value) {
        errors.push(
          rule.errorMessage || `Missing required environment variable: ${rule.key}`
        );
        continue;
      }

      // 如果不是必需且没有值，跳过
      if (!value) {
        continue;
      }

      // 类型验证
      if (rule.type) {
        const typeError = this.validateType(rule.key, value, rule.type);
        if (typeError) {
          errors.push(typeError);
          continue;
        }
      }

      // 正则验证
      if (rule.pattern && !rule.pattern.test(value)) {
        errors.push(
          `Invalid format for ${rule.key}: expected pattern ${rule.pattern}`
        );
        continue;
      }

      // 自定义验证器
      if (rule.validator && !rule.validator(value)) {
        errors.push(
          rule.errorMessage || `Validation failed for ${rule.key}`
        );
        continue;
      }

      // 检查是否使用了默认值（安全警告）
      if (rule.defaultValue && value === rule.defaultValue) {
        warnings.push(
          `⚠️  Using default value for ${rule.key}. Please change it in production!`
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * 验证并抛出错误
   */
  validateOrThrow(): void {
    const result = this.validate();

    // 打印警告
    if (result.warnings.length > 0) {
      console.warn('\n⚠️  Environment Variable Warnings:');
      result.warnings.forEach((warning) => console.warn(`  ${warning}`));
      console.warn('');
    }

    // 如果有错误，抛出异常
    if (!result.valid) {
      console.error('\n❌ Environment Variable Validation Failed:');
      result.errors.forEach((error) => console.error(`  ${error}`));
      console.error('');
      throw new Error('Environment validation failed. Please check your .env file.');
    }

    console.log('✅ Environment variables validated successfully\n');
  }

  /**
   * 类型验证
   */
  private validateType(
    key: string,
    value: string,
    type: 'string' | 'number' | 'boolean' | 'url' | 'email'
  ): string | null {
    switch (type) {
      case 'number':
        if (isNaN(Number(value))) {
          return `${key} must be a number, got: ${value}`;
        }
        break;

      case 'boolean':
        if (!['true', 'false', '1', '0'].includes(value.toLowerCase())) {
          return `${key} must be a boolean (true/false), got: ${value}`;
        }
        break;

      case 'url':
        try {
          new URL(value);
        } catch {
          return `${key} must be a valid URL, got: ${value}`;
        }
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return `${key} must be a valid email, got: ${value}`;
        }
        break;
    }

    return null;
  }
}

/**
 * 创建通用的服务环境验证器
 */
export function createServiceEnvValidator(serviceName: string): EnvValidator {
  const validator = new EnvValidator();

  // 通用规则
  validator.addRules([
    {
      key: 'NODE_ENV',
      required: true,
      type: 'string',
      validator: (value) => ['development', 'production', 'test'].includes(value),
      errorMessage: 'NODE_ENV must be one of: development, production, test',
    },
    {
      key: 'PORT',
      required: false,
      type: 'number',
    },
  ]);

  return validator;
}

/**
 * 数据库环境验证规则
 */
export function getDatabaseEnvRules(prefix = ''): EnvValidationRule[] {
  const key = prefix ? `${prefix}_DATABASE_URL` : 'DATABASE_URL';
  return [
    {
      key,
      required: true,
      type: 'string',
      validator: (value) => value.startsWith('postgresql://'),
      errorMessage: `${key} must be a valid PostgreSQL connection string`,
    },
  ];
}

/**
 * Redis 环境验证规则
 */
export function getRedisEnvRules(): EnvValidationRule[] {
  return [
    {
      key: 'REDIS_HOST',
      required: true,
      type: 'string',
    },
    {
      key: 'REDIS_PORT',
      required: true,
      type: 'number',
    },
  ];
}

/**
 * JWT 环境验证规则
 */
export function getJWTEnvRules(): EnvValidationRule[] {
  const dangerousDefaults = [
    'your-super-secret-jwt-access-key-change-in-production',
    'your-super-secret-jwt-refresh-key-change-in-production',
    'secret',
    'change-me',
  ];

  return [
    {
      key: 'JWT_ACCESS_SECRET',
      required: true,
      type: 'string',
      validator: (value) => {
        if (value.length < 32) return false;
        if (dangerousDefaults.includes(value)) return false;
        return true;
      },
      errorMessage:
        'JWT_ACCESS_SECRET must be at least 32 characters and not use default value',
    },
    {
      key: 'JWT_REFRESH_SECRET',
      required: true,
      type: 'string',
      validator: (value) => {
        if (value.length < 32) return false;
        if (dangerousDefaults.includes(value)) return false;
        return true;
      },
      errorMessage:
        'JWT_REFRESH_SECRET must be at least 32 characters and not use default value',
    },
    {
      key: 'JWT_ACCESS_EXPIRES_IN',
      required: false,
      type: 'string',
      pattern: /^\d+[smhd]$/,
      errorMessage: 'JWT_ACCESS_EXPIRES_IN must be in format: 15m, 1h, 7d, etc.',
    },
    {
      key: 'JWT_REFRESH_EXPIRES_IN',
      required: false,
      type: 'string',
      pattern: /^\d+[smhd]$/,
      errorMessage: 'JWT_REFRESH_EXPIRES_IN must be in format: 15m, 1h, 7d, etc.',
    },
  ];
}

/**
 * S3/MinIO 环境验证规则
 */
export function getS3EnvRules(): EnvValidationRule[] {
  return [
    {
      key: 'S3_ENDPOINT',
      required: true,
      type: 'url',
    },
    {
      key: 'S3_ACCESS_KEY',
      required: true,
      type: 'string',
    },
    {
      key: 'S3_SECRET_KEY',
      required: true,
      type: 'string',
      validator: (value) => value.length >= 8,
      errorMessage: 'S3_SECRET_KEY must be at least 8 characters',
    },
    {
      key: 'S3_BUCKET_NAME',
      required: true,
      type: 'string',
    },
  ];
}
