// components/cards/PostCard.tsx
"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  memo,
  useRef,
} from "react";
import { useRouter, useParams } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useWebsite } from "@/context/WebsiteContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import {
  getImageUrl,
  stripHtml,
  getTagName,
  getCategoryName,
  hasTechnicalSpecs,
  formatPostTitle,
  formatViewCount,
} from "@/utils/helpers";
import {
  hexToRgba,
  lightenColor,
  darkenColor,
  hasValidColor,
} from "@/lib/colorUtils";

// ============ Configuration Types ============
export interface PostCardConfig {
  // Feature toggles - ALL can be true/false
  showViews?: boolean;
  showPrice?: boolean;
  showLocation?: boolean;
  showBedrooms?: boolean;
  showBathrooms?: boolean;
  showAuthor?: boolean;
  showTags?: boolean;
  showCategory?: boolean;
  showDescription?: boolean;
  showSpecsButton?: boolean;
  showBadge?: boolean;
  showImageFallback?: boolean;
  showHoverEffects?: boolean;
  showSpecsOnHover?: boolean;
  showLoadingOverlay?: boolean;
  showErrorOverlay?: boolean;

  // Label overrides
  labels?: {
    popular?: string;
    featured?: string;
    new?: string;
    viewDetails?: string;
    viewAll?: string;
    viewFullDetails?: string;
    specs?: string;
    tap?: string;
    listing?: string;
    property?: string;
    categories?: string;
    loading?: string;
    retry?: string;
    dismiss?: string;
    errorTimeout?: string;
    errorNavigation?: string;
    errorHelp?: string;
  };

  // Display settings
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  maxTagsDisplay?: number;
  imageHeight?: string;
  enableAnimations?: boolean;
}

export const DEFAULT_POST_CARD_CONFIG: PostCardConfig = {
  // All features enabled by default
  showViews: false,
  showPrice: true,
  showLocation: true,
  showBedrooms: true,
  showBathrooms: true,
  showAuthor: false,
  showTags: true,
  showCategory: true,
  showDescription: true,
  showSpecsButton: true,
  showBadge: true,
  showImageFallback: true,
  showHoverEffects: true,
  showSpecsOnHover: true,
  showLoadingOverlay: true,
  showErrorOverlay: true,

  // Display settings
  maxTitleLength: 50,
  maxDescriptionLength: 100,
  maxTagsDisplay: 3,
  imageHeight: "clamp(200px, 35vw, 260px)",
  enableAnimations: true,
};

// ============ Types ============
interface Post {
  id: number;
  title: string;
  slug: string;
  body: string;
  image?: string;
  price?: number;
  view_count?: number;
  is_featured?: boolean;
  location?: string;
  area?: string;
  bedrooms?: number;
  bathrooms?: number;
  created_at?: string;
  categoryName?: string;
  categoryId?: number;
  categorySlug?: string;
  tags?: { id: number; name: string; slug?: string }[];
  categories?: { id: number; name: string; slug?: string }[];
  technical_specs?: any[];
  amenities?: any[];
  gallery?: { name?: string }[];
  _category?: any;
  user?: {
    id: number;
    name: string;
    email?: string;
    avatar?: string;
    phone?: string;
  };
  full_link?: string;
  category_slug?: string;
  tag_slug?: string;
  category_name?: string;
  tag_name?: string;
  site_slug?: string;
  category_color?: string;
}

interface PostCardProps {
  post: Post;
  theme?: any;
  type?: "recent" | "popular" | "featured";
  onHover?: (id: number) => void;
  onLeave?: () => void;
  isExpanded?: boolean;
  showViews?: boolean;
  priority?: boolean;
  imageHeight?: string;
  columns?: number;
  isMobile?: boolean;
  isTablet?: boolean;
  config?: Partial<PostCardConfig>;
}

// ============================================================
// MAIN COMPONENT
// ============================================================
const PostCard = memo(
  ({
    post,
    theme: propTheme,
    type = "recent",
    onHover,
    onLeave,
    isExpanded,
    showViews: propShowViews = true,
    priority = false,
    imageHeight: propImageHeight = "clamp(200px, 35vw, 260px)",
    config: propConfig = {},
  }: PostCardProps) => {
    // ============ Configuration ============
    const config = { ...DEFAULT_POST_CARD_CONFIG, ...propConfig };

    const {
      showViews: configShowViews = DEFAULT_POST_CARD_CONFIG.showViews,
      showPrice = DEFAULT_POST_CARD_CONFIG.showPrice,
      showLocation = DEFAULT_POST_CARD_CONFIG.showLocation,
      showBedrooms = DEFAULT_POST_CARD_CONFIG.showBedrooms,
      showBathrooms = DEFAULT_POST_CARD_CONFIG.showBathrooms,
      showAuthor = DEFAULT_POST_CARD_CONFIG.showAuthor,
      showTags = DEFAULT_POST_CARD_CONFIG.showTags,
      showCategory = DEFAULT_POST_CARD_CONFIG.showCategory,
      showDescription = DEFAULT_POST_CARD_CONFIG.showDescription,
      showSpecsButton = DEFAULT_POST_CARD_CONFIG.showSpecsButton,
      showBadge = DEFAULT_POST_CARD_CONFIG.showBadge,
      showImageFallback = DEFAULT_POST_CARD_CONFIG.showImageFallback,
      showHoverEffects = DEFAULT_POST_CARD_CONFIG.showHoverEffects,
      showSpecsOnHover = DEFAULT_POST_CARD_CONFIG.showSpecsOnHover,
      showLoadingOverlay = DEFAULT_POST_CARD_CONFIG.showLoadingOverlay,
      showErrorOverlay = DEFAULT_POST_CARD_CONFIG.showErrorOverlay,
      labels: propLabels,
      maxTitleLength = DEFAULT_POST_CARD_CONFIG.maxTitleLength,
      maxDescriptionLength = DEFAULT_POST_CARD_CONFIG.maxDescriptionLength,
      maxTagsDisplay = DEFAULT_POST_CARD_CONFIG.maxTagsDisplay,
      enableAnimations = DEFAULT_POST_CARD_CONFIG.enableAnimations,
    } = config;

    // Merge labels with defaults
    const labels = {
      popular: propLabels?.popular || "Popular",
      featured: propLabels?.featured || "Featured",
      new: propLabels?.new || "New",
      viewDetails: propLabels?.viewDetails || "View Details",
      viewAll: propLabels?.viewAll || "View All",
      viewFullDetails: propLabels?.viewFullDetails || "View Full Details",
      specs: propLabels?.specs || "Specs",
      tap: propLabels?.tap || "Tap",
      listing: propLabels?.listing || "Listing",
      property: propLabels?.property || "Property",
      categories: propLabels?.categories || "Categories",
      loading: propLabels?.loading || "Loading...",
      retry: propLabels?.retry || "Retry",
      dismiss: propLabels?.dismiss || "Dismiss",
      errorTimeout:
        propLabels?.errorTimeout ||
        "Navigation is taking longer than expected. Please try again.",
      errorNavigation:
        propLabels?.errorNavigation ||
        "Failed to load the post. Please try again.",
      errorHelp:
        propLabels?.errorHelp || "Please check your connection and try again",
    };

    const params = useParams();
    const router = useRouter();
    const { locale, t } = useLanguage();
    const { currentSite, getSiteSlug } = useWebsite();
    const {
      isDarkMode,
      siteColor,
      textMain,
      textSub,
      borderLine,
      categoryColor,
      selectedCategory,
    } = useAppTheme();
    const { isMobile, isSmallMobile } = useResponsive();

    // Use theme from props or app theme
    const theme = propTheme || {
      isDarkMode,
      siteColor,
      textMain,
      textSub,
      borderLine,
    };
    const isDark = theme.isDarkMode ?? isDarkMode;
    const siteColorFinal = theme.siteColor || siteColor;
    const siteColorLight = lightenColor(siteColorFinal, 60);

    // 🔥 Get site slug dynamically
    const siteSlug = useMemo(() => {
      if (!currentSite) return "default";
      return getSiteSlug(currentSite);
    }, [currentSite, getSiteSlug]);

    // ✅ Determine if category styling should be used
    const hasCategorySelected =
      selectedCategory !== "all" &&
      selectedCategory !== null &&
      selectedCategory !== undefined;
    const hasValidCategoryColor =
      hasValidColor(categoryColor) && categoryColor !== siteColor;
    const shouldUseCategoryStyling =
      hasCategorySelected && hasValidCategoryColor;

    // ✅ Get the post's category color
    const postCategoryColor =
      post.category_color ||
      post._category?.color ||
      post._category?.category?.color ||
      (post.categories && post.categories.length > 0
        ? (post.categories[0] as any)?.color
        : null) ||
      null;

    const usePostColor = shouldUseCategoryStyling && postCategoryColor;
    const activeColor = usePostColor
      ? postCategoryColor
      : shouldUseCategoryStyling
        ? categoryColor
        : siteColorFinal;

    // ✅ In dark mode, use white as accent color instead of site color
    const primaryColor = usePostColor
      ? activeColor
      : shouldUseCategoryStyling
        ? activeColor
        : isDark
          ? "#ffffff"
          : siteColorFinal;
    const accentColor = usePostColor
      ? hexToRgba(activeColor, 0.15)
      : shouldUseCategoryStyling
        ? hexToRgba(activeColor, 0.15)
        : isDark
          ? "rgba(255,255,255,0.15)"
          : siteColorLight;

    const [isSpecsOpen, setIsSpecsOpen] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);
    const [navigationError, setNavigationError] = useState<string | null>(null);

    // Refs for timeout management
    const navigationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const imageUrl = useMemo(
      () => getImageUrl(post.image || null, "post"),
      [post.image],
    );
    const cleanBody = useMemo(() => stripHtml(post.body), [post.body]);
    const tagName = useMemo(() => getTagName(post), [post]);
    const categoryName = useMemo(() => getCategoryName(post), [post]);
    const { mainTitle, subtitle } = useMemo(
      () => formatPostTitle(post.title),
      [post.title],
    );
    const hasSpecs = useMemo(() => hasTechnicalSpecs(post), [post]);
    const viewCount = post.view_count || 0;
    const formattedViews = useMemo(
      () => formatViewCount(viewCount),
      [viewCount],
    );

    // 🔥 Updated: Get post URL with site slug support
    const postUrl = useMemo(() => {
      if (post.full_link) {
        let link = post.full_link;
        if (!link.startsWith("/")) {
          link = "/" + link;
        }
        return link;
      }

      const postSiteSlug = post.site_slug || siteSlug;
      const categorySlug =
        post.category_slug ||
        post._category?.slug ||
        (post.categories && post.categories.length > 0
          ? post.categories[0].slug
          : "") ||
        "uncategorized";
      const tagSlug =
        post.tag_slug ||
        (post.tags && post.tags.length > 0 ? post.tags[0].slug : "") ||
        "general";
      const postSlug = post.slug || `post-${post.id}`;

      return `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
    }, [post, locale, siteSlug]);

    const userDisplayName = useMemo(() => {
      if (post.user?.name) return post.user.name;
      if (post.user?.email) return post.user.email.split("@")[0];
      return "Anonymous";
    }, [post.user]);

    const userEmail = useMemo(() => {
      return post.user?.email || null;
    }, [post.user]);

    const userInitials = useMemo(() => {
      return userDisplayName
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }, [userDisplayName]);

    // Clean up timeouts on unmount
    useEffect(() => {
      return () => {
        if (navigationTimeoutRef.current) {
          clearTimeout(navigationTimeoutRef.current);
        }
        if (errorTimeoutRef.current) {
          clearTimeout(errorTimeoutRef.current);
        }
      };
    }, []);

    // ============ Badge Logic ============
    const getBadge = useCallback(() => {
      if (!showBadge) return null;

      if (type === "popular") {
        return {
          label: labels.popular,
          color: "#ef4444",
          icon: "🔥",
        };
      }
      if (type === "featured") {
        return {
          label: labels.featured,
          color: "#f59e0b",
          icon: "⭐",
        };
      }

      const isLessThanWeekOld = () => {
        if (!post.created_at) return false;
        const postDate = new Date(post.created_at);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - postDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      };

      if (isLessThanWeekOld()) {
        return {
          label: labels.new,
          color: usePostColor ? activeColor : isDark ? "#60a5fa" : primaryColor,
          icon: "✨",
        };
      }

      return null;
    }, [
      type,
      primaryColor,
      post.created_at,
      isDark,
      usePostColor,
      activeColor,
      showBadge,
      labels,
    ]);

    const badge = getBadge();

    // ============ Navigation ============
    const navigateToPost = useCallback(async () => {
      if (isNavigating) return;

      try {
        setIsNavigating(true);
        setNavigationError(null);

        navigationTimeoutRef.current = setTimeout(() => {
          if (isNavigating) {
            setIsNavigating(false);
            setNavigationError(labels.errorTimeout);
          }
        }, 8000);

        await router.prefetch(postUrl);
        await router.push(postUrl);
      } catch (error) {
        if (navigationTimeoutRef.current) {
          clearTimeout(navigationTimeoutRef.current);
          navigationTimeoutRef.current = null;
        }

        setNavigationError(labels.errorNavigation);
        setIsNavigating(false);

        errorTimeoutRef.current = setTimeout(() => {
          setNavigationError(null);
          errorTimeoutRef.current = null;
        }, 5000);
      }
    }, [router, postUrl, isNavigating, labels]);

    // ============ Event Handlers ============
    const handleCardClick = useCallback(
      (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (isMobile && hasSpecs) {
          if (isSpecsOpen) {
            navigateToPost();
            return;
          }

          setIsSpecsOpen(true);
          setIsHovered(true);
          onHover?.(post.id);
          router.prefetch(postUrl);
          return;
        }

        navigateToPost();
      },
      [
        isMobile,
        hasSpecs,
        isSpecsOpen,
        navigateToPost,
        onHover,
        post.id,
        router,
        postUrl,
      ],
    );

    const handleSpecsClose = useCallback(
      (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsSpecsOpen(false);
        setIsHovered(false);
        onLeave?.();
      },
      [onLeave],
    );

    const handleSpecsToggle = useCallback(
      (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsSpecsOpen(!isSpecsOpen);
        if (!isSpecsOpen) {
          onHover?.(post.id);
          router.prefetch(postUrl);
        } else {
          onLeave?.();
        }
      },
      [isSpecsOpen, onHover, onLeave, post.id, router, postUrl],
    );

    const handleMouseEnter = useCallback(() => {
      if (isMobile || !showHoverEffects) return;
      setIsHovered(true);
      if (hasSpecs && showSpecsOnHover) {
        onHover?.(post.id);
        router.prefetch(postUrl);
      }
    }, [
      isMobile,
      hasSpecs,
      onHover,
      post.id,
      router,
      postUrl,
      showHoverEffects,
      showSpecsOnHover,
    ]);

    const handleMouseLeave = useCallback(() => {
      if (isMobile || !showHoverEffects) return;
      setIsHovered(false);
      onLeave?.();
    }, [isMobile, onLeave, showHoverEffects]);

    const handleImageLoad = useCallback(() => {
      setImageLoaded(true);
    }, []);

    // ============ Loading Overlay ============
    const LoadingOverlay = useMemo(() => {
      if (!showLoadingOverlay || !isNavigating) return null;

      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            borderRadius: "clamp(12px, 2vw, 16px)",
            background: isDark
              ? "rgba(15, 23, 42, 0.95)"
              : "rgba(255, 255, 255, 0.92)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "20px",
            border: "none",
            boxShadow: "none",
            overflow: "hidden",
            animation: "fadeIn 0.2s ease",
          }}
        >
          <div
            style={{
              width: isSmallMobile ? "36px" : "48px",
              height: isSmallMobile ? "36px" : "48px",
              borderRadius: "50%",
              border: `3px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
              borderTopColor: primaryColor,
              animation: "spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              boxShadow: "none",
            }}
          />

          <p
            style={{
              color: isDark ? "#f1f5f9" : "#0f172a",
              fontSize: isSmallMobile
                ? "clamp(0.75rem, 1.5vw, 0.85rem)"
                : "clamp(0.85rem, 2vw, 1rem)",
              fontWeight: "600",
              margin: 0,
              letterSpacing: "-0.01em",
            }}
          >
            {labels.loading}
          </p>

          <style jsx>{`
            @keyframes spin {
              0% {
                transform: rotate(0deg);
              }
              100% {
                transform: rotate(360deg);
              }
            }
            @keyframes fadeIn {
              from {
                opacity: 0;
              }
              to {
                opacity: 1;
              }
            }
          `}</style>
        </div>
      );
    }, [
      isNavigating,
      isDark,
      primaryColor,
      labels.loading,
      isSmallMobile,
      showLoadingOverlay,
    ]);

    // ============ Error Overlay ============
    const ErrorOverlay = useMemo(() => {
      if (!showErrorOverlay || !navigationError) return null;

      const handleRetry = () => {
        setNavigationError(null);
        navigateToPost();
      };

      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            borderRadius: "clamp(12px, 2vw, 16px)",
            background: isDark
              ? "rgba(15, 23, 42, 0.95)"
              : "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: isSmallMobile
              ? "clamp(16px, 3vw, 24px)"
              : "clamp(20px, 4vw, 32px)",
            gap: "16px",
            textAlign: "center",
            border: "none",
            boxShadow: "none",
            overflow: "hidden",
            animation: "fadeIn 0.2s ease",
          }}
        >
          <div
            style={{
              fontSize: isSmallMobile
                ? "clamp(2rem, 4vw, 3rem)"
                : "clamp(2.5rem, 5vw, 3.5rem)",
              lineHeight: 1,
            }}
          >
            ⚠️
          </div>
          <div>
            <p
              style={{
                color: isDark ? "#f1f5f9" : "#0f172a",
                fontSize: isSmallMobile
                  ? "clamp(0.75rem, 1.5vw, 0.85rem)"
                  : "clamp(0.85rem, 2vw, 1rem)",
                fontWeight: "600",
                margin: 0,
                maxWidth: "400px",
              }}
            >
              {navigationError}
            </p>
            <p
              style={{
                color: isDark ? "#94a3b8" : "#64748b",
                fontSize: isSmallMobile
                  ? "clamp(0.6rem, 1.2vw, 0.7rem)"
                  : "clamp(0.7rem, 1.5vw, 0.8rem)",
                margin: "8px 0 0 0",
                maxWidth: "400px",
              }}
            >
              {labels.errorHelp}
            </p>
          </div>
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "4px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              onClick={handleRetry}
              style={{
                padding: isSmallMobile ? "8px 20px" : "10px 32px",
                borderRadius: "50px",
                background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                color: isDark ? "#0f172a" : "#fff",
                border: "none",
                fontSize: isSmallMobile
                  ? "clamp(0.7rem, 1.2vw, 0.8rem)"
                  : "clamp(0.8rem, 1.5vw, 0.9rem)",
                fontWeight: "600",
                cursor: "pointer",
                minHeight: isSmallMobile ? "36px" : "44px",
                minWidth: isSmallMobile ? "36px" : "44px",
                boxShadow: isDark
                  ? "0 4px 16px rgba(255,255,255,0.15)"
                  : `0 4px 16px ${hexToRgba(siteColorFinal, 0.25)}`,
                transition: "transform 0.15s ease, box-shadow 0.15s ease",
              }}
            >
              {labels.retry}
            </button>
            <button
              onClick={() => {
                setNavigationError(null);
                setIsNavigating(false);
                if (errorTimeoutRef.current) {
                  clearTimeout(errorTimeoutRef.current);
                  errorTimeoutRef.current = null;
                }
              }}
              style={{
                padding: isSmallMobile ? "8px 16px" : "10px 24px",
                borderRadius: "50px",
                background: isDark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(0,0,0,0.05)",
                color: isDark ? "#f1f5f9" : "#0f172a",
                border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
                fontSize: isSmallMobile
                  ? "clamp(0.7rem, 1.2vw, 0.8rem)"
                  : "clamp(0.8rem, 1.5vw, 0.9rem)",
                fontWeight: "500",
                cursor: "pointer",
                minHeight: isSmallMobile ? "36px" : "44px",
                minWidth: isSmallMobile ? "36px" : "44px",
                transition: "background 0.15s ease",
              }}
            >
              {labels.dismiss}
            </button>
          </div>

          <style jsx>{`
            @keyframes fadeIn {
              from {
                opacity: 0;
                transform: scale(0.95);
              }
              to {
                opacity: 1;
                transform: scale(1);
              }
            }
          `}</style>
        </div>
      );
    }, [
      navigationError,
      isDark,
      primaryColor,
      accentColor,
      siteColorFinal,
      labels,
      navigateToPost,
      isSmallMobile,
      showErrorOverlay,
    ]);

    // ============ Specs Panel ============
    const specsPanel = useMemo(() => {
      if (!hasSpecs || !post.technical_specs || !showSpecsButton) return null;

      const isVisible = isExpanded || isSpecsOpen;
      const isSmallScreen =
        isMobile || (typeof window !== "undefined" && window.innerWidth <= 768);

      return (
        <div
          className="specs-modal"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 20,
            borderRadius: "clamp(12px, 2vw, 16px)",
            background: isDark
              ? "linear-gradient(145deg, #0f172a, #1e293b)"
              : "linear-gradient(145deg, #ffffff, #f8fafc)",
            display: isVisible ? "flex" : "none",
            flexDirection: "column",
            overflow: "hidden",
            border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
            boxShadow: isDark
              ? "0 20px 60px rgba(0,0,0,0.6)"
              : "0 20px 60px rgba(0,0,0,0.12)",
            pointerEvents: isVisible ? "auto" : "none",
            isolation: "isolate",
          }}
        >
          <div
            style={{
              padding: isSmallScreen
                ? "clamp(12px, 2vw, 16px)"
                : "clamp(16px, 3vw, 24px)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              zIndex: 1,
              gap: "12px",
              flexShrink: 0,
              borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallScreen ? "10px" : "clamp(12px, 2vw, 16px)",
                minWidth: 0,
                flex: 1,
              }}
            >
              <div
                style={{
                  width: isSmallScreen ? "36px" : "clamp(44px, 8vw, 56px)",
                  height: isSmallScreen ? "36px" : "clamp(44px, 8vw, 56px)",
                  borderRadius: "clamp(8px, 1.5vw, 14px)",
                  overflow: "hidden",
                  flexShrink: 0,
                  boxShadow: `0 2px 12px rgba(0,0,0,0.1)`,
                  border: `2px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.8)"}`,
                }}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={post.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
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
                      background: usePostColor
                        ? `linear-gradient(135deg, ${activeColor}, ${activeColor}dd)`
                        : isDark
                          ? `linear-gradient(135deg, #1e293b, #0f172a)`
                          : `linear-gradient(135deg, ${siteColorFinal}, ${siteColorLight})`,
                      color: "#fff",
                      fontSize: isSmallScreen
                        ? "0.8rem"
                        : "clamp(1rem, 2vw, 1.5rem)",
                    }}
                  >
                    🏠
                  </div>
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <h3
                  style={{
                    fontSize: isSmallScreen
                      ? "clamp(0.75rem, 1.2vw, 0.85rem)"
                      : "clamp(0.85rem, 1.5vw, 1rem)",
                    fontWeight: "700",
                    margin: 0,
                    color: isDark ? "#f1f5f9" : "#0f172a",
                    letterSpacing: "-0.02em",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {post.title}
                </h3>
                <p
                  style={{
                    fontSize: isSmallScreen
                      ? "clamp(0.6rem, 1vw, 0.7rem)"
                      : "clamp(0.7rem, 1.2vw, 0.8rem)",
                    margin: "2px 0 0",
                    opacity: 0.5,
                    color: isDark ? "#94a3b8" : "#64748b",
                  }}
                >
                  {post.technical_specs.length} {labels.categories} •{" "}
                  {post.technical_specs.reduce(
                    (acc: number, g: any) => acc + g.items.length,
                    0,
                  )}{" "}
                  {labels.specs}
                </p>
              </div>
            </div>
            <button
              onClick={handleSpecsClose}
              style={{
                width: isSmallScreen ? "32px" : "clamp(36px, 6vw, 40px)",
                height: isSmallScreen ? "32px" : "clamp(36px, 6vw, 40px)",
                borderRadius: "clamp(8px, 1.5vw, 12px)",
                border: "none",
                background: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.04)",
                color: isDark ? "#f1f5f9" : "#0f172a",
                fontSize: isSmallScreen ? "0.8rem" : "clamp(1rem, 2vw, 1.2rem)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                minHeight: "32px",
                minWidth: "32px",
                transition: "background 0.15s ease",
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: isSmallScreen
                ? "clamp(10px, 1.5vw, 14px)"
                : "clamp(12px, 2vw, 16px)",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: isSmallScreen
                  ? "clamp(8px, 1vw, 12px)"
                  : "clamp(12px, 1.5vw, 16px)",
              }}
            >
              {post.technical_specs.map((group: any, idx: number) => (
                <div
                  key={idx}
                  style={{
                    background: isDark
                      ? "rgba(255,255,255,0.03)"
                      : "rgba(0,0,0,0.02)",
                    borderRadius: isSmallScreen
                      ? "clamp(8px, 1vw, 10px)"
                      : "clamp(10px, 1.5vw, 14px)",
                    border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: isSmallScreen ? "6px" : "10px",
                      padding: isSmallScreen
                        ? "clamp(6px, 1vw, 8px) clamp(10px, 1.5vw, 14px)"
                        : "clamp(8px, 1.2vw, 12px) clamp(12px, 1.5vw, 16px)",
                      background: isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.03)",
                      borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                    }}
                  >
                    <div
                      style={{
                        width: "3px",
                        height: isSmallScreen
                          ? "clamp(12px, 1.5vw, 14px)"
                          : "clamp(14px, 2vw, 18px)",
                        borderRadius: "2px",
                        background: usePostColor
                          ? `linear-gradient(to bottom, ${activeColor}, ${activeColor}cc)`
                          : isDark
                            ? `linear-gradient(to bottom, #60a5fa, #93c5fd)`
                            : `linear-gradient(to bottom, ${siteColorFinal}, ${siteColorLight})`,
                        flexShrink: 0,
                      }}
                    />
                    <h4
                      style={{
                        fontSize: isSmallScreen
                          ? "clamp(0.6rem, 1vw, 0.65rem)"
                          : "clamp(0.65rem, 1.1vw, 0.75rem)",
                        fontWeight: "700",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        color: usePostColor
                          ? activeColor
                          : isDark
                            ? "#60a5fa"
                            : siteColorFinal,
                        margin: 0,
                        flex: 1,
                        wordBreak: "break-word",
                      }}
                    >
                      {group.category_name}
                    </h4>
                    <span
                      style={{
                        fontSize: isSmallScreen
                          ? "clamp(0.5rem, 0.8vw, 0.55rem)"
                          : "clamp(0.5rem, 0.8vw, 0.6rem)",
                        fontWeight: "600",
                        padding: isSmallScreen ? "1px 6px" : "2px 10px",
                        borderRadius: "50px",
                        background: isDark
                          ? "rgba(255,255,255,0.06)"
                          : "rgba(0,0,0,0.04)",
                        color: isDark ? "#94a3b8" : "#64748b",
                        flexShrink: 0,
                      }}
                    >
                      {group.items.length}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: isSmallScreen
                        ? "clamp(4px, 0.5vw, 6px) 0"
                        : "clamp(4px, 0.5vw, 6px) 0",
                    }}
                  >
                    {group.items.map((item: any, i: number) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: isSmallScreen
                            ? "clamp(8px, 1vw, 12px)"
                            : "clamp(12px, 1.5vw, 16px)",
                          padding: isSmallScreen
                            ? "clamp(6px, 0.8vw, 8px) clamp(10px, 1.5vw, 14px)"
                            : "clamp(6px, 0.8vw, 8px) clamp(12px, 1.5vw, 16px)",
                          borderBottom:
                            i < group.items.length - 1
                              ? `1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`
                              : "none",
                          minHeight: isSmallScreen
                            ? "clamp(28px, 3vw, 32px)"
                            : "clamp(32px, 4vw, 40px)",
                        }}
                      >
                        <span
                          style={{
                            color: isDark ? "#c9d1d9" : "#475569",
                            fontSize: isSmallScreen
                              ? "clamp(0.6rem, 0.9vw, 0.65rem)"
                              : "clamp(0.65rem, 1vw, 0.75rem)",
                            fontWeight: "500",
                            wordBreak: "break-word",
                            lineHeight: "1.4",
                            flex: "0 1 auto",
                            maxWidth: "55%",
                            paddingRight: isSmallScreen
                              ? "clamp(4px, 0.5vw, 8px)"
                              : "clamp(8px, 1vw, 12px)",
                          }}
                        >
                          {item.name}
                        </span>
                        <span
                          style={{
                            fontWeight: "700",
                            color: isDark ? "#f1f5f9" : "#0f172a",
                            fontSize: isSmallScreen
                              ? "clamp(0.65rem, 1vw, 0.7rem)"
                              : "clamp(0.7rem, 1.1vw, 0.8rem)",
                            textAlign: "right",
                            flex: "0 1 auto",
                            maxWidth: "45%",
                            padding: isSmallScreen ? "2px 8px" : "2px 12px",
                            background: isDark
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.03)",
                            borderRadius: "4px",
                            border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}`,
                            wordBreak: "break-word",
                            lineHeight: "1.4",
                          }}
                        >
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: isSmallScreen
                ? "clamp(10px, 1.5vw, 12px) clamp(12px, 2vw, 16px)"
                : "clamp(12px, 2vw, 16px) clamp(16px, 3vw, 24px)",
              borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
              background: isDark ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.01)",
              zIndex: 1,
              flexShrink: 0,
            }}
          >
            <button
              onClick={navigateToPost}
              style={{
                width: "100%",
                padding: isSmallScreen
                  ? "clamp(10px, 1.5vw, 12px) clamp(12px, 2vw, 16px)"
                  : "clamp(12px, 2vw, 14px) clamp(16px, 3vw, 24px)",
                borderRadius: isSmallScreen
                  ? "clamp(8px, 1vw, 10px)"
                  : "clamp(10px, 1.5vw, 12px)",
                background: usePostColor
                  ? `linear-gradient(135deg, ${activeColor}, ${activeColor}cc)`
                  : isDark
                    ? `linear-gradient(135deg, #1e293b, #0f172a)`
                    : `linear-gradient(135deg, ${siteColorFinal}, ${siteColorLight})`,
                color: isDark ? "#f1f5f9" : "#fff",
                textAlign: "center",
                fontWeight: "700",
                fontSize: isSmallScreen
                  ? "clamp(0.7rem, 1.2vw, 0.8rem)"
                  : "clamp(0.8rem, 1.5vw, 0.9rem)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: isDark
                  ? "0 4px 16px rgba(0,0,0,0.3)"
                  : `0 4px 16px ${hexToRgba(siteColorFinal, 0.25)}`,
                border: isDark ? `1px solid rgba(255,255,255,0.06)` : "none",
                cursor: "pointer",
                minHeight: isSmallScreen ? "36px" : "44px",
                transition: "transform 0.15s ease, box-shadow 0.15s ease",
              }}
            >
              {labels.viewFullDetails}
              <span
                style={{
                  fontSize: isSmallScreen
                    ? "clamp(0.8rem, 1.2vw, 0.9rem)"
                    : "clamp(1rem, 2vw, 1.2rem)",
                }}
              >
                →
              </span>
            </button>
          </div>
        </div>
      );
    }, [
      hasSpecs,
      post.technical_specs,
      isDark,
      isExpanded,
      isSpecsOpen,
      handleSpecsClose,
      siteColorFinal,
      siteColorLight,
      imageUrl,
      post.title,
      navigateToPost,
      labels,
      isMobile,
      usePostColor,
      activeColor,
      showSpecsButton,
    ]);

    const isCardExpanded = isExpanded || isSpecsOpen;
    const isSmallScreen =
      isMobile || (typeof window !== "undefined" && window.innerWidth <= 768);

    // If on mobile and imageHeight is "100%", render only the image (no content below)
    const isMobileOnlyImage = isMobile && propImageHeight === "100%";

    // ✅ Get the post's category color for the badge and accent elements
    const badgeColor = usePostColor
      ? activeColor
      : isDark
        ? "#60a5fa"
        : primaryColor;

    // ============ Render ============
    return (
      <div
        className="post-card"
        style={{
          borderRadius: "clamp(12px, 2vw, 16px)",
          overflow: "hidden",
          backgroundColor: isDark ? "#1e293b" : "#ffffff",
          border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.2) : isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
          position: "relative",
          cursor: "pointer",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
          height: isMobileOnlyImage ? "100%" : "auto",
          boxShadow: usePostColor
            ? `0 2px 20px ${hexToRgba(activeColor, 0.08)}`
            : "none",
          transition: showHoverEffects
            ? "transform 0.2s ease, box-shadow 0.2s ease"
            : "none",
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCardClick(e as any);
          }
        }}
      >
        {LoadingOverlay}
        {ErrorOverlay}

        {hasSpecs &&
          !isMobile &&
          isHovered &&
          !isCardExpanded &&
          showSpecsOnHover &&
          showSpecsButton && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigateToPost();
              }}
              style={{
                position: "absolute",
                bottom: isSmallScreen ? "12px" : "20px",
                right: isSmallScreen ? "12px" : "20px",
                zIndex: 15,
                padding: isSmallScreen
                  ? "clamp(8px, 1.2vw, 10px) clamp(14px, 2vw, 20px)"
                  : "clamp(10px, 1.5vw, 12px) clamp(20px, 3vw, 28px)",
                borderRadius: "50px",
                background: usePostColor
                  ? `linear-gradient(135deg, ${activeColor}, ${activeColor}cc)`
                  : isDark
                    ? `linear-gradient(135deg, #1e293b, #0f172a)`
                    : `linear-gradient(135deg, ${siteColorFinal}, ${siteColorLight})`,
                color: isDark ? "#f1f5f9" : "#fff",
                textDecoration: "none",
                fontWeight: "700",
                fontSize: isSmallScreen
                  ? "clamp(0.65rem, 1vw, 0.75rem)"
                  : "clamp(0.75rem, 1.2vw, 0.85rem)",
                boxShadow: usePostColor
                  ? `0 6px 24px ${hexToRgba(activeColor, 0.4)}`
                  : isDark
                    ? "0 6px 24px rgba(0,0,0,0.4)"
                    : `0 6px 24px ${hexToRgba(siteColorFinal, 0.4)}`,
                display: "flex",
                alignItems: "center",
                gap: "6px",
                border: isDark ? `1px solid rgba(255,255,255,0.06)` : "none",
                cursor: "pointer",
                letterSpacing: "0.3px",
                minHeight: isSmallScreen ? "36px" : "44px",
              }}
            >
              {labels.viewAll}
              <span
                style={{
                  fontSize: isSmallScreen
                    ? "clamp(0.8rem, 1.2vw, 1rem)"
                    : "clamp(1rem, 1.5vw, 1.2rem)",
                  lineHeight: 1,
                }}
              >
                →
              </span>
            </button>
          )}

        <div
          style={{
            textDecoration: "none",
            color: "inherit",
            display: "block",
            height: isMobileOnlyImage ? "100%" : "100%",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "relative",
              height: isMobileOnlyImage ? "100%" : propImageHeight,
              backgroundColor: isDark ? "#0f172a" : "#f1f5f9",
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            {imageUrl ? (
              <>
                {!imageLoaded && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: `linear-gradient(135deg, ${isDark ? "#1e293b" : "#e2e8f0"}, ${isDark ? "#0f172a" : "#f1f5f9"})`,
                    }}
                  />
                )}
                <img
                  src={imageUrl}
                  alt={post.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: imageLoaded ? 1 : 0,
                    transition: "opacity 0.3s ease",
                  }}
                  loading={priority ? "eager" : "lazy"}
                  onLoad={handleImageLoad}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback =
                      e.currentTarget.parentElement?.querySelector(".fallback");
                    if (fallback)
                      (fallback as HTMLElement).style.display = "flex";
                  }}
                />
              </>
            ) : (
              showImageFallback && (
                <div
                  className="fallback"
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "clamp(3rem, 8vw, 4rem)",
                    background: usePostColor
                      ? `linear-gradient(135deg, ${activeColor}, ${activeColor}dd)`
                      : `linear-gradient(135deg, ${isDark ? "#1e293b" : "#e2e8f0"}, ${isDark ? "#0f172a" : "#f1f5f9"})`,
                  }}
                >
                  🏠
                </div>
              )
            )}

            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 40%, transparent 70%)",
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                position: "absolute",
                top: "clamp(12px, 2vw, 16px)",
                left: "clamp(12px, 2vw, 16px)",
                zIndex: 3,
                display: "flex",
                gap: isSmallScreen ? "6px" : "8px",
                flexWrap: "wrap",
                pointerEvents: "none",
              }}
            >
              {badge && (
                <div
                  style={{
                    padding: isSmallScreen
                      ? "clamp(2px, 0.4vw, 3px) clamp(6px, 1vw, 10px)"
                      : "clamp(3px, 0.5vw, 4px) clamp(10px, 1.5vw, 14px)",
                    borderRadius: "6px",
                    background: badge.color,
                    color: "#fff",
                    fontSize: isSmallScreen
                      ? "clamp(0.45rem, 0.8vw, 0.55rem)"
                      : "clamp(0.55rem, 1vw, 0.65rem)",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
                  }}
                >
                  <span>{badge.icon}</span>
                  {badge.label}
                </div>
              )}
              {showBedrooms && post.bedrooms && post.bedrooms > 0 && (
                <div
                  style={{
                    padding: isSmallScreen
                      ? "clamp(1px, 0.3vw, 2px) clamp(4px, 0.6vw, 6px)"
                      : "clamp(2px, 0.5vw, 3px) clamp(8px, 1vw, 10px)",
                    borderRadius: "4px",
                    background: "rgba(0,0,0,0.5)",
                    backdropFilter: "blur(8px)",
                    color: "#fff",
                    fontSize: isSmallScreen
                      ? "clamp(0.4rem, 0.7vw, 0.5rem)"
                      : "clamp(0.5rem, 0.9vw, 0.6rem)",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  🛏 {post.bedrooms}
                </div>
              )}
              {showBathrooms && post.bathrooms && post.bathrooms > 0 && (
                <div
                  style={{
                    padding: isSmallScreen
                      ? "clamp(1px, 0.3vw, 2px) clamp(4px, 0.6vw, 6px)"
                      : "clamp(2px, 0.5vw, 3px) clamp(8px, 1vw, 10px)",
                    borderRadius: "4px",
                    background: "rgba(0,0,0,0.5)",
                    backdropFilter: "blur(8px)",
                    color: "#fff",
                    fontSize: isSmallScreen
                      ? "clamp(0.4rem, 0.7vw, 0.5rem)"
                      : "clamp(0.5rem, 0.9vw, 0.6rem)",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  🛁 {post.bathrooms}
                </div>
              )}
            </div>

            {configShowViews && viewCount > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "clamp(12px, 2vw, 16px)",
                  right: "clamp(12px, 2vw, 16px)",
                  zIndex: 3,
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    padding: isSmallScreen
                      ? "clamp(2px, 0.4vw, 3px) clamp(6px, 1vw, 10px)"
                      : "clamp(3px, 0.5vw, 4px) clamp(10px, 1.5vw, 14px)",
                    borderRadius: "4px",
                    background: "rgba(0,0,0,0.6)",
                    backdropFilter: "blur(10px)",
                    color: "#fff",
                    fontSize: isSmallScreen
                      ? "clamp(0.5rem, 0.8vw, 0.6rem)"
                      : "clamp(0.6rem, 1vw, 0.7rem)",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <span>👁</span>
                  {formattedViews}
                </div>
              </div>
            )}

            {showPrice && post.price && post.price > 0 && (
              <div
                style={{
                  position: "absolute",
                  bottom: "clamp(12px, 2vw, 16px)",
                  right: "clamp(12px, 2vw, 16px)",
                  zIndex: 3,
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    padding: isSmallScreen
                      ? "clamp(4px, 0.8vw, 6px) clamp(8px, 1.5vw, 12px)"
                      : "clamp(6px, 1vw, 10px) clamp(12px, 2vw, 18px)",
                    borderRadius: "8px",
                    background: "rgba(0,0,0,0.7)",
                    backdropFilter: "blur(12px)",
                    color: "#fff",
                    fontSize: isSmallScreen
                      ? "clamp(0.8rem, 2vw, 0.9rem)"
                      : "clamp(1rem, 2.5vw, 1rem)",
                    fontWeight: "800",
                    textShadow: "0 2px 20px rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "baseline",
                    gap: "2px",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                  }}
                >
                  <span
                    style={{
                      fontSize: isSmallScreen
                        ? "clamp(0.5rem, 0.8vw, 0.6rem)"
                        : "clamp(0.6rem, 1vw, 0.8rem)",
                      fontWeight: "600",
                      opacity: 0.8,
                      marginRight: "2px",
                    }}
                  >
                    GMD
                  </span>
                  {Number(post.price).toLocaleString()}
                </div>
              </div>
            )}

            <div
              style={{
                position: "absolute",
                bottom: isSmallScreen
                  ? "clamp(50px, 8vw, 65px)"
                  : "clamp(70px, 10vw, 85px)",
                left: "clamp(12px, 2vw, 16px)",
                zIndex: 3,
                display: "flex",
                gap: isSmallScreen ? "4px" : "6px",
                flexWrap: "wrap",
                pointerEvents: "none",
              }}
            >
              {showCategory && (
                <span
                  style={{
                    padding: isSmallScreen
                      ? "clamp(1px, 0.3vw, 2px) clamp(6px, 1vw, 8px)"
                      : "clamp(2px, 0.5vw, 3px) clamp(10px, 1.5vw, 12px)",
                    borderRadius: "4px",
                    background: isDark
                      ? "rgba(0,0,0,0.7)"
                      : "rgba(255,255,255,0.9)",
                    backdropFilter: "blur(8px)",
                    color: isDark ? "#e2e8f0" : "#0f172a",
                    fontSize: isSmallScreen
                      ? "clamp(0.4rem, 0.6vw, 0.45rem)"
                      : "clamp(0.5rem, 0.8vw, 0.55rem)",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {categoryName || labels.listing}
                </span>
              )}
              {showLocation &&
                post.location &&
                post.location !== "Location not specified" && (
                  <span
                    style={{
                      padding: isSmallScreen
                        ? "clamp(1px, 0.3vw, 2px) clamp(6px, 1vw, 8px)"
                        : "clamp(2px, 0.5vw, 3px) clamp(10px, 1.5vw, 12px)",
                      borderRadius: "4px",
                      background: "rgba(0,0,0,0.5)",
                      backdropFilter: "blur(8px)",
                      color: "#fff",
                      fontSize: isSmallScreen
                        ? "clamp(0.4rem, 0.6vw, 0.45rem)"
                        : "clamp(0.5rem, 0.8vw, 0.55rem)",
                      fontWeight: "600",
                    }}
                  >
                    📍 {post.location}
                  </span>
                )}
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: isSmallScreen
                  ? "clamp(12px, 2vw, 16px) clamp(12px, 2vw, 16px) clamp(10px, 1.5vw, 12px) clamp(12px, 2vw, 16px)"
                  : "clamp(16px, 3vw, 24px) clamp(16px, 3vw, 20px) clamp(14px, 2vw, 18px) clamp(16px, 3vw, 20px)",
                pointerEvents: "none",
              }}
            >
              <h2
                style={{
                  color: "#fff",
                  fontSize: isSmallScreen
                    ? "clamp(0.85rem, 2vw, 1.1rem)"
                    : "clamp(1rem, 2.5vw, 1.4rem)",
                  fontWeight: "700",
                  lineHeight: "1.2",
                  margin: 0,
                  textShadow: "0 2px 20px rgba(0,0,0,0.5)",
                  textTransform: "none",
                  letterSpacing: "-0.02em",
                  wordBreak: "break-word",
                }}
              >
                {mainTitle}
              </h2>
              {subtitle && (
                <p
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontSize: isSmallScreen
                      ? "clamp(0.5rem, 1vw, 0.6rem)"
                      : "clamp(0.6rem, 1.2vw, 0.8rem)",
                    fontWeight: "400",
                    margin: "2px 0 0",
                    textShadow: "0 2px 12px rgba(0,0,0,0.3)",
                    textTransform: "none",
                    letterSpacing: "0.02em",
                    wordBreak: "break-word",
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>

            {/* ✅ Category color accent bar at bottom of image */}
            {usePostColor && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "3px",
                  background: `linear-gradient(90deg, ${activeColor}, ${activeColor}dd, ${activeColor}88)`,
                  zIndex: 2,
                  boxShadow: `0 0 20px ${hexToRgba(activeColor, 0.3)}`,
                }}
              />
            )}
          </div>

          {/* Only show content below image if NOT in mobile-only-image mode */}
          {!isMobileOnlyImage && (
            <div
              style={{
                padding: isSmallScreen
                  ? "clamp(10px, 1.5vw, 12px) clamp(12px, 2vw, 14px) clamp(12px, 1.5vw, 14px) clamp(12px, 2vw, 14px)"
                  : "clamp(14px, 2vw, 18px) clamp(16px, 3vw, 20px) clamp(16px, 2vw, 20px) clamp(16px, 3vw, 20px)",
                display: "flex",
                flexDirection: "column",
                gap: isSmallScreen ? "6px" : "10px",
                pointerEvents: "none",
              }}
            >
              {showTags && tagName && (
                <div>
                  <span
                    style={{
                      padding: isSmallScreen
                        ? "clamp(1px, 0.3vw, 2px) clamp(6px, 1vw, 8px)"
                        : "clamp(2px, 0.5vw, 3px) clamp(10px, 1.5vw, 12px)",
                      borderRadius: "6px",
                      background: usePostColor
                        ? hexToRgba(activeColor, 0.15)
                        : isDark
                          ? "rgba(255,255,255,0.05)"
                          : "rgba(0,0,0,0.04)",
                      color: usePostColor
                        ? activeColor
                        : isDark
                          ? "#94a3b8"
                          : "#64748b",
                      fontSize: isSmallScreen
                        ? "clamp(0.5rem, 0.8vw, 0.6rem)"
                        : "clamp(0.6rem, 1vw, 0.7rem)",
                      fontWeight: "600",
                      border: usePostColor
                        ? `1px solid ${hexToRgba(activeColor, 0.2)}`
                        : "none",
                    }}
                  >
                    {tagName}
                  </span>
                </div>
              )}

              {showDescription && (
                <p
                  style={{
                    fontSize: isSmallScreen
                      ? "clamp(0.7rem, 1.2vw, 0.75rem)"
                      : "clamp(0.8rem, 1.5vw, 0.85rem)",
                    lineHeight: "1.6",
                    margin: 0,
                    color: isDark ? "#c9d1d9" : "#475569",
                    opacity: 0.7,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {(() => {
                    const maxLength =
                      maxDescriptionLength ??
                      DEFAULT_POST_CARD_CONFIG.maxDescriptionLength ??
                      100;
                    if (cleanBody.length > maxLength) {
                      return `${cleanBody.substring(0, maxLength)}...`;
                    }
                    return cleanBody;
                  })()}
                </p>
              )}

              {/* Author section - only show on big screens (not mobile) */}
              {showAuthor && !isMobile && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingTop: isSmallScreen ? "8px" : "12px",
                    borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
                    gap: isSmallScreen ? "4px" : "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: isSmallScreen ? "6px" : "8px",
                      flex: "1 1 auto",
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        width: isSmallScreen
                          ? "clamp(24px, 3vw, 28px)"
                          : "clamp(28px, 4vw, 36px)",
                        height: isSmallScreen
                          ? "clamp(24px, 3vw, 28px)"
                          : "clamp(28px, 4vw, 36px)",
                        borderRadius: "50%",
                        background: usePostColor
                          ? `linear-gradient(135deg, ${activeColor}, ${activeColor}cc)`
                          : isDark
                            ? `linear-gradient(135deg, #1e293b, #0f172a)`
                            : `linear-gradient(135deg, ${siteColorFinal}, ${siteColorLight})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: isDark ? "#f1f5f9" : "#fff",
                        fontSize: isSmallScreen
                          ? "clamp(0.5rem, 0.8vw, 0.6rem)"
                          : "clamp(0.6rem, 1vw, 0.75rem)",
                        fontWeight: "700",
                        flexShrink: 0,
                        overflow: "hidden",
                        border: isDark
                          ? `1px solid rgba(255,255,255,0.06)`
                          : "none",
                      }}
                    >
                      {post.user?.avatar ? (
                        <img
                          src={post.user.avatar}
                          alt={userDisplayName}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        userInitials
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <span
                        style={{
                          fontSize: isSmallScreen
                            ? "clamp(0.6rem, 1vw, 0.7rem)"
                            : "clamp(0.7rem, 1.2vw, 0.8rem)",
                          fontWeight: "600",
                          color: isDark ? "#e2e8f0" : "#1e293b",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {userDisplayName}
                      </span>
                      {userEmail && (
                        <span
                          style={{
                            fontSize: isSmallScreen
                              ? "clamp(0.4rem, 0.6vw, 0.5rem)"
                              : "clamp(0.5rem, 0.8vw, 0.6rem)",
                            color: isDark ? "#94a3b8" : "#64748b",
                            opacity: 0.7,
                          }}
                        >
                          {userEmail}
                        </span>
                      )}
                    </div>
                  </div>

                  {showSpecsButton && hasSpecs && (
                    <div
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSpecsToggle(e);
                      }}
                      style={{
                        padding: isSmallScreen
                          ? "clamp(3px, 0.4vw, 4px) clamp(6px, 1vw, 8px)"
                          : "clamp(4px, 0.5vw, 4px) clamp(10px, 1.5vw, 12px)",
                        borderRadius: "50px",
                        background: usePostColor
                          ? hexToRgba(activeColor, 0.12)
                          : isDark
                            ? "rgba(34, 197, 94, 0.12)"
                            : "rgba(34, 197, 94, 0.06)",
                        fontSize: isSmallScreen
                          ? "clamp(0.5rem, 0.8vw, 0.55rem)"
                          : "clamp(0.6rem, 1vw, 0.65rem)",
                        fontWeight: "600",
                        color: usePostColor ? activeColor : "#22c55e",
                        display: "flex",
                        alignItems: "center",
                        gap: isSmallScreen ? "2px" : "4px",
                        border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.2) : isDark ? "rgba(34, 197, 94, 0.15)" : "rgba(34, 197, 94, 0.1)"}`,
                        cursor: "pointer",
                        pointerEvents: "auto",
                        minHeight: isSmallScreen ? "36px" : "44px",
                        minWidth: isSmallScreen ? "36px" : "44px",
                        justifyContent: "center",
                        flexShrink: 0,
                        transition: "background 0.15s ease",
                      }}
                    >
                      <span>⚡</span>
                      {isMobile
                        ? labels.tap
                        : `${post.technical_specs?.length || 0} ${labels.specs}`}
                    </div>
                  )}
                </div>
              )}

              {/* Mobile: Only show specs button, no author info */}
              {isMobile && showSpecsButton && hasSpecs && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    paddingTop: isSmallScreen ? "8px" : "12px",
                    borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
                  }}
                >
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSpecsToggle(e);
                    }}
                    style={{
                      padding: isSmallScreen
                        ? "clamp(3px, 0.4vw, 4px) clamp(6px, 1vw, 8px)"
                        : "clamp(4px, 0.5vw, 4px) clamp(10px, 1.5vw, 12px)",
                      borderRadius: "50px",
                      background: usePostColor
                        ? hexToRgba(activeColor, 0.12)
                        : isDark
                          ? "rgba(34, 197, 94, 0.12)"
                          : "rgba(34, 197, 94, 0.06)",
                      fontSize: isSmallScreen
                        ? "clamp(0.5rem, 0.8vw, 0.55rem)"
                        : "clamp(0.6rem, 1vw, 0.65rem)",
                      fontWeight: "600",
                      color: usePostColor ? activeColor : "#22c55e",
                      display: "flex",
                      alignItems: "center",
                      gap: isSmallScreen ? "2px" : "4px",
                      border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.2) : isDark ? "rgba(34, 197, 94, 0.15)" : "rgba(34, 197, 94, 0.1)"}`,
                      cursor: "pointer",
                      pointerEvents: "auto",
                      minHeight: isSmallScreen ? "36px" : "44px",
                      minWidth: isSmallScreen ? "36px" : "44px",
                      justifyContent: "center",
                      flexShrink: 0,
                      transition: "background 0.15s ease",
                    }}
                  >
                    <span>⚡</span>
                    {labels.tap}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {specsPanel}

        <style jsx>{`
          .post-card {
            position: relative;
          }

          .post-card:hover {
            ${showHoverEffects
              ? `
            transform: translateY(-2px);
            box-shadow: ${
              usePostColor
                ? `0 8px 30px ${hexToRgba(activeColor, 0.2)}`
                : isDark
                  ? "0 8px 30px rgba(0,0,0,0.4)"
                  : "0 8px 30px rgba(0,0,0,0.1)"
            };
          `
              : ""}
          }

          .specs-modal {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 20;
            border-radius: clamp(12px, 2vw, 16px);
            overflow: hidden;
            isolation: isolate;
          }

          .specs-modal::-webkit-scrollbar {
            width: ${isSmallScreen ? "2px" : "4px"};
          }
          .specs-modal::-webkit-scrollbar-track {
            background: transparent;
          }
          .specs-modal::-webkit-scrollbar-thumb {
            background: ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"};
            border-radius: 10px;
          }

          @media (max-width: 640px) {
            .post-card:hover {
              transform: none;
              box-shadow: none;
            }
          }

          .post-card:active {
            transform: scale(0.98);
          }

          @media (hover: hover) {
            .post-card:active {
              transform: scale(0.98);
            }
          }
        `}</style>
      </div>
    );
  },
);

PostCard.displayName = "PostCard";

export default PostCard;
