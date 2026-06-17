import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { CustomLogger } from '../../logger/logger.service';

@Injectable()
export class CacheService implements OnModuleDestroy {
  private redisClient: Redis | null = null;
  private memoryCache = new Map<string, { value: string; expiresAt: number | null }>();
  private useRedis = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: CustomLogger,
  ) {
    const redisUrl = this.configService.get<string>('redis.url');

    if (redisUrl) {
      try {
        // Set a short connection timeout so it doesn't hang the app startup if Redis is down
        this.redisClient = new Redis(redisUrl, {
          connectTimeout: 2000,
          maxRetriesPerRequest: 1,
          retryStrategy: () => null, // Do not keep retrying if connection fails
        });

        this.redisClient.on('connect', () => {
          this.useRedis = true;
          this.logger.log('Successfully connected to Redis for caching.', 'CacheService');
        });

        this.redisClient.on('error', (err) => {
          if (this.useRedis || this.redisClient) {
            this.logger.warn(
              `Redis connection failed: ${err.message}. Falling back to in-memory cache.`,
              'CacheService',
            );
          }
          this.useRedis = false;
        });
      } catch (err: any) {
        this.logger.warn(
          `Failed to initialize Redis client: ${err.message}. Using in-memory cache.`,
          'CacheService',
        );
      }
    } else {
      this.logger.log('No Redis URL configured. Using in-memory caching.', 'CacheService');
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.useRedis && this.redisClient) {
      try {
        const value = await this.redisClient.get(key);
        return value ? JSON.parse(value) : null;
      } catch (err: any) {
        this.logger.error(`Redis GET error for key ${key}: ${err.message}`, '', 'CacheService');
        // Fallback to memory
      }
    }

    const cached = this.memoryCache.get(key);
    if (!cached) return null;

    if (cached.expiresAt && Date.now() > cached.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }

    return JSON.parse(cached.value) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const serialized = JSON.stringify(value);

    if (this.useRedis && this.redisClient) {
      try {
        if (ttlSeconds) {
          await this.redisClient.set(key, serialized, 'EX', ttlSeconds);
        } else {
          await this.redisClient.set(key, serialized);
        }
        return;
      } catch (err: any) {
        this.logger.error(`Redis SET error for key ${key}: ${err.message}`, '', 'CacheService');
        // Fallback to memory
      }
    }

    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null;
    this.memoryCache.set(key, { value: serialized, expiresAt });
  }

  async del(key: string): Promise<void> {
    if (this.useRedis && this.redisClient) {
      try {
        await this.redisClient.del(key);
        return;
      } catch (err: any) {
        this.logger.error(`Redis DEL error for key ${key}: ${err.message}`, '', 'CacheService');
      }
    }
    this.memoryCache.delete(key);
  }

  async clear(): Promise<void> {
    if (this.useRedis && this.redisClient) {
      try {
        await this.redisClient.flushdb();
        return;
      } catch (err: any) {
        this.logger.error(`Redis FLUSHDB error: ${err.message}`, '', 'CacheService');
      }
    }
    this.memoryCache.clear();
  }

  onModuleDestroy() {
    if (this.redisClient) {
      this.redisClient.disconnect();
    }
  }
}
