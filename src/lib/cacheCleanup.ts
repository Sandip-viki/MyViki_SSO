import newsCacheService from './newsCacheService';

interface CleanupStatus {
  isRunning: boolean;
  nextCleanup: string | null;
}

class CacheCleanupManager {
  private cleanupInterval: NodeJS.Timeout | null;
  private readonly CLEANUP_INTERVAL: number;

  constructor() {
    this.cleanupInterval = null;
    this.CLEANUP_INTERVAL = 60 * 60 * 1000; // Run cleanup every hour
  }

  startAutoCleanup(): void {
    if (this.cleanupInterval) {
      this.stopAutoCleanup();
    }

    newsCacheService.cleanExpiredCache();

    this.cleanupInterval = setInterval(() => {
      newsCacheService.cleanExpiredCache();
    }, this.CLEANUP_INTERVAL);

    console.log('Cache auto-cleanup started');
  }

  stopAutoCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('Cache auto-cleanup stopped');
    }
  }

  runCleanup(): void {
    newsCacheService.cleanExpiredCache();
  }

  getStatus(): CleanupStatus {
    return {
      isRunning: !!this.cleanupInterval,
      nextCleanup: this.cleanupInterval ? 
        new Date(Date.now() + this.CLEANUP_INTERVAL).toISOString() : null
    };
  }
}

const cacheCleanupManager = new CacheCleanupManager();
export default cacheCleanupManager;