// app/[locale]/[site]/listings/ListingsClient.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback, Suspense, useRef } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useCategory } from '@/context/CategoryContext';
import { useTag } from '@/context/TagContext';
import { useData } from '@/context/DataContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useCategoryFilter } from '@/hooks/useCategoryFilter';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import {
  getCategoryColorWithFallback,
  shouldUseThemeStyling,
  getCategoryImage,
  getCategoryBanner,
} from '@/utils/categoryUtils';
import { getErrorDisplayConfig } from '@/utils/errorUtils';
import { APP_CONFIG } from '@/utils/constants';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { LoadingState } from '@/components/common/LoadingState';
import { PageContainer } from '@/components/common/PageContainer';
import ListingGrid from '@/components/listings/ListingGrid';
import ListingPagination from '@/components/listings/ListingPagination';
import { Sidebar } from '@/components/listings/ListingSidebar';
import {
  MobileTopBar,
  MobileCategoryDrawer,
  MobileFilterDrawer,
} from '@/components/listings/MobileComponents';
import {
  SortSelect,
  useSortedListings,
  useSort,
  type SortOption,
} from '@/components/listings/SortSelect';
import HeroSection from '@/components/listings/ListingsHeroSection';

import type { Post, CategoryGroup } from '@/types';

// ============================================================
// TYPES
// ============================================================
interface ListingsClientProps {
  locale?: string;
  siteSlug?: string;
  initialSiteData?: any;
  pageType?: string;
  showHeroSection?: boolean;
  showSidebar?: boolean;
  showFilters?: boolean;
  showSort?: boolean;
  showPagination?: boolean;
  postsPerPage?: number;
  gridColumns?: {
    desktop?: number;
    tablet?: number;
    mobile?: number;
  };
}

// ============================================================
// HELPERS - Now accept t as a parameter
// ============================================================
const getSelectedCategoryName = (
  categories: CategoryGroup[],
  selectedCategoryId: string | number,
  t: (key: string) => string
): string => {
  if (selectedCategoryId === 'all' || selectedCategoryId === null || selectedCategoryId === undefined) {
    return t('listings.all_categories');
  }
  const cat = categories.find(item => item.category.id === selectedCategoryId);
  return cat?.category?.name || t('browse.categories');
};

const getSelectedCategoryImage = (
  categories: CategoryGroup[],
  selectedCategoryId: string | number
): string | null => {
  if (selectedCategoryId === 'all' || selectedCategoryId === null || selectedCategoryId === undefined) {
    return null;
  }
  const cat = categories.find(item => item.category.id === selectedCategoryId);
  return cat?.category ? getCategoryImage(cat.category) : null;
};

const getSiteSlugFromParams = (params: any, currentSite: any): string => {
  return (params?.site as string) || 
         currentSite?.site_slug || 
         currentSite?.site_name?.toLowerCase().replace(/\s+/g, '-') || 
         'default';
};

// ============================================================
// MAIN LISTINGS CLIENT COMPONENT
// ============================================================
export default function ListingsClient({
  locale: propLocale,
  siteSlug: propSiteSlug,
  initialSiteData,
  pageType = 'listings',
  showHeroSection = true,
  showSidebar = true,
  showFilters = true,
  showSort = true,
  showPagination = true,
  postsPerPage = APP_CONFIG.POSTS_PER_PAGE,
  gridColumns = {
    desktop: 2,
    tablet: 2,
    mobile: 1,
  },
}: ListingsClientProps) {
  // ============================================
  // HOOKS
  // ============================================
  const params = useParams();
  const { t, locale: contextLocale } = useLanguage();
  const searchParams = useSearchParams();
  const { isMobile, isTablet } = useResponsive();
  const { currentSite } = useWebsite();

  // ✅ Use the shared data context
  const {
    categories,
    allPosts,
    popularPosts,
    isLoading,
    isError,
    error,
    refetch,
  } = useData();

  const {
    siteColor,
    isDarkMode,
    textMain,
    textSub,
    borderLine,
    bodyBg,
    setCategoryColor,
    setSelectedCategory: setThemeCategory,
  } = useAppTheme();

  const { selectedCategory: contextCategory, clearSelectedCategory } = useCategory();
  const { selectedTag: contextTag, clearSelectedTag } = useTag();

  // ============================================
  // COMPUTED VALUES
  // ============================================
  const locale = propLocale || contextLocale || 'en';
  const siteSlug = propSiteSlug || getSiteSlugFromParams(params, currentSite);
  const [siteData, setSiteData] = useState(initialSiteData || null);

  // ============================================
  // FILTER POSTS BY SITE SLUG
  // ============================================
  const siteFilteredPosts = useMemo(() => {
    if (!allPosts || allPosts.length === 0) return [];
    
    return allPosts.filter(post => {
      // Check if post has site_slug and it matches the URL param
      if (post.site_slug) {
        return post.site_slug === siteSlug;
      }
      // Fallback: check if site name matches
      if (post.site?.site_slug) {
        return post.site.site_slug === siteSlug;
      }
      // If no site_slug in post, use current site
      return post.site?.site_slug === currentSite?.site_slug;
    });
  }, [allPosts, siteSlug, currentSite]);

  // ============================================
  // STATE
  // ============================================
  const [activeHoverId, setActiveHoverId] = useState<number | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<'category' | 'filter' | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // ============================================
  // EFFECTS
  // ============================================
  
  // Handle initial load state
  useEffect(() => {
    if (!isLoading && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [isLoading, isInitialLoad]);

  // ============================================
  // CATEGORY FILTER HOOK - Using site filtered posts
  // ============================================
  const {
    selectedCategoryId,
    selectedCategory,
    isAllSelected,
    filters,
    searchQuery,
    currentPage,
    filterOptions,
    filteredPosts: baseFilteredPosts,
    hasActiveFilters,
    setSearchQuery,
    setCurrentPage,
    handleFilterChange,
    clearFilters,
    clearAllFilters,
    handleCategoryChange,
  } = useCategoryFilter({
    categories,
    allPosts: siteFilteredPosts, // Use site-filtered posts
    initialCategoryId: 'all',
    postsPerPage,
    searchParams,
  });

  // ============================================
  // APPLY CONTEXT (Category & Tag)
  // ============================================
  useEffect(() => {
    if (categories.length > 0 && contextCategory && !isLoading) {
      const foundCategory = categories.find(
        item =>
          item.category.slug === contextCategory.slug ||
          item.category.id === contextCategory.id
      );

      if (foundCategory && foundCategory.category.id !== selectedCategoryId) {
        handleCategoryChange(foundCategory.category.id);
        console.log('📂 Applied category from context:', contextCategory.name);
      }

      clearSelectedCategory();
    }
  }, [categories, contextCategory, handleCategoryChange, clearSelectedCategory, selectedCategoryId, isLoading]);

  useEffect(() => {
    if (contextTag && categories.length > 0 && siteFilteredPosts.length > 0 && !isLoading) {
      console.log('🏷️ Applying tag from context:', contextTag);

      let foundTag: any = null;
      let foundCategoryId: number | null = null;

      for (const post of siteFilteredPosts) {
        if (post.tags && post.tags.length > 0) {
          const tag = post.tags.find(
            t =>
              t.slug?.toLowerCase() === contextTag.slug?.toLowerCase() ||
              t.id === contextTag.id ||
              t.name?.toLowerCase() === contextTag.name?.toLowerCase()
          );
          if (tag) {
            foundTag = tag;
            foundCategoryId = post.categoryId || post.categories?.[0]?.id || null;
            break;
          }
        }
      }

      if (foundTag) {
        if (foundCategoryId) {
          const catGroup = categories.find(item => item.category.id === foundCategoryId);
          if (catGroup) {
            handleCategoryChange(foundCategoryId);
            console.log('📂 Set category for tag:', catGroup.category.name);
          }
        }

        const tagId = foundTag.id || foundTag.slug;
        handleFilterChange(selectedCategoryId, 'tags', [tagId]);
        console.log('🏷️ Applied tag from context:', foundTag.name, 'ID:', tagId);
      } else {
        console.warn('⚠️ Tag not found in posts:', contextTag);
      }

      setTimeout(() => {
        clearSelectedTag();
      }, 500);
    }
  }, [contextTag, categories, siteFilteredPosts, handleFilterChange, handleCategoryChange, selectedCategoryId, isLoading]);

  // ============================================
  // SORTING
  // ============================================
  const {
    sortBy,
    setSortBy,
    availableOptions,
  } = useSort('newest', baseFilteredPosts);

  const {
    sortedPosts: filteredPosts,
    totalPages,
    currentPagePosts: currentPosts,
    totalItems,
    hasPrices,
  } = useSortedListings({
    posts: baseFilteredPosts,
    sortBy,
    itemsPerPage: postsPerPage,
    currentPage,
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [sortBy, setCurrentPage]);

  // ============================================
  // THEME UPDATES
  // ============================================
  useEffect(() => {
    if (isAllSelected) {
      setCategoryColor(siteColor);
      setThemeCategory('all');
    } else {
      const cat = categories.find(item => item.category.id === selectedCategoryId);
      if (cat) {
        const color = isDarkMode
          ? siteColor
          : getCategoryColorWithFallback(cat.category, siteColor);
        setCategoryColor(color);
        setThemeCategory(selectedCategoryId);
      }
    }
  }, [selectedCategoryId, categories, isAllSelected, siteColor, isDarkMode, setCategoryColor, setThemeCategory]);

  // ============================================
  // HANDLERS
  // ============================================
  const handleCardHover = useCallback((postId: number) => {
    setActiveHoverId(postId);
  }, []);

  const handleCardLeave = useCallback(() => {
    setActiveHoverId(null);
  }, []);

  const handlePopularSearch = useCallback((searchTerm: string) => {
    setSearchQuery(searchTerm);
  }, [setSearchQuery]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleDrawerOpen = useCallback((drawer: 'category' | 'filter') => {
    setActiveDrawer(prev => prev === drawer ? null : drawer);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setActiveDrawer(null);
  }, []);

  const handleSortChange = useCallback((value: SortOption) => {
    setSortBy(value);
  }, [setSortBy]);

  // ============================================
  // DERIVED STATE FOR UI
  // ============================================
  const selectedCategoryName = useMemo(() =>
    getSelectedCategoryName(categories, selectedCategoryId, t),
    [categories, selectedCategoryId, t]
  );

  const selectedCategoryImage = useMemo(() =>
    getSelectedCategoryImage(categories, selectedCategoryId),
    [categories, selectedCategoryId]
  );

  const categoryColor = useMemo(() => {
    if (isAllSelected) return siteColor;
    const cat = categories.find(item => item.category.id === selectedCategoryId);
    if (!cat) return siteColor;
    if (isDarkMode) return siteColor;
    return getCategoryColorWithFallback(cat.category, siteColor);
  }, [categories, selectedCategoryId, isAllSelected, siteColor, isDarkMode]);

  const isUsingThemeStyling = useMemo(() => {
    if (isAllSelected) return true;
    if (isDarkMode) return true;
    const cat = categories.find(item => item.category.id === selectedCategoryId);
    return shouldUseThemeStyling(cat?.category);
  }, [categories, selectedCategoryId, isAllSelected, isDarkMode]);

  const borderColor = isUsingThemeStyling ? borderLine : (categoryColor + '20');

  // ============================================
  // GRID COLUMNS
  // ============================================
  const computedGridColumns = useMemo(() => {
    const cols = {
      desktop: gridColumns.desktop ?? 2,
      tablet: gridColumns.tablet ?? 2,
      mobile: gridColumns.mobile ?? 1,
    };
    
    if (isMobile) {
      return cols.mobile;
    }
    if (isTablet) {
      return cols.tablet;
    }
    return cols.desktop;
  }, [isMobile, isTablet, gridColumns]);

  // ============================================
  // EARLY RETURNS
  // ============================================
  if (isLoading && isInitialLoad) {
    return <LoadingState message={t('common.loading')} fullScreen />;
  }

  if (isError) {
    const errorConfig = getErrorDisplayConfig('unknown');
    return (
      <div style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <ErrorDisplay
          variant="error"
          title={t('common.error')}
          message={error?.message || t('error.notFoundMessage')}
          onRetry={handleRetry}
          error={error || undefined}
          isNetworkError={true}
          showDetails={false} 
        />
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <div style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <ErrorDisplay
          variant="empty"
          title={t('common.no_listings')}
          message={t('listings.no_listings_available')}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  // ============================================
  // RENDER FLAGS
  // ============================================
  const shouldShowSidebar = showSidebar && !isMobile;
  const shouldShowHero = showHeroSection;
  const shouldShowSort = showSort;
  const shouldShowPagination = showPagination;
  const shouldShowFilters = showFilters;

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <PageContainer fullWidth>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        
        @keyframes pulse-badge {
          0%, 100% { 
            opacity: 0.6;
            transform: scale(0.95);
          }
          50% { 
            opacity: 1;
            transform: scale(1.1);
          }
        }
        
        .vehicles-hero {
          padding: clamp(30px, 8vw, 60px) clamp(16px, 4vw, 20px);
          min-height: clamp(250px, 50vh, 420px);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          width: 100%;
        }
        
        .vehicles-hero-title {
          font-size: clamp(2rem, 6vw, 3.5rem);
          font-weight: 700;
          color: #fff;
          margin-bottom: 8px;
          text-shadow: 0 2px 20px rgba(0,0,0,0.3);
          letter-spacing: -0.02em;
        }
        
        .vehicles-hero-subtitle {
          font-size: clamp(0.85rem, 2.5vw, 1.1rem);
          color: rgba(255,255,255,0.9);
          text-shadow: 0 1px 10px rgba(0,0,0,0.2);
          margin-bottom: clamp(16px, 4vw, 25px);
        }
        
        .vehicles-search-input::placeholder {
          color: rgba(255,255,255,0.7);
        }
        
        .vehicles-search-wrapper {
          padding: clamp(10px, 2.5vw, 14px) clamp(14px, 3.5vw, 20px);
          max-width: 650px;
          margin: 0 auto;
          border-radius: 12px;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }
        
        /* Category Header */
        .vehicles-category-header {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: clamp(8px, 1.5vw, 16px) !important;
          flex-wrap: nowrap !important;
          padding: 0 !important;
          padding-bottom: clamp(12px, 2vw, 16px) !important;
          border-bottom: 1px solid ${(isAllSelected || isUsingThemeStyling) ? borderLine : borderColor} !important;
          margin-bottom: clamp(16px, 3vw, 24px) !important;
          min-height: 52px !important;
          width: 100% !important;
        }
        
        .vehicles-category-header-left {
          display: flex;
          align-items: center;
          gap: clamp(10px, 2vw, 16px);
          flex: 1;
          min-width: 0;
        }
        
        .vehicles-category-image {
          height: clamp(32px, 5vw, 44px);
          width: clamp(32px, 5vw, 44px);
          border-radius: 10px;
          object-fit: contain;
          flex-shrink: 0;
          background: ${isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'};
        }
        
        .vehicles-category-info {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        
        .vehicles-category-title-row {
          display: flex;
          align-items: center;
          gap: clamp(6px, 1.2vw, 12px);
          flex-wrap: wrap;
        }
        
        .vehicles-category-header-title {
          font-size: clamp(0.85rem, 2.2vw, 1.5rem) !important;
          font-weight: 700 !important;
          margin: 0 !important;
          color: ${(isAllSelected || isUsingThemeStyling) ? (isDarkMode ? '#ffffff' : siteColor) : (isDarkMode ? '#ffffff' : categoryColor)} !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          line-height: 1.3 !important;
        }
        
        .vehicles-category-count {
          font-size: clamp(0.65rem, 1.4vw, 0.85rem) !important;
          margin: 0 !important;
          color: ${isDarkMode ? 'rgba(255,255,255,0.7)' : textSub} !important;
          white-space: nowrap !important;
          flex-shrink: 0;
        }
        
        /* Mobile Clear Button - X only */
        .vehicles-mobile-clear-btn {
          display: none !important;
          padding: 0;
          border-radius: 50%;
          border: 1px solid ${(isAllSelected || isUsingThemeStyling) ? borderLine : borderColor};
          background: transparent;
          cursor: pointer;
          color: ${isDarkMode ? '#ffffff' : ((isAllSelected || isUsingThemeStyling) ? textSub : categoryColor)};
          flex-shrink: 0;
          transition: all 0.15s ease;
          width: 28px;
          height: 28px;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          line-height: 1;
          font-weight: 300;
        }
        
        .vehicles-mobile-clear-btn:hover {
          background: ${isDarkMode ? 'rgba(255,255,255,0.1)' : ((isAllSelected || isUsingThemeStyling) ? 'rgba(0,0,0,0.03)' : `${categoryColor}10`)};
        }
        
        .vehicles-mobile-clear-btn:active {
          transform: scale(0.9);
        }
        
        .vehicles-header-actions {
          display: flex;
          align-items: center;
          gap: clamp(6px, 1.2vw, 12px);
          flex-shrink: 0;
          margin-left: auto;
        }
        
        /* Desktop clear button */
        .vehicles-clear-filters-btn {
          padding: 5px 14px;
          border-radius: 8px;
          border: 1px solid ${(isAllSelected || isUsingThemeStyling) ? borderLine : borderColor};
          background: transparent;
          font-size: clamp(0.65rem, 1.4vw, 0.8rem);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
          transition: all 0.15s ease;
          white-space: nowrap;
          color: ${isDarkMode ? 'rgba(255,255,255,0.8)' : ((isAllSelected || isUsingThemeStyling) ? textSub : categoryColor)};
          font-weight: 500;
        }
        
        .vehicles-clear-filters-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          background: ${isDarkMode ? 'rgba(255,255,255,0.05)' : ((isAllSelected || isUsingThemeStyling) ? 'rgba(0,0,0,0.03)' : `${categoryColor}10`)};
        }
        
        .vehicles-clear-filters-btn:active {
          transform: scale(0.96);
        }
        
        .vehicles-sort-select {
          padding: 5px 32px 5px 12px;
          border-radius: 8px;
          border: 1px solid ${(isAllSelected || isUsingThemeStyling) ? borderLine : borderColor};
          background: transparent;
          font-size: clamp(0.65rem, 1.4vw, 0.8rem);
          cursor: pointer;
          transition: all 0.15s ease;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${isDarkMode ? '%23ffffff' : '%23666'}' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          background-size: 10px;
          min-width: 100px;
          color: ${isDarkMode ? '#ffffff' : textMain};
          font-weight: 500;
        }
        
        .vehicles-sort-select:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        
        .vehicles-sort-select:focus {
          outline: none;
          border-color: ${categoryColor};
          box-shadow: 0 0 0 3px ${categoryColor}25;
        }
        
        .vehicles-sort-select option {
          background-color: ${isDarkMode ? '#1a2332' : '#ffffff'};
          color: ${isDarkMode ? '#ffffff' : '#000000'};
        }
        
        .vehicles-pagination-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }
        
        .vehicles-pagination-number {
          transition: all 0.2s ease;
          min-width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .vehicles-category-item {
          transition: all 0.15s ease;
        }
        
        .vehicles-category-item:hover {
          background-color: ${isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'};
        }
        
        .vehicles-sidebar-filter-select {
          transition: all 0.15s ease;
        }
        
        .vehicles-sidebar-filter-select:hover {
          border-color: ${categoryColor};
        }
        
        .mobile-category-btn,
        .mobile-filter-btn {
          transition: all 0.2s ease;
        }
        .mobile-category-btn:active,
        .mobile-filter-btn:active {
          transform: scale(0.96);
        }
        
        @media (max-width: 1024px) {
          .vehicles-layout {
            flex-direction: column;
          }
          .vehicles-sidebar {
            width: 100% !important;
            min-width: unset !important;
            position: relative !important;
            top: 0 !important;
            max-height: none !important;
            margin-bottom: 20px;
          }
        }
        
        @media (max-width: 768px) {
          .vehicles-vehicle-grid {
            grid-template-columns: 1fr !important;
          }
          .vehicles-pagination-number {
            min-width: 32px !important;
            height: 32px !important;
            font-size: 0.8rem !important;
          }
          .vehicles-pagination-arrow svg {
            width: 16px !important;
            height: 16px !important;
          }
          .vehicles-search-wrapper {
            padding: 10px 14px !important;
            max-width: 100% !important;
          }
          .vehicles-mobile-top-bar-button {
            font-size: 0.75rem !important;
            padding: 6px 10px !important;
          }
          .mobile-category-btn-text,
          .mobile-filter-btn-text {
            font-size: 0.7rem !important;
          }
          
          .vehicles-category-header {
            padding-bottom: clamp(10px, 1.5vw, 12px) !important;
            gap: 6px !important;
            min-height: 44px !important;
          }
          
          .vehicles-category-header-left {
            gap: 8px !important;
            flex: 1;
          }
          
          .vehicles-category-image {
            height: 28px !important;
            width: 28px !important;
            border-radius: 8px !important;
          }
          
          .vehicles-category-title-row {
            gap: 6px !important;
          }
          
          .vehicles-category-header-title {
            font-size: clamp(0.75rem, 2.5vw, 0.9rem) !important;
          }
          
          .vehicles-category-count {
            font-size: clamp(0.55rem, 1.8vw, 0.7rem) !important;
          }
          
          /* SHOW mobile clear button on small devices only */
          .vehicles-mobile-clear-btn {
            display: flex !important;
            width: 24px !important;
            height: 24px !important;
            font-size: 12px !important;
          }
          
          /* Hide desktop clear button on mobile */
          .vehicles-clear-filters-btn {
            display: none !important;
          }
          
          .vehicles-header-actions {
            gap: 4px !important;
          }
          
          .vehicles-sort-select {
            padding: 3px 28px 3px 8px !important;
            font-size: clamp(0.55rem, 1.6vw, 0.65rem) !important;
            min-width: 70px !important;
            background-position: right 6px center !important;
            background-size: 8px !important;
            border-radius: 6px !important;
          }
        }
        
        @media (max-width: 480px) {
          .popular-searches-list {
            gap: 6px !important;
          }
          .popular-search-tag {
            font-size: 0.7rem !important;
            padding: 4px 10px !important;
          }
          
          .vehicles-category-header {
            padding-bottom: clamp(8px, 1vw, 10px) !important;
            gap: 4px !important;
            min-height: 38px !important;
          }
          
          .vehicles-category-header-left {
            gap: 6px !important;
          }
          
          .vehicles-category-image {
            height: 22px !important;
            width: 22px !important;
            border-radius: 6px !important;
          }
          
          .vehicles-category-title-row {
            gap: 4px !important;
          }
          
          .vehicles-category-header-title {
            font-size: clamp(0.65rem, 2.2vw, 0.75rem) !important;
          }
          
          .vehicles-category-count {
            font-size: clamp(0.5rem, 1.5vw, 0.6rem) !important;
          }
          
          .vehicles-mobile-clear-btn {
            width: 20px !important;
            height: 20px !important;
            font-size: 10px !important;
          }
          
          .vehicles-header-actions {
            gap: 3px !important;
          }
          
          .vehicles-sort-select {
            padding: 2px 22px 2px 6px !important;
            font-size: clamp(0.5rem, 1.4vw, 0.55rem) !important;
            min-width: 55px !important;
            background-position: right 4px center !important;
            background-size: 6px !important;
            border-radius: 4px !important;
          }
        }
        
        @media (max-width: 360px) {
          .vehicles-category-header-title {
            font-size: 0.6rem !important;
          }
          
          .vehicles-category-count {
            font-size: 0.45rem !important;
          }
          
          .vehicles-mobile-clear-btn {
            display: none !important;
          }
          
          .vehicles-sort-select {
            min-width: 45px !important;
            font-size: 0.45rem !important;
            padding: 2px 18px 2px 4px !important;
          }
        }
      `}</style>

      {/* Hero Section - Conditionally rendered */}
      {shouldShowHero && (
        <HeroSection
          isAllSelected={isAllSelected}
          isUsingThemeStyling={isUsingThemeStyling}
          selectedCategory={selectedCategory}
          selectedCategoryName={selectedCategoryName}
          searchQuery={searchQuery}
          filteredPosts={filteredPosts}
          popularPosts={popularPosts}
          onSearchChange={setSearchQuery}
          onPopularSearch={handlePopularSearch}
          t={t}
        />
      )}

      {/* Mobile Category & Filter Bar - Only if filters are enabled */}
      {isMobile && showFilters && (
        <MobileTopBar
          selectedCategoryName={selectedCategoryName}
          selectedCategoryImage={selectedCategoryImage}
          isAllSelected={isAllSelected}
          isUsingThemeStyling={isUsingThemeStyling}
          hasActiveFilters={hasActiveFilters}
          categoryColor={categoryColor}
          onCategoryOpen={() => handleDrawerOpen('category')}
          onFilterOpen={() => handleDrawerOpen('filter')}
          theme={{
            isDarkMode,
            siteColor,
            textMain,
            textSub,
            borderLine,
          }}
          borderColor={borderColor}
          t={t}
        />
      )}

      {/* Layout: Sidebar + Content */}
      <div
        style={{
          display: 'flex',
          gap: 'clamp(16px, 4vw, 28px)',
          alignItems: 'flex-start',
          maxWidth: '1400px',
          margin: '0 auto',
          padding: 'clamp(14px, 2vw, 18px) clamp(16px, 3vw, 20px)',
          paddingBottom: isMobile ? 'clamp(30px, 8vw, 60px)' : 'clamp(40px, 8vw, 60px)',
        }}
        className="vehicles-layout"
      >
        {/* LEFT SIDEBAR - Desktop only, conditionally rendered */}
        {shouldShowSidebar && (
          <Sidebar
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            isAllSelected={isAllSelected}
            isUsingThemeStyling={isUsingThemeStyling}
            filters={filters}
            filterOptions={filterOptions}
            hasActiveFilters={hasActiveFilters}
            allPosts={siteFilteredPosts}
            categoryColor={categoryColor}
            borderColor={borderColor}
            onCategoryChange={handleCategoryChange}
            onFilterChange={handleFilterChange}
            onClearFilters={() => clearFilters(selectedCategoryId)}
            onClearAllFilters={clearAllFilters}
            setSearchQuery={setSearchQuery}
            theme={{
              isDarkMode,
              siteColor,
              textMain,
              textSub,
              borderLine,
            }}
            t={t}
            APP_CONFIG={APP_CONFIG}
          />
        )}

        {/* MAIN CONTENT - Takes full width when sidebar is hidden */}
        <main style={{
          flex: 1,
          minWidth: 0,
          width: '100%',
        }}>
          {selectedCategory || isAllSelected ? (
            <>
              <div className="vehicles-category-header">
                <div className="vehicles-category-header-left">
                  {!isAllSelected && !isUsingThemeStyling && selectedCategory && 'image' in selectedCategory && selectedCategory.image && (
                    <img
                      src={getCategoryImage(selectedCategory) || ''}
                      alt={selectedCategory.name}
                      className="vehicles-category-image"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="vehicles-category-info">
                    <div className="vehicles-category-title-row">
                      <h2 className="vehicles-category-header-title">
                        {isAllSelected ? t('hero.allCategories') : (selectedCategory?.name || t('listings.listings'))}
                      </h2>
                      {hasActiveFilters && (
                        <button
                          className="vehicles-mobile-clear-btn"
                          onClick={() => clearFilters(selectedCategoryId)}
                          aria-label="Clear filters"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <p className="vehicles-category-count">
                       {t('listings.records_found', { count: filteredPosts.length })}
                    </p>
                  </div>
                </div>

                {/* Header Actions: Clear Filters (desktop only) + Sort */}
                <div className="vehicles-header-actions">
                  {hasActiveFilters && showFilters && (
                    <button
                      className="vehicles-clear-filters-btn"
                      onClick={() => clearFilters(selectedCategoryId)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px', flexShrink: 0 }}>
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                      <span>{t('listings.clear_filters')}</span>
                    </button>
                  )}
                  
                  {showSort && (
                    <SortSelect
                      value={sortBy}
                      onChange={handleSortChange}
                      theme={{
                        isDarkMode,
                        siteColor,
                        textMain,
                        textSub,
                        borderLine,
                      }}
                      borderColor={borderColor}
                      posts={baseFilteredPosts}
                      options={availableOptions}
                    />
                  )}
                </div>
              </div>

              {currentPosts.length > 0 ? (
                <>
                  <ListingGrid
                    posts={currentPosts}
                    theme={{
                      isDarkMode,
                      siteColor,
                      textMain,
                      textSub,
                      borderLine,
                    }}
                    type="recent"
                    onHover={handleCardHover}
                    onLeave={handleCardLeave}
                    activeHoverId={activeHoverId}
                    showViews
                    priority={currentPage === 1}
                    gap={isMobile ? '16px' : '30px'}
                    columns={computedGridColumns}
                    imageHeight="clamp(250px, 50vw, 350px)"
                  />

                  {showPagination && (
                    <ListingPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                      theme={{
                        isDarkMode,
                        textMain,
                        textSub,
                        borderLine,
                      }}
                      color={categoryColor}
                    />
                  )}
                </>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: 'clamp(40px, 10vw, 60px) clamp(20px, 5vw, 40px)',
                  borderRadius: '12px',
                  border: `1px solid ${(isAllSelected || isUsingThemeStyling) ? borderLine : borderColor}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: (isAllSelected || isUsingThemeStyling)
                    ? (isDarkMode ? '#161b22' : '#ffffff')
                    : `${categoryColor}06`
                }}>
                  <span style={{ fontSize: '3rem', marginBottom: '10px' }}>🔍</span>
                  <h3 style={{ color: textMain, margin: '10px 0' }}>{t('listing.noResults')}</h3>
                  <p style={{ color: textSub }}>
                    {searchQuery
                      ? t('listings.no_results_category', { query: searchQuery })
                      : t('listings.no_results_description')}
                  </p>
                  {(searchQuery || hasActiveFilters) && (
                    <button
                      style={{
                        padding: 'clamp(8px, 2vw, 10px) clamp(16px, 4vw, 24px)',
                        borderRadius: '8px',
                        border: 'none',
                        fontWeight: '600',
                        cursor: 'pointer',
                        marginTop: '8px',
                        backgroundColor: categoryColor,
                        color: '#fff'
                      }}
                      onClick={clearAllFilters}
                    >
                      {t('listings.clear_all')}
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '300px'
            }}>
              <p style={{ color: textSub }}>{t('common.select_category')}</p>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Drawers - Only if filters are enabled */}
      {showFilters && (
        <>
          <MobileCategoryDrawer
            isOpen={activeDrawer === 'category'}
            onClose={handleDrawerClose}
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            isAllSelected={isAllSelected}
            allPosts={siteFilteredPosts}
            onCategoryChange={handleCategoryChange}
            theme={{
              isDarkMode,
              siteColor,
              textMain,
              textSub,
              borderLine,
            }}
            t={t}
          />

          <MobileFilterDrawer
            isOpen={activeDrawer === 'filter'}
            onClose={handleDrawerClose}
            selectedCategoryId={selectedCategoryId}
            filters={filters}
            filterOptions={filterOptions}
            hasActiveFilters={hasActiveFilters}
            onFilterChange={handleFilterChange}
            onClearFilters={() => clearFilters(selectedCategoryId)}
            theme={{
              isDarkMode,
              siteColor,
              textMain,
              textSub,
              borderLine,
            }}
            t={t}
          />
        </>
      )}
    </PageContainer>
  );
}