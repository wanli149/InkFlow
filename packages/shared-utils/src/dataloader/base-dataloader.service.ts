import DataLoader from 'dataloader';

/**
 * Base DataLoader service for batch loading entities
 */
export abstract class BaseDataLoaderService<T, K = string> {
  protected loader: DataLoader<K, T | null>;

  constructor() {
    this.loader = new DataLoader<K, T | null>(
      (keys) => this.batchLoad(keys),
      {
        cache: true,
        maxBatchSize: 100,
      }
    );
  }

  /**
   * Load single entity by key
   */
  async load(key: K): Promise<T | null> {
    return this.loader.load(key);
  }

  /**
   * Load multiple entities by keys
   */
  async loadMany(keys: K[]): Promise<(T | null)[]> {
    const results = await this.loader.loadMany(keys);
    return results.map(result => {
      if (result instanceof Error) {
        console.error('DataLoader error:', result);
        return null;
      }
      return result;
    });
  }

  /**
   * Clear cache for specific key
   */
  clear(key: K): void {
    this.loader.clear(key);
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
    this.loader.clearAll();
  }

  /**
   * Prime cache with data
   */
  prime(key: K, value: T): void {
    this.loader.prime(key, value);
  }

  /**
   * Abstract method to implement batch loading logic
   * Must return results in the same order as keys
   */
  protected abstract batchLoad(keys: readonly K[]): Promise<(T | null)[]>;
}
