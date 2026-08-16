// components/footers/FooterBase.tsx
'use client';

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useWebsite } from "@/context/WebsiteContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import Logo from "@/components/headers/Logo";
import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { remoteApi, DEFAULT_SITE_NAME } from "@/api/remoteApi";
import { hasValidColor } from "@/lib/colorUtils";

interface AboutData {
  id: number;
  logo: string;
  name: string;
  subtitle: string;
  website_image: string;
  aboutus: string;
  years_in_operation: number;
  phone: string;
  email: string;
  address: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  whatsapp_number?: string;
  meta_keywords?: string;
  meta_description?: string;
}

interface ApiResponse {
  success: boolean;
  total?: number;
  data: AboutData | AboutData[] | null;
}

interface FooterBaseProps {
  className?: string;
  locale?: string;
  config?: any;
  [key: string]: any;
}

export default function FooterBase({
  className = '',
  locale: propLocale,
  config,
  ...props
}: FooterBaseProps) {
  const params = useParams();
  const { locale: contextLocale, t, getLocalizedHref } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const {
    isDarkMode,
    siteColor,
    textMain,
    textSub,
    borderLine,
    headerFooterColor,
    categoryColor,
    selectedCategory,
    setCategoryColor,
    setSelectedCategory,
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  const locale = propLocale || contextLocale || 'en';

  // Get site slug dynamically
  const siteSlug = useMemo(() => {
    if (!currentSite) return "default";
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasEvents, setHasEvents] = useState(false);
  const hasLoadedData = useRef(false);
  const mountedRef = useRef(true);

  // Force update state for site changes
  const [forceUpdate, setForceUpdate] = useState(0);

  // Listen for site change events
  useEffect(() => {
    const handleSiteChange = (event: CustomEvent) => {
      const newSiteSlug = event.detail?.siteSlug;
      if (newSiteSlug) {
        console.log(`📢 Footer: Site changed to ${newSiteSlug}`);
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

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Check if there are events
  useEffect(() => {
    const checkEvents = async () => {
      try {
        const events = await remoteApi.getAllEvents(locale);
        if (mountedRef.current) {
          setHasEvents(events && events.length > 0);
        }
      } catch (error) {
        console.error("Error checking events:", error);
        setHasEvents(false);
      }
    };

    checkEvents();
  }, [locale]);

  // Determine if category styling should be used
  const hasCategorySelected = selectedCategory !== "all";
  const hasValidCategoryColor =
    hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;

  // Determine brand color
  const brandColor = shouldUseCategoryStyling ? categoryColor : siteColor;

  // Determine background color
  const getBackgroundColor = () => {
    if (shouldUseCategoryStyling) {
      return brandColor;
    }
    return headerFooterColor || siteColor;
  };

  const backgroundColor = getBackgroundColor();

  // Determine text colors
  const getTextColor = () => {
    if (shouldUseCategoryStyling || !isDarkMode) {
      return "#ffffff";
    }
    return textMain;
  };

  const getSubTextColor = () => {
    if (shouldUseCategoryStyling || !isDarkMode) {
      return "rgba(255,255,255,0.7)";
    }
    return textSub;
  };

  const getBorderColor = () => {
    if (shouldUseCategoryStyling || !isDarkMode) {
      return "rgba(255,255,255,0.1)";
    }
    return borderLine;
  };

  const textColor = getTextColor();
  const subTextColor = getSubTextColor();
  const borderColor = getBorderColor();

  // Create a theme key to force re-render when theme changes
  const themeKey = useMemo(() => {
    return `${isDarkMode}-${siteColor}-${categoryColor}-${selectedCategory}-${headerFooterColor}-${forceUpdate}`;
  }, [
    isDarkMode,
    siteColor,
    categoryColor,
    selectedCategory,
    headerFooterColor,
    forceUpdate,
  ]);

  // Fetch about data using remoteApi with locale and site
  const fetchAboutData = useCallback(
    async (isBackground: boolean = false) => {
      if (!mountedRef.current) return;

      try {
        const siteId = currentSite?.site_name || DEFAULT_SITE_NAME;
        console.log(
          "🔍 Fetching about data for locale:",
          locale,
          "site:",
          siteId,
        );

        const result: ApiResponse = await remoteApi.getSettingsData(locale);

        if (!mountedRef.current) return;

        let newData: AboutData | null = null;

        if (result.success && result.data) {
          if (Array.isArray(result.data)) {
            if (result.data.length > 0) {
              newData = result.data[0];
            }
          } else {
            newData = result.data;
          }
        }

        if (!mountedRef.current) return;

        if (newData) {
          setAboutData(newData);
          hasLoadedData.current = true;
        }
      } catch (error) {
        console.error("Error fetching about data:", error);
      } finally {
        if (!isBackground) {
          setLoading(false);
        }
      }
    },
    [locale, currentSite],
  );

  // Fetch on mount
  useEffect(() => {
    fetchAboutData(false);
  }, [fetchAboutData]);

  // Handle locale changes - background update
  useEffect(() => {
    if (hasLoadedData.current) {
      console.log("🔄 Locale changed, refreshing footer data in background...");
      fetchAboutData(true);
    }
  }, [locale, fetchAboutData]);

  // Subscribe to site changes - background update
  useEffect(() => {
    const unsubscribe = remoteApi.onSiteChange(() => {
      if (hasLoadedData.current) {
        console.log("🔄 Site changed, refreshing footer data in background...");
        fetchAboutData(true);
      }
    });

    return unsubscribe;
  }, [fetchAboutData]);

  // Subscribe to language changes - background update
  useEffect(() => {
    const handleLanguageChange = () => {
      if (hasLoadedData.current) {
        console.log(
          "🔄 Language changed, refreshing footer data in background...",
        );
        fetchAboutData(true);
      }
    };

    window.addEventListener("languageChange", handleLanguageChange);

    return () => {
      window.removeEventListener("languageChange", handleLanguageChange);
    };
  }, [fetchAboutData]);

  // Refresh data every 5 minutes in production
  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      !loading &&
      hasLoadedData.current
    ) {
      const interval = setInterval(() => {
        console.log("🔄 Refreshing footer data...");
        fetchAboutData(true);
      }, 300000);

      return () => clearInterval(interval);
    }
  }, [fetchAboutData, loading]);

  // Create theme object for Logo component
  const themeForLogo = useMemo(
    () => ({
      isDarkMode,
      siteColor,
      textMain,
      textSub,
      borderLine,
      categoryColor,
      selectedCategory,
      headerFooterColor,
      setCategoryColor,
      setSelectedCategory,
    }),
    [
      isDarkMode,
      siteColor,
      textMain,
      textSub,
      borderLine,
      categoryColor,
      selectedCategory,
      headerFooterColor,
      setCategoryColor,
      setSelectedCategory,
    ],
  );

  // Get footer key for re-render
  const footerKey = useMemo(() => {
    return `${currentSite?.id}-${siteSlug}-${forceUpdate}`;
  }, [currentSite, siteSlug, forceUpdate]);

  // If still loading initial data, show skeleton
  if (loading && !hasLoadedData.current) {
    return (
      <footer
        key={footerKey}
        suppressHydrationWarning
        className={className}
        style={{
          backgroundColor: isDarkMode ? "#0d1117" : siteColor,
          color: "#ffffff",
          padding: isSmallMobile ? "40px 0" : "60px 0",
          borderTop: `1px solid ${borderColor}`,
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
        {...props}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              width: isSmallMobile ? "30px" : "40px",
              height: isSmallMobile ? "30px" : "40px",
              border: `3px solid ${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.2)"}`,
              borderTop: `3px solid ${isDarkMode ? "#ffffff" : "#ffffff"}`,
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </footer>
    );
  }

  // Update the onClick handler for the brand
  const handleBrandClick = () => {
    const homeUrl = getLocalizedHref("/");
    if (typeof window !== "undefined") {
      window.location.href = homeUrl;
    }
  };

  // Social Media Icons
  const FacebookIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="currentColor"
      viewBox="0 0 16 16"
    >
      <path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z" />
    </svg>
  );

  const InstagramIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="currentColor"
      viewBox="0 0 16 16"
    >
      <path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334z" />
    </svg>
  );

  const TikTokIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="currentColor"
      viewBox="0 0 16 16"
    >
      <path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3V0Z" />
    </svg>
  );

  return (
    <footer
      key={footerKey}
      suppressHydrationWarning
      className={className}
      style={{
        backgroundColor,
        color: textColor,
        paddingTop: "0px",
        paddingBottom: "0px",
        paddingLeft: "0px",
        paddingRight: "0px",
        transition: "background-color 0.4s ease, color 0.4s ease",
        borderTop: `1px solid ${borderColor}`,
        fontFamily: "system-ui, -apple-system, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
      {...props}
    >
      {/* Decorative gradient orbs */}
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          top: "-40%",
          right: "-10%",
          width: isSmallMobile ? "200px" : "500px",
          height: isSmallMobile ? "200px" : "500px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}12 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          bottom: "-30%",
          left: "-5%",
          width: isSmallMobile ? "150px" : "400px",
          height: isSmallMobile ? "150px" : "400px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}08 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          paddingLeft: isSmallMobile ? "16px" : isMobile ? "20px" : "32px",
          paddingRight: isSmallMobile ? "16px" : isMobile ? "20px" : "32px",
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          gap: isSmallMobile ? "16px" : "24px",
          paddingTop: isSmallMobile ? "32px" : isMobile ? "40px" : "56px",
          paddingBottom: isSmallMobile ? "16px" : isMobile ? "20px" : "24px",
        }}
      >
        {/* FLOATING SECTION - Logo and Brand Info */}
        <div
          suppressHydrationWarning
          style={{
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: isSmallMobile
              ? "24px 16px"
              : isMobile
                ? "28px 24px"
                : "36px 32px",
            background:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(255,255,255,0.06)"
                : isDarkMode
                  ? "rgba(255,255,255,0.03)"
                  : "rgba(0,0,0,0.04)",
            borderRadius: isSmallMobile ? "14px" : "18px",
            border: `1px solid ${borderColor}`,
            backdropFilter: "blur(16px)",
            boxShadow: "0 4px 32px rgba(0,0,0,0.06)",
            gap: isSmallMobile ? "16px" : "20px",
            transition: "all 0.3s ease",
          }}
        >
          {/* Left: Logo & Brand */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "12px" : "16px",
              cursor: "pointer",
              flex: 1,
            }}
            onClick={handleBrandClick}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "10px" : "14px",
              }}
            >
              <Logo
                theme={themeForLogo}
                brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
              />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <span
                  style={{
                    fontSize: isSmallMobile
                      ? "16px"
                      : isMobile
                        ? "18px"
                        : "22px",
                    fontWeight: "700",
                    color: textColor,
                    lineHeight: 1.2,
                    letterSpacing: "-0.3px",
                  }}
                >
                  {aboutData?.name || t("footer.brand_name")}
                </span>
                {aboutData?.subtitle && (
                  <span
                    style={{
                      fontSize: isSmallMobile
                        ? "10px"
                        : isMobile
                          ? "11px"
                          : "12px",
                      color: subTextColor,
                      opacity: 0.6,
                      letterSpacing: "0.3px",
                      marginTop: "2px",
                    }}
                  >
                    {aboutData.subtitle}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Social & Contact Info */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "12px" : isMobile ? "16px" : "24px",
              flexWrap: "wrap",
              justifyContent: isSmallMobile ? "center" : "flex-end",
            }}
          >
            {/* Social Links */}
            <div
              style={{
                display: "flex",
                gap: isSmallMobile ? "6px" : "8px",
                alignItems: "center",
              }}
            >
              {aboutData?.facebook && (
                <a
                  href={`https://www.facebook.com/${aboutData.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSmallMobile ? "34px" : "38px",
                    height: isSmallMobile ? "34px" : "38px",
                    borderRadius: "50%",
                    backgroundColor: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1877F2";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.borderColor = "#1877F2";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <FacebookIcon />
                </a>
              )}

              {aboutData?.instagram && (
                <a
                  href={`https://www.instagram.com/${aboutData.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSmallMobile ? "34px" : "38px",
                    height: isSmallMobile ? "34px" : "38px",
                    borderRadius: "50%",
                    backgroundColor: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "radial-gradient(circle at 30% 110%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.borderColor = "transparent";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <InstagramIcon />
                </a>
              )}

              {aboutData?.tiktok && (
                <a
                  href={`https://www.tiktok.com/@${aboutData.tiktok}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSmallMobile ? "34px" : "38px",
                    height: isSmallMobile ? "34px" : "38px",
                    borderRadius: "50%",
                    backgroundColor: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#000000";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.borderColor = "#000000";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <TikTokIcon />
                </a>
              )}
            </div>

            {/* Divider */}
            {(aboutData?.facebook ||
              aboutData?.instagram ||
              aboutData?.tiktok) && (
              <div
                style={{
                  width: "1px",
                  height: isSmallMobile ? "24px" : "32px",
                  backgroundColor: borderColor,
                  display: isSmallMobile ? "none" : "block",
                }}
              />
            )}

            {/* Contact Info */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "8px" : isMobile ? "12px" : "16px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {aboutData?.phone && (
                <a
                  href={`tel:${aboutData.phone}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: isSmallMobile
                      ? "12px"
                      : isMobile
                        ? "13px"
                        : "14px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "opacity 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "0.7";
                  }}
                >
                  <span style={{ fontSize: isSmallMobile ? "14px" : "16px" }}>
                    📞
                  </span>
                  {aboutData.phone}
                </a>
              )}

              {aboutData?.phone && aboutData?.email && (
                <span
                  style={{
                    color: subTextColor,
                    opacity: 0.2,
                    fontSize: "14px",
                    display: isSmallMobile ? "none" : "inline",
                  }}
                >
                  |
                </span>
              )}

              {aboutData?.email && (
                <a
                  href={`mailto:${aboutData.email}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: isSmallMobile
                      ? "12px"
                      : isMobile
                        ? "13px"
                        : "14px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "opacity 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "0.7";
                  }}
                >
                  <span style={{ fontSize: isSmallMobile ? "14px" : "16px" }}>
                    ✉️
                  </span>
                  {aboutData.email}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Copyright Section */}
        <div
          suppressHydrationWarning
          style={{
            padding: isSmallMobile
              ? "12px 16px"
              : isMobile
                ? "14px 20px"
                : "16px 24px",
            backgroundColor:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(0,0,0,0.08)"
                : isDarkMode
                  ? "rgba(255,255,255,0.02)"
                  : "rgba(0,0,0,0.03)",
            borderRadius: isSmallMobile ? "10px" : "12px",
            borderTop: `1px solid ${borderColor}`,
            textAlign: "center",
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: isSmallMobile ? "6px" : "0",
            transition: "background-color 0.4s ease",
          }}
        >
          <p
            style={{
              margin: 0,
              color: subTextColor,
              fontSize: isSmallMobile ? "10px" : isMobile ? "11px" : "13px",
              opacity: 0.5,
            }}
          >
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "8px" : "12px",
            }}
          >
            <span
              style={{
                color: subTextColor,
                fontSize: isSmallMobile ? "9px" : isMobile ? "10px" : "12px",
                opacity: 0.3,
              }}
            >
              {t("footer.powered_by")}
            </span>
            <a
              href={getLocalizedHref("/")}
              style={{
                color: textColor,
                fontWeight: "600",
                fontSize: isSmallMobile ? "10px" : isMobile ? "11px" : "13px",
                textDecoration: "none",
                transition: "opacity 0.3s ease",
                opacity: 0.6,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "0.6";
              }}
            >
              {aboutData?.name || t("footer.brand_name")}
            </a>
          </div>
        </div>
      </div>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          footer > div {
            padding-left: 16px !important;
            padding-right: 16px !important;
            padding-top: 32px !important;
            padding-bottom: 16px !important;
            gap: 16px !important;
          }
          
          footer > div > div:first-child {
            flex-direction: column !important;
            padding: 20px 16px !important;
            text-align: center !important;
            gap: 16px !important;
          }
          
          footer > div > div:first-child > div:first-child {
            justify-content: center !important;
          }
          
          footer > div > div:first-child > div:last-child {
            justify-content: center !important;
            width: 100% !important;
          }
          
          footer > div > div:last-child {
            flex-direction: column !important;
            gap: 6px !important;
            padding: 12px 16px !important;
            text-align: center !important;
          }
        }

        @media (max-width: 480px) {
          footer > div > div:first-child {
            padding: 20px 12px !important;
          }
          
          footer > div > div:first-child > div:first-child > div {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
          }
          
          footer > div > div:first-child > div:last-child > div:last-child {
            flex-direction: column !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          footer > div > div:last-child {
            padding: 12px 12px !important;
          }
        }
      `}</style>
    </footer>
  );
}