import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserService } from '../user/user.service';
import { SharedEmailService } from '@inkflow/shared-utils';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';
import { AuthResponse } from './entities/auth-response.entity';
import { TokenPayload } from './entities/token-payload.entity';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../user/enums/user-role.enum';

@Injectable()
export class AuthService {
  private readonly JWT_ACCESS_SECRET: string;
  private readonly JWT_REFRESH_SECRET: string;
  private readonly JWT_ACCESS_EXPIRES_IN: string;
  private readonly JWT_REFRESH_EXPIRES_IN: string;

  constructor(
    private prisma: PrismaService,
    private userService: UserService,
    private emailService: SharedEmailService,
  ) {
    this.JWT_ACCESS_SECRET = process.env['JWT_ACCESS_SECRET'] || 'default-access-secret';
    this.JWT_REFRESH_SECRET = process.env['JWT_REFRESH_SECRET'] || 'default-refresh-secret';
    this.JWT_ACCESS_EXPIRES_IN = process.env['JWT_ACCESS_EXPIRES_IN'] || '15m';
    this.JWT_REFRESH_EXPIRES_IN = process.env['JWT_REFRESH_EXPIRES_IN'] || '7d';
  }

  /**
   * 用户注册
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    // 检查邮箱是否已存在
    const existingUserByEmail = await this.userService.findByEmail(input.email);
    if (existingUserByEmail) {
      throw new ConflictException('该邮箱已被注册');
    }

    // 检查用户名是否已存在
    const existingUserByUsername = await this.userService.findByUsername(input.username);
    if (existingUserByUsername) {
      throw new ConflictException('该用户名已被使用');
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(input.password, 10);

    // 创建用户
    const user = await (this.prisma as any).user.create({
      data: {
        email: input.email,
        username: input.username,
        passwordHash,
        role: UserRole.USER,
      },
    });

    // 生成 Token
    const tokens = this.generateTokens({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role as UserRole,
    });

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role as UserRole,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  /**
   * 用户登录
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    // 查找用户（支持邮箱或用户名登录）
    let user = await this.userService.findByEmail(input.emailOrUsername);
    if (!user) {
      user = await this.userService.findByUsername(input.emailOrUsername);
    }

    if (!user) {
      throw new UnauthorizedException('邮箱/用户名或密码错误');
    }

    // 获取完整用户信息（包含密码哈希）
    const userWithPassword = await (this.prisma as any).user.findUnique({
      where: { id: user.id },
    });

    if (!userWithPassword) {
      throw new UnauthorizedException('用户不存在');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(
      input.password,
      userWithPassword.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('邮箱/用户名或密码错误');
    }

    // 生成 Token
    const tokens = this.generateTokens({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    return {
      ...tokens,
      user,
    };
  }

  /**
   * 刷新访问令牌
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      // 验证 Refresh Token
      const payload = jwt.verify(refreshToken, this.JWT_REFRESH_SECRET) as TokenPayload;

      // 获取用户信息
      const user = await this.userService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('用户不存在');
      }

      // 生成新的 Token
      const tokens = this.generateTokens({
        sub: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      });

      return {
        ...tokens,
        user,
      };
    } catch (error) {
      throw new UnauthorizedException('无效的刷新令牌');
    }
  }

  /**
   * 验证访问令牌
   */
  async validateToken(token: string): Promise<TokenPayload> {
    try {
      const payload = jwt.verify(token, this.JWT_ACCESS_SECRET) as TokenPayload;
      return payload;
    } catch (error) {
      throw new UnauthorizedException('无效的访问令牌');
    }
  }

  /**
   * 生成访问令牌和刷新令牌
   */
  private generateTokens(payload: Omit<TokenPayload, 'iat' | 'exp'>): {
    accessToken: string;
    refreshToken: string;
  } {
    const accessToken = jwt.sign(
      payload as object,
      this.JWT_ACCESS_SECRET,
      {
        expiresIn: this.JWT_ACCESS_EXPIRES_IN,
      } as jwt.SignOptions,
    );

    const refreshToken = jwt.sign(
      payload as object,
      this.JWT_REFRESH_SECRET,
      {
        expiresIn: this.JWT_REFRESH_EXPIRES_IN,
      } as jwt.SignOptions,
    );

    return { accessToken, refreshToken };
  }

  /**
   * 检查用户权限
   */
  async checkPermission(userId: string, requiredRole: UserRole): Promise<boolean> {
    const user = await this.userService.findById(userId);
    if (!user) {
      return false;
    }

    // 角色层级：ADMIN > EDITOR > USER > GUEST
    const roleHierarchy: Record<UserRole, number> = {
      [UserRole.ADMIN]: 4,
      [UserRole.EDITOR]: 3,
      [UserRole.USER]: 2,
      [UserRole.GUEST]: 1,
    };

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  }

  /**
   * 修改密码
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<boolean> {
    // 获取用户信息（包含密码哈希）
    const user = await (this.prisma as any).user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    // 验证当前密码
    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('当前密码错误');
    }

    // 加密新密码
    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await (this.prisma as any).user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    return true;
  }

  /**
   * 请求密码重置（发送重置邮件）
   */
  async requestPasswordReset(email: string): Promise<boolean> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      // 为了安全，即使用户不存在也返回成功
      return true;
    }

    // 生成重置令牌（有效期 1 小时）
    const resetToken = jwt.sign(
      { sub: user.id, email: user.email, type: 'password-reset' },
      this.JWT_ACCESS_SECRET,
      { expiresIn: '1h' },
    );

    // 发送重置邮件
    await this.emailService.sendPasswordResetEmail(user.email, resetToken);

    return true;
  }

  /**
   * 重置密码
   */
  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    try {
      // 验证重置令牌
      const payload = jwt.verify(token, this.JWT_ACCESS_SECRET) as any;

      if (payload.type !== 'password-reset') {
        throw new BadRequestException('无效的重置令牌');
      }

      // 加密新密码
      const passwordHash = await bcrypt.hash(newPassword, 10);

      // 更新密码
      await (this.prisma as any).user.update({
        where: { id: payload.sub },
        data: { passwordHash },
      });

      return true;
    } catch (error) {
      throw new BadRequestException('重置令牌无效或已过期');
    }
  }
}
