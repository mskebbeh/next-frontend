// utils/errorUtils.ts

export const ensureError = (err: unknown): Error => {
  if (err instanceof Error) return err;
  if (typeof err === 'string') return new Error(err);
  return new Error('Unknown error occurred');
};

export const isNetworkError = (error: Error): boolean => {
  const message = error.message?.toLowerCase() || '';
  return message.includes('fetch') ||
         message.includes('network') ||
         message.includes('failed to fetch') ||
         message.includes('typeerror') ||
         message.includes('networkerror') ||
         message.includes('connection') ||
         message.includes('offline') ||
         message.includes('network connection') ||
         message.includes('socket hang up') ||
         message.includes('econnrefused') ||
         message.includes('enotfound') ||
         message.includes('etimedout');
};

export const isServerError = (error: Error): boolean => {
  const message = error.message?.toLowerCase() || '';
  return message.includes('500') ||
         message.includes('502') ||
         message.includes('503') ||
         message.includes('504') ||
         message.includes('internal server error') ||
         message.includes('service unavailable') ||
         message.includes('bad gateway') ||
         message.includes('gateway timeout');
};

// ✅ ADD THIS FUNCTION - Checks if error is offline-related
export const isOfflineError = (error: Error): boolean => {
  const message = error.message?.toLowerCase() || '';
  return message.includes('offline') ||
         message.includes('no internet') ||
         message.includes('connection lost') ||
         message.includes('network disconnected') ||
         message.includes('you are offline') ||
         message.includes('no network') ||
         message.includes('internet connection');
};

export const getErrorMessage = (error: unknown): string => {
  const err = ensureError(error);
  return err.message || 'An unknown error occurred';
};

export const getErrorType = (error: Error): 'network' | 'server' | 'data' | 'unknown' => {
  if (isNetworkError(error)) return 'network';
  if (isServerError(error)) return 'server';
  return 'unknown';
};

// ============================================================
// CACHE-RELATED ERROR UTILITIES
// ============================================================

export const isCacheError = (error: Error): boolean => {
  const message = error.message?.toLowerCase() || '';
  return message.includes('cache') ||
         message.includes('cached') ||
         message.includes('stale') ||
         message.includes('expired');
};

export const getCacheStatusMessage = (hasCache: boolean, isOffline: boolean): string => {
  if (isOffline && hasCache) {
    return 'You are offline. Showing cached content.';
  }
  if (isOffline && !hasCache) {
    return 'You are offline. No cached content available.';
  }
  if (!isOffline && hasCache) {
    return 'Using cached content for faster loading.';
  }
  return '';
};

export const shouldUseCacheFallback = (error: Error, hasCachedData: boolean): boolean => {
  const isNetwork = isNetworkError(error) || isOfflineError(error);
  return isNetwork && hasCachedData;
};

export const getCacheErrorMessage = (error: Error, hasCachedData: boolean): string => {
  const isOffline = isOfflineError(error) || isNetworkError(error);
  
  if (isOffline && hasCachedData) {
    return 'You are offline. Displaying previously loaded content.';
  }
  
  if (isOffline && !hasCachedData) {
    return 'You are offline. Please connect to the internet to load content.';
  }
  
  if (isCacheError(error)) {
    return 'Cache data is stale. Refreshing content...';
  }
  
  return getErrorMessage(error);
};

export const getErrorDisplayConfig = (errorType: string, options?: { hasCache?: boolean; isOffline?: boolean }) => {
  const hasCache = options?.hasCache || false;
  const isOffline = options?.isOffline || false;
  
  const configs = {
    network: {
      variant: 'network' as const,
      title: isOffline ? 'You Are Offline' : 'Network Error',
      message: isOffline 
        ? (hasCache ? 'You are offline. Showing cached content.' : 'Please check your internet connection and try again.')
        : 'Network connection lost. Please check your internet connection and try again.',
      showCacheStatus: true,
    },
    server: {
      variant: 'server' as const,
      title: 'Server Error',
      message: 'The server is currently unavailable. Please try again later.',
      showCacheStatus: false,
    },
    data: {
      variant: 'error' as const,
      title: 'Data Error',
      message: 'There was a problem loading the data. Please try again.',
      showCacheStatus: false,
    },
    notfound: {
      variant: 'notfound' as const,
      title: 'Not Found',
      message: 'The requested content could not be found.',
      showCacheStatus: false,
    },
    empty: {
      variant: 'empty' as const,
      title: 'No Content Available',
      message: 'There is no content to display at this time.',
      showCacheStatus: false,
    },
    cache: {
      variant: 'custom' as const,
      title: 'Using Cached Content',
      message: hasCache 
        ? 'Showing cached content. New content may be available when you reconnect.'
        : 'No cached content available. Please connect to the internet.',
      showCacheStatus: true,
    },
    offline: {
      variant: 'offline' as const,
      title: 'You Are Offline',
      message: hasCache 
        ? 'You are offline. Showing cached content. Some features may be limited.'
        : 'You are offline. Please connect to the internet to access content.',
      showCacheStatus: true,
    },
    unknown: {
      variant: 'error' as const,
      title: 'Something Went Wrong',
      message: 'An unexpected error occurred. Please try again.',
      showCacheStatus: false,
    }
  };
  
  // If offline and has cache, show offline config
  if (isOffline) {
    return configs.offline;
  }
  
  return configs[errorType as keyof typeof configs] || configs.unknown;
};

// ============================================================
// OFFLINE STATUS UTILITY
// ============================================================

export const isOnline = (): boolean => {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine;
};

export const getNetworkStatus = (): { online: boolean; status: string } => {
  const online = isOnline();
  return {
    online,
    status: online ? '🟢 Online' : '🔴 Offline'
  };
};