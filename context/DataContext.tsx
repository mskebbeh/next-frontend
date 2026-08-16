// context/DataContext.tsx
'use client';

import React, { createContext, useContext, ReactNode, useMemo, useEffect, useRef, useState, useCallback } from 'react';
import { useSiteData, SiteData } from '@/hooks/useSiteData';
import { useLanguage } from '@/context/LanguageContext';

interface DataContextValue extends SiteData {
  getPostBySlug: (slug: string) => any | null;
  getPostByFullLink: (fullLink: string) => any | null;
  getCategoryBySlug: (slug: string) => any | null;
  getTagByName: (name: string) => any | null;
  getTagBySlug: (slug: string) => any | null;
  getSiteName: () => string;
  getFavicon: () => string;
  getLogo: () => string;
  getSiteDescription: () => string;
  getSiteSubtitle: () => string;
  getSiteKeywords: () => string[];
  getTwitterHandle: () => string;
  refreshData: () => Promise<void>;
  isRefreshing: boolean;
}

const DataContext = createContext<DataContextValue | null>(null);

interface DataProviderProps {
  children: ReactNode;
  options?: {
    maxRecent?: number;
    maxPopular?: number;
    maxFeatured?: number;
  };
}

export function DataProvider({ children, options }: DataProviderProps) {
  const { locale, isSwitching } = useLanguage();
  const prevLocaleRef = useRef(locale);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const siteData = useSiteData({
    autoFetch: true,
    maxRecent: options?.maxRecent || 20,
    maxPopular: options?.maxPopular || 10,
    maxFeatured: options?.maxFeatured || 10,
    locale: locale,
  });

  // Helper functions
  const getPostBySlug = useCallback((slug: string) => {
    if (!siteData.allPosts.length) return null;
    return siteData.allPosts.find(post => post.slug === slug) || null;
  }, [siteData.allPosts]);

  const getPostByFullLink = useCallback((fullLink: string) => {
    if (!siteData.allPosts.length) return null;
    return siteData.allPosts.find(post => post.full_link === fullLink) || null;
  }, [siteData.allPosts]);

  const getCategoryBySlug = useCallback((slug: string) => {
    if (!siteData.categories.length) return null;
    return siteData.categories.find(cat => cat.category.slug === slug) || null;
  }, [siteData.categories]);

  const getTagByName = useCallback((name: string) => {
    if (!siteData.allPosts.length) return null;
    const allTags = new Map();
    siteData.allPosts.forEach(post => {
      if (post.tags) {
        post.tags.forEach((tag: any) => {
          if (!allTags.has(tag.id)) {
            allTags.set(tag.id, tag);
          }
        });
      }
    });
    return allTags.get(name) || null;
  }, [siteData.allPosts]);

  const getTagBySlug = useCallback((slug: string) => {
    if (!siteData.allPosts.length) return null;
    const allTags = new Map();
    siteData.allPosts.forEach(post => {
      if (post.tags) {
        post.tags.forEach((tag: any) => {
          if (!allTags.has(tag.slug) && tag.slug === slug) {
            allTags.set(tag.slug, tag);
          }
        });
      }
    });
    return allTags.get(slug) || null;
  }, [siteData.allPosts]);

  // Site metadata helpers
  const getSiteName = useCallback(() => {
    return siteData.aboutData?.name || siteData.aboutData?.site_name || 'Default Site';
  }, [siteData.aboutData]);

  const getFavicon = useCallback(() => {
    return siteData.aboutData?.favicon || '/favicon.ico';
  }, [siteData.aboutData]);

  const getLogo = useCallback(() => {
    return siteData.aboutData?.logo || '';
  }, [siteData.aboutData]);

  const getSiteDescription = useCallback(() => {
    return siteData.aboutData?.meta_description || siteData.aboutData?.description || '';
  }, [siteData.aboutData]);

  const getSiteSubtitle = useCallback(() => {
    return siteData.aboutData?.subtitle || '';
  }, [siteData.aboutData]);

  const getSiteKeywords = useCallback(() => {
    const keywords = siteData.aboutData?.meta_keywords || '';
    return keywords.split(',').map((k: string) => k.trim()).filter(Boolean);
  }, [siteData.aboutData]);

  const getTwitterHandle = useCallback(() => {
    const twitter = siteData.aboutData?.twitter || '';
    return twitter.replace('https://twitter.com/', '').replace('https://www.twitter.com/', '').replace('@', '');
  }, [siteData.aboutData]);

  // Refresh data function
  const refreshData = useCallback(async () => {
    if (isRefreshing) return;
    
    setIsRefreshing(true);
    
    try {
      if (siteData.refetch) {
        await siteData.refetch();
      }
      console.log(`🔄 Data refreshed for locale: ${locale}`);
    } catch (error) {
      console.error('❌ Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [siteData, locale, isRefreshing]);

  // Listen for language changes and refresh data
  useEffect(() => {
    if (prevLocaleRef.current !== locale && !isSwitching) {
      console.log(`🔄 Language changed from ${prevLocaleRef.current} to ${locale}, refreshing data...`);
      
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      
      refreshTimeoutRef.current = setTimeout(() => {
        refreshData();
        prevLocaleRef.current = locale;
      }, 150);
    }
  }, [locale, isSwitching, refreshData]);

  // Listen for the languageChange event as a backup
  useEffect(() => {
    const handleLanguageChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      const newLocale = customEvent.detail?.locale;
      
      if (newLocale && newLocale !== prevLocaleRef.current) {
        console.log(`🔄 Language change event detected: ${newLocale}, refreshing data...`);
        
        if (refreshTimeoutRef.current) {
          clearTimeout(refreshTimeoutRef.current);
        }
        
        refreshTimeoutRef.current = setTimeout(() => {
          refreshData();
          prevLocaleRef.current = newLocale;
        }, 150);
      }
    };

    window.addEventListener('languageChange', handleLanguageChange);
    
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [refreshData]);

  // Also listen for storage events (for cross-tab support)
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'preferredLocale' && event.newValue) {
        const newLocale = event.newValue;
        if (newLocale !== prevLocaleRef.current) {
          console.log(`🔄 Storage change detected: ${newLocale}, refreshing data...`);
          
          if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current);
          }
          
          refreshTimeoutRef.current = setTimeout(() => {
            refreshData();
            prevLocaleRef.current = newLocale;
          }, 150);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [refreshData]);

  const value: DataContextValue = {
    ...siteData,
    getPostBySlug,
    getPostByFullLink,
    getCategoryBySlug,
    getTagByName,
    getTagBySlug,
    getSiteName,
    getFavicon,
    getLogo,
    getSiteDescription,
    getSiteSubtitle,
    getSiteKeywords,
    getTwitterHandle,
    refreshData,
    isRefreshing,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

export default DataProvider;