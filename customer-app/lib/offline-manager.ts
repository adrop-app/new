/**
 * Offline Mode Management Utilities
 * Provides functions to manage offline mode state and cache
 */

const OFFLINE_FLAG_KEY = 'adrop_offline';

export class OfflineManager {
  /**
   * Enable offline mode manually
   */
  static enableOfflineMode(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(OFFLINE_FLAG_KEY, 'true');
      window.dispatchEvent(new CustomEvent('offline-mode-changed', { detail: { offline: true } }));
    }
  }

  /**
   * Disable offline mode manually
   */
  static disableOfflineMode(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(OFFLINE_FLAG_KEY);
      window.dispatchEvent(new CustomEvent('offline-mode-changed', { detail: { offline: false } }));
    }
  }

  /**
   * Check if offline mode is enabled
   */
  static isOfflineMode(): boolean {
    if (typeof window === 'undefined') return false;
    
    // Check manual flag
    const manualFlag = localStorage.getItem(OFFLINE_FLAG_KEY);
    if (manualFlag === 'true') return true;
    
    // Check browser online status
    if (!navigator.onLine) return true;
    
    return false;
  }

  /**
   * Get offline mode status with reason
   */
  static getOfflineStatus(): { offline: boolean; reason?: string } {
    if (typeof window === 'undefined') {
      return { offline: false };
    }
    
    const manualFlag = localStorage.getItem(OFFLINE_FLAG_KEY);
    if (manualFlag === 'true') {
      return { offline: true, reason: 'manual' };
    }
    
    if (!navigator.onLine) {
      return { offline: true, reason: 'network' };
    }
    
    return { offline: false };
  }

  /**
   * Clear all cached data
   */
  static clearCache(): void {
    if (typeof window === 'undefined') return;
    
    const keys = Object.keys(localStorage);
    const cacheKeys = keys.filter(key => key.startsWith('adrop_') && key.includes('_cache'));
    
    cacheKeys.forEach(key => {
      localStorage.removeItem(key);
    });
  }

  /**
   * Get cache info
   */
  static getCacheInfo(): { 
    menuCached: boolean; 
    menuCacheDate?: Date; 
    cacheSize: number;
  } {
    if (typeof window === 'undefined') {
      return { menuCached: false, cacheSize: 0 };
    }
    
    const menuCache = localStorage.getItem('adrop_menu_cache');
    const menuTimestamp = localStorage.getItem('adrop_menu_cache_timestamp');
    
    let cacheSize = 0;
    const keys = Object.keys(localStorage);
    const cacheKeys = keys.filter(key => key.startsWith('adrop_') && key.includes('_cache'));
    
    cacheKeys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        cacheSize += value.length;
      }
    });
    
    return {
      menuCached: !!menuCache,
      menuCacheDate: menuTimestamp ? new Date(parseInt(menuTimestamp)) : undefined,
      cacheSize: Math.round(cacheSize / 1024) // Size in KB
    };
  }

  /**
   * Listen for offline mode changes
   */
  static onOfflineModeChange(callback: (offline: boolean) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    
    const handler = (event: CustomEvent) => {
      callback(event.detail.offline);
    };
    
    const networkHandler = () => {
      const status = OfflineManager.getOfflineStatus();
      callback(status.offline);
    };
    
    window.addEventListener('offline-mode-changed' as any, handler);
    window.addEventListener('online', networkHandler);
    window.addEventListener('offline', networkHandler);
    
    return () => {
      window.removeEventListener('offline-mode-changed' as any, handler);
      window.removeEventListener('online', networkHandler);
      window.removeEventListener('offline', networkHandler);
    };
  }
}

export default OfflineManager;