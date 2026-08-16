// components/home/slider/HeroSectionQuantum.tsx
'use client';

import React, { useState, useEffect, useMemo, lazy, Suspense, useCallback, memo, useRef } from 'react';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { getImageUrl, stripHtml } from '@/utils/helpers';
import { motion, AnimatePresence, useScroll, useTransform, type Variants } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { hexToRgba, lightenColor, darkenColor } from '@/lib/colorUtils';
import type { CategoryGroup, Post } from '@/types';
import { PopularSearchTagsConfig } from '@/components/popular/PopularSearchTags';

const PopularSearchTags = lazy(() => import('@/components/popular/PopularSearchTags'));

// ============ Configuration Types ============
export interface HeroSectionQuantumConfig {
  showTitle?: boolean;
  showDescription?: boolean;
  showCTAs?: boolean;
  showSearchBar?: boolean;
  showCategoryFilter?: boolean;
  showPopularTags?: boolean;
  showSearchResultsCount?: boolean;
  showSlideDots?: boolean;
  showNavigationArrows?: boolean;
  showProgressBar?: boolean;
  showParallaxEffect?: boolean;
  showGlowOrbs?: boolean;
  showScanLines?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  popularTagsColor?: 'green' | 'blue' | 'white' | 'auto';
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  maxWidth?: string;
  padding?: string;
}

export const DEFAULT_HERO_QUANTUM_CONFIG: HeroSectionQuantumConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showSlideDots: true,
  showNavigationArrows: true,
  showProgressBar: true,
  showParallaxEffect: true,
  showGlowOrbs: true,
  showScanLines: false,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  popularTagsColor: 'white',
  maxWidth: '1200px',
  padding: '60px 32px',
};

// ============ Props ============
interface HeroSectionQuantumProps {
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
  config?: Partial<HeroSectionQuantumConfig>;
}

// ============================================================
// GLOW ORBS BACKGROUND
// ============================================================
const GlowOrbs = memo(({ 
  siteColor = '#0f3860',
  enabled = true 
}: { 
  siteColor?: string;
  enabled?: boolean;
}) => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!enabled) return null;

  const orbs = useMemo(() => {
    const colors = [
      hexToRgba(siteColor, 0.15),
      hexToRgba(lightenColor(siteColor, 40), 0.12),
      hexToRgba(darkenColor(siteColor, 20), 0.1),
      'rgba(236, 72, 153, 0.08)',
      'rgba(99, 102, 241, 0.08)',
    ];
    const count = isMobile ? 4 : 8;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      size: isMobile ? 150 + Math.random() * 200 : 200 + Math.random() * 400,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 15 + Math.random() * 20,
      delay: Math.random() * 5,
      color: colors[i % colors.length],
    }));
  }, [isMobile, siteColor, enabled]);

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
    }}>
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          animate={{
            x: [`${orb.x}%`, `${orb.x + 15}%`, `${orb.x - 10}%`, `${orb.x}%`],
            y: [`${orb.y}%`, `${orb.y - 20}%`, `${orb.y + 15}%`, `${orb.y}%`],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            width: orb.size,
            height: orb.size,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
            filter: 'blur(60px)',
          }}
        />
      ))}
    </div>
  );
});

GlowOrbs.displayName = 'GlowOrbs';

// ============================================================
// SCAN LINES EFFECT
// ============================================================
const ScanLines = memo(({ enabled = false }: { enabled?: boolean }) => {
  if (!enabled) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 1,
      pointerEvents: 'none',
      overflow: 'hidden',
      opacity: 0.02,
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(255, 255, 255, 0.3) 2px,
            rgba(255, 255, 255, 0.3) 3px
          )
        `,
        backgroundSize: '100% 3px',
      }} />
    </div>
  );
});

ScanLines.displayName = 'ScanLines';

// ============================================================
// MODERN SLIDE DOTS
// ============================================================
const ModernSlideDots = memo(({ 
  total, 
  current, 
  onSelect,
  siteColor = '#0f3860',
  enabled = true
}: { 
  total: number; 
  current: number; 
  onSelect: (index: number) => void;
  siteColor?: string;
  enabled?: boolean;
}) => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!enabled || total <= 1) return null;

  return (
    <div style={{
      display: 'flex',
      gap: isMobile ? '10px' : '16px',
      alignItems: 'center',
      padding: isMobile ? '8px 16px' : '12px 24px',
      borderRadius: '100px',
      background: 'rgba(0, 0, 0, 0.2)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.04)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    }}>
      {Array.from({ length: total }).map((_, index) => (
        <button
          key={index}
          onClick={() => onSelect(index)}
          style={{
            position: 'relative',
            width: index === current ? (isMobile ? '32px' : '48px') : (isMobile ? '8px' : '10px'),
            height: isMobile ? '8px' : '10px',
            borderRadius: '100px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            background: index === current 
              ? `linear-gradient(135deg, ${siteColor}, ${lightenColor(siteColor, 30)})`
              : 'rgba(255, 255, 255, 0.08)',
            boxShadow: index === current 
              ? `0 0 30px ${hexToRgba(siteColor, 0.3)}` 
              : 'none',
          }}
          aria-label={`Go to slide ${index + 1}`}
        >
          {index === current && (
            <motion.div
              style={{
                position: 'absolute',
                top: -3,
                left: -3,
                right: -3,
                bottom: -3,
                borderRadius: '100px',
                border: `2px solid ${hexToRgba(siteColor, 0.2)}`,
              }}
              animate={{
                scale: [1, 1.4, 1],
                opacity: [0.8, 0, 0.8],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          )}
        </button>
      ))}
    </div>
  );
});

ModernSlideDots.displayName = 'ModernSlideDots';

// ============================================================
// GLOW BUTTON
// ============================================================
const GlowButton = memo(({ 
  onClick, 
  children, 
  variant = 'primary',
  icon,
  fullWidth = false,
  siteColor = '#0f3860'
}: { 
  onClick: () => void; 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
  fullWidth?: boolean;
  siteColor?: string;
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isPrimary = variant === 'primary';
  
  return (
    <motion.button
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ 
        scale: isMobile ? 1 : 1.03,
        y: isMobile ? 0 : -3,
      }}
      whileTap={{ scale: 0.95 }}
      style={{
        position: 'relative',
        padding: isMobile ? '14px 28px' : '18px 44px',
        borderRadius: '12px',
        fontSize: isMobile ? 'clamp(0.85rem, 2.5vw, 0.95rem)' : 'clamp(0.95rem, 1vw, 1.05rem)',
        fontWeight: '600',
        border: isPrimary ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
        cursor: 'pointer',
        background: isPrimary 
          ? `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 20)})`
          : 'rgba(255, 255, 255, 0.02)',
        backdropFilter: isPrimary ? 'none' : 'blur(10px)',
        color: '#ffffff',
        letterSpacing: '0.5px',
        transition: 'all 0.3s ease',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        boxShadow: isPrimary 
          ? `0 4px 30px ${hexToRgba(siteColor, 0.2)}`
          : 'none',
        minHeight: isMobile ? '48px' : 'auto',
        width: fullWidth ? '100%' : 'auto',
        fontFamily: 'inherit',
        overflow: 'hidden',
      }}
    >
      {/* Glow effect */}
      {isPrimary && (
        <motion.div
          animate={{
            opacity: isHovered ? 0.6 : 0.2,
            scale: isHovered ? 1.5 : 1,
          }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: `radial-gradient(circle, ${hexToRgba(lightenColor(siteColor, 50), 0.3)} 0%, transparent 70%)`,
            borderRadius: '50%',
            filter: 'blur(40px)',
          }}
        />
      )}
      
      <span style={{ 
        position: 'relative', 
        zIndex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        gap: '10px' 
      }}>
        {icon && <span style={{ display: 'flex' }}>{icon}</span>}
        {children}
      </span>
    </motion.button>
  );
});

GlowButton.displayName = 'GlowButton';

// ============================================================
// 🚀 MAIN HERO SECTION QUANTUM
// ============================================================
const HeroSectionQuantum = memo(({ 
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
}: HeroSectionQuantumProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_HERO_QUANTUM_CONFIG, ...propConfig };
  
  const {
    showTitle = DEFAULT_HERO_QUANTUM_CONFIG.showTitle,
    showDescription = DEFAULT_HERO_QUANTUM_CONFIG.showDescription,
    showCTAs = DEFAULT_HERO_QUANTUM_CONFIG.showCTAs,
    showSearchBar = DEFAULT_HERO_QUANTUM_CONFIG.showSearchBar,
    showCategoryFilter = DEFAULT_HERO_QUANTUM_CONFIG.showCategoryFilter,
    showPopularTags = DEFAULT_HERO_QUANTUM_CONFIG.showPopularTags,
    showSearchResultsCount = DEFAULT_HERO_QUANTUM_CONFIG.showSearchResultsCount,
    showSlideDots = DEFAULT_HERO_QUANTUM_CONFIG.showSlideDots,
    showNavigationArrows = DEFAULT_HERO_QUANTUM_CONFIG.showNavigationArrows,
    showProgressBar = DEFAULT_HERO_QUANTUM_CONFIG.showProgressBar,
    showParallaxEffect = DEFAULT_HERO_QUANTUM_CONFIG.showParallaxEffect,
    showGlowOrbs = DEFAULT_HERO_QUANTUM_CONFIG.showGlowOrbs,
    showScanLines = DEFAULT_HERO_QUANTUM_CONFIG.showScanLines,
    autoPlay = DEFAULT_HERO_QUANTUM_CONFIG.autoPlay,
    autoPlayInterval = DEFAULT_HERO_QUANTUM_CONFIG.autoPlayInterval,
    enableAnimations = DEFAULT_HERO_QUANTUM_CONFIG.enableAnimations,
    maxTitleLength = DEFAULT_HERO_QUANTUM_CONFIG.maxTitleLength,
    maxDescriptionLength = DEFAULT_HERO_QUANTUM_CONFIG.maxDescriptionLength,
    popularTagsColor = DEFAULT_HERO_QUANTUM_CONFIG.popularTagsColor,
    popularTagsConfig: propPopularTagsConfig = {},
    maxWidth = DEFAULT_HERO_QUANTUM_CONFIG.maxWidth,
    padding = DEFAULT_HERO_QUANTUM_CONFIG.padding,
  } = config;

  const params = useParams();
  const { t, locale: contextLocale } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const { siteColor: appSiteColor, isDarkMode } = useAppTheme();
  const { isMobile } = useResponsive();
  
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });
  const [isLoaded, setIsLoaded] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  // Transform scroll for parallax
  const yTransform = useTransform(scrollYProgress, [0, 0.5], [0, -60]);

  // Get site color
  const siteColor = propTheme?.siteColor || appSiteColor || '#0f3860';
  const siteColorDark = darkenColor(siteColor, 30);
  const siteColorLight = lightenColor(siteColor, 30);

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
        .filter(slide => slide.url);
    }
    return [];
  }, [sliders, t, isMobile, maxTitleLength, siteSlug]);

  const categoryOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [{ value: 'All', label: t('hero.allCategories') }];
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

  // Mouse move handler for parallax
  useEffect(() => {
    if (!showParallaxEffect) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [showParallaxEffect]);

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

  const handleReadMoreClick = useCallback(() => {
    const currentSlideData = sliderData[currentSlide];
    if (!currentSlideData) {
      router.push(getLocalizedUrl('/listings'));
      return;
    }
    navigateToPost(currentSlideData);
  }, [currentSlide, sliderData, navigateToPost, router, getLocalizedUrl]);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
    setProgress(0);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  }, [autoPlay]);

  const goToPrevious = useCallback(() => {
    setCurrentSlide((prev: number) => (prev - 1 + sliderData.length) % sliderData.length);
    setProgress(0);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  }, [sliderData.length, autoPlay]);

  const goToNext = useCallback(() => {
    setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
    setProgress(0);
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

  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => setIsFocused(false), []);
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

  // Auto-play with progress bar
  useEffect(() => {
    if (!isAutoPlaying || sliderData.length === 0 || (isHovering && !isMobile)) {
      setProgress(0);
      return;
    }
    
    const interval = setInterval(() => {
      setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
      setProgress(0);
    }, autoPlayInterval);
    
    const progressTimer = setInterval(() => {
      setProgress(prev => Math.min(prev + 0.5, 100));
    }, 30);
    
    return () => {
      clearInterval(interval);
      clearInterval(progressTimer);
    };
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
        minHeight: isMobile ? '400px' : '650px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a14',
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
              background: `conic-gradient(from 0deg, transparent, ${siteColor}, ${siteColorDark}, transparent)`,
              borderRadius: '50%',
              padding: '2px',
            }}
          >
            <div style={{
              width: '100%',
              height: '100%',
              background: '#0a0a14',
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

  // ============ Animation Variants - Maintaining Title & Description Animations ============
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.2,
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        ease: "easeOut" as const
      }
    }
  };

  // Title-specific animation with scale
  const titleVariants: Variants = {
    hidden: { opacity: 0, y: 40, scale: 0.98 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        duration: 0.9,
        delay: 0.3,
        ease: [0.16, 1, 0.3, 1] as const
      }
    }
  };

  // Description-specific animation
  const descVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.7,
        delay: 0.5,
        ease: "easeOut" as const
      }
    }
  };

  // Category badge animation
  const badgeVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        delay: 0.2,
        ease: "easeOut" as const
      }
    }
  };

  // Parallax transform values
  const backgroundTransform = showParallaxEffect && !isMobile
    ? `translate(${(mousePosition.x - 0.5) * 20}px, ${(mousePosition.y - 0.5) * 20}px)`
    : 'none';

  const contentTransform = showParallaxEffect && !isMobile
    ? `translate(${(mousePosition.x - 0.5) * -10}px, ${(mousePosition.y - 0.5) * -10}px)`
    : 'none';

  return (
    <motion.section 
      ref={containerRef}
      className="hero-section-quantum"
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: isMobile ? '100vh' : '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: 0,
        padding: 0,
        width: '100%',
        background: '#0a0a14',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      variants={containerVariants}
      initial="hidden"
      animate={isLoaded ? "visible" : "hidden"}
    >
      {/* ============================================================
          BACKGROUND LAYER
      ============================================================ */}
      <div style={{
        position: 'absolute',
        top: '-5%',
        left: '-5%',
        right: '-5%',
        bottom: '-5%',
        zIndex: 0,
        transform: backgroundTransform,
        transition: 'transform 0.1s ease-out',
      }}>
        {currentBg?.url && (
          <>
            {/* Blurred background layer */}
            <div style={{
              position: 'absolute',
              top: '-10%',
              left: '-10%',
              right: '-10%',
              bottom: '-10%',
              backgroundImage: `url(${currentBg.url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(60px)',
              transform: 'scale(1.1)',
              opacity: 0.1,
            }} />
            
            {/* Main background image with animation */}
            <motion.div
              key={currentSlide}
              initial={{ scale: 1.05, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.6 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: `url(${currentBg.url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'brightness(0.3) saturate(0.6)',
              }}
            />
          </>
        )}
        
        {/* Gradient overlays */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(ellipse at 30% 40%, ${hexToRgba(siteColor, 0.15)} 0%, transparent 60%),
            radial-gradient(ellipse at 70% 60%, rgba(124, 58, 237, 0.1) 0%, transparent 60%),
            radial-gradient(ellipse at 50% 80%, rgba(236, 72, 153, 0.05) 0%, transparent 50%),
            linear-gradient(180deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.6) 100%)
          `,
        }} />
        
        <GlowOrbs siteColor={siteColor} enabled={showGlowOrbs} />
        <ScanLines enabled={showScanLines} />
      </div>

      {/* ============================================================
          PROGRESS BAR
      ============================================================ */}
      {showProgressBar && sliderData.length > 1 && !isMobile && (
        <motion.div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            zIndex: 4,
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <motion.div
            style={{
              height: '100%',
              background: `linear-gradient(90deg, ${siteColor}, ${siteColorLight}, ${siteColor})`,
              width: `${progress}%`,
              boxShadow: `0 0 30px ${hexToRgba(siteColor, 0.3)}`,
            }}
            transition={{ duration: 0.1 }}
          />
        </motion.div>
      )}

      {/* ============================================================
          NAVIGATION ARROWS
      ============================================================ */}
      {showNavigationArrows && sliderData.length > 1 && !isMobile && (
        <>
          <motion.button
            onClick={goToPrevious}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: isHovering ? 0.6 : 0.15, x: 0 }}
            whileHover={{ 
              opacity: 1,
              x: -4,
              background: 'rgba(255, 255, 255, 0.05)',
            }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              left: '24px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.03)',
              background: 'rgba(0, 0, 0, 0.2)',
              backdropFilter: 'blur(20px)',
              color: 'rgba(255, 255, 255, 0.8)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            }}
            aria-label="Previous slide"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </motion.button>
          
          <motion.button
            onClick={goToNext}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: isHovering ? 0.6 : 0.15, x: 0 }}
            whileHover={{ 
              opacity: 1,
              x: 4,
              background: 'rgba(255, 255, 255, 0.05)',
            }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              right: '24px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.03)',
              background: 'rgba(0, 0, 0, 0.2)',
              backdropFilter: 'blur(20px)',
              color: 'rgba(255, 255, 255, 0.8)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            }}
            aria-label="Next slide"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </motion.button>
        </>
      )}

      {/* ============================================================
          SLIDE INDICATORS
      ============================================================ */}
      {showSlideDots && sliderData.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{
            position: 'absolute',
            bottom: isMobile ? '30px' : '40px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 3,
          }}
        >
          <ModernSlideDots
            total={sliderData.length}
            current={currentSlide}
            onSelect={goToSlide}
            siteColor={siteColor}
            enabled={showSlideDots}
          />
        </motion.div>
      )}

      {/* ============================================================
          MAIN CONTENT
      ============================================================ */}
      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: maxWidth,
        padding: isMobile ? '80px 20px 100px' : padding,
        width: '100%',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1.2fr 0.8fr',
        gap: isMobile ? '40px' : '60px',
        alignItems: 'center',
        transform: contentTransform,
        transition: 'transform 0.1s ease-out',
      }}>
        {/* LEFT COLUMN - CONTENT */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}>
          {/* Category badge with animation */}
          {currentBg?.category_name && (
            <motion.div
              variants={badgeVariants}
              style={{
                display: 'inline-block',
                padding: '6px 20px',
                borderRadius: '100px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.04)',
                color: 'rgba(255, 255, 255, 0.3)',
                fontSize: '0.65rem',
                fontWeight: '600',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                width: 'fit-content',
                fontFamily: 'inherit',
              }}
            >
              {currentBg.category_name}
            </motion.div>
          )}

          {/* Title with animation - Maintained */}
          {showTitle && (
            <motion.h1
              key={currentSlide}
              variants={titleVariants}
              style={{
                fontSize: isMobile 
                  ? 'clamp(2.6rem, 12vw, 3.4rem)' 
                  : 'clamp(3.8rem, 4.5vw, 5.2rem)',
                fontWeight: '800',
                margin: 0,
                letterSpacing: isMobile ? '-0.02em' : '-0.03em',
                color: '#ffffff',
                lineHeight: '1.05',
                fontFamily: 'inherit',
                textShadow: '0 4px 60px rgba(0,0,0,0.2)',
              }}
            >
              {currentBg?.title || t('hero.fallbackTitle')}
            </motion.h1>
          )}

          {/* Description with animation - Maintained */}
          {showDescription && (
            <motion.p
              key={currentSlide + '-desc'}
              variants={descVariants}
              style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: isMobile 
                  ? 'clamp(0.95rem, 2.5vw, 1.05rem)' 
                  : 'clamp(1.05rem, 1.2vw, 1.2rem)',
                maxWidth: isMobile ? '100%' : '550px',
                margin: 0,
                lineHeight: isMobile ? '1.7' : '1.8',
                fontWeight: '300',
                letterSpacing: '0.3px',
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
                gap: isMobile ? '12px' : '16px',
                flexWrap: 'wrap',
                marginTop: '8px',
                width: '100%',
              }}
            >
              <GlowButton 
                onClick={handleReadMoreClick}
                icon={!isMobile ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                ) : undefined}
                fullWidth={isMobile}
                siteColor={siteColor}
              >
                {t('hero.viewDetails') || 'Discover More'}
              </GlowButton>
              
              <GlowButton 
                onClick={handleViewCollection}
                variant="secondary"
                icon={!isMobile ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                ) : undefined}
                fullWidth={isMobile}
                siteColor={siteColor}
              >
                {t('hero.viewCollection') || 'Browse All'}
              </GlowButton>
            </motion.div>
          )}
        </div>

        {/* RIGHT COLUMN - SEARCH */}
        <motion.div
          variants={itemVariants}
          style={{
            width: '100%',
          }}
        >
          {/* Search Card */}
          <div style={{
            padding: isMobile ? '24px' : '32px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.02)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.03)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Accent line */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: `linear-gradient(90deg, transparent, ${siteColor}, ${siteColorLight}, transparent)`,
              opacity: 0.3,
            }} />

            {/* Search Bar */}
            {showSearchBar && (
              <>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}>
                  {/* Search Input */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '4px 4px 4px 16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.3) : 'rgba(255, 255, 255, 0.03)'}`,
                    transition: 'all 0.3s ease',
                  }}>
                    <span style={{ 
                      color: isFocused ? siteColor : 'rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      flexShrink: 0,
                      transition: 'color 0.3s ease',
                    }}>
                      <svg width={isMobile ? "18" : "20"} height={isMobile ? "18" : "20"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                      </svg>
                    </span>
                    
                    <input 
                      ref={inputRef}
                      type="text" 
                      placeholder={t('common.searchCriteria')}
                      value={query}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      onKeyPress={handleKeyPress}
                      className="quantum-search-input"
                      style={{
                        flex: '1',
                        border: 'none',
                        outline: 'none',
                        fontSize: isMobile ? '0.95rem' : '1rem',
                        background: 'transparent',
                        padding: '14px 0',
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
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: 'none',
                            color: 'rgba(255, 255, 255, 0.15)',
                            cursor: 'pointer',
                            padding: '8px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                          whileHover={{ background: 'rgba(255, 255, 255, 0.05)' }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Category Filter */}
                  {showCategoryFilter && (
                    <div style={{
                      position: 'relative',
                      width: '100%',
                    }}>
                      <select
                        value={searchCategory}
                        onChange={handleCategoryChange}
                        className="quantum-category-select"
                        style={{
                          padding: '12px 44px 12px 16px',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          appearance: 'none',
                          background: 'rgba(255, 255, 255, 0.02)',
                          fontWeight: '400',
                          outline: 'none',
                          color: 'rgba(255, 255, 255, 0.5)',
                          border: '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '12px',
                          width: '100%',
                          minHeight: '48px',
                          transition: 'all 0.2s ease',
                          fontFamily: 'inherit',
                        }}
                      >
                        {categoryOptions.map(option => (
                          <option key={option.value} value={option.value} style={{ background: '#0a0a14', color: '#fff' }}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <span style={{
                        position: 'absolute',
                        right: '18px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none',
                        fontSize: '0.5rem',
                        opacity: 0.15,
                        color: '#fff',
                      }}>▾</span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Popular Search Tags */}
            {showPopularTags && (
              <div style={{ marginTop: '20px' }}>
                <Suspense fallback={null}>
                  <PopularSearchTags 
                    popularPosts={popularPosts}
                    theme={propTheme || { isDarkMode, siteColor }}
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
              </div>
            )}

            {/* Search Results Count */}
            {showSearchResultsCount && searchResultText && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{
                  marginTop: '16px',
                  fontSize: isMobile ? '0.75rem' : '0.85rem',
                  fontWeight: '300',
                  color: 'rgba(255, 255, 255, 0.1)',
                  letterSpacing: '0.3px',
                  textAlign: 'center',
                }}
              >
                {searchResultText}
              </motion.p>
            )}
          </div>
        </motion.div>
      </div>

      <style>{`
        .quantum-search-input::placeholder {
          color: rgba(255, 255, 255, 0.12);
          font-weight: 300;
        }
        .quantum-search-input:focus::placeholder {
          color: rgba(255, 255, 255, 0.04);
        }
        .quantum-category-select:hover {
          border-color: rgba(255,255,255,0.06);
        }
        .quantum-category-select:focus {
          border-color: ${hexToRgba(siteColor, 0.2)};
        }
        @media (max-width: 768px) {
          .quantum-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
    </motion.section>
  );
});

HeroSectionQuantum.displayName = 'HeroSectionQuantum';

export default HeroSectionQuantum;