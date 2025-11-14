import { Module, DynamicModule, Global } from '@nestjs/common';
import { RedisCacheService, CacheConfig } from './redis-cache.service';

@Global()
@Module({})
export class RedisCacheModule {
  static forRoot(config?: CacheConfig): DynamicModule {
    return {
      module: RedisCacheModule,
      providers: [
        {
          provide: RedisCacheService,
          useFactory: () => {
            return new RedisCacheService(config);
          },
        },
      ],
      exports: [RedisCacheService],
    };
  }
}
