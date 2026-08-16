// components/footers/shared/useFooterData.ts
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { remoteApi, DEFAULT_SITE_NAME } from '@/api/remoteApi';
import { hasValidColor } from '@/lib/colorUtils';

export interface AboutData {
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

export function useFooterData() {
  const params = useParams();
  const { locale, t, getLocalizedHref } = useLanguage();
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

  const siteSlug = useMemo(() => {
    if (!currentSite) return "default";
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasEvents, setHasEvents] = useState(false);
  const hasLoadedData = useRef(false);
  const mountedRef = useRef(true);
  const [forceUpdate, setForceUpdate] = useState(0);

  // Site change listener
  useEffect(() => {
    const handleSiteChange = (event: CustomEvent) => {
      const newSiteSlug = event.detail?.siteSlug;
      if (newSiteSlug) {
        setForceUpdate((prev) => prev + 1);
      }
    };

    window.addEventListener("siteChange", handleSiteChange as EventListener);
    return () => {
      window.removeEventListener("siteChange", handleSiteChange as EventListener);
    };
  }, []);

  // Cleanup
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Check events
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

  // Theme calculations
  const hasCategorySelected = selectedCategory !== "all";
  const hasValidCategoryColor =
    hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;
  const brandColor = shouldUseCategoryStyling ? categoryColor : siteColor;

  const backgroundColor = useMemo(() => {
    if (shouldUseCategoryStyling) return brandColor;
    return headerFooterColor || siteColor;
  }, [shouldUseCategoryStyling, brandColor, headerFooterColor, siteColor]);

  const textColor = useMemo(() => {
    if (shouldUseCategoryStyling || !isDarkMode) return "#ffffff";
    return textMain;
  }, [shouldUseCategoryStyling, isDarkMode, textMain]);

  const subTextColor = useMemo(() => {
    if (shouldUseCategoryStyling || !isDarkMode) return "rgba(255,255,255,0.7)";
    return textSub;
  }, [shouldUseCategoryStyling, isDarkMode, textSub]);

  const borderColor = useMemo(() => {
    if (shouldUseCategoryStyling || !isDarkMode) return "rgba(255,255,255,0.1)";
    return borderLine;
  }, [shouldUseCategoryStyling, isDarkMode, borderLine]);

  // Fetch data
  const fetchAboutData = useCallback(
    async (isBackground: boolean = false) => {
      if (!mountedRef.current) return;

      try {
        const result: ApiResponse = await remoteApi.getSettingsData(locale);
        if (!mountedRef.current) return;

        let newData: AboutData | null = null;
        if (result.success && result.data) {
          newData = Array.isArray(result.data) ? result.data[0] : result.data;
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
    [locale]
  );

  // Initial fetch
  useEffect(() => {
    fetchAboutData(false);
  }, [fetchAboutData]);

  // Background updates
  useEffect(() => {
    if (hasLoadedData.current) {
      fetchAboutData(true);
    }
  }, [locale, fetchAboutData]);

  useEffect(() => {
    const unsubscribe = remoteApi.onSiteChange(() => {
      if (hasLoadedData.current) {
        fetchAboutData(true);
      }
    });
    return unsubscribe;
  }, [fetchAboutData]);

  useEffect(() => {
    const handleLanguageChange = () => {
      if (hasLoadedData.current) {
        fetchAboutData(true);
      }
    };
    window.addEventListener("languageChange", handleLanguageChange);
    return () => {
      window.removeEventListener("languageChange", handleLanguageChange);
    };
  }, [fetchAboutData]);

  // Auto-refresh
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && !loading && hasLoadedData.current) {
      const interval = setInterval(() => {
        fetchAboutData(true);
      }, 300000);
      return () => clearInterval(interval);
    }
  }, [fetchAboutData, loading]);

  // Helpers
  const getPlainText = (html: string) => {
    if (!html) return "";
    if (typeof window !== "undefined") {
      const div = document.createElement("div");
      div.innerHTML = html;
      return div.textContent || div.innerText || "";
    }
    return html.replace(/<[^>]*>/g, "");
  };

  const getDescription = () => {
    if (aboutData?.aboutus) {
      const plainText = getPlainText(aboutData.aboutus);
      const paragraphs = plainText.split("\n").filter((p) => p.trim());
      if (paragraphs.length > 0) {
        const firstPara = paragraphs[0].trim();
        return firstPara.length > 150 ? firstPara.substring(0, 150) + "..." : firstPara;
      }
      return plainText.substring(0, 150) + "...";
    }
    return t("footer.description");
  };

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
    ]
  );

  const footerKey = useMemo(() => {
    return `${currentSite?.id}-${siteSlug}-${forceUpdate}`;
  }, [currentSite, siteSlug, forceUpdate]);

  const handleBrandClick = () => {
    const homeUrl = getLocalizedHref("/");
    if (typeof window !== "undefined") {
      window.location.href = homeUrl;
    }
  };

  return {
    // State
    aboutData,
    loading,
    hasEvents,
    hasLoadedData: hasLoadedData.current,
    forceUpdate,
    // Theme
    isDarkMode,
    siteColor,
    brandColor,
    backgroundColor,
    textColor,
    subTextColor,
    borderColor,
    shouldUseCategoryStyling,
    // Responsive
    isMobile,
    isSmallMobile,
    // Utils
    t,
    getLocalizedHref,
    getDescription,
    themeForLogo,
    footerKey,
    handleBrandClick,
    siteSlug,
    locale,
  };
}