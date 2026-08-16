// components/home/slider/HeroSection.tsx
'use client';

import React, { useState, useEffect, useMemo, lazy, Suspense, useCallback, memo, useRef } from 'react';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { getImageUrl, stripHtml } from '@/utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { getLocalizedPath } from '@/utils/urlUtils';
import { hexToRgba, lightenColor, darkenColor } from '@/lib/colorUtils';
import type { CategoryGroup, Post, Slider } from '@/types';
import { PopularSearchTagsConfig } from '@/components/popular/PopularSearchTags';

const PopularSearchTags = lazy(() => import('@/components/popular/PopularSearchTags'));

// ============ Configuration Types ============
export interface HeroSectionConfig {
  // Feature toggles - ALL can be true/false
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
  showMorphingBackground?: boolean;
  showPremiumOverlay?: boolean;
  
  // Auto-play settings
  autoPlay?: boolean;
  autoPlayInterval?: number;
  
  // Animation settings
  enableAnimations?: boolean;
  
  // Content settings
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  
  // Popular tags settings
  popularTagsColor?: 'green' | 'blue' | 'white' | 'auto';
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  
  // Layout settings
  maxWidth?: string;
  padding?: string;
}

export const DEFAULT_HERO_CONFIG: HeroSectionConfig = {
  // All features enabled by default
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
  showMorphingBackground: true,
  showPremiumOverlay: true,
  
  // Auto-play
  autoPlay: true,
  autoPlayInterval: 6000,
  
  // Animation
  enableAnimations: true,
  
  // Content
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  
  // Popular tags
  popularTagsColor: 'white',
  
  // Layout
  maxWidth: '1000px',
  padding: '40px 24px',
};

// ============ Props ============
interface HeroSectionProps {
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
  config?: Partial<HeroSectionConfig>;
}

// ============================================================
// DYNAMIC MORPHING BACKGROUND
// ============================================================
const MorphingBackground = memo(({ 
  siteColor = '#0f3860',
  enabled = true 
}: { 
  siteColor?: string;
  enabled?: boolean;
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    if (!enabled) return;
    
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMousePosition({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [enabled]);

  const shapes = useMemo(() => {
    if (!enabled) return [];
    
    const colors = [
      siteColor, 
      darkenColor(siteColor, 30), 
      lightenColor(siteColor, 30),
      '#0891b2', 
      '#ec4899'
    ];
    const count = isMobile ? 6 : 20;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      size: isMobile ? Math.random() * 60 + 30 : Math.random() * 100 + 30,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 12 + 8,
      delay: Math.random() * 4,
      opacity: isMobile ? Math.random() * 0.04 + 0.01 : Math.random() * 0.08 + 0.02,
      color: colors[Math.floor(Math.random() * colors.length)],
      blur: isMobile ? Math.random() * 20 + 15 : Math.random() * 40 + 20,
    }));
  }, [isMobile, siteColor, enabled]);

  if (!enabled) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 1,
      overflow: 'hidden',
      pointerEvents: 'none',
    }}>
      {shapes.map((shape) => (
        <motion.div
          key={shape.id}
          style={{
            position: 'absolute',
            left: `${shape.x}%`,
            top: `${shape.y}%`,
            width: shape.size,
            height: shape.size,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${shape.color}, transparent)`,
            filter: `blur(${shape.blur}px)`,
            opacity: shape.opacity,
          }}
          animate={{
            x: [0, mousePosition.x / 10 - 5, 0],
            y: [0, mousePosition.y / 10 - 5, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: shape.duration,
            delay: shape.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
});

MorphingBackground.displayName = 'MorphingBackground';

// ============================================================
// PREMIUM GRADIENT OVERLAY
// ============================================================
const PremiumOverlay = memo(({ 
  siteColor = '#0f3860',
  enabled = true 
}: { 
  siteColor?: string;
  enabled?: boolean;
}) => {
  if (!enabled) return null;
  
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 0,
      background: `
        radial-gradient(ellipse at 20% 30%, ${hexToRgba(siteColor, 0.25)} 0%, transparent 60%),
        radial-gradient(ellipse at 80% 70%, rgba(124, 58, 237, 0.2) 0%, transparent 60%),
        radial-gradient(ellipse at 50% 50%, rgba(236, 72, 153, 0.1) 0%, transparent 50%),
        linear-gradient(180deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.5) 100%)
      `,
    }} />
  );
});

PremiumOverlay.displayName = 'PremiumOverlay';

// ============================================================
// 3D SLIDE DOTS
// ============================================================
const SlideDots3D = memo(({ 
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
      gap: isMobile ? '8px' : '14px',
      alignItems: 'center',
      padding: isMobile ? '6px 12px' : '10px 18px',
      borderRadius: '100px',
      background: 'rgba(0, 0, 0, 0.3)',
      backdropFilter: 'blur(30px)',
      border: '1px solid rgba(255, 255, 255, 0.06)',
      boxShadow: isMobile ? 'none' : '0 10px 40px rgba(0,0,0,0.2)',
    }}>
      {Array.from({ length: total }).map((_, index) => (
        <button
          key={index}
          onClick={() => onSelect(index)}
          style={{
            position: 'relative',
            width: index === current ? (isMobile ? '28px' : '44px') : (isMobile ? '8px' : '12px'),
            height: isMobile ? '8px' : '12px',
            borderRadius: '100px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            background: index === current 
              ? `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 30)})`
              : 'rgba(255, 255, 255, 0.15)',
            boxShadow: index === current 
              ? `0 0 30px ${hexToRgba(siteColor, 0.4)}, inset 0 0 20px rgba(255, 255, 255, 0.1)` 
              : 'none',
            transform: index === current ? 'scale(1)' : 'scale(0.8)',
          }}
          aria-label={`Go to slide ${index + 1}`}
        >
          {index === current && !isMobile && (
            <>
              <motion.div
                style={{
                  position: 'absolute',
                  top: -2,
                  left: -2,
                  right: -2,
                  bottom: -2,
                  borderRadius: '100px',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                }}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <motion.div
                style={{
                  position: 'absolute',
                  top: -6,
                  left: -6,
                  right: -6,
                  bottom: -6,
                  borderRadius: '100px',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                }}
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 0, 0.3],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.5,
                }}
              />
            </>
          )}
        </button>
      ))}
    </div>
  );
});

SlideDots3D.displayName = 'SlideDots3D';

// ============================================================
// PREMIUM BUTTON WITH RIPPLE EFFECT
// ============================================================
const PremiumButton = memo(({ 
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
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect && !isMobile) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now();
      setRipples(prev => [...prev, { x, y, id }]);
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== id));
      }, 800);
    }
    onClick();
  };

  const isPrimary = variant === 'primary';
  
  return (
    <motion.button
      ref={buttonRef}
      onClick={handleClick}
      whileHover={{ 
        scale: isMobile ? 1 : 1.05,
        y: isMobile ? 0 : -3,
      }}
      whileTap={{ scale: 0.95 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: isMobile ? '12px 24px' : '16px 40px',
        borderRadius: '100px',
        fontSize: isMobile ? 'clamp(0.85rem, 2.5vw, 0.95rem)' : 'clamp(0.9rem, 1vw, 1rem)',
        fontWeight: '600',
        border: isPrimary ? 'none' : '1px solid rgba(255, 255, 255, 0.12)',
        cursor: 'pointer',
        background: isPrimary 
          ? `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 30)})`
          : 'rgba(255, 255, 255, 0.05)',
        backdropFilter: isPrimary ? 'none' : 'blur(20px)',
        color: '#ffffff',
        letterSpacing: '0.5px',
        transition: 'all 0.3s ease',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        boxShadow: isPrimary 
          ? `0 4px 30px ${hexToRgba(siteColor, 0.3)}`
          : 'none',
        minHeight: isMobile ? '44px' : 'auto',
        width: fullWidth ? '100%' : 'auto',
        minWidth: fullWidth ? '100%' : 'auto',
      }}
    >
      {isPrimary && !isMobile && (
        <motion.div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '300%',
            height: '300%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1), transparent 70%)',
            opacity: 0,
          }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0.5, 1.5, 0.5],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
      
      {/* Ripple Effects */}
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          style={{
            position: 'absolute',
            left: ripple.x - 20,
            top: ripple.y - 20,
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.3)',
            pointerEvents: 'none',
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      ))}
      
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

PremiumButton.displayName = 'PremiumButton';

// ============================================================
// MAIN HERO SECTION
// ============================================================
const HeroSection = memo(({ 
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
}: HeroSectionProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_HERO_CONFIG, ...propConfig };
  
  const {
    showTitle = DEFAULT_HERO_CONFIG.showTitle,
    showDescription = DEFAULT_HERO_CONFIG.showDescription,
    showCTAs = DEFAULT_HERO_CONFIG.showCTAs,
    showSearchBar = DEFAULT_HERO_CONFIG.showSearchBar,
    showCategoryFilter = DEFAULT_HERO_CONFIG.showCategoryFilter,
    showPopularTags = DEFAULT_HERO_CONFIG.showPopularTags,
    showSearchResultsCount = DEFAULT_HERO_CONFIG.showSearchResultsCount,
    showSlideDots = DEFAULT_HERO_CONFIG.showSlideDots,
    showNavigationArrows = DEFAULT_HERO_CONFIG.showNavigationArrows,
    showProgressBar = DEFAULT_HERO_CONFIG.showProgressBar,
    showMorphingBackground = DEFAULT_HERO_CONFIG.showMorphingBackground,
    showPremiumOverlay = DEFAULT_HERO_CONFIG.showPremiumOverlay,
    autoPlay = DEFAULT_HERO_CONFIG.autoPlay,
    autoPlayInterval = DEFAULT_HERO_CONFIG.autoPlayInterval,
    enableAnimations = DEFAULT_HERO_CONFIG.enableAnimations,
    maxTitleLength = DEFAULT_HERO_CONFIG.maxTitleLength,
    maxDescriptionLength = DEFAULT_HERO_CONFIG.maxDescriptionLength,
    popularTagsColor = DEFAULT_HERO_CONFIG.popularTagsColor,
    popularTagsConfig: propPopularTagsConfig = {},
    maxWidth = DEFAULT_HERO_CONFIG.maxWidth,
    padding = DEFAULT_HERO_CONFIG.padding,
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
  
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);

  // Get site color from theme or use from app theme
  const siteColor = propTheme?.siteColor || appSiteColor || '#0f3860';
  const siteColorDark = darkenColor(siteColor, 30);

  // 🔥 Get site slug dynamically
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

  // ============================================================
  // NAVIGATION TO POST DETAILS
  // ============================================================
  const navigateToPost = useCallback(async (sliderItem: any) => {
    try {
      console.log('🔍 Navigating with slider data:', {
        id: sliderItem.id,
        title: sliderItem.title,
        link: sliderItem.link,
        category_slug: sliderItem.category_slug,
        tag_slug: sliderItem.tag_slug,
        post_slug: sliderItem.post_slug,
        site_slug: sliderItem.site_slug || siteSlug,
      });
      
      if (sliderItem.link && sliderItem.link !== '#' && sliderItem.link !== '/') {
        let finalLink = sliderItem.link;
        if (!finalLink.startsWith('/')) {
          finalLink = '/' + finalLink;
        }
        if (!finalLink.endsWith('/')) {
          finalLink = finalLink + '/';
        }
        console.log('🔗 Navigating via API link:', finalLink);
        await router.push(finalLink);
        return;
      }

      const { category_slug, tag_slug, post_slug } = sliderItem;
      const postSiteSlug = sliderItem.site_slug || siteSlug;
      
      if (category_slug && tag_slug && post_slug) {
        const locale = contextLocale || 'en';
        const url = `/${locale}/${postSiteSlug}/${category_slug}/${tag_slug}/${post_slug}/`;
        console.log('🔗 Navigating via constructed URL with site slug:', url);
        await router.push(url);
        return;
      }

      if (sliderItem.post_id) {
        const matchingPost = popularPosts.find(p => p.id === sliderItem.post_id);
        if (matchingPost) {
          if (matchingPost.full_link) {
            console.log('🔗 Navigating via matching post full_link:', matchingPost.full_link);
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
            console.log('🔗 Navigating via popularPosts match (post_id):', url);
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
            console.log('🔗 Navigating via matching post full_link (title):', matchingPost.full_link);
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
            console.log('🔗 Navigating via popularPosts match (title):', url);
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
        console.log('🔗 Navigating via fallback URL with site slug:', url);
        await router.push(url);
        return;
      }

      console.log('🔗 No valid link found, going to listings');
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

  // Animation wrapper
  const MotionWrapper = enableAnimations ? motion.div : 'div';
  const MotionH1 = enableAnimations ? motion.h1 : 'h1';
  const MotionP = enableAnimations ? motion.p : 'p';

  return (
    <section 
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: isMobile ? '100vh' : '650px',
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
    >
      {/* Background Layer */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
      }}>
        {currentBg?.url && (
          <>
            <div style={{
              position: 'absolute',
              top: '-10%',
              left: '-10%',
              right: '-10%',
              bottom: '-10%',
              backgroundImage: `url(${currentBg.url}?w=20&q=10)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(40px)',
              transform: 'scale(1.1)',
              opacity: 0.15,
            }} />
            {enableAnimations ? (
              <motion.div
                key={currentSlide}
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: `url(${currentBg.url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
            ) : (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: `url(${currentBg.url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
            )}
          </>
        )}
        
        <PremiumOverlay siteColor={siteColor} enabled={showPremiumOverlay} />
        <MorphingBackground siteColor={siteColor} enabled={showMorphingBackground} />
      </div>

      {/* Progress Bar */}
      {showProgressBar && sliderData.length > 1 && !isMobile && (
        <motion.div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            zIndex: 4,
            background: 'rgba(255, 255, 255, 0.05)',
          }}
        >
          <motion.div
            style={{
              height: '100%',
              background: `linear-gradient(90deg, ${siteColor}, ${siteColorDark})`,
              width: `${progress}%`,
              boxShadow: `0 0 20px ${hexToRgba(siteColor, 0.5)}`,
            }}
            transition={{ duration: 0.1 }}
          />
        </motion.div>
      )}

      {/* Navigation Arrows */}
      {showNavigationArrows && sliderData.length > 1 && !isMobile && (
        <>
          <motion.button
            onClick={goToPrevious}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: isHovering ? 1 : 0.4, x: 0 }}
            transition={{ duration: 0.4 }}
            whileHover={{ 
              scale: 1.1, 
              opacity: 1,
              background: 'rgba(255, 255, 255, 0.1)',
            }}
            style={{
              position: 'absolute',
              left: '20px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              width: '52px',
              height: '52px',
              borderRadius: '100px',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              background: 'rgba(0, 0, 0, 0.2)',
              backdropFilter: 'blur(30px)',
              color: '#ffffff',
              fontSize: '1.2rem',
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
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: isHovering ? 1 : 0.4, x: 0 }}
            transition={{ duration: 0.4 }}
            whileHover={{ 
              scale: 1.1, 
              opacity: 1,
              background: 'rgba(255, 255, 255, 0.1)',
            }}
            style={{
              position: 'absolute',
              right: '20px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              width: '52px',
              height: '52px',
              borderRadius: '100px',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              background: 'rgba(0, 0, 0, 0.2)',
              backdropFilter: 'blur(30px)',
              color: '#ffffff',
              fontSize: '1.2rem',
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

      {/* Slide Indicators */}
      {showSlideDots && sliderData.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{
            position: 'absolute',
            bottom: isMobile ? 'auto' : '30px',
            top: isMobile ? '16px' : 'auto',
            right: isMobile ? '16px' : 'auto',
            left: isMobile ? 'auto' : '50%',
            transform: isMobile ? 'none' : 'translateX(-50%)',
            zIndex: 3,
          }}
        >
          <SlideDots3D
            total={sliderData.length}
            current={currentSlide}
            onSelect={goToSlide}
            siteColor={siteColor}
            enabled={showSlideDots}
          />
        </motion.div>
      )}

      {/* Main Content */}
      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: maxWidth,
        padding: isMobile ? '80px 20px 40px' : padding,
        textAlign: isMobile ? 'left' : 'center',
        margin: '0 auto',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        minHeight: isMobile ? '100vh' : 'auto',
      }}>
        {/* Title */}
        {showTitle && (
          <MotionH1
            key={currentSlide}
            initial={enableAnimations ? { opacity: 0, y: 50, scale: isMobile ? 1 : 0.95 } : undefined}
            animate={enableAnimations ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={enableAnimations ? { duration: 0.9, delay: 0.3, ease: [0.34, 1.56, 0.64, 1] } : undefined}
            style={{
              fontSize: isMobile 
                ? 'clamp(2rem, 10vw, 2.8rem)' 
                : 'clamp(2.8rem, 12vw, 4rem)',
              fontWeight: '800',
              margin: isMobile ? '0 0 8px 0' : '0 0 16px 0',
              letterSpacing: isMobile ? '-0.01em' : '-0.03em',
              background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 40%, #94a3b8 60%, #ffffff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              lineHeight: '1.1',
              textShadow: isMobile ? 'none' : '0 20px 60px rgba(0,0,0,0.1)',
              filter: isMobile ? 'none' : 'drop-shadow(0 10px 30px rgba(0,0,0,0.05))',
            }}
          >
            {currentBg?.title || t('hero.fallbackTitle')}
          </MotionH1>
        )}

{/* Description */}
{showDescription && (
  <MotionP
    key={currentSlide + '-desc'}
    initial={enableAnimations ? { opacity: 0, y: 30 } : undefined}
    animate={enableAnimations ? { opacity: 1, y: 0 } : undefined}
    transition={enableAnimations ? { duration: 0.7, delay: 0.5 } : undefined}
    style={{
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: isMobile 
        ? 'clamp(0.9rem, 2.5vw, 1rem)' 
        : 'clamp(1rem, 1.2vw, 1.2rem)',
      maxWidth: isMobile ? '100%' : '600px',
      margin: isMobile ? '0 0 24px 0' : '0 auto 36px auto',
      lineHeight: isMobile ? '1.5' : '1.8',
      fontWeight: '300',
      letterSpacing: isMobile ? '0' : '0.2px',
      padding: 0,
    }}
  >
    {(() => {
      const description = currentBg?.description;
      const maxLength = isMobile ? 80 : (maxDescriptionLength ?? DEFAULT_HERO_CONFIG.maxDescriptionLength ?? 140);
      
      if (!description || description.length === 0) return t('hero.fallbackDescription');
      if (description.length <= maxLength) return description;
      return description.substring(0, maxLength) + '...';
    })()}
  </MotionP>
)}

        {/* CTA Buttons */}
        {showCTAs && (
          <MotionWrapper
            initial={enableAnimations ? { opacity: 0, y: 30 } : undefined}
            animate={enableAnimations ? { opacity: 1, y: 0 } : undefined}
            transition={enableAnimations ? { duration: 0.7, delay: 0.6 } : undefined}
            style={{
              display: 'flex',
              gap: isMobile ? '10px' : '16px',
              justifyContent: isMobile ? 'flex-start' : 'center',
              flexWrap: 'wrap',
              marginBottom: isMobile ? '24px' : '40px',
              width: '100%',
            }}
          >
            <PremiumButton 
              onClick={handleReadMoreClick}
              icon={!isMobile ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              ) : undefined}
              fullWidth={isMobile}
              siteColor={isDarkMode ? '#0d1117' : siteColor}            
            >
              {t('hero.viewDetails') || 'View Details'}
            </PremiumButton>
            
            <PremiumButton 
              onClick={handleViewCollection}
              variant="secondary"
              icon={!isMobile ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              ) : undefined}
              fullWidth={isMobile}
              siteColor={siteColor}
            >
              {t('hero.viewCollection') || 'View All'}
            </PremiumButton>
          </MotionWrapper>
        )}

        {/* Search Bar */}
        {showSearchBar && (
          <MotionWrapper
            initial={enableAnimations ? { opacity: 0, y: 30 } : undefined}
            animate={enableAnimations ? { opacity: 1, y: 0 } : undefined}
            transition={enableAnimations ? { duration: 0.7, delay: 0.7 } : undefined}
            style={{
              width: '100%',
              maxWidth: isMobile ? '100%' : '650px',
              margin: isMobile ? '0' : '0 auto',
              position: 'relative',
            }}
          >
            <div style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              gap: isMobile ? '10px' : '0',
              padding: isMobile ? '12px' : '4px 4px 4px 24px',
              borderRadius: isMobile ? '16px' : '100px',
              transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
              background: isFocused 
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(255, 255, 255, 0.03)',
              border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.3) : 'rgba(255, 255, 255, 0.06)'}`,
              backdropFilter: 'blur(30px)',
              boxShadow: isFocused 
                ? `0 0 0 6px ${hexToRgba(siteColor, 0.05)}, 0 20px 60px rgba(0,0,0,0.4)`
                : '0 10px 40px rgba(0,0,0,0.2)',
            }}>
              {/* Search Input Row */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                flex: isMobile ? '1' : '1',
              }}>
                <motion.span 
                  animate={{ 
                    opacity: isFocused ? [0.4, 0.8, 0.4] : 0.4,
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ 
                    flexShrink: 0, 
                    color: '#fff',
                    display: 'flex',
                  }}
                >
                  <svg width={isMobile ? "18" : "18"} height={isMobile ? "18" : "18"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                </motion.span>
                
                <input 
                  ref={inputRef}
                  type="text" 
                  placeholder={t('common.searchCriteria')}
                  value={query}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  onKeyPress={handleKeyPress}
                  className="hero-search-input"
                  style={{
                    flex: '1',
                    border: 'none',
                    outline: 'none',
                    fontSize: isMobile ? '0.95rem' : '0.95rem',
                    background: 'transparent',
                    padding: isMobile ? '10px 0' : '14px 16px',
                    color: '#ffffff',
                    fontWeight: '400',
                    minWidth: '0',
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
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: 'none',
                        color: 'rgba(255, 255, 255, 0.3)',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                        padding: '4px 10px',
                        borderRadius: '100px',
                        flexShrink: 0,
                        minHeight: '32px',
                      }}
                      whileHover={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        color: 'rgba(255, 255, 255, 0.6)',
                      }}
                    >
                      ✕
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Category Select */}
              {showCategoryFilter && (
                <div style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  width: isMobile ? '100%' : 'auto',
                  flexShrink: 0,
                  paddingLeft: isMobile ? '0' : '12px',
                  borderLeft: isMobile ? 'none' : '1px solid rgba(255, 255, 255, 0.04)',
                }}>
                  <select
                    value={searchCategory}
                    onChange={handleCategoryChange}
                    style={{
                      padding: isMobile ? '10px 36px 10px 12px' : '8px 32px 8px 14px',
                      fontSize: isMobile ? '0.85rem' : '0.8rem',
                      cursor: 'pointer',
                      appearance: 'none',
                      background: isMobile ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                      fontWeight: '400',
                      outline: 'none',
                      color: 'rgba(255, 255, 255, 0.8)',
                      border: isMobile ? '1px solid rgba(255, 255, 255, 0.06)' : 'none',
                      borderRadius: isMobile ? '10px' : '0',
                      width: '100%',
                      minHeight: isMobile ? '44px' : 'auto',
                      transition: 'all 0.2s ease',
                    }}
                    onFocus={(e) => {
                      if (isMobile) {
                        e.target.style.borderColor = hexToRgba(siteColor, 0.3);
                      }
                    }}
                    onBlur={(e) => {
                      if (isMobile) {
                        e.target.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                      }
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
                    right: isMobile ? '12px' : '10px',
                    pointerEvents: 'none',
                    fontSize: '0.5rem',
                    opacity: 0.3,
                    color: '#fff',
                  }}>▼</span>
                </div>
              )}
            </div>
          </MotionWrapper>
        )}

        {/* Popular Search Tags */}
        {showPopularTags && (
          <MotionWrapper
            initial={enableAnimations ? { opacity: 0 } : undefined}
            animate={enableAnimations ? { opacity: 1 } : undefined}
            transition={enableAnimations ? { delay: 0.9 } : undefined}
            style={{
              marginTop: isMobile ? '20px' : '16px',
              width: '100%',
            }}
          >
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
          </MotionWrapper>
        )}

        {/* Search Results Count */}
        {showSearchResultsCount && searchResultText && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              marginTop: '16px',
              fontSize: isMobile ? '0.75rem' : '0.85rem',
              fontWeight: '300',
              color: 'rgba(255, 255, 255, 0.3)',
              letterSpacing: '0.5px',
              textAlign: 'center',
              width: '100%',
            }}
          >
            {searchResultText}
          </motion.p>
        )}
      </div>

      <style>{`
        .hero-search-input::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }
        .hero-search-input:focus::placeholder {
          color: rgba(255, 255, 255, 0.15);
        }
        @keyframes pulse-dot {
          0%, 100% { 
            opacity: 0.4; 
            transform: scale(1); 
          }
          50% { 
            opacity: 1; 
            transform: scale(1.3); 
          }
        }
        @media (max-width: 768px) {
          .hero-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';

export default HeroSection;