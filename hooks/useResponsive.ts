// hooks/useResponsive.ts
import { useState, useEffect, useCallback, useMemo } from 'react';

interface ResponsiveState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isSmallMobile: boolean;
  isLargeDesktop: boolean;
  width: number;
  height: number;
}

// Breakpoints as constants for easy maintenance
const BREAKPOINTS = {
  MOBILE: 768,
  TABLET: 1024,
  LARGE_DESKTOP: 1440,
  SMALL_MOBILE: 480,
} as const;

export function useResponsive(): ResponsiveState {
  const [state, setState] = useState<ResponsiveState>(() => ({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isSmallMobile: false,
    isLargeDesktop: false,
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  }));

  const handleResize = useCallback(() => {
    // Use requestAnimationFrame for performance
    requestAnimationFrame(() => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setState({
        isMobile: width < BREAKPOINTS.MOBILE,
        isTablet: width >= BREAKPOINTS.MOBILE && width < BREAKPOINTS.TABLET,
        isDesktop: width >= BREAKPOINTS.TABLET,
        isSmallMobile: width < BREAKPOINTS.SMALL_MOBILE,
        isLargeDesktop: width >= BREAKPOINTS.LARGE_DESKTOP,
        width,
        height,
      });
    });
  }, []);

  useEffect(() => {
    // Handle initial resize
    handleResize();

    // Use passive event listeners for better performance
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    // Also listen for visibility change to handle cases where the tab was hidden
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        handleResize();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [handleResize]);

  // Memoize the return value to prevent unnecessary re-renders
  return useMemo(() => state, [state]);
}

// Individual hooks with memoization
export function useIsMobile(): boolean {
  return useResponsive().isMobile;
}

export function useIsTablet(): boolean {
  return useResponsive().isTablet;
}

export function useIsDesktop(): boolean {
  return useResponsive().isDesktop;
}

export function useIsSmallMobile(): boolean {
  return useResponsive().isSmallMobile;
}

export function useIsLargeDesktop(): boolean {
  return useResponsive().isLargeDesktop;
}

export function useWindowSize(): { width: number; height: number } {
  const { width, height } = useResponsive();
  return useMemo(() => ({ width, height }), [width, height]);
}

// Helper to check if device is touch-capable
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouch(
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore - msMaxTouchPoints is for older IE/Edge
        navigator.msMaxTouchPoints > 0
      );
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

// Helper to get the current breakpoint name
export function useBreakpoint(): string {
  const { isMobile, isTablet, isDesktop, isLargeDesktop, isSmallMobile } = useResponsive();
  
  if (isSmallMobile) return 'small-mobile';
  if (isMobile) return 'mobile';
  if (isTablet) return 'tablet';
  if (isLargeDesktop) return 'large-desktop';
  if (isDesktop) return 'desktop';
  return 'unknown';
}