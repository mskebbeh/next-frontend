// context/ThemeContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { remoteApi } from '@/api/remoteApi';

interface ThemeContextType {
  theme: {
    isDarkMode: boolean;
    textMain: string;
    textSub: string;
    bodyBg: string;
    borderLine: string;
    cardBg: string;
    categoryColor: string;
    siteColor: string;
    headerFooterColor: string;
    selectedCategory: number | string | null;
    setCategoryColor: (color: string) => void;
    setSelectedCategory: (id: number | string | null) => void;
  };
  toggleTheme: () => void;
  refreshSiteColor: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const SITE_COLOR_STORAGE_KEY = 'siteColor';
const SITE_NAME_STORAGE_KEY = 'selectedSiteName';
const SITE_ID_STORAGE_KEY = 'selectedSiteId';

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  // Load saved theme from localStorage immediately
  const getInitialTheme = (): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = localStorage.getItem('theme');
      return saved === 'dark';
    } catch {
      return false;
    }
  };

  // Load saved site color from localStorage immediately
  const getInitialSiteColor = (): string => {
    if (typeof window === 'undefined') return '#0f3860';
    try {
      const saved = localStorage.getItem(SITE_COLOR_STORAGE_KEY);
      return saved || '#0f3860';
    } catch {
      return '#0f3860';
    }
  };

  // Initialize with values from localStorage to prevent flash
  const [isDarkMode, setIsDarkMode] = useState(getInitialTheme);
  const [categoryColor, setCategoryColor] = useState('#0f3860');
  const [siteColor, setSiteColor] = useState(getInitialSiteColor());
  const [selectedCategory, setSelectedCategory] = useState<number | string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isColorLoading, setIsColorLoading] = useState(true);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const siteColorRef = useRef<string>(getInitialSiteColor());
  const initialLoadDone = useRef(false);
  const currentSiteIdRef = useRef<string>('');

  // Load theme from localStorage after mount (for hydration safety)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') {
        setIsDarkMode(true);
      } else if (saved === 'light') {
        setIsDarkMode(false);
      } else {
        setIsDarkMode(false);
        localStorage.setItem('theme', 'light');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
    setMounted(true);
  }, []);

  // Save theme to localStorage whenever it changes
  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
      } catch (error) {
        console.error('Error saving theme:', error);
      }
    }
  }, [isDarkMode, mounted]);

  // ✅ Listen for site change CustomEvent from WebsiteContext
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleSiteChange = (event: CustomEvent) => {
      const detail = event.detail;
      if (detail?.siteColor) {
        console.log(`🎨 [ThemeContext] Site color changed via CustomEvent: ${detail.siteColor}`);
        const color = detail.siteColor;
        setSiteColor(color);
        siteColorRef.current = color;
        try {
          localStorage.setItem(SITE_COLOR_STORAGE_KEY, color);
        } catch (error) {
          console.error('Error saving site color:', error);
        }
        setIsColorLoading(false);
      }
      
      // Also update site ID/name from the event
      if (detail?.site) {
        const site = detail.site;
        try {
          localStorage.setItem(SITE_NAME_STORAGE_KEY, site.site_name || site.name);
          localStorage.setItem(SITE_ID_STORAGE_KEY, String(site.id || site.site_id));
        } catch (error) {
          console.error('Error saving site info:', error);
        }
      }
    };

    window.addEventListener('siteChange', handleSiteChange as EventListener);
    return () => {
      window.removeEventListener('siteChange', handleSiteChange as EventListener);
    };
  }, []);

  // Fetch site color from settings API
  const refreshSiteColor = useCallback(async () => {
    try {
      console.log('🎨 [ThemeContext] Fetching site color from settings...');
      
      // Get current site ID
      const currentSiteId = await remoteApi.getSiteId();
      console.log('🎨 [ThemeContext] Current site ID from API:', currentSiteId);
      currentSiteIdRef.current = currentSiteId;
      
      // Get settings data which contains all sites
      const settingsData = await remoteApi.getSettingsData();
      const sites = settingsData?.data || [];
      
      console.log('🎨 [ThemeContext] Sites from settings:', sites.map((s: any) => ({
        name: s.site_name || s.name,
        color: s.site_color || 'default',
        is_default: s.is_default,
        id: s.id || s.site_id
      })));
      
      // Find the site that matches the current site ID
      let foundSite = null;
      
      if (sites && sites.length > 0) {
        // First try to find by exact name match
        foundSite = sites.find((site: any) => 
          site.site_name === currentSiteId || site.name === currentSiteId
        );
        
        // If not found by name, try by ID if available
        if (!foundSite && currentSiteId) {
          const siteIdNum = parseInt(currentSiteId);
          if (!isNaN(siteIdNum)) {
            foundSite = sites.find((site: any) => 
              site.id === siteIdNum || site.site_id === siteIdNum
            );
          }
        }
        
        // If still not found, use default
        if (!foundSite) {
          foundSite = sites.find((site: any) => site.is_default === 1);
          console.log('🎨 [ThemeContext] Using default site:', foundSite?.site_name || foundSite?.name);
        }
        
        // If still not found, use first
        if (!foundSite && sites.length > 0) {
          foundSite = sites[0];
          console.log('🎨 [ThemeContext] Using first site:', foundSite?.site_name || foundSite?.name);
        }
        
        if (foundSite) {
          const color = foundSite.site_color || '#0f3860';
          console.log(`🎨 [ThemeContext] Setting site color to: ${color} for site: ${foundSite.site_name || foundSite.name}`);
          
          // Update state, ref, and localStorage
          setSiteColor(color);
          siteColorRef.current = color;
          try {
            localStorage.setItem(SITE_COLOR_STORAGE_KEY, color);
            localStorage.setItem(SITE_NAME_STORAGE_KEY, foundSite.site_name || foundSite.name);
            localStorage.setItem(SITE_ID_STORAGE_KEY, String(foundSite.id || foundSite.site_id));
          } catch (error) {
            console.error('Error saving site color to localStorage:', error);
          }
          setIsColorLoading(false);
          setIsInitialized(true);
          return color;
        }
      }
      
      // If no site found, try to get color from localStorage
      try {
        const savedColor = localStorage.getItem(SITE_COLOR_STORAGE_KEY);
        if (savedColor) {
          console.log(`🎨 [ThemeContext] Using saved color from localStorage: ${savedColor}`);
          setSiteColor(savedColor);
          siteColorRef.current = savedColor;
          setIsColorLoading(false);
          setIsInitialized(true);
          return savedColor;
        }
      } catch (error) {
        console.error('Error reading from localStorage:', error);
      }
      
      // Final fallback
      console.warn('🎨 [ThemeContext] No sites found, using default color');
      const defaultColor = '#0f3860';
      setSiteColor(defaultColor);
      siteColorRef.current = defaultColor;
      try {
        localStorage.setItem(SITE_COLOR_STORAGE_KEY, defaultColor);
      } catch (error) {
        console.error('Error saving default color:', error);
      }
      setIsColorLoading(false);
      setIsInitialized(true);
      return defaultColor;
      
    } catch (error) {
      console.error('🎨 [ThemeContext] Failed to fetch site color:', error);
      
      // Try to get from localStorage on error
      try {
        const savedColor = localStorage.getItem(SITE_COLOR_STORAGE_KEY);
        if (savedColor) {
          console.log(`🎨 [ThemeContext] Using saved color from localStorage on error: ${savedColor}`);
          setSiteColor(savedColor);
          siteColorRef.current = savedColor;
          setIsColorLoading(false);
          setIsInitialized(true);
          return savedColor;
        }
      } catch (err) {
        console.error('Error reading from localStorage on error:', err);
      }
      
      const fallbackColor = '#0f3860';
      setSiteColor(fallbackColor);
      siteColorRef.current = fallbackColor;
      setIsColorLoading(false);
      setIsInitialized(true);
      return fallbackColor;
    }
  }, []);

  // Initialize site color on mount - but don't block rendering
  useEffect(() => {
    if (mounted && !initialLoadDone.current) {
      initialLoadDone.current = true;
      
      // We already have the color from localStorage, but fetch from API to verify
      const initializeColor = async () => {
        await refreshSiteColor();
        setIsInitialized(true);
      };
      initializeColor();
    }
  }, [mounted, refreshSiteColor]);

  // Listen for site changes using remoteApi
  useEffect(() => {
    if (!mounted || !isInitialized) return;

    console.log('🔄 [ThemeContext] Setting up site change listener');

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    // Listen for site changes from remoteApi
    unsubscribeRef.current = remoteApi.onSiteChange(async (siteId: string) => {
      console.log(`🔄 [ThemeContext] Site changed to: ${siteId}, refreshing color...`);
      // Set loading state but keep current color to prevent flash
      setIsColorLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      await refreshSiteColor();
      setIsColorLoading(false);
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [mounted, isInitialized, refreshSiteColor]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const currentIsDarkMode = mounted ? isDarkMode : false;

  // Helper to darken color
  const darkenColor = (hex: string, amount: number = 40): string => {
    if (!hex || !hex.startsWith('#')) return '#0d1117';
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    r = Math.max(0, r - amount);
    g = Math.max(0, g - amount);
    b = Math.max(0, b - amount);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  // Get header/footer color - in light mode use site color, in dark mode use dark color
  const getHeaderFooterColor = useCallback(() => {
    if (currentIsDarkMode) {
      return '#0d1117';
    }
    return siteColor || '#0f3860';
  }, [currentIsDarkMode, siteColor]);

  // Get site color for accents (buttons, links, etc.)
  const getSiteColor = useCallback(() => {
    if (currentIsDarkMode) {
      const baseColor = siteColor || '#0f3860';
      return lightenColor(baseColor, 30);
    }
    return siteColor || '#0f3860';
  }, [currentIsDarkMode, siteColor]);

  // Helper to lighten color
  const lightenColor = (hex: string, amount: number = 30): string => {
    if (!hex || !hex.startsWith('#')) return '#0f3860';
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    r = Math.min(255, r + amount);
    g = Math.min(255, g + amount);
    b = Math.min(255, b + amount);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  const theme = {
    isDarkMode: currentIsDarkMode,
    textMain: currentIsDarkMode ? '#f0f6fc' : '#1a1a1a',
    textSub: currentIsDarkMode ? '#8b949e' : '#6b7280',
    bodyBg: currentIsDarkMode ? '#0d1117' : '#f8fafc',
    borderLine: currentIsDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
    cardBg: currentIsDarkMode ? '#161b22' : '#ffffff',
    siteColor: getSiteColor(),
    headerFooterColor: getHeaderFooterColor(),
    categoryColor,
    selectedCategory,
    setCategoryColor,
    setSelectedCategory
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, refreshSiteColor }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;