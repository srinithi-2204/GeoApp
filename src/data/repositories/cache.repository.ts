import {LocalDB} from '@data/storage';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class CacheRepository {
  private static instance: CacheRepository;
  private memoryCache: Map<string, CacheEntry<unknown>> = new Map();
  private defaultTTL = 5 * 60 * 1000;

  private constructor() {}

  static getInstance(): CacheRepository {
    if (!CacheRepository.instance) {
      CacheRepository.instance = new CacheRepository();
    }
    return CacheRepository.instance;
  }

  private getCacheKey(prefix: string, key: string): string {
    return `cache_${prefix}_${key}`;
  }

  private isExpired(entry: CacheEntry<unknown>): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  setMemory<T>(key: string, data: T, ttl: number = this.defaultTTL): void {
    this.memoryCache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  getMemory<T>(key: string): T | null {
    const entry = this.memoryCache.get(key);

    if (!entry) {
      return null;
    }

    if (this.isExpired(entry)) {
      this.memoryCache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  setPersistent<T>(
    prefix: string,
    key: string,
    data: T,
    ttl: number = this.defaultTTL,
  ): void {
    const cacheKey = this.getCacheKey(prefix, key);
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl,
    };

    LocalDB.set(cacheKey, entry);
  }

  getPersistent<T>(prefix: string, key: string): T | null {
    const cacheKey = this.getCacheKey(prefix, key);
    const entry = LocalDB.get<CacheEntry<T>>(cacheKey);

    if (!entry) {
      return null;
    }

    if (this.isExpired(entry)) {
      LocalDB.delete(cacheKey);
      return null;
    }

    return entry.data;
  }

  invalidateMemory(key: string): void {
    this.memoryCache.delete(key);
  }

  invalidatePersistent(prefix: string, key: string): void {
    const cacheKey = this.getCacheKey(prefix, key);
    LocalDB.delete(cacheKey);
  }

  invalidateByPrefix(prefix: string): void {
    const keys = LocalDB.getAllKeys();
    const cachePrefix = `cache_${prefix}_`;

    keys.forEach(key => {
      if (key.startsWith(cachePrefix)) {
        LocalDB.delete(key);
      }
    });
  }

  clearMemoryCache(): void {
    this.memoryCache.clear();
  }

  clearAllCache(): void {
    this.clearMemoryCache();

    const keys = LocalDB.getAllKeys();
    keys.forEach(key => {
      if (key.startsWith('cache_')) {
        LocalDB.delete(key);
      }
    });
  }

  cleanupExpired(): void {
    this.memoryCache.forEach((entry, key) => {
      if (this.isExpired(entry)) {
        this.memoryCache.delete(key);
      }
    });

    const keys = LocalDB.getAllKeys();
    keys.forEach(key => {
      if (key.startsWith('cache_')) {
        const entry = LocalDB.get<CacheEntry<unknown>>(key);
        if (entry && this.isExpired(entry)) {
          LocalDB.delete(key);
        }
      }
    });
  }

  async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = this.defaultTTL,
  ): Promise<T> {
    const cached = this.getMemory<T>(key);
    if (cached !== null) {
      return cached;
    }

    const data = await fetcher();
    this.setMemory(key, data, ttl);
    return data;
  }

  async getOrSetPersistent<T>(
    prefix: string,
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = this.defaultTTL,
  ): Promise<T> {
    const cached = this.getPersistent<T>(prefix, key);
    if (cached !== null) {
      return cached;
    }

    const data = await fetcher();
    this.setPersistent(prefix, key, data, ttl);
    return data;
  }
}

export default CacheRepository.getInstance();
