import { Test, TestingModule } from '@nestjs/testing';
import { ThemeService } from './theme.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { ThemeValidatorService } from './services/theme-validator.service';
import { HtmlSanitizerService } from './services/html-sanitizer.service';
import { ThemeSchemaValidatorService } from './services/theme-schema-validator.service';
import { BadRequestException } from '@nestjs/common';

describe('ThemeService', () => {
  let service: ThemeService;
  let prisma: PrismaService;
  let redis: RedisService;

  const mockThemeSettings = {
    id: 'theme-1',
    themeId: 'puyu',
    configJson: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
      },
      typography: {
        fontFamily: 'Inter, sans-serif',
      },
      homePageModules: [
        { type: 'hero', enabled: true },
        { type: 'featured-posts', enabled: true },
      ],
      sidebarWidgets: [
        { type: 'recent-posts', enabled: true },
        { type: 'categories', enabled: true },
      ],
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    themeSettings: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockRedisService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  const mockValidatorService = {
    validateThemeConfig: jest.fn(),
    validateModules: jest.fn(),
  };

  const mockSanitizerService = {
    sanitizeConfig: jest.fn((config) => config),
  };

  const mockSchemaValidatorService = {
    validateThemeConfig: jest.fn(() => ({ valid: true })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ThemeService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: ThemeValidatorService,
          useValue: mockValidatorService,
        },
        {
          provide: HtmlSanitizerService,
          useValue: mockSanitizerService,
        },
        {
          provide: ThemeSchemaValidatorService,
          useValue: mockSchemaValidatorService,
        },
      ],
    }).compile();

    service = module.get<ThemeService>(ThemeService);
    prisma = module.get<PrismaService>(PrismaService);
    redis = module.get<RedisService>(RedisService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('应该被定义', () => {
    expect(service).toBeDefined();
  });

  describe('getThemeSettings', () => {
    it('应该从缓存获取主题配置', async () => {
      mockRedisService.get.mockResolvedValue(JSON.stringify(mockThemeSettings));

      const result = await service.getThemeSettings('puyu');

      expect(result).toBeDefined();
      expect(result?.themeId).toBe('puyu');
      expect(mockRedisService.get).toHaveBeenCalled();
      expect(mockPrismaService.themeSettings.findUnique).not.toHaveBeenCalled();
    });

    it('应该在缓存未命中时从数据库获取', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockPrismaService.themeSettings.findUnique.mockResolvedValue(mockThemeSettings);

      const result = await service.getThemeSettings('puyu');

      expect(result).toBeDefined();
      expect(result?.themeId).toBe('puyu');
      expect(mockPrismaService.themeSettings.findUnique).toHaveBeenCalled();
      expect(mockRedisService.set).toHaveBeenCalled();
    });

    it('应该在主题不存在时返回 null', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockPrismaService.themeSettings.findUnique.mockResolvedValue(null);

      const result = await service.getThemeSettings('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('saveThemeSettings', () => {
    it('应该成功保存主题配置', async () => {
      const input = {
        themeId: 'puyu',
        configJson: mockThemeSettings.configJson,
      };

      mockPrismaService.themeSettings.upsert.mockResolvedValue(mockThemeSettings);

      const result = await service.saveThemeSettings(input);

      expect(result).toBeDefined();
      expect(result.themeId).toBe('puyu');
      expect(mockValidatorService.validateThemeConfig).toHaveBeenCalled();
      expect(mockSanitizerService.sanitizeConfig).toHaveBeenCalled();
      expect(mockPrismaService.themeSettings.upsert).toHaveBeenCalled();
      expect(mockRedisService.del).toHaveBeenCalled();
    });

    it('应该在配置验证失败时抛出错误', async () => {
      const input = {
        themeId: 'puyu',
        configJson: { invalid: 'config' },
      };

      mockSchemaValidatorService.validateThemeConfig.mockReturnValue({
        valid: false,
        errors: ['Invalid configuration'],
      });

      await expect(service.saveThemeSettings(input)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该清理 HTML 内容', async () => {
      const input = {
        themeId: 'puyu',
        configJson: {
          ...mockThemeSettings.configJson,
          customHtml: '<script>alert("xss")</script><p>Safe content</p>',
        },
      };

      mockSanitizerService.sanitizeConfig.mockReturnValue({
        ...input.configJson,
        customHtml: '<p>Safe content</p>',
      });

      mockPrismaService.themeSettings.upsert.mockResolvedValue(mockThemeSettings);

      await service.saveThemeSettings(input);

      expect(mockSanitizerService.sanitizeConfig).toHaveBeenCalled();
    });
  });

  describe('updateHomePageModules', () => {
    it('应该成功更新首页模块', async () => {
      const modules = [
        { type: 'hero', enabled: true },
        { type: 'featured-posts', enabled: false },
      ];

      mockRedisService.get.mockResolvedValue(null);
      mockPrismaService.themeSettings.findUnique.mockResolvedValue(mockThemeSettings);
      mockPrismaService.themeSettings.update.mockResolvedValue({
        ...mockThemeSettings,
        configJson: {
          ...mockThemeSettings.configJson,
          homePageModules: modules,
        },
      });

      const result = await service.updateHomePageModules('puyu', modules);

      expect(result).toBeDefined();
      expect(mockValidatorService.validateModules).toHaveBeenCalledWith(
        modules,
        'homePageModules',
      );
      expect(mockPrismaService.themeSettings.update).toHaveBeenCalled();
      expect(mockRedisService.del).toHaveBeenCalled();
    });

    it('应该在主题不存在时抛出错误', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockPrismaService.themeSettings.findUnique.mockResolvedValue(null);

      await expect(
        service.updateHomePageModules('nonexistent', []),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateSidebarWidgets', () => {
    it('应该成功更新侧边栏 Widgets', async () => {
      const widgets = [
        { type: 'recent-posts', enabled: true },
        { type: 'tags', enabled: true },
      ];

      mockRedisService.get.mockResolvedValue(null);
      mockPrismaService.themeSettings.findUnique.mockResolvedValue(mockThemeSettings);
      mockPrismaService.themeSettings.update.mockResolvedValue({
        ...mockThemeSettings,
        configJson: {
          ...mockThemeSettings.configJson,
          sidebarWidgets: widgets,
        },
      });

      const result = await service.updateSidebarWidgets('puyu', widgets);

      expect(result).toBeDefined();
      expect(mockValidatorService.validateModules).toHaveBeenCalledWith(
        widgets,
        'sidebarWidgets',
      );
      expect(mockPrismaService.themeSettings.update).toHaveBeenCalled();
    });
  });

  describe('invalidateCache', () => {
    it('应该失效主题配置缓存', async () => {
      await service.invalidateCache('puyu');

      expect(mockRedisService.del).toHaveBeenCalledWith('theme:settings:puyu');
    });
  });

  describe('缓存策略', () => {
    it('应该使用正确的缓存键', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockPrismaService.themeSettings.findUnique.mockResolvedValue(mockThemeSettings);

      await service.getThemeSettings('puyu');

      expect(mockRedisService.get).toHaveBeenCalledWith('theme:settings:puyu');
      expect(mockRedisService.set).toHaveBeenCalledWith(
        'theme:settings:puyu',
        expect.any(String),
        expect.any(Number),
      );
    });

    it('应该在保存配置后失效缓存', async () => {
      const input = {
        themeId: 'puyu',
        configJson: mockThemeSettings.configJson,
      };

      mockPrismaService.themeSettings.upsert.mockResolvedValue(mockThemeSettings);

      await service.saveThemeSettings(input);

      expect(mockRedisService.del).toHaveBeenCalledWith('theme:settings:puyu');
    });
  });
});
