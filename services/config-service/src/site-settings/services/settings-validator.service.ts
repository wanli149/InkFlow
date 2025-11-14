import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import Ajv, { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import { settingsSchemaMap } from '../schemas/settings.schema';

@Injectable()
export class SettingsValidatorService {
  private readonly logger = new Logger(SettingsValidatorService.name);
  private readonly ajv: any;
  private readonly validators: Map<string, ValidateFunction>;

  constructor() {
    // 初始化 AJV
    this.ajv = new Ajv({
      allErrors: true,
      removeAdditional: true, // 移除额外的属性
      useDefaults: true,
      coerceTypes: true,
    });

    // 添加格式验证（email, uri 等）
    addFormats(this.ajv);

    // 编译所有 Schema
    this.validators = new Map();
    Object.entries(settingsSchemaMap).forEach(([key, schema]) => {
      this.validators.set(key, this.ajv.compile(schema));
    });

    this.logger.log('Settings validator initialized');
  }

  /**
   * 验证设置数据
   */
  validate(key: string, data: any): void {
    const validator = this.validators.get(key);

    if (!validator) {
      this.logger.warn(`No validator found for key: ${key}`);
      return; // 如果没有对应的 validator，跳过验证
    }

    const valid = validator(data);

    if (!valid) {
      const errors = validator.errors || [];
      const errorMessages = errors.map((err: any) => {
        const path = err.instancePath || 'root';
        return `${path}: ${err.message}`;
      });

      this.logger.error(`Validation failed for ${key}:`, errorMessages);

      throw new BadRequestException({
        message: '配置数据验证失败',
        errors: errorMessages,
      });
    }

    this.logger.debug(`Validation passed for ${key}`);
  }

  /**
   * 验证并返回清理后的数据
   */
  validateAndClean(key: string, data: any): any {
    // 深拷贝数据，避免修改原始对象
    const cleanData = JSON.parse(JSON.stringify(data));

    // 验证
    this.validate(key, cleanData);

    // 返回清理后的数据（AJV 会自动移除额外的属性）
    return cleanData;
  }
}
