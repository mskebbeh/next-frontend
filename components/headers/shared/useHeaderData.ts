// components/headers/shared/useHeaderData.ts
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useData } from '@/context/DataContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { hasValidColor } from '@/lib/colorUtils';
import { remoteApi } from '@/api/remoteApi';
import { HeaderConfig, DEFAULT_HEADER_CONFIG } from '../types';

export function useHeaderData(config: HeaderConfig = DEFAULT_HEADER_CONFIG) {
  const pathname = usePathname();
  const router = useRouter();
  
  const { 
    locale, 
    t, 
    getLocalizedHref, 
    isSwitching: isLanguageSwitching,
    switchLanguage,
  } = useLanguage();
  
  const { 
    currentSite, 
    activeSites, 
    getSiteSlug,
    isSwitching: isSiteSwitching,
    switchSite,
    triggerLogoRefresh,
  } = useWebsite();
  
  const { 
    categories: contextCategories, 
    allPosts: contextAllPosts,
    isLoading: dataLoading,
  } = useData();
  
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    categoryColor,
    selectedCategory,
    headerFooterColor,
    setCategoryColor,
    setSelectedCategory,
    toggleTheme,
  } = useAppTheme();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [navigationType, setNavigationType] = useState<string>('Mega Menu');
  const [forceUpdate, setForceUpdate] = useState(0);
  const [availableLanguages, setAvailableLanguages] = useState<any[]>([]);
  const [isLoadingLanguages, setIsLoadingLanguages] = useState(true);
  const [isChangingSite, setIsChangingSite] = useState(false);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  const siteSlug = useMemo(() => {
    if (!currentSite) return 'default';
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  // Fetch languages
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const langData = await remoteApi.getLanguages();
        if (langData && langData.length > 0) {
          const activeLanguages = langData.filter((lang: any) => lang.is_active === 1);
          setAvailableLanguages(activeLanguages);
        } else {
          setAvailableLanguages([
            { code: 'en', name: 'English', flag: '🇬🇧', is_active: 1 },
            { code: 'fr', name: 'French', flag: '🇫🇷', is_active: 1 },
            { code: 'es', name: 'Spanish', flag: '🇪🇸', is_active: 1 },
          ]);
        }
      } catch (error) {
        console.error('Error fetching languages:', error);
        setAvailableLanguages([
          { code: 'en', name: 'English', flag: '🇬🇧', is_active: 1 },
        ]);
      } finally {
        setIsLoadingLanguages(false);
      }
    };
    fetchLanguages();
  }, []);

  // Site change listener
  useEffect(() => {
    const handleSiteChange = (event: CustomEvent) => {
      const newSiteSlug = event.detail?.siteSlug;
      if (newSiteSlug) {
        console.log(`📢 Header: Site changed to ${newSiteSlug}`);
        setForceUpdate(prev => prev + 1);
      }
    };
    window.addEventListener('siteChange', handleSiteChange as EventListener);
    return () => {
      window.removeEventListener('siteChange', handleSiteChange as EventListener);
    };
  }, []);

  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      console.log('📢 Header: Language changed');
      setForceUpdate(prev => prev + 1);
    };
    window.addEventListener('languageChange', handleLanguageChange);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
    };
  }, []);

  // Mounted state
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile menu on path change
  useEffect(() => {
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [pathname]);

  // Body scroll lock
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [isMobileMenuOpen]);

  // Process data
  const hasValidData = useMemo(() => {
    return contextCategories && contextCategories.length > 0;
  }, [contextCategories]);

  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  useEffect(() => {
    if (hasValidData && !hasLoadedOnce) {
      setHasLoadedOnce(true);
    }
  }, [hasValidData, hasLoadedOnce]);

  const shouldShowLoading = useMemo(() => {
    if (hasValidData) return false;
    if (isLanguageSwitching || isSiteSwitching) return false;
    return dataLoading && !hasLoadedOnce;
  }, [dataLoading, hasValidData, isLanguageSwitching, isSiteSwitching, hasLoadedOnce]);

  // Categories
  const categories = useMemo(() => {
    if (!contextCategories || contextCategories.length === 0) return [];
    return contextCategories.map((item: any) => ({
      id: item.category.id,
      name: item.category.name,
      slug: item.category.slug,
      image: item.category.image,
      color: item.category.color,
      parent_id: item.category.parent_id || null,
      site_slug: item.category.site_slug || null,
    }));
  }, [contextCategories]);

  // Tags
  const categoryTags = useMemo(() => {
    const tagsMap: Record<number, any[]> = {};
    if (!contextCategories || contextCategories.length === 0) return tagsMap;
    
    contextCategories.forEach((item: any) => {
      const categoryId = item.category.id;
      const tagMap = new Map<string, any>();
      
      if (item.posts && Array.isArray(item.posts)) {
        item.posts.forEach((post: any) => {
          if (post.tags && Array.isArray(post.tags)) {
            post.tags.forEach((tag: any) => {
              const tagName = typeof tag === 'string' ? tag : (tag.name || tag);
              const tagSlug = typeof tag === 'string' 
                ? tag.toLowerCase().replace(/\s+/g, '-') 
                : (tag.slug || tagName.toLowerCase().replace(/\s+/g, '-'));
              
              if (tagMap.has(tagSlug)) {
                tagMap.get(tagSlug)!.count += 1;
              } else {
                tagMap.set(tagSlug, {
                  id: tag.id || Math.floor(Math.random() * 10000),
                  name: tagName,
                  slug: tagSlug,
                  count: 1
                });
              }
            });
          }
        });
      }
      
      tagsMap[categoryId] = Array.from(tagMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    });
    
    return tagsMap;
  }, [contextCategories]);

  // Posts
  const posts = useMemo(() => {
    const postsMap: Record<string, any[]> = {};
    if (!contextAllPosts || contextAllPosts.length === 0) return postsMap;
    
    contextAllPosts.forEach((post: any) => {
      if (post.tags && Array.isArray(post.tags)) {
        post.tags.forEach((tag: any) => {
          const tagSlug = typeof tag === 'string' 
            ? tag.toLowerCase().replace(/\s+/g, '-') 
            : (tag.slug || tag.name?.toLowerCase().replace(/\s+/g, '-') || '');
          
          if (tagSlug) {
            if (!postsMap[tagSlug]) {
              postsMap[tagSlug] = [];
            }
            const existingIndex = postsMap[tagSlug].findIndex(p => p.id === post.id);
            if (existingIndex === -1) {
              postsMap[tagSlug].push({
                id: post.id,
                title: post.title,
                slug: post.slug,
                featured_image: post.featured_image,
                excerpt: post.excerpt,
                body: post.body,
                tags: post.tags || [],
                categorySlug: post.categorySlug,
                full_link: post.full_link || null,
              });
            }
          }
        });
      }
    });
    
    Object.keys(postsMap).forEach(tagSlug => {
      postsMap[tagSlug].sort((a, b) => b.id - a.id);
    });
    
    return postsMap;
  }, [contextAllPosts]);

  // Navigation type
  useEffect(() => {
    if (contextAllPosts && contextAllPosts.length > 0) {
      const firstPost = contextAllPosts[0];
      if (firstPost && (firstPost as any).site && (firstPost as any).site.navigation) {
        setNavigationType((firstPost as any).site.navigation);
      }
    }
  }, [contextAllPosts]);

  // Theme calculations
  const hasCategorySelected = mounted ? Boolean(selectedCategory && selectedCategory !== 'all' && selectedCategory !== null) : false;
  const hasValidCategoryColor = hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;
  const brandColor = shouldUseCategoryStyling ? categoryColor : siteColor;

  const headerBg = useMemo(() => {
    if (config.transparent) return 'transparent';
    if (shouldUseCategoryStyling) return brandColor;
    if (isDarkMode) return headerFooterColor || '#0d1117';
    return siteColor;
  }, [config.transparent, shouldUseCategoryStyling, brandColor, isDarkMode, headerFooterColor, siteColor]);

  const headerTextColor = useMemo(() => {
    if (shouldUseCategoryStyling || !isDarkMode || config.transparent) {
      return '#ffffff';
    }
    return textMain;
  }, [shouldUseCategoryStyling, isDarkMode, config.transparent, textMain]);

  const headerSubTextColor = useMemo(() => {
    if (shouldUseCategoryStyling || !isDarkMode || config.transparent) {
      return 'rgba(255,255,255,0.8)';
    }
    return textSub;
  }, [shouldUseCategoryStyling, isDarkMode, config.transparent, textSub]);

  // Path helpers
  const isPathActive = useCallback((path: string) => {
    if (!pathname) return false;
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}\/[^\/]+/, '');
    
    if (path === '/') {
      return pathWithoutLocale === '/' || pathWithoutLocale === '' || pathWithoutLocale === '/listings';
    }
    
    if (pathWithoutLocale === path) return true;
    if (pathWithoutLocale.startsWith(path + '/')) return true;
    return false;
  }, [pathname]);

  const isMobileItemActive = useCallback((path: string) => {
    if (!pathname) return false;
    const pathWithoutLocaleAndSite = pathname.replace(/^\/[a-z]{2}\/[^\/]+/, '') || '/';
    
    if (path === '/') {
      return pathWithoutLocaleAndSite === '/' || pathWithoutLocaleAndSite === '' || pathWithoutLocaleAndSite === '/listings';
    }
    
    return pathWithoutLocaleAndSite === path || pathWithoutLocaleAndSite?.startsWith(path + '/');
  }, [pathname]);

  const isListingsPage = useCallback(() => {
    if (!pathname) return false;
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}\/[^\/]+/, '');
    return pathWithoutLocale === '/listings' || pathWithoutLocale.startsWith('/listings/');
  }, [pathname]);

  const isPostPage = useCallback(() => {
    if (!pathname) return false;
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}\/[^\/]+/, '');
    const segments = pathWithoutLocale.split('/').filter(Boolean);
    const knownPages = ['listings', 'about', 'contact', 'login', 'register', 'profile', 'dashboard'];
    if (segments.length >= 3) {
      const lastSegment = segments[segments.length - 1];
      if (!knownPages.includes(lastSegment) && !knownPages.includes(segments[0])) {
        return true;
      }
    }
    return false;
  }, [pathname]);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleSiteChange = useCallback(async (siteId: number, siteName: string) => {
    if (siteId === currentSite?.id) {
      closeMobileMenu();
      return;
    }
    try {
      setIsChangingSite(true);
      await switchSite(siteName);
      triggerLogoRefresh();
      closeMobileMenu();
    } catch (error) {
      console.error('Failed to switch site:', error);
    } finally {
      setIsChangingSite(false);
    }
  }, [currentSite, switchSite, triggerLogoRefresh, closeMobileMenu]);

  const handleLanguageChange = useCallback(async (newLocale: string) => {
    if (newLocale === locale) {
      closeMobileMenu();
      return;
    }
    try {
      setIsChangingLanguage(true);
      await switchLanguage(newLocale);
      closeMobileMenu();
    } catch (error) {
      console.error('Failed to switch language:', error);
    } finally {
      setIsChangingLanguage(false);
    }
  }, [locale, switchLanguage, closeMobileMenu]);

  // Navigation links for desktop
  const navLinks = useMemo(() => [
    { label: t('header.home'), path: '/' },
    { label: t('header.about'), path: '/about' },
    { label: t('header.contact'), path: '/contact' },
  ], [t]);

  // Nav links with active state
  const navLinksWithActive = useMemo(() => {
    return navLinks.map(link => ({
      ...link,
      isActive: isPathActive(link.path)
    }));
  }, [navLinks, isPathActive]);

  // Mobile nav links
  const mobileNavLinks = useMemo(() => {
    return [
      ...navLinks,
      { label: t('header.listings') || 'Listings', path: '/listings' },
    ];
  }, [navLinks, t]);

  const mobileNavLinksWithActive = useMemo(() => {
    return mobileNavLinks.map(link => ({
      ...link,
      isActive: isMobileItemActive(link.path)
    }));
  }, [mobileNavLinks, isMobileItemActive]);

  // Toggle theme
  const handleToggleTheme = useCallback(() => {
    toggleTheme();
  }, [toggleTheme]);

  return {
    // Config
    config,
    
    // Router & Path
    pathname,
    router,
    
    // Language
    locale,
    t,
    getLocalizedHref,
    isLanguageSwitching,
    isChangingLanguage,
    availableLanguages,
    isLoadingLanguages,
    
    // Website
    currentSite,
    activeSites,
    siteSlug,
    isSiteSwitching,
    isChangingSite,
    
    // Theme
    isDarkMode,
    siteColor,
    brandColor,
    headerBg,
    headerTextColor,
    headerSubTextColor,
    shouldUseCategoryStyling,
    categoryColor,
    selectedCategory,
    headerFooterColor,
    
    // UI State
    isMobileMenuOpen,
    mounted,
    navigationType,
    forceUpdate,
    shouldShowLoading,
    hasValidData,
    hasLoadedOnce,
    
    // Data
    categories,
    categoryTags,
    posts,
    
    // Page detection
    isListingsPage,
    isPostPage,
    
    // Navigation Links
    navLinksWithActive,
    mobileNavLinksWithActive,
    
    // Actions
    toggleMobileMenu,
    closeMobileMenu,
    handleSiteChange,
    handleLanguageChange,
    handleToggleTheme,
    setCategoryColor,
    setSelectedCategory,
    
    // Helpers
    isPathActive,
    isMobileItemActive,
  };
}