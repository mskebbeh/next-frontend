// context/WebsiteContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { remoteApi, DEFAULT_SITE_NAME } from '@/api/remoteApi';

// ============================================================
// TYPES
// ============================================================

export interface Site {
  id: number;
  site_name: string;
  site_slug?: string;
  slug?: string;
  is_active: number | boolean;
  is_default: number | boolean;
  site_color?: string;
  hero_type?: string;
  footer_type?: string;
  navigation?: string;
  logo?: string;
  [key: string]: any;
}

interface WebsiteContextType {
  currentSite: Site | null;
  currentSiteId: string;
  currentSiteSlug: string;
  sites: Site[];
  isLoading: boolean;
  isError: boolean;
  setCurrentSite: (siteName: string) => Promise<void>;
  setCurrentSiteById: (siteId: number) => Promise<void>;
  refreshSites: () => Promise<void>;
  getSiteById: (id: number) => Site | undefined;
  getSiteByName: (name: string) => Site | undefined;
  getSiteSlug: (site: Site) => string;
  activeSites: Site[];
  switchSite: (siteName: string) => Promise<void>;
  isSwitching: boolean;
  defaultSite: Site | null;
  hasMultipleSites: boolean;
  triggerLogoRefresh: () => void;
  getCurrentSiteSlugForUrl: () => string;
  siteChangeCounter: number;
  subscribeToSiteChanges: (callback: (site: Site) => void) => () => void;
  getHeroType: () => string;
}

const WebsiteContext = createContext<WebsiteContextType | undefined>(undefined);

export function useWebsite() {
  const context = useContext(WebsiteContext);
  if (context === undefined) {
    throw new Error('useWebsite must be used within a WebsiteProvider');
  }
  return context;
}

// ============================================================
// CONSTANTS
// ============================================================

const STORAGE_KEYS = {
  SITE_ID: 'selectedSiteId',
  SITE_NAME: 'selectedSiteName',
  SITE_SLUG: 'selectedSiteSlug',
  SITE_CHANGE_TRIGGER: '__site_change_trigger',
  LAST_SITE_CHANGE: '__last_site_change',
  HERO_TYPE: 'siteHeroType',
} as const;

const VALID_HERO_TYPES = [
  'one', 'two', 'three', 'four', 'five', 'six', 'seven',
  'eight', 'nine', 'ten', 'eleven', 'twelve'
] as const;

const HERO_TYPE_MAP: Record<number, string> = {
  1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five',
  6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
  11: 'eleven', 12: 'twelve'
};

const NAVIGATION_DEBOUNCE_MS = 500;
const DETECTION_DEBOUNCE_MS = 300;
const FETCH_RETRY_DELAY_MS = 500;

// ============================================================
// EVENT BUS
// ============================================================

class SiteChangeEventBus {
  private listeners: Set<(site: Site) => void> = new Set();
  private static instance: SiteChangeEventBus;

  private constructor() {}

  static getInstance(): SiteChangeEventBus {
    if (!SiteChangeEventBus.instance) {
      SiteChangeEventBus.instance = new SiteChangeEventBus();
    }
    return SiteChangeEventBus.instance;
  }

  subscribe(callback: (site: Site) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emit(site: Site) {
    this.listeners.forEach(callback => {
      try {
        callback(site);
      } catch (error) {
        console.error('Error in site change listener:', error);
      }
    });
  }
}

const siteEventBus = SiteChangeEventBus.getInstance();

// ============================================================
// PROVIDER
// ============================================================

export function WebsiteProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  // State
  const [sites, setSites] = useState<Site[]>([]);
  const [currentSite, setCurrentSiteState] = useState<Site | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [siteChangeCounter, setSiteChangeCounter] = useState(0);
  
  // Refs
  const isMountedRef = useRef(true);
  const isInitializingRef = useRef(false);
  const isNavigatingRef = useRef(false);
  const isDetectingRef = useRef(false);
  const lastNavigationTimeRef = useRef(0);
  const lastDetectedUrlRef = useRef('');
  const prevSiteIdRef = useRef<string | null>(null);
  const navigationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const detectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ============================================================
  // CLEANUP
  // ============================================================

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
      if (detectionTimeoutRef.current) clearTimeout(detectionTimeoutRef.current);
    };
  }, []);

  // ============================================================
  // HELPERS
  // ============================================================

  const getSiteSlug = useCallback((site: Site): string => {
    if (!site) return 'default';
    return site.site_slug || 
           site.slug || 
           site.site_name?.toLowerCase().replace(/\s+/g, '-') || 
           'default';
  }, []);

  const cleanColor = useCallback((color: string): string => {
    if (!color) return '#0f3860';
    return color.replace(/\n/g, '').trim();
  }, []);

  const getSiteById = useCallback((id: number): Site | undefined => {
    return sites.find((s: Site) => s.id === id);
  }, [sites]);

  const getSiteByName = useCallback((name: string): Site | undefined => {
    return sites.find((s: Site) => s.site_name === name);
  }, [sites]);

  const getCurrentSiteSlugForUrl = useCallback((): string => {
    if (!currentSite) return 'default';
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  /**
   * Normalize hero type from API format to component format
   * Supports: 'one'..'twelve', '1'..'12', 'Ten' -> 'ten', etc.
   */
  const normalizeHeroType = useCallback((heroType?: string): string => {
    if (!heroType) return 'one';
    
    // Convert to lowercase and trim
    const type = heroType.toLowerCase().trim();
    
    // Check if it's already a valid hero type
    if (VALID_HERO_TYPES.includes(type as any)) {
      return type;
    }
    
    // Handle numeric values (e.g., "10" -> "ten")
    const num = parseInt(type);
    if (!isNaN(num) && num >= 1 && num <= 12) {
      return HERO_TYPE_MAP[num] || 'one';
    }
    
    // Handle "default" or unknown values
    return 'one';
  }, []);

  // ============================================================
  // SITE STATE MANAGEMENT
  // ============================================================

  const updateSiteState = useCallback((site: Site) => {
    if (!site || !isMountedRef.current) return;
    
    const heroType = normalizeHeroType(site.hero_type);
    
    const siteWithSlug = {
      ...site,
      site_slug: getSiteSlug(site),
      site_color: cleanColor(site.site_color || '#0f3860'),
      hero_type: heroType,
    };
    
    // Only update if different
    if (currentSite?.id !== siteWithSlug.id || currentSite?.hero_type !== siteWithSlug.hero_type) {
      console.log(`🔄 [WebsiteContext] Updating site state to: ${siteWithSlug.site_name}`);
      console.log(`🎨 [WebsiteContext] Hero type: ${siteWithSlug.hero_type}`);
      
      setCurrentSiteState(siteWithSlug);
      
      // Update storage
      try {
        localStorage.setItem(STORAGE_KEYS.SITE_ID, String(siteWithSlug.id));
        localStorage.setItem(STORAGE_KEYS.SITE_NAME, siteWithSlug.site_name);
        localStorage.setItem(STORAGE_KEYS.SITE_SLUG, siteWithSlug.site_slug || 'default');
        
        if (siteWithSlug.hero_type) {
          localStorage.setItem(STORAGE_KEYS.HERO_TYPE, siteWithSlug.hero_type);
        }
        
        sessionStorage.setItem(STORAGE_KEYS.LAST_SITE_CHANGE, JSON.stringify({
          siteId: siteWithSlug.id,
          siteName: siteWithSlug.site_name,
          siteSlug: siteWithSlug.site_slug,
          heroType: siteWithSlug.hero_type,
          timestamp: Date.now()
        }));
        localStorage.setItem(STORAGE_KEYS.SITE_CHANGE_TRIGGER, Date.now().toString());
      } catch (e) {
        // Ignore storage errors
      }
      
      // Update remote API
      remoteApi.setSiteId(siteWithSlug.site_name);
      
      // Update refs and counters
      prevSiteIdRef.current = siteWithSlug.site_name;
      setSiteChangeCounter(prev => prev + 1);
      
      // Dispatch events
      if (typeof window !== 'undefined') {
        const event = new CustomEvent('siteChange', { 
          detail: { 
            site: siteWithSlug, 
            siteSlug: siteWithSlug.site_slug,
            siteColor: siteWithSlug.site_color,
            heroType: siteWithSlug.hero_type,
            siteId: siteWithSlug.id,
            timestamp: Date.now()
          }
        });
        window.dispatchEvent(event);
        siteEventBus.emit(siteWithSlug);
      }
      
      console.log(`✅ [WebsiteContext] Site state updated: ${siteWithSlug.site_name}`);
    }
  }, [currentSite, getSiteSlug, cleanColor, normalizeHeroType]);

  const subscribeToSiteChanges = useCallback((callback: (site: Site) => void) => {
    const unsubscribe = siteEventBus.subscribe(callback);
    
    const handleCustomEvent = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail?.site) {
        callback(customEvent.detail.site);
      }
    };
    
    window.addEventListener('siteChange', handleCustomEvent as EventListener);
    
    return () => {
      unsubscribe();
      window.removeEventListener('siteChange', handleCustomEvent as EventListener);
    };
  }, []);

  // ============================================================
  // DATA FETCHING
  // ============================================================

  const fetchSites = useCallback(async (): Promise<Site[]> => {
    try {
      console.log('🔄 [fetchSites] Fetching sites...');
      const response = await remoteApi.getSites();
      
      let sitesData = [];
      if (response?.data && Array.isArray(response.data)) {
        sitesData = response.data;
      } else if (Array.isArray(response)) {
        sitesData = response;
      } else {
        console.warn('⚠️ [fetchSites] Unknown response format');
        return [];
      }
      
      console.log(`📋 [fetchSites] Found ${sitesData.length} sites`);
      
      // Map sites with normalized hero types
      const sitesWithData = sitesData.map((site: any) => {
        const heroType = normalizeHeroType(site.hero_type);
        return {
          ...site,
          site_color: site.site_color ? site.site_color.replace(/\n/g, '').trim() : '#0f3860',
          site_slug: site.site_slug || 
                     site.slug || 
                     site.site_name?.toLowerCase().replace(/\s+/g, '-') || 
                     'default',
          hero_type: heroType,
        };
      });
      
      console.log(`📋 Sites with hero types:`, sitesWithData.map((s: any) => ({
        id: s.id,
        name: s.site_name,
        hero_type: s.hero_type
      })));
      
      return sitesWithData;
    } catch (error) {
      console.error('❌ [fetchSites] Error:', error);
      return [];
    }
  }, [normalizeHeroType]);

  // ============================================================
  // SITE DETECTION
  // ============================================================

  const forceSiteDetection = useCallback(async (pathname: string): Promise<boolean> => {
    if (isDetectingRef.current) {
      return false;
    }
    
    if (!pathname || sites.length === 0) {
      if (sites.length === 0) {
        await new Promise(resolve => setTimeout(resolve, FETCH_RETRY_DELAY_MS));
        if (sites.length === 0) {
          return false;
        }
      }
    }
    
    isDetectingRef.current = true;
    
    try {
      const segments = pathname.split('/').filter(Boolean);
      
      if (segments.length >= 2) {
        const siteSlugFromUrl = segments[1];
        console.log(`🔍 Looking for site with slug: "${siteSlugFromUrl}"`);
        
        let foundSite = sites.find((s: Site) => 
          getSiteSlug(s).toLowerCase() === siteSlugFromUrl.toLowerCase()
        );
        
        if (!foundSite) {
          foundSite = sites.find((s: Site) => 
            s.site_name?.toLowerCase().replace(/\s+/g, '-') === siteSlugFromUrl.toLowerCase()
          );
        }
        
        if (foundSite) {
          console.log(`✅ Found site: ${foundSite.site_name} (${foundSite.id}) with hero_type: ${foundSite.hero_type}`);
          if (foundSite.id !== currentSite?.id || foundSite.hero_type !== currentSite?.hero_type) {
            updateSiteState(foundSite);
          }
          return true;
        } else {
          console.warn(`⚠️ Site not found for slug: "${siteSlugFromUrl}"`);
          return false;
        }
      }
      
      const defaultSite = sites.find((s: Site) => s.is_default === 1) || sites[0];
      if (defaultSite && defaultSite.id !== currentSite?.id) {
        updateSiteState(defaultSite);
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ [forceSiteDetection] Error:', error);
      return false;
    } finally {
      setTimeout(() => {
        isDetectingRef.current = false;
      }, DETECTION_DEBOUNCE_MS);
    }
  }, [sites, currentSite, getSiteSlug, updateSiteState]);

  // ============================================================
  // SITE SWITCHING
  // ============================================================

  const switchSite = useCallback(async (siteName: string) => {
    if (isSwitching || isNavigatingRef.current) {
      console.log('⏳ Switch/navigation in progress');
      return;
    }
    
    const site = getSiteByName(siteName);
    if (!site) {
      console.warn(`❌ Site not found: ${siteName}`);
      return;
    }

    if (site.id === currentSite?.id && site.hero_type === currentSite?.hero_type) {
      console.log(`ℹ️ Already on: ${siteName}`);
      return;
    }

    setIsSwitching(true);
    isNavigatingRef.current = true;
    lastNavigationTimeRef.current = Date.now();

    try {
      updateSiteState(site);
      
      const newSlug = getSiteSlug(site);
      const currentPath = window.location.pathname;
      const segments = currentPath.split('/').filter(Boolean);
      const locale = segments.length > 0 ? segments[0] : 'en';
      
      let pathWithoutSite = '/';
      if (segments.length >= 2) {
        const pathSegments = segments.slice(2);
        pathWithoutSite = pathSegments.length > 0 ? '/' + pathSegments.join('/') : '/';
      }
      
      const newPath = `/${locale}/${newSlug}${pathWithoutSite === '/' ? '' : pathWithoutSite}`;
      console.log(`📍 [switchSite] Navigating to: ${newPath}`);
      
      router.replace(newPath);
      
      if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
      navigationTimeoutRef.current = setTimeout(() => {
        isNavigatingRef.current = false;
        setIsSwitching(false);
      }, NAVIGATION_DEBOUNCE_MS);
      
    } catch (error) {
      console.error('❌ Error switching site:', error);
      isNavigatingRef.current = false;
      setIsSwitching(false);
    }
  }, [getSiteByName, currentSite, getSiteSlug, router, isSwitching, updateSiteState]);

  const setCurrentSite = useCallback(async (siteName: string) => {
    if (isNavigatingRef.current) return;
    
    const site = getSiteByName(siteName);
    if (site) {
      updateSiteState(site);
      isNavigatingRef.current = true;
      router.replace('/');
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, NAVIGATION_DEBOUNCE_MS);
    } else {
      console.warn(`❌ Site with name ${siteName} not found`);
    }
  }, [getSiteByName, updateSiteState, router]);

  const setCurrentSiteById = useCallback(async (siteId: number) => {
    if (isNavigatingRef.current) return;
    
    const site = getSiteById(siteId);
    if (site) {
      updateSiteState(site);
      isNavigatingRef.current = true;
      router.replace('/');
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, NAVIGATION_DEBOUNCE_MS);
    } else {
      console.warn(`❌ Site with ID ${siteId} not found`);
    }
  }, [getSiteById, updateSiteState, router]);

  // ============================================================
  // REFRESH SITES
  // ============================================================

  const refreshSites = useCallback(async () => {
    console.log('🔄 [refreshSites] Refreshing sites...');
    setIsLoading(true);
    setIsError(false);
    
    try {
      const fetchedSites = await fetchSites();
      setSites(fetchedSites);
      
      if (fetchedSites.length > 0 && !isNavigatingRef.current) {
        let selectedSite: Site | null = null;
        
        if (typeof window !== 'undefined') {
          const currentPath = window.location.pathname;
          const segments = currentPath.split('/').filter(Boolean);
          if (segments.length >= 2) {
            const siteSlugFromUrl = segments[1];
            const foundSite = fetchedSites.find((s: Site) => 
              getSiteSlug(s).toLowerCase() === siteSlugFromUrl.toLowerCase()
            );
            if (foundSite) selectedSite = foundSite;
          }
        }
        
        if (!selectedSite) {
          const savedSiteName = localStorage.getItem(STORAGE_KEYS.SITE_NAME);
          if (savedSiteName) {
            const foundSite = fetchedSites.find((s: Site) => s.site_name === savedSiteName);
            if (foundSite) selectedSite = foundSite;
          }
        }
        
        if (!selectedSite) {
          selectedSite = fetchedSites.find((s: Site) => s.is_default === 1) || fetchedSites[0];
        }
        
        if (selectedSite) {
          updateSiteState(selectedSite);
        }
      }
      
      setIsError(false);
    } catch (error) {
      console.error('❌ Error refreshing sites:', error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [fetchSites, getSiteSlug, updateSiteState]);

  // ============================================================
  // GET HERO TYPE
  // ============================================================

  const getHeroType = useCallback((): string => {
    // First check current site
    if (currentSite?.hero_type) {
      const type = currentSite.hero_type.toLowerCase().trim();
      if (VALID_HERO_TYPES.includes(type as any)) {
        return type;
      }
    }
    
    // Check localStorage as fallback
    if (typeof window !== 'undefined') {
      const savedHeroType = localStorage.getItem(STORAGE_KEYS.HERO_TYPE);
      if (savedHeroType) {
        const type = savedHeroType.toLowerCase().trim();
        if (VALID_HERO_TYPES.includes(type as any)) {
          return type;
        }
      }
    }
    
    // Default to 'one' if no hero type found
    return 'one';
  }, [currentSite]);

  // ============================================================
  // EFFECTS
  // ============================================================

  // Watch for pathname changes
  useEffect(() => {
    if (!isInitialized || sites.length === 0 || !pathname) return;
    
    const now = Date.now();
    if (now - lastNavigationTimeRef.current < NAVIGATION_DEBOUNCE_MS) {
      return;
    }
    
    if (isNavigatingRef.current || isDetectingRef.current) {
      return;
    }
    
    console.log(`📍 [WebsiteContext] Pathname changed: ${pathname}`);
    
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length >= 2) {
      const siteSlugFromUrl = segments[1];
      const currentSlug = currentSite ? getSiteSlug(currentSite) : 'default';
      
      if (siteSlugFromUrl !== currentSlug && lastDetectedUrlRef.current !== pathname) {
        lastDetectedUrlRef.current = pathname;
        forceSiteDetection(pathname);
      }
    }
  }, [pathname, isInitialized, sites, currentSite, getSiteSlug, forceSiteDetection]);

  // Cross-tab synchronization
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.SITE_CHANGE_TRIGGER && e.newValue && !isNavigatingRef.current) {
        try {
          const lastChange = sessionStorage.getItem(STORAGE_KEYS.LAST_SITE_CHANGE);
          if (lastChange) {
            const data = JSON.parse(lastChange);
            if (data.siteId && data.siteId !== currentSite?.id) {
              console.log(`🔄 Site changed in another tab: ${data.siteName}`);
              const site = getSiteById(data.siteId);
              if (site) {
                if (data.heroType) {
                  site.hero_type = data.heroType;
                }
                updateSiteState(site);
              }
            }
          }
        } catch (error) {
          console.error('Error processing storage event:', error);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [currentSite, getSiteById, updateSiteState]);

  // Remote API site change subscription
  useEffect(() => {
    const unsubscribe = remoteApi.onSiteChange((newSiteId: string) => {
      console.log(`📢 Site changed to ${newSiteId}`);
      const site = getSiteByName(newSiteId);
      if (site && site.id !== currentSite?.id && !isNavigatingRef.current) {
        updateSiteState(site);
      }
    });

    return unsubscribe;
  }, [getSiteByName, currentSite, updateSiteState]);

  // Initialize
  useEffect(() => {
    if (isInitializingRef.current) return;
    isInitializingRef.current = true;

    const initialize = async () => {
      console.log('🚀 Initializing WebsiteContext...');
      setIsLoading(true);
      
      try {
        const fetchedSites = await fetchSites();
        setSites(fetchedSites);

        if (!fetchedSites || fetchedSites.length === 0) {
          console.warn('⚠️ No sites found, using default');
          const defaultSite = {
            id: 1,
            site_name: DEFAULT_SITE_NAME,
            site_slug: 'default',
            is_active: 1,
            is_default: 1,
            site_color: '#0f3860',
            hero_type: 'one'
          };
          setSites([defaultSite]);
          updateSiteState(defaultSite);
          setIsError(false);
          setIsLoading(false);
          setIsInitialized(true);
          return;
        }

        if (typeof window !== 'undefined') {
          const currentPath = window.location.pathname;
          console.log(`📍 Current URL: ${currentPath}`);
          
          const detected = await forceSiteDetection(currentPath);
          
          if (!detected) {
            console.log('⚠️ No site detected, using fallback');
            const savedSiteName = localStorage.getItem(STORAGE_KEYS.SITE_NAME);
            let selectedSite: Site | null = null;
            
            if (savedSiteName) {
              selectedSite = fetchedSites.find((s: Site) => s.site_name === savedSiteName) || null;
            }
            
            if (!selectedSite) {
              selectedSite = fetchedSites.find((s: Site) => s.is_default === 1) || fetchedSites[0];
            }
            
            if (selectedSite) {
              console.log(`✅ Using fallback site: ${selectedSite.site_name}`);
              updateSiteState(selectedSite);
            }
          }
        }
        
        setIsError(false);
      } catch (error) {
        console.error('❌ Error initializing:', error);
        setIsError(true);
      } finally {
        setIsLoading(false);
        setIsInitialized(true);
        console.log('✅ WebsiteContext initialized');
      }
    };

    initialize();
  }, [fetchSites, updateSiteState, forceSiteDetection]);

  // ============================================================
  // MEMOIZED VALUES
  // ============================================================

  const activeSites = useMemo(() => {
    return sites.filter((s: Site) => s.is_active === 1 || s.is_active === true);
  }, [sites]);

  const defaultSite = useMemo(() => {
    const foundSite = sites.find((s: Site) => s.is_default === 1) || (sites.length > 0 ? sites[0] : null);
    if (foundSite) {
      return {
        ...foundSite,
        site_slug: getSiteSlug(foundSite),
        site_color: cleanColor(foundSite.site_color || '#0f3860'),
        hero_type: foundSite.hero_type || 'one'
      };
    }
    return null;
  }, [sites, getSiteSlug, cleanColor]);

  const hasMultipleSites = useMemo(() => activeSites.length > 1, [activeSites]);
  const currentSiteId = currentSite?.site_name || '';
  const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';

  // ============================================================
  // CONTEXT VALUE
  // ============================================================

  const value = useMemo(() => ({
    currentSite,
    currentSiteId,
    currentSiteSlug,
    sites,
    isLoading,
    isError,
    setCurrentSite,
    setCurrentSiteById,
    refreshSites,
    getSiteById,
    getSiteByName,
    getSiteSlug,
    getCurrentSiteSlugForUrl,
    activeSites,
    switchSite,
    isSwitching,
    defaultSite,
    hasMultipleSites,
    triggerLogoRefresh: () => {},
    siteChangeCounter,
    subscribeToSiteChanges,
    getHeroType,
  }), [
    currentSite,
    currentSiteId,
    currentSiteSlug,
    sites,
    isLoading,
    isError,
    setCurrentSite,
    setCurrentSiteById,
    refreshSites,
    getSiteById,
    getSiteByName,
    getSiteSlug,
    getCurrentSiteSlugForUrl,
    activeSites,
    switchSite,
    isSwitching,
    defaultSite,
    hasMultipleSites,
    siteChangeCounter,
    subscribeToSiteChanges,
    getHeroType,
  ]);

  // ============================================================
  // RENDER
  // ============================================================

  if (!isInitialized && isLoading) {
    return null;
  }

  return (
    <WebsiteContext.Provider value={value}>
      {children}
    </WebsiteContext.Provider>
  );
}

export default WebsiteProvider;

// ============================================================
// HOOKS
// ============================================================

export function useCurrentSite(): Site | null {
  const { currentSite } = useWebsite();
  return currentSite;
}

export function useCurrentSiteId(): string {
  const { currentSiteId } = useWebsite();
  return currentSiteId;
}

export function useCurrentSiteSlug(): string {
  const { currentSiteSlug } = useWebsite();
  return currentSiteSlug;
}

export function useIsSiteSwitching(): boolean {
  const { isSwitching } = useWebsite();
  return isSwitching;
}

export function useHasMultipleSites(): boolean {
  const { hasMultipleSites } = useWebsite();
  return hasMultipleSites;
}

export function useActiveSites(): Site[] {
  const { activeSites } = useWebsite();
  return activeSites;
}

export function useDefaultSite(): Site | null {
  const { defaultSite } = useWebsite();
  return defaultSite;
}

export function useSiteById(id: number): Site | undefined {
  const { getSiteById } = useWebsite();
  return getSiteById(id);
}

export function useSiteByName(name: string): Site | undefined {
  const { getSiteByName } = useWebsite();
  return getSiteByName(name);
}

export function useHeroTypeFromContext(): string {
  const { getHeroType } = useWebsite();
  return getHeroType();
}