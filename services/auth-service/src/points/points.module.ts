import { Module, forwardRef } from '@nestjs/common';
import { PointsResolver } from './points.resolver';
import { PointsService } from './points.service';
import { MonetizationClientService } from './monetization-client.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    PrismaModule, 
    forwardRef(() => AuthModule),
    UserModule, // 添加 UserModule 以提供 UserService
  ],
  providers: [PointsResolver, PointsService, MonetizationClientService],
  exports: [PointsService],
})
export class PointsModule {}
