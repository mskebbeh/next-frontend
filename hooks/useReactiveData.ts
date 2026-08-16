// hooks/useReactiveData.ts
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { remoteApi } from '@/api/remoteApi';

interface UseReactiveDataOptions {
  /** Whether to fetch data immediately on mount */
  immediate?: boolean;
  /** Whether to refetch when site changes */
  reactToSite?: boolean;
  /** Whether to refetch when dependencies change */
  reactToDeps?: boolean;
  /** Debounce time in ms for rapid dependency changes */
  debounceMs?: number;
  /** Default value to use when no data is available */
  defaultValue?: any;
}

interface UseReactiveDataResult<T> {
  data: T;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  reset: () => void;
  setData: (data: T) => void;
  isUpdating: boolean;
}

/**
 * A hook that fetches and reacts to site changes and dependencies
 * 
 * @param fetchFn - Async function that fetches data using siteId
 * @param initialValue - Initial value to use while loading
 * @param dependencies - Dependencies that trigger refetch when changed
 * @param options - Configuration options
 * @returns Object containing data, loading state, error, and control functions
 */
export function useReactiveData<T>(
  fetchFn: (siteId: string) => Promise<T>,
  initialValue: T,
  dependencies: any[] = [],
  options: UseReactiveDataOptions = {}
): UseReactiveDataResult<T> {
  const {
    immediate = true,
    reactToSite = true,
    reactToDeps = true,
    debounceMs = 300,
    defaultValue,
  } = options;

  const [data, setData] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(immediate);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const mountedRef = useRef(true);
  const fetchInProgressRef = useRef(false);
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFetchRef = useRef<number>(0);
  const siteIdRef = useRef<string>('');

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
    };
  }, []);

  const fetchData = useCallback(async (isBackground = false) => {
    // Prevent concurrent fetches
    if (fetchInProgressRef.current) {
      console.log('⏳ Fetch already in progress, skipping...');
      return;
    }

    if (!mountedRef.current) return;

    fetchInProgressRef.current = true;

    // Only show loading for non-background fetches
    if (!isBackground) {
      setIsLoading(true);
    } else {
      setIsUpdating(true);
    }
    
    setIsError(false);
    setError(null);

    try {
      const currentSiteId = await remoteApi.getSiteId();
      siteIdRef.current = currentSiteId;
      
      console.log(`🔄 Fetching reactive data for site: ${currentSiteId}, background: ${isBackground}`);
      
      const result = await fetchFn(currentSiteId);
      
      if (!mountedRef.current) {
        fetchInProgressRef.current = false;
        return;
      }

      setData(result);
      lastFetchRef.current = Date.now();
      
      if (!isBackground) {
        setIsLoading(false);
      } else {
        setIsUpdating(false);
      }
      
      return result;
    } catch (err) {
      if (!mountedRef.current) {
        fetchInProgressRef.current = false;
        return;
      }

      const errorObj = err instanceof Error ? err : new Error('Failed to fetch data');
      console.error('❌ Error fetching reactive data:', errorObj);
      
      setError(errorObj);
      setIsError(true);
      
      if (!isBackground) {
        setIsLoading(false);
      } else {
        setIsUpdating(false);
      }
      
      // If we have a default value and no data, use it
      if (defaultValue !== undefined && !data) {
        setData(defaultValue as T);
      }
    } finally {
      fetchInProgressRef.current = false;
    }
  }, [fetchFn, defaultValue, data]);

  // Force refetch (always shows loading)
  const refetch = useCallback(async () => {
    if (!mountedRef.current) return;
    console.log('🔄 Manual refetch triggered');
    await fetchData(false);
  }, [fetchData]);

  // Reset to initial state
  const reset = useCallback(() => {
    setData(initialValue);
    setIsLoading(immediate);
    setIsError(false);
    setError(null);
    setIsUpdating(false);
    lastFetchRef.current = 0;
  }, [initialValue, immediate]);

  // Set data manually
  const setDataManually = useCallback((newData: T) => {
    setData(newData);
  }, []);

  // Initial fetch
  useEffect(() => {
    if (immediate) {
      fetchData(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to site changes
  useEffect(() => {
    if (!reactToSite) return;

    const unsubscribe = remoteApi.onSiteChange(() => {
      if (mountedRef.current) {
        console.log('🔄 Site changed, refetching reactive data in background...');
        // Use background update for site changes
        fetchData(true);
      }
    });

    return unsubscribe;
  }, [reactToSite, fetchData]);

  // React to dependency changes with debouncing
  useEffect(() => {
    if (!reactToDeps || !immediate) return;

    // Clear any pending debounce
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }

    // Debounce the refetch
    debounceTimeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        console.log('🔄 Dependencies changed, refetching reactive data...');
        fetchData(true); // Background update for dependency changes
      }
      debounceTimeoutRef.current = null;
    }, debounceMs);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reactToDeps, immediate, debounceMs, ...dependencies]);

  // Memoize the return value to prevent unnecessary re-renders
  return useMemo(() => ({
    data,
    isLoading,
    isError,
    error,
    refetch,
    reset,
    setData: setDataManually,
    isUpdating,
  }), [data, isLoading, isError, error, refetch, reset, setDataManually, isUpdating]);
}

// Specialized hooks for common use cases

/**
 * Hook for fetching a single entity that reacts to site and locale changes
 */
export function useReactiveEntity<T>(
  fetchFn: (siteId: string) => Promise<T>,
  initialValue: T,
  deps: any[] = []
) {
  return useReactiveData(fetchFn, initialValue, deps, {
    immediate: true,
    reactToSite: true,
    reactToDeps: true,
    debounceMs: 300,
  });
}

/**
 * Hook for fetching a list that reacts to site changes but not to locale changes (if needed)
 */
export function useReactiveList<T>(
  fetchFn: (siteId: string) => Promise<T[]>,
  initialValue: T[] = [],
  deps: any[] = []
) {
  return useReactiveData(fetchFn, initialValue, deps, {
    immediate: true,
    reactToSite: true,
    reactToDeps: true,
    debounceMs: 300,
  });
}

/**
 * Hook for fetching static data that should only fetch once and not react to site changes
 */
export function useStaticData<T>(
  fetchFn: (siteId: string) => Promise<T>,
  initialValue: T
) {
  return useReactiveData(fetchFn, initialValue, [], {
    immediate: true,
    reactToSite: false,
    reactToDeps: false,
  });
}