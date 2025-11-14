import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { UserService } from '../../user/user.service';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('AuthService', () => {
  let service: AuthService;
  let userService: UserService;
  let prismaService: PrismaService;

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    username: 'testuser',
    passwordHash: 'hashed_password',
    role: 'USER',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: {
            findByEmail: jest.fn(),
            findByUsername: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userService = module.get<UserService>(UserService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  describe('register', () => {
    it('应该成功注册新用户', async () => {
      const registerInput = {
        email: 'new@example.com',
        username: 'newuser',
        password: 'password123',
      };

      (userService.findByEmail as jest.Mock).mockResolvedValue(null);
      (userService.findByUsername as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      (prismaService.user.create as jest.Mock).mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('mock.jwt.token');

      const result = await service.register(registerInput);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(userService.findByEmail).toHaveBeenCalledWith(registerInput.email);
      expect(userService.findByUsername).toHaveBeenCalledWith(registerInput.username);
      expect(bcrypt.hash).toHaveBeenCalledWith(registerInput.password, 10);
    });

    it('应该在邮箱已存在时抛出错误', async () => {
      const registerInput = {
        email: 'existing@example.com',
        username: 'existinguser',
        password: 'password123',
      };

      (userService.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(service.register(registerInput)).rejects.toThrow();
    });
  });

  describe('login', () => {
    it('应该成功登录并返回 JWT token', async () => {
      const loginInput = {
        emailOrUsername: 'test@example.com',
        password: 'password123',
      };

      const mockToken = 'mock.jwt.token';
      const mockRefreshToken = 'mock.refresh.token';

      (userService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue(mockToken);

      const result = await service.login(loginInput);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('user');
      expect(bcrypt.compare).toHaveBeenCalledWith(loginInput.password, mockUser.passwordHash);
    });

    it('应该在密码错误时抛出错误', async () => {
      const loginInput = {
        emailOrUsername: 'test@example.com',
        password: 'wrongpassword',
      };

      (userService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginInput)).rejects.toThrow();
    });

    it('应该在用户不存在时抛出错误', async () => {
      const loginInput = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      (userService.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(service.login(loginInput)).rejects.toThrow();
    });
  });

  describe('validateToken', () => {
    it('应该成功验证有效的 JWT token', async () => {
      const token = 'valid.jwt.token';
      const decoded = { sub: 'user-1', role: 'USER', email: 'test@example.com', username: 'testuser' };

      (jwt.verify as jest.Mock).mockReturnValue(decoded);

      const result = await service.validateToken(token);

      expect(result).toEqual(decoded);
      expect(jwt.verify).toHaveBeenCalledWith(token, expect.any(String));
    });

    it('应该在 token 无效时抛出错误', async () => {
      const token = 'invalid.jwt.token';

      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(service.validateToken(token)).rejects.toThrow('无效的访问令牌');
    });
  });
});
