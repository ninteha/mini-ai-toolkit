import { getCacheClient } from '../config/redis';

class CacheService {
  private prefix = 'toolkit:';

  private key(k: string): string {
    return `${this.prefix}${k}`;
  }

  async get<T>(cacheKey: string): Promise<T | null> {
    const data = await getCacheClient().get(this.key(cacheKey));
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  async set(cacheKey: string, value: unknown, ttlSeconds: number = 300): Promise<void> {
    await getCacheClient().set(
      this.key(cacheKey),
      JSON.stringify(value),
      'EX',
      ttlSeconds,
    );
  }

  async del(cacheKey: string): Promise<void> {
    await getCacheClient().del(this.key(cacheKey));
  }

  async invalidatePattern(pattern: string): Promise<void> {
    const redis = getCacheClient();
    let cursor = '0';
    const keysToDelete: string[] = [];
    do {
      const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', this.key(pattern), 'COUNT', 100);
      cursor = nextCursor;
      keysToDelete.push(...keys);
    } while (cursor !== '0');
    if (keysToDelete.length > 0) {
      await redis.del(...keysToDelete);
    }
  }
}

export const cacheService = new CacheService();
