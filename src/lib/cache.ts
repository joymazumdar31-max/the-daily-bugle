interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class TTLCache<T = unknown> {
  private store = new Map<string, CacheEntry<T>>();
  private readonly maxEntries: number;

  constructor(maxEntries = 400) {
    this.maxEntries = maxEntries;
  }

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    // Refresh recency for LRU behavior
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T, ttlMs: number): void {
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs
    });
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  clear(): void {
    this.store.clear();
  }
}

// Persist caches across Next.js dev hot-reloads using globalThis
const globalForCache = globalThis as unknown as {
  __bugleFeedCache?: TTLCache<unknown>;
  __bugleWikiCache?: TTLCache<unknown>;
};

export const feedCache =
  globalForCache.__bugleFeedCache ?? (globalForCache.__bugleFeedCache = new TTLCache(300));

export const wikiCache =
  globalForCache.__bugleWikiCache ?? (globalForCache.__bugleWikiCache = new TTLCache(1000));
