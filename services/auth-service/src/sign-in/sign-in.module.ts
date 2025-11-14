import { Module, forwardRef } from '@nestjs/common';
import { SignInResolver } from './sign-in.resolver';
import { SignInService } from './sign-in.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PointsModule } from '../points/points.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    PrismaModule, 
    PointsModule, 
    forwardRef(() => AuthModule),
    UserModule, // 添加 UserModule 以提供 UserService
  ],
  providers: [SignInResolver, SignInService],
  exports: [SignInService],
})
export class SignInModule {}
