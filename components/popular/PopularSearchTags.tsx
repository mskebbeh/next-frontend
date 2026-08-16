// app/components/PopularSearchTags.tsx
'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

// ============ Configuration Types ============
export interface PopularSearchTagsConfig {
  // Feature toggles
  showLabel?: boolean;
  showCounts?: boolean;
  showRemainingIndicator?: boolean;
  enableHoverEffects?: boolean;
  enableClickFeedback?: boolean;
  useContextData?: boolean;
  showEmoji?: boolean;
  
  // Label overrides
  labels?: {
    popular?: string;
    emoji?: string;
  };
}

export const DEFAULT_POPULAR_TAGS_CONFIG: PopularSearchTagsConfig = {
  showLabel: true,
  showCounts: true,
  showRemainingIndicator: true,
  enableHoverEffects: true,
  enableClickFeedback: true,
  useContextData: true,
  showEmoji: true,
};

// ============ Component Props ============
interface PopularSearchTagsProps {
  popularPosts?: any[];
  theme?: any;
  onSearchClick: (term: string) => void;
  maxItems?: number;
  color?: 'green' | 'blue' | 'white' | 'auto';
  config?: Partial<PopularSearchTagsConfig>;
}

const PopularSearchTags = ({ 
  popularPosts: propPopularPosts, 
  theme: propTheme,
  onSearchClick, 
  maxItems = 5,
  color = 'auto',
  config: propConfig = {},
}: PopularSearchTagsProps) => {
  // ============ Configuration ============
  const config = { ...DEFAULT_POPULAR_TAGS_CONFIG, ...propConfig };
  
  const {
    showLabel = DEFAULT_POPULAR_TAGS_CONFIG.showLabel,
    showCounts = DEFAULT_POPULAR_TAGS_CONFIG.showCounts,
    showRemainingIndicator = DEFAULT_POPULAR_TAGS_CONFIG.showRemainingIndicator,
    enableHoverEffects = DEFAULT_POPULAR_TAGS_CONFIG.enableHoverEffects,
    enableClickFeedback = DEFAULT_POPULAR_TAGS_CONFIG.enableClickFeedback,
    useContextData = DEFAULT_POPULAR_TAGS_CONFIG.useContextData,
    showEmoji = DEFAULT_POPULAR_TAGS_CONFIG.showEmoji,
    labels: propLabels,
  } = config;

  // Merge labels with defaults
  const labels = {
    popular: propLabels?.popular || 'Popular',
    emoji: propLabels?.emoji || '🔥',
  };

  const { locale, t } = useLanguage();
  
  // ✅ Use the shared data context for real-time updates
  const { popularPosts: contextPopularPosts, lastUpdated } = useData();
  
  const { 
    isDarkMode, 
    siteColor, 
    textSub, 
    borderLine,
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Use theme from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;

  // Use context data if available and enabled, otherwise use props
  const popularPosts = useMemo(() => {
    if (useContextData && contextPopularPosts.length > 0) {
      return contextPopularPosts;
    }
    return propPopularPosts || [];
  }, [useContextData, contextPopularPosts, propPopularPosts]);

  // Extract popular items from posts with deduplication
  const popularItems = useMemo(() => {
    const items: { label: string; type: string; count: number }[] = [];
    const seen = new Map<string, { label: string; type: string; count: number }>();
    
    if (popularPosts && popularPosts.length > 0) {
      // First, collect all tags and their frequencies
      popularPosts.forEach((post: any) => {
        // Get tags from the post
        const tags = post.tags || [];
        
        // Add each tag
        tags.forEach((tag: any) => {
          const tagName = tag.name || tag;
          if (tagName && typeof tagName === 'string' && tagName.trim()) {
            const key = tagName.toLowerCase().trim();
            if (seen.has(key)) {
              const existing = seen.get(key)!;
              existing.count = (existing.count || 1) + 1;
            } else {
              seen.set(key, { 
                label: tagName.trim(), 
                type: 'tag',
                count: 1 
              });
            }
          }
        });

        // Also add category name if available and not already added
        const categoryName = post.categoryName || post.category?.name || '';
        if (categoryName && typeof categoryName === 'string' && categoryName.trim()) {
          const key = categoryName.toLowerCase().trim();
          if (!seen.has(key)) {
            seen.set(key, { 
              label: categoryName.trim(), 
              type: 'category',
              count: 1 
            });
          }
        }
      });
    }
    
    // Convert to array and sort by count (popularity)
    items.push(...Array.from(seen.values()));
    items.sort((a, b) => (b.count || 0) - (a.count || 0));
    
    return items.slice(0, maxItems);
  }, [popularPosts, maxItems]);

  const handleTagClick = useCallback((label: string) => {
    if (enableClickFeedback) {
      setSelectedTag(label);
    }
    onSearchClick(label);
  }, [enableClickFeedback, onSearchClick]);

  // Reset selected tag when popular posts change
  useEffect(() => {
    setSelectedTag(null);
  }, [lastUpdated]);

  if (!mounted || popularItems.length === 0) return null;

  const colors = {
    green: {
      main: '#22c55e',
      bg: 'rgba(34, 197, 94, 0.15)',
      text: '#22c55e',
      border: 'rgba(34, 197, 94, 0.3)',
    },
    blue: {
      main: siteColor,
      bg: `${siteColor}20`,
      text: siteColor,
      border: `${siteColor}40`,
    },
    white: {
      main: '#ffffff',
      bg: 'rgba(255, 255, 255, 0.08)',
      text: 'rgba(255, 255, 255, 0.9)',
      border: 'rgba(255, 255, 255, 0.15)',
    },
  };

  const getColor = () => {
    if (color === 'auto') {
      return isDark ? colors.white : colors.blue;
    }
    return colors[color as keyof typeof colors] || colors.white;
  };

  const selectedColor = getColor();

  // Get translated "Popular" text
  const popularLabel = t('hero.popular') || labels.popular;

  // Responsive font size
  const getFontSize = () => {
    if (isSmallMobile) return '0.65rem';
    if (isMobile) return '0.7rem';
    return 'clamp(0.7rem, 1.2vw, 0.8rem)';
  };

  const getPadding = () => {
    if (isSmallMobile) return '4px 10px';
    if (isMobile) return '4px 12px';
    return '4px 14px';
  };

  const getGap = () => {
    if (isSmallMobile) return '4px';
    return '6px';
  };

  const getMaxItemsDisplay = () => {
    if (isSmallMobile) return 3;
    if (isMobile) return 4;
    return maxItems;
  };

  const displayItems = popularItems.slice(0, getMaxItemsDisplay());

  // Determine if label should show emoji or text
  const shouldShowEmoji = showEmoji && isSmallMobile;
  const labelDisplay = shouldShowEmoji ? labels.emoji : popularLabel;

  // Check if any features are enabled
  const hasAnyFeature = showLabel || displayItems.length > 0;

  if (!hasAnyFeature) return null;

  return (
    <div style={{ 
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap' as React.CSSProperties['flexWrap'],
      gap: getGap(),
      maxWidth: '650px',
      margin: isSmallMobile ? '6px auto 0 auto' : '8px auto 0 auto',
      padding: isSmallMobile ? '0 2px' : '0 4px',
      justifyContent: 'center'
    }}>
      {/* Label */}
      {showLabel && (
        <span style={{ 
          fontSize: isSmallMobile ? '0.6rem' : isMobile ? '0.7rem' : '0.8rem',
          fontWeight: '500', 
          flexShrink: 0, 
          color: color === 'white' ? 'rgba(255,255,255,0.7)' : (theme.textSub || textSub),
          marginRight: isSmallMobile ? '2px' : '4px',
        }}>
          {labelDisplay}
        </span>
      )}

      {/* Tags */}
      <div style={{ 
        display: 'flex',
        flexWrap: 'wrap' as React.CSSProperties['flexWrap'],
        gap: isSmallMobile ? '4px' : '6px',
        justifyContent: 'center'
      }}>
        {displayItems.map((item, index) => {
          const isSelected = enableClickFeedback && selectedTag === item.label;
          
          return (
            <button
              key={`${item.type}-${index}`}
              onClick={() => handleTagClick(item.label)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: getPadding(),
                borderRadius: isSmallMobile ? '4px' : '6px',
                fontSize: getFontSize(),
                cursor: 'pointer',
                border: isSelected 
                  ? `1px solid ${selectedColor.main}` 
                  : `1px solid ${selectedColor.border}`,
                transition: `all ${enableHoverEffects ? '0.2s' : '0s'} ease`,
                background: isSelected 
                  ? selectedColor.bg
                  : color === 'white' 
                    ? 'rgba(255, 255, 255, 0.08)' 
                    : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'),
                fontWeight: isSelected ? '600' : '500',
                color: isSelected 
                  ? selectedColor.text 
                  : color === 'white' 
                    ? 'rgba(255, 255, 255, 0.9)' 
                    : (theme.textSub || textSub),
                textDecoration: 'none',
                boxShadow: isSelected ? `0 0 20px ${selectedColor.main}25` : 'none',
                minHeight: isSmallMobile ? '26px' : '30px',
                whiteSpace: 'nowrap' as const,
              }}
              className="popular-search-tag"
              onMouseEnter={enableHoverEffects ? (e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = selectedColor.main;
                  e.currentTarget.style.background = selectedColor.bg;
                  e.currentTarget.style.color = selectedColor.text;
                }
              } : undefined}
              onMouseLeave={enableHoverEffects ? (e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = selectedColor.border;
                  e.currentTarget.style.background = color === 'white' 
                    ? 'rgba(255, 255, 255, 0.08)' 
                    : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)');
                  e.currentTarget.style.color = color === 'white' 
                    ? 'rgba(255, 255, 255, 0.9)' 
                    : (theme.textSub || textSub);
                }
              } : undefined}
            >
              {item.label}
              {showCounts && item.count && item.count > 1 && (
                <span style={{
                  marginLeft: '4px',
                  fontSize: isSmallMobile ? '0.4rem' : '0.5rem',
                  opacity: 0.6,
                  fontWeight: '400'
                }}>
                  ({item.count})
                </span>
              )}
            </button>
          );
        })}
        
        {/* Remaining Indicator */}
        {showRemainingIndicator && popularItems.length > getMaxItemsDisplay() && (
          <span style={{
            fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
            color: color === 'white' ? 'rgba(255,255,255,0.5)' : (theme.textSub || textSub),
            padding: isSmallMobile ? '2px 4px' : '2px 8px',
            opacity: 0.6,
          }}>
            +{popularItems.length - getMaxItemsDisplay()}
          </span>
        )}
      </div>
    </div>
  );
};

export default PopularSearchTags;