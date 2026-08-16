// context/LanguageContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { setApiLocale, remoteApi } from '@/api/remoteApi';
import { setGlobalLocale as setInfoGlobalLocale, setTranslationFn as setInfoTranslationFn } from '@/lib/infoData';
import { useWebsite } from '@/context/WebsiteContext';
import { normalizeUrl } from '@/lib/urlUtils';

export type Locale = string;

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  getLocalizedPath: (path: string) => string;
  getLocalizedHref: (path: string) => string;
  availableLanguages: string[];
  isLoading: boolean;
  switchLanguageWithSlugs: (newLocale: string, categorySlug: string, tagSlug: string, postSlug: string) => Promise<void>;
  getPostSlugsForLocale: (localeCode: string, postId: string | number) => Promise<{ categorySlug: string; tagSlug: string; postSlug: string } | null>;
  switchLanguage: (newLocale: string) => Promise<void>;
  isSwitching: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Module-level cache for translations
let translationsCache: Record<string, Record<string, string>> = {};

// Flatten nested translations into dot notation
const flattenTranslations = (obj: Record<string, any>, prefix: string = ''): Record<string, string> => {
  const result: Record<string, string> = {};
  
  for (const key in obj) {
    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;
    
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenTranslations(value, newKey));
    } else {
      result[newKey] = String(value);
    }
  }
  
  return result;
};

// Helper function to replace placeholders in translation strings
const replacePlaceholders = (str: string, params?: Record<string, string | number>): string => {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (match, key) => {
    return params[key] !== undefined ? String(params[key]) : match;
  });
};

// Helper to generate slug from text
const generateSlug = (text: string): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Helper to normalize text for comparison
const normalizeText = (text: string): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
};

// Helper to check if two texts are similar
const areTextsSimilar = (text1: string, text2: string, threshold: number = 0.6): boolean => {
  const normalized1 = normalizeText(text1);
  const normalized2 = normalizeText(text2);
  
  if (normalized1 === normalized2) return true;
  
  if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) {
    return true;
  }
  
  const words1 = normalized1.split(' ');
  const words2 = normalized2.split(' ');
  const commonWords = words1.filter(word => words2.includes(word) && word.length > 2);
  const maxWords = Math.max(words1.length, words2.length);
  
  return commonWords.length / maxWords >= threshold;
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentSite, getSiteSlug, triggerLogoRefresh } = useWebsite();
  
  const [locale, setLocaleState] = useState<Locale>('en');
  const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({});
  const [isClient, setIsClient] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSwitching, setIsSwitching] = useState(false);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [supportedLocales, setSupportedLocales] = useState<string[]>([]);
  
  // Get site slug dynamically from current site
  const siteSlug = useMemo(() => {
    if (!currentSite) return 'default';
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);
  
  // Refs for tracking state
  const prevLocaleRef = useRef<Locale>('en');
  const localeChangeListeners = useRef<((newLocale: string) => void)[]>([]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Fetch available languages from API
  const fetchAvailableLanguages = useCallback(async (): Promise<string[]> => {
    try {
      const languages = await remoteApi.getLanguages();
      if (languages && Array.isArray(languages)) {
        const activeCodes = languages
          .filter((lang: any) => lang.is_active === 1)
          .map((lang: any) => lang.code)
          .filter(Boolean);
        
        if (activeCodes.length > 0) {
          return activeCodes;
        }
      }
      return ['en', 'fr'];
    } catch (error) {
      console.error('Failed to fetch languages:', error);
      return ['en', 'fr'];
    }
  }, []);

  // Dynamically load translations for a locale
  const loadTranslations = useCallback(async (localeCode: string): Promise<Record<string, string> | null> => {
    try {
      const translationsModule = await import(`@/translations/${localeCode}.json`);
      const flattened = flattenTranslations(translationsModule.default || translationsModule);
      translationsCache[localeCode] = flattened;
      return flattened;
    } catch (error) {
      if (localeCode !== 'en') {
        return loadTranslations('en');
      }
      return null;
    }
  }, []);

  // Load all available translations
  const loadAllTranslations = useCallback(async (locales: string[]) => {
    setIsLoading(true);
    
    try {
      const loadedTranslations: Record<string, Record<string, string>> = {};
      
      for (const loc of locales) {
        const translationsData = await loadTranslations(loc);
        if (translationsData) {
          loadedTranslations[loc] = translationsData;
          translationsCache[loc] = translationsData;
        }
      }
      
      setTranslations(loadedTranslations);
      const available = Object.keys(loadedTranslations);
      setAvailableLanguages(available);
    } catch (error) {
      console.error('Error loading translations:', error);
    } finally {
      setIsLoading(false);
    }
  }, [loadTranslations]);

  // Initialize languages and translations
  useEffect(() => {
    const initializeLanguages = async () => {
      const locales = await fetchAvailableLanguages();
      setSupportedLocales(locales);
      await loadAllTranslations(locales);
    };
    
    initializeLanguages();
  }, [fetchAvailableLanguages, loadAllTranslations]);

  // Get locale from URL params
  useEffect(() => {
    if (!isClient || !pathname || supportedLocales.length === 0) return;

    const pathSegments = pathname.split('/').filter(Boolean);
    const firstSegment = pathSegments[0];
    
    const reservedPaths = ['api', 'admin', 'auth', 'dashboard', 'login', 'register'];
    
    if (firstSegment && !reservedPaths.includes(firstSegment) && supportedLocales.includes(firstSegment)) {
      const detectedLocale = firstSegment;
      setLocaleState(detectedLocale);
      prevLocaleRef.current = detectedLocale;
      setApiLocale(detectedLocale);
      globalLocale = detectedLocale;
      setInfoGlobalLocale(detectedLocale);
      setIsInitialized(true);
    } else {
      const saved = localStorage.getItem('preferredLocale');
      let defaultLocale = 'en';
      
      if (saved && supportedLocales.includes(saved)) {
        defaultLocale = saved;
      } else if (typeof window !== 'undefined') {
        const browserLang = navigator.language.split('-')[0];
        if (supportedLocales.includes(browserLang)) {
          defaultLocale = browserLang;
        }
      }
      
      setLocaleState(defaultLocale);
      prevLocaleRef.current = defaultLocale;
      setApiLocale(defaultLocale);
      globalLocale = defaultLocale;
      setInfoGlobalLocale(defaultLocale);
      
      if (!reservedPaths.includes(pathSegments[0] || '')) {
        // Get current site slug
        const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';
        const newPath = `/${defaultLocale}/${currentSiteSlug}${pathname}`;
        router.replace(newPath);
      }
      setIsInitialized(true);
    }
  }, [pathname, router, isClient, supportedLocales, currentSite, getSiteSlug]);

  // 🔥 FIXED: switchLanguage - Preserves site slug and prevents double locale
  const switchLanguage = useCallback(async (newLocale: Locale) => {
    if (newLocale === locale) return;
    
    if (!supportedLocales.includes(newLocale)) {
      console.warn(`Locale ${newLocale} not supported`);
      return;
    }

    setIsSwitching(true);

    try {
      if (!translations[newLocale]) {
        const loaded = await loadTranslations(newLocale);
        if (loaded) {
          setTranslations((prev) => ({
            ...prev,
            [newLocale]: loaded,
          }));
          if (!availableLanguages.includes(newLocale)) {
            setAvailableLanguages((prev) => [...prev, newLocale]);
          }
        }
      }
      
      setLocaleState(newLocale);
      prevLocaleRef.current = newLocale;
      localStorage.setItem('preferredLocale', newLocale);
      setApiLocale(newLocale);
      globalLocale = newLocale;
      setInfoGlobalLocale(newLocale);
      
      localeChangeListeners.current.forEach(listener => listener(newLocale));
      
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('languageChange', { detail: { locale: newLocale } }));
      }
      
      // Get current site slug
      const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';
      
      // Use normalizeUrl to build the correct path
      const currentPath = pathname || '/';
      const normalizedPath = normalizeUrl(currentPath, newLocale, currentSiteSlug);
      
      console.log(`🌐 Switching language: ${locale} -> ${newLocale}`);
      console.log(`📍 New path: ${normalizedPath}`);
      
      router.push(normalizedPath, { scroll: false });
      
    } catch (error) {
      console.error('Error switching language:', error);
    } finally {
      setIsSwitching(false);
    }
  }, [locale, pathname, router, translations, loadTranslations, availableLanguages, supportedLocales, currentSite, getSiteSlug]);

  // 🔥 FIXED: setLocale - Preserves site slug and prevents double locale
  const setLocale = useCallback(async (newLocale: Locale) => {
    if (newLocale === locale) return;
    
    if (!supportedLocales.includes(newLocale)) {
      return;
    }
    
    if (!translations[newLocale]) {
      const loaded = await loadTranslations(newLocale);
      if (loaded) {
        setTranslations((prev) => ({
          ...prev,
          [newLocale]: loaded,
        }));
        if (!availableLanguages.includes(newLocale)) {
          setAvailableLanguages((prev) => [...prev, newLocale]);
        }
      }
    }
    
    setLocaleState(newLocale);
    localStorage.setItem('preferredLocale', newLocale);
    setApiLocale(newLocale);
    setInfoGlobalLocale(newLocale);
    
    // Get current site slug
    const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';
    
    // Use normalizeUrl to build the correct path
    const currentPath = pathname || '/';
    const normalizedPath = normalizeUrl(currentPath, newLocale, currentSiteSlug);
    
    console.log(`🌐 Setting locale: ${locale} -> ${newLocale}`);
    console.log(`📍 New path: ${normalizedPath}`);
    
    router.push(normalizedPath);
  }, [locale, pathname, router, translations, loadTranslations, availableLanguages, supportedLocales, currentSite, getSiteSlug]);

  // Get post slugs for a specific locale and post ID
  const getPostSlugsForLocale = useCallback(async (localeCode: string, postId: string | number): Promise<{ categorySlug: string; tagSlug: string; postSlug: string } | null> => {
    try {
      const postsData = await remoteApi.getAllPosts(localeCode);
      
      for (const categoryData of postsData) {
        const post = categoryData.posts?.find((p: any) => p.id === postId || String(p.id) === String(postId));
        if (post) {
          return {
            categorySlug: categoryData.category?.slug || generateSlug(categoryData.category?.name || 'uncategorized'),
            tagSlug: post.tags?.[0]?.slug || generateSlug(post.tags?.[0]?.name || 'general'),
            postSlug: post.slug || generateSlug(post.title || 'post')
          };
        }
      }
      
      return null;
    } catch (error) {
      console.error(`Failed to get post slugs for ${localeCode}:`, error);
      return null;
    }
  }, []);

  // 🔥 FIXED: switchLanguageWithSlugs - Properly handles full_link and prevents double locale
  const switchLanguageWithSlugs = useCallback(async (
    newLocale: string, 
    categorySlug: string, 
    tagSlug: string, 
    postSlug: string
  ) => {
    if (newLocale === locale) {
      return;
    }

    if (!supportedLocales.includes(newLocale)) {
      console.warn(`Locale ${newLocale} not supported`);
      return;
    }

    setIsSwitching(true);

    try {
      // Get current site slug
      const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';
      
      console.log(`🔄 Switching language: ${locale} -> ${newLocale}`);
      console.log(`📍 Site: ${currentSiteSlug}, Category: ${categorySlug}, Tag: ${tagSlug}, Post: ${postSlug}`);
      
      const [currentPostsData, newPostsData] = await Promise.all([
        remoteApi.getAllPosts(locale, currentSiteSlug),
        remoteApi.getAllPosts(newLocale, currentSiteSlug)
      ]);

      let currentPost = null;
      let currentCategory = null;
      let originalPostId = null;

      // Find current post
      for (const categoryData of currentPostsData) {
        const match = categoryData.posts?.find((p: any) => p.slug === postSlug);
        if (match) {
          currentPost = match;
          currentCategory = categoryData.category;
          originalPostId = match.id;
          break;
        }
      }

      if (!currentPost) {
        const normalizedSearch = normalizeText(postSlug.replace(/-/g, ' '));
        for (const categoryData of currentPostsData) {
          const match = categoryData.posts?.find((p: any) => {
            const normalizedTitle = normalizeText(p.title || '');
            return areTextsSimilar(normalizedTitle, normalizedSearch);
          });
          if (match) {
            currentPost = match;
            currentCategory = categoryData.category;
            originalPostId = match.id;
            break;
          }
        }
      }

      if (!currentPost) {
        console.warn(`Current post not found for slug: ${postSlug}, switching locale with original slugs`);
        await switchLanguage(newLocale);
        return;
      }

      originalPostId = currentPost.id;

      let newPost = null;
      let newCategory = null;

      // Find new post in the new locale
      for (const categoryData of newPostsData) {
        const match = categoryData.posts?.find((p: any) => {
          if (!p) return false;
          if (p.full_link) {
            // Check if full_link contains the post slug
            return p.full_link.includes(`/${postSlug}/`) || p.full_link.endsWith(`/${postSlug}`);
          }
          return false;
        });
        if (match) {
          newPost = match;
          newCategory = categoryData.category;
          break;
        }
      }

      if (!newPost) {
        // Try by ID
        for (const categoryData of newPostsData) {
          const match = categoryData.posts?.find((p: any) => p.id === originalPostId);
          if (match) {
            newPost = match;
            newCategory = categoryData.category;
            break;
          }
        }
      }

      if (!newPost) {
        // Try by title similarity
        const currentTitle = normalizeText(currentPost.title || '');
        for (const categoryData of newPostsData) {
          const match = categoryData.posts?.find((p: any) => {
            const newTitle = normalizeText(p.title || '');
            return areTextsSimilar(currentTitle, newTitle);
          });
          if (match) {
            newPost = match;
            newCategory = categoryData.category;
            break;
          }
        }
      }

      if (!newPost) {
        // Try by slug
        for (const categoryData of newPostsData) {
          const match = categoryData.posts?.find((p: any) => p.slug === postSlug);
          if (match) {
            newPost = match;
            newCategory = categoryData.category;
            break;
          }
        }
      }

      if (!newPost) {
        console.warn(`Post not found in ${newLocale} for ID: ${originalPostId}`);
        
        if (!translations[newLocale]) {
          const loaded = await loadTranslations(newLocale);
          if (loaded) {
            setTranslations((prev) => ({
              ...prev,
              [newLocale]: loaded,
            }));
          }
        }
        
        await switchLanguage(newLocale);
        return;
      }

      // 🔥 CRITICAL FIX: Build the correct path without double locale
      let newPath;
      if (newPost.full_link) {
        // Clean up the full_link
        let link = newPost.full_link;
        if (!link.startsWith('/')) {
          link = '/' + link;
        }
        
        // Remove trailing slash
        link = link.replace(/\/+$/, '');
        
        // Split into parts
        const parts = link.split('/').filter(Boolean);
        console.log(`🔗 Full link parts:`, parts);
        
        // Check if the first part is a locale
        const localePattern = /^[a-z]{2}$/;
        const hasLocale = parts.length > 0 && localePattern.test(parts[0]);
        
        // Check if the second part is a site slug (if locale exists)
        const hasSiteSlug = hasLocale && parts.length > 1 && 
          !['listings', 'api', 'admin', 'auth'].includes(parts[1]);
        
        // Build the correct path
        if (hasLocale && hasSiteSlug) {
          // Replace locale with new locale, keep site slug
          const siteSlugPart = parts[1];
          const rest = parts.slice(2);
          newPath = '/' + [newLocale, siteSlugPart, ...rest].join('/');
        } else if (hasLocale && !hasSiteSlug) {
          // Has locale but no site slug - add site slug
          const localePart = parts[0];
          const rest = parts.slice(1);
          newPath = '/' + [newLocale, currentSiteSlug, ...rest].join('/');
        } else if (!hasLocale && parts.length > 0) {
          // No locale - add locale and site slug
          newPath = '/' + [newLocale, currentSiteSlug, ...parts].join('/');
        } else {
          // Fallback: construct from scratch
          newPath = `/${newLocale}/${currentSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}`;
        }
        
        // Ensure no double slashes
        newPath = newPath.replace(/\/+/g, '/');
        
        console.log(`✅ Using full_link: ${link} -> ${newPath}`);
      } else {
        // Construct path from parts
        const newCategorySlug = newCategory?.slug || generateSlug(newCategory?.name || categorySlug);
        const newTagSlug = newPost.tags?.[0]?.slug || 
                          (newPost.tags?.[0]?.name ? generateSlug(newPost.tags[0].name) : tagSlug);
        const newPostSlug = newPost.slug || generateSlug(newPost.title || postSlug);
        newPath = `/${newLocale}/${currentSiteSlug}/${newCategorySlug}/${newTagSlug}/${newPostSlug}`;
        console.log(`🔗 Constructed path: ${newPath}`);
      }

      // Load translations for the new locale
      if (!translations[newLocale]) {
        const loaded = await loadTranslations(newLocale);
        if (loaded) {
          setTranslations((prev) => ({
            ...prev,
            [newLocale]: loaded,
          }));
        }
      }

      // Update state
      setLocaleState(newLocale);
      prevLocaleRef.current = newLocale;
      localStorage.setItem('preferredLocale', newLocale);
      setApiLocale(newLocale);
      globalLocale = newLocale;
      setInfoGlobalLocale(newLocale);

      // Navigate
      console.log(`🔄 Final path: ${newPath}`);
      router.push(newPath, { scroll: false });
      
      // Notify listeners
      localeChangeListeners.current.forEach(listener => listener(newLocale));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('languageChange', { detail: { locale: newLocale } }));
      }
      
      console.log(`✅ Switched language: ${locale} -> ${newLocale}`);

    } catch (error) {
      console.error('Error switching language with slugs:', error);
      await switchLanguage(newLocale);
    } finally {
      setIsSwitching(false);
    }
  }, [locale, supportedLocales, translations, loadTranslations, router, switchLanguage, currentSite, getSiteSlug]);

  // 🔥 FIXED: getLocalizedPath - Properly handles paths with and without site slug
  const getLocalizedPath = useCallback((path: string) => {
    if (!path) return `/${locale}`;
    
    const [pathWithoutQuery, queryString] = path.split('?');
    
    // Use normalizeUrl to ensure correct locale and site slug
    const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';
    let normalizedPath = normalizeUrl(pathWithoutQuery, locale, currentSiteSlug);
    
    // Add query string back if present
    if (queryString) {
      normalizedPath += `?${queryString}`;
    }
    
    return normalizedPath;
  }, [locale, currentSite, getSiteSlug]);

  // 🔥 FIXED: getLocalizedHref - Prevents double locale
  const getLocalizedHref = useCallback((path: string) => {
    // Get the current site slug dynamically
    const currentSiteSlug = currentSite ? getSiteSlug(currentSite) : 'default';
    
    // Use normalizeUrl to ensure correct locale and site slug
    return normalizeUrl(path, locale, currentSiteSlug);
  }, [locale, currentSite, getSiteSlug]);

  // Translation function with placeholder support
  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    let translation = translations[locale]?.[key];
    if (!translation) {
      translation = translations.en?.[key];
    }
    if (!translation) {
      return key;
    }
    if (params) {
      return replacePlaceholders(translation, params);
    }
    return translation;
  }, [locale, translations]);

  // Set the translation function for infoData
  useEffect(() => {
    setInfoTranslationFn(t);
  }, [t]);

  const value = useMemo(() => ({
    locale,
    setLocale,
    t,
    getLocalizedPath,
    getLocalizedHref,
    availableLanguages,
    isLoading,
    switchLanguageWithSlugs,
    getPostSlugsForLocale,
    switchLanguage,
    isSwitching,
  }), [locale, setLocale, t, getLocalizedPath, getLocalizedHref, availableLanguages, isLoading, switchLanguageWithSlugs, getPostSlugsForLocale, switchLanguage, isSwitching]);

  if (!isInitialized || isLoading) {
    return null;
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export default LanguageProvider;

let globalLocale: Locale = 'en';

export const getGlobalLocale = (): Locale => globalLocale;

export const setGlobalLocale = (locale: Locale): void => {
  globalLocale = locale;
  setApiLocale(locale);
  setInfoGlobalLocale(locale);
};

export const hasTranslation = (key: string, locale?: Locale): boolean => {
  const targetLocale = locale || globalLocale;
  return !!translationsCache?.[targetLocale]?.[key] || !!translationsCache?.en?.[key];
};

export const getSupportedLocales = (): Locale[] => {
  return Object.keys(translationsCache || {});
};

export const isLocaleSupported = (locale: string): boolean => {
  return !!translationsCache?.[locale];
};

export const getTranslation = (key: string, locale?: Locale, params?: Record<string, string | number>): string => {
  const targetLocale = locale || globalLocale;
  let translation = translationsCache?.[targetLocale]?.[key];
  if (!translation) {
    translation = translationsCache?.en?.[key];
  }
  if (!translation) {
    return key;
  }
  if (params) {
    return replacePlaceholders(translation, params);
  }
  return translation;
};

export { LanguageContext };