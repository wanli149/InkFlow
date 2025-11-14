import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { SettingsValidatorService } from '../settings-validator.service';

describe('SettingsValidatorService', () => {
  let service: SettingsValidatorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SettingsValidatorService],
    }).compile();

    service = module.get<SettingsValidatorService>(SettingsValidatorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validate - basic_settings', () => {
    it('should validate correct basic settings', () => {
      const validSettings = {
        siteName: 'My Blog',
        siteUrl: 'https://example.com',
        language: 'zh-CN',
        postsPerPage: 10,
      };

      expect(() => service.validate('basic_settings', validSettings)).not.toThrow();
    });

    it('should reject missing required fields', () => {
      const invalidSettings = {
        siteDescription: 'A blog',
      };

      expect(() => service.validate('basic_settings', invalidSettings)).toThrow(BadRequestException);
    });

    it('should reject invalid URL format', () => {
      const invalidSettings = {
        siteName: 'My Blog',
        siteUrl: 'not-a-valid-url',
      };

      expect(() => service.validate('basic_settings', invalidSettings)).toThrow(BadRequestException);
    });

    it('should reject invalid enum values', () => {
      const invalidSettings = {
        siteName: 'My Blog',
        siteUrl: 'https://example.com',
        language: 'invalid-language',
      };

      expect(() => service.validate('basic_settings', invalidSettings)).toThrow(BadRequestException);
    });

    it('should reject values exceeding max length', () => {
      const invalidSettings = {
        siteName: 'A'.repeat(101), // 超过 100 字符
        siteUrl: 'https://example.com',
      };

      expect(() => service.validate('basic_settings', invalidSettings)).toThrow(BadRequestException);
    });
  });

  describe('validate - seo_settings', () => {
    it('should validate correct SEO settings', () => {
      const validSettings = {
        site: {
          name: 'My Blog',
          description: 'A great blog',
          url: 'https://example.com',
          keywords: ['blog', 'tech'],
        },
        rss: {
          enabled: true,
          itemCount: 20,
        },
      };

      expect(() => service.validate('seo_settings', validSettings)).not.toThrow();
    });

    it('should reject invalid Google Analytics ID format', () => {
      const invalidSettings = {
        site: {
          name: 'My Blog',
          description: 'A blog',
          url: 'https://example.com',
        },
        analytics: {
          googleAnalyticsId: 'invalid-format',
        },
      };

      expect(() => service.validate('seo_settings', invalidSettings)).toThrow(BadRequestException);
    });
  });

  describe('validate - email_settings', () => {
    it('should validate correct email settings', () => {
      const validSettings = {
        smtp: {
          host: 'smtp.gmail.com',
          port: 587,
          auth: {
            user: 'user@gmail.com',
            pass: 'password',
          },
        },
        from: {
          name: 'My Blog',
          email: 'noreply@example.com',
        },
      };

      expect(() => service.validate('email_settings', validSettings)).not.toThrow();
    });

    it('should reject invalid email format', () => {
      const invalidSettings = {
        smtp: {
          host: 'smtp.gmail.com',
          port: 587,
          auth: {
            user: 'user@gmail.com',
            pass: 'password',
          },
        },
        from: {
          name: 'My Blog',
          email: 'not-an-email',
        },
      };

      expect(() => service.validate('email_settings', invalidSettings)).toThrow(BadRequestException);
    });

    it('should reject invalid port number', () => {
      const invalidSettings = {
        smtp: {
          host: 'smtp.gmail.com',
          port: 99999, // 超过 65535
          auth: {
            user: 'user@gmail.com',
            pass: 'password',
          },
        },
        from: {
          name: 'My Blog',
          email: 'noreply@example.com',
        },
      };

      expect(() => service.validate('email_settings', invalidSettings)).toThrow(BadRequestException);
    });
  });

  describe('validate - ai_settings', () => {
    it('should validate correct AI settings', () => {
      const validSettings = {
        openaiApiKey: 'sk-1234567890abcdefghij',
        openaiModel: 'gpt-3.5-turbo',
      };

      expect(() => service.validate('ai_settings', validSettings)).not.toThrow();
    });

    it('should reject missing API key', () => {
      const invalidSettings = {
        openaiModel: 'gpt-3.5-turbo',
      };

      expect(() => service.validate('ai_settings', invalidSettings)).toThrow(BadRequestException);
    });

    it('should reject invalid model name', () => {
      const invalidSettings = {
        openaiApiKey: 'sk-1234567890abcdefghij',
        openaiModel: 'invalid-model',
      };

      expect(() => service.validate('ai_settings', invalidSettings)).toThrow(BadRequestException);
    });
  });

  describe('validateAndClean', () => {
    it('should remove additional properties', () => {
      const settings = {
        siteName: 'My Blog',
        siteUrl: 'https://example.com',
        extraField: 'should be removed',
      };

      const cleaned = service.validateAndClean('basic_settings', settings);

      expect(cleaned.siteName).toBe('My Blog');
      expect(cleaned.siteUrl).toBe('https://example.com');
      expect(cleaned.extraField).toBeUndefined();
    });

    it('should not modify original object', () => {
      const settings = {
        siteName: 'My Blog',
        siteUrl: 'https://example.com',
        extraField: 'test',
      };

      const cleaned = service.validateAndClean('basic_settings', settings);

      expect(settings.extraField).toBe('test'); // 原对象不变
      expect(cleaned.extraField).toBeUndefined(); // 清理后的对象移除了额外字段
    });
  });

  describe('validate - unknown key', () => {
    it('should skip validation for unknown keys', () => {
      const settings = { anything: 'goes' };

      // 不应该抛出错误
      expect(() => service.validate('unknown_key', settings)).not.toThrow();
    });
  });
});
