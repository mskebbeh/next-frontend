// components/home/slider/HeroSectionCards.tsx
'use client';

import React, { useState, useEffect, useMemo, lazy, Suspense, useCallback, memo, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getImageUrl, stripHtml } from '@/utils/helpers';
import { motion, AnimatePresence, useScroll, useTransform, type Variants } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { getLocalizedPath } from '@/utils/urlUtils';
import { hexToRgba, lightenColor, darkenColor } from '@/lib/colorUtils';
import type { CategoryGroup, Post } from '@/types';
import { PopularSearchTagsConfig } from '@/components/popular/PopularSearchTags';

const PopularSearchTags = lazy(() => import('@/components/popular/PopularSearchTags'));

// ============ Configuration Types ============
export interface HeroSectionCardsConfig {
  showTitle?: boolean;
  showDescription?: boolean;
  showCTAs?: boolean;
  showSearchBar?: boolean;
  showCategoryFilter?: boolean;
  showPopularTags?: boolean;
  showSearchResultsCount?: boolean;
  showSlideDots?: boolean;
  showNavigationArrows?: boolean;
  showCardIndicators?: boolean;
  showGradientOverlay?: boolean;
  showCardBadges?: boolean;
  showCardMeta?: boolean;
  showCardProgress?: boolean;
  showViewAll?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  popularTagsColor?: 'green' | 'blue' | 'white' | 'auto';
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  cardStyle?: 'modern' | 'minimal' | 'bold' | 'elegant';
  cardsPerView?: number;
  maxWidth?: string;
  padding?: string;
}

export const DEFAULT_HERO_CARDS_CONFIG: HeroSectionCardsConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showSlideDots: true,
  showNavigationArrows: true,
  showCardIndicators: true,
  showGradientOverlay: true,
  showCardBadges: true,
  showCardMeta: true,
  showCardProgress: true,
  showViewAll: true,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  maxTitleLength: 40,
  maxDescriptionLength: 100,
  popularTagsColor: 'auto',
  cardStyle: 'modern',
  cardsPerView: 3,
  maxWidth: '1400px',
  padding: '40px 24px',
};

// ============ Props ============
interface HeroSectionCardsProps {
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
  config?: Partial<HeroSectionCardsConfig>;
}

// ============================================================
// 🎴 CARD PROGRESS INDICATOR
// ============================================================
const CardProgress = memo(({ 
  current = 1,
  total = 1,
  siteColor = '#0f3860'
}: { 
  current?: number;
  total?: number;
  siteColor?: string;
}) => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    }}>
      <span style={{
        fontSize: '0.75rem',
        fontWeight: '600',
        color: 'rgba(255,255,255,0.4)',
        letterSpacing: '1px',
      }}>
        {String(current).padStart(2, '0')}/{String(total).padStart(2, '0')}
      </span>
      <div style={{
        width: '80px',
        height: '2px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '2px',
        overflow: 'hidden',
      }}>
        <motion.div
          animate={{
            width: `${(current / total) * 100}%`,
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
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

CardProgress.displayName = 'CardProgress';

// ============================================================
// 🎴 FEATURED CARD
// ============================================================
const FeaturedCard = memo(({ 
  slide,
  index,
  isActive,
  siteColor,
  siteColorLight,
  onClick,
  isMobile,
  showCardBadges = true,
  showCardMeta = true,
  cardStyle = 'modern',
}: {
  slide: any;
  index: number;
  isActive: boolean;
  siteColor: string;
  siteColorLight: string;
  onClick: () => void;
  isMobile: boolean;
  showCardBadges?: boolean;
  showCardMeta?: boolean;
  cardStyle?: string;
}) => {
  // Get card border radius
  const getCardRadius = () => {
    switch(cardStyle) {
      case 'minimal': return '4px';
      case 'bold': return '0px';
      case 'elegant': return '16px';
      default: return '12px';
    }
  };

  const cardRadius = getCardRadius();

  return (
    <motion.div
      initial={false}
      animate={{
        scale: isActive ? 1 : 0.95,
        opacity: isActive ? 1 : 0.4,
        y: isActive ? 0 : 20,
        zIndex: isActive ? 10 : 1,
      }}
      transition={{
        duration: 0.6,
        ease: "easeOut",
        scale: { type: "spring", stiffness: 300, damping: 30 }
      }}
      whileHover={{
        scale: isActive ? 1.02 : 0.95,
        y: isActive ? -8 : 20,
        transition: { duration: 0.3 }
      }}
      onClick={onClick}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        cursor: 'pointer',
        borderRadius: cardRadius,
        overflow: 'hidden',
        background: '#0a0a0f',
        boxShadow: isActive 
          ? `0 20px 80px ${hexToRgba(siteColor, 0.15)}`
          : '0 10px 40px rgba(0,0,0,0.2)',
        transition: 'box-shadow 0.5s ease',
      }}
    >
      {/* Card Image */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `url(${slide.url})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        filter: isActive ? 'brightness(0.5)' : 'brightness(0.3)',
        transition: 'filter 0.6s ease',
      }} />

      {/* Gradient Overlay */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '70%',
        background: `linear-gradient(to top, ${hexToRgba('#0a0a0f', 0.95)} 0%, ${hexToRgba('#0a0a0f', 0.3)} 60%, transparent 100%)`,
      }} />

      {/* Card Badge */}
      {showCardBadges && slide.category_name && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : -20 }}
          transition={{ delay: isActive ? 0.2 : 0 }}
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 2,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '4px',
            background: hexToRgba(siteColor, 0.2),
            backdropFilter: 'blur(10px)',
            border: `1px solid ${hexToRgba(siteColor, 0.1)}`,
          }}
        >
          <span style={{
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            background: siteColor,
          }} />
          <span style={{
            fontSize: '0.6rem',
            fontWeight: '600',
            color: siteColor,
            letterSpacing: '1px',
            textTransform: 'uppercase',
          }}>
            {slide.category_name}
          </span>
        </motion.div>
      )}

      {/* Card Content */}
      <div style={{
        position: 'absolute',
        bottom: '30px',
        left: '30px',
        right: '30px',
        zIndex: 2,
      }}>
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: isActive ? 1 : 0.3,
            y: isActive ? 0 : 20
          }}
          transition={{ delay: isActive ? 0.15 : 0 }}
          style={{
            fontSize: isMobile ? '1.2rem' : '1.8rem',
            fontWeight: '700',
            color: '#ffffff',
            margin: '0 0 8px 0',
            lineHeight: '1.2',
            textShadow: '0 2px 20px rgba(0,0,0,0.3)',
          }}
        >
          {slide.title}
        </motion.h3>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: isActive ? 0.6 : 0.2,
            y: isActive ? 0 : 20
          }}
          transition={{ delay: isActive ? 0.25 : 0 }}
          style={{
            fontSize: isMobile ? '0.8rem' : '0.95rem',
            color: '#ffffff',
            margin: '0 0 16px 0',
            lineHeight: '1.5',
            fontWeight: '300',
            opacity: 0.6,
          }}
        >
          {slide.description}
        </motion.p>

        {showCardMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isActive ? 1 : 0 }}
            transition={{ delay: isActive ? 0.35 : 0 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontSize: '0.7rem',
              color: 'rgba(255,255,255,0.3)',
            }}
          >
            <span>📅 {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            <span>⏱ {Math.floor(3 + Math.random() * 5)} min read</span>
            <span>👁 1.2k views</span>
          </motion.div>
        )}

        {/* Explore Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: isActive ? 1 : 0,
            scale: isActive ? 1 : 0.8
          }}
          transition={{ delay: isActive ? 0.4 : 0 }}
          style={{
            marginTop: '16px',
          }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '4px',
            background: siteColor,
            color: '#ffffff',
            fontSize: '0.75rem',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: `0 4px 20px ${hexToRgba(siteColor, 0.3)}`,
          }}>
            Explore
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </motion.div>
      </div>

      {/* Card Number Indicator */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 2,
        fontSize: '0.6rem',
        fontWeight: '600',
        color: 'rgba(255,255,255,0.1)',
        letterSpacing: '2px',
      }}>
        #{String(index + 1).padStart(2, '0')}
      </div>
    </motion.div>
  );
});

FeaturedCard.displayName = 'FeaturedCard';

// ============================================================
// 🚀 CARDS HERO SECTION
// ============================================================
const HeroSectionCards = memo(({ 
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
}: HeroSectionCardsProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_HERO_CARDS_CONFIG, ...propConfig };
  
  const {
    showTitle = DEFAULT_HERO_CARDS_CONFIG.showTitle,
    showDescription = DEFAULT_HERO_CARDS_CONFIG.showDescription,
    showCTAs = DEFAULT_HERO_CARDS_CONFIG.showCTAs,
    showSearchBar = DEFAULT_HERO_CARDS_CONFIG.showSearchBar,
    showCategoryFilter = DEFAULT_HERO_CARDS_CONFIG.showCategoryFilter,
    showPopularTags = DEFAULT_HERO_CARDS_CONFIG.showPopularTags,
    showSearchResultsCount = DEFAULT_HERO_CARDS_CONFIG.showSearchResultsCount,
    showSlideDots = DEFAULT_HERO_CARDS_CONFIG.showSlideDots,
    showNavigationArrows = DEFAULT_HERO_CARDS_CONFIG.showNavigationArrows,
    showCardIndicators = DEFAULT_HERO_CARDS_CONFIG.showCardIndicators,
    showGradientOverlay = DEFAULT_HERO_CARDS_CONFIG.showGradientOverlay,
    showCardBadges = DEFAULT_HERO_CARDS_CONFIG.showCardBadges,
    showCardMeta = DEFAULT_HERO_CARDS_CONFIG.showCardMeta,
    showCardProgress = DEFAULT_HERO_CARDS_CONFIG.showCardProgress,
    showViewAll = DEFAULT_HERO_CARDS_CONFIG.showViewAll,
    autoPlay = DEFAULT_HERO_CARDS_CONFIG.autoPlay,
    autoPlayInterval = DEFAULT_HERO_CARDS_CONFIG.autoPlayInterval,
    enableAnimations = DEFAULT_HERO_CARDS_CONFIG.enableAnimations,
    maxTitleLength = DEFAULT_HERO_CARDS_CONFIG.maxTitleLength,
    maxDescriptionLength = DEFAULT_HERO_CARDS_CONFIG.maxDescriptionLength,
    popularTagsColor = DEFAULT_HERO_CARDS_CONFIG.popularTagsColor,
    popularTagsConfig: propPopularTagsConfig = {},
    cardStyle = DEFAULT_HERO_CARDS_CONFIG.cardStyle,
    cardsPerView = DEFAULT_HERO_CARDS_CONFIG.cardsPerView,
    maxWidth = DEFAULT_HERO_CARDS_CONFIG.maxWidth,
    padding = DEFAULT_HERO_CARDS_CONFIG.padding,
  } = config;

  const { t, locale: contextLocale } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const { siteColor: appSiteColor, isDarkMode } = useAppTheme();
  const { isMobile } = useResponsive();
  
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);
  const [isHovering, setIsHovering] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  // Get site color
  const siteColor = propTheme?.siteColor || appSiteColor || '#0f3860';
  const siteColorLight = lightenColor(siteColor, 40);
  const siteColorDark = darkenColor(siteColor, 30);

  // Get site slug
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

  const truncateTitle = useCallback((text: string, maxLength: number = 25): string => {
    if (!text) return '';
    return text.length <= maxLength ? text : text.substring(0, maxLength) + '...';
  }, []);
  
  const sliderData = useMemo(() => {
    if (sliders?.length > 0) {
      return sliders
        .map((slider: any) => ({
          id: slider.id,
          post_id: slider.post_id,
          url: getImageUrl(slider.image || null, 'slider'),
          alt: slider.title || 'Slider image',
          title: slider.title ? truncateTitle(slider.title, isMobile ? 20 : maxTitleLength) : t('hero.fallbackTitle'),
          description: slider.description ? stripHtml(slider.description) : t('hero.fallbackDescription'),
          link: slider.link || null,
          category_slug: slider.category_slug || null,
          tag_slug: slider.tag_slug || null,
          post_slug: slider.post_slug || null,
          category_name: slider.category_name || null,
          tag_name: slider.tag_name || null,
          site_slug: slider.site_slug || siteSlug,
        }))
        .filter(slide => slide.url);
    }
    return [];
  }, [sliders, t, isMobile, maxTitleLength, siteSlug, truncateTitle]);

  const categoryOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [{ value: 'All', label: t('hero.allCategories') || 'All Categories' }];
    categories.forEach((cat: CategoryGroup) => {
      if (cat.category) {
        options.push({ 
          value: cat.category.slug || cat.category.id.toString(), 
          label: cat.category.name 
        });
      }
    });
    return options;
  }, [categories, t]);

  const currentBg = useMemo(() => sliderData[currentSlide] || sliderData[0], [sliderData, currentSlide]);

  // Set loaded state
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // ============================================================
  // NAVIGATION
  // ============================================================
  const navigateToPost = useCallback(async (sliderItem: any) => {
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
        const matchingPost = popularPosts.find(p => p.id === sliderItem.post_id);
        if (matchingPost) {
          if (matchingPost.full_link) {
            await router.push(matchingPost.full_link);
            return;
          }
          
          const categorySlug = matchingPost.categorySlug || matchingPost._category?.slug || matchingPost.categories?.[0]?.slug || '';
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
        const matchingPost = popularPosts.find(post => {
          const postTitle = post.title?.toLowerCase() || '';
          return postTitle.includes(slideTitle) || slideTitle.includes(postTitle);
        });
        
        if (matchingPost) {
          if (matchingPost.full_link) {
            await router.push(matchingPost.full_link);
            return;
          }
          
          const categorySlug = matchingPost.categorySlug || matchingPost._category?.slug || matchingPost.categories?.[0]?.slug || '';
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
  }, [router, contextLocale, getLocalizedUrl, popularPosts, onReadMoreClick, siteSlug]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleCardClick = useCallback((index: number) => {
    if (index === currentSlide) {
      // If same card, navigate to post
      const slideData = sliderData[currentSlide];
      if (slideData) {
        navigateToPost(slideData);
      }
    } else {
      // Go to that slide
      goToSlide(index);
    }
  }, [currentSlide, sliderData, navigateToPost]);

  const handleReadMoreClick = useCallback(() => {
    const currentSlideData = sliderData[currentSlide];
    if (!currentSlideData) {
      router.push(getLocalizedUrl('/listings'));
      return;
    }
    navigateToPost(currentSlideData);
  }, [currentSlide, sliderData, navigateToPost, router, getLocalizedUrl]);

  const goToSlide = useCallback((index: number) => {
    if (index === currentSlide) return;
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  }, [currentSlide, autoPlay]);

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

  const handleMouseEnter = useCallback(() => {
    if (!isMobile) {
      setIsAutoPlaying(false);
      setIsHovering(true);
    }
  }, [isMobile]);
  
  const handleMouseLeave = useCallback(() => {
    if (!isMobile) {
      setIsAutoPlaying(autoPlay);
      setIsHovering(false);
    }
  }, [isMobile, autoPlay]);

  const handleCategoryChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setSearchCategory(e.target.value);
  }, [setSearchCategory]);

  const handleFocus = useCallback(() => {}, []);
  const handleBlur = useCallback(() => {}, []);
  const handleClearQuery = useCallback(() => setQuery(''), [setQuery]);

  const handleViewCollection = useCallback(() => {
    const url = getLocalizedUrl('/listings');
    if (pathname === '/listings' || pathname === `/${contextLocale}/listings`) {
      router.push(url);
      setTimeout(() => router.refresh(), 100);
    } else {
      router.push(url);
    }
  }, [router, pathname, contextLocale, getLocalizedUrl]);

  const handlePopularSearch = useCallback((term: string) => {
    onPopularSearch(term);
  }, [onPopularSearch]);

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

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  }, [handleSearch]);

  const searchResultText = useMemo(() => {
    if (!isLoading && !isError && query) {
      return t('hero.found_results', { 
        count: searchResults.length, 
        query: query,
        plural: searchResults.length !== 1 ? 's' : ''
      });
    }
    return '';
  }, [isLoading, isError, query, searchResults.length, t]);

  // Auto-play
  useEffect(() => {
    if (!isAutoPlaying || sliderData.length === 0 || (isHovering && !isMobile)) {
      return;
    }
    
    const interval = setInterval(() => {
      setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
    }, autoPlayInterval);
    
    return () => clearInterval(interval);
  }, [isAutoPlaying, sliderData.length, isHovering, isMobile, autoPlayInterval]);

  // If no sliders and not loading, return null
  if (!slidersLoading && sliderData.length === 0) {
    return null;
  }

  // Loading state
  if (slidersLoading) {
    return (
      <section style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: isMobile ? '500px' : '700px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a0f',
      }}>
        <div style={{ textAlign: 'center' }}>
          <motion.div
            animate={{ 
              rotate: 360,
              scale: [1, 1.1, 1],
            }}
            transition={{ 
              rotate: { duration: 2, repeat: Infinity, ease: 'linear' },
              scale: { duration: 1, repeat: Infinity, ease: 'easeInOut' }
            }}
            style={{
              width: isMobile ? '40px' : '60px',
              height: isMobile ? '40px' : '60px',
              margin: '0 auto 16px',
              background: `conic-gradient(from 0deg, transparent, ${siteColor}, ${siteColorLight}, transparent)`,
              borderRadius: '50%',
              padding: '2px',
            }}
          >
            <div style={{
              width: '100%',
              height: '100%',
              background: '#0a0a0f',
              borderRadius: '50%',
            }} />
          </motion.div>
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ 
              color: 'rgba(255,255,255,0.5)', 
              fontSize: isMobile ? '0.75rem' : '0.9rem', 
              fontWeight: '300' 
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
        staggerChildren: 0.08,
        delayChildren: 0.2,
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        ease: "easeOut" as const
      }
    }
  };

  // Calculate visible cards - FIXED with default values
  const totalSlides = sliderData?.length ?? 0;
  const cardsPerViewValue = cardsPerView ?? 3;
  const visibleCards = Math.min(isMobile ? 1 : cardsPerViewValue, totalSlides);

  return (
    <motion.section 
      ref={containerRef}
      style={{
        position: 'relative',
        overflow: 'hidden',
        margin: 0,
        padding: 0,
        width: '100%',
        minHeight: isMobile ? '100vh' : '90vh',
        background: '#0a0a0f',
        display: 'flex',
        alignItems: 'center',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* ============================================================
          BACKGROUND
      ============================================================ */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        overflow: 'hidden',
      }}>
        {/* Abstract background */}
        <div style={{
          position: 'absolute',
          top: '-30%',
          right: '-20%',
          width: '60%',
          height: '80%',
          background: `radial-gradient(ellipse, ${hexToRgba(siteColor, 0.05)} 0%, transparent 70%)`,
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-20%',
          width: '50%',
          height: '70%',
          background: `radial-gradient(ellipse, ${hexToRgba(siteColor, 0.03)} 0%, transparent 70%)`,
          borderRadius: '50%',
        }} />
        
        {/* Subtle grid */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.005) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.005) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          pointerEvents: 'none',
        }} />
      </div>

      {/* ============================================================
          CONTENT
      ============================================================ */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        width: '100%',
        maxWidth: maxWidth,
        margin: '0 auto',
        padding: padding,
      }}>
        {/* Header Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isLoaded ? "visible" : "hidden"}
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: isMobile ? '32px' : '60px',
            alignItems: 'start',
            marginBottom: isMobile ? '40px' : '60px',
          }}
        >
          {/* Left - Title & Description */}
          <motion.div variants={itemVariants}>
            {showTitle && (
              <motion.h1
                variants={itemVariants}
                style={{
                  fontSize: isMobile 
                    ? 'clamp(2rem, 8vw, 2.8rem)' 
                    : 'clamp(3.5rem, 4vw, 5rem)',
                  fontWeight: '800',
                  margin: '0 0 12px 0',
                  letterSpacing: isMobile ? '-0.02em' : '-0.03em',
                  color: '#ffffff',
                  lineHeight: '1.05',
                  fontFamily: 'inherit',
                }}
              >
                {t('hero.title') || 'Featured Stories'}
              </motion.h1>
            )}

            {showDescription && (
              <motion.p
                variants={itemVariants}
                style={{
                  color: 'rgba(255,255,255,0.4)',
                  fontSize: isMobile ? '0.95rem' : '1.1rem',
                  maxWidth: isMobile ? '100%' : '450px',
                  margin: '0',
                  lineHeight: '1.7',
                  fontWeight: '300',
                  fontFamily: 'inherit',
                }}
              >
                {t('hero.description') || 'Discover our curated collection of featured articles and stories'}
              </motion.p>
            )}
          </motion.div>

          {/* Right - Search & Filters */}
          <motion.div variants={itemVariants}>
            {showSearchBar && (
              <div style={{
                width: '100%',
                padding: isMobile ? '16px' : '20px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.03)',
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 4px 4px 14px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.03)',
                }}>
                  <span style={{ 
                    color: 'rgba(255,255,255,0.15)',
                    display: 'flex',
                    flexShrink: 0,
                  }}>
                    <svg width={isMobile ? "16" : "18"} height={isMobile ? "16" : "18"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                    </svg>
                  </span>
                  
                  <input 
                    ref={inputRef}
                    type="text" 
                    placeholder="Search articles..."
                    value={query}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="cards-search-input"
                    style={{
                      flex: '1',
                      border: 'none',
                      outline: 'none',
                      fontSize: isMobile ? '0.85rem' : '0.9rem',
                      background: 'transparent',
                      padding: '8px 0',
                      color: '#ffffff',
                      fontWeight: '400',
                      minWidth: '0',
                      fontFamily: 'inherit',
                    }}
                  />
                  
                  <AnimatePresence>
                    {query && (
                      <motion.button 
                        onClick={handleClearQuery}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'rgba(255,255,255,0.2)',
                          cursor: 'pointer',
                          padding: '4px',
                          borderRadius: '50%',
                          flexShrink: 0,
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <motion.button
                    onClick={handleSearch}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      padding: '6px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      cursor: 'pointer',
                      background: siteColor,
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      flexShrink: 0,
                      transition: 'all 0.3s ease',
                      boxShadow: `0 4px 20px ${hexToRgba(siteColor, 0.2)}`,
                      fontFamily: 'inherit',
                    }}
                  >
                    Go
                  </motion.button>
                </div>

                {showCategoryFilter && (
                  <div style={{
                    marginTop: '10px',
                    position: 'relative',
                  }}>
                    <select
                      value={searchCategory}
                      onChange={handleCategoryChange}
                      style={{
                        padding: '6px 36px 6px 12px',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                        appearance: 'none',
                        background: 'rgba(255,255,255,0.02)',
                        fontWeight: '400',
                        outline: 'none',
                        color: 'rgba(255,255,255,0.4)',
                        border: '1px solid rgba(255,255,255,0.03)',
                        borderRadius: '8px',
                        width: '100%',
                        minHeight: '32px',
                        transition: 'all 0.2s ease',
                        fontFamily: 'inherit',
                      }}
                    >
                      {categoryOptions.map(option => (
                        <option key={option.value} value={option.value} style={{ background: '#0a0a0f', color: '#fff' }}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <span style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                      fontSize: '0.4rem',
                      opacity: 0.2,
                      color: '#fff',
                    }}>▾</span>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Cards Carousel */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isLoaded ? "visible" : "hidden"}
          style={{
            position: 'relative',
            width: '100%',
            height: isMobile ? '460px' : '520px',
          }}
        >
          {/* Card Stack */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: '100%',
          }}>
            {sliderData.map((slide, index) => {
              // Calculate if card is visible (within range of current slide)
              const isVisible = index >= currentSlide && index < currentSlide + visibleCards;
              const isActive = index === currentSlide;
              
              // Calculate position offset for stacked cards
              let offsetX = 0;
              let offsetY = 0;
              let scale = 1;
              let opacity = 1;
              
              if (!isVisible) {
                opacity = 0;
              } else {
                const position = index - currentSlide;
                offsetX = position * (isMobile ? 20 : 30);
                offsetY = position * (isMobile ? 8 : 12);
                scale = 1 - (position * 0.03);
                opacity = 1 - (position * 0.15);
              }

              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    x: offsetX,
                    y: offsetY,
                    scale: scale,
                    opacity: opacity,
                    zIndex: sliderData.length - index,
                  }}
                  transition={{
                    duration: 0.5,
                    ease: "easeOut",
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    pointerEvents: isActive ? 'auto' : 'none',
                  }}
                >
                  <FeaturedCard
                    slide={slide}
                    index={index}
                    isActive={isActive}
                    siteColor={siteColor}
                    siteColorLight={siteColorLight}
                    onClick={() => handleCardClick(index)}
                    isMobile={isMobile}
                    showCardBadges={showCardBadges ?? true}
                    showCardMeta={showCardMeta ?? true}
                    cardStyle={cardStyle}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div style={{
            position: 'absolute',
            bottom: isMobile ? '-20px' : '-30px',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: isMobile ? '0' : '0 4px',
          }}>
            {/* Progress Indicator */}
            {showCardProgress && (
              <CardProgress
                current={currentSlide + 1}
                total={sliderData.length}
                siteColor={siteColor}
              />
            )}

            {/* Navigation Arrows */}
            {showNavigationArrows && sliderData.length > visibleCards && (
              <div style={{
                display: 'flex',
                gap: '8px',
              }}>
                <motion.button
                  onClick={goToPrevious}
                  whileHover={{ scale: 1.05, background: hexToRgba(siteColor, 0.15) }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.02)',
                    color: 'rgba(255,255,255,0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </motion.button>
                
                <motion.button
                  onClick={goToNext}
                  whileHover={{ scale: 1.05, background: hexToRgba(siteColor, 0.15) }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.02)',
                    color: 'rgba(255,255,255,0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Popular Tags */}
        {showPopularTags && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              marginTop: isMobile ? '60px' : '80px',
              padding: '16px 20px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.03)',
            }}
          >
            <Suspense fallback={null}>
              <PopularSearchTags 
                popularPosts={popularPosts}
                theme={propTheme || { isDarkMode: true, siteColor }}
                onSearchClick={handlePopularSearch}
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

        {/* View All Link */}
        {showViewAll && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              marginTop: '20px',
              textAlign: 'center',
            }}
          >
            <motion.button
              onClick={handleViewCollection}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.2)',
                fontSize: '0.8rem',
                cursor: 'pointer',
                padding: '8px 16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
                fontFamily: 'inherit',
              }}
            >
              View all articles
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.button>
          </motion.div>
        )}

        {/* Search Results Count */}
        {showSearchResultsCount && searchResultText && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{
              marginTop: '12px',
              fontSize: isMobile ? '0.7rem' : '0.75rem',
              fontWeight: '300',
              color: 'rgba(255,255,255,0.05)',
              letterSpacing: '0.3px',
              textAlign: 'center',
            }}
          >
            {searchResultText}
          </motion.p>
        )}
      </div>

      <style>{`
        .cards-search-input::placeholder {
          color: rgba(255, 255, 255, 0.15);
          font-weight: 300;
        }
        .cards-search-input:focus::placeholder {
          color: transparent;
        }
        @media (max-width: 768px) {
          .cards-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
    </motion.section>
  );
});

HeroSectionCards.displayName = 'HeroSectionCards';

export default HeroSectionCards;