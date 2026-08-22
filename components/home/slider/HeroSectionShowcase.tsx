// components/home/slider/HeroSectionShowcase.tsx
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
export interface HeroSectionShowcaseConfig {
  showTitle?: boolean;
  showDescription?: boolean;
  showCTAs?: boolean;
  showSearchBar?: boolean;
  showCategoryFilter?: boolean;
  showPopularTags?: boolean;
  showSearchResultsCount?: boolean;
  showSlideDots?: boolean;
  showNavigationArrows?: boolean;
  showFloatingElements?: boolean;
  showGradientOverlay?: boolean;
  showGlassmorphism?: boolean;
  showContentOverlay?: boolean;
  contentOverlayOpacity?: number;
  contentOverlayColor?: string;
  imageFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  popularTagsColor?: 'green' | 'blue' | 'white' | 'auto';
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  layoutStyle?: 'split' | 'overlay' | 'minimal';
  maxWidth?: string;
  padding?: string;
}

export const DEFAULT_HERO_SHOWCASE_CONFIG: HeroSectionShowcaseConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showSlideDots: true,
  showNavigationArrows: true,
  showFloatingElements: true,
  showGradientOverlay: true,
  showGlassmorphism: true,
  showContentOverlay: true,
  contentOverlayOpacity: 0.85,
  contentOverlayColor: '#0a0a14',
  imageFit: 'fill',
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  popularTagsColor: 'auto',
  layoutStyle: 'split',
  maxWidth: '1400px',
  padding: '40px 24px',
};

// ============ Props ============
interface HeroSectionShowcaseProps {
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
  config?: Partial<HeroSectionShowcaseConfig>;
}

// ============================================================
// 🌟 FLOATING ELEMENTS - Optimized
// ============================================================
const FloatingElements = memo(({ 
  siteColor = '#0f3860',
  count = 8,
  isMobile = false
}: { 
  siteColor?: string;
  count?: number;
  isMobile?: boolean;
}) => {
  const elements = useMemo(() => {
    const actualCount = isMobile ? Math.floor(count / 2) : count;
    const shapes = ['circle', 'square', 'ring', 'dot'];
    return Array.from({ length: actualCount }, (_, i) => ({
      id: i,
      shape: shapes[i % shapes.length],
      size: 8 + Math.random() * 24,
      x: 5 + Math.random() * 90,
      y: 5 + Math.random() * 90,
      duration: 12 + Math.random() * 18,
      delay: Math.random() * 4,
      opacity: 0.1 + Math.random() * 0.2,
    }));
  }, [isMobile, count]);

  const renderShape = useCallback((element: typeof elements[0]) => {
    const color = hexToRgba(siteColor, element.opacity);
    
    switch(element.shape) {
      case 'circle':
        return <circle cx="50%" cy="50%" r="50%" fill={color} />;
      case 'square':
        return <rect x="10%" y="10%" width="80%" height="80%" fill={color} />;
      case 'ring':
        return <circle cx="50%" cy="50%" r="40%" fill="none" stroke={color} strokeWidth="1.5" />;
      case 'dot':
        return <circle cx="50%" cy="50%" r="20%" fill={color} />;
      default:
        return <circle cx="50%" cy="50%" r="50%" fill={color} />;
    }
  }, [siteColor]);

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: 1,
    }}>
      {elements.map((element) => (
        <motion.div
          key={element.id}
          style={{
            position: 'absolute',
            left: `${element.x}%`,
            top: `${element.y}%`,
            width: `${element.size}px`,
            height: `${element.size}px`,
            transform: 'translate(-50%, -50%)',
          }}
          animate={{
            y: [0, -20, 0, 20, 0],
            x: [0, 15, 0, -15, 0],
            rotate: [0, 45, 0, -45, 0],
            scale: [1, 1.1, 1, 0.9, 1],
          }}
          transition={{
            duration: element.duration,
            delay: element.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 100 100">
            {renderShape(element)}
          </svg>
        </motion.div>
      ))}
    </div>
  );
});

FloatingElements.displayName = 'FloatingElements';

// ============================================================
// 🎯 GLASS CARD SLIDE - Optimized with Content Overlay Opacity
// ============================================================
const GlassSlide = memo(({ 
  slide,
  isActive,
  index,
  siteColor,
  onExplore,
  isMobile,
  showContentOverlay = true,
  contentOverlayOpacity = 0.85,
  contentOverlayColor = '#0a0a14',
  imageFit = 'contain',
}: {
  slide: any;
  isActive: boolean;
  index: number;
  siteColor: string;
  onExplore: (slide: any) => void;
  isMobile: boolean;
  showContentOverlay?: boolean;
  contentOverlayOpacity?: number;
  contentOverlayColor?: string;
  imageFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
}) => {
  return (
    <motion.div
      initial={false}
      animate={{
        scale: isActive ? 1 : 0.92,
        opacity: isActive ? 1 : 0.3,
        y: isActive ? 0 : 20,
        zIndex: isActive ? 10 : 1,
      }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
        type: "spring",
        stiffness: 350,
        damping: 30,
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: '20px',
        overflow: 'hidden',
        background: 'rgba(255,255,255,0.02)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${isActive ? hexToRgba(siteColor, 0.3) : 'rgba(255,255,255,0.03)'}`,
        boxShadow: isActive 
          ? `0 30px 80px rgba(0,0,0,0.4), 0 0 0 1px ${hexToRgba(siteColor, 0.1)}`
          : '0 10px 40px rgba(0,0,0,0.2)',
        cursor: isActive ? 'default' : 'pointer',
      }}
      onClick={() => !isActive && onExplore(slide)}
    >
      {/* Background Image - Using img tag for better control */}
      {slide.url && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          backgroundColor: contentOverlayColor || '#0a0a14',
        }}>
          <img
            src={slide.url}
            alt={slide.alt || 'Slide image'}
            style={{
              width: '100%',
              height: '100%',
              objectFit: imageFit === 'fill' ? 'fill' : 'contain',
              objectPosition: 'center',
              opacity: isActive ? 1 : 0.2,
              transition: 'opacity 0.5s ease',
              display: 'block',
            }}
          />
        </div>
      )}

      {/* Dark Background Base - Always present for text readability */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `linear-gradient(to bottom, 
          ${hexToRgba(contentOverlayColor, 0.1)} 0%, 
          ${hexToRgba(contentOverlayColor, 0.4)} 30%,
          ${hexToRgba(contentOverlayColor, contentOverlayOpacity)} 60%,
          ${hexToRgba(contentOverlayColor, contentOverlayOpacity + 0.1)} 100%
        )`,
        opacity: 1,
        transition: 'opacity 0.5s ease',
        pointerEvents: 'none',
      }} />

      {/* Gradient Overlay - Enhanced for better text readability */}
      {showContentOverlay && (
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '75%',
          background: `
            linear-gradient(to top, 
              ${hexToRgba(contentOverlayColor, contentOverlayOpacity + 0.1)} 0%, 
              ${hexToRgba(contentOverlayColor, contentOverlayOpacity * 0.9)} 30%,
              ${hexToRgba(contentOverlayColor, contentOverlayOpacity * 0.6)} 55%,
              ${hexToRgba(contentOverlayColor, contentOverlayOpacity * 0.2)} 80%,
              transparent 100%
            )
          `,
          pointerEvents: 'none',
        }} />
      )}

      {/* Content - Only show if overlay is enabled */}
      {showContentOverlay && (
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: isMobile ? '24px' : '32px',
          zIndex: 2,
        }}>
          {/* Category Badge */}
          {slide.category_name && (
            <div style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: '100px',
              background: hexToRgba(siteColor, 0.25),
              border: `1px solid ${hexToRgba(siteColor, 0.15)}`,
              fontSize: '0.6rem',
              fontWeight: '600',
              color: siteColor,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}>
              {slide.category_name}
            </div>
          )}

          <motion.h3
            animate={{
              fontSize: isActive ? (isMobile ? '1.2rem' : '1.6rem') : (isMobile ? '1rem' : '1.2rem'),
              opacity: isActive ? 1 : 0.4,
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontWeight: '700',
              margin: '0 0 6px 0',
              lineHeight: '1.2',
              color: '#ffffff',
              letterSpacing: '-0.01em',
              textShadow: '0 2px 20px rgba(0,0,0,0.5)',
            }}
          >
            {slide.title || 'Untitled'}
          </motion.h3>

          <motion.p
            animate={{
              opacity: isActive ? 0.85 : 0,
              height: isActive ? 'auto' : '0',
              marginBottom: isActive ? '16px' : '0',
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontSize: isMobile ? '0.8rem' : '0.9rem',
              color: 'rgba(255,255,255,0.85)',
              lineHeight: '1.5',
              overflow: 'hidden',
              maxHeight: isActive ? '60px' : '0',
              textShadow: '0 1px 10px rgba(0,0,0,0.3)',
            }}
          >
            {slide.description || ''}
          </motion.p>

          {/* Explore Button - Only show if overlay is enabled */}
          {isActive && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={(e) => {
                e.stopPropagation();
                onExplore(slide);
              }}
              style={{
                padding: '10px 28px',
                borderRadius: '12px',
                border: 'none',
                background: `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 20)})`,
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: `0 8px 30px ${hexToRgba(siteColor, 0.4)}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
              }}
            >
              Explore Now
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.button>
          )}
        </div>
      )}

      {/* Index Badge - Always visible but with different opacity */}
      <motion.div
        animate={{
          opacity: isActive ? 0.3 : 0.05,
          scale: isActive ? 1 : 0.8,
        }}
        transition={{ duration: 0.3 }}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          zIndex: 2,
          fontSize: '0.6rem',
          fontWeight: '600',
          color: 'rgba(255,255,255,0.3)',
          letterSpacing: '1px',
          textShadow: '0 1px 10px rgba(0,0,0,0.5)',
        }}
      >
        #{String(index + 1).padStart(2, '0')}
      </motion.div>

      {/* Minimal Category Badge - Always visible when no overlay */}
      {!showContentOverlay && slide.category_name && isActive && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 2,
            padding: '4px 14px',
            borderRadius: '100px',
            background: hexToRgba(siteColor, 0.25),
            border: `1px solid ${hexToRgba(siteColor, 0.15)}`,
            fontSize: '0.55rem',
            fontWeight: '500',
            color: siteColor,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          {slide.category_name}
        </motion.div>
      )}

      {/* Glow Ring */}
      {isActive && (
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.1, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(siteColor, 0.08)} 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />
      )}
    </motion.div>
  );
});

GlassSlide.displayName = 'GlassSlide';

// ============================================================
// 🔍 MODERN SEARCH - Fixed inputRef issue
// ============================================================
const ModernSearch = memo(({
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
  const inputRef = useRef<HTMLInputElement>(null);
  
  const categoryOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [{ value: 'All', label: 'All Categories' }];
    categories.forEach((cat: CategoryGroup) => {
      if (cat.category) {
        options.push({ 
          value: cat.category.slug || cat.category.id.toString(), 
          label: cat.category.name 
        });
      }
    });
    return options;
  }, [categories]);

  return (
    <div style={{
      width: '100%',
      maxWidth: '100%',
    }}>
      <motion.div
        animate={{
          borderColor: isFocused ? hexToRgba(siteColor, 0.3) : 'rgba(255,255,255,0.05)',
          boxShadow: isFocused ? `0 0 0 4px ${hexToRgba(siteColor, 0.05)}` : 'none',
        }}
        transition={{ duration: 0.3 }}
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: '12px',
          padding: isMobile ? '16px' : '18px',
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
          backdropFilter: 'blur(30px)',
          transition: 'all 0.3s ease',
        }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flex: '1',
        }}>
          <motion.span
            animate={{
              color: isFocused ? hexToRgba(siteColor, 0.6) : 'rgba(255,255,255,0.25)',
            }}
            transition={{ duration: 0.3 }}
            style={{
              flexShrink: 0,
              display: 'flex',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </motion.span>
          
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Search for anything..."
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyPress={onKeyPress}
            className="showcase-search-input"
            style={{
              flex: '1',
              border: 'none',
              outline: 'none',
              fontSize: isMobile ? '1rem' : '1rem',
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
                onClick={onClear}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.08)' }}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: 'none',
                  color: 'rgba(255,255,255,0.3)',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '50%',
                  flexShrink: 0,
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        
        {!isMobile && (
          <div style={{
            width: '1px',
            background: 'rgba(255,255,255,0.04)',
            flexShrink: 0,
          }} />
        )}
        
        <div style={{
          position: 'relative',
          width: isMobile ? '100%' : '180px',
          flexShrink: 0,
        }}>
          <select
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
            style={{
              padding: '10px 40px 10px 16px',
              fontSize: '0.85rem',
              cursor: 'pointer',
              appearance: 'none',
              background: 'rgba(255,255,255,0.02)',
              fontWeight: '400',
              outline: 'none',
              color: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.04)',
              borderRadius: '10px',
              width: '100%',
              minHeight: '44px',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
            }}
          >
            {categoryOptions.map(option => (
              <option key={option.value} value={option.value} style={{ background: '#1a1a2e', color: '#fff' }}>
                {option.label}
              </option>
            ))}
          </select>
          <span style={{
            position: 'absolute',
            right: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            fontSize: '0.4rem',
            opacity: 0.2,
            color: '#fff',
          }}>▼</span>
        </div>
      </motion.div>
    </div>
  );
});

ModernSearch.displayName = 'ModernSearch';

// ============================================================
// 🚀 HERO SECTION SHOWCASE - Optimized
// ============================================================
const HeroSectionShowcase = memo(({ 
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
}: HeroSectionShowcaseProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_HERO_SHOWCASE_CONFIG, ...propConfig };
  
  const {
    showTitle,
    showDescription,
    showCTAs,
    showSearchBar,
    showCategoryFilter,
    showPopularTags,
    showSearchResultsCount,
    showSlideDots,
    showNavigationArrows,
    showFloatingElements,
    showGradientOverlay,
    showGlassmorphism,
    showContentOverlay,
    contentOverlayOpacity,
    contentOverlayColor,
    imageFit,
    autoPlay,
    autoPlayInterval,
    enableAnimations,
    maxTitleLength,
    maxDescriptionLength,
    popularTagsColor,
    popularTagsConfig: propPopularTagsConfig,
    layoutStyle,
    maxWidth,
    padding,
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
  }, [sliders, t, isMobile, maxTitleLength, siteSlug, truncateTitle]);

  const currentBg = useMemo(() => sliderData[currentSlide] || sliderData[0], [sliderData, currentSlide]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // ============================================================
  // NAVIGATION - Optimized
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
  // HANDLERS - Optimized
  // ============================================================

  const handleExplore = useCallback((slide: any) => {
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
  }, [currentSlide, sliderData, navigateToPost, router, getLocalizedUrl]);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  }, [autoPlay]);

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
        setTimeout(() => router.refresh(), 100);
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
    if (!isAutoPlaying || sliderData.length === 0) {
      return;
    }
    
    const interval = setInterval(() => {
      setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
    }, autoPlayInterval);
    
    return () => clearInterval(interval);
  }, [isAutoPlaying, sliderData.length, autoPlayInterval]);

  // ============================================================
  // RENDER - Optimized
  // ============================================================

  if (!slidersLoading && sliderData.length === 0) {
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
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
          <p>No slides available</p>
        </div>
      </section>
    );
  }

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
        ease: 'easeOut' as const
      }
    }
  };

  const isSplitLayout = layoutStyle === 'split';

  return (
    <section 
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: isMobile ? '100vh' : '90vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: 0,
        padding: 0,
        width: '100%',
        background: '#0a0a14',
      }}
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
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(ellipse at 50% 50%, #1a1a2e, #0a0a14)',
        }} />
        
        {showGradientOverlay && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `
              radial-gradient(ellipse at 70% 50%, ${hexToRgba(siteColor, 0.08)} 0%, transparent 50%),
              radial-gradient(ellipse at 30% 80%, ${hexToRgba(siteColorLight, 0.05)} 0%, transparent 50%)
            `,
          }} />
        )}

        {showFloatingElements && (
          <FloatingElements siteColor={siteColor} isMobile={isMobile} />
        )}
      </div>

      {/* ============================================================
          MAIN CONTENT
      ============================================================ */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isLoaded ? 'visible' : 'hidden'}
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: maxWidth,
          padding: isMobile ? '80px 20px 40px' : '60px 40px',
          width: '100%',
          display: 'flex',
          flexDirection: isSplitLayout ? (isMobile ? 'column' : 'row') : 'column',
          alignItems: isSplitLayout ? 'center' : 'center',
          gap: isMobile ? '32px' : '48px',
        }}
      >
        {/* ============================================================
            LEFT / TOP SECTION - HEADER & SEARCH
        ============================================================ */}
        <motion.div
          variants={itemVariants}
          style={{
            width: isSplitLayout ? (isMobile ? '100%' : '45%') : '100%',
            textAlign: isSplitLayout ? (isMobile ? 'center' : 'left') : 'center',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          {/* Header Content */}
          <div>
            {currentBg?.category_name && (
              <motion.div
                variants={itemVariants}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 16px 6px 12px',
                  borderRadius: '100px',
                  background: hexToRgba(siteColor, 0.1),
                  border: `1px solid ${hexToRgba(siteColor, 0.1)}`,
                  marginBottom: '20px',
                }}
              >
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: siteColor,
                }} />
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: '500',
                  color: siteColor,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                }}>
                  {currentBg.category_name}
                </span>
              </motion.div>
            )}

            {showTitle && (
              <motion.h1
                variants={itemVariants}
                style={{
                  fontSize: isMobile 
                    ? 'clamp(2.2rem, 10vw, 3.2rem)' 
                    : 'clamp(3.5rem, 4.5vw, 5.5rem)',
                  fontWeight: '800',
                  margin: '0 0 16px 0',
                  letterSpacing: isMobile ? '-0.02em' : '-0.03em',
                  color: '#ffffff',
                  lineHeight: '1.05',
                  fontFamily: 'inherit',
                }}
              >
                {currentBg?.title || t('hero.fallbackTitle')}
              </motion.h1>
            )}

            {showDescription && (
              <motion.p
                variants={itemVariants}
                style={{
                  color: 'rgba(255,255,255,0.6)',
                  fontSize: isMobile 
                    ? 'clamp(0.9rem, 2.5vw, 1rem)' 
                    : 'clamp(1.1rem, 1.2vw, 1.3rem)',
                  maxWidth: isSplitLayout ? (isMobile ? '100%' : '90%') : (isMobile ? '100%' : '600px'),
                  margin: isSplitLayout ? (isMobile ? '0 auto 24px' : '0 0 24px 0') : '0 auto 24px auto',
                  lineHeight: isMobile ? '1.6' : '1.8',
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
                  gap: '12px',
                  flexWrap: 'wrap',
                  justifyContent: isSplitLayout ? (isMobile ? 'center' : 'flex-start') : 'center',
                  marginTop: '8px',
                }}
              >
                <motion.button
                  onClick={() => handleExplore(currentBg)}
                  whileHover={{ scale: 1.03, boxShadow: `0 8px 30px ${hexToRgba(siteColor, 0.3)}` }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: isMobile ? '12px 24px' : '14px 32px',
                    borderRadius: '12px',
                    border: 'none',
                    background: `linear-gradient(135deg, ${siteColor}, ${siteColorDark})`,
                    color: '#ffffff',
                    fontSize: isMobile ? '0.85rem' : '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: `0 4px 20px ${hexToRgba(siteColor, 0.2)}`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  Explore Now
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </motion.button>
                
                <motion.button
                  onClick={handleViewAll}
                  whileHover={{ scale: 1.03, background: 'rgba(255,255,255,0.04)' }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: isMobile ? '12px 24px' : '14px 32px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.02)',
                    color: 'rgba(255,255,255,0.6)',
                    fontSize: isMobile ? '0.85rem' : '0.95rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.3s ease',
                  }}
                >
                  View All
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </motion.button>
              </motion.div>
            )}
          </div>

          {/* Search Bar - Now below CTAs */}
          {showSearchBar && (
            <motion.div variants={itemVariants} style={{ width: '100%' }}>
              <ModernSearch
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
              
              {/* Search Results Count - Moved here */}
              {showSearchResultsCount && searchResultText && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  style={{
                    marginTop: '12px',
                    fontSize: isMobile ? '0.7rem' : '0.8rem',
                    fontWeight: '300',
                    color: 'rgba(255,255,255,0.15)',
                    letterSpacing: '0.3px',
                    textAlign: 'center',
                  }}
                >
                  {searchResultText}
                </motion.p>
              )}
            </motion.div>
          )}

          {/* Popular Tags - Now below Search */}
          {showPopularTags && (
            <motion.div variants={itemVariants} style={{ width: '100%' }}>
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

        {/* ============================================================
            RIGHT / BOTTOM SECTION - CAROUSEL
        ============================================================ */}
        <motion.div
          variants={itemVariants}
          style={{
            width: isSplitLayout ? (isMobile ? '100%' : '55%') : '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          {/* Glass Carousel */}
          <motion.div
            variants={itemVariants}
            style={{
              position: 'relative',
              width: '100%',
              height: isMobile ? '380px' : '420px',
            }}
          >
            <div style={{
              position: 'relative',
              width: '100%',
              height: '100%',
            }}>
              {sliderData.map((slide, index) => {
                const isActive = index === currentSlide;
                return (
                  <GlassSlide
                    key={slide.id}
                    slide={slide}
                    isActive={isActive}
                    index={index}
                    siteColor={siteColor}
                    onExplore={handleExplore}
                    isMobile={isMobile}
                    showContentOverlay={showContentOverlay ?? true}
                    contentOverlayOpacity={contentOverlayOpacity ?? 0.85}
                    contentOverlayColor={contentOverlayColor ?? '#0a0a14'}
                    imageFit={imageFit ?? 'contain'}
                  />
                );
              })}
            </div>

            {/* Navigation Arrows */}
            {showNavigationArrows && sliderData.length > 1 && !isMobile && (
              <>
                <motion.button
                  onClick={goToPrevious}
                  whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.05)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    position: 'absolute',
                    left: '-60px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(0,0,0,0.2)',
                    backdropFilter: 'blur(12px)',
                    color: 'rgba(255,255,255,0.4)',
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
                  whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.05)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    position: 'absolute',
                    right: '-60px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(0,0,0,0.2)',
                    backdropFilter: 'blur(12px)',
                    color: 'rgba(255,255,255,0.4)',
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

            {/* Slide Dots */}
            {showSlideDots && sliderData.length > 1 && (
              <div style={{
                position: 'absolute',
                bottom: '-40px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '8px',
                zIndex: 5,
              }}>
                {sliderData.map((_, index) => (
                  <motion.button
                    key={`dot-${index}`}
                    onClick={() => goToSlide(index)}
                    animate={{
                      width: index === currentSlide ? '32px' : '8px',
                      opacity: index === currentSlide ? 1 : 0.2,
                    }}
                    transition={{ duration: 0.3 }}
                    style={{
                      height: '4px',
                      borderRadius: '100px',
                      border: 'none',
                      background: index === currentSlide ? siteColor : 'rgba(255,255,255,0.15)',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      </motion.div>

      <style>{`
        .showcase-search-input::placeholder {
          color: rgba(255, 255, 255, 0.2);
          font-weight: 300;
        }
        .showcase-search-input:focus::placeholder {
          color: rgba(255, 255, 255, 0.05);
        }
        @media (max-width: 768px) {
          .showcase-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
    </section>
  );
});

HeroSectionShowcase.displayName = 'HeroSectionShowcase';

export default HeroSectionShowcase;