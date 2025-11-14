import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthService } from '../auth.service';
import { UserService } from '../../user/user.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const gqlContext = ctx.getContext();

    // 检查是否已经有用户信息（来自 Gateway 的 Federation 请求）
    if (gqlContext.user) {
      // 用户信息已由 Gateway 验证并传递
      return true;
    }

    // 直接请求的情况，从 req 获取
    const req = gqlContext.req;
    if (!req) {
      throw new UnauthorizedException('无效的请求上下文');
    }

    // 从请求头获取 Token
    const authHeader = req.headers?.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('未提供认证令牌');
    }

    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('无效的认证令牌格式');
    }

    try {
      // 验证 Token
      const payload = await this.authService.validateToken(token);

      // 获取用户信息
      const user = await this.userService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('用户不存在');
      }

      // 将用户信息附加到请求对象和 GraphQL context
      req.user = user;
      gqlContext.user = user;
      req.tokenPayload = payload;

      return true;
    } catch (error) {
      throw new UnauthorizedException('认证失败');
    }
  }
}
