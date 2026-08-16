// components/home/slider/HeroSectionNova.tsx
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
  useScroll,
  useTransform,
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
export interface HeroSectionNovaConfig {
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
  showFloatingOrbs?: boolean;
  showTypewriter?: boolean;
  showGradientOverlay?: boolean;
  showGlowEffect?: boolean;
  showVignette?: boolean;

  // Behavior Controls
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  typewriterSpeed?: number;
  parallaxIntensity?: "subtle" | "medium" | "strong";

  // Style Controls
  layoutStyle?: "split" | "centered" | "cinematic";
  cardStyle?: "glass" | "solid" | "gradient" | "minimal";
  titleSize?: "small" | "medium" | "large" | "xlarge";
  descriptionSize?: "small" | "medium" | "large";
  popularTagsColor?: "green" | "blue" | "white" | "auto";
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;

  // Layout Controls
  maxWidth?: string;
  padding?: string;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  floatingOrbsCount?: number;
}

export const DEFAULT_HERO_NOVA_CONFIG: HeroSectionNovaConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showSlideDots: true,
  showSlideCounter: false,
  showNavigationArrows: true,
  showFloatingOrbs: true,
  showTypewriter: true,
  showGradientOverlay: true,
  showGlowEffect: true,
  showVignette: true,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  typewriterSpeed: 80,
  parallaxIntensity: "medium",
  layoutStyle: "split",
  cardStyle: "glass",
  titleSize: "xlarge",
  descriptionSize: "medium",
  popularTagsColor: "auto",
  maxWidth: "1400px",
  padding: "60px 32px",
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  floatingOrbsCount: 6,
};

// ============ Props ============
interface HeroSectionNovaProps {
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
  config?: Partial<HeroSectionNovaConfig>;
}

// ============================================================
// 🌟 FLOATING ORBS - Optimized
// ============================================================
const FloatingOrbs = memo(
  ({
    siteColor = "#0f3860",
    count = 6,
  }: {
    siteColor?: string;
    count?: number;
  }) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const orbs = useMemo(() => {
      const colors = [
        hexToRgba(siteColor, 0.12),
        hexToRgba(lightenColor(siteColor, 30), 0.1),
        hexToRgba(darkenColor(siteColor, 20), 0.08),
        hexToRgba(lightenColor(siteColor, 60), 0.06),
      ];

      const orbCount = isMobile ? Math.min(count, 4) : count;

      return Array.from({ length: orbCount }, (_, i) => ({
        id: i,
        size: 120 + Math.random() * 280,
        x: 5 + Math.random() * 90,
        y: 5 + Math.random() * 90,
        color: colors[i % colors.length],
        duration: 18 + Math.random() * 22,
        delay: Math.random() * 6,
        xOffset: 15 + Math.random() * 25,
        yOffset: 10 + Math.random() * 20,
      }));
    }, [count, siteColor, isMobile]);

    return (
      <div
        className="floating-orbs"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        {orbs.map((orb) => (
          <motion.div
            key={orb.id}
            animate={{
              x: [
                `${orb.x}%`,
                `${orb.x + orb.xOffset}%`,
                `${orb.x - orb.xOffset * 0.7}%`,
                `${orb.x}%`,
              ],
              y: [
                `${orb.y}%`,
                `${orb.y - orb.yOffset}%`,
                `${orb.y + orb.yOffset * 0.6}%`,
                `${orb.y}%`,
              ],
              scale: [1, 1.15, 0.85, 1],
              opacity: [0.4, 0.8, 0.4, 0.4],
            }}
            transition={{
              duration: orb.duration,
              delay: orb.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              width: orb.size,
              height: orb.size,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
              filter: "blur(60px)",
              willChange: "transform",
            }}
          />
        ))}
      </div>
    );
  },
);

FloatingOrbs.displayName = "FloatingOrbs";

// ============================================================
// ✍️ TYPEWRITER EFFECT - Enhanced
// ============================================================
const TypewriterText = memo(
  ({
    text,
    speed = 80,
    delay = 500,
    className = "",
    style = {},
    onComplete,
  }: {
    text: string;
    speed?: number;
    delay?: number;
    className?: string;
    style?: React.CSSProperties;
    onComplete?: () => void;
  }) => {
    const [displayText, setDisplayText] = useState("");
    const [isComplete, setIsComplete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
      let timeout: NodeJS.Timeout;
      let interval: NodeJS.Timeout;
      let index = 0;

      const startTyping = () => {
        timeout = setTimeout(() => {
          interval = setInterval(() => {
            if (index <= text.length) {
              setDisplayText(text.substring(0, index));
              index++;
            } else {
              clearInterval(interval);
              setIsComplete(true);
              onComplete?.();
            }
          }, speed);
        }, delay);
      };

      startTyping();

      return () => {
        clearTimeout(timeout);
        clearInterval(interval);
      };
    }, [text, speed, delay, onComplete]);

    return (
      <span className={className} style={style}>
        {displayText}
        {!isComplete && (
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            style={{
              display: "inline-block",
              width: "2px",
              height: "1em",
              marginLeft: "2px",
              background: "currentColor",
              verticalAlign: "text-bottom",
            }}
          />
        )}
      </span>
    );
  },
);

TypewriterText.displayName = "TypewriterText";

// ============================================================
// 🎨 NOVA BUTTON - Enhanced
// ============================================================
const NovaButton = memo(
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

    const getStyles = () => {
      const isPrimary = variant === "primary";
      const isOutline = variant === "outline";
      const isGhost = variant === "ghost";

      const padding = isMobile
        ? "14px 28px"
        : size === "small"
          ? "10px 20px"
          : size === "large"
            ? "18px 44px"
            : "14px 32px";
      const fontSize = isMobile
        ? "clamp(0.8rem, 2vw, 0.9rem)"
        : size === "small"
          ? "0.8rem"
          : size === "large"
            ? "1.1rem"
            : "0.95rem";

      return {
        padding,
        fontSize,
        borderRadius: isGhost ? "8px" : "50px",
        border: isOutline
          ? `2px solid ${hexToRgba(siteColor, 0.3)}`
          : isGhost
            ? "1px solid rgba(255,255,255,0.06)"
            : "none",
        background: isPrimary
          ? `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 20)})`
          : isGhost
            ? "transparent"
            : isOutline
              ? "transparent"
              : "rgba(255,255,255,0.03)",
        color: isPrimary
          ? "#ffffff"
          : isGhost
            ? "rgba(255,255,255,0.6)"
            : isOutline
              ? siteColor
              : "rgba(255,255,255,0.9)",
        boxShadow: isPrimary
          ? `0 4px 30px ${hexToRgba(siteColor, 0.25)}`
          : isOutline && isHovered
            ? `0 8px 32px ${hexToRgba(siteColor, 0.1)}`
            : "0 4px 24px rgba(0,0,0,0.1)",
      };
    };

    const styles = getStyles();

    return (
      <motion.button
        onClick={onClick}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        whileHover={{
          scale: isMobile ? 1 : 1.03,
          y: isMobile ? 0 : -2,
        }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: "relative",
          cursor: "pointer",
          fontWeight: "600",
          letterSpacing: "0.5px",
          transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          minHeight: isMobile ? "44px" : "auto",
          width: fullWidth ? "100%" : "auto",
          fontFamily: "inherit",
          overflow: "hidden",
          backdropFilter: variant === "ghost" ? "none" : "blur(10px)",
          zIndex: 1,
          ...styles,
        }}
      >
        {variant === "primary" && (
          <motion.div
            animate={{
              opacity: isHovered ? 0.4 : 0.1,
              scale: isHovered ? 1.3 : 0.8,
            }}
            transition={{ duration: 0.4 }}
            style={{
              position: "absolute",
              top: "-50%",
              left: "-50%",
              width: "200%",
              height: "200%",
              background: `radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%)`,
              borderRadius: "50%",
              filter: "blur(20px)",
              zIndex: -1,
            }}
          />
        )}

        {variant === "primary" && (
          <motion.div
            animate={{
              x: isHovered ? ["0%", "100%"] : "0%",
            }}
            transition={{
              duration: 0.8,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "60%",
              height: "100%",
              background: `linear-gradient(90deg, transparent, ${hexToRgba("#ffffff", 0.1)}, transparent)`,
              transform: "skewX(-25deg)",
              pointerEvents: "none",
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

NovaButton.displayName = "NovaButton";

// ============================================================
// 🎯 SLIDE INDICATOR - Nova Style
// ============================================================
const NovaIndicator = memo(
  ({
    total,
    current,
    onSelect,
    siteColor = "#0f3860",
    variant = "dots",
  }: {
    total: number;
    current: number;
    onSelect: (index: number) => void;
    siteColor?: string;
    variant?: "dots" | "lines" | "numbers";
  }) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    if (total <= 1) return null;

    if (variant === "numbers") {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          style={{
            display: "flex",
            gap: "6px",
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
                      : "16px"
                    : "6px"
                  : isActive
                    ? isLine
                      ? "24px"
                      : "16px"
                    : "3px",
                height: isMobile
                  ? "6px"
                  : isActive
                    ? isLine
                      ? "24px"
                      : "16px"
                    : "3px",
                borderRadius: isLine ? "2px" : "50%",
                border: "none",
                cursor: "pointer",
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                background: isActive ? siteColor : "rgba(255,255,255,0.06)",
                boxShadow: isActive
                  ? `0 0 24px ${hexToRgba(siteColor, 0.2)}`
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

NovaIndicator.displayName = "NovaIndicator";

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
            color: "rgba(255,255,255,0.2)",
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
            color: "rgba(255,255,255,0.08)",
          }}
        >
          /
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.6rem" : "0.7rem",
            fontWeight: "300",
            color: "rgba(255,255,255,0.15)",
          }}
        >
          {String(total).padStart(2, "0")}
        </span>
      </div>
    );
  },
);

SlideCounter.displayName = "SlideCounter";

// ============================================================
// 🔍 SEARCH INPUT - Optimized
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
    variant = "rounded",
  }: {
    query: string;
    setQuery: (query: string) => void;
    isFocused: boolean;
    setIsFocused: (focused: boolean) => void;
    isMobile: boolean;
    placeholder: string;
    onKeyPress: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    siteColor: string;
    variant?: "rounded" | "square" | "minimal";
  }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleClearQuery = useCallback(() => {
      setQuery("");
      inputRef.current?.focus();
    }, [setQuery]);

    const getBorderRadius = () => {
      switch (variant) {
        case "square":
          return "8px";
        case "minimal":
          return "4px";
        default:
          return "50px";
      }
    };

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          width: "100%",
          padding: "4px 4px 4px 18px",
          borderRadius: getBorderRadius(),
          background: "rgba(255,255,255,0.02)",
          border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.25) : "rgba(255,255,255,0.04)"}`,
          transition: "all 0.3s ease",
          boxShadow: isFocused
            ? `0 0 40px ${hexToRgba(siteColor, 0.06)}`
            : "none",
        }}
      >
        <span
          style={{
            color: isFocused
              ? "rgba(255,255,255,0.4)"
              : "rgba(255,255,255,0.1)",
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
          className="nova-search-input"
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            fontSize: isMobile ? "0.95rem" : "1rem",
            background: "transparent",
            padding: "14px 0",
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
              whileHover={{ scale: 1.1, background: "rgba(255,255,255,0.06)" }}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "none",
                color: "rgba(255,255,255,0.2)",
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
// 🚀 HERO SECTION NOVA
// ============================================================
const HeroSectionNova = memo(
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
  }: HeroSectionNovaProps) => {
    // ============ Configuration ============
    const config = { ...DEFAULT_HERO_NOVA_CONFIG, ...propConfig };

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
      showFloatingOrbs,
      showTypewriter,
      showGradientOverlay,
      showGlowEffect,
      showVignette,
      autoPlay,
      autoPlayInterval,
      enableAnimations,
      typewriterSpeed,
      parallaxIntensity,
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
      floatingOrbsCount,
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
    const [showTypedText, setShowTypedText] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    const router = useRouter();
    const pathname = usePathname();
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll();

    // Transform scroll for parallax
    const yTransform = useTransform(scrollYProgress, [0, 0.5], [0, -50]);
    const scaleTransform = useTransform(scrollYProgress, [0, 0.5], [1, 0.97]);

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

    // Mouse move for parallax
    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setMousePosition({ x, y });
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    // Set loaded state and start typewriter
    useEffect(() => {
      setIsLoaded(true);
      const timer = setTimeout(() => {
        setShowTypedText(true);
      }, 500);
      return () => clearTimeout(timer);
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
        setShowTypedText(false);
        setTimeout(() => setShowTypedText(true), 300);
      },
      [autoPlay],
    );

    const goToPrevious = useCallback(() => {
      setCurrentSlide(
        (prev: number) => (prev - 1 + sliderData.length) % sliderData.length,
      );
      setIsAutoPlaying(false);
      setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
      setShowTypedText(false);
      setTimeout(() => setShowTypedText(true), 300);
    }, [sliderData.length, autoPlay]);

    const goToNext = useCallback(() => {
      setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
      setIsAutoPlaying(false);
      setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
      setShowTypedText(false);
      setTimeout(() => setShowTypedText(true), 300);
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
        setShowTypedText(false);
        setTimeout(() => setShowTypedText(true), 300);
      }, autoPlayInterval);

      return () => clearInterval(interval);
    }, [
      isAutoPlaying,
      sliderData.length,
      isHovering,
      isMobile,
      autoPlayInterval,
    ]);

    // ============================================================
    // LOADING / EMPTY STATES
    // ============================================================
    if (!slidersLoading && sliderData.length === 0) {
      return null;
    }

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

    const imageVariants: Variants = {
      hidden: { scale: 1.1, opacity: 0 },
      visible: {
        scale: 1,
        opacity: 1,
        transition: {
          duration: 1.2,
          ease: "easeOut" as const,
        },
      },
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
        case "cinematic":
          return {
            gridTemplateColumns: isMobile ? "1fr" : "1.1fr 0.9fr",
            gap: isMobile ? "40px" : "50px",
            alignItems: "center",
          };
        case "split":
        default:
          return {
            gridTemplateColumns: isMobile ? "1fr" : "1.2fr 0.8fr",
            gap: isMobile ? "40px" : "60px",
            alignItems: "center",
          };
      }
    };

    const layoutGridStyles = getLayoutStyles();
    const isCentered = layoutStyle === "centered";

    // ============ Card Style ============
    const getCardStyles = (): React.CSSProperties => {
      const base: React.CSSProperties = {
        padding: isMobile ? "24px" : "32px",
        borderRadius: "12px",
        border: "1px solid rgba(255,255,255,0.03)",
        position: "relative" as const, // Add 'as const' to fix type
        overflow: "hidden",
      };

      switch (cardStyle) {
        case "solid":
          return {
            ...base,
            background: "rgba(0,0,0,0.5)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          };
        case "gradient":
          return {
            ...base,
            background: `linear-gradient(135deg, ${hexToRgba(siteColor, 0.1)}, ${hexToRgba(siteColorLight, 0.05)})`,
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          };
        case "minimal":
          return {
            ...base,
            background: "rgba(255,255,255,0.01)",
            boxShadow: "none",
          };
        case "glass":
        default:
          return {
            ...base,
            background: "rgba(255,255,255,0.02)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          };
      }
    };

    const cardStyles = getCardStyles();

    // ============ Parallax Intensity ============
    const getParallaxMultiplier = () => {
      switch (parallaxIntensity) {
        case "subtle":
          return 8;
        case "strong":
          return 30;
        default:
          return 18;
      }
    };

    const parallaxMultiplier = getParallaxMultiplier();

    // ============================================================
    // RENDER
    // ============================================================
    return (
      <motion.section
        ref={containerRef}
        className="hero-section-nova"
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
          FLOATING ORBS
      ============================================================ */}
        {showFloatingOrbs && (
          <FloatingOrbs siteColor={siteColor} count={floatingOrbsCount} />
        )}

        {/* ============================================================
          BACKGROUND IMAGE
      ============================================================ */}
        {currentBg?.url && (
          <motion.div
            key={currentSlide}
            variants={imageVariants}
            initial="hidden"
            animate="visible"
            style={{
              position: "absolute",
              top: "-10%",
              left: "-10%",
              right: "-10%",
              bottom: "-10%",
              zIndex: 0,
              backgroundImage: `url(${currentBg.url})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              transform: `scale(1.05) translate(${mousePosition.x * parallaxMultiplier}px, ${mousePosition.y * parallaxMultiplier}px)`,
              transition: "transform 0.1s ease-out",
              filter: "brightness(0.3) saturate(0.5)",
            }}
          />
        )}

        {/* ============================================================
          OVERLAYS
      ============================================================ */}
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

        {showVignette && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
              background: `radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)`,
              pointerEvents: "none",
            }}
          />
        )}

        {showGlowEffect && (
          <motion.div
            animate={{
              x: [0, 80, 0, -80, 0],
              y: [0, -40, 0, 40, 0],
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
              width: "400px",
              height: "400px",
              zIndex: 1,
              pointerEvents: "none",
              background: `radial-gradient(circle, ${hexToRgba(siteColor, 0.08)} 0%, transparent 70%)`,
              filter: "blur(60px)",
              borderRadius: "50%",
            }}
          />
        )}

        {/* ============================================================
          NAVIGATION ARROWS
      ============================================================ */}
        {showNavigationArrows && sliderData.length > 1 && !isMobile && (
          <>
            <motion.button
              onClick={goToPrevious}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: isHovering ? 0.6 : 0.1, x: 0 }}
              whileHover={{
                opacity: 1,
                x: -4,
                background: "rgba(255,255,255,0.04)",
              }}
              transition={{ duration: 0.3 }}
              style={{
                position: "absolute",
                left: "24px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.03)",
                background: "rgba(0,0,0,0.2)",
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
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: isHovering ? 0.6 : 0.1, x: 0 }}
              whileHover={{
                opacity: 1,
                x: 4,
                background: "rgba(255,255,255,0.04)",
              }}
              transition={{ duration: 0.3 }}
              style={{
                position: "absolute",
                right: "24px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.03)",
                background: "rgba(0,0,0,0.2)",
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
          SLIDE INDICATOR
      ============================================================ */}
        {showSlideDots && sliderData.length > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: isMobile ? "24px" : "40px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
            }}
          >
            <NovaIndicator
              total={sliderData.length}
              current={currentSlide}
              onSelect={goToSlide}
              siteColor={siteColor}
              variant="dots"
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
                  borderRadius: "4px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.04)",
                  color: "rgba(255,255,255,0.3)",
                  fontSize: "0.65rem",
                  fontWeight: "600",
                  letterSpacing: "4px",
                  textTransform: "uppercase",
                  width: "fit-content",
                  fontFamily: "inherit",
                }}
              >
                {currentBg.category_name}
              </motion.div>
            )}

            {/* Title with Typewriter */}
            {showTitle && (
              <motion.h1
                variants={itemVariants}
                style={{
                  fontSize: isMobile
                    ? "clamp(2.8rem, 13vw, 3.6rem)"
                    : titleSize === "xlarge"
                      ? "clamp(4.5rem, 5vw, 6rem)"
                      : titleSize === "large"
                        ? "clamp(4rem, 4.5vw, 5rem)"
                        : titleSize === "medium"
                          ? "clamp(3.2rem, 3.5vw, 4rem)"
                          : "clamp(2.5rem, 3vw, 3.2rem)",
                  fontWeight: "800",
                  margin: 0,
                  letterSpacing: isMobile ? "-0.02em" : "-0.03em",
                  color: "#ffffff",
                  lineHeight: "1.05",
                  fontFamily: "inherit",
                  textShadow: "0 4px 60px rgba(0,0,0,0.3)",
                }}
              >
                {showTypewriter && showTypedText ? (
                  <TypewriterText
                    text={currentBg?.title || t("hero.fallbackTitle")}
                    speed={typewriterSpeed}
                    delay={300}
                  />
                ) : (
                  currentBg?.title || t("hero.fallbackTitle")
                )}
              </motion.h1>
            )}

            {/* Description */}
            {showDescription && (
              <motion.p
                variants={itemVariants}
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: isMobile
                    ? "clamp(0.95rem, 2.5vw, 1.05rem)"
                    : descriptionSize === "large"
                      ? "clamp(1.2rem, 1.4vw, 1.5rem)"
                      : descriptionSize === "small"
                        ? "clamp(0.85rem, 0.8vw, 0.95rem)"
                        : "clamp(1rem, 1.1vw, 1.2rem)",
                  maxWidth: isCentered ? "600px" : isMobile ? "100%" : "500px",
                  margin: isCentered ? "0 auto" : 0,
                  lineHeight: isMobile ? "1.7" : "1.8",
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
                <NovaButton
                  onClick={handleExplore}
                  icon={
                    !isMobile ? (
                      <svg
                        width="18"
                        height="18"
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
                </NovaButton>

                <NovaButton
                  onClick={handleViewCollection}
                  variant="outline"
                  fullWidth={isMobile}
                  siteColor={siteColor}
                  size={isMobile ? "medium" : "large"}
                >
                  {t("hero.viewCollection") || "View All"}
                </NovaButton>
              </motion.div>
            )}
          </motion.div>

          {/* RIGHT COLUMN - SEARCH CARD (only for non-centered layouts) */}
          {!isCentered && (
            <motion.div
              variants={itemVariants}
              style={{
                width: "100%",
              }}
            >
              <div style={cardStyles}>
                {/* Subtle gradient accent */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "2px",
                    background: `linear-gradient(90deg, transparent, ${hexToRgba(siteColor, 0.3)}, ${hexToRgba(siteColorLight, 0.1)}, transparent)`,
                    opacity: 0.5,
                  }}
                />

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
                      variant="rounded"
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
                          className="nova-category-select"
                          style={{
                            padding: "12px 44px 12px 16px",
                            fontSize: "0.85rem",
                            cursor: "pointer",
                            appearance: "none",
                            background: "rgba(255,255,255,0.02)",
                            fontWeight: "400",
                            outline: "none",
                            color: "rgba(255,255,255,0.5)",
                            border: "1px solid rgba(255,255,255,0.03)",
                            borderRadius: "50px",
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
                              style={{ background: "#0a0a14", color: "#fff" }}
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
                            opacity: 0.15,
                            color: "#fff",
                          }}
                        >
                          ▾
                        </span>
                      </div>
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

                {showSearchResultsCount && searchResultText && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    style={{
                      marginTop: "12px",
                      fontSize: isMobile ? "0.7rem" : "0.8rem",
                      fontWeight: "300",
                      color: "rgba(255,255,255,0.1)",
                      letterSpacing: "0.3px",
                      textAlign: "center",
                    }}
                  >
                    {searchResultText}
                  </motion.p>
                )}
              </div>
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
            <div style={cardStyles}>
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
                    variant="rounded"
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
                        className="nova-category-select"
                        style={{
                          padding: "12px 44px 12px 16px",
                          fontSize: "0.85rem",
                          cursor: "pointer",
                          appearance: "none",
                          background: "rgba(255,255,255,0.02)",
                          fontWeight: "400",
                          outline: "none",
                          color: "rgba(255,255,255,0.5)",
                          border: "1px solid rgba(255,255,255,0.03)",
                          borderRadius: "50px",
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
                            style={{ background: "#0a0a14", color: "#fff" }}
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
                          opacity: 0.15,
                          color: "#fff",
                        }}
                      >
                        ▾
                      </span>
                    </div>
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
            </div>
          </motion.div>
        )}

        <style>{`
        .nova-search-input::placeholder {
          color: rgba(255, 255, 255, 0.12);
          font-weight: 300;
        }
        .nova-search-input:focus::placeholder {
          color: rgba(255, 255, 255, 0.03);
        }
        .nova-category-select:hover {
          border-color: rgba(255,255,255,0.06);
        }
        .nova-category-select:focus {
          border-color: ${hexToRgba(siteColor, 0.2)};
        }
        @media (max-width: 768px) {
          .nova-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
      </motion.section>
    );
  },
);

HeroSectionNova.displayName = "HeroSectionNova";

export default HeroSectionNova;
