// hooks/useSiteData.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { Post, CategoryGroup, Slider } from '@/types';
import { remoteApi, DEFAULT_SITE_NAME } from '@/api/remoteApi';

export interface SiteData {
  categories: CategoryGroup[];
  allPosts: Post[];
  recentPosts: Post[];
  popularPosts: Post[];
  featuredPosts: Post[];
  sliders: Slider[];
  aboutData: any | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  lastUpdated: number;
  currentLocale: string;
}

interface UseSiteDataOptions {
  autoFetch?: boolean;
  locale?: string;
  includeSliders?: boolean;
  maxRecent?: number;
  maxPopular?: number;
  maxFeatured?: number;
}

// Helper to strip HTML
const stripHtml = (html: string): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
};

// Process posts data
const processPostsData = (
  data: any[],
  options: { maxRecent?: number; maxPopular?: number; maxFeatured?: number }
): Omit<SiteData, 'isLoading' | 'isError' | 'error' | 'refetch' | 'lastUpdated' | 'aboutData' | 'currentLocale' | 'sliders'> => {
  const allPostsMap = new Map<number, Post>();
  const categoriesMap = new Map<string | number, CategoryGroup>();
  
  if (data && Array.isArray(data)) {
    for (const group of data) {
      const category = group.category || { id: 0, name: 'Uncategorized', slug: '' };
      const categoryKey = category.id || category.slug;
      
      if (!categoriesMap.has(categoryKey)) {
        categoriesMap.set(categoryKey, {
          category: {
            id: category.id || 0,
            name: category.name || 'Uncategorized',
            slug: category.slug || '',
            image: category.image || '',
            description: category.description || '',
            color: category.color || '',
            banner: category.banner || '',
          },
          posts: [],
          filters: group.filters || {},
        });
      }
      
      const categoryGroup = categoriesMap.get(categoryKey)!;
      const posts = group.posts || [];
      
      for (const post of posts) {
        const isFeatured = post.is_featured === true || post.is_featured === 1;
        const viewCount = post.view_count || 0;
        
        const enrichedPost = {
          ...post,
          categoryName: category.name || 'Uncategorized',
          categorySlug: category.slug || '',
          _category: category,
          full_link: post.full_link || null,
          category_slug: post.category_slug || null,
          tag_slug: post.tag_slug || null,
          is_featured: isFeatured,
          view_count: viewCount,
        };
        categoryGroup.posts.push(enrichedPost);
        allPostsMap.set(post.id, enrichedPost);
      }
    }
  }
  
  const allPosts = Array.from(allPostsMap.values());
  
  const recentPosts = [...allPosts]
    .sort((a, b) => {
      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, options.maxRecent || 20);
  
  const popularPosts = [...allPosts]
    .filter(post => (post.view_count || 0) > 0)
    .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
    .slice(0, options.maxPopular || 10);
  
  const featuredPosts = allPosts
    .filter(post => post.is_featured === true)
    .slice(0, options.maxFeatured || 10);
  
  return {
    categories: Array.from(categoriesMap.values()),
    allPosts,
    recentPosts,
    popularPosts,
    featuredPosts,
  };
};

export function useSiteData(options: UseSiteDataOptions = {}) {
  const { locale: contextLocale } = useLanguage();
  const { currentSite } = useWebsite();
  
  const {
    autoFetch = true,
    locale = contextLocale,
    includeSliders = true,
    maxRecent = 20,
    maxPopular = 10,
    maxFeatured = 10,
  } = options;

  const [state, setState] = useState<Omit<SiteData, 'refetch' | 'lastUpdated'>>({
    categories: [],
    allPosts: [],
    recentPosts: [],
    popularPosts: [],
    featuredPosts: [],
    sliders: [],
    aboutData: null,
    isLoading: autoFetch,
    isError: false,
    error: null,
    currentLocale: locale || 'en',
  });
  
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());
  const mountedRef = useRef(true);
  const isFetchingRef = useRef(false);
  const prevLocaleRef = useRef(locale);
  const prevSiteIdRef = useRef(currentSite?.site_name || DEFAULT_SITE_NAME);
  const localeRef = useRef(locale);
  const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async (force: boolean = false) => {
    if (isFetchingRef.current && !force) {
      return;
    }

    if (!mountedRef.current) return;
    
    isFetchingRef.current = true;
    
    setState(prev => ({ ...prev, isLoading: true, isError: false, error: null }));

    try {
      const currentLocale = localeRef.current;
      
      if (!currentLocale || typeof currentLocale !== 'string') {
        throw new Error(`Invalid locale: ${currentLocale}`);
      }

      console.log(`📡 Fetching data for locale: ${currentLocale}`);
      
      // ✅ Fetch posts, settings, AND sliders in parallel
      const fetchPromises: Promise<any>[] = [
        remoteApi.getAllPosts(currentLocale),
        remoteApi.getSettingsData(currentLocale),
      ];
      
      // ✅ Only fetch sliders if includeSliders is true
      if (includeSliders) {
        fetchPromises.push(remoteApi.getSliders(currentLocale));
      }
      
      const results = await Promise.all(fetchPromises);
      const apiData = results[0];
      const aboutDataResult = results[1];
      const slidersData = includeSliders ? results[2] : [];
      
      // ✅ Log slider data for debugging
      console.log('📊 Sliders from API:', slidersData);
      console.log('📊 Sliders count:', slidersData?.length || 0);
      
      if (!apiData || !Array.isArray(apiData) || apiData.length === 0) {
        throw new Error(`No data available for ${currentSite?.site_name || DEFAULT_SITE_NAME} in ${currentLocale}`);
      }
      
      const processed = processPostsData(apiData, { maxRecent, maxPopular, maxFeatured });
      
      // ✅ Process sliders from the API response
      let processedSliders: Slider[] = [];
      if (includeSliders && slidersData && Array.isArray(slidersData)) {
        console.log('📊 Processing sliders from API:', slidersData);
        
        processedSliders = slidersData
          .filter((slider: any) => slider.image) // Only include sliders with images
          .map((slider: any): Slider => {
            // ✅ Log each slider's image
            console.log('🖼️ Processing slider:', {
              id: slider.id,
              title: slider.title,
              image: slider.image,
            });
            
            return {
              id: slider.id || slider.post_id || Date.now() + Math.random(),
              title: slider.title || '',
              description: slider.description ? stripHtml(slider.description) : '',
              image: slider.image || slider.image_url || slider.img || '',
              link: slider.link || slider.url || '',
              order: slider.order || 0,
              site: slider.site || slider.site_slug || currentSite?.site_name || '',
              locale: slider.locale || currentLocale,
              post_id: slider.post_id || slider.id || undefined,
              category_slug: slider.category_slug || undefined,
              tag_slug: slider.tag_slug || undefined,
              post_slug: slider.post_slug || undefined,
              site_slug: slider.site_slug || undefined,
            };
          });
        
        console.log('✅ Processed sliders:', processedSliders);
        console.log('✅ Processed sliders count:', processedSliders.length);
      }
      
      // ✅ If no sliders from API, fallback to featured posts
      if (processedSliders.length === 0 && processed.featuredPosts.length > 0) {
        console.log('⚠️ No sliders from API, falling back to featured posts');
        processedSliders = processed.featuredPosts
          .filter(post => post.image)
          .map((post, index): Slider => ({
            id: post.id,
            title: post.title || '',
            description: post.body ? stripHtml(post.body).substring(0, 150) : '',
            image: post.image || '',
            link: post.full_link || '',
            order: index,
            site: post.site?.site_name || currentSite?.site_name || '',
            locale: currentLocale,
            post_id: post.id,
            category_slug: post.categorySlug || undefined,
            tag_slug: post.tag_slug || undefined,
            post_slug: post.slug || undefined,
            site_slug: post.site_slug || undefined,
          }));
      }
      
      if (mountedRef.current) {
        setState({
          ...processed,
          sliders: processedSliders,
          aboutData: aboutDataResult?.data?.[0] || null,
          isLoading: false,
          isError: false,
          error: null,
          currentLocale: currentLocale,
        });
        setLastUpdated(Date.now());
        console.log(`✅ Data fetched successfully with ${processedSliders.length} sliders`);
      }
    } catch (err) {
      console.error('❌ Error fetching data:', err);
      if (mountedRef.current) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          isError: true,
          error: err instanceof Error ? err : new Error('Failed to load data'),
        }));
      }
    } finally {
      isFetchingRef.current = false;
    }
  }, [maxRecent, maxPopular, maxFeatured, includeSliders, currentSite]);

  // Auto-fetch on mount
  useEffect(() => {
    mountedRef.current = true;
    
    if (autoFetch) {
      fetchData();
    }
    
    return () => {
      mountedRef.current = false;
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [autoFetch, fetchData]);

  // Handle locale and site changes
  useEffect(() => {
    const currentSiteId = currentSite?.site_name || DEFAULT_SITE_NAME;
    const localeChanged = prevLocaleRef.current !== locale;
    const siteChanged = prevSiteIdRef.current !== currentSiteId;

    if (localeChanged || siteChanged) {
      console.log(`🔄 ${localeChanged ? 'Locale' : 'Site'} changed: ${localeChanged ? `${prevLocaleRef.current} -> ${locale}` : ''}`);
      prevLocaleRef.current = locale;
      prevSiteIdRef.current = currentSiteId;
      localeRef.current = locale;
      
      setState(prev => ({
        ...prev,
        currentLocale: locale,
        isLoading: true,
      }));
      
      if (autoFetch && mountedRef.current) {
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
        
        fetchTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            fetchData(true);
          }
        }, 150);
      }
    }
  }, [locale, currentSite, autoFetch, fetchData]);

  // Subscribe to site changes
  useEffect(() => {
    const unsubscribe = remoteApi.onSiteChange(() => {
      if (mountedRef.current && autoFetch) {
        console.log('🔄 Site changed via subscription, refetching...');
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
        fetchTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            fetchData(true);
          }
        }, 150);
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [autoFetch, fetchData]);

  // Subscribe to language change events
  useEffect(() => {
    const handleLanguageChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      const newLocale = customEvent.detail?.locale;
      
      if (newLocale && newLocale !== localeRef.current) {
        console.log(`🔄 Language change event received: ${newLocale}`);
        localeRef.current = newLocale;
        prevLocaleRef.current = newLocale;
        
        setState(prev => ({
          ...prev,
          currentLocale: newLocale,
          isLoading: true,
        }));
        
        if (mountedRef.current && autoFetch) {
          if (fetchTimeoutRef.current) {
            clearTimeout(fetchTimeoutRef.current);
          }
          fetchTimeoutRef.current = setTimeout(() => {
            if (mountedRef.current) {
              fetchData(true);
            }
          }, 150);
        }
      }
    };

    window.addEventListener('languageChange', handleLanguageChange);
    
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [autoFetch, fetchData]);

  const refetch = useCallback(async () => {
    console.log(`🔄 Manual refetch requested for locale: ${localeRef.current}`);
    await fetchData(true);
  }, [fetchData]);

  return {
    ...state,
    refetch,
    lastUpdated,
  };
}

export default useSiteData;