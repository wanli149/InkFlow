import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { RedisService } from '../redis/redis.service';
import { GraphQLClient } from 'graphql-request';

describe('DashboardService', () => {
  let service: DashboardService;
  let redisService: RedisService;

  const mockUserStats = {
    totalUsers: 156,
    paidMembers: 23,
    newUsersThisMonth: 12,
    activeSubscriptions: 25,
  };

  const mockPostStats = {
    totalPosts: 89,
    publishedPosts: 67,
    draftPosts: 22,
    newPostsThisMonth: 8,
    totalViews: 12340,
  };

  const mockRedisService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    redisService = module.get<RedisService>(RedisService);

    // Mock GraphQL clients
    jest.spyOn(GraphQLClient.prototype, 'request').mockImplementation(
      async (query: any) => {
        if (query.includes('userStats')) {
          return { userStats: mockUserStats };
        }
        if (query.includes('postStats')) {
          return { postStats: mockPostStats };
        }
        return {};
      },
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getDashboardStats', () => {
    it('应该从缓存获取统计数据', async () => {
      const cachedStats = {
        totalUsers: 156,
        totalPosts: 89,
        paidMembers: 23,
        todayVisits: 1234,
        publishedPosts: 67,
        draftPosts: 22,
        newUsersThisMonth: 12,
        newPostsThisMonth: 8,
        totalViews: 12340,
        activeSubscriptions: 25,
      };

      mockRedisService.get.mockResolvedValue(JSON.stringify(cachedStats));

      const result = await service.getDashboardStats();

      expect(result).toEqual(cachedStats);
      expect(mockRedisService.get).toHaveBeenCalledWith('dashboard:stats');
      expect(GraphQLClient.prototype.request).not.toHaveBeenCalled();
    });

    it('应该在缓存未命中时查询服务', async () => {
      mockRedisService.get.mockResolvedValue(null);

      const result = await service.getDashboardStats();

      expect(result).toBeDefined();
      expect(result.totalUsers).toBe(156);
      expect(result.totalPosts).toBe(89);
      expect(result.paidMembers).toBe(23);
      expect(result.activeSubscriptions).toBe(25);
      expect(GraphQLClient.prototype.request).toHaveBeenCalledTimes(2);
    });

    it('应该将查询结果写入缓存', async () => {
      mockRedisService.get.mockResolvedValue(null);

      await service.getDashboardStats();

      expect(mockRedisService.set).toHaveBeenCalledWith(
        'dashboard:stats',
        expect.any(String),
        300, // TTL
      );
    });

    it('应该并行查询用户和文章统计', async () => {
      mockRedisService.get.mockResolvedValue(null);

      const startTime = Date.now();
      await service.getDashboardStats();
      const endTime = Date.now();

      // 并行查询应该比串行快
      expect(endTime - startTime).toBeLessThan(100);
      expect(GraphQLClient.prototype.request).toHaveBeenCalledTimes(2);
    });

    it('应该计算今日访问量', async () => {
      mockRedisService.get.mockResolvedValue(null);

      const result = await service.getDashboardStats();

      expect(result.todayVisits).toBeDefined();
      expect(result.todayVisits).toBeGreaterThan(0);
      expect(result.todayVisits).toBeLessThanOrEqual(result.totalViews);
    });

    it('应该在服务查询失败时返回默认值', async () => {
      mockRedisService.get.mockResolvedValue(null);
      jest
        .spyOn(GraphQLClient.prototype, 'request')
        .mockRejectedValue(new Error('Service unavailable'));

      const result = await service.getDashboardStats();

      expect(result).toBeDefined();
      expect(result.totalUsers).toBe(0);
      expect(result.totalPosts).toBe(0);
    });

    it('应该处理部分服务失败', async () => {
      mockRedisService.get.mockResolvedValue(null);
      jest
        .spyOn(GraphQLClient.prototype, 'request')
        .mockImplementation(async (query: any) => {
          if (query.includes('userStats')) {
            throw new Error('Auth service unavailable');
          }
          if (query.includes('postStats')) {
            return { postStats: mockPostStats };
          }
          return {};
        });

      const result = await service.getDashboardStats();

      expect(result.totalUsers).toBe(0); // 默认值
      expect(result.totalPosts).toBe(89); // 正常值
    });
  });

  describe('clearCache', () => {
    it('应该清除统计缓存', async () => {
      await service.clearCache();

      expect(mockRedisService.del).toHaveBeenCalledWith('dashboard:stats');
    });
  });

  describe('getUserStats', () => {
    it('应该查询用户统计', async () => {
      const stats = await (service as any).getUserStats();

      expect(stats).toEqual(mockUserStats);
      expect(GraphQLClient.prototype.request).toHaveBeenCalledWith(
        expect.stringContaining('userStats'),
      );
    });

    it('应该在查询失败时返回默认值', async () => {
      jest
        .spyOn(GraphQLClient.prototype, 'request')
        .mockRejectedValue(new Error('Service error'));

      const stats = await (service as any).getUserStats();

      expect(stats).toEqual({
        totalUsers: 0,
        paidMembers: 0,
        newUsersThisMonth: 0,
        activeSubscriptions: 0,
      });
    });
  });

  describe('getPostStats', () => {
    it('应该查询文章统计', async () => {
      const stats = await (service as any).getPostStats();

      expect(stats).toEqual(mockPostStats);
      expect(GraphQLClient.prototype.request).toHaveBeenCalledWith(
        expect.stringContaining('postStats'),
      );
    });

    it('应该在查询失败时返回默认值', async () => {
      jest
        .spyOn(GraphQLClient.prototype, 'request')
        .mockRejectedValue(new Error('Service error'));

      const stats = await (service as any).getPostStats();

      expect(stats).toEqual({
        totalPosts: 0,
        publishedPosts: 0,
        draftPosts: 0,
        newPostsThisMonth: 0,
        totalViews: 0,
      });
    });
  });

  describe('缓存策略', () => {
    it('应该使用 5 分钟的 TTL', async () => {
      mockRedisService.get.mockResolvedValue(null);

      await service.getDashboardStats();

      expect(mockRedisService.set).toHaveBeenCalledWith(
        'dashboard:stats',
        expect.any(String),
        300, // 5 minutes
      );
    });

    it('应该在缓存过期后重新查询', async () => {
      // 第一次查询 - 缓存未命中
      mockRedisService.get.mockResolvedValueOnce(null);
      await service.getDashboardStats();

      // 第二次查询 - 缓存命中
      const cachedStats = {
        totalUsers: 156,
        totalPosts: 89,
        paidMembers: 23,
        todayVisits: 1234,
        publishedPosts: 67,
        draftPosts: 22,
        newUsersThisMonth: 12,
        newPostsThisMonth: 8,
        totalViews: 12340,
        activeSubscriptions: 25,
      };
      mockRedisService.get.mockResolvedValueOnce(JSON.stringify(cachedStats));
      await service.getDashboardStats();

      // 第三次查询 - 缓存过期
      mockRedisService.get.mockResolvedValueOnce(null);
      await service.getDashboardStats();

      // 应该查询了 2 次（第一次和第三次）
      expect(GraphQLClient.prototype.request).toHaveBeenCalledTimes(4); // 2 次查询 * 2 个服务
    });
  });

  describe('错误处理', () => {
    it('应该记录错误日志', async () => {
      const loggerSpy = jest.spyOn(service['logger'], 'error');
      mockRedisService.get.mockResolvedValue(null);
      jest
        .spyOn(GraphQLClient.prototype, 'request')
        .mockRejectedValue(new Error('Service error'));

      await service.getDashboardStats();

      expect(loggerSpy).toHaveBeenCalled();
    });

    it('应该在 Redis 不可用时抛出错误', async () => {
      mockRedisService.get.mockRejectedValue(new Error('Redis unavailable'));

      await expect(service.getDashboardStats()).rejects.toThrow('Redis unavailable');
    });

    it('应该在 Redis 写入失败时抛出错误', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockRedisService.set.mockRejectedValue(new Error('Redis write error'));

      await expect(service.getDashboardStats()).rejects.toThrow('Redis write error');
    });
  });
});
