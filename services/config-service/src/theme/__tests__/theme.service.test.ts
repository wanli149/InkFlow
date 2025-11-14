import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ThemeService } from '../theme.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { HtmlSanitizerService } from '../services/html-sanitizer.service';
import { ThemeValidatorService } from '../services/theme-validator.service';
import { ThemeSchemaValidatorService } from '../services/theme-schema-validator.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let prismaService: PrismaService;
  let redisService: RedisService;
  let htmlSanitizerService: HtmlSanitizerService;
  let themeValidatorService: ThemeValidatorService;
  let schemaValidatorService: ThemeSchemaValidatorService;

  const mockThemeSettings = {
    id: 'theme-1',
    themeId: 'puyu',
    configJson: {
      colors: {
        primaryBackground: '#F8F7F2',
        secondaryBackground: '#FFFFFF',
        headingText: '#1F1F1F',
        accentColor: '#3A5F5B',
        borderColor: '#E5E5E5',
      },
      typography: {
        fontStack: 'system-serif',
        baseFontSize: 17,
        baseLineHeight: 1.8,
        headingStyle: 'CLASSIC',
      },
      layout: {
        contentMaxWidth: 720,
        sidebarEnabled: true,
        borderRadius: 6,
        shadowIntensity: 'SUBTLE',
        transitionSpeed: 300,
        hoverEffect: 'LIFT_SHADOW',
        smoothScrollEnabled: true,
      },
      postListModules: [],
      homePageModules: [],
      sidebarWidgets: [],
    },
    updatedAt: new Date(),
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ThemeService,
        {
          provide: PrismaService,
          useValue: {
            themeSettings: {
              findUnique: jest.fn(),
              upsert: jest.fn(),
            },
          },
        },
        {
          provide: RedisService,
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
          },
        },
        {
          provide: HtmlSanitizerService,
          useValue: {
            sanitizeConfig: jest.fn((config) => config),
          },
        },
        {
          provide: ThemeValidatorService,
          useValue: {
            validateThemeConfig: jest.fn(),
          },
        },
        {
          provide: ThemeSchemaValidatorService,
          useValue: {
            validateThemeConfig: jest.fn(() => ({ valid: true, errors: [] })),
          },
        },
      ],
    }).compile();

    service = module.get<ThemeService>(ThemeService);
    prismaService = module.get<PrismaService>(PrismaService);
    redisService = module.get<RedisService>(RedisService);
    htmlSanitizerService = module.get<HtmlSanitizerService>(HtmlSanitizerService);
    themeValidatorService = module.get<ThemeValidatorService>(ThemeValidatorService);
    schemaValidatorService = module.get<ThemeSchemaValidatorService>(ThemeSchemaValidatorService);
  });

  describe('getThemeSettings', () => {
    it('应该从缓存返回主题设置', async () => {
      const themeId = 'puyu';
      const cachedSettings = JSON.stringify(mockThemeSettings);

      (redisService.get as jest.Mock).mockResolvedValue(cachedSettings);

      const result = await service.getThemeSettings(themeId);

      expect(result).toBeDefined();
      expect(result?.themeId).toBe('puyu');
      expect(result?.configJson).toEqual(mockThemeSettings.configJson);
      expect(redisService.get).toHaveBeenCalledWith('theme:settings:puyu');
      expect(prismaService.themeSettings.findUnique).not.toHaveBeenCalled();
    });

    it('应该在缓存未命中时从数据库获取', async () => {
      const themeId = 'puyu';

      (redisService.get as jest.Mock).mockResolvedValue(null);
      (prismaService.themeSettings.findUnique as jest.Mock).mockResolvedValue(mockThemeSettings);

      const result = await service.getThemeSettings(themeId);

      expect(result).toBeDefined();
      expect(prismaService.themeSettings.findUnique).toHaveBeenCalledWith({
        where: { themeId },
      });
      expect(redisService.set).toHaveBeenCalled();
    });

    it('应该在主题不存在时返回null', async () => {
      const themeId = 'nonexistent';

      (redisService.get as jest.Mock).mockResolvedValue(null);
      (prismaService.themeSettings.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.getThemeSettings(themeId);

      expect(result).toBeNull();
    });
  });

  describe('saveThemeSettings', () => {
    it('应该验证、清理并保存主题设置', async () => {
      const input = {
        themeId: 'puyu',
        configJson: mockThemeSettings.configJson,
      };

      (schemaValidatorService.validateThemeConfig as jest.Mock).mockReturnValue({
        valid: true,
        errors: [],
      });
      (themeValidatorService.validateThemeConfig as jest.Mock).mockImplementation(() => {});
      (htmlSanitizerService.sanitizeConfig as jest.Mock).mockReturnValue(input.configJson);
      (prismaService.themeSettings.upsert as jest.Mock).mockResolvedValue(mockThemeSettings);

      const result = await service.saveThemeSettings(input);

      expect(result).toBeDefined();
      expect(schemaValidatorService.validateThemeConfig).toHaveBeenCalledWith(input.configJson);
      expect(themeValidatorService.validateThemeConfig).toHaveBeenCalledWith(input.configJson);
      expect(htmlSanitizerService.sanitizeConfig).toHaveBeenCalled();
      expect(redisService.del).toHaveBeenCalled();
    });

    it('应该在Schema验证失败时抛出错误', async () => {
      const input = {
        themeId: 'puyu',
        configJson: { invalid: 'config' },
      };

      (schemaValidatorService.validateThemeConfig as jest.Mock).mockReturnValue({
        valid: false,
        errors: ['Invalid configuration'],
      });

      await expect(service.saveThemeSettings(input)).rejects.toThrow(BadRequestException);
    });

    it('应该在业务验证失败时抛出错误', async () => {
      const input = {
        themeId: 'puyu',
        configJson: mockThemeSettings.configJson,
      };

      (schemaValidatorService.validateThemeConfig as jest.Mock).mockReturnValue({
        valid: true,
        errors: [],
      });
      (themeValidatorService.validateThemeConfig as jest.Mock).mockImplementation(() => {
        throw new BadRequestException('业务验证失败');
      });

      await expect(service.saveThemeSettings(input)).rejects.toThrow(BadRequestException);
    });
  });

  describe('invalidateCache', () => {
    it('应该清除主题缓存', async () => {
      const themeId = 'puyu';

      await service.invalidateCache(themeId);

      expect(redisService.del).toHaveBeenCalledWith('theme:settings:puyu');
    });
  });
});
