// hooks/useMediaQuery.ts
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

interface UseMediaQueryOptions {
  /** Whether to enable debouncing for performance */
  debounce?: boolean;
  /** Debounce delay in ms */
  debounceMs?: number;
  /** Initial value for SSR */
  defaultValue?: boolean;
  /** Whether to enable debug logging */
  debug?: boolean;
}

/**
 * A hook that tracks media query matches with SSR support and performance optimizations
 * 
 * @param query - Media query string (e.g., '(max-width: 768px)')
 * @param options - Configuration options
 * @returns Boolean indicating if the media query matches
 */
export function useMediaQuery(
  query: string,
  options: UseMediaQueryOptions = {}
): boolean {
  const {
    debounce = false,
    debounceMs = 100,
    defaultValue = false,
    debug = false,
  } = options;

  // Use defaultValue for SSR
  const [matches, setMatches] = useState<boolean>(defaultValue);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mediaRef = useRef<MediaQueryList | null>(null);
  const mountedRef = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const updateMatch = useCallback((newMatches: boolean) => {
    if (!mountedRef.current) return;

    if (debug) {
      console.log(`📱 Media query "${query}" changed: ${newMatches}`);
    }

    if (debounce) {
      // Debounce the update to prevent excessive re-renders
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      timeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setMatches(newMatches);
          timeoutRef.current = null;
        }
      }, debounceMs);
    } else {
      setMatches(newMatches);
    }
  }, [query, debounce, debounceMs, debug]);

  useEffect(() => {
    // Check if window is available (client-side)
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const media = window.matchMedia(query);
      mediaRef.current = media;

      // Update with current state
      updateMatch(media.matches);

      // Use modern event listener
      const handler = (event: MediaQueryListEvent) => {
        updateMatch(event.matches);
      };

      media.addEventListener('change', handler);

      return () => {
        media.removeEventListener('change', handler);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        mediaRef.current = null;
      };
    } catch (error) {
      console.error(`❌ Error setting up media query "${query}":`, error);
      return;
    }
  }, [query, updateMatch]);

  return matches;
}

// ============================================================
// PREDEFINED BREAKPOINTS
// ============================================================

export const BREAKPOINTS = {
  SMALL_MOBILE: 480,
  MOBILE: 768,
  TABLET: 1024,
  DESKTOP: 1280,
  LARGE_DESKTOP: 1440,
  WIDE_DESKTOP: 1920,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

// ============================================================
// BREAKPOINT HOOKS
// ============================================================

/**
 * Check if screen is mobile (below breakpoint)
 */
export function useIsMobile(breakpoint: number = BREAKPOINTS.MOBILE): boolean {
  return useMediaQuery(`(max-width: ${breakpoint - 1}px)`, {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if screen is tablet (between mobile and tablet breakpoints)
 */
export function useIsTablet(breakpoint: number = BREAKPOINTS.TABLET): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS.MOBILE}px) and (max-width: ${breakpoint - 1}px)`, {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if screen is desktop (above breakpoint)
 */
export function useIsDesktop(breakpoint: number = BREAKPOINTS.TABLET): boolean {
  return useMediaQuery(`(min-width: ${breakpoint}px)`, {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if screen is small mobile (below breakpoint)
 */
export function useIsSmallMobile(breakpoint: number = BREAKPOINTS.SMALL_MOBILE): boolean {
  return useMediaQuery(`(max-width: ${breakpoint - 1}px)`, {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if screen is large desktop (above breakpoint)
 */
export function useIsLargeDesktop(breakpoint: number = BREAKPOINTS.LARGE_DESKTOP): boolean {
  return useMediaQuery(`(min-width: ${breakpoint}px)`, {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if screen is in a specific range
 */
export function useMediaRange(min: number, max: number): boolean {
  return useMediaQuery(`(min-width: ${min}px) and (max-width: ${max - 1}px)`, {
    debounce: true,
    defaultValue: false,
  });
}

// ============================================================
// DEVICE TYPE DETECTION
// ============================================================

/**
 * Get the current device type based on breakpoints
 */
export function useDeviceType(): 'smallMobile' | 'mobile' | 'tablet' | 'desktop' | 'largeDesktop' | 'unknown' {
  const isSmallMobile = useIsSmallMobile();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isLargeDesktop = useIsLargeDesktop();

  if (isSmallMobile) return 'smallMobile';
  if (isMobile) return 'mobile';
  if (isTablet) return 'tablet';
  if (isLargeDesktop) return 'largeDesktop';
  if (useIsDesktop()) return 'desktop';
  return 'unknown';
}

/**
 * Check if the device supports touch
 */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      const hasTouch = (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore - msMaxTouchPoints is for older IE/Edge
        navigator.msMaxTouchPoints > 0
      );
      setIsTouch(hasTouch);
    };

    checkTouch();

    // Also check when the window resizes (useful for hybrid devices)
    window.addEventListener('resize', checkTouch, { passive: true });
    return () => {
      window.removeEventListener('resize', checkTouch);
    };
  }, []);

  return isTouch;
}

/**
 * Check if prefers reduced motion
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if prefers dark mode
 */
export function usePrefersDarkMode(): boolean {
  return useMediaQuery('(prefers-color-scheme: dark)', {
    debounce: true,
    defaultValue: false,
  });
}

// ============================================================
// ORIENTATION DETECTION
// ============================================================

/**
 * Check if device is in portrait orientation
 */
export function useIsPortrait(): boolean {
  return useMediaQuery('(orientation: portrait)', {
    debounce: true,
    defaultValue: false,
  });
}

/**
 * Check if device is in landscape orientation
 */
export function useIsLandscape(): boolean {
  return useMediaQuery('(orientation: landscape)', {
    debounce: true,
    defaultValue: false,
  });
}

// ============================================================
// RESPONSIVE UTILITIES
// ============================================================

/**
 * Get a value based on the current breakpoint
 * 
 * @param values - Object with values for each breakpoint
 * @returns The value for the current breakpoint
 */
export function useResponsiveValue<T>(
  values: {
    smallMobile?: T;
    mobile?: T;
    tablet?: T;
    desktop?: T;
    largeDesktop?: T;
    default: T;
  }
): T {
  const deviceType = useDeviceType();

  return useMemo(() => {
    switch (deviceType) {
      case 'smallMobile':
        return values.smallMobile ?? values.mobile ?? values.tablet ?? values.desktop ?? values.largeDesktop ?? values.default;
      case 'mobile':
        return values.mobile ?? values.tablet ?? values.desktop ?? values.largeDesktop ?? values.default;
      case 'tablet':
        return values.tablet ?? values.desktop ?? values.largeDesktop ?? values.default;
      case 'desktop':
        return values.desktop ?? values.largeDesktop ?? values.default;
      case 'largeDesktop':
        return values.largeDesktop ?? values.desktop ?? values.default;
      default:
        return values.default;
    }
  }, [deviceType, values]);
}

// ============================================================
// COMBINED RESPONSIVE STATE
// ============================================================

interface ResponsiveState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isSmallMobile: boolean;
  isLargeDesktop: boolean;
  deviceType: 'smallMobile' | 'mobile' | 'tablet' | 'desktop' | 'largeDesktop' | 'unknown';
  isTouch: boolean;
  isPortrait: boolean;
  isLandscape: boolean;
  prefersReducedMotion: boolean;
  prefersDarkMode: boolean;
}

/**
 * Get all responsive states in one hook
 */
export function useResponsiveState(): ResponsiveState {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isDesktop = useIsDesktop();
  const isSmallMobile = useIsSmallMobile();
  const isLargeDesktop = useIsLargeDesktop();
  const deviceType = useDeviceType();
  const isTouch = useIsTouchDevice();
  const isPortrait = useIsPortrait();
  const isLandscape = useIsLandscape();
  const prefersReducedMotion = usePrefersReducedMotion();
  const prefersDarkMode = usePrefersDarkMode();

  return useMemo(() => ({
    isMobile,
    isTablet,
    isDesktop,
    isSmallMobile,
    isLargeDesktop,
    deviceType,
    isTouch,
    isPortrait,
    isLandscape,
    prefersReducedMotion,
    prefersDarkMode,
  }), [
    isMobile,
    isTablet,
    isDesktop,
    isSmallMobile,
    isLargeDesktop,
    deviceType,
    isTouch,
    isPortrait,
    isLandscape,
    prefersReducedMotion,
    prefersDarkMode,
  ]);
}