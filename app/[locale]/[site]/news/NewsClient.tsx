// app/[locale]/[site]/news/NewsClient.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
import { useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import {
  Newspaper,
  Clock,
  ArrowRight,
  Tag,
  Eye,
  Heart,
  Search,
  X,
  ChevronDown,
  Grid,
  List,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useWebsite } from "@/context/WebsiteContext";
import { useData } from "@/context/DataContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { PageContainer } from "@/components/common/PageContainer";
import { LoadingState } from "@/components/common/LoadingState";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";
import ListingGrid from "@/components/listings/ListingGrid";
import { getImageUrl, formatDate } from "@/utils/helpers";
import { getErrorDisplayConfig } from "@/utils/errorUtils";

import type { Post } from "@/types";

// ============================================================
// TYPES
// ============================================================
interface NewsClientProps {
  locale?: string;
  siteSlug?: string;
  initialSiteData?: any;
  pageType?: string;
  gridColumns?: {
    desktop?: number;
    tablet?: number;
    mobile?: number;
  };
  maxDisplayItems?: number;
}

// ============================================================
// CONSTANTS
// ============================================================
const MAX_DISPLAY_ITEMS = 12;
const MOBILE_MAX_DISPLAY_ITEMS = 8;

const DEFAULT_GRID_COLUMNS = {
  desktop: 3,
  tablet: 2,
  mobile: 1,
};

// ============================================================
// HELPERS
// ============================================================
const getSiteSlugFromParams = (params: any, currentSite: any): string => {
  return (
    (params?.site as string) ||
    currentSite?.site_slug ||
    currentSite?.site_name?.toLowerCase().replace(/\s+/g, "-") ||
    "default"
  );
};

const formatDateRelative = (dateString?: string): string => {
  if (!dateString) return "Recently";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
  } catch {
    return "Recently";
  }
};

// Helper to safely get category name from post
const getCategoryName = (post: any): string => {
  return (
    post.category_name || post._category?.name || post.category?.name || ""
  );
};

// ============================================================
// MEMOIZED SUB-COMPONENTS
// ============================================================

interface CategoryFilterPillsProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  getCategoryCount: (category: string) => number;
  isMobile: boolean;
  t: (key: string, options?: any) => string;
}

const CategoryFilterPills = memo<CategoryFilterPillsProps>(
  ({
    categories,
    activeCategory,
    onCategoryChange,
    getCategoryCount,
    isMobile,
    t,
  }) => {
    const { siteColor, textSub, borderLine } = useAppTheme();

    if (categories.length <= 1) return null;

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: isMobile ? "6px" : "8px",
          marginBottom: isMobile ? "16px" : "24px",
          overflowX: "auto",
          paddingBottom: "8px",
          flexWrap: "wrap",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {categories.map((category) => {
          const count = getCategoryCount(category);
          const isActive = activeCategory === category;
          if (category !== "all" && count === 0) return null;

          return (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              style={{
                padding: isMobile ? "4px 12px" : "6px 16px",
                borderRadius: "50px",
                border: `1px solid ${isActive ? siteColor : borderLine}`,
                background: isActive ? `${siteColor}15` : "transparent",
                color: isActive ? siteColor : textSub,
                fontSize: isMobile ? "0.65rem" : "0.75rem",
                fontWeight: isActive ? "700" : "400",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              {category === "all"
                ? `📰 ${t("common.all") || "All"}`
                : `${category}`}
              <span
                style={{
                  fontSize: isMobile ? "0.5rem" : "0.6rem",
                  opacity: 0.5,
                  marginLeft: "2px",
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    );
  },
);

CategoryFilterPills.displayName = "CategoryFilterPills";

// ============================================================
// MAIN NEWS CLIENT COMPONENT
// ============================================================
function NewsClient({
  locale: propLocale,
  siteSlug: propSiteSlug,
  initialSiteData,
  pageType = "news",
  gridColumns: propGridColumns = {},
  maxDisplayItems = MAX_DISPLAY_ITEMS,
}: NewsClientProps) {
  // ============================================
  // ALL HOOKS MUST BE CALLED AT THE TOP
  // IN THE SAME ORDER EVERY TIME
  // ============================================

  // 1. All hooks first - ALWAYS
  const params = useParams();
  const searchParams = useSearchParams();
  const { t, locale: contextLocale } = useLanguage();
  const { currentSite } = useWebsite();
  const { allPosts, isLoading, isError, error: dataError, refetch } = useData();
  const { isDarkMode, bodyBg, textMain, textSub, borderLine, siteColor } =
    useAppTheme();
  const { isMobile, isSmallMobile, isTablet } = useResponsive();

  // 2. All useState hooks
  const [activeHoverId, setActiveHoverId] = useState<number | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedCategory, setSelectedCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [siteData, setSiteData] = useState(initialSiteData || null);

  // 3. All useMemo hooks
  const locale = useMemo(
    () => propLocale || contextLocale || "en",
    [propLocale, contextLocale],
  );

  const siteSlug = useMemo(
    () => propSiteSlug || getSiteSlugFromParams(params, currentSite),
    [propSiteSlug, params, currentSite],
  );

  const gridColumns = useMemo(
    () => ({
      desktop: propGridColumns.desktop ?? DEFAULT_GRID_COLUMNS.desktop,
      tablet: propGridColumns.tablet ?? DEFAULT_GRID_COLUMNS.tablet,
      mobile: propGridColumns.mobile ?? DEFAULT_GRID_COLUMNS.mobile,
    }),
    [propGridColumns],
  );

  const sitePosts = useMemo(() => {
    if (!allPosts || allPosts.length === 0) return [];

    return allPosts.filter((post) => {
      if (post.site_slug) {
        return post.site_slug === siteSlug;
      }
      if (post.site?.site_slug) {
        return post.site.site_slug === siteSlug;
      }
      return post.site?.site_slug === currentSite?.site_slug;
    });
  }, [allPosts, siteSlug, currentSite]);

  const categories = useMemo(() => {
    const currentNewsPosts = sitePosts.filter((post) => {
      const tagName = post.tag_name || (post.tags && post.tags[0]?.name) || "";
      return tagName.toLowerCase() === "current news";
    });

    const categorySet = new Set<string>();
    currentNewsPosts.forEach((post) => {
      const categoryName = getCategoryName(post);
      if (categoryName) {
        categorySet.add(categoryName);
      }
    });

    return ["all", ...Array.from(categorySet).sort()];
  }, [sitePosts]);

  const currentNewsCount = useMemo(() => {
    return sitePosts.filter((p) => {
      const tagName = p.tag_name || (p.tags && p.tags[0]?.name) || "";
      return tagName.toLowerCase() === "current news";
    }).length;
  }, [sitePosts]);

  const filteredItems = useMemo(() => {
    let items = [...sitePosts];

    // Only show posts with "Current News" tag
    items = items.filter((post) => {
      const tagName = post.tag_name || (post.tags && post.tags[0]?.name) || "";
      return tagName.toLowerCase() === "current news";
    });

    // Category filter
    if (selectedCategory !== "all") {
      items = items.filter(
        (item) => getCategoryName(item) === selectedCategory,
      );
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.title?.toLowerCase().includes(query) ||
          item.tag_name?.toLowerCase().includes(query) ||
          getCategoryName(item).toLowerCase().includes(query) ||
          item.tags?.some((tag) => tag.name?.toLowerCase().includes(query)),
      );
    }

    // Sort by date (newest first)
    items.sort(
      (a, b) =>
        new Date(b.created_at || 0).getTime() -
        new Date(a.created_at || 0).getTime(),
    );

    return items;
  }, [sitePosts, selectedCategory, searchQuery]);

  // 4. All useCallback hooks
  const getGridColumns = useCallback(() => {
    if (isMobile) {
      return gridColumns.mobile;
    }
    if (isTablet) {
      return gridColumns.tablet;
    }
    return gridColumns.desktop;
  }, [isMobile, isTablet, gridColumns]);

  const getDisplayLimit = useCallback(() => {
    return isMobile ? MOBILE_MAX_DISPLAY_ITEMS : maxDisplayItems;
  }, [isMobile, maxDisplayItems]);

  const handleCardHover = useCallback((postId: number) => {
    setActiveHoverId(postId);
  }, []);

  const handleCardLeave = useCallback(() => {
    setActiveHoverId(null);
  }, []);

  const handleCategoryClick = useCallback((category: string) => {
    setSelectedCategoryFilter(category);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setShowSearch(false);
  }, []);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const getCategoryCount = useCallback(
    (category: string) => {
      const currentNewsPosts = sitePosts.filter((post) => {
        const tagName =
          post.tag_name || (post.tags && post.tags[0]?.name) || "";
        return tagName.toLowerCase() === "current news";
      });

      if (category === "all") return currentNewsPosts.length;
      return currentNewsPosts.filter(
        (item) => getCategoryName(item) === category,
      ).length;
    },
    [sitePosts],
  );

  // 5. All useEffect hooks
  useEffect(() => {
    if (!isLoading && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [isLoading, isInitialLoad]);

  // 6. All useMemo for derived data (after all hooks are declared)
  const displayItems = useMemo(() => {
    return filteredItems.slice(0, getDisplayLimit());
  }, [filteredItems, getDisplayLimit]);

  const columns = useMemo(() => getGridColumns(), [getGridColumns]);

  // ============================================
  // EARLY RETURNS - AFTER ALL HOOKS
  // ============================================

  if (isLoading && isInitialLoad) {
    return <LoadingState message={t("common.loading")} fullScreen />;
  }

  if (isError) {
    const errorConfig = getErrorDisplayConfig("unknown");
    return (
      <div
        style={{
          backgroundColor: bodyBg,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <ErrorDisplay
          variant="error"
          title={t("common.error")}
          message={dataError?.message || t("error.notFoundMessage")}
          onRetry={handleRetry}
          error={dataError || undefined}
          isNetworkError={true}
          showDetails={false}
        />
      </div>
    );
  }

  if (!sitePosts || sitePosts.length === 0) {
    return (
      <div
        style={{
          backgroundColor: bodyBg,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <ErrorDisplay
          variant="empty"
          title={t("common.no_listings")}
          message={t("listings.no_listings_available")}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  // ============================================
  // LIST VIEW RENDERER
  // ============================================
  const renderListView = () => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {displayItems.map((post) => {
        const postImage = post.image ? getImageUrl(post.image, "post") : null;
        const categoryName = getCategoryName(post);
        const tagName =
          post.tag_name || (post.tags && post.tags[0]?.name) || "";
        const viewCount =
          post.view_count || Math.floor(Math.random() * 100) + 10;
        const likeCount = Math.floor(Math.random() * 20) + 1;

        return (
          <div
            key={post.id}
            style={{
              background: isDarkMode ? "#1a1f2e" : "#ffffff",
              borderRadius: "12px",
              border: `1px solid ${borderLine}`,
              transition: "all 0.3s ease",
              overflow: "hidden",
            }}
            onMouseEnter={() => post.id && handleCardHover(post.id)}
            onMouseLeave={handleCardLeave}
          >
            <Link
              href={post.full_link || "#"}
              style={{
                display: "flex",
                gap: "16px",
                padding: isMobile ? "12px 16px" : "16px 20px",
                textDecoration: "none",
                color: "inherit",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: isMobile ? "80px" : "120px",
                  minHeight: isMobile ? "60px" : "80px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  flexShrink: 0,
                  background: isDarkMode ? "#0d1117" : "#f0f0f0",
                  position: "relative",
                }}
              >
                {postImage ? (
                  <img
                    src={postImage}
                    alt={post.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "transform 0.4s ease",
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: `${siteColor}15`,
                    }}
                  >
                    <Newspaper
                      size={28}
                      style={{ color: siteColor, opacity: 0.3 }}
                    />
                  </div>
                )}
              </div>

              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    fontSize: "0.65rem",
                    color: siteColor,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    marginBottom: "4px",
                  }}
                >
                  {tagName || t("common.uncategorized") || "news"}
                </div>

                <h3
                  style={{
                    fontSize: isMobile ? "0.9rem" : "1rem",
                    fontWeight: 600,
                    color: textMain,
                    margin: "0 0 4px 0",
                    lineHeight: 1.3,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {post.title}
                </h3>

                {post.body && !isMobile && (
                  <p
                    style={{
                      fontSize: "0.85rem",
                      color: textSub,
                      lineHeight: 1.4,
                      margin: "0 0 8px 0",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {post.body.replace(/<[^>]*>/g, "").slice(0, 150)}
                  </p>
                )}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: isMobile ? "8px" : "12px",
                      fontSize: "0.7rem",
                      color: textSub,
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <Eye size={12} />
                      {viewCount}
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <Heart size={12} />
                      {likeCount}
                    </span>
                    {categoryName && (
                      <>
                        <span style={{ opacity: 0.3 }}>•</span>
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <Tag size={12} />
                          {categoryName}
                        </span>
                      </>
                    )}
                    <span style={{ opacity: 0.3 }}>•</span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <Clock size={12} />
                      {formatDateRelative(post.created_at)}
                    </span>
                  </div>

                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      color: siteColor,
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      textDecoration: "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {t("hero.readMore") || "Read More →"}
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        );
      })}
    </div>
  );

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <PageContainer fullWidth>
      {/* ========== STYLES ========== */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .news-search-container {
          animation: slideDown 0.3s ease-out;
        }
        
        .news-search-input::placeholder {
          color: ${isDarkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"};
        }
      `}</style>

      {/* ========== TOP HEADER ========== */}
      <header
        style={{
          background: isDarkMode ? "#0a0e1a" : "#ffffff",
          borderBottom: `1px solid ${borderLine}`,
          position: "sticky",
          top: 0,
          zIndex: 100,
          backdropFilter: "blur(20px)",
          backgroundColor: isDarkMode
            ? "rgba(10, 14, 26, 0.95)"
            : "rgba(255, 255, 255, 0.95)",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: isSmallMobile ? "12px 16px" : "16px 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          {/* Logo / Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "12px",
                background: `linear-gradient(135deg, ${siteColor}, ${siteColor}88)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Newspaper size={20} style={{ color: "#fff" }} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: isSmallMobile ? "1rem" : "1.25rem",
                  fontWeight: 800,
                  color: textMain,
                  margin: 0,
                  lineHeight: 1.2,
                  letterSpacing: "-0.02em",
                }}
              >
                {t("news.title") || "News & Updates"}
              </h1>
              <span
                style={{
                  fontSize: "0.65rem",
                  color: textSub,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {currentNewsCount}{" "}
                {t("listings.records_found", { count: currentNewsCount })
                  .replace(/\d+/, "")
                  .trim() || (currentNewsCount === 1 ? "story" : "stories")}
              </span>
            </div>
          </div>

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {/* Search toggle */}
            <button
              onClick={() => setShowSearch(!showSearch)}
              style={{
                padding: isSmallMobile ? "6px 10px" : "8px 16px",
                borderRadius: "8px",
                border: `1px solid ${borderLine}`,
                background: "transparent",
                color: textSub,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: isSmallMobile ? "0.75rem" : "0.85rem",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = siteColor;
                e.currentTarget.style.color = siteColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = borderLine;
                e.currentTarget.style.color = textSub;
              }}
            >
              <Search size={isSmallMobile ? 14 : 16} />
              <span>{t("common.search") || "Search"}</span>
            </button>

            {/* View toggle */}
            <div
              style={{
                display: "flex",
                borderRadius: "8px",
                border: `1px solid ${borderLine}`,
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => setViewMode("grid")}
                style={{
                  padding: isSmallMobile ? "4px 8px" : "6px 12px",
                  background: viewMode === "grid" ? siteColor : "transparent",
                  color: viewMode === "grid" ? "#fff" : textSub,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                aria-label={t("listings.viewAsGrid") || "Grid view"}
              >
                <Grid size={isSmallMobile ? 14 : 16} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                style={{
                  padding: isSmallMobile ? "4px 8px" : "6px 12px",
                  background: viewMode === "list" ? siteColor : "transparent",
                  color: viewMode === "list" ? "#fff" : textSub,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                aria-label={t("listings.viewAsList") || "List view"}
              >
                <List size={isSmallMobile ? 14 : 16} />
              </button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        {showSearch && (
          <div
            style={{
              padding: isSmallMobile
                ? "8px 16px 12px 16px"
                : "12px 40px 16px 40px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: isDarkMode ? "#1a1f2e" : "#f5f7fa",
                borderRadius: "16px",
                padding: "6px 6px 6px 20px",
                maxWidth: "700px",
                margin: "0 auto",
                border: "2px solid transparent",
                transition: "all 0.3s ease",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              }}
            >
              <Search
                size={20}
                style={{ color: textSub, opacity: 0.5, flexShrink: 0 }}
              />
              <input
                type="text"
                placeholder={
                  t("listings.search_placeholder", {
                    category: t("news.title"),
                  }) || "Search news, topics, or categories..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: textMain,
                  fontSize: "1rem",
                  padding: isSmallMobile ? "10px 0" : "14px 0",
                  fontWeight: 400,
                }}
                className="news-search-input"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: textSub,
                    cursor: "pointer",
                    padding: "4px 8px",
                    borderRadius: "50%",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={18} />
                </button>
              )}
              <button
                style={{
                  padding: isSmallMobile ? "10px 20px" : "12px 28px",
                  borderRadius: "12px",
                  border: "none",
                  background: siteColor,
                  color: "#fff",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  fontSize: isSmallMobile ? "0.8rem" : "0.9rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  whiteSpace: "nowrap",
                }}
              >
                <Search size={16} />
                <span>{t("common.search") || "Search"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ========== MAIN CONTENT ========== */}
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: isSmallMobile
            ? "16px 12px 40px"
            : isMobile
              ? "24px 20px 60px"
              : "32px 40px 80px",
        }}
      >
        {/* ========== CATEGORY PILLS ========== */}
        <CategoryFilterPills
          categories={categories}
          activeCategory={selectedCategory}
          onCategoryChange={handleCategoryClick}
          getCategoryCount={getCategoryCount}
          isMobile={isMobile}
          t={t}
        />

        {/* ========== HEADER ========== */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "clamp(8px, 1.5vw, 16px)",
            flexWrap: "nowrap",
            paddingBottom: "clamp(12px, 2vw, 16px)",
            borderBottom: `1px solid ${borderLine}`,
            marginBottom: "clamp(16px, 3vw, 24px)",
            minHeight: "52px",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "clamp(10px, 2vw, 16px)",
              flex: 1,
              minWidth: 0,
            }}
          >
            <h2
              style={{
                fontSize: "clamp(0.85rem, 2.2vw, 1.5rem)",
                fontWeight: 700,
                margin: 0,
                color: textMain,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                lineHeight: 1.3,
              }}
            >
              {t("news.title") || "News & Updates"}
            </h2>
            <span
              style={{
                fontSize: "clamp(0.65rem, 1.4vw, 0.85rem)",
                margin: 0,
                color: textSub,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {t("listings.records_found", { count: displayItems.length }) ||
                `${displayItems.length} stories`}
              {selectedCategory !== "all" && (
                <span style={{ marginLeft: "4px" }}>
                  {t("listings.area") || "in"}{" "}
                  <strong style={{ color: siteColor }}>
                    {selectedCategory}
                  </strong>
                </span>
              )}
              {searchQuery && (
                <span style={{ marginLeft: "4px" }}>
                  {t("listings.found_results", {
                    count: displayItems.length,
                    query: searchQuery,
                    plural: displayItems.length > 1 ? "s" : "",
                  }) || `matching "${searchQuery}"`}
                </span>
              )}
            </span>
          </div>

          {/* Clear Filters */}
          {(selectedCategory !== "all" || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategoryFilter("all");
                setSearchQuery("");
                setShowSearch(false);
              }}
              style={{
                padding: "5px 14px",
                borderRadius: "8px",
                border: `1px solid ${borderLine}`,
                background: "transparent",
                fontSize: "clamp(0.65rem, 1.4vw, 0.8rem)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                transition: "all 0.15s ease",
                whiteSpace: "nowrap",
                color: textSub,
                fontWeight: 500,
              }}
            >
              <X size={14} />
              <span>{t("common.clear") || "Clear"}</span>
            </button>
          )}
        </div>

        {/* ========== NEWS CONTENT ========== */}
        {displayItems.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              background: isDarkMode ? "#1a1f2e" : "#f8f9fa",
              borderRadius: "16px",
              border: `1px solid ${borderLine}`,
            }}
          >
            <div style={{ color: textSub, opacity: 0.3, marginBottom: "16px" }}>
              <Search size={48} />
            </div>
            <h3 style={{ color: textMain, marginBottom: "8px" }}>
              {t("listing.noResults") || "No stories found"}
            </h3>
            <p style={{ color: textSub, fontSize: "0.95rem" }}>
              {t("listings.no_results_description") ||
                "Try adjusting your search or filter criteria"}
            </p>
            <button
              onClick={() => {
                setSelectedCategoryFilter("all");
                setSearchQuery("");
                setShowSearch(false);
              }}
              style={{
                marginTop: "16px",
                padding: "8px 24px",
                borderRadius: "8px",
                border: "none",
                background: siteColor,
                color: "#fff",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {t("common.clear") || "Clear filters"}
            </button>
          </div>
        ) : viewMode === "grid" ? (
          // Grid View using ListingGrid component
          <ListingGrid
            posts={displayItems.map((post) => ({
              ...post,
              id: post.id || 0,
              title: post.title || "",
              slug: post.slug || `post-${post.id}`,
              body: post.body || "",
              categoryName: getCategoryName(post),
              categorySlug:
                post.category_slug ||
                (post as any)._category?.slug ||
                (post as any).category?.slug,
              categoryId:
                post.categoryId ||
                (post as any)._category?.id ||
                (post as any).category?.id,
              tagName: post.tag_name || (post.tags && post.tags[0]?.name),
              tagSlug: post.tag_slug || (post.tags && post.tags[0]?.slug),
              site_slug: post.site_slug || siteSlug,
              gallery: post.gallery || [],
              image: post.image || "",
              created_at: post.created_at || "",
              updated_at: post.updated_at || "",
              view_count: post.view_count || 0,
              user: post.user || undefined,
              technical_specs: post.technical_specs || [],
              amenities: post.amenities || [],
            }))}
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
            priority
            gap={isSmallMobile ? "16px" : "24px"}
            columns={columns}
            imageHeight="clamp(180px, 30vw, 220px)"
            locale={locale}
          />
        ) : (
          // List View
          renderListView()
        )}

        {/* ========== LOAD MORE ========== */}
        {filteredItems.length > getDisplayLimit() && (
          <div
            style={{
              marginTop: "40px",
              textAlign: "center",
            }}
          >
            <button
              onClick={() => {
                // Implement load more logic here
                console.log("Load more clicked");
              }}
              style={{
                padding: isSmallMobile ? "10px 24px" : "12px 40px",
                borderRadius: "8px",
                border: `2px solid ${siteColor}44`,
                background: "transparent",
                color: textMain,
                fontWeight: 600,
                fontSize: isSmallMobile ? "0.85rem" : "1rem",
                cursor: "pointer",
                transition: "all 0.3s ease",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = siteColor;
                e.currentTarget.style.background = `${siteColor}15`;
                e.currentTarget.style.transform = "scale(1.02)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = `${siteColor}44`;
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <span>📰</span>
              {t("pagination.loadMore") || "Load More Stories"}
              <ChevronDown size={18} style={{ color: textSub }} />
            </button>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default memo(NewsClient);
