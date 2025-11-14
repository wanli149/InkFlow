import { Module, forwardRef } from '@nestjs/common';
import { InviteResolver } from './invite.resolver';
import { InviteService } from './invite.service';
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
  providers: [InviteResolver, InviteService],
  exports: [InviteService],
})
export class InviteModule {}
