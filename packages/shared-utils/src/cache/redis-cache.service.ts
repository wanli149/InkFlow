import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string; // Key prefix
}

export interface CacheConfig {
  host?: string;
  port?: number;
  password?: string;
  db?: number;
  keyPrefix?: string;
}

@Injectable()
export class RedisCacheService implements OnModuleInit, OnModuleDestroy {
  private client!: Redis;
  private keyPrefix: string;

  constructor(private readonly config?: CacheConfig) {
    this.keyPrefix = config?.keyPrefix || 'inkflow:';
  }

  async onModuleInit() {
    const redisPassword = this.config?.password || process.env['REDIS_PASSWORD'];
    const redisConfig: any = {
      host: this.config?.host || process.env['REDIS_HOST'] || 'localhost',
      port: this.config?.port || parseInt(process.env['REDIS_PORT'] || '6379', 10),
      db: this.config?.db || parseInt(process.env['REDIS_DB'] || '0', 10),
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
    };

    if (redisPassword) {
      redisConfig.password = redisPassword;
    }

    this.client = new Redis(redisConfig);

    this.client.on('connect', () => {
      console.log('✅ Redis Cache connected');
    });

    this.client.on('error', (err) => {
      console.error('❌ Redis Cache error:', err);
    });
  }

  async onModuleDestroy() {
    await this.client.quit();
    console.log('👋 Redis Cache disconnected');
  }

  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    const fullKey = this.getFullKey(key);
    const value = await this.client.get(fullKey);
    
    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  /**
   * Set value in cache
   */
  async set(key: string, value: any, options?: CacheOptions): Promise<void> {
    const fullKey = this.getFullKey(key, options?.prefix);
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);

    if (options?.ttl) {
      await this.client.setex(fullKey, options.ttl, serialized);
    } else {
      await this.client.set(fullKey, serialized);
    }
  }

  /**
   * Delete key from cache
   */
  async del(key: string, prefix?: string): Promise<void> {
    const fullKey = this.getFullKey(key, prefix);
    await this.client.del(fullKey);
  }

  /**
   * Delete multiple keys matching pattern
   */
  async delPattern(pattern: string): Promise<number> {
    const fullPattern = this.getFullKey(pattern);
    const keys = await this.client.keys(fullPattern);
    
    if (keys.length === 0) {
      return 0;
    }

    return await this.client.del(...keys);
  }

  /**
   * Check if key exists
   */
  async exists(key: string, prefix?: string): Promise<boolean> {
    const fullKey = this.getFullKey(key, prefix);
    const result = await this.client.exists(fullKey);
    return result === 1;
  }

  /**
   * Get or set pattern - fetch from cache or compute and cache
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    const cached = await this.get<T>(key);
    
    if (cached !== null) {
      return cached;
    }

    const value = await factory();
    await this.set(key, value, options);
    return value;
  }

  /**
   * Increment counter
   */
  async incr(key: string, prefix?: string): Promise<number> {
    const fullKey = this.getFullKey(key, prefix);
    return await this.client.incr(fullKey);
  }

  /**
   * Set expiration time
   */
  async expire(key: string, seconds: number, prefix?: string): Promise<void> {
    const fullKey = this.getFullKey(key, prefix);
    await this.client.expire(fullKey, seconds);
  }

  /**
   * Get multiple keys
   */
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    const fullKeys = keys.map(k => this.getFullKey(k));
    const values = await this.client.mget(...fullKeys);
    
    return values.map(v => {
      if (!v) return null;
      try {
        return JSON.parse(v) as T;
      } catch {
        return v as T;
      }
    });
  }

  /**
   * Set multiple keys
   */
  async mset(entries: Array<{ key: string; value: any; ttl?: number }>): Promise<void> {
    const pipeline = this.client.pipeline();

    for (const entry of entries) {
      const fullKey = this.getFullKey(entry.key);
      const serialized = typeof entry.value === 'string' ? entry.value : JSON.stringify(entry.value);
      
      if (entry.ttl) {
        pipeline.setex(fullKey, entry.ttl, serialized);
      } else {
        pipeline.set(fullKey, serialized);
      }
    }

    await pipeline.exec();
  }

  /**
   * Get Redis client for advanced operations
   */
  getClient(): Redis {
    return this.client;
  }

  /**
   * Generate full key with prefix
   */
  private getFullKey(key: string, prefix?: string): string {
    const effectivePrefix = prefix || this.keyPrefix;
    return `${effectivePrefix}${key}`;
  }
}
