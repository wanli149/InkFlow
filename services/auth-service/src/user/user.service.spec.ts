import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from './enums/user-role.enum';

describe('UserService', () => {
  let service: UserService;
  let prisma: PrismaService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    userSubscription: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    prisma = module.get<PrismaService>(PrismaService);

    // 清除所有 mock
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByIds', () => {
    it('should return users in the same order as input IDs', async () => {
      const mockUsers = [
        {
          id: 'user-1',
          email: 'user1@example.com',
          username: 'user1',
          passwordHash: 'hash1',
          role: UserRole.USER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'user-2',
          email: 'user2@example.com',
          username: 'user2',
          passwordHash: 'hash2',
          role: UserRole.USER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'user-3',
          email: 'user3@example.com',
          username: 'user3',
          passwordHash: 'hash3',
          role: UserRole.USER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);

      // 请求顺序: user-3, user-1, user-2
      const result = await service.findByIds(['user-3', 'user-1', 'user-2']);

      // 验证返回顺序与请求顺序一致
      expect(result[0]?.id).toBe('user-3');
      expect(result[1]?.id).toBe('user-1');
      expect(result[2]?.id).toBe('user-2');

      // 验证调用了 Prisma
      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {
          id: {
            in: ['user-3', 'user-1', 'user-2'],
          },
        },
      });
    });

    it('should return null for non-existent users', async () => {
      const mockUsers = [
        {
          id: 'user-1',
          email: 'user1@example.com',
          username: 'user1',
          passwordHash: 'hash1',
          role: UserRole.USER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        // user-2 不存在
        {
          id: 'user-3',
          email: 'user3@example.com',
          username: 'user3',
          passwordHash: 'hash3',
          role: UserRole.USER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);

      const result = await service.findByIds(['user-1', 'user-2', 'user-3']);

      expect(result[0]?.id).toBe('user-1');
      expect(result[1]).toBeNull(); // 不存在的用户
      expect(result[2]?.id).toBe('user-3');
    });

    it('should handle empty input array', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([]);

      const result = await service.findByIds([]);

      expect(result).toEqual([]);
      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {
          id: {
            in: [],
          },
        },
      });
    });

    it('should handle all non-existent users', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([]);

      const result = await service.findByIds(['non-1', 'non-2', 'non-3']);

      expect(result).toEqual([null, null, null]);
    });

    it('should map users to entity format', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'user1@example.com',
        username: 'user1',
        passwordHash: 'hash1',
        role: UserRole.USER,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);

      const result = await service.findByIds(['user-1']);

      // 验证返回的实体不包含 passwordHash
      expect(result[0]).toEqual({
        id: 'user-1',
        email: 'user1@example.com',
        username: 'user1',
        role: UserRole.USER,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
      expect(result[0]).not.toHaveProperty('passwordHash');
    });

    it('should handle duplicate IDs', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'user1@example.com',
        username: 'user1',
        passwordHash: 'hash1',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);

      // 请求包含重复的 ID
      const result = await service.findByIds(['user-1', 'user-1', 'user-1']);

      // 验证返回相同的用户三次
      expect(result).toHaveLength(3);
      expect(result[0]?.id).toBe('user-1');
      expect(result[1]?.id).toBe('user-1');
      expect(result[2]?.id).toBe('user-1');
    });

    it('should handle large batch of IDs', async () => {
      // 创建 100 个用户
      const mockUsers = Array.from({ length: 100 }, (_, i) => ({
        id: `user-${i}`,
        email: `user${i}@example.com`,
        username: `user${i}`,
        passwordHash: `hash${i}`,
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);

      const ids = mockUsers.map(u => u.id);
      const result = await service.findByIds(ids);

      expect(result).toHaveLength(100);
      expect(result.every(u => u !== null)).toBe(true);
    });
  });

  describe('findById', () => {
    it('should return user by id', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hash',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findById('user-1');

      expect(result).toEqual({
        id: 'user-1',
        email: 'test@example.com',
        username: 'testuser',
        role: UserRole.USER,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
    });

    it('should return null if user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.findById('non-existent');

      expect(result).toBeNull();
    });
  });
});
