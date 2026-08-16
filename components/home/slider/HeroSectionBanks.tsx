// components/home/slider/HeroSectionBanks.tsx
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
export interface HeroSectionBanksConfig {
  showTitle?: boolean;
  showDescription?: boolean;
  showCTAs?: boolean;
  showSearchBar?: boolean;
  showCategoryFilter?: boolean;
  showPopularTags?: boolean;
  showSearchResultsCount?: boolean;
  showGalleryCards?: boolean;
  showCardBadges?: boolean;
  showThumbnails?: boolean;
  showNavigationArrows?: boolean;
  showSlideCounter?: boolean;
  showGradientOverlay?: boolean;
  showParallaxEffect?: boolean;
  showGlassmorphism?: boolean;
  showFloatingOrbs?: boolean;
  showTypewriter?: boolean;
  showFinancialStats?: boolean;
  showInterestRate?: boolean;
  showSecurityBadge?: boolean;
  showTrustBadge?: boolean;
  showAccountTypes?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  enableAnimations?: boolean;
  maxTitleLength?: number;
  maxDescriptionLength?: number;
  popularTagsColor?: "green" | "blue" | "white" | "auto";
  popularTagsConfig?: Partial<PopularSearchTagsConfig>;
  layoutStyle?: "panoramic" | "gallery" | "immersive" | "modern";
  cardStyle?: "glass" | "solid" | "gradient" | "neon";
  maxWidth?: string;
  padding?: string;
  typewriterSpeed?: number;
}

export const DEFAULT_HERO_BANKS_CONFIG: HeroSectionBanksConfig = {
  showTitle: true,
  showDescription: true,
  showCTAs: true,
  showSearchBar: true,
  showCategoryFilter: true,
  showPopularTags: true,
  showSearchResultsCount: true,
  showGalleryCards: true,
  showCardBadges: true,
  showThumbnails: true,
  showNavigationArrows: true,
  showSlideCounter: true,
  showGradientOverlay: true,
  showParallaxEffect: true,
  showGlassmorphism: true,
  showFloatingOrbs: true,
  showTypewriter: true,
  showFinancialStats: true,
  showInterestRate: true,
  showSecurityBadge: true,
  showTrustBadge: true,
  showAccountTypes: true,
  autoPlay: true,
  autoPlayInterval: 6000,
  enableAnimations: true,
  maxTitleLength: 50,
  maxDescriptionLength: 140,
  popularTagsColor: "auto",
  layoutStyle: "modern",
  cardStyle: "glass",
  maxWidth: "1400px",
  padding: "60px 32px",
  typewriterSpeed: 80,
};

// ============ Props ============
interface HeroSectionBanksProps {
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
  config?: Partial<HeroSectionBanksConfig>;
}

// ============================================================
// 🏦 FINANCIAL STATS - Enhanced Visibility with White Text
// ============================================================
const FinancialStats = memo(
  ({
    stats = [
      { value: "$2.5B", label: "Assets Under Management" },
      { value: "99.9%", label: "Customer Satisfaction" },
      { value: "50K+", label: "Happy Customers" },
      { value: "24/7", label: "Support Available" },
    ],
    siteColor = "#0f3860",
    isMobile = false,
  }: {
    stats?: { value: string; label: string }[];
    siteColor?: string;
    isMobile?: boolean;
  }) => {
    return (
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 1fr",
          gap: isMobile ? "8px" : "12px",
          padding: isMobile ? "12px" : "16px",
          borderRadius: "16px",
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${hexToRgba(siteColor, 0.06)}`,
          backdropFilter: "blur(10px)",
          width: "100%",
          maxWidth: isMobile ? "100%" : "320px",
          flexShrink: 0,
        }}
      >
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: 0.7 + index * 0.1,
              type: "spring",
              stiffness: 300,
            }}
            style={{
              textAlign: "center",
              padding: isMobile ? "6px 4px" : "8px 6px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.01)",
            }}
          >
            <div
              style={{
                fontSize: isMobile ? "1.2rem" : "1.6rem",
                fontWeight: "800",
                color: "#ffffff",
                lineHeight: "1.2",
                fontFamily: "inherit",
                textShadow: `0 0 40px ${hexToRgba(siteColor, 0.1)}`,
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                fontSize: isMobile ? "0.5rem" : "0.6rem",
                color: "rgba(255,255,255,0.5)",
                fontWeight: "400",
                marginTop: "2px",
                letterSpacing: "0.3px",
              }}
            >
              {stat.label}
            </div>
          </motion.div>
        ))}
      </motion.div>
    );
  },
);

FinancialStats.displayName = "FinancialStats";

// ============================================================
// 🔒 SECURITY BADGE - Enhanced
// ============================================================
const SecurityBadge = memo(
  ({
    siteColor = "#0f3860",
    isMobile = false,
  }: {
    siteColor?: string;
    isMobile?: boolean;
  }) => {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          padding: "6px 16px 6px 12px",
          borderRadius: "100px",
          background: hexToRgba("#22c55e", 0.1),
          border: `1px solid ${hexToRgba("#22c55e", 0.12)}`,
          marginBottom: "12px",
          boxShadow: `0 0 30px ${hexToRgba("#22c55e", 0.05)}`,
        }}
      >
        <span style={{ fontSize: isMobile ? "0.9rem" : "1rem" }}>🔒</span>
        <span
          style={{
            fontSize: isMobile ? "0.6rem" : "0.7rem",
            fontWeight: "600",
            color: "#4ade80",
            letterSpacing: "0.5px",
          }}
        >
          SSL Secured • 256-bit Encryption
        </span>
        <span
          style={{
            width: "5px",
            height: "5px",
            borderRadius: "50%",
            background: "#4ade80",
            display: "inline-block",
            animation: "pulse-dot 2s ease-in-out infinite",
          }}
        />
        <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(0.6); }
        }
      `}</style>
      </motion.div>
    );
  },
);

SecurityBadge.displayName = "SecurityBadge";

// ============================================================
// 💰 INTEREST RATE DISPLAY - Enhanced with White Text
// ============================================================
const InterestRate = memo(
  ({
    rate = "5.2",
    label = "APY",
    siteColor = "#0f3860",
    isMobile = false,
  }: {
    rate?: string;
    label?: string;
    siteColor?: string;
    isMobile?: boolean;
  }) => {
    return (
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 300 }}
        style={{
          display: "inline-flex",
          alignItems: "baseline",
          gap: "10px",
          padding: "8px 20px 8px 16px",
          borderRadius: "12px",
          background: `linear-gradient(135deg, ${hexToRgba(siteColor, 0.1)}, ${hexToRgba(siteColor, 0.03)})`,
          border: `1px solid ${hexToRgba(siteColor, 0.08)}`,
          marginBottom: "12px",
          boxShadow: `0 0 40px ${hexToRgba(siteColor, 0.05)}`,
        }}
      >
        <span
          style={{
            fontSize: isMobile ? "1.6rem" : "2rem",
            fontWeight: "800",
            color: "#ffffff",
            lineHeight: "1",
            textShadow: `0 0 40px ${hexToRgba(siteColor, 0.1)}`,
          }}
        >
          {rate}%
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.7rem" : "0.8rem",
            color: "rgba(255,255,255,0.4)",
            fontWeight: "400",
            letterSpacing: "0.5px",
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.5rem" : "0.6rem",
            color: "rgba(255,255,255,0.2)",
            fontWeight: "300",
            padding: "2px 10px",
            borderRadius: "100px",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.02)",
          }}
        >
          Variable
        </span>
      </motion.div>
    );
  },
);

InterestRate.displayName = "InterestRate";

// ============================================================
// ✍️ TYPEWRITER TEXT
// ============================================================
const TypewriterText = memo(
  ({
    text,
    speed = 80,
    delay = 500,
    className = "",
    style = {},
  }: {
    text: string;
    speed?: number;
    delay?: number;
    className?: string;
    style?: React.CSSProperties;
  }) => {
    const [displayText, setDisplayText] = useState("");
    const [isComplete, setIsComplete] = useState(false);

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
            }
          }, speed);
        }, delay);
      };

      startTyping();

      return () => {
        clearTimeout(timeout);
        clearInterval(interval);
      };
    }, [text, speed, delay]);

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
// 🌟 FLOATING ORBS - Enhanced
// ============================================================
const FloatingOrbs = memo(
  ({
    siteColor = "#0f3860",
    count = 8,
    isMobile = false,
  }: {
    siteColor?: string;
    count?: number;
    isMobile?: boolean;
  }) => {
    const orbs = useMemo(() => {
      const colors = [
        hexToRgba(siteColor, 0.1),
        hexToRgba(lightenColor(siteColor, 40), 0.08),
        hexToRgba(darkenColor(siteColor, 20), 0.06),
        "rgba(236, 72, 153, 0.05)",
        "rgba(99, 102, 241, 0.05)",
        hexToRgba(lightenColor(siteColor, 60), 0.04),
      ];
      const orbCount = isMobile ? Math.min(count, 4) : count;
      return Array.from({ length: orbCount }, (_, i) => ({
        id: i,
        size: 150 + Math.random() * 300,
        x: 5 + Math.random() * 90,
        y: 5 + Math.random() * 90,
        duration: 20 + Math.random() * 25,
        delay: Math.random() * 8,
        color: colors[i % colors.length],
        xOffset: 20 + Math.random() * 30,
        yOffset: 15 + Math.random() * 25,
      }));
    }, [count, siteColor, isMobile]);

    return (
      <div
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
                `${orb.x - orb.xOffset * 0.6}%`,
                `${orb.x}%`,
              ],
              y: [
                `${orb.y}%`,
                `${orb.y - orb.yOffset}%`,
                `${orb.y + orb.yOffset * 0.6}%`,
                `${orb.y}%`,
              ],
              scale: [1, 1.2, 0.8, 1],
              opacity: [0.3, 0.7, 0.3, 0.3],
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
              filter: "blur(70px)",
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
// 🖼️ THUMBNAIL NAVIGATION - Bank Style
// ============================================================
const ThumbnailNav = memo(
  ({
    slides,
    currentSlide,
    onSelect,
    siteColor,
    isMobile,
  }: {
    slides: any[];
    currentSlide: number;
    onSelect: (index: number) => void;
    siteColor: string;
    isMobile: boolean;
  }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (containerRef.current && !isMobile) {
        const activeThumb = containerRef.current.children[
          currentSlide
        ] as HTMLElement;
        if (activeThumb) {
          activeThumb.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
          });
        }
      }
    }, [currentSlide, isMobile]);

    return (
      <div
        ref={containerRef}
        style={{
          display: "flex",
          gap: isMobile ? "6px" : "8px",
          overflowX: "auto",
          padding: isMobile ? "6px 4px" : "8px 4px",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
          position: "relative",
          zIndex: 2,
        }}
      >
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <motion.button
              key={slide.id || index}
              onClick={() => onSelect(index)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                flex: "0 0 auto",
                width: isMobile ? "48px" : "64px",
                height: isMobile ? "36px" : "48px",
                borderRadius: "8px",
                overflow: "hidden",
                position: "relative",
                cursor: "pointer",
                border: `2px solid ${isActive ? siteColor : "transparent"}`,
                boxShadow: isActive
                  ? `0 0 20px ${hexToRgba(siteColor, 0.15)}`
                  : "none",
                transition: "all 0.3s ease",
                transform: isActive ? "scale(1.04)" : "scale(1)",
                opacity: isActive ? 1 : 0.3,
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
                  }}
                />
              )}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "2px 6px",
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
                  fontSize: isMobile ? "0.35rem" : "0.45rem",
                  fontWeight: "600",
                  color: "rgba(255,255,255,0.4)",
                  letterSpacing: "0.5px",
                  textAlign: "center",
                }}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
            </motion.button>
          );
        })}
      </div>
    );
  },
);

ThumbnailNav.displayName = "ThumbnailNav";

// ============================================================
// 📊 SLIDE COUNTER - Bank Style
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
          padding: isMobile ? "6px 14px" : "8px 20px",
          borderRadius: "100px",
          background: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.04)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        }}
      >
        <span
          style={{
            fontSize: isMobile ? "0.5rem" : "0.6rem",
            fontWeight: "500",
            color: "rgba(255,255,255,0.3)",
            letterSpacing: "2px",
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
            fontSize: isMobile ? "0.5rem" : "0.6rem",
            fontWeight: "300",
            color: "rgba(255,255,255,0.15)",
          }}
        >
          /
        </span>
        <span
          style={{
            fontSize: isMobile ? "0.5rem" : "0.6rem",
            fontWeight: "300",
            color: "rgba(255,255,255,0.25)",
          }}
        >
          {String(total).padStart(2, "0")}
        </span>
        <div
          style={{
            width: isMobile ? "40px" : "60px",
            height: "2px",
            background: "rgba(255,255,255,0.06)",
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
              boxShadow: `0 0 20px ${hexToRgba(siteColor, 0.2)}`,
            }}
          />
        </div>
      </div>
    );
  },
);

SlideCounter.displayName = "SlideCounter";

// ============================================================
// 🎴 GALLERY CARD - Bank Style with Enhanced Visibility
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
    showInterestRate,
    showAccountTypes,
  }: {
    slide: any;
    index: number;
    isActive: boolean;
    siteColor: string;
    onExplore: (slide: any) => void;
    isMobile: boolean;
    showCardBadges: boolean;
    showInterestRate: boolean;
    showAccountTypes: boolean;
  }) => {
    const accountTypes = slide.accountTypes || [
      "Savings",
      "Checking",
      "Business",
    ];

    return (
      <motion.div
        initial={false}
        animate={{
          scale: isActive ? 1 : 0.95,
          opacity: isActive ? 1 : 0.4,
          y: isActive ? 0 : 12,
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
          scale: isActive ? 1.02 : 1,
          y: isActive ? -4 : 0,
          transition: { duration: 0.2 },
        }}
        onClick={() => onExplore(slide)}
        style={{
          position: "relative",
          borderRadius: "16px",
          overflow: "hidden",
          cursor: isActive ? "pointer" : "pointer",
          background: "rgba(255,255,255,0.02)",
          border: `1px solid ${isActive ? hexToRgba(siteColor, 0.25) : "rgba(255,255,255,0.04)"}`,
          boxShadow: isActive
            ? `0 24px 64px ${hexToRgba(siteColor, 0.12)}, 0 0 0 1px ${hexToRgba(siteColor, 0.06)}`
            : "0 4px 20px rgba(0,0,0,0.15)",
          transition: "all 0.3s ease",
          aspectRatio: isMobile ? "4/3" : "4/3",
        }}
      >
        {/* Card Image */}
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
              filter: "brightness(0.75) saturate(0.9)",
            }}
          />
        )}

        {/* Gradient Overlay - Enhanced for better readability */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: isActive ? "80%" : "70%",
            background: `linear-gradient(to top, 
            ${hexToRgba("#0a0a14", 0.95)} 0%, 
            ${hexToRgba("#0a0a14", 0.5)} 40%, 
            ${hexToRgba("#0a0a14", 0.1)} 70%, 
            transparent 100%
          )`,
          }}
        />

        {/* Card Badge */}
        {showCardBadges && slide.category_name && (
          <div
            style={{
              position: "absolute",
              top: "14px",
              left: "14px",
              zIndex: 2,
              padding: "4px 14px",
              borderRadius: "100px",
              background: hexToRgba(siteColor, 0.2),
              border: `1px solid ${hexToRgba(siteColor, 0.08)}`,
              fontSize: "0.5rem",
              fontWeight: "600",
              color: siteColor,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              backdropFilter: "blur(8px)",
              boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
            }}
          >
            {slide.category_name}
          </div>
        )}

        {/* Interest Rate Badge */}
        {showInterestRate && slide.rate && isActive && (
          <div
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              zIndex: 2,
              padding: "4px 14px",
              borderRadius: "100px",
              background: hexToRgba(siteColor, 0.15),
              border: `1px solid ${hexToRgba(siteColor, 0.06)}`,
              fontSize: "0.6rem",
              fontWeight: "700",
              color: siteColor,
              boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
            }}
          >
            {slide.rate}% APY
          </div>
        )}

        {/* Card Content */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: isMobile ? "16px" : "20px",
            zIndex: 2,
          }}
        >
          <motion.h4
            animate={{
              fontSize: isActive
                ? isMobile
                  ? "1.1rem"
                  : "1.25rem"
                : isMobile
                  ? "0.9rem"
                  : "1rem",
              opacity: isActive ? 1 : 0.5,
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontWeight: "700",
              margin: "0 0 4px 0",
              lineHeight: "1.3",
              color: "#ffffff",
              letterSpacing: "-0.01em",
              textShadow: "0 2px 20px rgba(0,0,0,0.3)",
            }}
          >
            {slide.title || "Financial Service"}
          </motion.h4>

          <motion.p
            animate={{
              opacity: isActive ? 0.6 : 0,
              height: isActive ? "auto" : "0",
              marginBottom: isActive ? "10px" : "0",
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontSize: isMobile ? "0.65rem" : "0.75rem",
              color: "rgba(255,255,255,0.6)",
              lineHeight: "1.4",
              overflow: "hidden",
              maxHeight: isActive ? "36px" : "0",
              textShadow: "0 1px 10px rgba(0,0,0,0.2)",
            }}
          >
            {slide.description || ""}
          </motion.p>

          {/* Account Types - Enhanced visibility */}
          {showAccountTypes && isActive && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "4px",
                marginBottom: "10px",
              }}
            >
              {accountTypes.slice(0, 3).map((type: string, i: number) => (
                <span
                  key={i}
                  style={{
                    padding: "3px 12px",
                    borderRadius: "100px",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.04)",
                    fontSize: isMobile ? "0.5rem" : "0.6rem",
                    color: "rgba(255,255,255,0.5)",
                    fontWeight: "400",
                  }}
                >
                  {type}
                </span>
              ))}
            </motion.div>
          )}

          {/* Explore Button - Enhanced */}
          {isActive && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              whileHover={{
                scale: 1.05,
                boxShadow: `0 8px 30px ${hexToRgba(siteColor, 0.3)}`,
              }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onExplore(slide);
              }}
              style={{
                padding: "6px 20px",
                borderRadius: "8px",
                border: "none",
                color: "#ffffff",
                fontSize: "0.7rem",
                fontWeight: "600",
                cursor: "pointer",
                boxShadow: `0 4px 16px ${hexToRgba(siteColor, 0.2)}`,
                transition: "all 0.3s ease",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              Learn More
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.button>
          )}
        </div>

        {/* Index Number */}
        <div
          style={{
            position: "absolute",
            bottom: "14px",
            right: "14px",
            zIndex: 2,
            fontSize: "0.45rem",
            fontWeight: "600",
            color: isActive
              ? "rgba(255,255,255,0.1)"
              : "rgba(255,255,255,0.03)",
            letterSpacing: "0.5px",
          }}
        >
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Active indicator bar */}
        {isActive && (
          <motion.div
            layoutId="activeBar"
            style={{
              position: "absolute",
              bottom: 0,
              left: "15%",
              width: "70%",
              height: "3px",
              background: `linear-gradient(90deg, transparent, ${siteColor}, transparent)`,
              borderRadius: "2px",
              boxShadow: `0 0 30px ${hexToRgba(siteColor, 0.2)}`,
            }}
          />
        )}
      </motion.div>
    );
  },
);

GalleryCard.displayName = "GalleryCard";

// ============================================================
// 🔍 COMPACT SEARCH - Bank Style
// ============================================================
const CompactSearch = memo(
  ({
    query,
    setQuery,
    searchCategory,
    setSearchCategory,
    categories,
    onKeyPress,
    onClear,
    isFocused,
    onFocus,
    onBlur,
    siteColor,
    isMobile,
  }: any) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const categoryOptions = useMemo(() => {
      const options: { value: string; label: string }[] = [
        { value: "All", label: "All Services" },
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
    }, [categories]);

    return (
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            gap: isMobile ? "8px" : "4px",
            padding: isMobile ? "12px 16px" : "10px 16px",
            borderRadius: "12px",
            background: isFocused
              ? "rgba(255,255,255,0.06)"
              : "rgba(255,255,255,0.03)",
            border: `1px solid ${isFocused ? hexToRgba(siteColor, 0.3) : "rgba(255,255,255,0.06)"}`,
            backdropFilter: "blur(20px)",
            boxShadow: isFocused
              ? `0 0 0 4px ${hexToRgba(siteColor, 0.08)}, 0 8px 32px rgba(0,0,0,0.2)`
              : "0 4px 16px rgba(0,0,0,0.1)",
            transition: "all 0.3s ease",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flex: "1",
              minWidth: "0",
            }}
          >
            <span
              style={{
                flexShrink: 0,
                color: isFocused ? siteColor : "rgba(255,255,255,0.3)",
                display: "flex",
                transition: "color 0.3s ease",
              }}
            >
              <svg
                width="18"
                height="18"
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
              placeholder="Search financial services..."
              value={query}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setQuery(e.target.value)
              }
              onFocus={onFocus}
              onBlur={onBlur}
              onKeyPress={onKeyPress}
              className="banks-search-input"
              style={{
                flex: "1",
                border: "none",
                outline: "none",
                fontSize: isMobile ? "0.95rem" : "1rem",
                background: "transparent",
                padding: "8px 0",
                color: "#ffffff",
                fontWeight: "400",
                minWidth: "0",
                fontFamily: "inherit",
              }}
            />

            <AnimatePresence>
              {query && (
                <motion.button
                  onClick={onClear}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  whileHover={{ scale: 1.1 }}
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "none",
                    color: "rgba(255,255,255,0.4)",
                    cursor: "pointer",
                    padding: "5px",
                    borderRadius: "50%",
                    flexShrink: 0,
                    width: "28px",
                    height: "28px",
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

          {!isMobile && (
            <div
              style={{
                width: "1px",
                background: "rgba(255,255,255,0.06)",
                flexShrink: 0,
              }}
            />
          )}

          <div
            style={{
              position: "relative",
              width: isMobile ? "100%" : "120px",
              flexShrink: 0,
            }}
          >
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              style={{
                padding: "6px 36px 6px 14px",
                fontSize: isMobile ? "0.8rem" : "0.75rem",
                cursor: "pointer",
                appearance: "none",
                background: "rgba(255,255,255,0.04)",
                fontWeight: "400",
                outline: "none",
                color: "rgba(255,255,255,0.6)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "8px",
                width: "100%",
                minHeight: "34px",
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
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
                fontSize: "0.3rem",
                opacity: 0.3,
                color: "#fff",
              }}
            >
              ▼
            </span>
          </div>
        </div>
      </div>
    );
  },
);

CompactSearch.displayName = "CompactSearch";

// ============================================================
// 🚀 HERO SECTION BANKS - Main Component
// ============================================================
const HeroSectionBanks = memo(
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
  }: HeroSectionBanksProps) => {
    // ============ Configuration ============
    const config = { ...DEFAULT_HERO_BANKS_CONFIG, ...propConfig };

    const {
      showTitle,
      showDescription,
      showCTAs,
      showSearchBar,
      showCategoryFilter,
      showPopularTags,
      showSearchResultsCount,
      showGalleryCards,
      showCardBadges,
      showThumbnails,
      showNavigationArrows,
      showSlideCounter,
      showGradientOverlay,
      showParallaxEffect,
      showGlassmorphism,
      showFloatingOrbs,
      showTypewriter,
      showFinancialStats,
      showInterestRate,
      showSecurityBadge,
      showTrustBadge,
      showAccountTypes,
      autoPlay,
      autoPlayInterval,
      enableAnimations,
      maxTitleLength,
      maxDescriptionLength,
      popularTagsColor,
      popularTagsConfig: propPopularTagsConfig,
      layoutStyle,
      cardStyle,
      maxWidth,
      padding,
      typewriterSpeed,
    } = config;

    const params = useParams();
    const { t, locale: contextLocale } = useLanguage();
    const { currentSite, getSiteSlug } = useWebsite();
    const { siteColor: appSiteColor, isDarkMode } = useAppTheme();
    const { isMobile } = useResponsive();

    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);
    const [isFocused, setIsFocused] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const [showTypedText, setShowTypedText] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });

    const router = useRouter();
    const pathname = usePathname();
    const containerRef = useRef<HTMLDivElement>(null);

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

    const truncateTitle = useCallback(
      (text: string, maxLength: number = 25): string => {
        if (!text) return "";
        return text.length <= maxLength
          ? text
          : text.substring(0, maxLength) + "...";
      },
      [],
    );

    // Mock bank data
    const mockBankData = useMemo(
      () => ({
        rate: "5.2",
        accountTypes: ["Savings", "Checking", "Business", "Investment"],
      }),
      [],
    );

    const sliderData = useMemo(() => {
      if (sliders?.length > 0) {
        return sliders
          .map((slider: any) => ({
            id: slider.id,
            post_id: slider.post_id,
            url: getImageUrl(slider.image || null, "slider"),
            alt: slider.title || "Slider image",
            title: slider.title
              ? truncateTitle(slider.title, isMobile ? 16 : maxTitleLength)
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
            rate: slider.rate || mockBankData.rate,
            accountTypes: slider.accountTypes || mockBankData.accountTypes,
          }))
          .filter((slide) => slide.url);
      }
      return [];
    }, [
      sliders,
      t,
      isMobile,
      maxTitleLength,
      siteSlug,
      truncateTitle,
      mockBankData,
    ]);

    const currentBg = useMemo(
      () => sliderData[currentSlide] || sliderData[0],
      [sliderData, currentSlide],
    );

    // Mouse move handler for parallax
    useEffect(() => {
      if (!showParallaxEffect) return;

      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setMousePosition({ x, y });
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [showParallaxEffect]);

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

    const handleFocus = useCallback(() => setIsFocused(true), []);
    const handleBlur = useCallback(() => setIsFocused(false), []);
    const handleClearQuery = useCallback(() => setQuery(""), [setQuery]);

    const handleViewAll = useCallback(() => {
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
      if (!isAutoPlaying || sliderData.length === 0) {
        return;
      }

      const interval = setInterval(() => {
        setCurrentSlide((prev: number) => (prev + 1) % sliderData.length);
        setShowTypedText(false);
        setTimeout(() => setShowTypedText(true), 300);
      }, autoPlayInterval);

      return () => clearInterval(interval);
    }, [isAutoPlaying, sliderData.length, autoPlayInterval]);

    // ============================================================
    // RENDER
    // ============================================================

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
            <p>No services available</p>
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

    // Animation variants
    const containerVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.05,
          delayChildren: 0.15,
        },
      },
    };

    const itemVariants: Variants = {
      hidden: { opacity: 0, y: 15 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.5,
          ease: "easeOut" as const,
        },
      },
    };

    const titleVariants: Variants = {
      hidden: { opacity: 0, y: 30, scale: 0.97 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: 0.7,
          delay: 0.2,
          ease: [0.16, 1, 0.3, 1] as const,
        },
      },
    };

    const descVariants: Variants = {
      hidden: { opacity: 0, y: 20 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.6,
          delay: 0.35,
          ease: "easeOut" as const,
        },
      },
    };

    const imageVariants: Variants = {
      hidden: { scale: 1.05, opacity: 0 },
      visible: {
        scale: 1,
        opacity: 1,
        transition: {
          duration: 1.2,
          ease: "easeOut" as const,
        },
      },
    };

    return (
      <section
        ref={containerRef}
        style={{
          position: "relative",
          overflow: "hidden",
          minHeight: isMobile ? "100vh" : "85vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          margin: 0,
          padding: 0,
          width: "100%",
          background: "#0a0a14",
        }}
      >
        {/* ============================================================
          BACKGROUND
      ============================================================ */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            overflow: "hidden",
            transform: showParallaxEffect
              ? `translate(${(mousePosition.x - 0.5) * 12}px, ${(mousePosition.y - 0.5) * 12}px)`
              : "none",
            transition: "transform 0.1s ease-out",
          }}
        >
          {currentBg?.url && (
            <motion.div
              key={currentSlide}
              variants={imageVariants}
              initial="hidden"
              animate="visible"
              style={{
                position: "absolute",
                top: "-5%",
                left: "-5%",
                right: "-5%",
                bottom: "-5%",
                backgroundImage: `url(${currentBg.url})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: "brightness(0.35) saturate(0.7)",
                transition: "all 0.8s ease",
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
                background: `
                linear-gradient(135deg, ${hexToRgba("#0a0a14", 0.88)} 0%, ${hexToRgba("#0a0a14", 0.3)} 50%, ${hexToRgba("#0a0a14", 0.7)} 100%),
                radial-gradient(ellipse at 30% 40%, ${hexToRgba(siteColor, 0.05)} 0%, transparent 50%)
              `,
              }}
            />
          )}

          {showFloatingOrbs && (
            <FloatingOrbs siteColor={siteColor} isMobile={isMobile} />
          )}
        </div>

        {/* ============================================================
          MAIN CONTENT
      ============================================================ */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: maxWidth,
            padding: padding,
            width: "100%",
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: isMobile ? "16px" : "24px",
          }}
        >
          {/* Top Row - Header with Counter & Stats */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            {/* Left - Title & Description */}
            <motion.div
              variants={itemVariants}
              style={{ flex: "1", minWidth: "200px" }}
            >
              {/* Security Badge */}
              {showSecurityBadge && (
                <SecurityBadge siteColor={siteColor} isMobile={isMobile} />
              )}

              {/* Category Badge */}
              {currentBg?.category_name && (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "3px 12px 3px 8px",
                    borderRadius: "100px",
                    background: hexToRgba(siteColor, 0.08),
                    border: `1px solid ${hexToRgba(siteColor, 0.04)}`,
                    marginBottom: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: siteColor,
                    }}
                  />
                  <span
                    style={{
                      fontSize: "0.5rem",
                      fontWeight: "500",
                      color: siteColor,
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                    }}
                  >
                    {currentBg.category_name}
                  </span>
                </div>
              )}

              {/* Title */}
              {showTitle && (
                <motion.h1
                  key={currentSlide}
                  variants={titleVariants}
                  style={{
                    fontSize: isMobile
                      ? "clamp(2rem, 9vw, 3rem)"
                      : "clamp(3rem, 4vw, 4.8rem)",
                    fontWeight: "800",
                    margin: "0 0 6px 0",
                    letterSpacing: isMobile ? "-0.02em" : "-0.03em",
                    color: "#ffffff",
                    lineHeight: "1.05",
                    fontFamily: "inherit",
                    textShadow: "0 2px 30px rgba(0,0,0,0.3)",
                  }}
                >
                  {showTypewriter && showTypedText ? (
                    <TypewriterText
                      text={currentBg?.title || "Banking Built for You"}
                      speed={typewriterSpeed}
                      delay={300}
                    />
                  ) : (
                    currentBg?.title || "Banking Built for You"
                  )}
                </motion.h1>
              )}

              {/* Description */}
              {showDescription && (
                <motion.p
                  key={currentSlide + "-desc"}
                  variants={descVariants}
                  style={{
                    color: "rgba(255,255,255,0.5)",
                    fontSize: isMobile
                      ? "clamp(0.85rem, 2vw, 0.95rem)"
                      : "clamp(1rem, 1vw, 1.15rem)",
                    maxWidth: isMobile ? "100%" : "500px",
                    margin: "0 0 12px 0",
                    lineHeight: isMobile ? "1.5" : "1.7",
                    fontWeight: "300",
                    fontFamily: "inherit",
                  }}
                >
                  {(() => {
                    const description = currentBg?.description;
                    const maxLength = isMobile
                      ? 80
                      : (maxDescriptionLength ?? 100);

                    if (!description || description.length === 0)
                      return "Secure banking solutions designed to help you achieve your financial goals with confidence.";
                    if (description.length <= maxLength) return description;
                    return description.substring(0, maxLength) + "...";
                  })()}
                </motion.p>
              )}

              {/* Interest Rate */}
              {showInterestRate && currentBg?.rate && (
                <InterestRate
                  rate={currentBg.rate}
                  label="APY"
                  siteColor={siteColor}
                  isMobile={isMobile}
                />
              )}
            </motion.div>

            {/* Right - Slide Counter & Financial Stats */}
            <motion.div
              variants={itemVariants}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: "12px",
                flexShrink: 0,
              }}
            >
              {/* Slide Counter - Above Stats */}
              {showSlideCounter && sliderData.length > 1 && (
                <SlideCounter
                  current={currentSlide + 1}
                  total={sliderData.length}
                  siteColor={siteColor}
                  isMobile={isMobile}
                />
              )}

              {/* Financial Stats */}
              {showFinancialStats && (
                <FinancialStats
                  stats={[
                    { value: "$2.5B", label: "Assets Under Management" },
                    { value: "99.9%", label: "Customer Satisfaction" },
                    { value: "50K+", label: "Happy Customers" },
                    { value: "24/7", label: "Support Available" },
                  ]}
                  siteColor={siteColor}
                  isMobile={isMobile}
                />
              )}
            </motion.div>
          </motion.div>

          {/* Bottom Section - CTA, Search, Cards & Thumbnails */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isMobile ? "12px" : "14px",
            }}
          >
            {/* CTA Buttons & Search Bar - Same Row */}
            <motion.div
              variants={itemVariants}
              style={{
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                alignItems: "center",
                gap: isMobile ? "12px" : "16px",
                flexWrap: "wrap",
                width: "100%",
              }}
            >
              {/* CTA Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  flexShrink: 0,
                }}
              >
                <motion.button
                  onClick={() => handleExplore(currentBg)}
                  whileHover={{
                    scale: 1.03,
                    boxShadow: `0 8px 30px ${hexToRgba(siteColor, 0.25)}`,
                  }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: isMobile ? "10px 22px" : "12px 28px",
                    borderRadius: "12px",
                    border: "none",
                    background: `linear-gradient(135deg, ${siteColor}, ${siteColorDark})`,
                    color: "#ffffff",
                    fontSize: isMobile ? "0.8rem" : "0.9rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: `0 4px 20px ${hexToRgba(siteColor, 0.15)}`,
                    transition: "all 0.3s ease",
                  }}
                >
                  Open Account
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </motion.button>

                <motion.button
                  onClick={handleViewAll}
                  whileHover={{
                    scale: 1.03,
                    background: "rgba(255,255,255,0.03)",
                  }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: isMobile ? "10px 22px" : "12px 28px",
                    borderRadius: "12px",
                    border: "1px solid rgba(255,255,255,0.04)",
                    background: "rgba(255,255,255,0.01)",
                    color: "rgba(255,255,255,0.5)",
                    fontSize: isMobile ? "0.8rem" : "0.9rem",
                    fontWeight: "500",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    transition: "all 0.3s ease",
                  }}
                >
                  Learn More
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </motion.button>
              </div>

              {/* Search Bar - Same Row as Buttons, stretches to fill remaining space */}
              {showSearchBar && (
                <div style={{ flex: "1", minWidth: "200px", width: "100%" }}>
                  <CompactSearch
                    query={query}
                    setQuery={setQuery}
                    searchCategory={searchCategory}
                    setSearchCategory={setSearchCategory}
                    categories={categories}
                    onKeyPress={handleKeyPress}
                    onClear={handleClearQuery}
                    isFocused={isFocused}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    siteColor={siteColor}
                    isMobile={isMobile}
                  />
                </div>
              )}
            </motion.div>

            {/* Search Results Count */}
            {showSearchResultsCount && searchResultText && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                style={{
                  fontSize: isMobile ? "0.6rem" : "0.7rem",
                  fontWeight: "300",
                  color: "rgba(255,255,255,0.06)",
                  letterSpacing: "0.3px",
                  textAlign: "center",
                  margin: 0,
                }}
              >
                {searchResultText}
              </motion.p>
            )}

            {/* Gallery Cards Grid */}
            {showGalleryCards && sliderData.length > 0 && (
              <motion.div
                variants={itemVariants}
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
                  gap: isMobile ? "10px" : "14px",
                  marginTop: "2px",
                }}
              >
                {sliderData.map((slide, index) => {
                  const isActive = index === currentSlide;
                  return (
                    <GalleryCard
                      key={slide.id || index}
                      slide={slide}
                      index={index}
                      isActive={isActive}
                      siteColor={siteColor}
                      onExplore={handleExplore}
                      isMobile={isMobile}
                      showCardBadges={showCardBadges ?? true}
                      showInterestRate={showInterestRate ?? true}
                      showAccountTypes={showAccountTypes ?? true}
                    />
                  );
                })}
              </motion.div>
            )}

            {/* Thumbnails */}
            {showThumbnails && sliderData.length > 1 && (
              <motion.div variants={itemVariants}>
                <ThumbnailNav
                  slides={sliderData}
                  currentSlide={currentSlide}
                  onSelect={goToSlide}
                  siteColor={siteColor}
                  isMobile={isMobile}
                />
              </motion.div>
            )}

            {/* Popular Tags */}
            {showPopularTags && (
              <motion.div variants={itemVariants}>
                <Suspense fallback={null}>
                  <PopularSearchTags
                    popularPosts={popularPosts}
                    theme={propTheme || { isDarkMode, siteColor }}
                    onSearchClick={onPopularSearch}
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
              </motion.div>
            )}
          </motion.div>

          {/* Navigation Arrows */}
          {showNavigationArrows && sliderData.length > 1 && !isMobile && (
            <>
              <motion.button
                onClick={goToPrevious}
                whileHover={{
                  scale: 1.05,
                  background: "rgba(255,255,255,0.03)",
                }}
                whileTap={{ scale: 0.95 }}
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  border: "1px solid rgba(255,255,255,0.03)",
                  background: "rgba(0,0,0,0.2)",
                  backdropFilter: "blur(12px)",
                  color: "rgba(255,255,255,0.2)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.3s ease",
                  zIndex: 5,
                }}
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
                whileHover={{
                  scale: 1.05,
                  background: "rgba(255,255,255,0.03)",
                }}
                whileTap={{ scale: 0.95 }}
                style={{
                  position: "absolute",
                  right: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  border: "1px solid rgba(255,255,255,0.03)",
                  background: "rgba(0,0,0,0.2)",
                  backdropFilter: "blur(12px)",
                  color: "rgba(255,255,255,0.2)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.3s ease",
                  zIndex: 5,
                }}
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
        </div>

        <style>{`
        .banks-search-input::placeholder {
          color: rgba(255, 255, 255, 0.1);
          font-weight: 300;
        }
        .banks-search-input:focus::placeholder {
          color: transparent;
        }
        @media (max-width: 768px) {
          .banks-search-input {
            font-size: 16px !important;
          }
        }
      `}</style>
      </section>
    );
  },
);

HeroSectionBanks.displayName = "HeroSectionBanks";

export default HeroSectionBanks;
