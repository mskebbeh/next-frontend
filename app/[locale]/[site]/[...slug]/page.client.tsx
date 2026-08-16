'use client';

import { useState, useEffect, useMemo, useCallback, useRef, useTransition } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useCategory } from '@/context/CategoryContext';
import { useTag } from '@/context/TagContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useData } from '@/context/DataContext';
import { remoteApi, WEBSITE_URL, DEFAULT_SITE_NAME } from '@/api/remoteApi';
import { 
  getImageUrl, 
  getGalleryImage, 
  stripHtml 
} from '@/utils/helpers';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { ensureError } from '@/utils/errorUtils';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import Portal from '@/components/details/Portal';
import LightboxGallery from '@/components/details/LightboxGallery';
import PostSidebar from '@/components/details/PostSidebar';
import PostDetailsSkeleton from '@/components/details/PostDetailsSkeleton';
import { PostContent } from '@/components/details/PostContent';
import { RelatedPosts } from '@/components/details/RelatedPosts';

// ============================================
// TYPE DEFINITIONS
// ============================================
interface GalleryImage {
  id: number;
  name: string;
  description: string;
  size: number;
}

interface FloorPlan {
  id: number;
  image_url: string;
  description: string;
  size: number | null;
  created_at: string;
  updated_at: string;
}

interface CarouselItem {
  src: string;
  alt?: string;
  isMain?: boolean;
  description?: string;
  size?: string;
  id?: number | string;
  type?: string;
}

interface SiteData {
  siteName: string;
  description: string;
  subtitle?: string;
  keywords?: string[];
  logo?: string;
  ogImage?: string;
  [key: string]: any;
}

// ============================================
// PROPS INTERFACE
// ============================================
interface PostDetailsClientProps {
  locale?: string;
  siteSlug?: string;
  categorySlug?: string;
  tagSlug?: string;
  postSlug?: string;
  initialSiteData?: SiteData;
}

// ============================================
// MAIN POST DETAILS CONTENT
// ============================================
function PostDetailsContent({ 
  locale: propLocale,
  siteSlug: propSiteSlug,
  categorySlug: propCategorySlug,
  tagSlug: propTagSlug,
  postSlug: propPostSlug,
  initialSiteData
}: PostDetailsClientProps) {
  const params = useParams();
  const router = useRouter();
  const { locale, t, getLocalizedHref } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const { 
    allPosts, 
    isLoading: dataLoading,
    isError: dataError,
    refetch,
    lastUpdated,
    currentLocale
  } = useData();
  const { setSelectedCategory } = useCategory();
  const { setSelectedTag } = useTag();
  const { isMobile: hookIsMobile, isSmallMobile: hookIsSmallMobile, isTablet: hookIsTablet } = useResponsive();
  
  const {
    isDarkMode,
    siteColor,
    textMain,
    textSub,
    bodyBg,
    borderLine,
    categoryColor,
    setCategoryColor,
    setSelectedCategory: setThemeCategory,
  } = useAppTheme();

  // Get params from either props or URL params
  const localeParam = propLocale || (params.locale as string);
  const siteSlug = propSiteSlug || (params.site as string);
  
  // For catch-all route, get from slug array
  const slugArray = (params.slug as string[]) || [];
  const postSlug = propPostSlug || (slugArray.length > 0 ? slugArray[slugArray.length - 1] : '');
  const categorySlug = propCategorySlug || (slugArray.length > 1 ? slugArray[slugArray.length - 2] : '');
  const tagSlug = propTagSlug || (slugArray.length > 2 ? slugArray[slugArray.length - 3] : '');
  
  // State for client-side fetched post
  const [post, setPost] = useState<any>(null);
  const [relatedPosts, setRelatedPosts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('description');
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [redirecting, setRedirecting] = useState(false);
  const [renderReady, setRenderReady] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  
  // Main Lightbox states
  const [mainModalOpen, setMainModalOpen] = useState(false);
  const [mainModalIndex, setMainModalIndex] = useState(0);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galleryModalIndex, setGalleryModalIndex] = useState(0);
  const [floorPlanModalOpen, setFloorPlanModalOpen] = useState(false);
  const [floorPlanModalIndex, setFloorPlanModalIndex] = useState(0);
  
  // Refs
  const hasViewedRef = useRef(false);
  const isMountedRef = useRef(true);
  const prevLocaleRef = useRef<string>(locale);
  const prevSiteSlugRef = useRef<string>(siteSlug);
  const prevPostSlugRef = useRef<string>(postSlug);
  const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isFetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);
  
  // Mobile detection
  const [isMobile, setIsMobile] = useState(hookIsMobile);
  const [isSmallMobile, setIsSmallMobile] = useState(hookIsSmallMobile);
  const [isTablet, setIsTablet] = useState(hookIsTablet);
  const [renderKey, setRenderKey] = useState(0);

  useEffect(() => {
    setIsMobile(hookIsMobile);
    setIsSmallMobile(hookIsSmallMobile);
    setIsTablet(hookIsTablet);
    setRenderKey(prev => prev + 1);
  }, [hookIsMobile, hookIsSmallMobile, hookIsTablet]);

  useEffect(() => {
    const detectViewport = () => {
      if (typeof window === 'undefined') return;
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsSmallMobile(width < 480);
      setIsTablet(width >= 768 && width < 1024);
      setRenderKey(prev => prev + 1);
    };

    detectViewport();
    window.addEventListener('resize', detectViewport);
    window.addEventListener('orientationchange', () => {
      setTimeout(detectViewport, 300);
    });

    return () => {
      window.removeEventListener('resize', detectViewport);
      window.removeEventListener('orientationchange', detectViewport);
    };
  }, []);

  // ============================================
  // GO TO LISTINGS FUNCTION
  // ============================================
  const goToListings = useCallback(() => {
    if (redirecting) return;
    
    setRedirecting(true);
    
    const listingsPath = getLocalizedHref('/listings');
    router.push(listingsPath);
  }, [router, getLocalizedHref, redirecting]);

  // ============================================
  // FETCH POST FROM API
  // ============================================
  const fetchPostFromApi = useCallback(async () => {
    if (isFetchingRef.current) {
      console.log('⏳ Already fetching, skipping...');
      return;
    }

    if (!postSlug || !siteSlug) {
      console.log('⚠️ Missing postSlug or siteSlug');
      setError(new Error('Invalid post parameters'));
      setIsLoading(false);
      setRenderReady(true);
      return;
    }

    isFetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      console.log(`🔍 Fetching post: ${postSlug} for site: ${siteSlug} locale: ${localeParam}`);
      
      // First, try to find in existing data (allPosts from context)
      let foundPost = null;
      if (allPosts && allPosts.length > 0) {
        console.log(`📦 Checking ${allPosts.length} posts in context data`);
        
        // Search by slug
        for (const p of allPosts) {
          if (p.slug === postSlug && (!p.site_slug || p.site_slug === siteSlug)) {
            foundPost = p;
            console.log(`✅ Found by slug + site_slug match`);
            break;
          }
        }
        
        // If not found, search by slug only
        if (!foundPost) {
          for (const p of allPosts) {
            if (p.slug === postSlug) {
              foundPost = p;
              console.log(`✅ Found by slug match only`);
              break;
            }
          }
        }
      }

      // If not found in context, fetch all posts from API and search
      if (!foundPost) {
        console.log(`📡 Fetching all posts from API for locale: ${localeParam}`);
        remoteApi.setSiteId(siteSlug);
        const postsData = await remoteApi.getAllPosts(localeParam);
        
        console.log(`📦 Got ${postsData?.length || 0} categories from API`);
        
        if (postsData && Array.isArray(postsData)) {
          // Search through all categories and posts
          for (const categoryData of postsData) {
            if (!categoryData.posts || !Array.isArray(categoryData.posts)) {
              continue;
            }
            
            for (const p of categoryData.posts) {
              if (p.slug === postSlug) {
                foundPost = p;
                console.log(`✅ Found post via API: ${foundPost.title}`);
                break;
              }
            }
            
            if (foundPost) break;
          }
        }
      }

      if (foundPost) {
        console.log(`✅ Post loaded: ${foundPost.title} (ID: ${foundPost.id})`);
        
        // Find related posts
        let related: any[] = [];
        if (allPosts && allPosts.length > 0) {
          if (foundPost.tags && foundPost.tags.length > 0) {
            const tagIds = foundPost.tags.map((t: any) => t.id);
            related = allPosts
              .filter((p: any) => 
                p.id !== foundPost.id && 
                p.tags && 
                p.tags.some((t: any) => tagIds.includes(t.id))
              )
              .slice(0, 10);
          } else if (foundPost._category) {
            related = allPosts
              .filter((p: any) => 
                p._category?.id === foundPost._category.id && 
                p.id !== foundPost.id
              )
              .slice(0, 10);
          }
        }

        startTransition(() => {
          setPost(foundPost);
          setRelatedPosts(related);
          setError(null);
          setRenderReady(true);
        });
        
        setIsLoading(false);
        hasFetchedRef.current = true;
        setRetryCount(0);

        // Track view
        if (!hasViewedRef.current) {
          remoteApi.incrementPostView(foundPost.id, localeParam).catch(() => {});
          hasViewedRef.current = true;
        }
      } else {
        console.log(`❌ Post not found: ${postSlug}`);
        throw new Error(`Post "${postSlug}" not found`);
      }
    } catch (err) {
      console.error('❌ Error fetching post:', err);
      
      // Retry logic with exponential backoff
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000;
        console.log(`🔄 Retrying in ${delay}ms (attempt ${retryCount + 1}/3)`);
        
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
        
        fetchTimeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            setRetryCount(prev => prev + 1);
            isFetchingRef.current = false;
            fetchPostFromApi();
          }
        }, delay);
      } else {
        setError(err);
        setIsLoading(false);
        setRenderReady(true);
        hasFetchedRef.current = true;
      }
    } finally {
      if (retryCount >= 3 || !error) {
        isFetchingRef.current = false;
      }
    }
  }, [postSlug, siteSlug, localeParam, allPosts, retryCount]);

  // ============================================
  // EFFECTS
  // ============================================
  
  // Initial fetch on mount
  useEffect(() => {
    isMountedRef.current = true;
    hasFetchedRef.current = false;
    
    // Small delay to allow context to load
    const initialTimeout = setTimeout(() => {
      if (isMountedRef.current && !hasFetchedRef.current) {
        fetchPostFromApi();
      }
    }, 300);
    
    return () => {
      clearTimeout(initialTimeout);
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
      isMountedRef.current = false;
    };
  }, []);

  // Refetch when params change
  useEffect(() => {
    if (prevLocaleRef.current !== localeParam ||
        prevSiteSlugRef.current !== siteSlug ||
        prevPostSlugRef.current !== postSlug) {
      
      console.log(`🔄 Params changed: locale=${localeParam}, site=${siteSlug}, slug=${postSlug}`);
      
      prevLocaleRef.current = localeParam;
      prevSiteSlugRef.current = siteSlug;
      prevPostSlugRef.current = postSlug;
      
      // Reset state
      hasFetchedRef.current = false;
      isFetchingRef.current = false;
      setPost(null);
      setRelatedPosts([]);
      setError(null);
      setIsLoading(true);
      setRenderReady(false);
      hasViewedRef.current = false;
      setRetryCount(0);
      
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
      
      // Fetch with delay
      fetchTimeoutRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          fetchPostFromApi();
        }
      }, 300);
    }
  }, [localeParam, siteSlug, postSlug]);

  // Refetch when context data updates
  useEffect(() => {
    if (!hasFetchedRef.current && !isLoading && !post && allPosts && allPosts.length > 0) {
      console.log(`🔄 Context data updated, checking for post...`);
      fetchPostFromApi();
    }
  }, [allPosts, lastUpdated]);

  // Handle language changes
  useEffect(() => {
    const handleLanguageChange = (event: CustomEvent) => {
      const newLocale = event.detail?.locale;
      if (newLocale && newLocale !== localeParam) {
        console.log(`🔄 Language change detected: ${newLocale}`);
        prevLocaleRef.current = newLocale;
        hasFetchedRef.current = false;
        isFetchingRef.current = false;
        setPost(null);
        setRelatedPosts([]);
        setError(null);
        setIsLoading(true);
        setRenderReady(false);
        hasViewedRef.current = false;
        setRetryCount(0);
        
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
        
        fetchTimeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            fetchPostFromApi();
          }
        }, 300);
      }
    };

    window.addEventListener('languageChange', handleLanguageChange as EventListener);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange as EventListener);
    };
  }, [localeParam]);

  // Handle site changes
  useEffect(() => {
    const unsubscribe = remoteApi.onSiteChange(() => {
      console.log('🔄 Site changed via subscription');
      const siteId = currentSite?.site_name || DEFAULT_SITE_NAME;
      prevSiteSlugRef.current = siteSlug;
      hasFetchedRef.current = false;
      isFetchingRef.current = false;
      setPost(null);
      setRelatedPosts([]);
      setError(null);
      setIsLoading(true);
      setRenderReady(false);
      hasViewedRef.current = false;
      setRetryCount(0);
      
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
      
      fetchTimeoutRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          fetchPostFromApi();
        }
      }, 300);
    });
    return unsubscribe;
  }, [currentSite, siteSlug]);

  // Update theme colors based on post category
  useEffect(() => {
    if (post?._category) {
      const color = post._category.color;
      const hasColor = color && color.trim() !== '' && color !== 'null' && color !== 'undefined';
      setCategoryColor(hasColor && !isDarkMode ? color : siteColor);
      setThemeCategory(post._category.id);
    }
    return () => {
      setCategoryColor(siteColor);
      setThemeCategory('all');
    };
  }, [post, isDarkMode, siteColor, setCategoryColor, setThemeCategory]);

  // ============================================
  // MEMOIZED VALUES
  // ============================================
  
  const galleryItems = useMemo(() => {
    if (!post?.gallery) return [];
    return post.gallery.map((img: GalleryImage) => ({
      src: getGalleryImage(img),
      alt: img.description || 'Gallery Image',
      description: img.description || 'Gallery Image',
      size: img.size ? `${Math.round(Number(img.size) / 1024)} KB` : undefined,
      id: img.id,
      type: 'gallery'
    }));
  }, [post]);

  const carouselItems = useMemo(() => {
    if (!post) return [];
    const items: CarouselItem[] = [];
    
    if (post.image) {
      const url = getImageUrl(post.image, 'post');
      if (url) items.push({ 
        src: url, 
        alt: post.title || 'Main Image', 
        isMain: true,
        description: post.title || 'Main Image',
        type: 'main',
        id: 'main'
      });
    }
    
    if (post.gallery?.length > 0) {
      post.gallery.forEach((img: GalleryImage) => {
        if (img?.name) {
          const url = getGalleryImage(img);
          if (url) items.push({ 
            src: url, 
            alt: img.description || 'Gallery Image',
            isMain: false,
            description: img.description || 'Gallery Image',
            size: img.size ? `${Math.round(Number(img.size) / 1024)} KB` : undefined,
            type: 'gallery',
            id: img.id
          });
        }
      });
    }
    
    return items;
  }, [post]);

  const floorPlans = useMemo(() => {
    if (!post?.floor_plans?.length) return [];
    return post.floor_plans.map((fp: FloorPlan) => ({
      id: fp.id,
      image_url: fp.image_url,
      description: fp.description || 'Floor Plan',
      size: fp.size || null,
      created_at: fp.created_at,
      updated_at: fp.updated_at,
    }));
  }, [post]);

  const floorPlanLightboxItems = useMemo(() => {
    return floorPlans.map((fp: FloorPlan) => ({
      src: getImageUrl(fp.image_url, 'post/floor-plan'),
      alt: fp.description || 'Floor Plan',
      description: fp.description || 'Floor Plan',
      size: fp.size || undefined,
      id: fp.id,
      type: 'floorplan'
    }));
  }, [floorPlans]);

  const amenities = useMemo(() => {
    if (!post?.amenities?.length) return [];
    return post.amenities.map((a: any) => ({ name: a.name || 'Amenity' }));
  }, [post]);

  const hasAmenities = amenities.length > 0;
  const hasSpecs = post?.technical_specs?.length > 0;
  const hasEvents = post?.events?.length > 0;
  const hasFloorPlans = floorPlans.length > 0;
  const hasGallery = post?.gallery?.length > 0;

  const tabs = [
    { id: 'description', label: t('post.description'), count: null },
    ...(hasAmenities ? [{ id: 'amenities', label: t('post.amenities'), count: amenities.length }] : []),
    ...(hasSpecs ? [{ id: 'specifications', label: t('post.specs'), count: post.technical_specs?.length || 0 }] : []),
    ...(hasEvents ? [{ id: 'events', label: '📅 Events', count: post.events.length }] : []),
    ...(hasFloorPlans ? [{ id: 'floorplans', label: '🏗️ Floor Plans', count: floorPlans.length }] : []),
    ...(hasGallery ? [{ id: 'photos', label: t('post.photos'), count: post.gallery.length }] : []),
  ];

  // ============================================
  // HANDLERS
  // ============================================
  
  const handleMainImageClick = (index: number) => {
    setMainModalIndex(index);
    setMainModalOpen(true);
  };

  const handleGalleryImageClick = (index: number) => {
    setGalleryModalIndex(index);
    setGalleryModalOpen(true);
  };

  const handleFloorPlanLightboxOpen = (index: number) => {
    setFloorPlanModalIndex(index);
    setFloorPlanModalOpen(true);
  };

  const handleTagClick = useCallback((tagName: string) => {
    sessionStorage.setItem('selectedTag', tagName);
    const listingsPath = getLocalizedHref('/listings');
    router.push(`${listingsPath}?tag=${encodeURIComponent(tagName)}`);
  }, [router, getLocalizedHref]);

  const handleBreadcrumbCategoryClick = () => {
    if (post?._category) {
      setSelectedCategory({
        id: post._category.id,
        slug: post._category.slug || categorySlug,
        name: post._category.name,
        image: post._category.image,
        color: post._category.color,
      });
    }
    const listingsPath = getLocalizedHref('/listings');
    router.push(listingsPath);
  };

  // ============================================
  // RENDER STATES
  // ============================================
  
  if (redirecting) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '20px',
        backgroundColor: bodyBg,
      }}>
        <div style={{ textAlign: 'center' }}>
          <LoadingSpinner message={t('post.redirectingToListings') || 'Redirecting to listings...'} />
        </div>
      </div>
    );
  }

  if ((dataLoading || isLoading) && !post) {
    return <PostDetailsSkeleton isMobile={isMobile} isSmallMobile={isSmallMobile} />;
  }

  const isNotFoundError = error && error instanceof Error && error.message.includes('not found');
  
  if (isNotFoundError && !post && renderReady) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '20px',
        backgroundColor: bodyBg,
      }}>
        <ErrorDisplay
          variant="notfound"
          title={t('common.error')}
          message={error?.message || t('error.notFoundMessage')}
          onRetry={() => {
            setRetryCount(0);
            setError(null);
            setIsLoading(true);
            setRenderReady(false);
            hasFetchedRef.current = false;
            isFetchingRef.current = false;
            fetchPostFromApi();
          }}
          customAction={{
            label: t('post.goToListings') || 'Go to Listings',
            onClick: goToListings,
            icon: '📋'
          }}
        />
      </div>
    );
  }

  if (error && !post && renderReady) {
    const errorObj = ensureError(error);
    
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '20px',
        backgroundColor: bodyBg,
      }}>
        <ErrorDisplay
          variant="error"
          title={t('common.error')}
          message={errorObj.message || t('error.notFoundMessage')}
          onRetry={() => {
            setRetryCount(0);
            setError(null);
            setIsLoading(true);
            setRenderReady(false);
            hasFetchedRef.current = false;
            isFetchingRef.current = false;
            fetchPostFromApi();
          }}
          error={errorObj}
          customAction={{
            label: t('post.goToListings') || 'Go to Listings',
            onClick: goToListings,
            icon: '📋'
          }}
        />
      </div>
    );
  }

  if (!post) {
    return <PostDetailsSkeleton isMobile={isMobile} isSmallMobile={isSmallMobile} />;
  }

  // ============================================
  // MAIN RENDER - POST FOUND
  // ============================================
  const mainImage = carouselItems.length > 0 ? carouselItems[0].src : null;
  const galleryImages = carouselItems.slice(1);
  const websiteUrl = WEBSITE_URL;

  const categoryName = post._category?.name || DEFAULT_SITE_NAME;
  const siteName = initialSiteData?.siteName || currentSite?.site_name || DEFAULT_SITE_NAME;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post?.title || '',
    "description": post?.body ? stripHtml(post.body).substring(0, 160) : '',
    "image": mainImage || '',
    "datePublished": post?.created_at || '',
    "dateModified": post?.updated_at || post?.created_at || '',
    "author": {
      "@type": "Organization",
      "name": categoryName
    },
    "publisher": {
      "@type": "Organization",
      "name": siteName,
      "logo": {
        "@type": "ImageObject",
        "url": `${WEBSITE_URL}/logo.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${websiteUrl}/${localeParam}/${siteSlug}/${categorySlug}/${tagSlug}/${postSlug}`
    }
  };

  const showSidebar = !isMobile;
  const showRelatedPosts = true;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageContainer fullWidth>
        <div style={{
          minHeight: '100vh',
          backgroundColor: bodyBg,
          padding: isSmallMobile ? '8px' : isMobile ? '12px' : 'clamp(16px, 3vw, 40px)',
          transition: 'background-color 0.4s ease',
        }}>
          <div style={{ 
            maxWidth: '1200px',
            margin: '0 auto',
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: isMobile 
                ? '1fr'
                : (showSidebar ? (isTablet ? '1fr 280px' : '1fr 320px') : '1fr'),
              gap: isMobile ? 0 : (showSidebar ? '24px' : 0),
            }}>
              <div>
                <PostContent
                  key={`post-content-${renderKey}`}
                  post={post}
                  carouselItems={carouselItems}
                  galleryImages={galleryImages}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  tabs={tabs}
                  isMobile={isMobile}
                  isSmallMobile={isSmallMobile}
                  isDarkMode={isDarkMode}
                  borderLine={borderLine}
                  siteColor={siteColor}
                  textMain={textMain}
                  textSub={textSub}
                  categorySlug={categorySlug}
                  handleMainImageClick={handleMainImageClick}
                  handleGalleryImageClick={handleGalleryImageClick}
                  handleBreadcrumbCategoryClick={handleBreadcrumbCategoryClick}
                  t={t}
                  locale={localeParam}
                  floorPlans={floorPlans}
                  hasFloorPlans={hasFloorPlans}
                  onFloorPlanLightboxOpen={handleFloorPlanLightboxOpen}
                  galleryItems={galleryItems}
                  hasGallery={hasGallery}
                />

                {showRelatedPosts && (
                  <RelatedPosts
                    key={`related-${renderKey}`}
                    relatedPosts={relatedPosts}
                    currentPostId={post?.id}
                    isMobile={isMobile}
                    isSmallMobile={isSmallMobile}
                    isDarkMode={isDarkMode}
                    borderLine={borderLine}
                    siteColor={siteColor}
                    textMain={textMain}
                    textSub={textSub}
                    categorySlug={categorySlug}
                    getLocalizedHref={getLocalizedHref}
                    t={t}
                  />
                )}
              </div>

              {!isMobile && showSidebar && (
                <div>
                  <PostSidebar
                    key={`sidebar-${renderKey}`}
                    post={post}
                    carouselItems={carouselItems}
                    hasAmenities={hasAmenities}
                    amenities={amenities}
                    isMobile={isMobile}
                    categorySlug={categorySlug}
                    tagSlug={tagSlug}
                    onTagClick={handleTagClick}
                  />
                </div>
              )}
            </div>

            {isMobile && post && (
              <div style={{ marginTop: '14px' }}>
                <PostSidebar
                  key={`mobile-sidebar-${renderKey}`}
                  post={post}
                  carouselItems={carouselItems}
                  hasAmenities={hasAmenities}
                  amenities={amenities}
                  isMobile={isMobile}
                  categorySlug={categorySlug}
                  tagSlug={tagSlug}
                  onTagClick={handleTagClick}
                />
              </div>
            )}
          </div>
        </div>

        {/* Main Lightbox - Shows main image + gallery images */}
        <Portal>
          <LightboxGallery
            images={carouselItems}
            isOpen={mainModalOpen}
            onClose={() => setMainModalOpen(false)}
            initialIndex={mainModalIndex}
          />
        </Portal>

        {/* Gallery Lightbox - Shows ONLY gallery images */}
        <Portal>
          <LightboxGallery
            images={galleryItems}
            isOpen={galleryModalOpen}
            onClose={() => setGalleryModalOpen(false)}
            initialIndex={galleryModalIndex}
          />
        </Portal>

        {/* Floor Plan Lightbox - Shows ONLY floor plans */}
        <Portal>
          <LightboxGallery
            images={floorPlanLightboxItems}
            isOpen={floorPlanModalOpen}
            onClose={() => setFloorPlanModalOpen(false)}
            initialIndex={floorPlanModalIndex}
          />
        </Portal>
      </PageContainer>
    </>
  );
}

// ============================================
// MAIN EXPORT
// ============================================
export default function PostDetailsClient(props: PostDetailsClientProps) {
  return <PostDetailsContent {...props} />;
}