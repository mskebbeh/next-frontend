// app/HomeClient.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy, memo, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
import { useWebsite, useHeroTypeFromContext } from '@/context/WebsiteContext';
import { useResponsive } from '@/hooks/useResponsive';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import ListingGrid from '@/components/listings/ListingGrid';
import { DEFAULT_SITE_NAME } from '@/api/remoteApi';
import HeroSectionSelector from '@/components/home/slider/HeroSectionSelector';
import type { HeroType } from '@/components/home/slider/HeroSectionSelector';

// Lazy loaded components
const SearchSectionHeader = lazy(() => 
  import('@/components/home/search/SearchSectionHeader').then(mod => ({ default: mod.default || mod }))
);

const BrowseByCategory = lazy(() => 
  import('@/components/home/categories/BrowseByCategory').then(mod => ({ default: mod.default || mod }))
);

const TabGroup = lazy(() => 
  import('@/components/home/tabs/TabGroup').then(mod => ({ default: mod.default || mod }))
);

const EmptyState = lazy(() => 
  import('@/components/common/EmptyState').then(mod => ({ default: mod.default || mod }))
);

import type { Post, TabItem } from '@/types';

// ============================================================
// CONSTANTS
// ============================================================

const MAX_DISPLAY_ITEMS = 8;
const MOBILE_MAX_DISPLAY_ITEMS = 6;
const SKELETON_COUNT = 8;

// ============================================================
// HOME CLIENT PROPS
// ============================================================

interface GridColumns {
  desktop?: number;
  tablet?: number;
  mobile?: number;
}

interface HomeClientProps {
  siteSlug: string;
  locale?: string;
  gridColumns?: GridColumns;
  maxDisplayItems?: number;
  mobileMaxDisplayItems?: number;
  initialSiteData?: any;
  pageType?: string;
}

// ============================================================
// DEFAULT GRID CONFIG
// ============================================================

const DEFAULT_GRID_COLUMNS: GridColumns = {
  desktop: 3,
  tablet: 2,
  mobile: 1,
};

// ============================================================
// HOME CONTENT SKELETON
// ============================================================

function HomeContentSkeleton({ columns = 2 }: { columns?: number }) {
  const { isDarkMode, siteColor, borderLine } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const getSkeletonColor = (opacity: number = 0.05) => {
    return isDarkMode ? `rgba(255,255,255,${opacity})` : `rgba(0,0,0,${opacity})`;
  };

  const getSkeletonPulse = (delay: string = '0s') => ({
    animation: 'skeletonPulse 1.5s ease-in-out infinite',
    animationDelay: delay,
  });

  let gridTemplateColumns = '1fr';
  if (!isMobile) {
    if (columns >= 4) gridTemplateColumns = 'repeat(auto-fill, minmax(220px, 1fr))';
    else if (columns === 3) gridTemplateColumns = 'repeat(auto-fill, minmax(280px, 1fr))';
    else if (columns === 2) gridTemplateColumns = 'repeat(auto-fill, minmax(320px, 1fr))';
    else gridTemplateColumns = '1fr';
  } else if (isSmallMobile) {
    gridTemplateColumns = '1fr';
  } else {
    gridTemplateColumns = '1fr 1fr';
  }

  return (
    <div style={{ 
      maxWidth: '1400px', 
      margin: '0 auto', 
      padding: isMobile ? '0 16px 60px 16px' : '0 24px 80px 24px',
      width: '100%'
    }}>
      <div style={{ padding: '20px 0' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: gridTemplateColumns,
          gap: isMobile ? '12px' : '24px',
        }}>
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <div
              key={i}
              style={{
                borderRadius: '10px',
                border: `1px solid ${borderLine}`,
                overflow: 'hidden',
                padding: '10px 14px',
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : '#ffffff',
                ...getSkeletonPulse(`${i * 0.08}s`),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  flexShrink: 0,
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: getSkeletonColor(0.08),
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <div style={{
                      height: '16px',
                      width: '60%',
                      borderRadius: '4px',
                      backgroundColor: getSkeletonColor(0.08),
                    }} />
                    <div style={{
                      height: '20px',
                      width: '30px',
                      borderRadius: '30px',
                      backgroundColor: getSkeletonColor(0.06),
                    }} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                    {[1, 2, 3].map((j) => (
                      <div
                        key={j}
                        style={{
                          height: '14px',
                          width: j === 1 ? '40px' : j === 2 ? '50px' : '30px',
                          borderRadius: '4px',
                          backgroundColor: getSkeletonColor(0.05),
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes skeletonPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// MEMOIZED SUB-COMPONENTS
// ============================================================

interface CategoryFilterButtonsProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  isMobile: boolean;
}

const CategoryFilterButtons = memo<CategoryFilterButtonsProps>(({ 
  categories, 
  activeCategory, 
  onCategoryChange, 
  isMobile
}) => {
  const { siteColor, textSub, borderLine, isDarkMode } = useAppTheme();
  
  if (categories.length <= 1) return null;
  
  const getButtonStyles = (isActive: boolean) => ({
    padding: isMobile ? '6px 16px' : '8px 24px',
    borderRadius: '50px',
    fontSize: isMobile ? '0.75rem' : '0.85rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    letterSpacing: '0.5px',
    fontWeight: isActive ? '600' : '500',
    backgroundColor: isActive ? siteColor : 'transparent',
    border: `1px solid ${isActive ? siteColor : (isDarkMode ? '#30363d' : '#e5e7eb')}`,
    color: isActive ? '#ffffff' : textSub,
    transform: isActive ? 'scale(1.05)' : 'scale(1)',
    boxShadow: isActive ? `0 4px 12px ${siteColor}40` : 'none',
  });

  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: isMobile ? '8px' : '12px',
      marginBottom: isMobile ? '25px' : '35px',
      justifyContent: 'center',
      padding: '0 10px'
    }}>
      {categories.map((category) => {
        const isActive = activeCategory === category;
        return (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            style={getButtonStyles(isActive)}
          >
            {category === 'All' ? 'All Categories' : category.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
});

CategoryFilterButtons.displayName = 'CategoryFilterButtons';

const SectionDivider = memo(({ icon }: { icon: string }) => {
  const { borderLine, siteColor } = useAppTheme();
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      margin: '40px 0 30px 0',
      padding: '0 20px'
    }}>
      <span style={{ flex: 1, height: '1px', maxWidth: '120px', backgroundColor: borderLine }} />
      <span style={{ fontSize: '1.5rem', fontWeight: '700', color: siteColor }}>{icon}</span>
      <span style={{ flex: 1, height: '1px', maxWidth: '120px', backgroundColor: borderLine }} />
    </div>
  );
});

SectionDivider.displayName = 'SectionDivider';

// ============================================================
// SEARCH HOOK
// ============================================================

const useSearch = (allPosts: Post[], query: string, searchCategory: string): Post[] => {
  return useMemo(() => {
    if (!query.trim() || !allPosts.length) return [];
    
    const lowerQuery = query.toLowerCase();
    const isAllCategory = searchCategory === 'All';
    
    return allPosts.filter(post => {
      const matchesQuery = 
        post.title?.toLowerCase().includes(lowerQuery) ||
        post.body?.toLowerCase().includes(lowerQuery) ||
        post.slug?.toLowerCase().includes(lowerQuery) ||
        post.categoryName?.toLowerCase().includes(lowerQuery) ||
        post.tags?.some(tag => tag.name?.toLowerCase().includes(lowerQuery));

      if (!matchesQuery) return false;

      return isAllCategory ||
        post.categorySlug === searchCategory ||
        post.categories?.some(cat =>
          cat.slug === searchCategory || cat.id.toString() === searchCategory
        );
    });
  }, [allPosts, query, searchCategory]);
};

// ============================================================
// MAIN HOME CLIENT COMPONENT
// ============================================================

function HomeContent({ 
  siteSlug: propSiteSlug,
  locale: propLocale,
  gridColumns: propGridColumns = {},
  maxDisplayItems = MAX_DISPLAY_ITEMS,
  mobileMaxDisplayItems = MOBILE_MAX_DISPLAY_ITEMS,
  initialSiteData,
  pageType,
}: HomeClientProps) {
  const params = useParams();
  const router = useRouter();
  const { locale: contextLocale, t, getLocalizedHref } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const { isMobile, isSmallMobile, isTablet } = useResponsive();
  
  const { 
    allPosts, 
    categories, 
    recentPosts, 
    popularPosts, 
    featuredPosts, 
    sliders,
    isLoading,
    isError,
    error,
    refetch,
    lastUpdated
  } = useData();
  
  const { 
    isDarkMode, 
    bodyBg, 
    siteColor, 
    textMain,
    textSub,
    borderLine,
  } = useAppTheme();

  // Use prop locale or context locale
  const locale = propLocale || contextLocale;
  
  // Get site slug from props, URL params, or current site
  const siteSlug = propSiteSlug || 
                   params?.site as string || 
                   (currentSite ? getSiteSlug(currentSite) : 'default');

  // Get hero type from context and cast to HeroType
  const heroType = useHeroTypeFromContext() as HeroType;

  // Create a unique key for the hero section that changes when site or hero type changes
  const heroKey = useMemo(() => {
    return `hero-${siteSlug}-${heroType}-${currentSite?.id || 'default'}`;
  }, [siteSlug, heroType, currentSite]);

  // Log site slug and hero type for debugging
  useEffect(() => {
    console.log(`🏠 HomeClient rendering for site: ${siteSlug}, locale: ${locale}, pageType: ${pageType || 'default'}`);
    console.log(`🎨 Hero type from context: ${heroType}`);
    console.log(`📦 Current site: ${currentSite?.site_name || 'none'}`);
    console.log(`🔑 Hero key: ${heroKey}`);
  }, [siteSlug, locale, pageType, heroType, currentSite, heroKey]);

  // Use initialSiteData if provided
  useEffect(() => {
    if (initialSiteData) {
      console.log(`📦 Using initial site data for ${siteSlug}:`, initialSiteData);
    }
  }, [initialSiteData, siteSlug]);

  const gridColumns = useMemo(() => ({
    desktop: propGridColumns.desktop ?? DEFAULT_GRID_COLUMNS.desktop,
    tablet: propGridColumns.tablet ?? DEFAULT_GRID_COLUMNS.tablet,
    mobile: propGridColumns.mobile ?? DEFAULT_GRID_COLUMNS.mobile,
  }), [propGridColumns]);

  const getGridColumns = useCallback(() => {
    if (isMobile) {
      return gridColumns.mobile;
    }
    if (isTablet) {
      return gridColumns.tablet;
    }
    return gridColumns.desktop;
  }, [isMobile, isTablet, gridColumns]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('recent');
  const [activeHoverId, setActiveHoverId] = useState<number | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (!isLoading && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [isLoading, isInitialLoad]);

  useEffect(() => {
    if (!isLoading && !isInitialLoad) {
      if (recentPosts.length > 0) {
        setActiveTab('recent');
      } else if (popularPosts.length > 0) {
        setActiveTab('popular');
      } else if (featuredPosts.length > 0) {
        setActiveTab('featured');
      }
    }
  }, [isLoading, isInitialLoad, recentPosts.length, popularPosts.length, featuredPosts.length]);

  const recentCategories = useMemo(() => {
    if (!recentPosts.length) return ['All'];
    
    const uniqueCategories = new Set<string>();
    recentPosts.forEach(post => {
      if (post.categoryName) uniqueCategories.add(post.categoryName);
    });
    return ['All', ...Array.from(uniqueCategories)];
  }, [recentPosts]);

  const filteredRecent = useMemo(() => {
    if (!recentPosts.length || filterCategory === 'All') {
      return recentPosts;
    }
    return recentPosts.filter(post => post.categoryName === filterCategory);
  }, [recentPosts, filterCategory]);

  const searchResults = useSearch(allPosts, searchQuery, searchCategory);

  const tabs = useMemo((): TabItem[] => {
    const recentCount = filteredRecent.length;
    const popularCount = popularPosts.length;
    const featuredCount = featuredPosts.length;
    
    const allTabs: TabItem[] = [];
    
    if (recentCount > 0) {
      allTabs.push({ 
        id: 'recent', 
        label: t('tabs.recent'), 
        icon: '🕐', 
        count: recentCount 
      });
    }
    if (popularCount > 0) {
      allTabs.push({ 
        id: 'popular', 
        label: t('tabs.popular'), 
        icon: '🔥', 
        count: popularCount 
      });
    }
    if (featuredCount > 0) {
      allTabs.push({ 
        id: 'featured', 
        label: t('tabs.featured'), 
        icon: '⭐', 
        count: featuredCount 
      });
    }
    
    if (allTabs.length === 0) {
      allTabs.push({ 
        id: 'recent', 
        label: t('tabs.recent'), 
        icon: '🕐', 
        count: 0 
      });
    }
    
    return allTabs;
  }, [filteredRecent.length, popularPosts.length, featuredPosts.length, t]);

  const handleTabChange = useCallback((tabId: string) => {
    if (tabId !== activeTab) {
      setActiveTab(tabId);
    }
  }, [activeTab]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const getDisplayLimit = useCallback(() => {
    return isMobile ? mobileMaxDisplayItems : maxDisplayItems;
  }, [isMobile, maxDisplayItems, mobileMaxDisplayItems]);

  const handleReadMoreClick = useCallback((slideTitle: string) => {
    if (!slideTitle || slideTitle === DEFAULT_SITE_NAME) {
      router.push(getLocalizedHref('/listings'));
      return;
    }

    const lowerSlideTitle = slideTitle.toLowerCase();
    let matchingPost: Post | undefined;
    
    matchingPost = allPosts.find(post => 
      post.title?.toLowerCase().includes(lowerSlideTitle) || 
      lowerSlideTitle.includes(post.title?.toLowerCase() || '')
    );
    
    if (!matchingPost) {
      const titleWords = lowerSlideTitle.split(' ');
      matchingPost = allPosts.find(post => {
        const postTitle = post.title?.toLowerCase() || '';
        return titleWords.some(word => word.length > 2 && postTitle.includes(word));
      });
    }

    if (matchingPost) {
      if (matchingPost.full_link) {
        router.push(matchingPost.full_link);
        return;
      }
      
      const postSiteSlug = matchingPost.site_slug || 
                           matchingPost.site?.site_slug || 
                           siteSlug;
      
      const categorySlug = matchingPost.categorySlug || 
                          matchingPost._category?.slug || 
                          matchingPost.categories?.[0]?.slug || '';
      const tagSlug = matchingPost.tags?.[0]?.slug || 'general';
      const postSlug = matchingPost.slug || '';
      
      if (categorySlug && tagSlug && postSlug) {
        router.push(`/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`);
        return;
      }
      
      router.push(getLocalizedHref('/listings'));
    } else {
      router.push(getLocalizedHref('/listings'));
    }
  }, [allPosts, router, locale, siteSlug, getLocalizedHref]);

  const handlePopularSearch = useCallback((term: string) => {
    setSearchQuery(term);
  }, []);

  const handleCategoryFilterChange = useCallback((category: string) => {
    setFilterCategory(category);
  }, []);

  const renderError = () => {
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
          message={error?.message || t('common.notFoundMessage')}
          onRetry={handleRetry}
          error={error || undefined}
          isNetworkError={true}
          showDetails={false} 
        />
      </div>
    );
  };

  const renderEmptyState = () => (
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
        error={error || undefined}
        isNetworkError={false}
      />
    </div>
  );

  const renderSearchResults = () => {
    if (searchResults.length === 0) {
      return (
        <Suspense fallback={null}>
          <EmptyState 
            theme={{
              isDarkMode,
              textMain: isDarkMode ? '#f0f6fc' : '#1a1a1a',
              textSub: textSub,
              borderLine: borderLine,
            }} 
            locale={locale} 
          />
        </Suspense>
      );
    }

    const columns = getGridColumns();

    return (
      <Suspense fallback={<div style={{ height: '400px' }} />}>
        <ListingGrid
          posts={searchResults}
          theme={{
            isDarkMode,
            siteColor,
            textSub,
            borderLine,
          }}
          type="recent"
          onHover={setActiveHoverId}
          onLeave={() => setActiveHoverId(null)}
          activeHoverId={activeHoverId}
          showViews
          priority
          locale={locale}
          columns={columns}
        />
      </Suspense>
    );
  };

  const renderTabContent = () => {
    const limit = getDisplayLimit();
    const columns = getGridColumns();
    
    const displayPosts = activeTab === 'recent' 
      ? filteredRecent 
      : activeTab === 'popular' 
        ? popularPosts.slice(0, limit) 
        : featuredPosts.slice(0, limit);

    if (displayPosts.length === 0) {
      return null;
    }

    return (
      <ListingGrid
        posts={displayPosts}
        theme={{
          isDarkMode,
          siteColor,
          textSub,
          borderLine,
        }}
        type={activeTab === 'recent' ? 'recent' : activeTab === 'popular' ? 'popular' : 'featured'}
        onHover={setActiveHoverId}
        onLeave={() => setActiveHoverId(null)}
        activeHoverId={activeHoverId}
        showViews
        priority={activeTab === 'recent'}
        locale={locale}
        columns={columns}
      />
    );
  };
  
  if (isError) {
    return renderError();
  }

  if (isLoading && isInitialLoad) {
    return (
      <PageContainer fullWidth>
        <HeroSectionSelector
          key={`hero-loading-${heroKey}`}
          theme={{
            isDarkMode,
            siteColor,
            textSub,
            borderLine,
          }}
          query={searchQuery}
          setQuery={setSearchQuery}
          searchCategory={searchCategory}
          setSearchCategory={setSearchCategory}
          searchResults={[]}
          isLoading={true}
          isError={false}
          sliders={[]}
          slidersLoading={true}
          categories={[]}
          popularPosts={[]}
          onPopularSearch={handlePopularSearch}
          onReadMoreClick={handleReadMoreClick}
          locale={locale}
          heroType={heroType}
          config={{
                showSearchBar: true, 
                showPopularTags: false,
                showNavigationArrows: true,
                showContentOverlay: true,
                showDescription: true,
                showStats: true,
                showInterestRate: false,
                showTitle: true,
                showCTAs: true,
                showCategoryFilter: true,
                showSearchResultsCount: true,
                showSlideDots: true,
                showFloatingElements: true,
                showGradientOverlay: true,
                showGlassmorphism: true,
                autoPlay: true,
         }}
        />
        <HomeContentSkeleton columns={getGridColumns()} />
      </PageContainer>
    );
  }

  if (!categories.length && !allPosts.length && !isLoading) {
    return renderEmptyState();
  }

  return (
    <PageContainer fullWidth>
      <HeroSectionSelector
        key={heroKey}
        theme={{
          isDarkMode,
          siteColor,
          textSub,
          borderLine,
        }}
        query={searchQuery}
        setQuery={setSearchQuery}
        searchCategory={searchCategory}
        setSearchCategory={setSearchCategory}
        searchResults={searchResults}
        isLoading={isLoading}
        isError={isError}
        sliders={sliders}
        slidersLoading={false}
        categories={categories}
        popularPosts={popularPosts}
        onPopularSearch={handlePopularSearch}
        onReadMoreClick={handleReadMoreClick}
        locale={locale}
        heroType={heroType}
        config={{
                showSearchBar: true, 
                showPopularTags: true,
                showNavigationArrows: true,
                showContentOverlay: false,
                showDescription: true,
                showStats: true,
                showInterestRate: true,
                showTitle: true,
                showCTAs: true,
                showCategoryFilter: true,
                showSearchResultsCount: true,
                showSlideDots: true,
                showFloatingElements: true,
                showGradientOverlay: true,
                showGlassmorphism: true,
                autoPlay: true,
         }}
      />

      <section style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: isMobile ? '0 16px 60px 16px' : '0 24px 80px 24px',
        width: '100%'
      }}>
        {searchQuery.trim() ? (
          <>
            <SectionDivider icon="🔍" />
            
            <Suspense fallback={<div style={{ height: '100px' }} />}>
              <SearchSectionHeader
                title={t('hero.searchResults')}
                subtitle={`${t('hero.found')} ${searchResults.length} ${searchResults.length === 1 ? t('hero.result') : t('hero.results')} ${t('hero.for')} "${searchQuery}"`}
                theme={{
                  isDarkMode,
                  textMain: isDarkMode ? '#f0f6fc' : '#1a1a1a',
                  textSub: textSub,
                  borderLine: borderLine,
                }}
                locale={locale}
              />
            </Suspense>
            
            {renderSearchResults()}
          </>
        ) : (
          <>
            <Suspense fallback={<div style={{ height: '200px' }} />}>
              <BrowseByCategory
                categories={categories}
                theme={{
                  isDarkMode,
                  textMain: isDarkMode ? '#f0f6fc' : '#1a1a1a',
                  textSub: textSub,
                  borderLine: borderLine,
                  siteColor: siteColor,
                }}
                isLoading={false}
                locale={locale}
              />
            </Suspense>

            <SectionDivider icon="📋" />

            <Suspense fallback={<div style={{ height: '100px' }} />}>
              <SearchSectionHeader
                title={t('home.listing_collection')}
                subtitle={t('home.listing_collection_subtitle')}
                theme={{
                  isDarkMode,
                  textMain: isDarkMode ? '#f0f6fc' : '#1a1a1a',
                  textSub: textSub,
                  borderLine: borderLine,
                }}
                locale={locale}
              />
            </Suspense>

            {tabs.length > 0 && (
              <Suspense fallback={<div style={{ height: '60px' }} />}>
                <TabGroup
                  tabs={tabs}
                  activeTab={activeTab}
                  onTabChange={handleTabChange}
                  theme={{
                    isDarkMode,
                    siteColor,
                    textSub,
                    borderLine,
                  }}
                  locale={locale}
                />
              </Suspense>
            )}

            {activeTab === 'recent' && (
              <CategoryFilterButtons
                categories={recentCategories}
                activeCategory={filterCategory}
                onCategoryChange={handleCategoryFilterChange}
                isMobile={isMobile}
              />
            )}

            <Suspense fallback={<div style={{ height: '400px' }} />}>
              {renderTabContent()}
            </Suspense>

            {!renderTabContent() && (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: textSub,
              }}>
                <p style={{ fontSize: isMobile ? '0.9rem' : '1.1rem' }}>
                  {t('common.no_items_found')}
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </PageContainer>
  );
}

export default memo(HomeContent);