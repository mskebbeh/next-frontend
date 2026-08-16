// components/home/slider/HeroSectionVista.tsx
'use client';

import React, { useState, useEffect, useMemo, lazy, Suspense, useCallback, memo, useRef } from 'react';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { getImageUrl, stripHtml } from '@/utils/helpers';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { hexToRgba, lightenColor, darkenColor } from '@/lib/colorUtils';
import type { CategoryGroup, Post } from '@/types';
import { PopularSearchTagsConfig } from '@/components/popular/PopularSearchTags';

const PopularSearchTags = lazy(() => import('@/components/popular/PopularSearchTags'));

// ============ Configuration Types ============
export interface HeroSectionVistaConfig {
  showTitle?: boolean;
  showDescription?: boolean;
  showCTAs?: boolean;
  showSearchBar?: boolean;
  showCategoryFilter?: boolean;
  showPopularTags?: boolean;
  showSearchResultsCount?: boolean;
  showThumbnails?: boolean;
  showNavigationArrows?: boolean;
  showSlideCounter?: boolean;
  showGradientOverlay?: boolean;
  showParallaxEffect?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  popularTagsColor?: 'green' | 'blue' | 'white' | 'auto';
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  layoutStyle?: 'panoramic' | 'gallery' | 'immersive';
  maxWidth?: string;
  padding?: string;
}

export const DEFAULT_HERO_VISTA_CONFIG: HeroSectionVistaConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showThumbnails: true,
  showNavigationArrows: true,
  showSlideCounter: true,
  showGradientOverlay: true,
  showParallaxEffect: true,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  popularTagsColor: 'auto',
  layoutStyle: 'panoramic',
  maxWidth: '1400px',
  padding: '40px 24px',
};

// ============ Props ============
interface HeroSectionVistaProps {
  theme?: any;
  query: string;
  setQuery: (query: string) => void;
  searchCategory: string;
  setSearchCategory: (category: string) => void;
  searchResults: Post[];
  isLoading: boolean;
  isError: boolean;
  sliders?: any[];
  slidersLoading?: boolean;
  categories: CategoryGroup[];
  popularPosts: Post[];
  onPopularSearch: (term: string) => void;
  onReadMoreClick: (title: string) => void;
  locale?: string;
  config?: Partial<HeroSectionVistaConfig>;
}

// ============================================================
// 🖼️ THUMBNAIL NAVIGATION
// ============================================================
const ThumbnailNav = memo(({
  slides,
  currentSlide,
  onSelect,
  siteColor,
  isMobile,
}: {
  slides: any[];
  currentSlide: number;
  onSelect: (index: number) => void;
  siteColor: string;
  isMobile: boolean;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && !isMobile) {
      const activeThumb = containerRef.current.children[currentSlide] as HTMLElement;
      if (activeThumb) {
        activeThumb.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }
  }, [currentSlide, isMobile]);

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        gap: isMobile ? '8px' : '10px',
        overflowX: 'auto',
        padding: isMobile ? '6px 4px' : '8px 4px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        WebkitOverflowScrolling: 'touch',
        position: 'relative',
        zIndex: 2,
      }}
    >
      {slides.map((slide, index) => {
        const isActive = index === currentSlide;
        return (
          <motion.button
            key={slide.id || index}
            onClick={() => onSelect(index)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              flex: '0 0 auto',
              width: isMobile ? '56px' : '80px',
              height: isMobile ? '40px' : '56px',
              borderRadius: '8px',
              overflow: 'hidden',
              position: 'relative',
              cursor: 'pointer',
              border: `2px solid ${isActive ? siteColor : 'transparent'}`,
              boxShadow: isActive ? `0 0 24px ${hexToRgba(siteColor, 0.2)}` : 'none',
              transition: 'all 0.3s ease',
              transform: isActive ? 'scale(1.04)' : 'scale(1)',
              opacity: isActive ? 1 : 0.4,
            }}
          >
            {slide.url && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: `url(${slide.url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
            )}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '3px 6px',
                background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
                fontSize: isMobile ? '0.4rem' : '0.5rem',
                fontWeight: '600',
                color: 'rgba(255,255,255,0.5)',
                letterSpacing: '0.5px',
                textAlign: 'center',
              }}
            >
              {String(index + 1).padStart(2, '0')}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
});

ThumbnailNav.displayName = 'ThumbnailNav';

// ============================================================
// 📊 SLIDE COUNTER
// ============================================================
const SlideCounter = memo(({
  current = 1,
  total = 1,
  siteColor = '#0f3860',
  isMobile = false,
}: {
  current?: number;
  total?: number;
  siteColor?: string;
  isMobile?: boolean;
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: isMobile ? '8px' : '12px',
        padding: isMobile ? '6px 12px' : '8px 16px',
        borderRadius: '100px',
        background: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.04)',
      }}
    >
      <span
        style={{
          fontSize: isMobile ? '0.5rem' : '0.65rem',
          fontWeight: '500',
          color: 'rgba(255,255,255,0.3)',
          letterSpacing: '1px',
        }}
      >
        SLIDE
      </span>
      <span
        style={{
          fontSize: isMobile ? '0.85rem' : '1rem',
          fontWeight: '700',
          color: '#ffffff',
          letterSpacing: '0.5px',
        }}
      >
        {String(current).padStart(2, '0')}
      </span>
      <span
        style={{
          fontSize: isMobile ? '0.6rem' : '0.7rem',
          fontWeight: '300',
          color: 'rgba(255,255,255,0.15)',
        }}
      >
        /
      </span>
      <span
        style={{
          fontSize: isMobile ? '0.6rem' : '0.7rem',
          fontWeight: '300',
          color: 'rgba(255,255,255,0.25)',
        }}
      >
        {String(total).padStart(2, '0')}
      </span>
      <div
        style={{
          width: isMobile ? '40px' : '60px',
          height: '2px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '2px',
          overflow: 'hidden',
        }}
      >
        <motion.div
          animate={{
            width: `${(current / total) * 100}%`,
          }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            height: '100%',
            background: siteColor,
            borderRadius: '2px',
          }}
        />
      </div>
    </div>
  );
});

SlideCounter.displayName = 'SlideCounter';

// ============================================================
// 🔍 COMPACT SEARCH BAR
// ============================================================
const CompactSearch = memo(({
  query,
  setQuery,
  searchCategory,
  setSearchCategory,
  categories,
  onKeyPress,
  onClear,
  isFocused,
  onFocus,
  onBlur,
  siteColor,
  isMobile,
}: any) => {
  const categoryOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [{ value: 'All', label: 'All' }];
    categories.forEach((cat: CategoryGroup) => {
      if (cat.category) {
        options.push({
          value: cat.category.slug || cat.category.id.toString(),
          label: cat.category.name,
        });
      }
    });
    return options;
  }, [categories]);

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isMobile ? '100%' : '480px',
        margin: '0 auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? '8px' : '6px',
          padding: isMobile ? '10px 12px' : '8px 12px',
          borderRadius: '12px',
          background: 'rgba(255,255,255,0.03)',
          border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.25) : 'rgba(255,255,255,0.04)'}`,
          backdropFilter: 'blur(20px)',
          boxShadow: isFocused ? `0 0 0 3px ${hexToRgba(siteColor, 0.04)}` : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flex: '1',
            minWidth: '0',
          }}
        >
          <span
            style={{
              flexShrink: 0,
              color: isFocused ? hexToRgba(siteColor, 0.5) : 'rgba(255,255,255,0.2)',
              display: 'flex',
              transition: 'color 0.3s ease',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </span>

          <input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyPress={onKeyPress}
            className="vista-search-input"
            style={{
              flex: '1',
              border: 'none',
              outline: 'none',
              fontSize: isMobile ? '0.85rem' : '0.9rem',
              background: 'transparent',
              padding: '4px 0',
              color: '#ffffff',
              fontWeight: '400',
              minWidth: '0',
              fontFamily: 'inherit',
            }}
          />

          <AnimatePresence>
            {query && (
              <motion.button
                onClick={onClear}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.1 }}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: 'none',
                  color: 'rgba(255,255,255,0.25)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '50%',
                  flexShrink: 0,
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {!isMobile && (
          <div
            style={{
              width: '1px',
              background: 'rgba(255,255,255,0.04)',
              flexShrink: 0,
            }}
          />
        )}

        <div
          style={{
            position: 'relative',
            width: isMobile ? '100%' : '120px',
            flexShrink: 0,
          }}
        >
          <select
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
            style={{
              padding: '4px 28px 4px 10px',
              fontSize: '0.7rem',
              cursor: 'pointer',
              appearance: 'none',
              background: 'rgba(255,255,255,0.02)',
              fontWeight: '400',
              outline: 'none',
              color: 'rgba(255,255,255,0.5)',
              border: '1px solid rgba(255,255,255,0.04)',
              borderRadius: '6px',
              width: '100%',
              minHeight: '28px',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
            }}
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value} style={{ background: '#1a1a2e', color: '#fff' }}>
                {option.label}
              </option>
            ))}
          </select>
          <span
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              fontSize: '0.35rem',
              opacity: 0.2,
              color: '#fff',
            }}
          >
            ▼
          </span>
        </div>
      </div>
    </div>
  );
});

CompactSearch.displayName = 'CompactSearch';

// ============================================================
// 🚀 HERO SECTION VISTA
// ============================================================
const HeroSectionVista = memo(({
  theme: propTheme,
  query,
  setQuery,
  searchCategory,
  setSearchCategory,
  searchResults,
  isLoading,
  isError,
  sliders = [],
  slidersLoading = false,
  categories = [],
  popularPosts = [],
  onPopularSearch,
  onReadMoreClick,
  locale = 'en',
  config: propConfig = {},
}: HeroSectionVistaProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_HERO_VISTA_CONFIG, ...propConfig };

  const {
    showTitle = DEFAULT_HERO_VISTA_CONFIG.showTitle,
    showDescription = DEFAULT_HERO_VISTA_CONFIG.showDescription,
    showCTAs = DEFAULT_HERO_VISTA_CONFIG.showCTAs,
    showSearchBar = DEFAULT_HERO_VISTA_CONFIG.showSearchBar,
    showCategoryFilter = DEFAULT_HERO_VISTA_CONFIG.showCategoryFilter,
    showPopularTags = DEFAULT_HERO_VISTA_CONFIG.showPopularTags,
    showSearchResultsCount = DEFAULT_HERO_VISTA_CONFIG.showSearchResultsCount,
    showThumbnails = DEFAULT_HERO_VISTA_CONFIG.showThumbnails,
    showNavigationArrows = DEFAULT_HERO_VISTA_CONFIG.showNavigationArrows,
    showSlideCounter = DEFAULT_HERO_VISTA_CONFIG.showSlideCounter,
    showGradientOverlay = DEFAULT_HERO_VISTA_CONFIG.showGradientOverlay,
    showParallaxEffect = DEFAULT_HERO_VISTA_CONFIG.showParallaxEffect,
    autoPlay = DEFAULT_HERO_VISTA_CONFIG.autoPlay,
    autoPlayInterval = DEFAULT_HERO_VISTA_CONFIG.autoPlayInterval,
    enableAnimations = DEFAULT_HERO_VISTA_CONFIG.enableAnimations,
    maxTitleLength = DEFAULT_HERO_VISTA_CONFIG.maxTitleLength,
    maxDescriptionLength = DEFAULT_HERO_VISTA_CONFIG.maxDescriptionLength,
    popularTagsColor = DEFAULT_HERO_VISTA_CONFIG.popularTagsColor,
    popularTagsConfig: propPopularTagsConfig = {},
    layoutStyle = DEFAULT_HERO_VISTA_CONFIG.layoutStyle,
    maxWidth = DEFAULT_HERO_VISTA_CONFIG.maxWidth,
    padding = DEFAULT_HERO_VISTA_CONFIG.padding,
  } = config;

  const params = useParams();
  const { t, locale: contextLocale } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const { siteColor: appSiteColor, isDarkMode } = useAppTheme();
  const { isMobile } = useResponsive();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);

  const siteColor = propTheme?.siteColor || appSiteColor || '#0f3860';
  const siteColorDark = darkenColor(siteColor, 30);
  const siteColorLight = lightenColor(siteColor, 40);

  const siteSlug = useMemo(() => {
    if (!currentSite) return 'default';
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  const getLocalizedUrl = useCallback(
    (path: string) => {
      const cleanPath = path.startsWith('/') ? path : '/' + path;
      if (cleanPath === '/listings' || cleanPath.startsWith('/listings/')) {
        const remainingPath = cleanPath.replace('/listings', '');
        return `/${contextLocale}/${siteSlug}/listings${remainingPath}`;
      }
      return `/${contextLocale}/${siteSlug}${cleanPath}`;
    },
    [contextLocale, siteSlug]
  );

  const truncateTitle = (text: string, maxLength: number = 25): string => {
    if (!text) return '';
    return text.length <= maxLength ? text : text.substring(0, maxLength) + '...';
  };

  const sliderData = useMemo(() => {
    if (sliders?.length > 0) {
      return sliders
        .map((slider: any) => ({
          id: slider.id,
          post_id: slider.post_id,
          url: getImageUrl(slider.image || null, 'slider'),
          alt: slider.title || 'Slider image',
          title: slider.title ? truncateTitle(slider.title, isMobile ? 18 : maxTitleLength) : t('hero.fallbackTitle'),
          description: slider.description ? stripHtml(slider.description) : t('hero.fallbackDescription'),
          link: slider.link || null,
          category_slug: slider.category_slug || null,
          tag_slug: slider.tag_slug || null,
          post_slug: slider.post_slug || null,
          category_name: slider.category_name || null,
          tag_name: slider.tag_name || null,
          site_slug: slider.site_slug || siteSlug,
        }))
        .filter((slide) => slide.url);
    }
    return [];
  }, [sliders, t, isMobile, maxTitleLength, siteSlug]);

  const currentBg = useMemo(() => sliderData[currentSlide] || sliderData[0], [sliderData, currentSlide]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // ============================================================
  // NAVIGATION
  // ============================================================
  const navigateToPost = useCallback(
    async (sliderItem: any) => {
      try {
        if (sliderItem.link && sliderItem.link !== '#' && sliderItem.link !== '/') {
          let finalLink = sliderItem.link;
          if (!finalLink.startsWith('/')) {
            finalLink = '/' + finalLink;
          }
          if (!finalLink.endsWith('/')) {
            finalLink = finalLink + '/';
          }
          await router.push(finalLink);
          return;
        }

        const { category_slug, tag_slug, post_slug } = sliderItem;
        const postSiteSlug = sliderItem.site_slug || siteSlug;

        if (category_slug && tag_slug && post_slug) {
          const locale = contextLocale || 'en';
          const url = `/${locale}/${postSiteSlug}/${category_slug}/${tag_slug}/${post_slug}/`;
          await router.push(url);
          return;
        }

        if (sliderItem.post_id) {
          const matchingPost = popularPosts.find((p) => p.id === sliderItem.post_id);
          if (matchingPost) {
            if (matchingPost.full_link) {
              await router.push(matchingPost.full_link);
              return;
            }

            const categorySlug =
              matchingPost.categorySlug || matchingPost._category?.slug || matchingPost.categories?.[0]?.slug || '';
            const postSlug = matchingPost.slug || '';
            const postSiteSlug = matchingPost.site_slug || siteSlug;

            let tagSlug = 'general';
            if (matchingPost.tags && matchingPost.tags.length > 0) {
              const firstTag = matchingPost.tags[0];
              tagSlug = firstTag.slug || firstTag.name?.toLowerCase().replace(/\s+/g, '-') || 'general';
            }

            if (categorySlug && tagSlug && postSlug) {
              const locale = contextLocale || 'en';
              const url = `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
              await router.push(url);
              return;
            }
          }
        }

        if (sliderItem.title) {
          const slideTitle = sliderItem.title.toLowerCase();
          const matchingPost = popularPosts.find((post) => {
            const postTitle = post.title?.toLowerCase() || '';
            return postTitle.includes(slideTitle) || slideTitle.includes(postTitle);
          });

          if (matchingPost) {
            if (matchingPost.full_link) {
              await router.push(matchingPost.full_link);
              return;
            }

            const categorySlug =
              matchingPost.categorySlug || matchingPost._category?.slug || matchingPost.categories?.[0]?.slug || '';
            const postSlug = matchingPost.slug || '';
            const postSiteSlug = matchingPost.site_slug || siteSlug;

            let tagSlug = 'general';
            if (matchingPost.tags && matchingPost.tags.length > 0) {
              const firstTag = matchingPost.tags[0];
              tagSlug = firstTag.slug || firstTag.name?.toLowerCase().replace(/\s+/g, '-') || 'general';
            }

            if (categorySlug && tagSlug && postSlug) {
              const locale = contextLocale || 'en';
              const url = `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
              await router.push(url);
              return;
            }
          }
        }

        if (sliderItem.category_slug && sliderItem.post_slug) {
          const tagSlug = sliderItem.tag_slug || 'general';
          const locale = contextLocale || 'en';
          const postSiteSlug = sliderItem.site_slug || siteSlug;
          const url = `/${locale}/${postSiteSlug}/${sliderItem.category_slug}/${tagSlug}/${sliderItem.post_slug}/`;
          await router.push(url);
          return;
        }

        onReadMoreClick(sliderItem.title || '');
        await router.push(getLocalizedUrl('/listings'));
      } catch (error) {
        console.error('Error navigating to post:', error);
        await router.push(getLocalizedUrl('/listings'));
      }
    },
    [router, contextLocale, getLocalizedUrl, popularPosts, onReadMoreClick, siteSlug]
  );

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleExplore = useCallback(
    (slide: any) => {
      if (slide) {
        navigateToPost(slide);
      } else {
        const currentSlideData = sliderData[currentSlide];
        if (!currentSlideData) {
          router.push(getLocalizedUrl('/listings'));
          return;
        }
        navigateToPost(currentSlideData);
      }
    },
    [currentSlide, sliderData, navigateToPost, router, getLocalizedUrl]
  );

  const goToSlide = useCallback(
    (index: number) => {
      setCurrentSlide(index);
      setIsAutoPlaying(false);
      setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
    },
    [autoPlay]
  );

  const goToPrevious = useCallback(() => {
    setCurrentSlide((prev: number) => (prev - 1 + sliderData.length) % sliderData.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  }, [sliderData.length, autoPlay]);

  const goToNext = useCallback(() => {
    setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  }, [sliderData.length, autoPlay]);

  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => setIsFocused(false), []);
  const handleClearQuery = useCallback(() => setQuery(''), [setQuery]);

  const handleViewAll = useCallback(() => {
    const url = getLocalizedUrl('/listings');
    if (pathname === '/listings' || pathname === `/${contextLocale}/listings`) {
      router.push(url);
      setTimeout(() => router.refresh(), 100);
    } else {
      router.push(url);
    }
  }, [router, pathname, contextLocale, getLocalizedUrl]);

  const handleSearch = useCallback(() => {
    if (query.trim()) {
      const params = new URLSearchParams();
      params.append('search', query.trim());
      if (searchCategory !== 'All') {
        params.append('category', searchCategory);
      }
      const url = getLocalizedUrl(`/listings?${params.toString()}`);

      if (pathname === '/listings' || pathname === `/${contextLocale}/listings`) {
        router.push(url);
        setTimeout(() => {
          router.refresh();
        }, 100);
      } else {
        router.push(url);
      }
    }
  }, [query, searchCategory, router, pathname, contextLocale, getLocalizedUrl]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearch();
      }
    },
    [handleSearch]
  );

  const searchResultText = useMemo(() => {
    if (!isLoading && !isError && query) {
      return t('hero.found_results', {
        count: searchResults.length,
        query: query,
        plural: searchResults.length !== 1 ? 's' : '',
      });
    }
    return '';
  }, [isLoading, isError, query, searchResults.length, t]);

  // Auto-play
  useEffect(() => {
    if (!isAutoPlaying || sliderData.length === 0) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [isAutoPlaying, sliderData.length, autoPlayInterval]);

  // ============================================================
  // RENDER
  // ============================================================

  if (!slidersLoading && sliderData.length === 0) {
    return (
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: isMobile ? '400px' : '650px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0a14',
        }}
      >
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
          <p>No slides available</p>
        </div>
      </section>
    );
  }

  if (slidersLoading) {
    return (
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: isMobile ? '400px' : '650px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0a14',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.1, 1],
            }}
            transition={{
              rotate: { duration: 2, repeat: Infinity, ease: 'linear' },
              scale: { duration: 1, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              width: isMobile ? '40px' : '60px',
              height: isMobile ? '40px' : '60px',
              margin: '0 auto 16px',
              background: `conic-gradient(from 0deg, transparent, ${siteColor}, ${siteColorDark}, transparent)`,
              borderRadius: '50%',
              padding: '2px',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                background: '#0a0a14',
                borderRadius: '50%',
              }}
            />
          </motion.div>
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: isMobile ? '0.75rem' : '0.9rem',
              fontWeight: '300',
            }}
          >
            {t('common.loading') || 'Loading...'}
          </motion.div>
        </div>
      </section>
    );
  }

  // Animation variants
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.15,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut' as const,
      },
    },
  };

  const imageVariants: Variants = {
    hidden: { scale: 1.05, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 1.2,
        ease: 'easeOut' as const,
      },
    },
  };

  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: isMobile ? '100vh' : '85vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        margin: 0,
        padding: 0,
        width: '100%',
        background: '#0a0a14',
      }}
    >
      {/* ============================================================
          BACKGROUND - PANORAMIC IMAGE
      ============================================================ */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          overflow: 'hidden',
        }}
      >
        {/* Main Background Image */}
        {currentBg?.url && (
          <motion.div
            key={currentSlide}
            variants={imageVariants}
            initial="hidden"
            animate="visible"
            style={{
              position: 'absolute',
              top: '-5%',
              left: '-5%',
              right: '-5%',
              bottom: '-5%',
              backgroundImage: `url(${currentBg.url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'brightness(0.45) saturate(0.9)',
              transition: 'all 0.8s ease',
            }}
          />
        )}

        {/* Gradient Overlay */}
        {showGradientOverlay && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `
                linear-gradient(135deg, ${hexToRgba('#0a0a14', 0.88)} 0%, ${hexToRgba('#0a0a14', 0.3)} 50%, ${hexToRgba('#0a0a14', 0.7)} 100%),
                radial-gradient(ellipse at 30% 40%, ${hexToRgba(siteColor, 0.04)} 0%, transparent 50%)
              `,
            }}
          />
        )}
      </div>

      {/* ============================================================
          MAIN CONTENT
      ============================================================ */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: maxWidth,
          padding: padding,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: isMobile ? '20px' : '28px',
        }}
      >
        {/* Top Row - Header with Counter */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isLoaded ? 'visible' : 'hidden'}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          {/* Left - Title & Description */}
          <motion.div variants={itemVariants} style={{ flex: '1', minWidth: '200px' }}>
            {/* Category Badge */}
            {currentBg?.category_name && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 12px 3px 8px',
                  borderRadius: '100px',
                  background: hexToRgba(siteColor, 0.15),
                  border: `1px solid ${hexToRgba(siteColor, 0.08)}`,
                  marginBottom: '10px',
                }}
              >
                <span
                  style={{
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    background: siteColor,
                  }}
                />
                <span
                  style={{
                    fontSize: '0.55rem',
                    fontWeight: '500',
                    color: siteColor,
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                  }}
                >
                  {currentBg.category_name}
                </span>
              </div>
            )}

            {showTitle && (
              <motion.h1
                variants={itemVariants}
                style={{
                  fontSize: isMobile
                    ? 'clamp(2rem, 9vw, 3rem)'
                    : 'clamp(3.2rem, 4vw, 5rem)',
                  fontWeight: '800',
                  margin: '0 0 6px 0',
                  letterSpacing: isMobile ? '-0.02em' : '-0.03em',
                  color: '#ffffff',
                  lineHeight: '1.05',
                  fontFamily: 'inherit',
                  textShadow: '0 2px 30px rgba(0,0,0,0.3)',
                }}
              >
                {currentBg?.title || t('hero.fallbackTitle')}
              </motion.h1>
            )}

            {showDescription && (
              <motion.p
                variants={itemVariants}
                style={{
                  color: 'rgba(255,255,255,0.55)',
                  fontSize: isMobile
                    ? 'clamp(0.85rem, 2vw, 0.95rem)'
                    : 'clamp(1rem, 1vw, 1.15rem)',
                  maxWidth: isMobile ? '100%' : '550px',
                  margin: '0 0 12px 0',
                  lineHeight: isMobile ? '1.5' : '1.7',
                  fontWeight: '300',
                  fontFamily: 'inherit',
                }}
              >
                {(() => {
                  const description = currentBg?.description;
                  const maxLength = isMobile ? 80 : (maxDescriptionLength ?? 140);

                  if (!description || description.length === 0) return t('hero.fallbackDescription');
                  if (description.length <= maxLength) return description;
                  return description.substring(0, maxLength) + '...';
                })()}
              </motion.p>
            )}

            {/* CTA Buttons */}
            {showCTAs && (
              <motion.div
                variants={itemVariants}
                style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <motion.button
                  onClick={() => handleExplore(currentBg)}
                  whileHover={{ scale: 1.03, boxShadow: `0 6px 24px ${hexToRgba(siteColor, 0.25)}` }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: isMobile ? '8px 18px' : '10px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    background: `linear-gradient(135deg, ${siteColor}, ${siteColorDark})`,
                    color: '#ffffff',
                    fontSize: isMobile ? '0.75rem' : '0.85rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    boxShadow: `0 4px 16px ${hexToRgba(siteColor, 0.15)}`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  Explore
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </motion.button>

                <motion.button
                  onClick={handleViewAll}
                  whileHover={{ scale: 1.03, background: 'rgba(255,255,255,0.04)' }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: isMobile ? '8px 18px' : '10px 24px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.02)',
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: isMobile ? '0.75rem' : '0.85rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    transition: 'all 0.3s ease',
                  }}
                >
                  Gallery
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </motion.button>
              </motion.div>
            )}
          </motion.div>

          {/* Right - Slide Counter */}
          {showSlideCounter && sliderData.length > 1 && (
            <motion.div variants={itemVariants} style={{ flexShrink: 0 }}>
              <SlideCounter
                current={currentSlide + 1}
                total={sliderData.length}
                siteColor={siteColor}
                isMobile={isMobile}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Bottom Section - Compact Search & Thumbnails */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isLoaded ? 'visible' : 'hidden'}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: isMobile ? '12px' : '14px',
          }}
        >
          {/* Compact Search Bar */}
          {showSearchBar && (
            <motion.div variants={itemVariants}>
              <CompactSearch
                query={query}
                setQuery={setQuery}
                searchCategory={searchCategory}
                setSearchCategory={setSearchCategory}
                categories={categories}
                onKeyPress={handleKeyPress}
                onClear={handleClearQuery}
                isFocused={isFocused}
                onFocus={handleFocus}
                onBlur={handleBlur}
                siteColor={siteColor}
                isMobile={isMobile}
              />
            </motion.div>
          )}

          {/* Search Results Count */}
          {showSearchResultsCount && searchResultText && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              style={{
                fontSize: isMobile ? '0.6rem' : '0.7rem',
                fontWeight: '300',
                color: 'rgba(255,255,255,0.08)',
                letterSpacing: '0.3px',
                textAlign: 'center',
                margin: 0,
              }}
            >
              {searchResultText}
            </motion.p>
          )}

          {/* Thumbnails */}
          {showThumbnails && sliderData.length > 1 && (
            <motion.div variants={itemVariants}>
              <ThumbnailNav
                slides={sliderData}
                currentSlide={currentSlide}
                onSelect={goToSlide}
                siteColor={siteColor}
                isMobile={isMobile}
              />
            </motion.div>
          )}

          {/* Popular Tags */}
          {showPopularTags && (
            <motion.div variants={itemVariants}>
              <Suspense fallback={null}>
                <PopularSearchTags
                  popularPosts={popularPosts}
                  theme={propTheme || { isDarkMode, siteColor }}
                  onSearchClick={onPopularSearch}
                  color={popularTagsColor}
                  config={{
                    showLabel: true,
                    showCounts: true,
                    showRemainingIndicator: true,
                    enableHoverEffects: true,
                    enableClickFeedback: true,
                    useContextData: true,
                    showEmoji: true,
                    ...propPopularTagsConfig,
                  }}
                />
              </Suspense>
            </motion.div>
          )}
        </motion.div>

        {/* Navigation Arrows */}
        {showNavigationArrows && sliderData.length > 1 && !isMobile && (
          <>
            <motion.button
              onClick={goToPrevious}
              whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.04)' }}
              whileTap={{ scale: 0.95 }}
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.04)',
                background: 'rgba(0,0,0,0.3)',
                backdropFilter: 'blur(12px)',
                color: 'rgba(255,255,255,0.3)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                zIndex: 5,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </motion.button>

            <motion.button
              onClick={goToNext}
              whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.04)' }}
              whileTap={{ scale: 0.95 }}
              style={{
                position: 'absolute',
                right: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.04)',
                background: 'rgba(0,0,0,0.3)',
                backdropFilter: 'blur(12px)',
                color: 'rgba(255,255,255,0.3)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                zIndex: 5,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </motion.button>
          </>
        )}
      </div>

      <style>{`
        .vista-search-input::placeholder {
          color: rgba(255, 255, 255, 0.15);
          font-weight: 300;
        }
        .vista-search-input:focus::placeholder {
          color: transparent;
        }
        @media (max-width: 768px) {
          .vista-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
    </section>
  );
});

HeroSectionVista.displayName = 'HeroSectionVista';

export default HeroSectionVista;