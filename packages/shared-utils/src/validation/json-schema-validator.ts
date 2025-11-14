import Ajv, { ValidateFunction } from 'ajv';

/**
 * JSON Schema 验证器
 */
export class JsonSchemaValidator {
  private ajv: any;
  private validators: Map<string, ValidateFunction> = new Map();

  constructor() {
    this.ajv = new Ajv({
      allErrors: true,
      removeAdditional: true, // 移除额外的属性
      useDefaults: true, // 使用默认值
      coerceTypes: true, // 类型强制转换
    });
    // addFormats(this.ajv); // 暂时注释掉，因为包不可用
  }

  /**
   * 注册 Schema
   */
  registerSchema<T>(schemaId: string, schema: any): void {
    const validate = this.ajv.compile(schema);
    this.validators.set(schemaId, validate);
  }

  /**
   * 验证数据
   */
  validate<T>(schemaId: string, data: unknown): { valid: boolean; data?: T; errors?: string[] } {
    const validator = this.validators.get(schemaId);

    if (!validator) {
      throw new Error(`Schema ${schemaId} not found`);
    }

    const valid = validator(data);

    if (!valid) {
      const errors = validator.errors?.map(
        (err) => `${(err as any).instancePath || ''} ${err.message}`,
      ) || [];
      return { valid: false, errors };
    }

    return { valid: true, data: data as T };
  }

  /**
   * 验证并抛出错误
   */
  validateOrThrow<T>(schemaId: string, data: unknown): T {
    const result = this.validate<T>(schemaId, data);

    if (!result.valid) {
      throw new Error(`Validation failed: ${result.errors?.join(', ')}`);
    }

    return result.data!;
  }
}

// 单例实例
export const jsonSchemaValidator = new JsonSchemaValidator();
