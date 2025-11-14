import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';
import { ChangePasswordInput } from './dto/change-password.input';
import { RequestPasswordResetInput, ResetPasswordInput } from './dto/reset-password.input';
import { AuthResponse } from './entities/auth-response.entity';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from '../user/enums/user-role.enum';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { RateLimit, RateLimitGuard } from '@inkflow/shared-utils';

@Resolver()
export class AuthResolver {
  constructor(
    private authService: AuthService,
    private userService: UserService,
  ) {}

  @Mutation(() => AuthResponse)
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 60000, maxRequests: 5 }) // 每分钟最多 5 次注册请求
  async register(@Args('input') input: RegisterInput): Promise<AuthResponse> {
    return this.authService.register(input);
  }

  @Mutation(() => AuthResponse)
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 60000, maxRequests: 10 }) // 每分钟最多 10 次登录请求
  async login(@Args('input') input: LoginInput): Promise<AuthResponse> {
    return this.authService.login(input);
  }

  @Mutation(() => AuthResponse)
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 60000, maxRequests: 20 }) // 每分钟最多 20 次刷新令牌请求
  async refreshToken(
    @Args('refreshToken') refreshToken: string,
  ): Promise<AuthResponse> {
    return this.authService.refreshToken(refreshToken);
  }

  @Query(() => User)
  @UseGuards(AuthGuard)
  async me(@Context() context: any): Promise<User> {
    // 在 Federation 环境中，用户信息在 context.user
    // 在直接访问时，用户信息在 context.req.user
    const userInfo = context.user || context.req?.user;
    if (!userInfo || !userInfo.id) {
      throw new Error('用户未登录');
    }
    
    // 从数据库加载完整的用户信息
    const user = await this.userService.findById(userInfo.id);
    if (!user) {
      throw new Error('用户不存在');
    }
    return user;
  }

  @Query(() => Boolean)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async checkAdminAccess(): Promise<boolean> {
    return true;
  }

  @Mutation(() => Boolean, { description: '修改密码' })
  @UseGuards(AuthGuard)
  async changePassword(
    @Args('input') input: ChangePasswordInput,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.user?.id || context.req?.user?.id;
    if (!userId) {
      throw new Error('用户未登录');
    }
    return this.authService.changePassword(
      userId,
      input.currentPassword,
      input.newPassword,
    );
  }

  @Mutation(() => Boolean, { description: '请求密码重置' })
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 300000, maxRequests: 3 }) // 每 5 分钟最多 3 次密码重置请求
  async requestPasswordReset(
    @Args('input') input: RequestPasswordResetInput,
  ): Promise<boolean> {
    return this.authService.requestPasswordReset(input.email);
  }

  @Mutation(() => Boolean, { description: '重置密码' })
  @UseGuards(RateLimitGuard)
  @RateLimit({ windowMs: 300000, maxRequests: 5 }) // 每 5 分钟最多 5 次重置密码操作
  async resetPassword(
    @Args('input') input: ResetPasswordInput,
  ): Promise<boolean> {
    return this.authService.resetPassword(input.token, input.newPassword);
  }
}
