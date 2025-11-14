import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthResolver } from './auth.resolver';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { UserModule } from '../user/user.module';
import { RateLimiterService, RateLimitGuard } from '@inkflow/shared-utils';

@Module({
  imports: [UserModule],
  providers: [
    AuthService,
    AuthResolver,
    AuthGuard,
    RolesGuard,
    RateLimitGuard,
    {
      provide: RateLimiterService,
      useFactory: () => new RateLimiterService(process.env['REDIS_URL']),
    },
  ],
  exports: [AuthService, AuthGuard, RolesGuard],
})
export class AuthModule {}
