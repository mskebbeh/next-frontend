// components/home/slider/HeroSectionZenith.tsx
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
export interface HeroSectionZenithConfig {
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
  showThumbnails?: boolean;
  showNavigationArrows?: boolean;
  showGradientOverlay?: boolean;
  showGradientMesh?: boolean;
  showGlowEffect?: boolean;
  show3DDepth?: boolean;
  showCardBadges?: boolean;
  showGalleryCards?: boolean;

  // Behavior Controls
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  layoutStyle?: "split" | "overlay" | "immersive";
  depthIntensity?: "subtle" | "medium" | "strong";

  // Style Controls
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
  maxGalleryCards?: number;
}

export const DEFAULT_HERO_ZENITH_CONFIG: HeroSectionZenithConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showSlideDots: true,
  showSlideCounter: true,
  showThumbnails: false,
  showNavigationArrows: true,
  showGradientOverlay: true,
  showGradientMesh: true,
  showGlowEffect: true,
  show3DDepth: true,
  showCardBadges: true,
  showGalleryCards: true,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  layoutStyle: "split",
  depthIntensity: "medium",
  cardStyle: "glass",
  titleSize: "xlarge",
  descriptionSize: "medium",
  popularTagsColor: "auto",
  maxWidth: "1400px",
  padding: "60px 32px",
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  maxGalleryCards: 3,
};

// ============ Props ============
interface HeroSectionZenithProps {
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
  config?: Partial<HeroSectionZenithConfig>;
}

// ============================================================
// 🌐 GRADIENT MESH BACKGROUND
// ============================================================
const GradientMesh = memo(
  ({
    siteColor = "#0f3860",
    intensity = "medium",
  }: {
    siteColor?: string;
    intensity?: "subtle" | "medium" | "strong";
  }) => {
    const getOpacity = useCallback(() => {
      switch (intensity) {
        case "subtle":
          return 0.15;
        case "strong":
          return 0.5;
        default:
          return 0.3;
      }
    }, [intensity]);

    const colors = useMemo(() => {
      const opacity = getOpacity();
      return {
        color1: hexToRgba(siteColor, opacity),
        color2: hexToRgba(lightenColor(siteColor, 30), opacity * 0.6),
        color3: hexToRgba(darkenColor(siteColor, 20), opacity * 0.4),
        color4: hexToRgba(lightenColor(siteColor, 60), opacity * 0.25),
      };
    }, [siteColor, getOpacity]);

    return (
      <div
        className="gradient-mesh"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {[
          {
            x: [-30, 30, -30],
            y: [-20, 20, -20],
            delay: 0,
            size: 80,
            color: colors.color1,
          },
          {
            x: [20, -20, 20],
            y: [-30, 30, -30],
            delay: 3,
            size: 70,
            color: colors.color2,
          },
          {
            x: [-10, 40, -10],
            y: [30, -20, 30],
            delay: 6,
            size: 50,
            color: colors.color3,
          },
          {
            x: [20, -30, 20],
            y: [-10, 40, -10],
            delay: 9,
            size: 40,
            color: colors.color4,
          },
        ].map((blob, i) => (
          <motion.div
            key={i}
            animate={{
              x: blob.x.map((v) => `${v}%`),
              y: blob.y.map((v) => `${v}%`),
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 35 + i * 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: blob.delay,
            }}
            style={{
              position: "absolute",
              top: `${-20 + i * 20}%`,
              left: `${-30 + i * 30}%`,
              width: `${blob.size}%`,
              height: `${blob.size}%`,
              borderRadius: "50%",
              background: `radial-gradient(ellipse, ${blob.color} 0%, transparent 70%)`,
              filter: `blur(${80 + i * 20}px)`,
            }}
          />
        ))}
      </div>
    );
  },
);

GradientMesh.displayName = "GradientMesh";

// ============================================================
// 💫 3D DEPTH CARD
// ============================================================
const DepthCard = memo(
  ({
    children,
    intensity = "medium",
    className = "",
    style = {},
  }: {
    children: React.ReactNode;
    intensity?: "subtle" | "medium" | "strong";
    className?: string;
    style?: React.CSSProperties;
  }) => {
    const [isMobile, setIsMobile] = useState(false);
    const xRotation = useMotionValue(0);
    const yRotation = useMotionValue(0);
    const springX = useSpring(xRotation, { stiffness: 300, damping: 30 });
    const springY = useSpring(yRotation, { stiffness: 300, damping: 30 });

    useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const getDepth = useCallback(() => {
      switch (intensity) {
        case "subtle":
          return 15;
        case "strong":
          return 50;
        default:
          return 30;
      }
    }, [intensity]);

    const handleMouseMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (isMobile) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const depth = getDepth();
        xRotation.set(y * depth);
        yRotation.set(x * depth);
      },
      [isMobile, xRotation, yRotation, getDepth],
    );

    const handleMouseLeave = useCallback(() => {
      xRotation.set(0);
      yRotation.set(0);
    }, [xRotation, yRotation]);

    return (
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: 800, transformStyle: "preserve-3d", ...style }}
        className={className}
      >
        <motion.div
          style={{
            transform: `rotateX(${springX}deg) rotateY(${springY}deg)`,
            transformStyle: "preserve-3d",
            transition: "transform 0.1s ease",
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    );
  },
);

DepthCard.displayName = "DepthCard";

// ============================================================
// ✨ MODERN BUTTON
// ============================================================
const ModernButton = memo(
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
    variant?: "primary" | "secondary" | "outline";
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

    const isPrimary = variant === "primary";
    const isOutline = variant === "outline";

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

    return (
      <motion.button
        onClick={onClick}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        whileHover={{ scale: isMobile ? 1 : 1.03 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: "relative",
          padding: getSize(),
          borderRadius: "50px",
          fontSize: getFontSize(),
          fontWeight: "600",
          border: isOutline ? `2px solid ${siteColor}` : "none",
          cursor: "pointer",
          background: isPrimary
            ? `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 20)})`
            : isOutline
              ? "transparent"
              : "rgba(255,255,255,0.05)",
          color: isPrimary ? "#ffffff" : isOutline ? siteColor : "#ffffff",
          letterSpacing: "0.5px",
          transition: "all 0.3s ease",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          boxShadow: isPrimary
            ? `0 4px 30px ${hexToRgba(siteColor, 0.25)}`
            : isOutline && isHovered
              ? `0 4px 30px ${hexToRgba(siteColor, 0.1)}`
              : "none",
          minHeight: isMobile ? "44px" : "auto",
          width: fullWidth ? "100%" : "auto",
          fontFamily: "inherit",
          overflow: "hidden",
        }}
      >
        {isPrimary && (
          <motion.div
            animate={{
              opacity: isHovered ? 0.8 : 0.2,
              scale: isHovered ? 1.2 : 1,
            }}
            transition={{ duration: 0.3 }}
            style={{
              position: "absolute",
              top: "-50%",
              left: "-50%",
              width: "200%",
              height: "200%",
              background: `radial-gradient(circle at center, rgba(255,255,255,0.2) 0%, transparent 70%)`,
              borderRadius: "50%",
              filter: "blur(30px)",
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

ModernButton.displayName = "ModernButton";

// ============================================================
// 🎯 SLIDE INDICATOR
// ============================================================
const SlideIndicator = memo(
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{
            display: "flex",
            gap: "4px",
            alignItems: "center",
            padding: "6px 16px",
            borderRadius: "100px",
            background: "rgba(0,0,0,0.2)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.03)",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              fontWeight: "300",
              color: "rgba(255,255,255,0.3)",
            }}
          >
            {String(current + 1).padStart(2, "0")}
          </span>
          <span
            style={{
              fontSize: "0.6rem",
              fontWeight: "300",
              color: "rgba(255,255,255,0.1)",
            }}
          >
            /
          </span>
          <span
            style={{
              fontSize: "0.6rem",
              fontWeight: "300",
              color: "rgba(255,255,255,0.15)",
            }}
          >
            {String(total).padStart(2, "0")}
          </span>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        style={{
          display: "flex",
          flexDirection: isMobile ? "row" : "column",
          gap: isMobile ? "8px" : "10px",
          alignItems: "center",
          padding: isMobile ? "8px 16px" : "12px 8px",
          borderRadius: "100px",
          background: "rgba(0,0,0,0.2)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.03)",
        }}
      >
        {Array.from({ length: total }).map((_, index) => {
          const isActive = index === current;
          const isLine = variant === "lines";
          return (
            <motion.button
              key={index}
              onClick={() => onSelect(index)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              style={{
                width: isMobile
                  ? isActive
                    ? isLine
                      ? "28px"
                      : "20px"
                    : "6px"
                  : isActive
                    ? isLine
                      ? "28px"
                      : "20px"
                    : "3px",
                height: isMobile
                  ? "6px"
                  : isActive
                    ? isLine
                      ? "20px"
                      : "20px"
                    : "3px",
                borderRadius: isLine ? "2px" : "100px",
                border: "none",
                cursor: "pointer",
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                background: isActive ? siteColor : "rgba(255,255,255,0.05)",
                boxShadow: isActive
                  ? `0 0 20px ${hexToRgba(siteColor, 0.2)}`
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
// 🖼️ GALLERY CARD
// ============================================================
const GalleryCard = memo(
  ({
    slide,
    index,
    isActive,
    siteColor,
    onExplore,
    isMobile,
    showCardBadges,
  }: {
    slide: any;
    index: number;
    isActive: boolean;
    siteColor: string;
    onExplore: (slide: any) => void;
    isMobile: boolean;
    showCardBadges: boolean;
  }) => {
    return (
      <motion.div
        initial={false}
        animate={{
          scale: isActive ? 1 : 0.92,
          opacity: isActive ? 1 : 0.3,
          y: isActive ? 0 : 8,
          zIndex: isActive ? 10 : 1,
        }}
        transition={{
          duration: 0.5,
          ease: "easeOut",
          type: "spring",
          stiffness: 350,
          damping: 30,
        }}
        whileHover={{
          scale: 1.02,
          y: -4,
          transition: { duration: 0.2 },
        }}
        onClick={() => onExplore(slide)}
        style={{
          position: "relative",
          borderRadius: "16px",
          overflow: "hidden",
          cursor: "pointer",
          background: "rgba(255,255,255,0.02)",
          border: `1px solid ${isActive ? hexToRgba(siteColor, 0.2) : "rgba(255,255,255,0.04)"}`,
          boxShadow: isActive
            ? `0 16px 48px ${hexToRgba(siteColor, 0.12)}, 0 0 0 1px ${hexToRgba(siteColor, 0.06)}`
            : "0 4px 16px rgba(0,0,0,0.15)",
          transition: "all 0.3s ease",
          aspectRatio: "4/3",
        }}
      >
        {slide.url && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: `url(${slide.url})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              opacity: isActive ? 1 : 0.15,
              transition: "opacity 0.5s ease",
            }}
          />
        )}

        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "70%",
            background: `linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)`,
          }}
        />

        {showCardBadges && slide.category_name && (
          <div
            style={{
              position: "absolute",
              top: "12px",
              left: "12px",
              zIndex: 2,
              padding: "4px 12px",
              borderRadius: "100px",
              background: hexToRgba(siteColor, 0.15),
              border: `1px solid ${hexToRgba(siteColor, 0.06)}`,
              fontSize: "0.5rem",
              fontWeight: "600",
              color: siteColor,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              backdropFilter: "blur(8px)",
            }}
          >
            {slide.category_name}
          </div>
        )}

        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: isMobile ? "14px" : "18px",
            zIndex: 2,
          }}
        >
          <motion.h4
            animate={{
              fontSize: isActive
                ? isMobile
                  ? "0.9rem"
                  : "1rem"
                : isMobile
                  ? "0.8rem"
                  : "0.85rem",
              opacity: isActive ? 1 : 0.3,
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontWeight: "600",
              margin: "0 0 2px 0",
              lineHeight: "1.3",
              color: "#ffffff",
              letterSpacing: "-0.01em",
            }}
          >
            {slide.title || "Untitled"}
          </motion.h4>

          <motion.p
            animate={{
              opacity: isActive ? 0.5 : 0,
              height: isActive ? "auto" : "0",
              marginBottom: isActive ? "8px" : "0",
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontSize: isMobile ? "0.6rem" : "0.7rem",
              color: "rgba(255,255,255,0.6)",
              lineHeight: "1.4",
              overflow: "hidden",
              maxHeight: isActive ? "32px" : "0",
            }}
          >
            {slide.description || ""}
          </motion.p>

          {isActive && (
            <motion.button
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onExplore(slide);
              }}
              style={{
                padding: "4px 14px",
                borderRadius: "6px",
                border: "none",
                background: siteColor,
                color: "#ffffff",
                fontSize: "0.6rem",
                fontWeight: "500",
                cursor: "pointer",
                boxShadow: `0 4px 12px ${hexToRgba(siteColor, 0.2)}`,
                transition: "all 0.3s ease",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              Explore
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.button>
          )}
        </div>

        {isActive && (
          <motion.div
            layoutId="activeBar"
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "3px",
              background: siteColor,
              borderRadius: "0 0 16px 16px",
            }}
          />
        )}
      </motion.div>
    );
  },
);

GalleryCard.displayName = "GalleryCard";

// ============================================================
// 🔍 SEARCH INPUT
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
  }: {
    query: string;
    setQuery: (query: string) => void;
    isFocused: boolean;
    setIsFocused: (focused: boolean) => void;
    isMobile: boolean;
    placeholder: string;
    onKeyPress: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    siteColor: string;
  }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleClearQuery = useCallback(() => {
      setQuery("");
      inputRef.current?.focus();
    }, [setQuery]);

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          width: "100%",
          padding: "4px 4px 4px 20px",
          borderRadius: "50px",
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.3) : "rgba(255,255,255,0.05)"}`,
          transition: "all 0.3s ease",
          boxShadow: isFocused
            ? `0 0 30px ${hexToRgba(siteColor, 0.08)}`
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
          className="zenith-search-input"
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            fontSize: isMobile ? "0.95rem" : "1rem",
            background: "transparent",
            padding: "14px 0",
            color: "#ffffff",
            fontWeight: "400",
            minWidth: 0,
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
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "none",
                color: "rgba(255,255,255,0.3)",
                cursor: "pointer",
                padding: "8px",
                borderRadius: "50%",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              whileHover={{ background: "rgba(255,255,255,0.1)" }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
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
// 🚀 HERO SECTION ZENITH
// ============================================================
const HeroSectionZenith = memo(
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
  }: HeroSectionZenithProps) => {
    // ============ Configuration ============
    const config = { ...DEFAULT_HERO_ZENITH_CONFIG, ...propConfig };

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
      showThumbnails,
      showNavigationArrows,
      showGradientOverlay,
      showGradientMesh,
      showGlowEffect,
      show3DDepth,
      showCardBadges,
      showGalleryCards,
      autoPlay,
      autoPlayInterval,
      enableAnimations,
      layoutStyle,
      depthIntensity,
      cardStyle,
      titleSize,
      descriptionSize,
      popularTagsColor,
      popularTagsConfig: propPopularTagsConfig,
      maxWidth,
      padding,
      maxTitleLength,
      maxDescriptionLength,
      maxGalleryCards,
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

    const router = useRouter();
    const pathname = usePathname();
    const containerRef = useRef<HTMLDivElement>(null);

    // ============ Derived Values ============
    const siteColor = propTheme?.siteColor || appSiteColor || "#0f3860";
    const siteColorDark = darkenColor(siteColor, 30);
    const siteColorLight = lightenColor(siteColor, 40);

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

    // ============ Data Processing ============
    const sliderData = useMemo(() => {
      if (!sliders?.length) return [];
      return sliders
        .map((slider: any) => ({
          id: slider.id,
          post_id: slider.post_id,
          url: getImageUrl(slider.image || null, "slider"),
          alt: slider.title || "Slider image",
          title: slider.title
            ? slider.title.length > (isMobile ? 18 : maxTitleLength!)
              ? slider.title.substring(0, isMobile ? 18 : maxTitleLength!) +
                "..."
              : slider.title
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
    }, [sliders, t, isMobile, maxTitleLength, siteSlug]);

    const categoryOptions = useMemo(() => {
      const options: { value: string; label: string }[] = [
        { value: "All", label: t("hero.allCategories") || "All" },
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
    const gallerySlides = useMemo(() => {
      const max = Math.min(maxGalleryCards || 3, sliderData.length);
      return sliderData.slice(0, max);
    }, [sliderData, maxGalleryCards]);

    // ============ Effects ============
    useEffect(() => {
      setIsLoaded(true);
    }, []);

    useEffect(() => {
      if (
        !isAutoPlaying ||
        sliderData.length === 0 ||
        (isHovering && !isMobile)
      )
        return;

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

    // ============ Navigation ============
    const navigateToPost = useCallback(
      async (sliderItem: any) => {
        try {
          if (
            sliderItem.link &&
            sliderItem.link !== "#" &&
            sliderItem.link !== "/"
          ) {
            let finalLink = sliderItem.link;
            if (!finalLink.startsWith("/")) finalLink = "/" + finalLink;
            if (!finalLink.endsWith("/")) finalLink = finalLink + "/";
            await router.push(finalLink);
            return;
          }

          const { category_slug, tag_slug, post_slug } = sliderItem;
          const postSiteSlug = sliderItem.site_slug || siteSlug;

          if (category_slug && tag_slug && post_slug) {
            await router.push(
              `/${contextLocale}/${postSiteSlug}/${category_slug}/${tag_slug}/${post_slug}/`,
            );
            return;
          }

          if (sliderItem.post_id) {
            const matchingPost = popularPosts.find(
              (p) => p.id === sliderItem.post_id,
            );
            if (matchingPost?.full_link) {
              await router.push(matchingPost.full_link);
              return;
            }
          }

          await router.push(getLocalizedUrl("/listings"));
        } catch (error) {
          console.error("Error navigating to post:", error);
          await router.push(getLocalizedUrl("/listings"));
        }
      },
      [router, contextLocale, getLocalizedUrl, popularPosts, siteSlug],
    );

    // ============ Handlers ============
    const handleExplore = useCallback(
      (slide: any) => {
        if (slide) {
          navigateToPost(slide);
        } else {
          const currentSlideData = sliderData[currentSlide];
          if (!currentSlideData) {
            router.push(getLocalizedUrl("/listings"));
            return;
          }
          navigateToPost(currentSlideData);
        }
      },
      [currentSlide, sliderData, navigateToPost, router, getLocalizedUrl],
    );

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

    const handleSearch = useCallback(() => {
      if (!query.trim()) return;
      const params = new URLSearchParams();
      params.append("search", query.trim());
      if (searchCategory !== "All") params.append("category", searchCategory);
      const url = getLocalizedUrl(`/listings?${params.toString()}`);
      router.push(url);
    }, [query, searchCategory, router, getLocalizedUrl]);

    const handleKeyPress = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleSearch();
        }
      },
      [handleSearch],
    );

    const handleViewCollection = useCallback(() => {
      const url = getLocalizedUrl("/listings");
      router.push(url);
    }, [router, getLocalizedUrl]);

    const handlePopularSearch = useCallback(
      (term: string) => {
        onPopularSearch(term);
      },
      [onPopularSearch],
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

    // ============ Loading State ============
    if (!slidersLoading && sliderData.length === 0) {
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
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.3)" }}>
            <p>No slides available</p>
          </div>
        </section>
      );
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
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              style={{
                width: isMobile ? "40px" : "60px",
                height: isMobile ? "40px" : "60px",
                margin: "0 auto 16px",
                border: `2px solid ${hexToRgba(siteColor, 0.2)}`,
                borderTop: `2px solid ${siteColor}`,
                borderRadius: "50%",
              }}
            />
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
        transition: { staggerChildren: 0.06, delayChildren: 0.2 },
      },
    };

    const itemVariants: Variants = {
      hidden: { opacity: 0, y: 30 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut" as const },
      },
    };

    const imageVariants: Variants = {
      hidden: { scale: 1.1, opacity: 0 },
      visible: {
        scale: 1,
        opacity: 1,
        transition: { duration: 1.2, ease: "easeOut" as const },
      },
    };

    // ============ Card Style Renderer ============
    const renderCard = (content: React.ReactNode) => {
      const cardStyles: Record<string, React.CSSProperties> = {
        solid: {
          padding: isMobile ? "24px" : "32px",
          borderRadius: "20px",
          background: "rgba(0,0,0,0.4)",
          border: "1px solid rgba(255,255,255,0.05)",
        },
        gradient: {
          padding: isMobile ? "24px" : "32px",
          borderRadius: "20px",
          background: `linear-gradient(135deg, ${hexToRgba(siteColor, 0.15)}, ${hexToRgba(lightenColor(siteColor, 30), 0.05)})`,
          border: "1px solid rgba(255,255,255,0.05)",
        },
        neon: {
          padding: isMobile ? "24px" : "32px",
          borderRadius: "20px",
          background: "rgba(0,0,0,0.4)",
          border: `1px solid ${hexToRgba(siteColor, 0.2)}`,
          boxShadow: `0 0 40px ${hexToRgba(siteColor, 0.08)}`,
        },
        glass: {
          padding: isMobile ? "24px" : "32px",
          borderRadius: "20px",
          background: "rgba(255,255,255,0.02)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.05)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        },
      };
      return <div style={cardStyles[cardStyle || "glass"]}>{content}</div>;
    };

    // ============ Size Helpers ============
    const getTitleSize = () => {
      if (isMobile) return "clamp(2.4rem, 10vw, 3rem)";
      switch (titleSize) {
        case "small":
          return "clamp(2.5rem, 3vw, 3.5rem)";
        case "medium":
          return "clamp(3rem, 3.5vw, 4rem)";
        case "large":
          return "clamp(3.8rem, 4.5vw, 5rem)";
        case "xlarge":
        default:
          return "clamp(4.2rem, 5vw, 6rem)";
      }
    };

    const getDescriptionSize = () => {
      if (isMobile) return "clamp(0.9rem, 2vw, 1rem)";
      switch (descriptionSize) {
        case "small":
          return "clamp(0.85rem, 0.8vw, 0.95rem)";
        case "large":
          return "clamp(1.1rem, 1.2vw, 1.3rem)";
        case "medium":
        default:
          return "clamp(1rem, 1vw, 1.1rem)";
      }
    };

    const Wrapper = show3DDepth ? DepthCard : React.Fragment;
    const wrapperProps = show3DDepth ? { intensity: depthIntensity } : {};

    // ============ Layout Styles ============
    const getLayoutStyles = () => {
      switch (layoutStyle) {
        case "overlay":
          return {
            gridTemplateColumns: "1fr",
            gap: "0",
            textAlign: "center" as const,
            alignItems: "center",
            justifyContent: "center",
          };
        case "immersive":
          return {
            gridTemplateColumns: "1fr",
            gap: "0",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
          };
        case "split":
        default:
          return {
            gridTemplateColumns: isMobile ? "1fr" : "1.1fr 0.9fr",
            gap: isMobile ? "40px" : "60px",
            alignItems: "center",
          };
      }
    };

    const layoutGridStyles = getLayoutStyles();
    const isOverlay = layoutStyle === "overlay" || layoutStyle === "immersive";

    // ============================================================
    // RENDER
    // ============================================================
    return (
      <motion.section
        ref={containerRef}
        className="hero-section-zenith"
        style={{
          position: "relative",
          overflow: "hidden",
          minHeight: isMobile
            ? "100vh"
            : layoutStyle === "immersive"
              ? "100vh"
              : "90vh",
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
        {/* Background Elements */}
        {showGradientMesh && (
          <GradientMesh
            siteColor={siteColor}
            intensity={
              depthIntensity === "strong"
                ? "strong"
                : depthIntensity === "subtle"
                  ? "subtle"
                  : "medium"
            }
          />
        )}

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
              filter: "brightness(0.3) saturate(0.6)",
            }}
          />
        )}

        {showGradientOverlay && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
              background: isOverlay
                ? `linear-gradient(135deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.7) 100%)`
                : `linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.5) 100%)`,
            }}
          />
        )}

        {/* Navigation Arrows */}
        {showNavigationArrows && sliderData.length > 1 && !isMobile && (
          <>
            <motion.button
              onClick={goToPrevious}
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovering ? 0.8 : 0.15 }}
              whileHover={{ opacity: 1, scale: 1.05 }}
              style={{
                position: "absolute",
                left: "20px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.05)",
                background: "rgba(0,0,0,0.3)",
                backdropFilter: "blur(20px)",
                color: "rgba(255,255,255,0.5)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.3s ease",
              }}
              aria-label="Previous slide"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </motion.button>

            <motion.button
              onClick={goToNext}
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovering ? 0.8 : 0.15 }}
              whileHover={{ opacity: 1, scale: 1.05 }}
              style={{
                position: "absolute",
                right: "20px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.05)",
                background: "rgba(0,0,0,0.3)",
                backdropFilter: "blur(20px)",
                color: "rgba(255,255,255,0.5)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.3s ease",
              }}
              aria-label="Next slide"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </motion.button>
          </>
        )}

        {/* Slide Indicator - Bottom */}
        {showSlideDots && sliderData.length > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: isMobile ? "24px" : "32px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
            }}
          >
            <SlideIndicator
              total={sliderData.length}
              current={currentSlide}
              onSelect={goToSlide}
              siteColor={siteColor}
              variant="dots"
            />
          </div>
        )}

        {/* Main Content */}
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
          {/* LEFT/MAIN COLUMN - Content */}
          <motion.div
            variants={itemVariants}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isMobile ? "20px" : "24px",
              alignItems: isOverlay ? "center" : "flex-start",
              textAlign: isOverlay ? "center" : "left",
              ...(isOverlay && { maxWidth: "800px", margin: "0 auto" }),
            }}
          >
            {/* Category Badge */}
            {currentBg?.category_name && (
              <motion.div
                variants={itemVariants}
                style={{
                  display: "inline-block",
                  padding: "6px 20px",
                  borderRadius: "100px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.05)",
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
                  fontSize: getTitleSize(),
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
                  fontSize: getDescriptionSize(),
                  maxWidth: isOverlay ? "600px" : isMobile ? "100%" : "500px",
                  margin: 0,
                  lineHeight: isMobile ? "1.6" : "1.7",
                  fontWeight: "300",
                  letterSpacing: "0.2px",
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
                  justifyContent: isOverlay ? "center" : "flex-start",
                }}
              >
                <ModernButton
                  onClick={() => handleExplore(currentBg)}
                  icon={
                    !isMobile && (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    )
                  }
                  fullWidth={isMobile}
                  siteColor={siteColor}
                  size={isMobile ? "medium" : "large"}
                >
                  {t("hero.viewDetails") || "Explore Now"}
                </ModernButton>

                <ModernButton
                  onClick={handleViewCollection}
                  variant="outline"
                  fullWidth={isMobile}
                  siteColor={siteColor}
                  size={isMobile ? "medium" : "large"}
                >
                  {t("hero.viewCollection") || "Browse All"}
                </ModernButton>
              </motion.div>
            )}
          </motion.div>

          {/* RIGHT COLUMN - Search & Cards (only for split layout) */}
          {!isOverlay && (
            <motion.div
              variants={itemVariants}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                width: "100%",
              }}
            >
              {/* Search Card */}
              {showSearchBar && (
                <Wrapper {...wrapperProps}>
                  {renderCard(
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
                            onChange={(e) => setSearchCategory(e.target.value)}
                            className="zenith-category-select"
                            style={{
                              padding: "12px 44px 12px 20px",
                              fontSize: "0.85rem",
                              cursor: "pointer",
                              appearance: "none",
                              background: "rgba(255,255,255,0.03)",
                              fontWeight: "400",
                              outline: "none",
                              color: "rgba(255,255,255,0.6)",
                              border: "1px solid rgba(255,255,255,0.05)",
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
                              right: "20px",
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

                      {/* Results Count */}
                      {showSearchResultsCount && searchResultText && (
                        <motion.p
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.15 }}
                          style={{
                            marginTop: "12px",
                            fontSize: isMobile ? "0.6rem" : "0.7rem",
                            fontWeight: "300",
                            color: "rgba(255,255,255,0.15)",
                            letterSpacing: "0.3px",
                          }}
                        >
                          {searchResultText}
                        </motion.p>
                      )}

                      {/* Popular Tags */}
                      {showPopularTags && (
                        <div style={{ marginTop: "16px" }}>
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
                    </>,
                  )}
                </Wrapper>
              )}

              {/* Gallery Cards */}
              {showGalleryCards && gallerySlides.length > 1 && (
                <motion.div
                  variants={itemVariants}
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile
                      ? "1fr"
                      : `repeat(${Math.min(gallerySlides.length, 3)}, 1fr)`,
                    gap: isMobile ? "10px" : "12px",
                  }}
                >
                  {gallerySlides.map((slide, index) => (
                    <GalleryCard
                      key={slide.id || index}
                      slide={slide}
                      index={index}
                      isActive={index === currentSlide % gallerySlides.length}
                      siteColor={siteColor}
                      onExplore={handleExplore}
                      isMobile={isMobile}
                      showCardBadges={showCardBadges ?? true} // Add ?? true
                    />
                  ))}
                </motion.div>
              )}

              {/* Slide Counter */}
              {showSlideCounter && sliderData.length > 1 && (
                <motion.div
                  variants={itemVariants}
                  style={{
                    display: "flex",
                    justifyContent: isMobile ? "center" : "flex-end",
                  }}
                >
                  <SlideCounter
                    current={currentSlide + 1}
                    total={sliderData.length}
                    siteColor={siteColor}
                    isMobile={isMobile}
                  />
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Overlay/Immersive Layout - Bottom Search & Cards */}
          {isOverlay && (showSearchBar || showGalleryCards) && (
            <motion.div
              variants={itemVariants}
              style={{
                marginTop: isMobile ? "32px" : "48px",
                width: "100%",
                maxWidth: "800px",
                marginLeft: "auto",
                marginRight: "auto",
              }}
            >
              {/* Search Card */}
              {showSearchBar && (
                <Wrapper {...wrapperProps}>
                  {renderCard(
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
                            onChange={(e) => setSearchCategory(e.target.value)}
                            className="zenith-category-select"
                            style={{
                              padding: "12px 44px 12px 20px",
                              fontSize: "0.85rem",
                              cursor: "pointer",
                              appearance: "none",
                              background: "rgba(255,255,255,0.03)",
                              fontWeight: "400",
                              outline: "none",
                              color: "rgba(255,255,255,0.6)",
                              border: "1px solid rgba(255,255,255,0.05)",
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
                              right: "20px",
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

                      {showPopularTags && (
                        <div style={{ marginTop: "16px" }}>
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
                    </>,
                  )}
                </Wrapper>
              )}
            </motion.div>
          )}
        </motion.div>

        <style>{`
        .zenith-search-input::placeholder {
          color: rgba(255, 255, 255, 0.15);
          font-weight: 300;
        }
        .zenith-search-input:focus::placeholder {
          color: rgba(255, 255, 255, 0.05);
        }
        .zenith-category-select:hover {
          border-color: rgba(255,255,255,0.08);
        }
        .zenith-category-select:focus {
          border-color: ${siteColor};
        }
        @media (max-width: 768px) {
          .zenith-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
      </motion.section>
    );
  },
);

HeroSectionZenith.displayName = "HeroSectionZenith";

export default HeroSectionZenith;
