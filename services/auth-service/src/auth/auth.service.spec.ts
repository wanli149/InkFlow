import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { UserService } from '../user/user.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '../user/enums/user-role.enum';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

// Mock bcrypt
jest.mock('bcryptjs');
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

// Mock jwt
jest.mock('jsonwebtoken');
const mockedJwt = jwt as jest.Mocked<typeof jwt>;

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;
  let userService: UserService;

  const mockPrismaService = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const mockUserService = {
    findByEmail: jest.fn(),
    findByUsername: jest.fn(),
    findById: jest.fn(),
  };

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    username: 'testuser',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUserWithPassword = {
    ...mockUser,
    passwordHash: 'hashed-password',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    userService = module.get<UserService>(UserService);

    // 清除所有 mock
    jest.clearAllMocks();

    // 设置环境变量
    process.env.JWT_ACCESS_SECRET = 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    const registerInput = {
      email: 'new@example.com',
      username: 'newuser',
      password: 'password123',
    };

    it('should successfully register a new user', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.findByUsername.mockResolvedValue(null);
      mockedBcrypt.hash.mockResolvedValue('hashed-password' as never);
      mockPrismaService.user.create.mockResolvedValue(mockUserWithPassword);
      mockedJwt.sign.mockReturnValue('mock-token' as never);

      // Act
      const result = await service.register(registerInput);

      // Assert
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe(mockUser.email);
      expect(mockUserService.findByEmail).toHaveBeenCalledWith(registerInput.email);
      expect(mockUserService.findByUsername).toHaveBeenCalledWith(registerInput.username);
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(registerInput.password, 10);
      expect(mockPrismaService.user.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(service.register(registerInput)).rejects.toThrow(ConflictException);
      await expect(service.register(registerInput)).rejects.toThrow('该邮箱已被注册');
      expect(mockPrismaService.user.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if username already exists', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.findByUsername.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(service.register(registerInput)).rejects.toThrow(ConflictException);
      await expect(service.register(registerInput)).rejects.toThrow('该用户名已被使用');
      expect(mockPrismaService.user.create).not.toHaveBeenCalled();
    });

    it('should hash password with bcrypt', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.findByUsername.mockResolvedValue(null);
      mockedBcrypt.hash.mockResolvedValue('hashed-password' as never);
      mockPrismaService.user.create.mockResolvedValue(mockUserWithPassword);
      mockedJwt.sign.mockReturnValue('mock-token' as never);

      // Act
      await service.register(registerInput);

      // Assert
      expect(mockedBcrypt.hash).toHaveBeenCalledWith('password123', 10);
    });
  });

  describe('login', () => {
    const loginInput = {
      emailOrUsername: 'test@example.com',
      password: 'password123',
    };

    it('should successfully login with email', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUserWithPassword);
      mockedBcrypt.compare.mockResolvedValue(true as never);
      mockedJwt.sign.mockReturnValue('mock-token' as never);

      // Act
      const result = await service.login(loginInput);

      // Assert
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe(mockUser.email);
      expect(mockUserService.findByEmail).toHaveBeenCalledWith(loginInput.emailOrUsername);
    });

    it('should successfully login with username', async () => {
      // Arrange
      const usernameLogin = { ...loginInput, emailOrUsername: 'testuser' };
      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.findByUsername.mockResolvedValue(mockUser);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUserWithPassword);
      mockedBcrypt.compare.mockResolvedValue(true as never);
      mockedJwt.sign.mockReturnValue('mock-token' as never);

      // Act
      const result = await service.login(usernameLogin);

      // Assert
      expect(result).toHaveProperty('accessToken');
      expect(mockUserService.findByUsername).toHaveBeenCalledWith(usernameLogin.emailOrUsername);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.findByUsername.mockResolvedValue(null);

      // Act & Assert
      await expect(service.login(loginInput)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(loginInput)).rejects.toThrow('邮箱/用户名或密码错误');
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUserWithPassword);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      // Act & Assert
      await expect(service.login(loginInput)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(loginInput)).rejects.toThrow('邮箱/用户名或密码错误');
    });

    it('should verify password with bcrypt', async () => {
      // Arrange
      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUserWithPassword);
      mockedBcrypt.compare.mockResolvedValue(true as never);
      mockedJwt.sign.mockReturnValue('mock-token' as never);

      // Act
      await service.login(loginInput);

      // Assert
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(
        loginInput.password,
        mockUserWithPassword.passwordHash
      );
    });
  });

  describe('refreshToken', () => {
    const mockRefreshToken = 'valid-refresh-token';
    const mockPayload = {
      sub: 'user-1',
      email: 'test@example.com',
      username: 'testuser',
      role: UserRole.USER,
    };

    it('should successfully refresh token', async () => {
      // Arrange
      mockedJwt.verify.mockReturnValue(mockPayload as never);
      mockUserService.findById.mockResolvedValue(mockUser);
      mockedJwt.sign.mockReturnValue('new-token' as never);

      // Act
      const result = await service.refreshToken(mockRefreshToken);

      // Assert
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(mockedJwt.verify).toHaveBeenCalledWith(
        mockRefreshToken,
        'test-refresh-secret'
      );
    });

    it('should throw UnauthorizedException if token is invalid', async () => {
      // Arrange
      mockedJwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(service.refreshToken('invalid-token')).rejects.toThrow(
        UnauthorizedException
      );
      await expect(service.refreshToken('invalid-token')).rejects.toThrow(
        '无效的刷新令牌'
      );
    });

    it('should throw UnauthorizedException if user not found', async () => {
      // Arrange
      mockedJwt.verify.mockReturnValue(mockPayload as never);
      mockUserService.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(service.refreshToken(mockRefreshToken)).rejects.toThrow(
        UnauthorizedException
      );
      await expect(service.refreshToken(mockRefreshToken)).rejects.toThrow(
        '无效的刷新令牌'
      );
    });
  });

  describe('validateToken', () => {
    const mockAccessToken = 'valid-access-token';
    const mockPayload = {
      sub: 'user-1',
      email: 'test@example.com',
      username: 'testuser',
      role: UserRole.USER,
    };

    it('should successfully validate token', async () => {
      // Arrange
      mockedJwt.verify.mockReturnValue(mockPayload as never);

      // Act
      const result = await service.validateToken(mockAccessToken);

      // Assert
      expect(result).toEqual(mockPayload);
      expect(mockedJwt.verify).toHaveBeenCalledWith(
        mockAccessToken,
        'test-access-secret'
      );
    });

    it('should throw UnauthorizedException if token is invalid', async () => {
      // Arrange
      mockedJwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(service.validateToken('invalid-token')).rejects.toThrow(
        UnauthorizedException
      );
      await expect(service.validateToken('invalid-token')).rejects.toThrow(
        '无效的访问令牌'
      );
    });
  });

  describe('checkPermission', () => {
    it('should return true if user has required role', async () => {
      // Arrange
      const adminUser = { ...mockUser, role: UserRole.ADMIN };
      mockUserService.findById.mockResolvedValue(adminUser);

      // Act
      const result = await service.checkPermission('user-1', UserRole.USER);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if user does not have required role', async () => {
      // Arrange
      const guestUser = { ...mockUser, role: UserRole.GUEST };
      mockUserService.findById.mockResolvedValue(guestUser);

      // Act
      const result = await service.checkPermission('user-1', UserRole.ADMIN);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false if user not found', async () => {
      // Arrange
      mockUserService.findById.mockResolvedValue(null);

      // Act
      const result = await service.checkPermission('non-existent', UserRole.USER);

      // Assert
      expect(result).toBe(false);
    });

    it('should respect role hierarchy', async () => {
      // ADMIN > EDITOR > USER > GUEST
      const testCases = [
        { userRole: UserRole.ADMIN, requiredRole: UserRole.ADMIN, expected: true },
        { userRole: UserRole.ADMIN, requiredRole: UserRole.EDITOR, expected: true },
        { userRole: UserRole.ADMIN, requiredRole: UserRole.USER, expected: true },
        { userRole: UserRole.EDITOR, requiredRole: UserRole.ADMIN, expected: false },
        { userRole: UserRole.EDITOR, requiredRole: UserRole.USER, expected: true },
        { userRole: UserRole.USER, requiredRole: UserRole.EDITOR, expected: false },
        { userRole: UserRole.GUEST, requiredRole: UserRole.USER, expected: false },
      ];

      for (const testCase of testCases) {
        // Arrange
        const user = { ...mockUser, role: testCase.userRole };
        mockUserService.findById.mockResolvedValue(user);

        // Act
        const result = await service.checkPermission('user-1', testCase.requiredRole);

        // Assert
        expect(result).toBe(testCase.expected);
      }
    });
  });
});
