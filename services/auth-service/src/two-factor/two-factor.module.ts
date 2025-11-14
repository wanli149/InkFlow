import { Module } from '@nestjs/common';
import { TwoFactorService } from './two-factor.service';
import { TwoFactorResolver } from './two-factor.resolver';
import { AuthService } from '../auth/auth.service';
import { UserService } from '../user/user.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [TwoFactorService, TwoFactorResolver, AuthService, UserService, AuthGuard],
  exports: [TwoFactorService],
})
export class TwoFactorModule {}
