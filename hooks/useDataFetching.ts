// app/hooks/useDataFetching.ts

import { useState, useCallback, useEffect, useRef } from 'react';
import { APP_CONFIG } from '@/utils/constants';
import { ensureError, getErrorType } from '@/utils/errorUtils';

interface UseDataFetchingOptions {
  maxRetries?: number;
  retryDelay?: number;
  autoRetryOnNetwork?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
  initialFetch?: boolean;
  deps?: React.DependencyList;
  refetchOnNetworkRestore?: boolean;
  refetchInterval?: number;
  backgroundUpdate?: boolean;
}

interface UseDataFetchingResult<T> {
  data: T | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  errorType: 'network' | 'server' | 'data' | 'unknown' | null;
  retryCount: number;
  isRetrying: boolean;
  fetchData: () => Promise<void>;
  reset: () => void;
  retry: () => Promise<void>;
  setData: (data: T | null) => void;
  refetch: () => Promise<void>;
  isNetworkRestoring: boolean;
  isBackgroundUpdating: boolean;
}

export function useDataFetching<T>(
  fetchFn: () => Promise<T>,
  options: UseDataFetchingOptions = {}
): UseDataFetchingResult<T> {
  const {
    maxRetries = APP_CONFIG.MAX_RETRIES || 3,
    retryDelay = APP_CONFIG.RETRY_DELAY || 1000,
    autoRetryOnNetwork = true,
    refetchOnNetworkRestore = true,
    refetchInterval = 0,
    onSuccess,
    onError,
    initialFetch = true,
    deps = [],
    backgroundUpdate = false,
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(initialFetch);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [errorType, setErrorType] = useState<
    UseDataFetchingResult<T>['errorType']
  >(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isNetworkRestoring, setIsNetworkRestoring] = useState(false);
  const [isBackgroundUpdating, setIsBackgroundUpdating] = useState(false);

  const mountedRef = useRef(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchFnRef = useRef(fetchFn);
  const prevDepsRef = useRef<React.DependencyList>(deps);
  const isRetryingNetworkRef = useRef(false);
  const lastFetchTimeRef = useRef<number>(0);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);
  const isBackgroundUpdateRef = useRef(false);

  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  const reset = useCallback(() => {
    setData(null);
    setIsError(false);
    setError(null);
    setErrorType(null);
    setRetryCount(0);
    setIsRetrying(false);
    setIsNetworkRestoring(false);
    setIsBackgroundUpdating(false);
  }, []);

  const fetchData = useCallback(async (isBackground = false) => {
    // If there's already a fetch in progress, return that promise
    if (fetchPromiseRef.current) {
      return fetchPromiseRef.current;
    }

    const promise = (async () => {
      if (!mountedRef.current) return;

      // Only show loading for initial or non-background fetches
      if (!isBackground) {
        setIsLoading(true);
        setIsBackgroundUpdating(false);
      } else {
        setIsBackgroundUpdating(true);
        // Don't change isLoading state for background updates
      }

      setIsError(false);
      setError(null);
      setErrorType(null);
      setRetryCount(0);
      setIsRetrying(false);
      setIsNetworkRestoring(false);
      lastFetchTimeRef.current = Date.now();

      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          const result = await fetchFnRef.current();

          if (!mountedRef.current) return;

          setData(result);
          setRetryCount(0);
          setIsRetrying(false);
          
          // Only set loading false for non-background updates
          if (!isBackground) {
            setIsLoading(false);
          }
          
          setIsNetworkRestoring(false);
          setIsBackgroundUpdating(false);

          onSuccess?.(result);
          return;
        } catch (err) {
          if (!mountedRef.current) return;

          const errorObj = ensureError(err);
          const type = getErrorType(errorObj);

          // Last attempt failed
          if (attempt === maxRetries) {
            setError(errorObj);
            setErrorType(type);
            setIsError(true);
            setIsRetrying(false);
            
            // Only set loading false for non-background updates
            if (!isBackground) {
              setIsLoading(false);
            }
            
            setIsBackgroundUpdating(false);

            onError?.(errorObj);
            return;
          }

          setRetryCount(attempt + 1);
          setIsRetrying(true);

          await new Promise<void>((resolve) => {
            timeoutRef.current = setTimeout(resolve, retryDelay);
          });
        }
      }
    })();

    fetchPromiseRef.current = promise;
    
    try {
      await promise;
    } finally {
      fetchPromiseRef.current = null;
    }
  }, [maxRetries, retryDelay, onSuccess, onError]);

  const refetch = useCallback(async (): Promise<void> => {
    if (!mountedRef.current) return;
    console.log('🔄 Manual refetch triggered', backgroundUpdate ? '(background)' : '');
    setRetryCount(0);
    await fetchData(backgroundUpdate);
  }, [fetchData, backgroundUpdate]);

  const retry = useCallback(async (): Promise<void> => {
    if (!mountedRef.current) return;
    console.log('🔄 Retry triggered');
    await fetchData(false);
  }, [fetchData]);

  // Handle network restoration
  const handleNetworkRestore = useCallback(async () => {
    if (!refetchOnNetworkRestore || !autoRetryOnNetwork) {
      console.log('⏭️ Network restore handling is disabled');
      return;
    }

    if (isRetryingNetworkRef.current) {
      console.log('⏳ Network restore already in progress');
      return;
    }

    if (isLoading) {
      console.log('⏳ Already loading, skipping network restore');
      return;
    }

    console.log('🌐 Network restored! Checking if refetch needed...');
    isRetryingNetworkRef.current = true;
    setIsNetworkRestoring(true);

    try {
      if (data) {
        // We have data, refresh in background
        console.log('📊 Data exists, refreshing in background...');
        await refetch();
      } else if (isError) {
        // We have an error and no data, do a full retry
        console.log('❌ No data and in error state, retrying...');
        await retry();
      } else {
        // No data, no error (initial state)
        console.log('📭 No data available, fetching...');
        await refetch();
      }
    } catch (error) {
      console.error('❌ Network restore failed:', error);
    } finally {
      isRetryingNetworkRef.current = false;
      setIsNetworkRestoring(false);
    }
  }, [refetchOnNetworkRestore, autoRetryOnNetwork, data, isError, isLoading, refetch, retry]);

  // Periodic refetch
  useEffect(() => {
    if (refetchInterval <= 0 || !initialFetch) return;

    console.log(`⏰ Setting up periodic refetch every ${refetchInterval}ms`);
    
    intervalRef.current = setInterval(() => {
      if (navigator.onLine && !isLoading && !isRetryingNetworkRef.current) {
        console.log('⏰ Periodic refetch triggered');
        refetch();
      } else if (!navigator.onLine) {
        console.log('⏸️ Offline, skipping periodic refetch');
      }
    }, refetchInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [refetchInterval, initialFetch, isLoading, refetch]);

  // Watch for dependency changes and refetch
  useEffect(() => {
    if (!initialFetch) return;
    
    const depsChanged = deps.some((dep, index) => {
      return !Object.is(dep, prevDepsRef.current[index]);
    });

    if (depsChanged) {
      console.log('🔄 Dependencies changed, refetching data...');
      prevDepsRef.current = deps;
      refetch();
    }
  }, [deps, initialFetch, refetch]);

  // Network event listeners
  useEffect(() => {
    if (!autoRetryOnNetwork || !refetchOnNetworkRestore) return;

    console.log('📡 Setting up network event listeners');

    const handleOnline = () => {
      console.log('🌐 Online event detected');
      handleNetworkRestore();
    };

    const handleOffline = () => {
      console.log('📴 Offline event detected');
      setIsNetworkRestoring(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check current network state on mount
    if (navigator.onLine && !data && !isLoading) {
      console.log('🌐 Already online, checking if data needs to be fetched');
      setTimeout(() => {
        if (!data && !isLoading && mountedRef.current) {
          handleNetworkRestore();
        }
      }, 1000);
    }

    return () => {
      console.log('📡 Removing network event listeners');
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [autoRetryOnNetwork, refetchOnNetworkRestore, data, isLoading, handleNetworkRestore]);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      if (fetchPromiseRef.current) {
        fetchPromiseRef.current = null;
      }
    };
  }, []);

  // Initial fetch
  useEffect(() => {
    if (initialFetch) {
      fetchData(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    data,
    isLoading,
    isError,
    error,
    errorType,
    retryCount,
    isRetrying,
    isNetworkRestoring,
    isBackgroundUpdating,
    fetchData,
    reset,
    retry,
    setData,
    refetch,
  };
}