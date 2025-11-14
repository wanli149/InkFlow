import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client!: Redis;

  async onModuleInit() {
    const redisPassword = process.env['REDIS_PASSWORD'];
    const config: any = {
      host: process.env['REDIS_HOST'] || 'localhost',
      port: parseInt(process.env['REDIS_PORT'] || '6379', 10),
      db: parseInt(process.env['REDIS_DB'] || '0', 10),
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    };
    
    if (redisPassword) {
      config.password = redisPassword;
    }
    
    this.client = new Redis(config);

    this.client.on('connect', () => {
      console.log('✅ Config Service: Redis connected');
    });

    this.client.on('error', (err) => {
      console.error('❌ Config Service: Redis error:', err);
    });
  }

  async onModuleDestroy() {
    await this.client.quit();
    console.log('👋 Config Service: Redis disconnected');
  }

  getClient(): Redis {
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setex(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }

  async keys(pattern: string): Promise<string[]> {
    return this.client.keys(pattern);
  }
}
