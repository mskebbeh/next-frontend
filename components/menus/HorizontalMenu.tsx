// components/menus/HorizontalMenu.tsx
"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useCategory } from "@/context/CategoryContext";
import { useTag } from "@/context/TagContext";
import { useWebsite } from "@/context/WebsiteContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { hexToRgba, hasValidColor } from "@/lib/colorUtils";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================
// TYPES
// ============================================================
interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  color?: string;
  parent_id?: number | null;
  children?: Category[];
  site_slug?: string;
}

interface Tag {
  id?: number;
  name: string;
  slug: string;
  count: number;
}

interface Post {
  id: number;
  title: string;
  slug: string;
  featured_image?: string;
  excerpt?: string;
  body?: string;
  tags?: Array<{ name: string; slug: string }>;
  categorySlug?: string;
  full_link?: string;
  category_slug?: string;
  tag_slug?: string;
  site_slug?: string;
}

interface HorizontalMenuProps {
  categories?: Category[];
  tags?: Record<number, Tag[]>;
  posts?: Record<string, Post[]>;
  isDarkMode?: boolean;
  siteColor?: string;
  selectedCategoryId?: string | number | null;
  maxVisibleItems?: number;
  eventsLink?: string; // The URL to navigate to when Events tag is clicked
  newsLink?: string; // The URL to navigate to when News tag is clicked
  hasEvents?: boolean; // Whether events exist
  hasNews?: boolean; // Whether news exist
}

// ============================================================
// SUBCOMPONENTS
// ============================================================
const CategoryButton = ({
  category,
  isActive,
  color,
  hasChildren,
  hasTags,
  onClick,
  onHover,
  isDark,
}: any) => (
  <motion.button
    data-category-id={category.id}
    onClick={onClick}
    onHoverStart={() => onHover(category)}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    style={{
      padding: "8px 16px",
      background: isActive ? `rgba(255,255,255,0.15)` : "transparent",
      border: "none",
      color: isActive
        ? "#ffffff"
        : isDark
          ? "rgba(255,255,255,0.85)"
          : "rgba(255,255,255,0.9)",
      fontSize: "0.85rem",
      fontWeight: isActive ? "600" : "500",
      cursor: "pointer",
      position: "relative",
      whiteSpace: "nowrap",
      borderRadius: "8px",
      transition: "all 0.2s ease",
    }}
  >
    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
      {category.name}
      {(hasChildren || hasTags) && (
        <motion.span
          animate={{ rotate: isActive ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          style={{
            fontSize: "0.5rem",
            opacity: 0.6,
            display: "inline-block",
          }}
        >
          ▼
        </motion.span>
      )}
    </span>
  </motion.button>
);

const DropdownHeader = ({ category, color, tagCount, isDark }: any) => (
  <div
    style={{
      padding: "14px 18px 10px 18px",
      borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      background: isDark ? "#1a1a2e" : "#ffffff",
      zIndex: 2,
      borderTopLeftRadius: "12px",
      borderTopRightRadius: "12px",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      {color && (
        <div
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: color,
          }}
        />
      )}
      <span
        style={{
          fontWeight: "600",
          fontSize: "0.9rem",
          color: isDark ? "#e8e8e8" : "#1a1a2e",
        }}
      >
        {category.name}
      </span>
    </div>
  </div>
);

const TagItem = ({
  tag,
  isActive,
  color,
  postCount,
  onClick,
  onHover,
  onLeave,
  isDark,
  isEvents = false,
  isNews = false,
  eventsLink = "",
  newsLink = "",
  t,
}: any) => (
  <motion.button
    data-tag-slug={tag.slug}
    onClick={onClick}
    onHoverStart={() => {
      // Don't hover if it's the Events or News tag
      if (!isEvents && !isNews) {
        onHover(tag);
      }
    }}
    onHoverEnd={onLeave}
    whileHover={{ x: (isEvents || isNews) ? 0 : 4 }}
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "6px 12px",
      width: "100%",
      border: "none",
      background: isActive
        ? isDark
          ? "rgba(255,255,255,0.08)"
          : "rgba(0,0,0,0.04)"
        : "transparent",
      color: isActive
        ? isDark
          ? "#ffffff"
          : color || "#000000"
        : isDark
          ? "rgba(255,255,255,0.7)"
          : "rgba(0,0,0,0.7)",
      fontSize: "0.8rem",
      cursor: "pointer",
      borderRadius: "6px",
      transition: "all 0.15s ease",
      textAlign: "left",
      position: "relative",
    }}
  >
    <span
      style={{
        fontSize: "0.6rem",
        opacity: isActive ? 1 : 0.3,
      }}
    >
      {isActive ? "▸" : "◦"}
    </span>
    <span style={{ flex: 1 }}>
      {tag.name}
    </span>
    
   {/* {!isEvents && !isNews && (
      <span
        style={{
          fontSize: "0.6rem",
          padding: "1px 8px",
          borderRadius: "10px",
          background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
          color: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)",
        }}
      >
        {tag.count}
      </span>
    )}
      */}

    {!isEvents && !isNews && postCount > 0 && (
      <span
        style={{
          fontSize: "0.55rem",
          opacity: 0.4,
          color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
        }}
      >
        {postCount} {t("browse.post")}
      </span>
    )}
    {isEvents && (
      <span
        style={{
          fontSize: "0.55rem",
          padding: "2px 10px",
          borderRadius: "12px",
          background: "linear-gradient(135deg, #f59e0b, #f97316)",
          color: "#fff",
          fontWeight: "600",
          marginLeft: "4px",
        }}
      >
        EVENTS
      </span>
    )}
    {isNews && (
      <span
        style={{
          fontSize: "0.55rem",
          padding: "2px 10px",
          borderRadius: "12px",
          background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
          color: "#fff",
          fontWeight: "600",
          marginLeft: "4px",
        }}
      >
        NEWS
      </span>
    )}
  </motion.button>
);

const PostItem = ({ post, color, onClick, isDark, index }: any) => (
  <motion.div
    initial={{ opacity: 0, x: 10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.02 }}
    style={{
      padding: "4px 12px",
    }}
  >
    <Link
      href={post.url}
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "6px 10px",
        borderRadius: "6px",
        textDecoration: "none",
        color: isDark ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.75)",
        fontSize: "0.8rem",
        transition: "all 0.15s ease",
        background: "transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = isDark
          ? "rgba(255,255,255,0.06)"
          : "rgba(0,0,0,0.03)";
        e.currentTarget.style.color = isDark ? "#ffffff" : "#000000";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.color = isDark
          ? "rgba(255,255,255,0.75)"
          : "rgba(0,0,0,0.75)";
      }}
    >
      <span style={{ fontSize: "0.55rem", opacity: 0.3 }}>▸</span>
      <span
        style={{
          flex: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {post.title}
      </span>
      {post.featured_image && (
        <span style={{ fontSize: "0.45rem", opacity: 0.2 }}>🖼</span>
      )}
    </Link>
  </motion.div>
);

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function HorizontalCategoryMenu({
  categories = [],
  tags = {},
  posts = {},
  isDarkMode: propIsDarkMode = false,
  siteColor: propSiteColor = "#0070f3",
  selectedCategoryId = null,
  maxVisibleItems = 4,
  eventsLink = "",
  newsLink = "",
  hasEvents = false,
  hasNews = false,
}: HorizontalMenuProps) {
  const { locale, t } = useLanguage();
  const { setSelectedCategory } = useCategory();
  const { setSelectedTag } = useTag();
  const { currentSite, getSiteSlug } = useWebsite();
  const router = useRouter();
  const pathname = usePathname();

  const appTheme = useAppTheme();
  const isDarkMode = propIsDarkMode ?? appTheme.isDarkMode;
  const siteColorFinal = propSiteColor ?? appTheme.siteColor;


    // ✅ Get background color from appTheme (matching header/footer)
  const menuBgColor = useMemo(() => {
    if (isDarkMode) {
      return appTheme.bodyBg || "#1a1a2e";
    }
    return "#ffffff";
  }, [isDarkMode, appTheme]);

  // ✅ Get dropdown background color from appTheme
  const dropdownBgColor = useMemo(() => {
    if (isDarkMode) {
      return appTheme.bodyBg || "#1a1a2e";
    }
    return "#ffffff";
  }, [isDarkMode, appTheme]);


  const siteSlug = useMemo(() => {
    if (!currentSite) return "default";
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  const [hoveredCategory, setHoveredCategory] = useState<Category | null>(null);
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);
  const [selectedTagData, setSelectedTagData] = useState<Tag | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0 });
  const [isFlipped, setIsFlipped] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ============================================================
  // HELPERS
  // ============================================================
  const getCategoryColor = useCallback(
    (category: Category | null): string => {
      if (!category) return siteColorFinal;
      if (category.color && hasValidColor(category.color)) {
        return category.color;
      }
      return siteColorFinal;
    },
    [siteColorFinal],
  );

  const hasCategoryColor = useCallback(
    (category: Category | null): boolean => {
      if (!category) return false;
      return hasValidColor(category.color) && category.color !== siteColorFinal;
    },
    [siteColorFinal],
  );

  const getCategoryTags = useCallback(
    (categoryId: number): Tag[] => {
      return tags[categoryId] || [];
    },
    [tags],
  );

  const getTagPosts = useCallback(
    (tagSlug: string): Post[] => {
      return posts[tagSlug] || [];
    },
    [posts],
  );

  const tagHasPosts = useCallback(
    (tagSlug: string) => {
      return (posts[tagSlug] || []).length > 0;
    },
    [posts],
  );

  // ============================================================
  // DETECT ACTIVE CATEGORY FROM URL
  // ============================================================
  const getActiveCategoryIdFromUrl = useCallback(() => {
    if (!pathname) return null;

    const pathWithoutLocaleAndSite =
      pathname.replace(/^\/[a-z]{2}\/[^\/]+/, "") || "/";

    const isListingsPath =
      pathWithoutLocaleAndSite === "/listings" ||
      pathWithoutLocaleAndSite.startsWith("/listings/");
    const isHomePage =
      pathWithoutLocaleAndSite === "/" || pathWithoutLocaleAndSite === "";

    const staticPaths = [
      "/about",
      "/contact",
      "/login",
      "/register",
      "/profile",
      "/dashboard",
      "/news",
      "/events",
    ];
    const isStaticPage = staticPaths.some(
      (p) =>
        pathWithoutLocaleAndSite === p ||
        pathWithoutLocaleAndSite.startsWith(p + "/"),
    );

    if (isHomePage || isStaticPage) return null;

    if (isListingsPath) {
      const params = new URLSearchParams(window.location.search);
      const categoryParam = params.get("category");
      if (categoryParam) {
        const foundCategory = categories.find(
          (c) => c.slug === categoryParam || String(c.id) === categoryParam,
        );
        if (foundCategory) return foundCategory.id;
      }

      if (selectedCategoryId) {
        return Number(selectedCategoryId);
      }
      return null;
    }

    const segments = pathWithoutLocaleAndSite.split("/").filter(Boolean);
    if (segments.length >= 3) {
      const categorySlug = segments[0];
      if (categorySlug && categorySlug !== "listings") {
        const foundCategory = categories.find((c) => c.slug === categorySlug);
        if (foundCategory) return foundCategory.id;
      }
    }

    return null;
  }, [pathname, categories, selectedCategoryId]);

  // ============================================================
  // CATEGORY TREE
  // ============================================================
  const categoryTree = useMemo(() => {
    const map = new Map<number, Category>();
    const roots: Category[] = [];

    categories.forEach((cat) => {
      map.set(cat.id, { ...cat, children: [] });
    });

    categories.forEach((cat) => {
      const node = map.get(cat.id);
      if (!node) return;

      if (cat.parent_id && map.has(cat.parent_id)) {
        const parent = map.get(cat.parent_id);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return roots;
  }, [categories]);

  // ============================================================
  // URL BUILDERS
  // ============================================================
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

  const getPostUrl = useCallback(
    (post: Post, tagSlug: string) => {
      if (post.full_link) {
        return post.full_link.startsWith("/")
          ? post.full_link
          : "/" + post.full_link;
      }

      const postSiteSlug = post.site_slug || siteSlug;

      if (post.category_slug && post.tag_slug && post.slug) {
        return `/${locale}/${postSiteSlug}/${post.category_slug}/${post.tag_slug}/${post.slug}/`;
      }

      let categorySlug =
        post.categorySlug || hoveredCategory?.slug || "uncategorized";

      if (!categorySlug || categorySlug === "uncategorized") {
        for (const [categoryId, categoryTags] of Object.entries(tags)) {
          const foundTag = categoryTags.find((t) => t.slug === tagSlug);
          if (foundTag) {
            const category = categories.find(
              (c) => c.id === Number(categoryId),
            );
            if (category?.slug) {
              categorySlug = category.slug;
              break;
            }
          }
        }
      }

      return `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug || "uncategorized"}/${post.slug || `post-${post.id}`}/`;
    },
    [locale, siteSlug, tags, categories, hoveredCategory],
  );

  // ============================================================
  // POSITION CALCULATION
  // ============================================================
  const calculateDropdownPosition = useCallback(
    (category: Category, width: number) => {
      if (!wrapperRef.current) return { left: 0, top: 0, flipped: false };

      const wrapperRect = wrapperRef.current.getBoundingClientRect();
      const button = wrapperRef.current.querySelector(
        `[data-category-id="${category.id}"]`,
      );
      if (!button) return { left: 0, top: 0, flipped: false };

      const buttonRect = button.getBoundingClientRect();
      const viewportWidth = window.innerWidth;

      let left = buttonRect.left - wrapperRect.left - 10;
      let flipped = false;

      const maxRight = viewportWidth - 20;

      if (buttonRect.left + width > maxRight) {
        flipped = true;
        left = buttonRect.right - wrapperRect.left - width + 10;

        if (left + width > maxRight - wrapperRect.left) {
          left = maxRight - wrapperRect.left - width;
        }

        if (left < 10) {
          left = 10;
        }
      } else {
        if (left < 10) {
          left = 10;
        }
      }

      const top = buttonRect.bottom - wrapperRect.top + 4;

      return { left, top, flipped };
    },
    [],
  );

  // ============================================================
  // EVENT HANDLERS
  // ============================================================
  const handleCategoryHover = useCallback(
    (category: Category) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const categoryTags = getCategoryTags(category.id);
      const hasChildren = category.children && category.children.length > 0;

      if (categoryTags.length > 0 || hasChildren) {
        const width = 320;
        const position = calculateDropdownPosition(category, width);

        setHoveredCategory(category);
        setHoveredTag(null);
        setSelectedTagData(null);
        setIsExpanded(false);
        setIsFlipped(position.flipped);
        setDropdownPosition({ left: position.left, top: position.top });
        setIsDropdownOpen(true);
      }
    },
    [getCategoryTags, calculateDropdownPosition],
  );

  const handleCategoryLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    timeoutRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
      setHoveredCategory(null);
      setHoveredTag(null);
      setSelectedTagData(null);
      setIsExpanded(false);
      setIsFlipped(false);
    }, 300);
  }, []);

  const handleTagHover = useCallback(
    (tag: Tag) => {
      // Don't show posts for Events or News tags
      if (tag.slug === "upcoming-events" || 
          tag.name.toLowerCase() === "upcoming-events" ||
          tag.slug === "current-news" || 
          tag.name.toLowerCase() === "current-news") {
        return;
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setHoveredTag(tag.slug);
      setSelectedTagData(tag);

      const hasPosts = tagHasPosts(tag.slug);
      const newWidth = hasPosts ? 660 : 320;

      if (hoveredCategory) {
        const position = calculateDropdownPosition(hoveredCategory, newWidth);
        setIsFlipped(position.flipped);
        setDropdownPosition({ left: position.left, top: position.top });
      }

      setIsExpanded(hasPosts);
    },
    [tagHasPosts, hoveredCategory, calculateDropdownPosition],
  );

  const handleTagLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      if (
        !dropdownRef.current
          ?.querySelector("[data-right-column]")
          ?.matches(":hover")
      ) {
        setHoveredTag(null);
        setSelectedTagData(null);
        setIsExpanded(false);

        if (hoveredCategory) {
          const position = calculateDropdownPosition(hoveredCategory, 320);
          setIsFlipped(position.flipped);
          setDropdownPosition({ left: position.left, top: position.top });
        }
      }
    }, 300);
  }, [hoveredCategory, calculateDropdownPosition]);

  const handleCategoryClick = useCallback(
    (category: Category) => {
      setIsDropdownOpen(false);
      setSelectedCategory({
        id: category.id,
        slug: category.slug,
        name: category.name,
        image: category.image,
        color: category.color,
      });
      router.push(getLocalizedUrl("/listings"));
    },
    [router, getLocalizedUrl, setSelectedCategory],
  );

  const handleTagClick = useCallback(
    (tag: Tag) => {
      setIsDropdownOpen(false);

      // ✅ Check if this is the Events tag
      if (tag.slug === "upcoming-events" || tag.name.toLowerCase() === "upcoming-events") {
        if (eventsLink) {
          router.push(eventsLink);
        } else {
          router.push(`/${locale}/${siteSlug}/events`);
        }
        return;
      }

      // ✅ Check if this is the News tag
      if (tag.slug === "current-news" || tag.name.toLowerCase() === "current-news") {
        if (newsLink) {
          router.push(newsLink);
        } else {
          router.push(`/${locale}/${siteSlug}/news`);
        }
        return;
      }

      setSelectedTag({
        id: tag.id || 0,
        slug: tag.slug,
        name: tag.name,
      });
      router.push(getLocalizedUrl("/listings"));
    },
    [router, getLocalizedUrl, setSelectedTag, eventsLink, newsLink, locale, siteSlug],
  );

  const handlePostClick = useCallback(() => {
    setIsDropdownOpen(false);
  }, []);

  const handleMoreClick = useCallback(() => {
    router.push(getLocalizedUrl("/listings"));
  }, [router, getLocalizedUrl]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (isDropdownOpen && hoveredCategory) {
        const width = isExpanded ? 660 : 320;
        const position = calculateDropdownPosition(hoveredCategory, width);
        setIsFlipped(position.flipped);
        setDropdownPosition({ left: position.left, top: position.top });
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isDropdownOpen, hoveredCategory, isExpanded, calculateDropdownPosition]);

  // ============================================================
  // RENDER DROPDOWN
  // ============================================================
  const renderDropdown = useCallback(() => {
    if (!hoveredCategory || !isDropdownOpen) return null;

    const categoryTags = getCategoryTags(hoveredCategory.id);
    const hasChildren =
      hoveredCategory.children && hoveredCategory.children.length > 0;
    const hasTags = categoryTags.length > 0;
    const isTagHovered = hoveredTag !== null && selectedTagData !== null;
    const tagPosts = isTagHovered ? getTagPosts(selectedTagData!.slug) : [];
    const showRightColumn = isExpanded && isTagHovered;

    const color = getCategoryColor(hoveredCategory);
    const shouldUseColor = hasCategoryColor(hoveredCategory);
    const accentColor = shouldUseColor ? color : siteColorFinal;

    const currentWidth = showRightColumn ? 660 : 320;

    // Check if any tag is "Events" or "News"
    const hasEventsTag = categoryTags.some(
      (tag) => tag.slug === "upcoming-events" || tag.name.toLowerCase() === "upcoming-events"
    );
    const hasNewsTag = categoryTags.some(
      (tag) => tag.slug === "current-news" || tag.name.toLowerCase() === "current-news"
    );

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="dropdown"
          ref={dropdownRef}
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            width: currentWidth,
          }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{
            duration: 0.25,
            ease: [0.4, 0, 0.2, 1],
            layout: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
          }}
          onMouseEnter={() => {
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }
          }}
          onMouseLeave={handleCategoryLeave}
          style={{
            position: "absolute",
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            maxWidth: "90vw",
            background: isDarkMode ? "#1a1a2e" : "#ffffff",
            borderRadius: "12px",
            boxShadow: isDarkMode
              ? "0 20px 60px rgba(0,0,0,0.5)"
              : "0 20px 60px rgba(0,0,0,0.12)",
            zIndex: 1000,
            padding: "0",
            maxHeight: "460px",
            overflow: "hidden",
            border: `1px solid ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
            willChange: "width, transform, opacity",
          }}
        >
          <DropdownHeader
            category={hoveredCategory}
            color={shouldUseColor ? accentColor : null}
            tagCount={categoryTags.length}
            isDark={isDarkMode}
          />

          <div
            style={{
              display: "flex",
              maxHeight: "400px",
              overflow: "hidden",
            }}
          >
            {/* Left Column */}
            <div
              style={{
                flex: showRightColumn ? "0 0 280px" : "1",
                minWidth: showRightColumn ? 280 : 280,
                maxWidth: showRightColumn ? 280 : "none",
                borderRight:
                  showRightColumn && !isFlipped
                    ? `1px solid ${isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`
                    : "none",
                borderLeft:
                  showRightColumn && isFlipped
                    ? `1px solid ${isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`
                    : "none",
                overflowY: "auto",
                padding: "6px 10px",
                maxHeight: "400px",
                order: isFlipped ? 2 : 1,
                background: dropdownBgColor,

              }}
            >
              {/* Subcategories */}
              {hasChildren && (
                <div style={{ marginBottom: "6px" }}>
                  <div
                    style={{
                      padding: "4px 8px 4px",
                      fontSize: "0.55rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      opacity: 0.4,
                      fontWeight: "600",
                      color: isDarkMode
                        ? "rgba(255,255,255,0.5)"
                        : "rgba(0,0,0,0.5)",
                    }}
                  >
                    Subcategories
                  </div>
                  {hoveredCategory.children!.map((child) => {
                    const childTags = getCategoryTags(child.id);

                    return (
                      <motion.button
                        key={child.id}
                        onClick={() => handleCategoryClick(child)}
                        whileHover={{ x: 4 }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                          padding: "6px 10px",
                          background: "transparent",
                          border: "none",
                          color: isDarkMode
                            ? "rgba(255,255,255,0.75)"
                            : "rgba(0,0,0,0.75)",
                          fontSize: "0.8rem",
                          cursor: "pointer",
                          borderRadius: "6px",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span>{child.name}</span>
                        {childTags.length > 0 && (
                          <span
                            style={{
                              fontSize: "0.55rem",
                              opacity: 0.4,
                              padding: "1px 8px",
                              borderRadius: "8px",
                              background: isDarkMode
                                ? "rgba(255,255,255,0.06)"
                                : "rgba(0,0,0,0.04)",
                            }}
                          >
                            {childTags.length}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                  <div
                    style={{
                      height: "1px",
                      margin: "6px 8px",
                      background: isDarkMode
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(0,0,0,0.06)",
                    }}
                  />
                </div>
              )}

              {/* Tags */}
              {hasTags && (
                <div>
                  {categoryTags.slice(0, 15).map((tag) => {
                    const tagPostCount = getTagPosts(tag.slug).length;
                    const isActive = hoveredTag === tag.slug;
                    const isEventsTag = tag.slug === "upcoming-events" || tag.name.toLowerCase() === "upcoming-events";
                    const isNewsTag = tag.slug === "current-news" || tag.name.toLowerCase() === "current-news";

                    return (
                      <TagItem
                        key={tag.slug}
                        tag={tag}
                        isActive={isActive}
                        color={accentColor}
                        postCount={tagPostCount}
                        onClick={() => handleTagClick(tag)}
                        onHover={handleTagHover}
                        onLeave={handleTagLeave}
                        isDark={isDarkMode}
                        isEvents={isEventsTag}
                        isNews={isNewsTag}
                        eventsLink={eventsLink}
                        newsLink={newsLink}
                        t={t}
                      />
                    );
                  })}
                </div>
              )}

              {/* View All */}
              <div
                style={{
                  padding: "6px 8px 4px",
                  borderTop: `1px solid ${isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                  marginTop: "6px",
                }}
              >
                <motion.button
                  onClick={() => handleCategoryClick(hoveredCategory)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    width: "100%",
                    padding: "6px",
                    borderRadius: "6px",
                    border: "none",
                    background: `linear-gradient(135deg, ${accentColor}20, ${accentColor}08)`,
                    color: accentColor,
                    fontWeight: "500",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  View All {hoveredCategory.name} →
                </motion.button>
              </div>
            </div>

            {/* Right Column - Posts */}
            <motion.div
              key="posts-column"
              data-right-column="true"
              animate={{
                opacity: showRightColumn ? 1 : 0,
                x: showRightColumn ? 0 : isFlipped ? -10 : 10,
                flex: showRightColumn ? "1 1 180px" : "0 0 0px",
                minWidth: showRightColumn ? 180 : 0,
                width: showRightColumn ? "auto" : 0,
                padding: showRightColumn ? "6px 10px" : "0px",
                overflow: showRightColumn ? "auto" : "hidden",
              }}
              transition={{
                duration: 0.25,
                ease: [0.4, 0, 0.2, 1],
              }}
              style={{
                flex: showRightColumn ? "1 1 180px" : "0 0 0px",
                minWidth: showRightColumn ? 180 : 0,
                width: showRightColumn ? "auto" : 0,
                maxHeight: "400px",
                overflowY: "auto",
                padding: "6px 10px",
                borderBottomRightRadius: isFlipped ? "0px" : "12px",
                borderBottomLeftRadius: isFlipped ? "12px" : "0px",
                willChange: "transform, opacity, flex",
                backfaceVisibility: "hidden",
                background: dropdownBgColor,
                order: isFlipped ? 1 : 2,
              }}
              onMouseEnter={() => {
                if (timeoutRef.current) {
                  clearTimeout(timeoutRef.current);
                  timeoutRef.current = null;
                }
              }}
              onMouseLeave={() => {
                setTimeout(() => {
                  if (!hoveredTag) {
                    setIsExpanded(false);
                  }
                }, 100);
              }}
            >
              {showRightColumn && (
                <>
                  <div
                    style={{
                      padding: "4px 8px 6px",
                      fontSize: "0.55rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      opacity: 0.4,
                      fontWeight: "600",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      color: isDarkMode
                        ? "rgba(255,255,255,0.5)"
                        : "rgba(0,0,0,0.5)",
                    }}
                  >
                    <span>
                      {t("header.postIn")} {selectedTagData?.name || ""}
                    </span>
                    <span style={{ fontSize: "0.55rem" }}>
                      {tagPosts.length}
                    </span>
                  </div>
                  {tagPosts.length > 0 ? (
                    tagPosts
                      .slice(0, 12)
                      .map((post, index) => (
                        <PostItem
                          key={post.id}
                          post={{
                            ...post,
                            url: getPostUrl(post, selectedTagData?.slug || ""),
                          }}
                          color={accentColor}
                          onClick={handlePostClick}
                          isDark={isDarkMode}
                          index={index}
                        />
                      ))
                  ) : (
                    <div
                      style={{
                        padding: "20px 8px",
                        textAlign: "center",
                        fontSize: "0.75rem",
                        opacity: 0.4,
                        color: isDarkMode
                          ? "rgba(255,255,255,0.5)"
                          : "rgba(0,0,0,0.5)",
                      }}
                    >
                      No posts available
                    </div>
                  )}
                  {tagPosts.length > 12 && (
                    <motion.button
                      onClick={() => handleTagClick(selectedTagData!)}
                      whileHover={{ scale: 1.02 }}
                      style={{
                        width: "100%",
                        padding: "6px",
                        marginTop: "4px",
                        borderRadius: "6px",
                        border: "none",
                        background: isDarkMode
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(0,0,0,0.02)",
                        color: isDarkMode
                          ? "rgba(255,255,255,0.5)"
                          : "rgba(0,0,0,0.5)",
                        fontSize: "0.7rem",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                    >
                      View all {tagPosts.length} posts →
                    </motion.button>
                  )}
                </>
              )}
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }, [
    hoveredCategory,
    isDropdownOpen,
    isDarkMode,
    siteColorFinal,
    hoveredTag,
    selectedTagData,
    isExpanded,
    dropdownPosition,
    isFlipped,
    getCategoryTags,
    getTagPosts,
    getPostUrl,
    getCategoryColor,
    hasCategoryColor,
    handleCategoryClick,
    handleTagClick,
    handleTagHover,
    handleTagLeave,
    handleCategoryLeave,
    t,
    eventsLink,
    newsLink,
  ]);

  // ============================================================
  // Split categories into visible and hidden
  // ============================================================
  const { visibleCategories, hiddenCategories } = useMemo(() => {
    const maxItems = Math.max(1, maxVisibleItems);

    if (categoryTree.length <= maxItems) {
      return { visibleCategories: categoryTree, hiddenCategories: [] };
    }

    return {
      visibleCategories: categoryTree.slice(0, maxItems),
      hiddenCategories: categoryTree.slice(maxItems),
    };
  }, [categoryTree, maxVisibleItems]);

  // ============================================================
  // MAIN RENDER
  // ============================================================
  if (!categories || categories.length === 0) {
    return null;
  }

  const activeCategoryIdFromUrl = getActiveCategoryIdFromUrl();
  const activeCategoryId =
    activeCategoryIdFromUrl !== null && activeCategoryIdFromUrl !== undefined
      ? activeCategoryIdFromUrl
      : selectedCategoryId !== null &&
          selectedCategoryId !== undefined &&
          selectedCategoryId !== ""
        ? Number(selectedCategoryId)
        : null;

  return (
    <div
      ref={wrapperRef}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: "2px",
        height: "100%",
        padding: "0 4px",
      }}
      onMouseLeave={handleCategoryLeave}
    >
      {/* Visible Categories */}
      {visibleCategories.map((category) => {
        const isActive =
          activeCategoryId !== null && category.id === activeCategoryId;
        const hasTags = getCategoryTags(category.id).length > 0;
        const hasChildren = category.children && category.children.length > 0;
        const color = getCategoryColor(category);

        return (
          <CategoryButton
            key={category.id}
            category={category}
            isActive={isActive}
            color={color}
            hasChildren={hasChildren}
            hasTags={hasTags}
            onClick={() => handleCategoryClick(category)}
            onHover={handleCategoryHover}
            isDark={isDarkMode}
          />
        );
      })}

      {/* "More" Button - Only show if there are hidden categories */}
      {hiddenCategories.length > 0 && (
        <motion.button
          onClick={handleMoreClick}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            padding: "8px 16px",
            background: "transparent",
            border: "none",
            color: isDarkMode
              ? "rgba(255,255,255,0.85)"
              : "rgba(255,255,255,0.9)",
            fontSize: "0.85rem",
            fontWeight: "500",
            cursor: "pointer",
            position: "relative",
            whiteSpace: "nowrap",
            borderRadius: "8px",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <span>More</span>
          <span
            style={{
              fontSize: "0.6rem",
              opacity: 0.6,
            }}
          >
            {hiddenCategories.length}+
          </span>
        </motion.button>
      )}

      {renderDropdown()}
    </div>
  );
}