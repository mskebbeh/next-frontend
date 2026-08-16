// components/home/slider/HeroSectionEclipse.tsx
"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  lazy,
  Suspense,
  useCallback,
  memo,
  useRef,
} from "react";
import { useRouter, usePathname, useParams } from "next/navigation";
import { getImageUrl, stripHtml } from "@/utils/helpers";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  type Variants,
} from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useWebsite } from "@/context/WebsiteContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { hexToRgba, lightenColor, darkenColor } from "@/lib/colorUtils";
import type { CategoryGroup, Post } from "@/types";
import { PopularSearchTagsConfig } from "@/components/popular/PopularSearchTags";

const PopularSearchTags = lazy(
  () => import("@/components/popular/PopularSearchTags"),
);

// ============ Configuration Types ============
export interface HeroSectionEclipseConfig {
  // Display Controls
  showTitle?: boolean;
  showDescription?: boolean;
  showCTAs?: boolean;
  showSearchBar?: boolean;
  showCategoryFilter?: boolean;
  showPopularTags?: boolean;
  showSearchResultsCount?: boolean;
  showSlideDots?: boolean;
  showSlideCounter?: boolean;
  showNavigationArrows?: boolean;
  showFloatingElements?: boolean;
  showGradientOverlay?: boolean;
  showGlowEffect?: boolean;
  showParallaxEffect?: boolean;
  showGlassMorphism?: boolean;

  // Behavior Controls
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  parallaxIntensity?: "subtle" | "medium" | "strong";
  glassIntensity?: "light" | "medium" | "heavy";

  // Style Controls
  layoutStyle?: "split" | "centered" | "asymmetric";
  cardStyle?: "glass" | "solid" | "gradient" | "neon";
  titleSize?: "small" | "medium" | "large" | "xlarge";
  descriptionSize?: "small" | "medium" | "large";
  popularTagsColor?: "green" | "blue" | "white" | "auto";
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;

  // Layout Controls
  maxWidth?: string;
  padding?: string;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  floatingElementsCount?: number;
}

export const DEFAULT_HERO_ECLIPSE_CONFIG: HeroSectionEclipseConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showSlideDots: true,
  showSlideCounter: true,
  showNavigationArrows: true,
  showFloatingElements: true,
  showGradientOverlay: true,
  showGlowEffect: true,
  showParallaxEffect: true,
  showGlassMorphism: true,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  parallaxIntensity: "medium",
  glassIntensity: "medium",
  layoutStyle: "split",
  cardStyle: "glass",
  titleSize: "xlarge",
  descriptionSize: "medium",
  popularTagsColor: "auto",
  maxWidth: "1400px",
  padding: "60px 32px",
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  floatingElementsCount: 3,
};

// ============ Props ============
interface HeroSectionEclipseProps {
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
  config?: Partial<HeroSectionEclipseConfig>;
}

// ============================================================
// 🌟 GLASS CARD COMPONENT - Enhanced
// ============================================================
const GlassCard = memo(
  ({
    children,
    intensity = "medium",
    className = "",
    style = {},
    glowColor,
  }: {
    children: React.ReactNode;
    intensity?: "light" | "medium" | "heavy";
    className?: string;
    style?: React.CSSProperties;
    glowColor?: string;
  }) => {
    const [isHovered, setIsHovered] = useState(false);

    const getBlur = () => {
      switch (intensity) {
        case "light":
          return "blur(10px)";
        case "heavy":
          return "blur(40px)";
        default:
          return "blur(20px)";
      }
    };

    const getBg = () => {
      switch (intensity) {
        case "light":
          return "rgba(255,255,255,0.02)";
        case "heavy":
          return "rgba(255,255,255,0.1)";
        default:
          return "rgba(255,255,255,0.05)";
      }
    };

    return (
      <motion.div
        className={className}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        animate={{
          boxShadow:
            isHovered && glowColor
              ? `0 8px 48px ${hexToRgba(glowColor, 0.15)}, inset 0 1px 0 ${hexToRgba("#ffffff", 0.1)}`
              : "0 8px 32px rgba(0,0,0,0.2)",
        }}
        transition={{ duration: 0.3 }}
        style={{
          background: getBg(),
          backdropFilter: getBlur(),
          WebkitBackdropFilter: getBlur(),
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "20px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          ...style,
        }}
      >
        {children}
      </motion.div>
    );
  },
);

GlassCard.displayName = "GlassCard";

// ============================================================
// ✨ FLOATING ELEMENT - Enhanced
// ============================================================
const FloatingElement = memo(
  ({
    children,
    delay = 0,
    duration = 20,
    distance = 20,
    rotation = 2,
    style = {},
  }: {
    children: React.ReactNode;
    delay?: number;
    duration?: number;
    distance?: number;
    rotation?: number;
    style?: React.CSSProperties;
  }) => {
    return (
      <motion.div
        animate={{
          y: [0, -distance, 0, distance, 0],
          x: [0, distance * 0.4, 0, -distance * 0.4, 0],
          rotate: [0, rotation, 0, -rotation, 0],
          scale: [1, 1.02, 1, 0.98, 1],
        }}
        transition={{
          duration: duration,
          delay: delay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={style}
      >
        {children}
      </motion.div>
    );
  },
);

FloatingElement.displayName = "FloatingElement";

// ============================================================
// 🎯 GRADIENT BUTTON - Enhanced
// ============================================================
const GradientButton = memo(
  ({
    onClick,
    children,
    variant = "primary",
    icon,
    fullWidth = false,
    siteColor = "#0f3860",
    size = "medium",
  }: {
    onClick: () => void;
    children: React.ReactNode;
    variant?: "primary" | "secondary" | "outline" | "ghost";
    icon?: React.ReactNode;
    fullWidth?: boolean;
    siteColor?: string;
    size?: "small" | "medium" | "large";
  }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const getGradient = () => {
      if (variant === "primary") {
        return `linear-gradient(135deg, ${siteColor}, ${lightenColor(siteColor, 30)})`;
      }
      if (variant === "secondary") {
        return `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))`;
      }
      if (variant === "ghost") {
        return "transparent";
      }
      return "transparent";
    };

    const getBorder = () => {
      if (variant === "outline") {
        return `2px solid ${hexToRgba(siteColor, 0.3)}`;
      }
      if (variant === "ghost") {
        return "1px solid rgba(255,255,255,0.06)";
      }
      return "none";
    };

    const getSize = () => {
      if (isMobile) return "14px 24px";
      switch (size) {
        case "small":
          return "10px 20px";
        case "large":
          return "18px 44px";
        default:
          return "14px 32px";
      }
    };

    const getFontSize = () => {
      if (isMobile) return "clamp(0.8rem, 2vw, 0.9rem)";
      switch (size) {
        case "small":
          return "0.8rem";
        case "large":
          return "1.1rem";
        default:
          return "0.95rem";
      }
    };

    const getBoxShadow = () => {
      if (variant === "primary") {
        return `0 4px 24px ${hexToRgba(siteColor, 0.3)}`;
      }
      if (isHovered && variant === "outline") {
        return `0 8px 32px ${hexToRgba(siteColor, 0.1)}`;
      }
      return "0 4px 24px rgba(0,0,0,0.1)";
    };

    return (
      <motion.button
        onClick={onClick}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        whileHover={{
          scale: isMobile ? 1 : 1.03,
          boxShadow:
            variant === "primary"
              ? `0 12px 48px ${hexToRgba(siteColor, 0.4)}`
              : getBoxShadow(),
        }}
        whileTap={{ scale: 0.95 }}
        style={{
          padding: getSize(),
          borderRadius: "60px",
          fontSize: getFontSize(),
          fontWeight: "600",
          border: getBorder(),
          cursor: "pointer",
          background: getGradient(),
          color:
            variant === "primary"
              ? "#ffffff"
              : variant === "ghost"
                ? "rgba(255,255,255,0.7)"
                : "rgba(255,255,255,0.9)",
          letterSpacing: "0.5px",
          transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          boxShadow: getBoxShadow(),
          minHeight: isMobile ? "44px" : "auto",
          width: fullWidth ? "100%" : "auto",
          fontFamily: "inherit",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {variant === "primary" && (
          <motion.div
            animate={{
              opacity: isHovered ? 0.4 : 0.1,
              scale: isHovered ? 1.2 : 0.8,
            }}
            transition={{ duration: 0.4 }}
            style={{
              position: "absolute",
              top: "-50%",
              left: "-50%",
              width: "200%",
              height: "200%",
              background: `radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)`,
              borderRadius: "50%",
              filter: "blur(20px)",
              zIndex: -1,
            }}
          />
        )}

        <span
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          {icon && <span style={{ display: "flex" }}>{icon}</span>}
          {children}
        </span>
      </motion.button>
    );
  },
);

GradientButton.displayName = "GradientButton";

// ============================================================
// 🎯 SLIDE INDICATOR - Enhanced
// ============================================================
const SlideIndicator = memo(
  ({
    total,
    current,
    onSelect,
    siteColor = "#0f3860",
    variant = "dots",
    size = "medium",
  }: {
    total: number;
    current: number;
    onSelect: (index: number) => void;
    siteColor?: string;
    variant?: "dots" | "lines" | "numbers" | "progress";
    size?: "small" | "medium" | "large";
  }) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const getSize = () => {
      if (isMobile) {
        switch (size) {
          case "small":
            return { dot: "4px", active: "16px" };
          case "large":
            return { dot: "8px", active: "28px" };
          default:
            return { dot: "6px", active: "20px" };
        }
      }
      switch (size) {
        case "small":
          return { dot: "4px", active: "16px" };
        case "large":
          return { dot: "8px", active: "28px" };
        default:
          return { dot: "6px", active: "20px" };
      }
    };

    if (total <= 1) return null;

    if (variant === "numbers") {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          style={{
            display: "flex",
            gap: "4px",
            alignItems: "center",
            padding: "6px 16px",
            borderRadius: "100px",
            background: "rgba(0,0,0,0.3)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <span
            style={{
              fontSize: isMobile ? "0.7rem" : "0.85rem",
              fontWeight: "300",
              color: "rgba(255,255,255,0.3)",
            }}
          >
            {String(current + 1).padStart(2, "0")}
          </span>
          <span
            style={{
              fontSize: isMobile ? "0.5rem" : "0.6rem",
              fontWeight: "300",
              color: "rgba(255,255,255,0.1)",
            }}
          >
            /
          </span>
          <span
            style={{
              fontSize: isMobile ? "0.5rem" : "0.6rem",
              fontWeight: "300",
              color: "rgba(255,255,255,0.15)",
            }}
          >
            {String(total).padStart(2, "0")}
          </span>
        </motion.div>
      );
    }

    if (variant === "progress") {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "4px 16px 4px 4px",
            borderRadius: "100px",
            background: "rgba(0,0,0,0.3)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <span
            style={{
              fontSize: isMobile ? "0.6rem" : "0.7rem",
              fontWeight: "500",
              color: "rgba(255,255,255,0.3)",
              padding: "0 8px",
            }}
          >
            {current + 1}/{total}
          </span>
          <div
            style={{
              width: isMobile ? "60px" : "100px",
              height: "3px",
              background: "rgba(255,255,255,0.05)",
              borderRadius: "2px",
              overflow: "hidden",
            }}
          >
            <motion.div
              animate={{ width: `${((current + 1) / total) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{
                height: "100%",
                background: siteColor,
                borderRadius: "2px",
              }}
            />
          </div>
        </motion.div>
      );
    }

    const sizes = getSize();
    const isLine = variant === "lines";

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        style={{
          display: "flex",
          flexDirection: isMobile ? "row" : "column",
          gap: isMobile ? "8px" : "10px",
          alignItems: "center",
          padding: isMobile ? "6px 12px" : "10px 6px",
          borderRadius: "100px",
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        {Array.from({ length: total }).map((_, index) => {
          const isActive = index === current;
          const dotSize = isActive ? sizes.active : sizes.dot;
          return (
            <motion.button
              key={index}
              onClick={() => onSelect(index)}
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.8 }}
              style={{
                width: isMobile
                  ? isActive
                    ? isLine
                      ? "24px"
                      : dotSize
                    : dotSize
                  : isActive
                    ? isLine
                      ? "24px"
                      : dotSize
                    : dotSize,
                height: isMobile
                  ? dotSize
                  : isActive
                    ? isLine
                      ? "24px"
                      : dotSize
                    : dotSize,
                borderRadius: isLine ? "2px" : "50%",
                border: "none",
                cursor: "pointer",
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                background: isActive ? siteColor : "rgba(255,255,255,0.08)",
                boxShadow: isActive
                  ? `0 0 24px ${hexToRgba(siteColor, 0.3)}`
                  : "none",
                transformOrigin: isMobile ? "left" : "top",
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          );
        })}
      </motion.div>
    );
  },
);

SlideIndicator.displayName = "SlideIndicator";

// ============================================================
// 🔍 SEARCH INPUT - Enhanced
// ============================================================
const SearchInput = memo(
  ({
    query,
    setQuery,
    isFocused,
    setIsFocused,
    isMobile,
    placeholder,
    onKeyPress,
    siteColor,
    size = "medium",
  }: {
    query: string;
    setQuery: (query: string) => void;
    isFocused: boolean;
    setIsFocused: (focused: boolean) => void;
    isMobile: boolean;
    placeholder: string;
    onKeyPress: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    siteColor: string;
    size?: "small" | "medium" | "large";
  }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleClearQuery = useCallback(() => {
      setQuery("");
      inputRef.current?.focus();
    }, [setQuery]);

    const getPadding = () => {
      if (isMobile) return "12px 0";
      switch (size) {
        case "small":
          return "10px 0";
        case "large":
          return "18px 0";
        default:
          return "14px 0";
      }
    };

    const getFontSize = () => {
      if (isMobile) return "0.95rem";
      switch (size) {
        case "small":
          return "0.85rem";
        case "large":
          return "1.15rem";
        default:
          return "1rem";
      }
    };

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          width: "100%",
          padding: "4px 4px 4px 20px",
          borderRadius: "60px",
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.3) : "rgba(255,255,255,0.05)"}`,
          transition: "all 0.3s ease",
          boxShadow: isFocused
            ? `0 0 40px ${hexToRgba(siteColor, 0.08)}`
            : "none",
        }}
      >
        <span
          style={{
            color: isFocused
              ? "rgba(255,255,255,0.5)"
              : "rgba(255,255,255,0.15)",
            display: "flex",
            flexShrink: 0,
            transition: "color 0.3s ease",
          }}
        >
          <svg
            width={isMobile ? "16" : "18"}
            height={isMobile ? "16" : "18"}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </span>
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyPress={onKeyPress}
          className="eclipse-search-input"
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            fontSize: getFontSize(),
            background: "transparent",
            padding: getPadding(),
            color: "#ffffff",
            fontWeight: "400",
            minWidth: "0",
            fontFamily: "inherit",
          }}
        />
        <AnimatePresence>
          {query && (
            <motion.button
              onClick={handleClearQuery}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.1, background: "rgba(255,255,255,0.08)" }}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "none",
                color: "rgba(255,255,255,0.3)",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "50%",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease",
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    );
  },
);

SearchInput.displayName = "SearchInput";

// ============================================================
// 📊 SLIDE COUNTER
// ============================================================
const SlideCounter = memo(
  ({
    current = 1,
    total = 1,
    siteColor = "#0f3860",
    isMobile = false,
  }: {
    current?: number;
    total?: number;
    siteColor?: string;
    isMobile?: boolean;
  }) => {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: isMobile ? "8px" : "12px",
          padding: isMobile ? "6px 12px" : "8px 16px",
          borderRadius: "100px",
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <span
          style={{
            fontSize: isMobile ? "0.5rem" : "0.65rem",
            fontWeight: "500",
            color: "rgba(255,255,255,0.25)",
            letterSpacing: "1px",
          }}
        >
          SLIDE
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.85rem" : "1rem",
            fontWeight: "700",
            color: "#ffffff",
            letterSpacing: "0.5px",
          }}
        >
          {String(current).padStart(2, "0")}
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.6rem" : "0.7rem",
            fontWeight: "300",
            color: "rgba(255,255,255,0.1)",
          }}
        >
          /
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.6rem" : "0.7rem",
            fontWeight: "300",
            color: "rgba(255,255,255,0.2)",
          }}
        >
          {String(total).padStart(2, "0")}
        </span>
        <div
          style={{
            width: isMobile ? "40px" : "60px",
            height: "2px",
            background: "rgba(255,255,255,0.05)",
            borderRadius: "2px",
            overflow: "hidden",
          }}
        >
          <motion.div
            animate={{
              width: `${(current / total) * 100}%`,
            }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              height: "100%",
              background: siteColor,
              borderRadius: "2px",
            }}
          />
        </div>
      </div>
    );
  },
);

SlideCounter.displayName = "SlideCounter";

// ============================================================
// 🚀 HERO SECTION ECLIPSE
// ============================================================
const HeroSectionEclipse = memo(
  ({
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
    locale = "en",
    config: propConfig = {},
  }: HeroSectionEclipseProps) => {
    // ============ Configuration ============
    const config = { ...DEFAULT_HERO_ECLIPSE_CONFIG, ...propConfig };

    const {
      showTitle,
      showDescription,
      showCTAs,
      showSearchBar,
      showCategoryFilter,
      showPopularTags,
      showSearchResultsCount,
      showSlideDots,
      showSlideCounter,
      showNavigationArrows,
      showFloatingElements,
      showGradientOverlay,
      showGlowEffect,
      showParallaxEffect,
      showGlassMorphism,
      autoPlay,
      autoPlayInterval,
      enableAnimations,
      parallaxIntensity,
      glassIntensity,
      layoutStyle,
      cardStyle,
      titleSize,
      descriptionSize,
      popularTagsColor,
      popularTagsConfig: propPopularTagsConfig,
      maxWidth,
      padding,
      maxTitleLength,
      maxDescriptionLength,
      floatingElementsCount,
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
    const [isLoaded, setIsLoaded] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    const router = useRouter();
    const pathname = usePathname();
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Get site color
    const siteColor = propTheme?.siteColor || appSiteColor || "#0f3860";
    const siteColorDark = darkenColor(siteColor, 30);
    const siteColorLight = lightenColor(siteColor, 40);

    // Get site slug
    const siteSlug = useMemo(() => {
      if (!currentSite) return "default";
      return getSiteSlug(currentSite);
    }, [currentSite, getSiteSlug]);

    const getLocalizedUrl = useCallback(
      (path: string) => {
        const cleanPath = path.startsWith("/") ? path : "/" + path;
        if (cleanPath === "/listings" || cleanPath.startsWith("/listings/")) {
          const remainingPath = cleanPath.replace("/listings", "");
          return `/${contextLocale}/${siteSlug}/listings${remainingPath}`;
        }
        return `/${contextLocale}/${siteSlug}${cleanPath}`;
      },
      [contextLocale, siteSlug],
    );

    const truncateTitle = (text: string, maxLength: number = 25): string => {
      if (!text) return "";
      return text.length <= maxLength
        ? text
        : text.substring(0, maxLength) + "...";
    };

    const sliderData = useMemo(() => {
      if (sliders?.length > 0) {
        return sliders
          .map((slider: any) => ({
            id: slider.id,
            post_id: slider.post_id,
            url: getImageUrl(slider.image || null, "slider"),
            alt: slider.title || "Slider image",
            title: slider.title
              ? truncateTitle(slider.title, isMobile ? 18 : maxTitleLength)
              : t("hero.fallbackTitle"),
            description: slider.description
              ? stripHtml(slider.description)
              : t("hero.fallbackDescription"),
            link: slider.link || null,
            category_slug: slider.category_slug || null,
            tag_slug: slider.tag_slug || null,
            post_slug: slider.post_slug || null,
            category_name: slider.category_name || null,
            tag_name: slider.tag_name || null,
            site_slug: slider.site_slug || siteSlug,
          }))
          .filter((slide) => slide.url);
      }
      return [];
    }, [sliders, t, isMobile, maxTitleLength, siteSlug]);

    const categoryOptions = useMemo(() => {
      const options: { value: string; label: string }[] = [
        { value: "All", label: t("hero.allCategories") || "All Categories" },
      ];
      categories.forEach((cat: CategoryGroup) => {
        if (cat.category) {
          options.push({
            value: cat.category.slug || cat.category.id.toString(),
            label: cat.category.name,
          });
        }
      });
      return options;
    }, [categories, t]);

    const currentBg = useMemo(
      () => sliderData[currentSlide] || sliderData[0],
      [sliderData, currentSlide],
    );

    // Handle mouse movement for parallax
    useEffect(() => {
      if (!showParallaxEffect) return;

      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setMousePosition({ x, y });
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [showParallaxEffect]);

    // Set loaded state
    useEffect(() => {
      setIsLoaded(true);
    }, []);

    // ============================================================
    // NAVIGATION
    // ============================================================
    const navigateToPost = useCallback(
      async (sliderItem: any) => {
        try {
          if (
            sliderItem.link &&
            sliderItem.link !== "#" &&
            sliderItem.link !== "/"
          ) {
            let finalLink = sliderItem.link;
            if (!finalLink.startsWith("/")) {
              finalLink = "/" + finalLink;
            }
            if (!finalLink.endsWith("/")) {
              finalLink = finalLink + "/";
            }
            await router.push(finalLink);
            return;
          }

          const { category_slug, tag_slug, post_slug } = sliderItem;
          const postSiteSlug = sliderItem.site_slug || siteSlug;

          if (category_slug && tag_slug && post_slug) {
            const locale = contextLocale || "en";
            const url = `/${locale}/${postSiteSlug}/${category_slug}/${tag_slug}/${post_slug}/`;
            await router.push(url);
            return;
          }

          if (sliderItem.post_id) {
            const matchingPost = popularPosts.find(
              (p) => p.id === sliderItem.post_id,
            );
            if (matchingPost) {
              if (matchingPost.full_link) {
                await router.push(matchingPost.full_link);
                return;
              }

              const categorySlug =
                matchingPost.categorySlug ||
                matchingPost._category?.slug ||
                matchingPost.categories?.[0]?.slug ||
                "";
              const postSlug = matchingPost.slug || "";
              const postSiteSlug = matchingPost.site_slug || siteSlug;

              let tagSlug = "general";
              if (matchingPost.tags && matchingPost.tags.length > 0) {
                const firstTag = matchingPost.tags[0];
                tagSlug =
                  firstTag.slug ||
                  firstTag.name?.toLowerCase().replace(/\s+/g, "-") ||
                  "general";
              }

              if (categorySlug && tagSlug && postSlug) {
                const locale = contextLocale || "en";
                const url = `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
                await router.push(url);
                return;
              }
            }
          }

          if (sliderItem.title) {
            const slideTitle = sliderItem.title.toLowerCase();
            const matchingPost = popularPosts.find((post) => {
              const postTitle = post.title?.toLowerCase() || "";
              return (
                postTitle.includes(slideTitle) || slideTitle.includes(postTitle)
              );
            });

            if (matchingPost) {
              if (matchingPost.full_link) {
                await router.push(matchingPost.full_link);
                return;
              }

              const categorySlug =
                matchingPost.categorySlug ||
                matchingPost._category?.slug ||
                matchingPost.categories?.[0]?.slug ||
                "";
              const postSlug = matchingPost.slug || "";
              const postSiteSlug = matchingPost.site_slug || siteSlug;

              let tagSlug = "general";
              if (matchingPost.tags && matchingPost.tags.length > 0) {
                const firstTag = matchingPost.tags[0];
                tagSlug =
                  firstTag.slug ||
                  firstTag.name?.toLowerCase().replace(/\s+/g, "-") ||
                  "general";
              }

              if (categorySlug && tagSlug && postSlug) {
                const locale = contextLocale || "en";
                const url = `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
                await router.push(url);
                return;
              }
            }
          }

          if (sliderItem.category_slug && sliderItem.post_slug) {
            const tagSlug = sliderItem.tag_slug || "general";
            const locale = contextLocale || "en";
            const postSiteSlug = sliderItem.site_slug || siteSlug;
            const url = `/${locale}/${postSiteSlug}/${sliderItem.category_slug}/${tagSlug}/${sliderItem.post_slug}/`;
            await router.push(url);
            return;
          }

          onReadMoreClick(sliderItem.title || "");
          await router.push(getLocalizedUrl("/listings"));
        } catch (error) {
          console.error("Error navigating to post:", error);
          await router.push(getLocalizedUrl("/listings"));
        }
      },
      [
        router,
        contextLocale,
        getLocalizedUrl,
        popularPosts,
        onReadMoreClick,
        siteSlug,
      ],
    );

    // ============================================================
    // HANDLERS
    // ============================================================

    const handleExplore = useCallback(() => {
      const currentSlideData = sliderData[currentSlide];
      if (!currentSlideData) {
        router.push(getLocalizedUrl("/listings"));
        return;
      }
      navigateToPost(currentSlideData);
    }, [currentSlide, sliderData, navigateToPost, router, getLocalizedUrl]);

    const goToSlide = useCallback(
      (index: number) => {
        setCurrentSlide(index);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
      },
      [autoPlay],
    );

    const goToPrevious = useCallback(() => {
      setCurrentSlide(
        (prev: number) => (prev - 1 + sliderData.length) % sliderData.length,
      );
      setIsAutoPlaying(false);
      setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
    }, [sliderData.length, autoPlay]);

    const goToNext = useCallback(() => {
      setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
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

    const handleCategoryChange = useCallback(
      (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSearchCategory(e.target.value);
      },
      [setSearchCategory],
    );

    const handleFocus = useCallback(() => setIsFocused(true), []);
    const handleBlur = useCallback(() => setIsFocused(false), []);
    const handleClearQuery = useCallback(() => setQuery(""), [setQuery]);

    const handleViewCollection = useCallback(() => {
      const url = getLocalizedUrl("/listings");
      if (
        pathname === "/listings" ||
        pathname === `/${contextLocale}/listings`
      ) {
        router.push(url);
        setTimeout(() => router.refresh(), 100);
      } else {
        router.push(url);
      }
    }, [router, pathname, contextLocale, getLocalizedUrl]);

    const handlePopularSearch = useCallback(
      (term: string) => {
        onPopularSearch(term);
      },
      [onPopularSearch],
    );

    const handleSearch = useCallback(() => {
      if (query.trim()) {
        const params = new URLSearchParams();
        params.append("search", query.trim());
        if (searchCategory !== "All") {
          params.append("category", searchCategory);
        }
        const url = getLocalizedUrl(`/listings?${params.toString()}`);

        if (
          pathname === "/listings" ||
          pathname === `/${contextLocale}/listings`
        ) {
          router.push(url);
          setTimeout(() => {
            router.refresh();
          }, 100);
        } else {
          router.push(url);
        }
      }
    }, [
      query,
      searchCategory,
      router,
      pathname,
      contextLocale,
      getLocalizedUrl,
    ]);

    const handleKeyPress = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleSearch();
        }
      },
      [handleSearch],
    );

    const searchResultText = useMemo(() => {
      if (!isLoading && !isError && query) {
        return t("hero.found_results", {
          count: searchResults.length,
          query: query,
          plural: searchResults.length !== 1 ? "s" : "",
        });
      }
      return "";
    }, [isLoading, isError, query, searchResults.length, t]);

    // Auto-play
    useEffect(() => {
      if (
        !isAutoPlaying ||
        sliderData.length === 0 ||
        (isHovering && !isMobile)
      ) {
        return;
      }

      const interval = setInterval(() => {
        setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
      }, autoPlayInterval);

      return () => clearInterval(interval);
    }, [
      isAutoPlaying,
      sliderData.length,
      isHovering,
      isMobile,
      autoPlayInterval,
    ]);

    // If no sliders and not loading, return null
    if (!slidersLoading && sliderData.length === 0) {
      return null;
    }

    // Loading state
    if (slidersLoading) {
      return (
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            minHeight: isMobile ? "400px" : "650px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0a0a14",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <motion.div
              animate={{
                rotate: 360,
                scale: [1, 1.1, 1],
              }}
              transition={{
                rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                scale: { duration: 1, repeat: Infinity, ease: "easeInOut" },
              }}
              style={{
                width: isMobile ? "40px" : "60px",
                height: isMobile ? "40px" : "60px",
                margin: "0 auto 16px",
                background: `conic-gradient(from 0deg, transparent, ${siteColor}, ${siteColorDark}, transparent)`,
                borderRadius: "50%",
                padding: "2px",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: "#0a0a14",
                  borderRadius: "50%",
                }}
              />
            </motion.div>
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                color: "rgba(255,255,255,0.5)",
                fontSize: isMobile ? "0.75rem" : "0.9rem",
                fontWeight: "300",
              }}
            >
              {t("common.loading") || "Loading..."}
            </motion.div>
          </div>
        </section>
      );
    }

    // ============ Animation Variants ============
    const containerVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.08,
          delayChildren: 0.2,
        },
      },
    };

    const itemVariants: Variants = {
      hidden: { opacity: 0, y: 30 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.6,
          ease: "easeOut" as const,
        },
      },
    };

    // ============ Parallax Settings ============
    const getParallaxIntensity = () => {
      switch (parallaxIntensity) {
        case "subtle":
          return 10;
        case "strong":
          return 40;
        default:
          return 20;
      }
    };

    const parallaxMultiplier = getParallaxIntensity();

    // Background image style with parallax
    const backgroundStyle = {
      backgroundImage: currentBg?.url ? `url(${currentBg.url})` : "none",
      backgroundSize: "cover",
      backgroundPosition: "center",
      transform: showParallaxEffect
        ? `scale(1.05) translate(${mousePosition.x * parallaxMultiplier}px, ${mousePosition.y * parallaxMultiplier}px)`
        : "scale(1.05)",
      transition: "transform 0.1s ease-out",
    };

    // ============ Layout Styles ============
    const getLayoutStyles = () => {
      switch (layoutStyle) {
        case "centered":
          return {
            gridTemplateColumns: "1fr",
            gap: "0",
            textAlign: "center" as const,
            alignItems: "center",
            justifyContent: "center",
            maxWidth: "900px",
            margin: "0 auto",
          };
        case "asymmetric":
          return {
            gridTemplateColumns: isMobile ? "1fr" : "1.3fr 0.7fr",
            gap: isMobile ? "32px" : "50px",
            alignItems: "center",
          };
        case "split":
        default:
          return {
            gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
            gap: isMobile ? "32px" : "60px",
            alignItems: "center",
          };
      }
    };

    const layoutGridStyles = getLayoutStyles();
    const isCentered = layoutStyle === "centered";

    // ============ Card Style ============
    const CardWrapper = showGlassMorphism ? GlassCard : React.Fragment;
    const cardWrapperProps = showGlassMorphism
      ? {
          intensity: glassIntensity,
          glowColor: siteColor,
          style: { padding: isMobile ? "24px" : "32px", width: "100%" },
        }
      : {};

    // ============================================================
    // RENDER
    // ============================================================
    return (
      <section
        ref={containerRef}
        className="hero-section-eclipse"
        style={{
          position: "relative",
          overflow: "hidden",
          minHeight: isMobile ? "100vh" : "90vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: 0,
          padding: 0,
          width: "100%",
          background: "#0a0a14",
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* ============================================================
          BACKGROUND WITH PARALLAX
      ============================================================ */}
        <div
          style={{
            position: "absolute",
            top: "-5%",
            left: "-5%",
            right: "-5%",
            bottom: "-5%",
            zIndex: 0,
            ...backgroundStyle,
          }}
        />

        {/* Gradient Overlay */}
        {showGradientOverlay && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
              background: isCentered
                ? `radial-gradient(ellipse at center, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.8) 100%)`
                : `radial-gradient(ellipse at 30% 50%, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.7) 100%)`,
            }}
          />
        )}

        {/* Glow Effect */}
        {showGlowEffect && (
          <motion.div
            animate={{
              x: [0, 100, 0, -100, 0],
              y: [0, -50, 0, 50, 0],
              scale: [1, 1.1, 1, 1.05, 1],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              top: "20%",
              right: "15%",
              width: "500px",
              height: "500px",
              zIndex: 1,
              pointerEvents: "none",
              background: `radial-gradient(circle, ${hexToRgba(siteColor, 0.12)} 0%, transparent 70%)`,
              filter: "blur(80px)",
              borderRadius: "50%",
            }}
          />
        )}

        {/* Floating Elements */}
        {showFloatingElements && !isMobile && (
          <>
            {Array.from({ length: floatingElementsCount || 3 }).map((_, i) => {
              const positions = [
                { top: "10%", left: "5%", size: 300, delay: 0, duration: 25 },
                { top: "60%", right: "3%", size: 200, delay: 3, duration: 30 },
                {
                  bottom: "10%",
                  left: "15%",
                  size: 250,
                  delay: 6,
                  duration: 35,
                },
              ];
              const pos = positions[i % positions.length];
              return (
                <FloatingElement
                  key={i}
                  delay={pos.delay}
                  duration={pos.duration}
                  distance={15 + i * 5}
                  rotation={1 + i}
                  style={{
                    position: "absolute",
                    top: pos.top,
                    left: pos.left,
                    right: pos.right,
                    bottom: pos.bottom,
                    zIndex: 1,
                    pointerEvents: "none",
                    width: pos.size,
                    height: pos.size,
                    borderRadius: "50%",
                    background: `radial-gradient(circle, ${hexToRgba(siteColorLight, 0.06)} 0%, transparent 70%)`,
                    filter: "blur(40px)",
                  }}
                >
                  {/* Add empty div as children since FloatingElement expects children */}
                  <div style={{ width: "100%", height: "100%" }} />
                </FloatingElement>
              );
            })}
          </>
        )}

        {/* ============================================================
          NAVIGATION ARROWS - Glass
      ============================================================ */}
        {showNavigationArrows && sliderData.length > 1 && !isMobile && (
          <>
            <motion.button
              onClick={goToPrevious}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: isHovering ? 0.7 : 0.15 }}
              whileHover={{ opacity: 1, scale: 1.1 }}
              transition={{ duration: 0.3 }}
              style={{
                position: "absolute",
                left: "24px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 3,
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.03)",
                backdropFilter: "blur(20px)",
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.3s ease",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
              }}
              aria-label="Previous slide"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </motion.button>

            <motion.button
              onClick={goToNext}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: isHovering ? 0.7 : 0.15 }}
              whileHover={{ opacity: 1, scale: 1.1 }}
              transition={{ duration: 0.3 }}
              style={{
                position: "absolute",
                right: "24px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 3,
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.03)",
                backdropFilter: "blur(20px)",
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.3s ease",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
              }}
              aria-label="Next slide"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </motion.button>
          </>
        )}

        {/* ============================================================
          SLIDE INDICATOR - Bottom
      ============================================================ */}
        {showSlideDots && sliderData.length > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: isMobile ? "24px" : "40px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 3,
            }}
          >
            <SlideIndicator
              total={sliderData.length}
              current={currentSlide}
              onSelect={goToSlide}
              siteColor={siteColor}
              variant="dots"
              size={isMobile ? "small" : "medium"}
            />
          </div>
        )}

        {/* ============================================================
          MAIN CONTENT
      ============================================================ */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isLoaded ? "visible" : "hidden"}
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: maxWidth,
            padding: isMobile ? "80px 20px 100px" : padding,
            width: "100%",
            display: "grid",
            ...layoutGridStyles,
          }}
        >
          {/* LEFT/MAIN COLUMN - CONTENT */}
          <motion.div
            variants={itemVariants}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isMobile ? "20px" : "24px",
              alignItems: isCentered ? "center" : "flex-start",
              textAlign: isCentered ? "center" : "left",
            }}
          >
            {/* Category badge */}
            {currentBg?.category_name && (
              <motion.div
                variants={itemVariants}
                style={{
                  display: "inline-block",
                  padding: "6px 20px",
                  borderRadius: "100px",
                  background: "rgba(255,255,255,0.04)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.4)",
                  fontSize: "0.65rem",
                  fontWeight: "500",
                  letterSpacing: "3px",
                  textTransform: "uppercase",
                  width: "fit-content",
                  fontFamily: "inherit",
                }}
              >
                {currentBg.category_name}
              </motion.div>
            )}

            {/* Title */}
            {showTitle && (
              <motion.h1
                variants={itemVariants}
                style={{
                  fontSize: isMobile
                    ? "clamp(2.8rem, 13vw, 3.6rem)"
                    : titleSize === "xlarge"
                      ? "clamp(4.5rem, 5vw, 6rem)"
                      : titleSize === "large"
                        ? "clamp(4rem, 4vw, 5rem)"
                        : titleSize === "medium"
                          ? "clamp(3.2rem, 3.5vw, 4rem)"
                          : "clamp(2.5rem, 3vw, 3.2rem)",
                  fontWeight: "800",
                  margin: 0,
                  letterSpacing: isMobile ? "-0.02em" : "-0.03em",
                  color: "#ffffff",
                  lineHeight: "1.05",
                  fontFamily: "inherit",
                  textShadow: "0 4px 40px rgba(0,0,0,0.3)",
                }}
              >
                {currentBg?.title || t("hero.fallbackTitle")}
              </motion.h1>
            )}

            {/* Description */}
            {showDescription && (
              <motion.p
                variants={itemVariants}
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: isMobile
                    ? "clamp(1rem, 2.5vw, 1.1rem)"
                    : descriptionSize === "large"
                      ? "clamp(1.2rem, 1.4vw, 1.5rem)"
                      : descriptionSize === "small"
                        ? "clamp(0.85rem, 0.8vw, 0.95rem)"
                        : "clamp(1rem, 1.1vw, 1.2rem)",
                  maxWidth: isCentered ? "600px" : isMobile ? "100%" : "550px",
                  margin: isCentered ? "0 auto" : 0,
                  lineHeight: isMobile ? "1.7" : "1.9",
                  fontWeight: "300",
                  letterSpacing: "0.3px",
                  fontFamily: "inherit",
                }}
              >
                {(() => {
                  const description = currentBg?.description;
                  const maxLength = isMobile
                    ? 80
                    : (maxDescriptionLength ?? 140);

                  if (!description || description.length === 0)
                    return t("hero.fallbackDescription");
                  if (description.length <= maxLength) return description;
                  return description.substring(0, maxLength) + "...";
                })()}
              </motion.p>
            )}

            {/* CTA Buttons */}
            {showCTAs && (
              <motion.div
                variants={itemVariants}
                style={{
                  display: "flex",
                  gap: isMobile ? "12px" : "16px",
                  flexWrap: "wrap",
                  marginTop: "4px",
                  width: "100%",
                  justifyContent: isCentered ? "center" : "flex-start",
                }}
              >
                <GradientButton
                  onClick={handleExplore}
                  icon={
                    !isMobile ? (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    ) : undefined
                  }
                  fullWidth={isMobile}
                  siteColor={siteColor}
                  size={isMobile ? "medium" : "large"}
                >
                  {t("hero.viewDetails") || "Explore Now"}
                </GradientButton>

                <GradientButton
                  onClick={handleViewCollection}
                  variant="outline"
                  fullWidth={isMobile}
                  siteColor={siteColor}
                  size={isMobile ? "medium" : "large"}
                >
                  {t("hero.viewCollection") || "View All"}
                </GradientButton>
              </motion.div>
            )}
          </motion.div>

          {/* RIGHT COLUMN - SEARCH CARD (only for split/asymmetric) */}
          {!isCentered && (
            <motion.div
              variants={itemVariants}
              style={{
                width: "100%",
              }}
            >
              <CardWrapper {...cardWrapperProps}>
                {/* Search Bar */}
                {showSearchBar && (
                  <>
                    <SearchInput
                      query={query}
                      setQuery={setQuery}
                      isFocused={isFocused}
                      setIsFocused={setIsFocused}
                      isMobile={isMobile}
                      placeholder={t("common.searchCriteria") || "Search..."}
                      onKeyPress={handleKeyPress}
                      siteColor={siteColor}
                      size={isMobile ? "medium" : "large"}
                    />

                    {/* Category Filter */}
                    {showCategoryFilter && (
                      <div
                        style={{
                          position: "relative",
                          width: "100%",
                          marginTop: "12px",
                        }}
                      >
                        <select
                          value={searchCategory}
                          onChange={handleCategoryChange}
                          className="eclipse-category-select"
                          style={{
                            padding: "12px 44px 12px 16px",
                            fontSize: "0.85rem",
                            cursor: "pointer",
                            appearance: "none",
                            background: "rgba(255,255,255,0.03)",
                            fontWeight: "400",
                            outline: "none",
                            color: "rgba(255,255,255,0.7)",
                            border: "1px solid rgba(255,255,255,0.05)",
                            borderRadius: "60px",
                            width: "100%",
                            minHeight: "48px",
                            transition: "all 0.2s ease",
                            fontFamily: "inherit",
                          }}
                        >
                          {categoryOptions.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                              style={{ background: "#1a1a2e", color: "#fff" }}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <span
                          style={{
                            position: "absolute",
                            right: "18px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            pointerEvents: "none",
                            fontSize: "0.5rem",
                            opacity: 0.2,
                            color: "#fff",
                          }}
                        >
                          ▾
                        </span>
                      </div>
                    )}

                    {/* Search Results Count */}
                    {showSearchResultsCount && searchResultText && (
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        style={{
                          marginTop: "12px",
                          fontSize: isMobile ? "0.7rem" : "0.8rem",
                          fontWeight: "300",
                          color: "rgba(255,255,255,0.15)",
                          letterSpacing: "0.3px",
                        }}
                      >
                        {searchResultText}
                      </motion.p>
                    )}
                  </>
                )}

                {/* Popular Search Tags */}
                {showPopularTags && (
                  <div style={{ marginTop: showSearchBar ? "16px" : "0" }}>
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
                  </div>
                )}
              </CardWrapper>
            </motion.div>
          )}
        </motion.div>

        {/* ============================================================
          CENTERED LAYOUT - Search Below Content
      ============================================================ */}
        {isCentered && (showSearchBar || showPopularTags) && (
          <motion.div
            variants={itemVariants}
            style={{
              position: "relative",
              zIndex: 2,
              maxWidth: "700px",
              width: "100%",
              margin: isMobile ? "24px auto 0" : "32px auto 0",
              padding: isMobile ? "0 20px" : "0 32px",
            }}
          >
            <CardWrapper {...cardWrapperProps}>
              {showSearchBar && (
                <>
                  <SearchInput
                    query={query}
                    setQuery={setQuery}
                    isFocused={isFocused}
                    setIsFocused={setIsFocused}
                    isMobile={isMobile}
                    placeholder={t("common.searchCriteria") || "Search..."}
                    onKeyPress={handleKeyPress}
                    siteColor={siteColor}
                    size={isMobile ? "medium" : "large"}
                  />

                  {showCategoryFilter && (
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        marginTop: "12px",
                      }}
                    >
                      <select
                        value={searchCategory}
                        onChange={handleCategoryChange}
                        className="eclipse-category-select"
                        style={{
                          padding: "12px 44px 12px 16px",
                          fontSize: "0.85rem",
                          cursor: "pointer",
                          appearance: "none",
                          background: "rgba(255,255,255,0.03)",
                          fontWeight: "400",
                          outline: "none",
                          color: "rgba(255,255,255,0.7)",
                          border: "1px solid rgba(255,255,255,0.05)",
                          borderRadius: "60px",
                          width: "100%",
                          minHeight: "48px",
                          transition: "all 0.2s ease",
                          fontFamily: "inherit",
                        }}
                      >
                        {categoryOptions.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                            style={{ background: "#1a1a2e", color: "#fff" }}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <span
                        style={{
                          position: "absolute",
                          right: "18px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          pointerEvents: "none",
                          fontSize: "0.5rem",
                          opacity: 0.2,
                          color: "#fff",
                        }}
                      >
                        ▾
                      </span>
                    </div>
                  )}

                  {showSearchResultsCount && searchResultText && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                      style={{
                        marginTop: "12px",
                        fontSize: isMobile ? "0.7rem" : "0.8rem",
                        fontWeight: "300",
                        color: "rgba(255,255,255,0.15)",
                        letterSpacing: "0.3px",
                        textAlign: "center",
                      }}
                    >
                      {searchResultText}
                    </motion.p>
                  )}
                </>
              )}

              {showPopularTags && (
                <div style={{ marginTop: showSearchBar ? "16px" : "0" }}>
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
                </div>
              )}
            </CardWrapper>
          </motion.div>
        )}

        <style>{`
        .eclipse-search-input::placeholder {
          color: rgba(255, 255, 255, 0.15);
          font-weight: 300;
        }
        .eclipse-search-input:focus::placeholder {
          color: rgba(255, 255, 255, 0.05);
        }
        .eclipse-category-select:hover {
          border-color: rgba(255,255,255,0.08);
        }
        .eclipse-category-select:focus {
          border-color: ${siteColor};
        }
        @media (max-width: 768px) {
          .eclipse-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
      </section>
    );
  },
);

HeroSectionEclipse.displayName = "HeroSectionEclipse";

export default HeroSectionEclipse;
