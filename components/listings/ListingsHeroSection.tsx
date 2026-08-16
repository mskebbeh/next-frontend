// components/listing/ListingsHeroSection.tsx
'use client';

import React, { memo, useCallback, useMemo, useEffect, useState } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { lightenColor, darkenColor, hexToRgba, hasValidColor } from '@/lib/colorUtils';
import ListingSearch from './ListingSearch';
import PopularSearchTags, { PopularSearchTagsConfig } from '@/components/popular/PopularSearchTags';
import { getPluralSuffix } from '@/utils/helpers';

// ============ Configuration Types ============
export interface ListingsHeroSectionConfig {
  // Feature toggles
  showSearchBar?: boolean;
  showResultsCount?: boolean;
  showPopularTags?: boolean;
  
  // Layout settings
  maxWidth?: string;
  padding?: string;
  gap?: string;
  
  // Popular tags settings
  popularTagsColor?: 'green' | 'blue' | 'white' | 'auto';
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  
  // Theme settings
  useCategoryStyling?: boolean;
}

export const DEFAULT_LISTINGS_HERO_CONFIG: ListingsHeroSectionConfig = {
  showSearchBar: true,
  showResultsCount: true,
  showPopularTags: false,
  maxWidth: '600px',
  padding: '6px 12px',
  gap: '4px',
  popularTagsColor: 'white',
  useCategoryStyling: true,
};

// ============ Props ============
export interface ListingsHeroSectionProps {
  isAllSelected: boolean;
  isUsingThemeStyling: boolean;
  selectedCategory: any;
  selectedCategoryName: string;
  searchQuery: string;
  filteredPosts: any[];
  popularPosts: any[];
  onSearchChange: (query: string) => void;
  onPopularSearch: (term: string) => void;
  t: any;
  theme?: any;
  config?: Partial<ListingsHeroSectionConfig>;
}

const ListingsHeroSection = memo(({
  isAllSelected,
  isUsingThemeStyling,
  selectedCategory,
  selectedCategoryName,
  searchQuery,
  filteredPosts,
  popularPosts,
  onSearchChange,
  onPopularSearch,
  t,
  theme: propTheme,
  config: propConfig = {},
}: ListingsHeroSectionProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_LISTINGS_HERO_CONFIG, ...propConfig };
  
  const {
    showSearchBar = DEFAULT_LISTINGS_HERO_CONFIG.showSearchBar,
    showResultsCount = DEFAULT_LISTINGS_HERO_CONFIG.showResultsCount,
    showPopularTags = DEFAULT_LISTINGS_HERO_CONFIG.showPopularTags,
    maxWidth: configMaxWidth = DEFAULT_LISTINGS_HERO_CONFIG.maxWidth,
    padding: configPadding = DEFAULT_LISTINGS_HERO_CONFIG.padding,
    gap: configGap = DEFAULT_LISTINGS_HERO_CONFIG.gap,
    popularTagsColor = DEFAULT_LISTINGS_HERO_CONFIG.popularTagsColor,
    popularTagsConfig: propPopularTagsConfig = {},
    useCategoryStyling: configUseCategoryStyling = DEFAULT_LISTINGS_HERO_CONFIG.useCategoryStyling,
  } = config;

  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine,
    categoryColor,
    selectedCategory: selectedCategoryId,
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  const [mounted, setMounted] = useState(false);

  // Use theme from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };

  // Track mounted state to prevent hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // ✅ Determine if category styling should be used
  const hasCategorySelected = mounted ? Boolean(selectedCategoryId && selectedCategoryId !== 'all' && selectedCategoryId !== null) : false;
  const hasValidCategoryColor = hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = configUseCategoryStyling && hasCategorySelected && hasValidCategoryColor;
  
  // ✅ Determine the brand color
  const brandColor = shouldUseCategoryStyling ? categoryColor : siteColor;

  // Get theme values - use brandColor instead of siteColor
  const siteColorFinal = brandColor;
  const isDark = theme.isDarkMode ?? isDarkMode;

  // Generate hero background based on current theme
  const heroStyles = useMemo(() => {
    if (!mounted) {
      return {
        backgroundColor: siteColorFinal,
        backgroundImage: `linear-gradient(135deg, ${siteColorFinal} 0%, ${siteColorFinal}dd 100%)`,
        backgroundSize: '100% 100%',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      };
    }

    if (shouldUseCategoryStyling) {
      return {
        backgroundColor: siteColorFinal,
        backgroundImage: `linear-gradient(135deg, ${siteColorFinal} 0%, ${siteColorFinal}dd 100%)`,
        backgroundSize: '100% 100%',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      };
    }

    if (isDark) {
      const darkBg = '#0d1117';
      const darkBgLighter = '#161b22';
      return {
        backgroundColor: darkBg,
        backgroundImage: `linear-gradient(135deg, ${darkBg} 0%, ${darkBgLighter} 100%)`,
        backgroundSize: '100% 100%',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      };
    }
    
    const lightColor = lightenColor(siteColorFinal, 20);
    return {
      backgroundColor: siteColorFinal,
      backgroundImage: `linear-gradient(135deg, ${siteColorFinal} 0%, ${lightColor} 100%)`,
      backgroundSize: '100% 100%',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    };
  }, [siteColorFinal, isDark, mounted, shouldUseCategoryStyling]);

  const renderFoundResults = useCallback((count: number, query: string) => {
    const plural = getPluralSuffix(count);
    return t('listings.found_results', { count, query, plural });
  }, [t]);

  // Determine search placeholder
  const categoryName = isAllSelected || isUsingThemeStyling 
    ? t('header.listings').toLowerCase() 
    : selectedCategory?.name?.toLowerCase() || t('header.listings').toLowerCase();
  const searchPlaceholder = t('common.searchCriteria').replace('{category}', categoryName);

  // Get input style based on theme
  const inputStyle = useMemo(() => {
    const baseStyle = {
      padding: isSmallMobile ? '4px 8px' : '6px 12px',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: isSmallMobile ? '4px' : '6px',
      fontSize: isSmallMobile ? 'clamp(0.6rem, 0.8vw, 0.7rem)' : 'clamp(0.7rem, 1vw, 0.85rem)',
      width: '100%',
      height: isSmallMobile ? '28px' : '32px',
      transition: 'all 0.2s ease',
      outline: 'none',
      boxShadow: 'none',
      WebkitAppearance: 'none' as const,
      appearance: 'none' as const
    };

    if (shouldUseCategoryStyling) {
      return {
        ...baseStyle,
        background: 'rgba(255,255,255,0.12)',
        color: 'rgba(255,255,255,0.95)',
        border: '1px solid rgba(255,255,255,0.15)',
        '&:focus': {
          borderColor: 'rgba(255,255,255,0.3)',
          boxShadow: `0 0 0 3px ${siteColorFinal}40`,
        }
      };
    }

    if (isDark) {
      return {
        ...baseStyle,
        background: 'rgba(255,255,255,0.05)',
        color: 'rgba(255,255,255,0.95)',
        border: '1px solid rgba(255,255,255,0.06)',
        '&:focus': {
          borderColor: 'rgba(255,255,255,0.15)',
          boxShadow: '0 0 0 3px rgba(255,255,255,0.05)',
        }
      };
    }
    
    return {
      ...baseStyle,
      background: 'rgba(255,255,255,0.08)',
      color: 'rgba(255,255,255,0.95)',
      border: '1px solid rgba(255,255,255,0.12)',
      '&:focus': {
        borderColor: 'rgba(255,255,255,0.3)',
        boxShadow: '0 0 0 3px rgba(255,255,255,0.05)',
      }
    };
  }, [isDark, isSmallMobile, shouldUseCategoryStyling, siteColorFinal]);

  // Force re-render when theme changes
  const containerKey = useMemo(() => {
    return `${siteColorFinal}-${isDark}-${shouldUseCategoryStyling}`;
  }, [siteColorFinal, isDark, shouldUseCategoryStyling]);

  // Container style with proper theme handling
  const containerStyle = useMemo(() => ({
    position: 'relative' as const,
    width: '100%',
    padding: isSmallMobile ? '2px 0' : '2px 0',
    transition: 'background-color 0.4s ease, background-image 0.4s ease',
    backgroundColor: heroStyles.backgroundColor,
    backgroundImage: heroStyles.backgroundImage,
    backgroundSize: heroStyles.backgroundSize,
    backgroundPosition: heroStyles.backgroundPosition,
    backgroundRepeat: heroStyles.backgroundRepeat,
    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.05)'}`
  }), [heroStyles, isDark, isSmallMobile]);

  // Text color for results
  const resultTextColor = useMemo(() => {
    return isDark ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.5)';
  }, [isDark]);

  // Responsive padding
  const getContainerPadding = useMemo(() => {
    if (isSmallMobile) return '4px 8px';
    if (isMobile) return '6px 12px';
    return configPadding;
  }, [isMobile, isSmallMobile, configPadding]);

  // Responsive gap
  const getGap = useMemo(() => {
    if (isSmallMobile) return '2px';
    return configGap;
  }, [isSmallMobile, configGap]);

  // Responsive max width
  const getMaxWidth = useMemo(() => {
    if (isSmallMobile) return '100%';
    return configMaxWidth;
  }, [isSmallMobile, configMaxWidth]);

  // If no features are enabled, return null
  if (!showSearchBar && !showPopularTags) {
    return null;
  }

  return (
    <div
      style={containerStyle}
      className="hero-section-compact"
      key={containerKey}
    >
      <div style={{
        maxWidth: getMaxWidth,
        margin: '0 auto',
        padding: getContainerPadding,
        display: 'flex',
        flexDirection: 'column',
        gap: getGap,
      }}>
        {/* Search input */}
        {showSearchBar && (
          <div style={{
            width: '100%'
          }}>
            <ListingSearch
              placeholder={searchPlaceholder}
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
              height={isSmallMobile ? '32px' : '40px'}
              theme={{
                ...theme,
                siteColor: siteColorFinal,
              }}
              inputStyle={inputStyle}
            />
          </div>
        )}

        {/* Found results */}
        {showResultsCount && searchQuery && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isSmallMobile ? '1px 0' : '1px 0'
          }}>
            <span style={{
              fontSize: isSmallMobile ? 'clamp(0.5rem, 0.7vw, 0.6rem)' : 'clamp(0.6rem, 0.9vw, 0.75rem)',
              color: resultTextColor,
              fontWeight: '400'
            }}>
              {renderFoundResults(filteredPosts.length, searchQuery)}
            </span>
          </div>
        )}

        {/* Popular tags */}
        {showPopularTags && isAllSelected && popularPosts.length > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: isSmallMobile ? '2px' : '3px'
          }}>
            <PopularSearchTags
              popularPosts={popularPosts}
              theme={{
                ...theme,
                siteColor: siteColorFinal,
              }}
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
          </div>
        )}
      </div>

      {/* Global styles for dark mode */}
      <style>{`
        .hero-section-compact {
          position: relative;
          z-index: 1;
        }
        .hero-section-compact input::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }
        .hero-section-compact input:focus::placeholder {
          color: rgba(255, 255, 255, 0.15);
        }
        ${isDark ? `
          .hero-section-compact input {
            border-color: rgba(255, 255, 255, 0.06) !important;
          }
          .hero-section-compact input:focus {
            border-color: rgba(255, 255, 255, 0.15) !important;
            box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.05) !important;
          }
        ` : `
          .hero-section-compact input:focus {
            border-color: rgba(255, 255, 255, 0.3) !important;
            box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.05) !important;
          }
        `}
        ${shouldUseCategoryStyling ? `
          .hero-section-compact input:focus {
            box-shadow: 0 0 0 3px ${siteColorFinal}40 !important;
          }
        ` : ''}
      `}</style>
    </div>
  );
});

ListingsHeroSection.displayName = 'ListingsHeroSection';

export default ListingsHeroSection;