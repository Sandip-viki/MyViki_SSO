import newsCacheService from './newsCacheService';
import cacheCleanupManager from './cacheCleanup';

interface CacheInfo {
  entries: number;
  sizeBytes: number;
  sizeKB: number;
}

export const cacheDebug = {
  logCacheStatus(): void {
    const status = newsCacheService.getCacheStatus();
    console.log('=== News Cache Status ===');
    console.table(status);
    
    const cleanupStatus = cacheCleanupManager.getStatus();
    console.log('=== Cleanup Manager Status ===');
    console.log(cleanupStatus);
  },

  clearCache(): void {
    newsCacheService.clearAllCache();
    console.log('All cache cleared');
  },

  runCleanup(): void {
    cacheCleanupManager.runCleanup();
    console.log('Manual cleanup completed');
  },

  getCacheInfo(): CacheInfo {
    let totalSize = 0;
    let cacheEntries = 0;
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('news_cache_') || key.startsWith('last_fetch_'))) {
        const value = localStorage.getItem(key);
        if (value) {
          totalSize += new Blob([value]).size;
          cacheEntries++;
        }
      }
    }
    
    return {
      entries: cacheEntries,
      sizeBytes: totalSize,
      sizeKB: Math.round(totalSize / 1024 * 100) / 100
    };
  },

  logCacheSize(): void {
    const info = this.getCacheInfo();
    console.log('=== Cache Size Info ===');
    console.log(`Entries: ${info.entries}`);
    console.log(`Size: ${info.sizeKB} KB (${info.sizeBytes} bytes)`);
  }
};

if (import.meta.env.DEV) {
  (window as any).cacheDebug = cacheDebug;
  console.log('Cache debug utilities available at window.cacheDebug');
  console.log('Available methods:');
  console.log('- cacheDebug.logCacheStatus()');
  console.log('- cacheDebug.clearCache()');
  console.log('- cacheDebug.runCleanup()');
  console.log('- cacheDebug.logCacheSize()');
}

export default cacheDebug;