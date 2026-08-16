// lib/seo.ts
import type { Metadata } from "next";
import {
  WEBSITE_URL,
  DEFAULT_SITE_NAME,
  DEFAULT_DESCRIPTION,
  TWITTER_HANDLER,
  API_URL
} from "@/api/remoteApi";
import { remoteApi } from "@/api/remoteApi";

// ============================================================
// TYPES
// ============================================================

export interface SiteData {
  siteName: string;
  subtitle: string;
  description: string;
  keywords: string[];
  twitterHandle: string;
  logo: string;
  favicon: string;
  ogImage: string;
  siteColor?: string;
}

export interface AboutResponse {
  id: number;
  site_name: string;
  site_slug: string;
  is_active: number;
  is_default: number;
  site_color?: string;
  navigation?: string;
  name?: string;
  slug?: string;
  subtitle?: string;
  tagline?: string;
  description?: string;
  meta_description?: string;
  meta_keywords?: string | string[];
  twitter?: string;
  twitter_handle?: string;
  logo?: string;
  logo_url?: string;
  favicon?: string;
  favicon_url?: string;
  website_image?: string;
  og_image?: string;
  color?: string;
  locale?: string;
  about_title?: string;
  about_content?: string;
  mission?: string;
  vision?: string;
  values?: string[];
  team?: any[];
  [key: string]: any;
}

// ============================================================
// CACHE FOR DYNAMIC DATA
// ============================================================

let cachedAllSites: AboutResponse[] | null = null;
let cachedSiteData: Record<string, SiteData> = {};
let lastCacheUpdate: number = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache TTL
let cachedLocales: string[] | null = null;
let cachedLanguages: any[] | null = null;

// ============================================================
// API HELPER FUNCTIONS
// ============================================================

const APP_URL = API_URL;

// lib/seo.ts - Update the fetchAPI function
async function fetchAPI<T>(endpoint: string): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    // ✅ Ensure no double slashes
    const baseUrl = APP_URL.replace(/\/+$/, '');
    const url = `${baseUrl}${endpoint}`;
    console.log(`🌐 Fetching: ${url}`);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      next: { revalidate: 60 },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(`⚠️ API returned ${response.status} for ${endpoint}`);
      return null;
    }

    const result = await response.json();
    
    // Handle the response format from /api/settings
    if (result && result.success === true && Array.isArray(result.data)) {
      return result.data as T;
    }

    if (Array.isArray(result)) {
      return result as T;
    }

    if (result && result.data) {
      return result.data as T;
    }

    return result as T;
  } catch (error) {
    clearTimeout(timeoutId);
    console.warn(`⚠️ API fetch error for ${endpoint}:`, error);
    return null;
  }
}

// ============================================================
// CORE API FUNCTIONS
// ============================================================

/**
 * Fetch settings data from /api/settings
 */
async function fetchSettingsData(siteSlug?: string): Promise<AboutResponse[]> {
  const endpoint = siteSlug ? `/api/settings?site=${siteSlug}` : "/api/settings";
  console.log(`🔄 Fetching settings data from: ${endpoint}`);

  const data = await fetchAPI<AboutResponse[]>(endpoint);
  
  if (!data || !Array.isArray(data)) {
    console.warn(`⚠️ No valid data returned from ${endpoint}`);
    return [];
  }

  console.log(`✅ Fetched ${data.length} site(s) from settings API`);
  return data;
}

/**
 * Fetch all sites from the settings endpoint
 */
async function fetchAllSitesFromAPI(): Promise<AboutResponse[]> {
  if (cachedAllSites !== null && Date.now() - lastCacheUpdate < CACHE_TTL) {
    console.log(`📦 Using cached sites (${cachedAllSites.length} sites)`);
    return cachedAllSites;
  }

  const data = await fetchSettingsData();
  
  if (data && data.length > 0) {
    cachedAllSites = data;
    lastCacheUpdate = Date.now();
    console.log(`✅ Cached ${data.length} sites`);
    return data;
  }
  
  if (cachedAllSites !== null) {
    console.log(`⚠️ Using expired cached sites as fallback (${cachedAllSites.length} sites)`);
    return cachedAllSites;
  }
  
  console.warn('⚠️ No sites available');
  return [];
}

/**
 * Fetch a specific site by slug from settings endpoint
 */
async function fetchSiteBySlugFromAPI(siteSlug: string): Promise<AboutResponse | null> {
  console.log(`🔄 Fetching site "${siteSlug}" from settings API...`);

  const allSites = await fetchAllSitesFromAPI();

  if (!allSites || allSites.length === 0) {
    console.warn(`⚠️ No sites available to search for "${siteSlug}"`);
    return null;
  }

  let foundSite: AboutResponse | undefined;

  for (const site of allSites) {
    const siteSlugMatch = site.site_slug === siteSlug;
    const nameSlugMatch = site.site_name?.toLowerCase().replace(/\s+/g, '-') === siteSlug;
    const idMatch = String(site.id) === siteSlug;

    if (siteSlugMatch || nameSlugMatch || idMatch) {
      foundSite = site;
      console.log(`✅ Found matching site: ${site.site_name}`);
      break;
    }
  }

  if (!foundSite) {
    console.warn(`⚠️ Site "${siteSlug}" not found`);
    return null;
  }

  return foundSite;
}

// ============================================================
// MAPPING FUNCTIONS
// ============================================================

function mapSettingsToSiteData(site: AboutResponse): SiteData {
  const subtitle = 
    site.subtitle || 
    site.tagline || 
    (site as any).sub_title || 
    (site as any).subtitle_text || 
    (site as any).site_subtitle || 
    "";

  let twitterHandle = site.twitter || site.twitter_handle || "";
  if (twitterHandle) {
    twitterHandle = twitterHandle
      .replace("https://twitter.com/", "")
      .replace("https://www.twitter.com/", "")
      .replace("http://twitter.com/", "")
      .replace("http://www.twitter.com/", "")
      .replace(/^@/, "");
  }

  const description = 
    site.meta_description || 
    site.description || 
    site.about_content || 
    (site as any).about_description ||
    DEFAULT_DESCRIPTION;

  let keywords: string[] = [];
  if (site.meta_keywords) {
    if (typeof site.meta_keywords === "string") {
      keywords = site.meta_keywords
        .split(",")
        .map((k: string) => k.trim())
        .filter(Boolean);
    } else if (Array.isArray(site.meta_keywords)) {
      keywords = site.meta_keywords;
    }
  }

  if (keywords.length === 0 && site.site_name) {
    keywords = [site.site_name, 'technology', 'solutions', 'innovation'];
  }

  const logo = site.logo || site.logo_url || "";
  const favicon = site.favicon || site.favicon_url || "";
  const ogImage = site.website_image || site.og_image || site.logo || "";
  const siteColor = site.site_color || site.color || "#0f3860";

  return {
    siteName: site.site_name || site.name || DEFAULT_SITE_NAME,
    subtitle: subtitle,
    description: description,
    keywords: keywords,
    twitterHandle: twitterHandle,
    logo: logo,
    favicon: favicon,
    ogImage: ogImage,
    siteColor: siteColor,
  };
}

// ============================================================
// TITLE HELPERS
// ============================================================

export function getBaseSiteTitle(siteName: string, subtitle?: string): string {
  const name = siteName || DEFAULT_SITE_NAME;

  if (subtitle && subtitle.trim() !== "" && subtitle !== name) {
    return `${name} | ${subtitle}`;
  }
  return name;
}

export function generatePageTitle(
  pageName: string,
  siteName: string,
  subtitle?: string,
): string {
  const name = siteName || DEFAULT_SITE_NAME;
  const baseTitle = getBaseSiteTitle(name, subtitle);

  if (!pageName || pageName === "Home" || pageName === name) {
    return baseTitle;
  }

  return `${pageName} | ${baseTitle}`;
}

export function getDynamicTitle(siteName: string, subtitle: string): string {
  return getBaseSiteTitle(siteName, subtitle);
}

export function getSiteDynamicTitle(
  siteName: string,
  subtitle: string,
): string {
  return getBaseSiteTitle(siteName, subtitle);
}

export function getSitePageTitle(
  siteName: string,
  subtitle: string,
  pageName: string,
): string {
  return generatePageTitle(pageName, siteName, subtitle);
}

// ============================================================
// PUBLIC FUNCTIONS
// ============================================================

/**
 * Get all sites - Fetches from /api/settings
 */
export async function getSites(): Promise<AboutResponse[]> {
  try {
    const sites = await fetchAllSitesFromAPI();
    return Array.isArray(sites) ? sites : [];
  } catch (error) {
    console.error("❌ Failed to fetch sites:", error);
    return [];
  }
}

/**
 * Get locales - Now properly fetches from /api/languages
 * This matches your Laravel backend and remoteApi.ts
 */
export async function getLocales(): Promise<string[]> {
  // Return cached locales if available
  if (cachedLocales !== null && Date.now() - lastCacheUpdate < CACHE_TTL) {
    console.log(`📦 Using cached locales: ${cachedLocales}`);
    return cachedLocales;
  }

  try {
    // Use the remoteApi to get languages (consistent with your app)
    const languages = await remoteApi.getActiveLanguages();
    
    if (languages && Array.isArray(languages) && languages.length > 0) {
      // Extract language codes from the languages array
      const locales = languages
        .map((lang: any) => lang.code)
        .filter(Boolean);
      
      console.log(`📋 Fetched ${locales.length} locales from /api/languages:`, locales);
      cachedLocales = locales;
      lastCacheUpdate = Date.now();
      return locales;
    }

    // Fallback: Try to get locales from sites
    const sites = await getSites();
    if (sites && Array.isArray(sites) && sites.length > 0) {
      const localeSet = new Set<string>();
      for (const site of sites) {
        if (site.locale) {
          localeSet.add(site.locale);
        }
        // Check site_slug for locale hints
        if (site.site_slug) {
          const parts = site.site_slug.split('-');
          if (parts.length > 1 && parts[0].length === 2) {
            localeSet.add(parts[0]);
          }
        }
      }
      
      const locales = Array.from(localeSet);
      if (locales.length > 0) {
        console.log(`📋 Extracted ${locales.length} locales from sites:`, locales);
        cachedLocales = locales;
        lastCacheUpdate = Date.now();
        return locales;
      }
    }

    // Default fallback - use languages from remoteApi if available
    const defaultLanguages = await remoteApi.getActiveLanguages();
    if (defaultLanguages && defaultLanguages.length > 0) {
      const locales = defaultLanguages.map((l: any) => l.code).filter(Boolean);
      if (locales.length > 0) {
        console.log(`📋 Using ${locales.length} active languages as locales:`, locales);
        cachedLocales = locales;
        lastCacheUpdate = Date.now();
        return locales;
      }
    }

    // Ultimate fallback - based on your actual supported languages
    console.warn('⚠️ No locales found, using default: ["en", "fr"]');
    return ['en', 'fr']; // Update this with your actual supported languages
  } catch (error) {
    console.error('❌ Failed to fetch locales:', error);
    // Try to get from remoteApi as fallback
    try {
      const languages = await remoteApi.getActiveLanguages();
      const locales = languages.map((l: any) => l.code).filter(Boolean);
      if (locales.length > 0) {
        return locales;
      }
    } catch (e) {
      console.error('❌ Failed to get languages from remoteApi:', e);
    }
    return ['en', 'fr']; // Update this with your actual supported languages
  }
}

/**
 * Get all languages - Using remoteApi for consistency
 */
export async function getLanguages(): Promise<any[]> {
  if (cachedLanguages !== null && Date.now() - lastCacheUpdate < CACHE_TTL) {
    return cachedLanguages;
  }

  try {
    const languages = await remoteApi.getActiveLanguages();
    cachedLanguages = languages;
    lastCacheUpdate = Date.now();
    return languages || [];
  } catch (error) {
    console.error('❌ Failed to fetch languages:', error);
    return [];
  }
}

/**
 * Get default language
 */
export async function getDefaultLanguage(): Promise<string> {
  try {
    const defaultLang = await remoteApi.getDefaultLanguage();
    return defaultLang?.code || 'en';
  } catch (error) {
    console.error('❌ Failed to get default language:', error);
    return 'en';
  }
}

/**
 * Get default site data
 */
export async function getSiteData(): Promise<SiteData> {
  try {
    const sites = await fetchAllSitesFromAPI();
    const defaultSite = sites.find((site: AboutResponse) => site.is_default === 1) || sites[0];

    if (!defaultSite) {
      console.warn("⚠️ No default site found, using fallback");
      return {
        siteName: DEFAULT_SITE_NAME,
        subtitle: "",
        description: DEFAULT_DESCRIPTION,
        keywords: ["technology", "solutions"],
        twitterHandle: "",
        logo: "",
        favicon: "",
        ogImage: "",
        siteColor: "#0f3860",
      };
    }

    return mapSettingsToSiteData(defaultSite);
  } catch (error) {
    console.error("❌ Failed to fetch default site data:", error);
    return {
      siteName: DEFAULT_SITE_NAME,
      subtitle: "",
      description: DEFAULT_DESCRIPTION,
      keywords: ["technology", "solutions"],
      twitterHandle: "",
      logo: "",
      favicon: "",
      ogImage: "",
      siteColor: "#0f3860",
    };
  }
}

/**
 * Get site data for a specific site
 */
export async function getSiteDataForSite(siteSlug: string): Promise<SiteData> {
  try {
    console.log(`🔍 Getting site data for slug: "${siteSlug}"`);

    if (cachedSiteData[siteSlug] && Date.now() - lastCacheUpdate < CACHE_TTL) {
      console.log(`📦 Using cached data for "${siteSlug}"`);
      return cachedSiteData[siteSlug];
    }

    const site = await fetchSiteBySlugFromAPI(siteSlug);

    if (!site) {
      console.warn(`⚠️ Site "${siteSlug}" not found, using default data`);
      return {
        siteName: siteSlug.charAt(0).toUpperCase() + siteSlug.slice(1),
        subtitle: "",
        description: DEFAULT_DESCRIPTION,
        keywords: ["technology", "solutions"],
        twitterHandle: "",
        logo: "",
        favicon: "",
        ogImage: "",
        siteColor: "#0f3860",
      };
    }

    const data = mapSettingsToSiteData(site);
    cachedSiteData[siteSlug] = data;
    lastCacheUpdate = Date.now();

    return data;
  } catch (error) {
    console.error(`❌ Failed to fetch site data for "${siteSlug}":`, error);

    if (cachedSiteData[siteSlug]) {
      console.warn(`⚠️ Using cached data for "${siteSlug}" as fallback`);
      return cachedSiteData[siteSlug];
    }

    return {
      siteName: siteSlug.charAt(0).toUpperCase() + siteSlug.slice(1),
      subtitle: "",
      description: DEFAULT_DESCRIPTION,
      keywords: ["technology", "solutions"],
      twitterHandle: "",
      logo: "",
      favicon: "",
      ogImage: "",
      siteColor: "#0f3860",
    };
  }
}

/**
 * Get site data for a specific site by ID
 */
export async function getSiteDataForSiteId(siteId: number): Promise<SiteData> {
  try {
    const sites = await fetchAllSitesFromAPI();

    let foundSite: AboutResponse | undefined;

    for (const site of sites) {
      if (site.id === siteId || (site as any).site_id === siteId) {
        foundSite = site;
        break;
      }
    }

    if (!foundSite) {
      console.warn(`⚠️ Site with ID ${siteId} not found, using fallback`);
      return {
        siteName: "Site",
        subtitle: "",
        description: DEFAULT_DESCRIPTION,
        keywords: ["technology", "solutions"],
        twitterHandle: "",
        logo: "",
        favicon: "",
        ogImage: "",
        siteColor: "#0f3860",
      };
    }

    return mapSettingsToSiteData(foundSite);
  } catch (error) {
    console.error(`❌ Failed to fetch site data for ID ${siteId}:`, error);
    return {
      siteName: "Site",
      subtitle: "",
      description: DEFAULT_DESCRIPTION,
      keywords: ["technology", "solutions"],
      twitterHandle: "",
      logo: "",
      favicon: "",
      ogImage: "",
      siteColor: "#0f3860",
    };
  }
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

export function getOpenGraphLocale(locale: string): string {
  const parts = locale.split("-");
  const language = parts[0] || locale;
  const country = parts[1] || language.toUpperCase();
  return `${language}_${country}`;
}

export function getAlternateLocales(
  locale: string,
  siteUrl: string,
  supportedLocales: string[],
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const lang of supportedLocales) {
    if (lang !== locale) {
      languages[lang] = `${siteUrl}/${lang}`;
    }
  }
  return languages;
}

// ============================================================
// METADATA FUNCTIONS
// ============================================================

export async function getDefaultMetadata(): Promise<Metadata> {
  try {
    const siteData = await getSiteData();
    const {
      siteName,
      subtitle,
      description,
      keywords,
      twitterHandle,
      favicon,
      ogImage,
      siteColor,
    } = siteData;

    const iconUrl = favicon || '/favicon.ico';
    const ogImageUrl = ogImage || '/og-image.jpg';
    const baseTitle = getBaseSiteTitle(siteName, subtitle);

    return {
      metadataBase: new URL(WEBSITE_URL),
      title: baseTitle,
      description: description,
      keywords: keywords,
      applicationName: siteName,
      generator: "Next.js",
      creator: siteName,
      publisher: siteName,
      authors: [
        {
          name: siteName,
          url: WEBSITE_URL,
        },
      ],
      referrer: "origin-when-cross-origin",
      alternates: {
        canonical: WEBSITE_URL,
      },
      formatDetection: {
        email: false,
        address: false,
        telephone: false,
      },
      robots: {
        index: true,
        follow: true,
        nocache: false,
        googleBot: {
          index: true,
          follow: true,
          noimageindex: false,
          "max-image-preview": "large",
          "max-video-preview": -1,
          "max-snippet": -1,
        },
      },
      openGraph: {
        title: baseTitle,
        description: description,
        url: WEBSITE_URL,
        siteName: siteName,
        locale: "en_GM",
        type: "website",
        images: [
          {
            url: ogImageUrl,
            width: 1200,
            height: 630,
            alt: siteName,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: baseTitle,
        description: description,
        creator: twitterHandle ? `@${twitterHandle}` : TWITTER_HANDLER,
        images: [ogImageUrl],
      },
      appleWebApp: {
        capable: true,
        title: siteName,
        statusBarStyle: "default",
      },
      icons: {
        icon: [
          {
            url: iconUrl,
          },
          {
            url: iconUrl,
            sizes: "192x192",
            type: "image/png",
          },
          {
            url: iconUrl,
            sizes: "512x512",
            type: "image/png",
          },
        ],
        shortcut: iconUrl,
        apple: [
          {
            url: iconUrl,
            sizes: "180x180",
            type: "image/png",
          },
        ],
      },
      manifest: `${WEBSITE_URL}site.webmanifest`,
      category: "Technology",
      verification: {},
      other: {
        "geo.region": "GM",
        "geo.country": "The Gambia",
        "geo.placename": "Banjul",
      },
    };
  } catch (error) {
    console.error("❌ Failed to get default metadata:", error);
    return {
      title: DEFAULT_SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      robots: {
        index: true,
        follow: true,
      },
    };
  }
}

/**
 * Create page metadata with site-specific data
 */
export async function createPageMetadata({
  title,
  description,
  image,
  path = "",
  keywords = [],
  locale = "en",
  supportedLocales = [],
  ogTitle,
  ogDescription,
  ogUrl,
  ogSiteName,
  ogLocale,
  ogType = "website",
  ogImage,
  siteSlug,
}: {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  keywords?: string[];
  locale?: string;
  supportedLocales?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  ogSiteName?: string;
  ogLocale?: string;
  ogType?:
    | "website"
    | "article"
    | "profile"
    | "book"
    | "music.song"
    | "music.album"
    | "music.playlist"
    | "music.radio_station"
    | "video.movie"
    | "video.episode"
    | "video.tv_show"
    | "video.other";
  ogImage?: string;
  siteSlug?: string;
}): Promise<Metadata> {
  let siteData: SiteData;

  if (siteSlug) {
    siteData = await getSiteDataForSite(siteSlug);
  } else {
    siteData = await getSiteData();
  }

  const siteUrl = WEBSITE_URL;
  const {
    siteName,
    subtitle,
    description: defaultDescription,
    keywords: defaultKeywords,
    twitterHandle,
    ogImage: siteOgImage,
    siteColor,
  } = siteData;

  const imageUrl =
    ogImage || image || siteOgImage || `${WEBSITE_URL}og-image.jpg`;

  const pageTitle = ogTitle || title;
  const finalTitle = generatePageTitle(pageTitle, siteName, subtitle);

  const finalDescription = ogDescription || description || defaultDescription;
  const combinedKeywords = [...defaultKeywords, ...keywords];

  // Get actual supported locales if not provided
  let actualSupportedLocales = supportedLocales;
  if (!actualSupportedLocales || actualSupportedLocales.length === 0) {
    actualSupportedLocales = await getLocales();
  }

  const fullPath = locale && locale !== "en" ? `${locale}${path}` : path;
  const canonicalUrl = siteSlug
    ? `${siteUrl}${locale}/${siteSlug}${path}`
    : `${siteUrl}${fullPath}`;

  const ogLocaleFinal = ogLocale || getOpenGraphLocale(locale);

  const alternateLocales =
    actualSupportedLocales.length > 0
      ? getAlternateLocales(locale, siteUrl, actualSupportedLocales)
      : {};

  const alternateOgLocales = actualSupportedLocales
    .filter((lang) => lang !== locale)
    .map((lang) => getOpenGraphLocale(lang));

  return {
    metadataBase: new URL(siteUrl),
    title: finalTitle,
    description: finalDescription,
    keywords: combinedKeywords.length > 0 ? combinedKeywords : undefined,
    applicationName: siteName,
    alternates: {
      canonical: canonicalUrl,
      languages:
        Object.keys(alternateLocales).length > 0 ? alternateLocales : undefined,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: ogUrl || canonicalUrl,
      siteName: ogSiteName || siteName,
      locale: ogLocaleFinal,
      type: ogType,
      alternateLocale:
        alternateOgLocales.length > 0 ? alternateOgLocales : undefined,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [imageUrl],
      ...(twitterHandle && { creator: `@${twitterHandle}` }),
      ...(twitterHandle && { site: `@${twitterHandle}` }),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-video-preview": -1,
        "max-snippet": -1,
      },
    },
  };
}

/**
 * Create page metadata with pre-fetched site data
 */
export async function createPageMetadataWithSiteData({
  title,
  description,
  image,
  path = "",
  keywords = [],
  locale = "en",
  supportedLocales = [],
  ogTitle,
  ogDescription,
  ogUrl,
  ogSiteName,
  ogLocale,
  ogType = "website",
  ogImage,
  siteData,
}: {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  keywords?: string[];
  locale?: string;
  supportedLocales?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  ogSiteName?: string;
  ogLocale?: string;
  ogType?:
    | "website"
    | "article"
    | "profile"
    | "book"
    | "music.song"
    | "music.album"
    | "music.playlist"
    | "music.radio_station"
    | "video.movie"
    | "video.episode"
    | "video.tv_show"
    | "video.other";
  ogImage?: string;
  siteData: SiteData;
}): Promise<Metadata> {
  const siteUrl = WEBSITE_URL;
  const {
    siteName,
    subtitle,
    description: defaultDescription,
    keywords: defaultKeywords,
    twitterHandle,
    ogImage: siteOgImage,
    siteColor,
  } = siteData;

  const imageUrl =
    ogImage || image || siteOgImage || `${WEBSITE_URL}og-image.jpg`;

  const pageTitle = ogTitle || title;
  const finalTitle = generatePageTitle(pageTitle, siteName, subtitle);

  const finalDescription = ogDescription || description || defaultDescription;
  const combinedKeywords = [...defaultKeywords, ...keywords];

  // Get actual supported locales if not provided
  let actualSupportedLocales = supportedLocales;
  if (!actualSupportedLocales || actualSupportedLocales.length === 0) {
    actualSupportedLocales = await getLocales();
  }

  const fullPath = locale && locale !== "en" ? `${locale}${path}` : path;
  const canonicalUrl = `${siteUrl}${fullPath}`;

  const ogLocaleFinal = ogLocale || getOpenGraphLocale(locale);

  const alternateLocales =
    actualSupportedLocales.length > 0
      ? getAlternateLocales(locale, siteUrl, actualSupportedLocales)
      : {};

  const alternateOgLocales = actualSupportedLocales
    .filter((lang) => lang !== locale)
    .map((lang) => getOpenGraphLocale(lang));

  return {
    metadataBase: new URL(siteUrl),
    title: finalTitle,
    description: finalDescription,
    keywords: combinedKeywords.length > 0 ? combinedKeywords : undefined,
    applicationName: siteName,
    alternates: {
      canonical: canonicalUrl,
      languages:
        Object.keys(alternateLocales).length > 0 ? alternateLocales : undefined,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: ogUrl || canonicalUrl,
      siteName: ogSiteName || siteName,
      locale: ogLocaleFinal,
      type: ogType,
      alternateLocale:
        alternateOgLocales.length > 0 ? alternateOgLocales : undefined,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [imageUrl],
      ...(twitterHandle && { creator: `@${twitterHandle}` }),
      ...(twitterHandle && { site: `@${twitterHandle}` }),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-video-preview": -1,
        "max-snippet": -1,
      },
    },
  };
}

export function isValidMetadata(metadata: any): metadata is Metadata {
  return metadata && typeof metadata === "object" && "title" in metadata;
}

export async function getSafeMetadata(
  metadataFn: () => Promise<Metadata>,
): Promise<Metadata> {
  try {
    return await metadataFn();
  } catch (error) {
    console.error("Failed to generate metadata:", error);
    return {
      title: "Default Title",
      description: "Default Description",
      robots: {
        index: true,
        follow: true,
      },
    };
  }
}

// ============================================================
// CACHE MANAGEMENT
// ============================================================

export function clearCache(): void {
  cachedAllSites = null;
  cachedSiteData = {};
  cachedLocales = null;
  cachedLanguages = null;
  lastCacheUpdate = 0;
  console.log("🗑️ SEO cache cleared");
}

export function getCacheStats(): {
  allSites: number;
  siteData: number;
  locales: number;
  languages: number;
  lastUpdate: number;
} {
  return {
    allSites: cachedAllSites?.length || 0,
    siteData: Object.keys(cachedSiteData).length,
    locales: cachedLocales?.length || 0,
    languages: cachedLanguages?.length || 0,
    lastUpdate: lastCacheUpdate,
  };
}

// ============================================================
// CONTEXT INTEGRATION HELPERS
// ============================================================

export function getSiteDataFromContext(contextData: any): SiteData {
  if (!contextData) {
    return {
      siteName: DEFAULT_SITE_NAME,
      subtitle: "",
      description: DEFAULT_DESCRIPTION,
      keywords: [],
      twitterHandle: "",
      logo: "",
      favicon: "",
      ogImage: "",
      siteColor: "#0f3860",
    };
  }

  const aboutData = contextData.aboutData || {};

  return {
    siteName: aboutData.name || aboutData.site_name || DEFAULT_SITE_NAME,
    subtitle: aboutData.subtitle || aboutData.tagline || "",
    description:
      aboutData.meta_description ||
      aboutData.description ||
      DEFAULT_DESCRIPTION,
    keywords: aboutData.meta_keywords
      ? typeof aboutData.meta_keywords === "string"
        ? aboutData.meta_keywords
            .split(",")
            .map((k: string) => k.trim())
            .filter(Boolean)
        : aboutData.meta_keywords
      : [],
    twitterHandle: aboutData.twitter || aboutData.twitter_handle || "",
    logo: aboutData.logo || aboutData.logo_url || "",
    favicon: aboutData.favicon || aboutData.favicon_url || "",
    ogImage:
      aboutData.website_image || aboutData.og_image || aboutData.logo || "",
    siteColor: aboutData.site_color || aboutData.color || "#0f3860",
  };
}

/**
 * Create page metadata using data from the DataContext
 */
export function createMetadataFromContext({
  title,
  description,
  image,
  path = "",
  keywords = [],
  contextData,
}: {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  keywords?: string[];
  contextData: any;
}): Metadata {
  const siteData = getSiteDataFromContext(contextData);
  const { siteName, subtitle } = siteData;

  const finalTitle = generatePageTitle(title, siteName, subtitle);
  const finalDescription =
    description || siteData.description || DEFAULT_DESCRIPTION;
  const imageUrl = image || siteData.ogImage || `${WEBSITE_URL}og-image.jpg`;
  const combinedKeywords = [...siteData.keywords, ...keywords];

  return {
    metadataBase: new URL(WEBSITE_URL),
    title: finalTitle,
    description: finalDescription,
    keywords: combinedKeywords.length > 0 ? combinedKeywords : undefined,
    applicationName: siteName,
    alternates: {
      canonical: path ? `${WEBSITE_URL}${path}` : WEBSITE_URL,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: path ? `${WEBSITE_URL}${path}` : WEBSITE_URL,
      siteName: siteName,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [imageUrl],
      ...(siteData.twitterHandle && { creator: `@${siteData.twitterHandle}` }),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-video-preview": -1,
        "max-snippet": -1,
      },
    },
  };
}