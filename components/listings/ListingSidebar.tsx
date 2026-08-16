// app/listings/components/Sidebar.tsx
'use client';

import React, { memo, useState, CSSProperties, useEffect, useRef, useMemo } from 'react';
import { getCategoryColorWithFallback, shouldUseThemeStyling, getCategoryImage } from '@/utils/categoryUtils';
import { formatCurrency } from '@/utils/helpers';
import type { CategoryGroup } from '@/types';
import { useData } from '@/context/DataContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { hexToRgba, lightenColor, darkenColor, hasValidColor } from '@/lib/colorUtils';
import { DEFAULT_SITE_NAME } from '@/api/remoteApi';

interface SidebarProps {
  categories: CategoryGroup[];
  selectedCategoryId: string | number;
  isAllSelected: boolean;
  isUsingThemeStyling: boolean;
  filters: any;
  filterOptions: any;
  hasActiveFilters: boolean;
  allPosts: any[];
  categoryColor: string;
  borderColor: string;
  onCategoryChange: (id: string | number) => void;
  onFilterChange: (categoryId: string | number, key: string, value: any) => void;
  onClearFilters: () => void;
  onClearAllFilters: () => void;
  setSearchQuery: (query: string) => void;
  theme?: any;
  t: any;
  APP_CONFIG: any;
}

interface FilterSelectOption {
  value: string | number;
  label: string;
}

interface FilterSelectProps {
  value: string | number;
  onChange: (value: any) => void;
  options: FilterSelectOption[];
  isDark: boolean;
  compact?: boolean;
}

interface FilterGroupProps {
  icon: string;
  title: string;
  children: React.ReactNode;
  isDark: boolean;
}

export const Sidebar = memo(({
  categories: propCategories,
  selectedCategoryId,
  isAllSelected,
  isUsingThemeStyling,
  filters,
  filterOptions,
  hasActiveFilters,
  allPosts: propAllPosts,
  categoryColor: propCategoryColor,
  borderColor: propBorderColor,
  onCategoryChange,
  onFilterChange,
  onClearFilters,
  onClearAllFilters,
  setSearchQuery,
  theme: propTheme,
  t,
  APP_CONFIG,
}: SidebarProps) => {
  const { currentSite } = useWebsite();
  // ✅ Use the data context for real-time updates
  const { allPosts: contextAllPosts, categories: contextCategories, lastUpdated } = useData();
  
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine,
    bodyBg,
    cardBg,
    categoryColor,
    selectedCategory,
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const [activeTab, setActiveTab] = useState<'categories' | 'filters'>('categories');
  
  // ✅ Determine if category styling should be used (same logic as header and footer)
  const hasCategorySelected = selectedCategory !== 'all' && selectedCategory !== null && selectedCategory !== undefined;
  const hasValidCategoryColor = hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;
  
  // ✅ Active color to use - fallback to site color if no category color
  const activeColor = shouldUseCategoryStyling ? categoryColor : siteColor;
  
  // Use data from context if available, otherwise fallback to props
  const categories = useMemo(() => {
    return contextCategories.length > 0 ? contextCategories : propCategories;
  }, [contextCategories, propCategories]);

  const allPosts = useMemo(() => {
    return contextAllPosts.length > 0 ? contextAllPosts : propAllPosts;
  }, [contextAllPosts, propAllPosts]);

  // Use theme values from app theme or props
  const isDark = propTheme?.isDarkMode ?? isDarkMode;
  const siteColorFinal = propTheme?.siteColor ?? siteColor;
  const siteColorLight = lightenColor(siteColorFinal, 60);
  const siteColorDark = darkenColor(siteColorFinal, 30);
  
  const hasPostsWithPrice = allPosts.some((post: any) => post.price > 0);

  // Track the selected category to persist across language changes
  const persistedCategoryRef = useRef<string | number>(isAllSelected ? 'all' : selectedCategoryId);
  const prevSiteIdRef = useRef(currentSite?.site_name || DEFAULT_SITE_NAME);

  // Update persisted category when selection changes
  useEffect(() => {
    if (!isAllSelected && selectedCategoryId !== 'all') {
      persistedCategoryRef.current = selectedCategoryId;
    }
  }, [selectedCategoryId, isAllSelected]);

  // Update categories and posts when context updates
  useEffect(() => {
    // Force re-render when data updates
    // This will happen automatically due to useMemo dependencies
  }, [lastUpdated]);

  // Handle site changes - reset to "All Categories" when site changes
  useEffect(() => {
    const unsubscribe = (window as any).addEventListener?.('siteChange', () => {
      console.log('🔄 Site changed, resetting sidebar to "All Categories"');
      
      if (!isAllSelected) {
        onCategoryChange('all');
      }
      onClearAllFilters();
      setSearchQuery('');
    });

    return () => {
      if (unsubscribe) {
        (window as any).removeEventListener?.('siteChange', unsubscribe);
      }
    };
  }, [onCategoryChange, onClearAllFilters, setSearchQuery, isAllSelected]);

  // Also listen for site changes via the context
  useEffect(() => {
    const currentSiteId = currentSite?.site_name || DEFAULT_SITE_NAME;
    if (prevSiteIdRef.current !== currentSiteId) {
      console.log('🔄 Site context changed, resetting sidebar to "All Categories"');
      
      if (!isAllSelected) {
        onCategoryChange('all');
      }
      onClearAllFilters();
      setSearchQuery('');
      prevSiteIdRef.current = currentSiteId;
    }
  }, [currentSite, onCategoryChange, onClearAllFilters, setSearchQuery, isAllSelected]);

  // Handle language changes - restore the persisted category
  useEffect(() => {
    const handleLanguageChange = () => {
      console.log('🔄 Language changed, restoring category:', persistedCategoryRef.current);
      
      const categoryId = persistedCategoryRef.current;
      
      if (categoryId && categoryId !== 'all') {
        const categoryExists = categories.some(c => c.category.id === categoryId);
        
        if (categoryExists) {
          onCategoryChange(categoryId);
          console.log('✅ Restored category:', categoryId);
        } else {
          onCategoryChange('all');
          console.log('🔄 Category not found, resetting to "All Categories"');
        }
      } else {
        onCategoryChange('all');
      }
      
      onClearAllFilters();
      setSearchQuery('');
    };

    window.addEventListener('languageChange', handleLanguageChange);
    
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange);
    };
  }, [categories, onCategoryChange, onClearAllFilters, setSearchQuery]);

  const getActiveFilterCount = () => {
    let count = 0;
    const categoryFilters = filters[selectedCategoryId] || {};
    Object.values(categoryFilters).forEach((value: any) => {
      if (Array.isArray(value) && value.length > 0) count++;
      else if (value !== null && value !== undefined && value !== '' && !Array.isArray(value)) count++;
    });
    return count;
  };

  const activeFilterCount = getActiveFilterCount();

  const getCategoryTags = () => {
    if (selectedCategoryId === 'all') {
      return filterOptions.tags || [];
    }
    return filterOptions.tags || [];
  };

  const categoryTags = getCategoryTags();
  const showTags = categoryTags.length > 0;

  // Get the color for the selected category based on mode
  const getSelectedColor = (catColor?: string) => {
    // If category styling is active, use the category color
    if (shouldUseCategoryStyling && catColor) {
      return catColor;
    }
    if (isDark) {
      return '#ffffff'; // White for dark mode
    }
    return catColor || siteColorFinal; // Category color or site color for light mode
  };

  // Get active background
  const getActiveBackground = (catColor?: string) => {
    const color = shouldUseCategoryStyling && catColor ? catColor : siteColorFinal;
    if (isDark) {
      return `${hexToRgba(color, 0.1)}`;
    }
    return `${hexToRgba(color, 0.10)}`;
  };

  // Get active border
  const getActiveBorder = (catColor?: string) => {
    const color = shouldUseCategoryStyling && catColor ? catColor : siteColorFinal;
    if (isDark) {
      return `${hexToRgba(color, 0.2)}`;
    }
    return `${hexToRgba(color, 0.20)}`;
  };

  // Get the background color based on selected category
  const getSidebarBackground = () => {
    if (isDark) {
      return 'linear-gradient(180deg, #0d1117 0%, #161b22 100%)';
    }
    if (!isAllSelected && shouldUseCategoryStyling) {
      return `${activeColor}08`;
    }
    if (!isAllSelected) {
      return `${siteColorFinal}10`;
    }
    return 'linear-gradient(180deg, #ffffff 0%, #fafbfc 100%)';
  };

  // Get the border color based on selected category
  const getSidebarBorderColor = () => {
    if (isDark) {
      return 'rgba(255,255,255,0.08)';
    }
    if (!isAllSelected && shouldUseCategoryStyling) {
      return `${activeColor}20`;
    }
    return 'rgba(0,0,0,0.06)';
  };

  // Get the shadow color based on selected category
  const getSidebarShadow = () => {
    if (isDark) {
      return '0 8px 40px rgba(0,0,0,0.4)';
    }
    if (!isAllSelected && shouldUseCategoryStyling) {
      return `0 8px 40px ${activeColor}20`;
    }
    if (!isAllSelected) {
      return `0 8px 40px ${siteColorFinal}15`;
    }
    return '0 8px 40px rgba(0,0,0,0.06)';
  };

  // Check if there are any filter options available
  const hasFilterOptions = () => {
    const hasAreas = filterOptions.areas && filterOptions.areas.length > 0;
    const hasLocations = filterOptions.locations && filterOptions.locations.length > 0;
    const hasBedrooms = filterOptions.bedrooms && filterOptions.bedrooms.length > 0;
    const hasBathrooms = filterOptions.bathrooms && filterOptions.bathrooms.length > 0;
    const hasPriceRange = hasPostsWithPrice && filterOptions.price_range && 
      (filterOptions.price_range.min !== null || filterOptions.price_range.max !== null);
    
    return hasAreas || hasLocations || hasBedrooms || hasBathrooms || hasPriceRange;
  };

  const showFilterTab = hasFilterOptions();

  // ✅ UPDATED: Get clear button style with SOLID backgrounds
  const getClearButtonStyle = (hasActive: boolean) => {
    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
    
    if (hasActive) {
      // Active button - solid color
      if (isDark) {
        return {
          background: shouldUseCategoryStyling ? color : '#ffffff',
          color: shouldUseCategoryStyling ? '#ffffff' : color,
          boxShadow: shouldUseCategoryStyling 
            ? `0 4px 16px ${hexToRgba(color, 0.3)}`
            : '0 4px 16px rgba(255,255,255,0.1)',
          border: `1.5px solid ${shouldUseCategoryStyling ? color : '#ffffff'}`
        };
      }
      return {
        background: color,
        color: '#ffffff',
        boxShadow: `0 4px 16px ${hexToRgba(color, 0.3)}`,
        border: `1.5px solid ${color}`
      };
    }
    // Inactive button - solid background with opacity
    if (isDark) {
      return {
        background: shouldUseCategoryStyling 
          ? hexToRgba(color, 0.15)
          : 'rgba(255,255,255,0.06)',
        color: shouldUseCategoryStyling ? color : '#8892a8',
        boxShadow: 'none',
        border: `1px solid ${shouldUseCategoryStyling 
          ? hexToRgba(color, 0.15)
          : 'rgba(255,255,255,0.06)'}`
      };
    }
    return {
      background: hexToRgba(color, 0.06),
      color: color,
      boxShadow: 'none',
      border: `1px solid ${hexToRgba(color, 0.10)}`
    };
  };

  // Get badge style based on mode
  const getBadgeStyle = () => {
    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
    if (isDark) {
      return {
        background: shouldUseCategoryStyling 
          ? `${hexToRgba(color, 0.2)}`
          : 'rgba(255,255,255,0.1)',
        color: '#ffffff'
      };
    }
    return {
      background: `linear-gradient(135deg, ${color}, ${color}dd)`,
      color: '#ffffff'
    };
  };

  // ✅ UPDATED: Get tag style with SOLID backgrounds
  const getTagStyle = (isActive: boolean) => {
    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
    
    if (isActive) {
      // Active tag - solid color
      if (isDark) {
        return {
          background: shouldUseCategoryStyling ? color : '#ffffff',
          border: `1.5px solid ${shouldUseCategoryStyling ? color : '#ffffff'}`,
          color: shouldUseCategoryStyling ? '#ffffff' : color,
          boxShadow: shouldUseCategoryStyling 
            ? `0 2px 8px ${hexToRgba(color, 0.3)}`
            : '0 2px 8px rgba(255,255,255,0.1)'
        };
      }
      return {
        background: color,
        border: `1.5px solid ${color}`,
        color: '#ffffff',
        boxShadow: `0 2px 8px ${hexToRgba(color, 0.3)}`
      };
    }
    
    // ✅ Inactive tag - solid background with opacity (NOT transparent)
    if (isDark) {
      return {
        background: shouldUseCategoryStyling 
          ? hexToRgba(color, 0.15)
          : 'rgba(255,255,255,0.08)',
        border: `1px solid ${shouldUseCategoryStyling 
          ? hexToRgba(color, 0.15)
          : 'rgba(255,255,255,0.06)'}`,
        color: shouldUseCategoryStyling ? color : '#8892a8',
        boxShadow: 'none'
      };
    }
    return {
      background: hexToRgba(color, 0.08), // Solid with 8% opacity - NOT transparent
      border: `1px solid ${hexToRgba(color, 0.12)}`,
      color: color,
      boxShadow: 'none'
    };
  };

  // Force re-render when theme changes
  const themeKey = `${isDark}-${siteColorFinal}-${shouldUseCategoryStyling}-${activeColor}`;

  return (
    <aside
      key={themeKey}
      style={{
        width: isMobile ? '100%' : '300px',
        minWidth: isMobile ? '100%' : '260px',
        borderRadius: '20px',
        border: `1px solid ${getSidebarBorderColor()}`,
        padding: '0',
        position: isMobile ? 'relative' : 'sticky',
        top: '100px',
        maxHeight: isMobile ? 'none' : 'calc(100vh - 120px)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        background: getSidebarBackground(),
        boxShadow: getSidebarShadow(),
        transition: 'all 0.3s ease',
        marginBottom: isMobile ? '20px' : '0',
      }}
      className="vehicles-sidebar"
    >
      {/* Header */}
      <div style={{
        padding: isSmallMobile ? '14px 16px 12px' : '20px 20px 16px',
        borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: isSmallMobile ? '6px' : '10px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: isSmallMobile ? '28px' : '36px',
            height: isSmallMobile ? '28px' : '36px',
            borderRadius: '12px',
            background: shouldUseCategoryStyling && !isAllSelected
              ? `${hexToRgba(activeColor, 0.15)}`
              : isDark 
                ? 'rgba(255,255,255,0.06)'
                : !isAllSelected 
                  ? `${siteColorFinal}25`
                  : `linear-gradient(135deg, ${siteColorFinal}20, ${siteColorFinal}08)`,
            border: `1px solid ${shouldUseCategoryStyling && !isAllSelected 
              ? hexToRgba(activeColor, 0.2)
              : (isDark ? 'rgba(255,255,255,0.06)' : (!isAllSelected ? `${siteColorFinal}30` : `${siteColorFinal}15`))}`
          }}>
            <span style={{ fontSize: isSmallMobile ? '0.9rem' : '1.1rem' }}>📂</span>
          </div>
          <div>
            <h3 style={{
              fontSize: isSmallMobile ? '0.85rem' : '1rem',
              fontWeight: '700',
              margin: 0,
              color: shouldUseCategoryStyling && !isAllSelected ? activeColor : (isDark ? '#e8edf5' : '#1a1f2e'),
              letterSpacing: '-0.01em',
              transition: 'color 0.3s ease',
            }}>
              {t('browse.title')}
            </h3>
            <p style={{
              fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
              margin: '2px 0 0',
              color: isDark ? '#8892a8' : '#6b7280'
            }}>
              {allPosts.length} {t('header.listings')}
            </p>
          </div>
        </div>
        {activeFilterCount > 0 && (
          <div style={{
            padding: '2px 10px',
            borderRadius: '20px',
            ...getBadgeStyle(),
            fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
            fontWeight: '600'
          }}>
            {activeFilterCount}
          </div>
        )}
      </div>

      {/* Tab Navigation - Only show if filter tab should be visible */}
      {showFilterTab && (
        <div style={{
          display: 'flex',
          padding: isSmallMobile ? '6px 12px 0' : '8px 16px 0',
          gap: '4px',
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        }}>
          <button
            style={{
              flex: 1,
              padding: isSmallMobile ? '6px 8px' : '8px 12px',
              border: 'none',
              background: activeTab === 'categories' 
                ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)')
                : 'transparent',
              cursor: 'pointer',
              fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
              fontWeight: activeTab === 'categories' ? '600' : '500',
              color: activeTab === 'categories' 
                ? (shouldUseCategoryStyling && !isAllSelected ? activeColor : (isDark ? '#e8edf5' : '#1a1f2e'))
                : (isDark ? '#8892a8' : '#9ca3af'),
              borderRadius: '8px',
              transition: 'all 0.2s ease',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
            onClick={() => setActiveTab('categories')}
          >
            📂 {t('post.browse')}
            {hasActiveFilters && (
              <span style={{
                marginLeft: '4px',
                fontSize: isSmallMobile ? '0.4rem' : '0.5rem',
                padding: '1px 6px',
                borderRadius: '10px',
                background: shouldUseCategoryStyling && !isAllSelected ? activeColor : (isDark ? 'rgba(255,255,255,0.15)' : siteColorFinal),
                color: '#ffffff',
                fontWeight: '700',
              }}>
                {activeFilterCount}
              </span>
            )}
          </button>
          <button
            style={{
              flex: 1,
              padding: isSmallMobile ? '6px 8px' : '8px 12px',
              border: 'none',
              background: activeTab === 'filters' 
                ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)')
                : 'transparent',
              cursor: 'pointer',
              fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
              fontWeight: activeTab === 'filters' ? '600' : '500',
              color: activeTab === 'filters' 
                ? (shouldUseCategoryStyling && !isAllSelected ? activeColor : (isDark ? '#e8edf5' : '#1a1f2e'))
                : (isDark ? '#8892a8' : '#9ca3af'),
              borderRadius: '8px',
              transition: 'all 0.2s ease',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              position: 'relative',
            }}
            onClick={() => setActiveTab('filters')}
          >
            ⚙️ {t('common.filter')}
          </button>
        </div>
      )}

      {/* Content */}
      <div style={{ 
        padding: isSmallMobile ? '8px 8px 12px' : '12px 12px 16px',
        flex: 1,
        overflowY: 'auto',
      }}>
        {(!showFilterTab || activeTab === 'categories') ? (
          <div>
            {/* All Categories */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: isSmallMobile ? '8px' : '12px',
                padding: isSmallMobile ? '8px 10px' : '12px 14px',
                borderRadius: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
                fontWeight: isAllSelected ? '600' : '500',
                marginBottom: '4px',
                background: isAllSelected 
                  ? getActiveBackground()
                  : 'transparent',
                border: isAllSelected 
                  ? `1px solid ${getActiveBorder()}`
                  : isDark 
                    ? '1.5px solid transparent'
                    : '1.5px solid transparent',
                color: isAllSelected 
                  ? (shouldUseCategoryStyling ? activeColor : getSelectedColor())
                  : (isDark ? '#8b949e' : '#333'),
                position: 'relative',
              }}
              onClick={() => onCategoryChange('all')}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: isSmallMobile ? '28px' : '32px',
                height: isSmallMobile ? '28px' : '32px',
                borderRadius: '10px',
                background: isAllSelected 
                  ? getActiveBackground()
                  : isDark ? 'rgba(255,255,255,0.05)' : '#f1f4f9',
                fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
                border: isAllSelected 
                  ? `1px solid ${getActiveBorder()}`
                  : 'none',
              }}>
                📊
              </div>
              <span style={{ 
                flex: 1, 
                fontWeight: isAllSelected ? '600' : '400',
                color: isAllSelected 
                  ? (shouldUseCategoryStyling ? activeColor : getSelectedColor())
                  : (isDark ? '#8b949e' : '#333'),
                fontSize: isSmallMobile ? '0.8rem' : '0.9rem'
              }}>
                {t('listings.all_categories')}
              </span>
              <span style={{
                fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
                fontWeight: '600',
                padding: isSmallMobile ? '1px 8px' : '2px 12px',
                borderRadius: '20px',
                background: isAllSelected
                  ? getActiveBackground()
                  : isDark ? 'rgba(255,255,255,0.06)' : '#f1f4f9',
                color: isAllSelected 
                  ? (shouldUseCategoryStyling ? activeColor : getSelectedColor())
                  : (isDark ? '#6b7280' : '#6b7280')
              }}>
                {allPosts.length}
              </span>
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  top: '20%',
                  height: '60%',
                  width: '3px',
                  borderRadius: '0 4px 4px 0',
                  background: shouldUseCategoryStyling ? activeColor : (isDark ? siteColorLight : siteColorFinal),
                  opacity: isAllSelected ? 1 : 0,
                  transition: 'opacity 0.2s ease',
                }}
              />
            </div>

            {/* Category Items */}
            {categories.map((item: CategoryGroup) => {
              const cat = item.category;
              const isActive = selectedCategoryId === cat.id;
              const postCount = cat.total_posts || item.posts?.length || 0;
              const imageUrl = getCategoryImage(cat);
              const catColor = getCategoryColorWithFallback(cat, siteColorFinal);

              const activeColor = shouldUseCategoryStyling ? (catColor || categoryColor) : getSelectedColor(catColor);
              const activeBg = getActiveBackground(catColor);
              const activeBorder = getActiveBorder(catColor);

              return (
                <div key={cat.id}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: isSmallMobile ? '8px' : '12px',
                      padding: isSmallMobile ? '8px 10px' : '10px 14px',
                      borderRadius: '14px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
                      fontWeight: isActive ? '600' : '500',
                      marginBottom: '2px',
                      background: isActive 
                        ? activeBg
                        : 'transparent',
                      border: isActive 
                        ? `1px solid ${activeBorder}`
                        : isDark 
                          ? '1.5px solid transparent'
                          : '1.5px solid transparent',
                      color: isActive 
                        ? activeColor
                        : (isDark ? '#8b949e' : '#333'),
                      position: 'relative',
                    }}
                    onClick={() => onCategoryChange(cat.id)}
                  >
                    {imageUrl ? (
                      <div style={{
                        width: isSmallMobile ? '28px' : '32px',
                        height: isSmallMobile ? '28px' : '32px',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: isActive 
                          ? isDark 
                            ? `2px solid ${shouldUseCategoryStyling ? catColor : 'rgba(255,255,255,0.15)'}`
                            : `2px solid ${catColor}`
                          : isDark 
                            ? '2px solid rgba(255,255,255,0.04)'
                            : 'none',
                        flexShrink: 0,
                        opacity: isActive ? 1 : (isDark ? 0.6 : 1)
                      }}>
                        <img
                          src={imageUrl}
                          alt={cat.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div style={{
                        width: isSmallMobile ? '28px' : '32px',
                        height: isSmallMobile ? '28px' : '32px',
                        borderRadius: '10px',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isActive 
                          ? activeBg
                          : isDark ? 'rgba(255,255,255,0.05)' : '#f1f4f9',
                        fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
                        border: isActive 
                          ? `1px solid ${activeBorder}`
                          : 'none',
                        color: isActive 
                          ? activeColor
                          : (isDark ? '#6b7280' : '#333')
                      }}>
                        ➝
                      </div>
                    )}
                    <span style={{ 
                      flex: 1, 
                      fontWeight: isActive ? '600' : '400',
                      color: isActive 
                        ? activeColor
                        : (isDark ? '#8b949e' : '#333'),
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontSize: isSmallMobile ? '0.8rem' : '0.9rem'
                    }}>
                      {cat.name}
                    </span>
                    <span style={{
                      fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
                      fontWeight: '600',
                      padding: isSmallMobile ? '1px 8px' : '2px 12px',
                      borderRadius: '20px',
                      background: isActive
                        ? activeBg
                        : isDark ? 'rgba(255,255,255,0.06)' : '#f1f4f9',
                      color: isActive 
                        ? activeColor
                        : (isDark ? '#6b7280' : '#6b7280')
                    }}>
                      {postCount}
                    </span>
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '20%',
                        height: '60%',
                        width: '3px',
                        borderRadius: '0 4px 4px 0',
                        background: shouldUseCategoryStyling && isActive ? catColor : (isDark ? siteColorLight : catColor),
                        opacity: isActive ? 1 : 0,
                        transition: 'opacity 0.2s ease',
                      }}
                    />
                  </div>

                  {/* Tags Section - UPDATED with solid backgrounds */}
                  {isActive && !isAllSelected && showTags && (
                    <div style={{
                      padding: isSmallMobile ? '4px 10px 8px 36px' : '8px 14px 12px 48px',
                      animation: 'fadeIn 0.3s ease'
                    }}>
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px',
                        padding: isSmallMobile ? '6px 8px' : '8px 10px',
                        borderRadius: '12px',
                        background: shouldUseCategoryStyling 
                          ? `${hexToRgba(activeColor, 0.06)}`
                          : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'),
                        border: `1px solid ${shouldUseCategoryStyling 
                          ? hexToRgba(activeColor, 0.1)
                          : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)')}`
                      }}>
                        {/*<div style={{
                          width: '100%',
                          fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                          fontWeight: '600',
                          color: shouldUseCategoryStyling ? activeColor : (isDark ? '#8892a8' : '#6b7280'),
                          marginBottom: '2px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          🏷️ {t('post.tags')}
                        </div>*/}
                        
                        <div style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '4px',
                          width: '100%'
                        }}>
                          {categoryTags.slice(0, isSmallMobile ? 6 : 10).map((tag: any) => {
                            const isTagActive = filters[selectedCategoryId]?.tags?.includes(tag.id) || false;
                            const tagStyle = getTagStyle(isTagActive);
                            return (
                              <button
                                key={tag.id}
                                style={{
                                  padding: isSmallMobile ? '2px 6px' : '3px 10px',
                                  borderRadius: '20px',
                                  border: tagStyle.border,
                                  fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s ease',
                                  background: tagStyle.background,
                                  color: tagStyle.color,
                                  fontWeight: isTagActive ? '600' : '400',
                                  whiteSpace: 'nowrap',
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  flexShrink: 1,
                                  minWidth: 0
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSearchQuery('');
                                  const currentTags = filters[selectedCategoryId]?.tags || [];
                                  const newTags = currentTags.includes(tag.id)
                                    ? currentTags.filter((id: number) => id !== tag.id)
                                    : [...currentTags, tag.id];
                                  onFilterChange(selectedCategoryId, 'tags', newTags);
                                }}
                              >
                                {tag.name}
                                <span style={{ 
                                  opacity: 0.6, 
                                  marginLeft: '2px',
                                  fontSize: isSmallMobile ? '0.45rem' : '0.55rem'
                                }}>
                                  ({tag.count})
                                </span>
                              </button>
                            );
                          })}
                          {categoryTags.length > (isSmallMobile ? 6 : 10) && (
                            <span style={{
                              fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                              color: isDark ? '#8892a8' : '#6b7280',
                              padding: '3px 6px'
                            }}>
                              +{categoryTags.length - (isSmallMobile ? 6 : 10)} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Tags Section for All Categories - UPDATED with solid backgrounds */}
            {isAllSelected && showTags && (
              <div style={{
                padding: isSmallMobile ? '4px 10px 8px 10px' : '8px 14px 12px 14px',
                animation: 'fadeIn 0.3s ease',
                marginTop: isSmallMobile ? '4px' : '8px'
              }}>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  padding: isSmallMobile ? '6px 8px' : '8px 10px',
                  borderRadius: '12px',
                  background: shouldUseCategoryStyling 
                    ? `${hexToRgba(activeColor, 0.06)}`
                    : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'),
                  border: `1px solid ${shouldUseCategoryStyling 
                    ? hexToRgba(activeColor, 0.1)
                    : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)')}`
                }}>
                  <div style={{
                    width: '100%',
                    fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                    fontWeight: '600',
                    color: shouldUseCategoryStyling ? activeColor : (isDark ? '#8892a8' : '#6b7280'),
                    marginBottom: '2px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    🏷️ {t('post.tags')}
                  </div>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '4px',
                    width: '100%'
                  }}>
                    {categoryTags.slice(0, isSmallMobile ? 6 : 10).map((tag: any) => {
                      const isTagActive = filters[selectedCategoryId]?.tags?.includes(tag.id) || false;
                      const tagStyle = getTagStyle(isTagActive);
                      return (
                        <button
                          key={tag.id}
                          style={{
                            padding: isSmallMobile ? '2px 6px' : '3px 10px',
                            borderRadius: '20px',
                            border: tagStyle.border,
                            fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            background: tagStyle.background,
                            color: tagStyle.color,
                            fontWeight: isTagActive ? '600' : '400',
                            whiteSpace: 'nowrap',
                            maxWidth: '100%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            flexShrink: 1,
                            minWidth: 0
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchQuery('');
                            const currentTags = filters[selectedCategoryId]?.tags || [];
                            const newTags = currentTags.includes(tag.id)
                              ? currentTags.filter((id: number) => id !== tag.id)
                              : [...currentTags, tag.id];
                            onFilterChange(selectedCategoryId, 'tags', newTags);
                          }}
                        >
                          {tag.name}
                          <span style={{ 
                            opacity: 0.6, 
                            marginLeft: '2px',
                            fontSize: isSmallMobile ? '0.45rem' : '0.55rem'
                          }}>
                            ({tag.count})
                          </span>
                        </button>
                      );
                    })}
                    {categoryTags.length > (isSmallMobile ? 6 : 10) && (
                      <span style={{
                        fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                        color: isDark ? '#8892a8' : '#6b7280',
                        padding: '3px 6px'
                      }}>
                        +{categoryTags.length - (isSmallMobile ? 6 : 10)} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ✅ Clear Filters Button - UPDATED with SOLID background */}
            <div style={{
              padding: isSmallMobile ? '8px 0 2px' : '12px 0 4px',
              borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
              marginTop: isSmallMobile ? '8px' : '12px',
            }}>
              <button
                style={{
                  padding: isSmallMobile ? '8px 12px' : '12px 16px',
                  width: '100%',
                  borderRadius: '12px',
                  fontSize: isSmallMobile ? '0.75rem' : '0.85rem',
                  fontWeight: '600',
                  transition: 'all 0.25s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  ...getClearButtonStyle(hasActiveFilters),
                  opacity: hasActiveFilters ? 1 : 0.6,
                  cursor: hasActiveFilters ? 'pointer' : 'default'
                }}
                onClick={hasActiveFilters ? onClearFilters : undefined}
                onMouseEnter={(e) => {
                  if (hasActiveFilters) {
                    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
                    e.currentTarget.style.transform = 'scale(1.02)';
                    if (!isDark) {
                      e.currentTarget.style.boxShadow = `0 6px 24px ${hexToRgba(color, 0.4)}`;
                    } else {
                      e.currentTarget.style.boxShadow = shouldUseCategoryStyling 
                        ? `0 6px 24px ${hexToRgba(color, 0.3)}`
                        : '0 6px 24px rgba(255,255,255,0.1)';
                    }
                  }
                }}
                onMouseLeave={(e) => {
                  if (hasActiveFilters) {
                    e.currentTarget.style.transform = 'scale(1)';
                    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
                    if (!isDark) {
                      e.currentTarget.style.boxShadow = `0 4px 16px ${hexToRgba(color, 0.3)}`;
                    } else {
                      e.currentTarget.style.boxShadow = shouldUseCategoryStyling 
                        ? `0 4px 16px ${hexToRgba(color, 0.3)}`
                        : '0 4px 16px rgba(255,255,255,0.05)';
                    }
                  }
                }}
              >
                <span>✕</span>
                {t('listings.clear_filters')}
                {activeFilterCount > 0 && (
                  <span style={{
                    fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                    opacity: 0.8,
                    fontWeight: '400',
                    padding: isSmallMobile ? '1px 6px' : '2px 10px',
                    borderRadius: '10px',
                    background: hasActiveFilters 
                      ? (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.2)')
                      : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'),
                  }}>
                    ({activeFilterCount})
                  </span>
                )}
              </button>
            </div>
          </div>

        ) : (
          /* Filters Tab */
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: isSmallMobile ? '10px' : '16px',
          }}>
            {/* Area Filter */}
            {filterOptions.areas && filterOptions.areas.length > 0 && (
              <FilterGroup 
                icon="📐" 
                title={t('listings.area')}
                isDark={isDark}
              >
                <FilterSelect
                  value={filters[selectedCategoryId]?.area || ''}
                  onChange={(value: any) => onFilterChange(selectedCategoryId, 'area', value)}
                  options={[
                    { value: '', label: `${t('listings.all_area')} (${filterOptions.areas.reduce((sum: number, ar: any) => sum + ar.count, 0)})` },
                    ...filterOptions.areas.map((area: any) => ({
                      value: area.name,
                      label: `${area.name} (${area.count})`
                    }))
                  ]}
                  isDark={isDark}
                  compact={isSmallMobile}
                  activeColor={shouldUseCategoryStyling ? activeColor : siteColorFinal}
                />
              </FilterGroup>
            )}

            {/* Location Filter */}
            {filterOptions.locations && filterOptions.locations.length > 0 && (
              <FilterGroup 
                icon="📍" 
                title={t('listings.location')}
                isDark={isDark}
              >
                <FilterSelect
                  value={filters[selectedCategoryId]?.location || ''}
                  onChange={(value: any) => onFilterChange(selectedCategoryId, 'location', value)}
                  options={[
                    { value: '', label: `${t('listings.all_locations')} (${filterOptions.locations.reduce((sum: number, loc: any) => sum + loc.count, 0)})` },
                    ...filterOptions.locations.map((location: any) => ({
                      value: location.name,
                      label: `${location.name} (${location.count})`
                    }))
                  ]}
                  isDark={isDark}
                  compact={isSmallMobile}
                  activeColor={shouldUseCategoryStyling ? activeColor : siteColorFinal}
                />
              </FilterGroup>
            )}

            {/* Bedrooms & Bathrooms */}
            {((filterOptions.bedrooms && filterOptions.bedrooms.length > 0) ||
              (filterOptions.bathrooms && filterOptions.bathrooms.length > 0)) && (
              <FilterGroup 
                icon="🏠" 
                title={t('listings.rooms')}
                isDark={isDark}
              >
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isSmallMobile ? '1fr' : '1fr 1fr',
                  gap: isSmallMobile ? '6px' : '10px',
                }}>
                  {filterOptions.bedrooms && filterOptions.bedrooms.length > 0 && (
                    <div>
                      <label style={{
                        fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                        fontWeight: '500',
                        color: isDark ? '#8892a8' : '#6b7280',
                        display: 'block',
                        marginBottom: '4px',
                      }}>
                        🛏 {t('listings.bedrooms')}
                      </label>
                      <FilterSelect
                        value={filters[selectedCategoryId]?.bedrooms || ''}
                        onChange={(value: any) => onFilterChange(selectedCategoryId, 'bedrooms', value ? Number(value) : null)}
                        options={[
                          { value: '', label: 'Any' },
                          ...filterOptions.bedrooms.map((bed: any) => ({
                            value: bed.value,
                            label: `${bed.value} (${bed.count})`
                          }))
                        ]}
                        isDark={isDark}
                        compact
                        activeColor={shouldUseCategoryStyling ? activeColor : siteColorFinal}
                      />
                    </div>
                  )}
                  {filterOptions.bathrooms && filterOptions.bathrooms.length > 0 && (
                    <div>
                      <label style={{
                        fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                        fontWeight: '500',
                        color: isDark ? '#8892a8' : '#6b7280',
                        display: 'block',
                        marginBottom: '4px',
                      }}>
                        🛁 {t('listings.bathrooms')}
                      </label>
                      <FilterSelect
                        value={filters[selectedCategoryId]?.bathrooms || ''}
                        onChange={(value: any) => onFilterChange(selectedCategoryId, 'bathrooms', value ? Number(value) : null)}
                        options={[
                          { value: '', label: 'Any' },
                          ...filterOptions.bathrooms.map((bath: any) => ({
                            value: bath.value,
                            label: `${bath.value} (${bath.count})`
                          }))
                        ]}
                        isDark={isDark}
                        compact
                        activeColor={shouldUseCategoryStyling ? activeColor : siteColorFinal}
                      />
                    </div>
                  )}
                </div>
              </FilterGroup>
            )}

            {/* Price Range */}
            {hasPostsWithPrice && filterOptions.price_range &&
              (filterOptions.price_range.min !== null || filterOptions.price_range.max !== null) && (
              <FilterGroup 
                icon="💰" 
                title={t('listings.price_range')}
                isDark={isDark}
              >
                <div style={{
                  display: 'flex',
                  gap: isSmallMobile ? '4px' : '8px',
                  flexDirection: isSmallMobile ? 'column' : 'row',
                }}>
                  <div style={{ flex: 1, width: isSmallMobile ? '100%' : 'auto' }}>
                    <input
                      type="number"
                      placeholder="Min"
                      style={{
                        padding: isSmallMobile ? '6px 10px' : '8px 12px',
                        width: '100%',
                        borderRadius: '10px',
                        border: `1.5px solid ${shouldUseCategoryStyling 
                          ? hexToRgba(activeColor, 0.15)
                          : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')}`,
                        fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
                        outline: 'none',
                        transition: 'all 0.2s ease',
                        backgroundColor: shouldUseCategoryStyling 
                          ? hexToRgba(activeColor, 0.04)
                          : (isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc'),
                        color: isDark ? '#e8edf5' : '#1a1f2e',
                      }}
                      value={filters[selectedCategoryId]?.priceRange?.min || ''}
                      onChange={(e) => {
                        const current = filters[selectedCategoryId]?.priceRange || {};
                        onFilterChange(selectedCategoryId, 'priceRange', {
                          ...current,
                          min: e.target.value ? Number(e.target.value) : null
                        });
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, width: isSmallMobile ? '100%' : 'auto' }}>
                    <input
                      type="number"
                      placeholder="Max"
                      style={{
                        padding: isSmallMobile ? '6px 10px' : '8px 12px',
                        width: '100%',
                        borderRadius: '10px',
                        border: `1.5px solid ${shouldUseCategoryStyling 
                          ? hexToRgba(activeColor, 0.15)
                          : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')}`,
                        fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
                        outline: 'none',
                        transition: 'all 0.2s ease',
                        backgroundColor: shouldUseCategoryStyling 
                          ? hexToRgba(activeColor, 0.04)
                          : (isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc'),
                        color: isDark ? '#e8edf5' : '#1a1f2e',
                      }}
                      value={filters[selectedCategoryId]?.priceRange?.max || ''}
                      onChange={(e) => {
                        const current = filters[selectedCategoryId]?.priceRange || {};
                        onFilterChange(selectedCategoryId, 'priceRange', {
                          ...current,
                          max: e.target.value ? Number(e.target.value) : null
                        });
                      }}
                    />
                  </div>
                </div>
                {filterOptions.price_range.min !== null && filterOptions.price_range.max !== null && (
                  <div style={{
                    marginTop: '6px',
                    padding: isSmallMobile ? '4px 8px' : '6px 12px',
                    borderRadius: '8px',
                    background: shouldUseCategoryStyling 
                      ? hexToRgba(activeColor, 0.04)
                      : (isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc'),
                    fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
                    color: isDark ? '#8892a8' : '#6b7280',
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}>
                    <span>Range</span>
                    <span style={{ 
                      fontWeight: '600', 
                      color: shouldUseCategoryStyling ? activeColor : (isDark ? '#e8edf5' : '#1a1f2e') 
                    }}>
                      {formatCurrency(filterOptions.price_range.min)} → {formatCurrency(filterOptions.price_range.max)}
                    </span>
                  </div>
                )}
              </FilterGroup>
            )}

            {/* ✅ Clear Filters Button - UPDATED with SOLID background */}
            {hasActiveFilters && (
              <div style={{
                padding: isSmallMobile ? '8px 0 2px' : '12px 0 4px',
                borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                marginTop: isSmallMobile ? '8px' : '12px',
              }}>
                <button
                  style={{
                    padding: isSmallMobile ? '8px 12px' : '12px 16px',
                    width: '100%',
                    borderRadius: '12px',
                    fontSize: isSmallMobile ? '0.75rem' : '0.85rem',
                    cursor: 'pointer',
                    fontWeight: '600',
                    transition: 'all 0.25s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    ...getClearButtonStyle(true),
                  }}
                  onClick={onClearFilters}
                  onMouseEnter={(e) => {
                    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
                    e.currentTarget.style.transform = 'scale(1.02)';
                    if (!isDark) {
                      e.currentTarget.style.boxShadow = `0 6px 24px ${hexToRgba(color, 0.4)}`;
                    } else {
                      e.currentTarget.style.boxShadow = shouldUseCategoryStyling 
                        ? `0 6px 24px ${hexToRgba(color, 0.3)}`
                        : '0 6px 24px rgba(255,255,255,0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    const color = shouldUseCategoryStyling ? activeColor : siteColorFinal;
                    if (!isDark) {
                      e.currentTarget.style.boxShadow = `0 4px 16px ${hexToRgba(color, 0.3)}`;
                    } else {
                      e.currentTarget.style.boxShadow = shouldUseCategoryStyling 
                        ? `0 4px 16px ${hexToRgba(color, 0.3)}`
                        : '0 4px 16px rgba(255,255,255,0.05)';
                    }
                  }}
                >
                  <span>✕</span>
                  {t('listings.clear_filters')}
                  {activeFilterCount > 0 && (
                    <span style={{
                      fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                      opacity: 0.8,
                      fontWeight: '400',
                      padding: isSmallMobile ? '1px 6px' : '2px 10px',
                      borderRadius: '10px',
                      background: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.2)',
                    }}>
                      ({activeFilterCount})
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
});

// Helper Components with proper typing
const FilterGroup: React.FC<FilterGroupProps> = ({ icon, title, children, isDark }) => (
  <div style={{
    padding: '10px 12px',
    borderRadius: '14px',
    background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)',
    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
  }}>
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      marginBottom: '8px',
    }}>
      <span style={{ fontSize: '0.8rem' }}>{icon}</span>
      <span style={{
        fontSize: '0.6rem',
        fontWeight: '600',
        color: isDark ? '#8892a8' : '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
      }}>
        {title}
      </span>
    </div>
    {children}
  </div>
);

const FilterSelect: React.FC<FilterSelectProps & { activeColor?: string }> = ({ 
  value, 
  onChange, 
  options, 
  isDark, 
  compact,
  activeColor 
}) => {
  const selectStyle: CSSProperties = {
    padding: compact ? '4px 8px' : '6px 10px',
    width: '100%',
    borderRadius: '10px',
    border: `1.5px solid ${activeColor ? hexToRgba(activeColor, 0.2) : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')}`,
    fontSize: compact ? '0.65rem' : '0.7rem',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.2s ease',
    backgroundColor: activeColor ? hexToRgba(activeColor, 0.04) : (isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc'),
    color: isDark ? '#e8edf5' : '#1a1f2e',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${isDark ? '%238892a8' : '%236b7280'}' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    paddingRight: '32px',
  };

  return (
    <select
      style={selectStyle}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((opt) => (
        <option key={String(opt.value)} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

// Add animation keyframes
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .vehicles-sidebar::-webkit-scrollbar {
      width: 4px;
    }
    .vehicles-sidebar::-webkit-scrollbar-track {
      background: transparent;
    }
    .vehicles-sidebar::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.1);
      border-radius: 10px;
    }
    @media (max-width: 768px) {
      .vehicles-sidebar {
        width: 100% !important;
        min-width: unset !important;
        position: relative !important;
        top: 0 !important;
        max-height: none !important;
        margin-bottom: 20px;
      }
    }
  `;
  document.head.appendChild(style);
}

Sidebar.displayName = 'Sidebar';