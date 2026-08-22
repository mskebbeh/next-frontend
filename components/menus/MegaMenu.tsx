// components/MegaMenu.tsx
"use client";

import Link from "next/link";
import { useRouter, usePathname, useParams } from "next/navigation";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useCategory } from "@/context/CategoryContext";
import { useData } from "@/context/DataContext";
import { useWebsite } from "@/context/WebsiteContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { stripHtml } from "@/utils/helpers";
import { getCategoryImage } from "@/utils/categoryUtils";
import { hexToRgba, hasValidColor } from "@/lib/colorUtils";
import { API_URL } from "@/api/remoteApi";

// Types
interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  color?: string;
  banner?: string;
  site_slug?: string;
}

interface CategoryGroup {
  category: Category;
  posts: any[];
  filters?: any;
}

interface MegaMenuProps {
  theme?: any;
  brandColor?: string;
  isDarkMode?: boolean;
  selectedCategoryId?: string | number | null;
  hasCategorySelected?: boolean;
  // 🔥 Display configuration props
  showTags?: boolean;
  showTitle?: boolean;
  showDescription?: boolean;
  showImage?: boolean;
  titleOnImage?: boolean;
}

// Helper function for post image
const getPostImage = (post: any) => {
  if (!post?.image) return null;
  if (post.image.startsWith("http") || post.image.startsWith("//"))
    return post.image;
  if (post.image.startsWith("/storage")) return post.image;
  return `${API_URL}storage/post/${post.image}`;
};

export default function MegaMenu({
  theme: propTheme,
  brandColor: propBrandColor,
  isDarkMode: propIsDarkMode,
  selectedCategoryId: propSelectedCategoryId,
  hasCategorySelected: propHasCategorySelected = false,
  // 🔥 Default values for display options
  showTags = true,
  showTitle = true,
  showDescription = true,
  showImage = true,
  titleOnImage = true,
}: MegaMenuProps) {
  const params = useParams();
  const { locale, t } = useLanguage();
  const { setSelectedCategory } = useCategory();
  const { currentSite, getSiteSlug } = useWebsite();
  const { isMobile, isSmallMobile } = useResponsive();

  // ✅ Use app theme for consistent values
  const appTheme = useAppTheme();
  const isDarkMode = propIsDarkMode ?? appTheme.isDarkMode;
  const siteColor = appTheme.siteColor;
  const siteColorLight = appTheme.siteColorLight;
  const categoryColor = appTheme.categoryColor;
  const selectedCategoryIdFromTheme =
    propSelectedCategoryId ?? appTheme.selectedCategory;
  const hasCategorySelectedFromTheme =
    propHasCategorySelected ??
    (selectedCategoryIdFromTheme !== "all" &&
      selectedCategoryIdFromTheme !== null);

  // ✅ Use the shared data context
  const {
    categories: contextCategories,
    allPosts: contextAllPosts,
    isLoading: dataLoading,
    lastUpdated,
  } = useData();

  // 🔥 Get site slug dynamically
  const siteSlug = useMemo(() => {
    if (!currentSite) return "default";
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  // 🔥 Force update state for site changes
  const [forceUpdate, setForceUpdate] = useState(0);

  // 🔥 Listen for site change events
  useEffect(() => {
    const handleSiteChange = (event: CustomEvent) => {
      const newSiteSlug = event.detail?.siteSlug;
      if (newSiteSlug) {
        console.log(`📢 MegaMenu: Site changed to ${newSiteSlug}`);
        setForceUpdate((prev) => prev + 1);
      }
    };

    window.addEventListener("siteChange", handleSiteChange as EventListener);

    return () => {
      window.removeEventListener(
        "siteChange",
        handleSiteChange as EventListener,
      );
    };
  }, []);

  // ✅ Determine if category styling should be used
  const hasValidCategoryColor =
    hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling =
    hasCategorySelectedFromTheme && hasValidCategoryColor;

  // ✅ Determine the active color to use
  const activeColor = shouldUseCategoryStyling ? categoryColor : siteColor;

  const [selectedCategory, setSelectedCategoryState] =
    useState<CategoryGroup | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<CategoryGroup | null>(
    null,
  );

  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // ============================================================
  // PROCESS CATEGORIES FROM CONTEXT
  // ============================================================
  const categories = useMemo(() => {
    if (!contextCategories || contextCategories.length === 0) return [];
    return contextCategories;
  }, [contextCategories]);

  // ============================================================
  // CHECK ACTIVE STATE (same logic as Header and HorizontalMenu)
  // ============================================================
  const isListingsActive = useCallback(() => {
    if (!pathname) return false;
    // Remove locale and site slug from pathname
    const pathWithoutLocaleAndSite =
      pathname.replace(/^\/[a-z]{2}\/[^\/]+/, "") || "/";

    // Check if we're on listings page or any category/tag/post page
    const isListingsPath =
      pathWithoutLocaleAndSite === "/listings" ||
      pathWithoutLocaleAndSite.startsWith("/listings/");
    const isHomePage =
      pathWithoutLocaleAndSite === "/" || pathWithoutLocaleAndSite === "";

    // Check if it's a static page
    const staticPaths = [
      "/about",
      "/contact",
      "/login",
      "/register",
      "/profile",
      "/dashboard",
    ];
    const isStaticPage = staticPaths.some(
      (p) =>
        pathWithoutLocaleAndSite === p ||
        pathWithoutLocaleAndSite.startsWith(p + "/"),
    );

    // Active if on listings OR any non-home, non-static page (category/tag/post pages)
    if (isListingsPath) return true;
    if (isHomePage) return false;
    if (isStaticPage) return false;

    // Any other page (category, tag, post detail) should activate listings
    return true;
  }, [pathname]);

  // ============================================================
  // MEMOIZED HELPERS
  // ============================================================
  // 🔥 Updated to include site slug
  const getLocalizedUrl = useCallback(
    (path: string) => {
      const cleanPath = path.startsWith("/") ? path : "/" + path;
      if (cleanPath === "/listings" || cleanPath.startsWith("/listings/")) {
        const remainingPath = cleanPath.replace("/listings", "");
        return `/${locale}/${siteSlug}/listings${remainingPath}`;
      }
      return `/${locale}/${siteSlug}${cleanPath}`;
    },
    [locale, siteSlug],
  );

  // ✅ Use full_link from the API with site slug support
  const getMegaPostUrl = useCallback(
    (post: any) => {
      // Priority 1: Use full_link from API
      if (post.full_link) {
        let link = post.full_link;
        if (!link.startsWith("/")) {
          link = "/" + link;
        }
        return link;
      }

      // 🔥 Priority 2: Use site_slug from post or current site
      const postSiteSlug = post.site_slug || siteSlug;

      // Priority 3: Use category_slug and tag_slug from API
      if (post.category_slug && post.tag_slug && post.slug) {
        return `/${locale}/${postSiteSlug}/${post.category_slug}/${post.tag_slug}/${post.slug}/`;
      }

      // Priority 4: Fallback to building the URL
      const categorySlug =
        post._category?.slug || post.categories?.[0]?.slug || "uncategorized";
      const tagSlug = post.tags?.[0]?.slug || "general";
      const postSlug = post.slug || "post";
      return `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
    },
    [locale, siteSlug],
  );

  // ============================================================
  // EFFECTS
  // ============================================================

  // Set initial category when data loads
  useEffect(() => {
    if (categories && categories.length > 0) {
      if (selectedCategoryIdFromTheme) {
        const foundCategory = categories.find(
          (cat: CategoryGroup) =>
            cat.category.id === Number(selectedCategoryIdFromTheme) ||
            cat.category.slug === selectedCategoryIdFromTheme,
        );
        if (foundCategory) {
          setSelectedCategoryState(foundCategory);
          setHoveredCategory(foundCategory);
          return;
        }
      }

      const initialCategory = categories[0];
      setSelectedCategoryState(initialCategory);
      setHoveredCategory(initialCategory);
    }
  }, [categories, selectedCategoryIdFromTheme]);

  // Reset when context data updates
  useEffect(() => {
    if (categories && categories.length > 0) {
      const currentCategory = categories.find(
        (cat: CategoryGroup) =>
          cat.category.id === selectedCategory?.category.id,
      );
      if (currentCategory) {
        setSelectedCategoryState(currentCategory);
        setHoveredCategory(currentCategory);
      }
    }
  }, [lastUpdated, categories]);

  // Cleanup timeout
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdown when path changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // ============================================================
  // EVENT HANDLERS
  // ============================================================
  const handleMouseEnter = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 300);
  }, []);

  const handleCategoryHover = useCallback((category: CategoryGroup) => {
    setHoveredCategory(category);
    setSelectedCategoryState(category);
  }, []);

  const handleCategoryClick = useCallback(
    (category: CategoryGroup) => {
      setIsOpen(false);

      setSelectedCategory({
        id: category.category.id,
        slug: category.category.slug,
        name: category.category.name,
        image: category.category.image,
        color: category.category.color,
      });

      const url = getLocalizedUrl("/listings");

      if (pathname === "/listings" || pathname === `/${locale}/listings`) {
        router.push(url);
        setTimeout(() => {
          router.refresh();
        }, 100);
      } else {
        router.push(url);
      }
    },
    [router, pathname, locale, getLocalizedUrl, setSelectedCategory],
  );

  const handleLinkClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsOpen(false);

      const url = getLocalizedUrl("/listings");

      if (pathname === "/listings" || pathname === `/${locale}/listings`) {
        router.push(url);
        setTimeout(() => {
          router.refresh();
        }, 100);
      } else {
        router.push(url);
      }
    },
    [router, pathname, locale, getLocalizedUrl],
  );

  // ============================================================
  // LOADING AND ERROR STATES
  // ============================================================

  if (dataLoading && !categories.length) {
    return (
      <div className="mega-menu-wrapper" ref={wrapperRef}>
        <Link
          href={getLocalizedUrl("/listings")}
          className="mega-trigger-link"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            textDecoration: "none",
            fontSize: isSmallMobile ? "0.8rem" : "0.9rem",
            fontWeight: "500",
            padding: isSmallMobile ? "6px 8px" : "8px 16px",
            borderRadius: "8px",
            color: "rgba(255,255,255,0.8)",
            cursor: "pointer",
            position: "relative",
          }}
        >
          {t("header.listings")}
          <span
            className="arrow"
            style={{
              fontSize: isSmallMobile ? "0.5rem" : "0.6rem",
              opacity: 0.5,
            }}
          >
            ▼
          </span>
        </Link>
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return null;
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================
  const currentCategory = hoveredCategory || selectedCategory || categories[0];
  const posts = currentCategory?.posts || [];

  // ✅ Get active state using the same logic as Header
  const isActive = isListingsActive();

  // ✅ Style the listings link the same way as Header's home, about, contact
  const listingsColor = isActive ? "#ffffff" : "rgba(255,255,255,0.8)";
  const listingsBgColor = isActive ? "rgba(255,255,255,0.15)" : "transparent";
  const listingsFontWeight = isActive ? "600" : "500";

  // Responsive styles
  const getSidebarWidth = () => {
    if (isSmallMobile) return "200px";
    if (isMobile) return "220px";
    return "260px";
  };

  const getGridColumns = () => {
    if (isSmallMobile) return "1fr";
    if (isMobile) return "repeat(auto-fill, minmax(140px, 1fr))";
    return "repeat(auto-fill, minmax(200px, 1fr))";
  };

  const getGridGap = () => {
    if (isSmallMobile) return "8px";
    if (isMobile) return "10px";
    return "14px";
  };

  const getPostImageHeight = () => {
    if (isSmallMobile) return "50%";
    if (isMobile) return "55%";
    return "65%";
  };

  const getSidebarPadding = () => {
    if (isSmallMobile) return "12px 8px";
    if (isMobile) return "14px 10px";
    return "16px 12px";
  };

  const getContentPadding = () => {
    if (isSmallMobile) return "12px";
    if (isMobile) return "14px 16px";
    return "16px 24px";
  };

  const getPostCardPadding = () => {
    if (isSmallMobile) return "6px 8px";
    if (isMobile) return "8px 10px";
    return "10px 12px";
  };

  const sidebarWidth = getSidebarWidth();
  const gridColumns = getGridColumns();
  const gridGap = getGridGap();

  // 🔥 Use appTheme for consistent colors
  const getBackgroundColor = () => {
    if (shouldUseCategoryStyling) {
      return activeColor;
    }
    // Use same dark background as header/footer
    return isDarkMode ? appTheme.bodyBg : "#ffffff";
  };

  const getBorderColor = () => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.1)";
    }
    return appTheme.borderLine;
  };

  const getSidebarBg = () => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.08)";
    }
    return isDarkMode ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)";
  };

  const getTextColor = () => {
    if (shouldUseCategoryStyling) {
      return "#ffffff";
    }
    return appTheme.textMain;
  };

  const getSubTextColor = () => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.7)";
    }
    return appTheme.textSub;
  };

  const getCardBg = () => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.08)";
    }
    return appTheme.cardBg;
  };

  const getCardBorder = () => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.1)";
    }
    return isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  };

  const getImageFallbackBg = () => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.1)";
    }
    return isDarkMode ? "#2a2a3e" : "#f0f0f0";
  };

  const getActiveBg = (catColor?: string) => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.15)";
    }
    if (catColor) {
      return `${hexToRgba(catColor, 0.15)}`;
    }
    if (isDarkMode) {
      return `${hexToRgba(siteColor, 0.25)}`;
    }
    return `${hexToRgba(siteColor, 0.1)}`;
  };

  const getActiveBorder = (catColor?: string) => {
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.3)";
    }
    if (catColor) {
      return `${hexToRgba(catColor, 0.3)}`;
    }
    if (isDarkMode) {
      return `${hexToRgba(siteColor, 0.4)}`;
    }
    return `${hexToRgba(siteColor, 0.2)}`;
  };

  const getCategoryItemColor = (isActive: boolean, catColor?: string) => {
    if (isActive) {
      if (shouldUseCategoryStyling) {
        return "#ffffff";
      }
      if (catColor) {
        return catColor;
      }
      if (isDarkMode) {
        return "#ffffff";
      }
      return siteColor;
    }
    if (shouldUseCategoryStyling) {
      return "rgba(255,255,255,0.7)";
    }
    return isDarkMode ? "#d0d0d0" : "#333";
  };

  const getActiveIndicatorColor = () => {
    if (shouldUseCategoryStyling) {
      return "#ffffff";
    }
    return isDarkMode ? siteColorLight : siteColor;
  };

  const getViewAllButtonStyle = () => {
    if (shouldUseCategoryStyling) {
      return {
        border: "1px solid rgba(255,255,255,0.2)",
        background: "rgba(255,255,255,0.05)",
        color: "#ffffff",
        hoverBg: "rgba(255,255,255,0.1)",
      };
    }
    return {
      border: `1px solid ${isDarkMode ? `${hexToRgba(siteColor, 0.3)}` : `${hexToRgba(siteColor, 0.2)}`}`,
      background: "transparent",
      color: isDarkMode ? siteColorLight : siteColor,
      hoverBg: isDarkMode
        ? `${hexToRgba(siteColor, 0.15)}`
        : `${hexToRgba(siteColor, 0.05)}`,
    };
  };

  const viewAllStyle = getViewAllButtonStyle();

  // 🔥 Header key for re-render
  const headerKey = useMemo(() => {
    return `${currentSite?.id}-${siteSlug}-${forceUpdate}`;
  }, [currentSite, siteSlug, forceUpdate]);

  return (
    <div
      key={headerKey}
      className="mega-menu-wrapper"
      ref={wrapperRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ position: "static", display: "inline-block" }}
    >
      <Link
        href={getLocalizedUrl("/listings")}
        className="mega-trigger-link"
        onClick={handleLinkClick}
        style={{
          display: "flex",
          alignItems: "center",
          gap: isSmallMobile ? "2px" : "4px",
          textDecoration: "none",
          fontSize: isSmallMobile ? "0.8rem" : "0.9rem",
          fontWeight: listingsFontWeight,
          padding: isSmallMobile ? "6px 8px" : "8px 16px",
          transition: "all 0.2s ease",
          borderRadius: "8px",
          background: listingsBgColor,
          color: listingsColor,
          cursor: "pointer",
          position: "relative",
        }}
      >
        {t("header.listings")}
        <span
          className="arrow"
          style={{
            fontSize: isSmallMobile ? "0.5rem" : "0.6rem",
            opacity: isActive ? "0.8" : "0.5",
            transition: "transform 0.2s ease",
          }}
        >
          ▼
        </span>
      </Link>

      <div
        ref={dropdownRef}
        className={`mega-menu-dropdown ${isOpen ? "open" : ""} ${isDarkMode ? "dark" : ""}`}
        style={{
          position: "fixed",
          top: isSmallMobile ? "48px" : "60px",
          left: "50%",
          transform: `translateX(-50%) ${isOpen ? "translateY(0)" : "translateY(-5px)"}`,
          width: "min(1400px, 98vw)",
          maxWidth: "1400px",
          maxHeight: isSmallMobile ? "90vh" : "85vh",
          overflowY: "auto",
          background: getBackgroundColor(),
          boxShadow: shouldUseCategoryStyling
            ? `0 25px 80px rgba(0,0,0,0.4)`
            : isDarkMode
              ? "0 25px 80px rgba(0,0,0,0.5)"
              : "0 25px 80px rgba(0,0,0,0.15)",
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? "visible" : "hidden",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          zIndex: 999,
          display: "flex",
          flexDirection: "column",
          pointerEvents: isOpen ? "all" : "none",
          borderRadius: 12,
          marginTop: 0,
          border: `1px solid ${getBorderColor()}`,
        }}
        onMouseEnter={() => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          setIsOpen(true);
        }}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="mega-menu-inner"
          style={{
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            height: "100%",
            minHeight: isSmallMobile ? "auto" : "500px",
            maxHeight: isSmallMobile ? "90vh" : "75vh",
            overflow: "hidden",
            maxWidth: "1400px",
            margin: "0 auto",
            width: "100%",
          }}
        >
          {/* LEFT SIDEBAR - Categories with Images */}
          <div
            className="mega-sidebar"
            style={{
              width: isSmallMobile ? "100%" : sidebarWidth,
              minWidth: isSmallMobile ? "100%" : "220px",
              padding: getSidebarPadding(),
              overflowY: isSmallMobile ? "visible" : "auto",
              borderRight: isSmallMobile
                ? "none"
                : `1px solid ${getBorderColor()}`,
              borderBottom: isSmallMobile
                ? `1px solid ${getBorderColor()}`
                : "none",
              flexShrink: 0,
              background: getSidebarBg(),
              maxHeight: isSmallMobile ? "200px" : "none",
            }}
          >
            <p
              className="mega-sidebar-title"
              style={{
                fontSize: isSmallMobile ? "0.6rem" : "0.7rem",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "1.2px",
                padding: isSmallMobile
                  ? "4px 8px 8px 8px"
                  : "8px 12px 14px 12px",
                margin: 0,
                opacity: shouldUseCategoryStyling ? 0.7 : 0.5,
                color: shouldUseCategoryStyling
                  ? "rgba(255,255,255,0.7)"
                  : isDarkMode
                    ? "#999"
                    : "#666",
              }}
            >
              {t("browse.categories")}
            </p>
            <div
              style={{
                display: isSmallMobile ? "flex" : "block",
                flexWrap: isSmallMobile ? "wrap" : "nowrap",
                gap: isSmallMobile ? "4px" : "0",
              }}
            >
              {categories.map((cat: CategoryGroup) => {
                const isActive =
                  hoveredCategory?.category.id === cat.category.id ||
                  selectedCategory?.category.id === cat.category.id;
                const postCount = cat.posts?.length || 0;
                const imageUrl = getCategoryImage(cat.category);
                const catColor = cat.category.color;

                const activeBg = getActiveBg(catColor);
                const activeBorder = getActiveBorder(catColor);
                const itemColor = getCategoryItemColor(isActive, catColor);

                return (
                  <button
                    key={`${cat.category.id}-${siteSlug}-${forceUpdate}`}
                    className={`mega-category-item ${isDarkMode ? "dark" : ""} ${isActive ? "active" : ""}`}
                    onMouseEnter={() => handleCategoryHover(cat)}
                    onClick={() => handleCategoryClick(cat)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: isSmallMobile ? "6px" : "10px",
                      padding: isSmallMobile ? "6px 8px" : "10px 12px",
                      borderRadius: isSmallMobile ? "6px" : "10px",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      fontSize: isSmallMobile ? "0.75rem" : "0.85rem",
                      fontWeight: isActive ? "600" : "500",
                      color: itemColor,
                      background: isActive ? activeBg : "transparent",
                      border: isActive
                        ? `1px solid ${activeBorder}`
                        : shouldUseCategoryStyling
                          ? "1px solid rgba(255,255,255,0.05)"
                          : "none",
                      width: isSmallMobile ? "auto" : "100%",
                      flex: isSmallMobile ? "1 0 auto" : "none",
                      textAlign: "left",
                      position: "relative",
                      minWidth: isSmallMobile ? "80px" : "auto",
                    }}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={cat.category.name}
                        className="mega-category-image"
                        loading="lazy"
                        style={{
                          width: isSmallMobile ? "20px" : "28px",
                          height: isSmallMobile ? "20px" : "28px",
                          borderRadius: "6px",
                          objectFit: "contain",
                          flexShrink: 0,
                          background: shouldUseCategoryStyling
                            ? "rgba(255,255,255,0.1)"
                            : "rgba(255,255,255,0.5)",
                          border: isActive
                            ? `1px solid ${activeBorder}`
                            : shouldUseCategoryStyling
                              ? "1px solid rgba(255,255,255,0.1)"
                              : "none",
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const fallback =
                            e.currentTarget.parentElement?.querySelector(
                              ".mega-category-fallback",
                            );
                          if (fallback) {
                            (fallback as HTMLElement).style.display = "flex";
                          }
                        }}
                      />
                    ) : (
                      <span
                        className="mega-category-fallback"
                        style={{
                          width: isSmallMobile ? "20px" : "28px",
                          height: isSmallMobile ? "20px" : "28px",
                          borderRadius: "6px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: isSmallMobile ? "0.7rem" : "0.9rem",
                          flexShrink: 0,
                          background: isActive
                            ? activeBg
                            : shouldUseCategoryStyling
                              ? "rgba(255,255,255,0.05)"
                              : isDarkMode
                                ? "rgba(255,255,255,0.06)"
                                : "rgba(0,0,0,0.04)",
                          color: isActive
                            ? shouldUseCategoryStyling
                              ? "#ffffff"
                              : catColor || siteColor
                            : shouldUseCategoryStyling
                              ? "rgba(255,255,255,0.5)"
                              : isDarkMode
                                ? "#999"
                                : "#666",
                        }}
                      >
                        ➝
                      </span>
                    )}
                    <span
                      className="mega-category-name"
                      style={{
                        flex: 1,
                        whiteSpace: isSmallMobile ? "nowrap" : "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        fontSize: isSmallMobile ? "0.7rem" : "0.85rem",
                      }}
                    >
                      {cat.category.name}
                    </span>
                    <span
                      className="mega-category-count"
                      style={{
                        fontSize: isSmallMobile ? "0.5rem" : "0.65rem",
                        fontWeight: "600",
                        opacity: shouldUseCategoryStyling ? 0.7 : 0.5,
                        padding: isSmallMobile ? "1px 4px" : "2px 8px",
                        borderRadius: "12px",
                        background: isActive
                          ? activeBg
                          : shouldUseCategoryStyling
                            ? "rgba(255,255,255,0.05)"
                            : isDarkMode
                              ? "rgba(255,255,255,0.06)"
                              : "rgba(0,0,0,0.04)",
                        color: isActive
                          ? shouldUseCategoryStyling
                            ? "#ffffff"
                            : catColor || siteColor
                          : shouldUseCategoryStyling
                            ? "rgba(255,255,255,0.5)"
                            : isDarkMode
                              ? "#999"
                              : "#666",
                      }}
                    >
                      {postCount}
                    </span>
                    <span
                      className="mega-category-active-indicator"
                      style={{
                        position: "absolute",
                        left: 0,
                        top: "20%",
                        height: "60%",
                        width: isSmallMobile ? "2px" : "3px",
                        borderRadius: "0 4px 4px 0",
                        background: shouldUseCategoryStyling
                          ? "#ffffff"
                          : isDarkMode
                            ? siteColorLight
                            : siteColor,
                        opacity: isActive ? 1 : 0,
                        transition: "opacity 0.2s ease",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT CONTENT - Posts Grid */}
          <div
            className="mega-content"
            style={{
              flex: 1,
              padding: getContentPadding(),
              overflowY: "auto",
              minWidth: 0,
            }}
          >
            <div
              className="mega-content-header"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: isSmallMobile ? 8 : 12,
                marginBottom: isSmallMobile ? 8 : 14,
                borderBottom: `1px solid ${getBorderColor()}`,
                flexWrap: isSmallMobile ? "wrap" : "nowrap",
                gap: isSmallMobile ? "4px" : "0",
              }}
            >
              <div>
                <p
                  className="mega-content-title"
                  style={{
                    fontSize: isSmallMobile ? "0.75rem" : "0.85rem",
                    fontWeight: "600",
                    margin: 0,
                    color: getTextColor(),
                  }}
                >
                  {currentCategory?.category?.name || t("nav.listings")}
                </p>
              </div>
              <span
                className="mega-content-subtitle"
                style={{
                  fontSize: isSmallMobile ? "0.6rem" : "0.7rem",
                  opacity: shouldUseCategoryStyling ? 0.7 : 0.5,
                  color: getSubTextColor(),
                }}
              >
                {posts.length} {t("browse.posts")}
              </span>
            </div>

            {posts.length > 0 ? (
              <>
                <div
                  className="mega-posts-grid"
                  style={{
                    display: "grid",
                    gridTemplateColumns: gridColumns,
                    gap: gridGap,
                  }}
                >
                  {posts.slice(0, isSmallMobile ? 4 : 8).map((post: any) => {
                    const imageUrl = getPostImage(post);
                    const cleanDesc = stripHtml(post.body);
                    const tagName = post.tags?.[0]?.name || "";
                    const postUrl = getMegaPostUrl(post);

                    return (
                      <Link
                        key={post.id}
                        href={postUrl}
                        className={`mega-post-card ${isDarkMode ? "dark" : ""}`}
                        onClick={() => setIsOpen(false)}
                        style={{
                          textDecoration: "none",
                          borderRadius: isSmallMobile ? "6px" : "10px",
                          overflow: "hidden",
                          transition: "all 0.3s ease",
                          background: getCardBg(),
                          display: "flex",
                          flexDirection: "column",
                          border: `1px solid ${getCardBorder()}`,
                          height: "100%",
                        }}
                      >
                        {/* 🔥 Image Section - Conditional */}
                        {showImage && (
                          <div
                            className="mega-post-image-wrapper"
                            style={{
                              position: "relative",
                              width: "100%",
                              paddingTop: getPostImageHeight(),
                              background: getImageFallbackBg(),
                              overflow: "hidden",
                              flexShrink: 0,
                            }}
                          >
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={post.title}
                                className="mega-post-image"
                                loading="lazy"
                                style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  const fallback =
                                    e.currentTarget.parentElement?.querySelector(
                                      ".mega-post-fallback",
                                    );
                                  if (fallback) {
                                    (fallback as HTMLElement).style.display =
                                      "flex";
                                  }
                                }}
                              />
                            ) : (
                              <div
                                className="mega-post-fallback"
                                style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  width: "100%",
                                  height: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: isSmallMobile
                                    ? "1.5rem"
                                    : "2.5rem",
                                  background: getImageFallbackBg(),
                                  color: shouldUseCategoryStyling
                                    ? "rgba(255,255,255,0.3)"
                                    : isDarkMode
                                      ? "#555"
                                      : "#ccc",
                                }}
                              >
                                🚗
                              </div>
                            )}

                            {/* 🔥 Title Overlay on Image - Conditional */}
                            {showTitle && titleOnImage && (
                              <div
                                className="mega-post-title-overlay"
                                style={{
                                  position: "absolute",
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  padding: isSmallMobile
                                    ? "8px 10px"
                                    : "12px 16px",
                                  background:
                                    "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)",
                                  color: "#ffffff",
                                  zIndex: 2,
                                }}
                              >
                                <p
                                  style={{
                                    fontWeight: "600",
                                    fontSize: isSmallMobile
                                      ? "0.7rem"
                                      : "0.85rem",
                                    margin: 0,
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                    lineHeight: "1.3",
                                    textShadow: "0 1px 4px rgba(0,0,0,0.3)",
                                  }}
                                >
                                  {post.title}
                                </p>
                              </div>
                            )}

                            {/* 🔥 Tag Badge - Conditional */}
                            {showTags && tagName && (
                              <span
                                className={`mega-post-tag ${isDarkMode ? "dark" : ""}`}
                                style={{
                                  position: "absolute",
                                  top: "8px",
                                  right: "8px",
                                  fontSize: isSmallMobile
                                    ? "0.4rem"
                                    : "0.5rem",
                                  fontWeight: "600",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.5px",
                                  padding: isSmallMobile
                                    ? "2px 8px"
                                    : "3px 12px",
                                  borderRadius: "4px",
                                  background: shouldUseCategoryStyling
                                    ? "rgba(255,255,255,0.2)"
                                    : isDarkMode
                                      ? "rgba(0,0,0,0.7)"
                                      : "rgba(255,255,255,0.9)",
                                  color: shouldUseCategoryStyling
                                    ? "#ffffff"
                                    : isDarkMode
                                      ? "#ffffff"
                                      : "#1a1a2e",
                                  backdropFilter: "blur(4px)",
                                  zIndex: 3,
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                                }}
                              >
                                {tagName}
                              </span>
                            )}
                          </div>
                        )}

                        {/* 🔥 Content Section */}
                        <div
                          className="mega-post-info"
                          style={{
                            padding: getPostCardPadding(),
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: "4px",
                          }}
                        >
                          {/* 🔥 Title - Conditional (only show if not on image) */}
                          {showTitle && !titleOnImage && (
                            <p
                              className={`mega-post-title ${isDarkMode ? "dark" : ""}`}
                              style={{
                                fontWeight: "600",
                                fontSize: isSmallMobile ? "0.7rem" : "0.85rem",
                                margin: 0,
                                color: getTextColor(),
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                lineHeight: "1.3",
                              }}
                            >
                              {post.title}
                            </p>
                          )}

                          {/* 🔥 Tag - Conditional (show below title if not on image) */}
                          {showTags && !showImage && tagName && (
                            <span
                              className={`mega-post-tag ${isDarkMode ? "dark" : ""}`}
                              style={{
                                display: "inline-block",
                                fontSize: isSmallMobile ? "0.45rem" : "0.55rem",
                                fontWeight: "600",
                                textTransform: "uppercase",
                                letterSpacing: "0.5px",
                                padding: isSmallMobile ? "2px 8px" : "3px 12px",
                                borderRadius: "4px",
                                background: shouldUseCategoryStyling
                                  ? "rgba(255,255,255,0.15)"
                                  : isDarkMode
                                    ? `${hexToRgba(siteColor, 0.25)}`
                                    : `${hexToRgba(siteColor, 0.08)}`,
                                color: shouldUseCategoryStyling
                                  ? "#ffffff"
                                  : isDarkMode
                                    ? siteColorLight
                                    : siteColor,
                                alignSelf: "flex-start",
                              }}
                            >
                              {tagName}
                            </span>
                          )}

                          {/* 🔥 Description - Conditional */}
                          {showDescription && (
                            <p
                              className={`mega-post-desc ${isDarkMode ? "dark" : ""}`}
                              style={{
                                fontSize: isSmallMobile ? "0.55rem" : "0.7rem",
                                color: getSubTextColor(),
                                margin: 0,
                                display: "-webkit-box",
                                WebkitLineClamp: isSmallMobile ? 1 : 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                lineHeight: "1.4",
                                flex: 1,
                              }}
                            >
                              {cleanDesc.substring(0, isSmallMobile ? 40 : 60)}
                              ...
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
                {posts.length > (isSmallMobile ? 4 : 8) && (
                  <div
                    className="mega-view-all-wrapper"
                    style={{
                      textAlign: "center",
                      marginTop: isSmallMobile ? 8 : 16,
                    }}
                  >
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        if (currentCategory?.category) {
                          setSelectedCategory({
                            id: currentCategory.category.id,
                            slug: currentCategory.category.slug,
                            name: currentCategory.category.name,
                            image: currentCategory.category.image,
                            color: currentCategory.category.color,
                          });
                        }
                        const url = getLocalizedUrl("/listings");
                        router.push(url);
                      }}
                      className={`mega-view-all ${isDarkMode ? "dark" : ""}`}
                      style={{
                        display: "inline-block",
                        marginTop: isSmallMobile ? 8 : 16,
                        padding: isSmallMobile ? "4px 12px" : "8px 20px",
                        borderRadius: "8px",
                        border: viewAllStyle.border,
                        background: viewAllStyle.background,
                        color: viewAllStyle.color,
                        fontWeight: "600",
                        fontSize: isSmallMobile ? "0.65rem" : "0.8rem",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        textDecoration: "none",
                        textAlign: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = viewAllStyle.hoverBg;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          viewAllStyle.background;
                      }}
                    >
                      {t("listing.viewAll")} {posts.length} {t("browse.posts")}{" "}
                      →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div
                className={`mega-empty-state ${isDarkMode ? "dark" : ""}`}
                style={{
                  padding: isSmallMobile ? "20px 10px" : "40px 20px",
                  textAlign: "center",
                  color: getSubTextColor(),
                  fontSize: isSmallMobile ? "0.7rem" : "0.85rem",
                  gridColumn: "1 / -1",
                }}
              >
                {t("listing.noResults")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}