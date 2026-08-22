// lib/seo.ts
import type { Metadata } from "next";
import {
  WEBSITE_URL,
  TWITTER_HANDLER,
  API_URL
} from "@/api/remoteApi";
import { remoteApi } from "@/api/remoteApi";

// ============================================================
// FALLBACK CONSTANTS - USED WHEN API FAILS
// ============================================================

export const FALLBACK_SITE_NAME = 'ICONTECH';
export const FALLBACK_SUBTITLE = 'Business I.T Solutions';
export const FALLBACK_DESCRIPTION = 'IconTech provides innovative Business I.T Solutions, software development, and technology consulting services in The Gambia.';
export const FALLBACK_KEYWORDS = ['ICONTECH', 'Business IT Solutions', 'software development', 'IT consulting', 'technology services', 'Gambia', 'web development', 'mobile apps', 'enterprise software', 'digital transformation'];
export const FALLBACK_SITE_COLOR = '#0562d2';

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
  site_color?: string; // ✅ Only site_color, no color
  name?: string;
  slug?: string;
  subtitle?: string;
  tagline?: string;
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
  locale?: string;
  aboutus?: string;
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

async function fetchAPI<T>(endpoint: string): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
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
// MAPPING FUNCTIONS - Using API data with FALLBACK
// ============================================================

function mapSettingsToSiteData(site: AboutResponse): SiteData {
  const subtitle = 
    site.subtitle || 
    site.tagline || 
    FALLBACK_SUBTITLE;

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
    site.aboutus || 
    FALLBACK_DESCRIPTION;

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

  if (keywords.length === 0) {
    keywords = [...FALLBACK_KEYWORDS];
  }

  const logo = site.logo || site.logo_url || "";
  const favicon = site.favicon || site.favicon_url || "";
  const ogImage = site.website_image || site.og_image || site.logo || "";
  const siteColor = site.site_color || FALLBACK_SITE_COLOR; // ✅ Only site_color

  return {
    siteName: site.site_name || site.name || FALLBACK_SITE_NAME,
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
// TITLE HELPERS - Using FALLBACK
// ============================================================

export function getDefaultSiteTitle(): string {
  return `${FALLBACK_SITE_NAME} - ${FALLBACK_SUBTITLE}`;
}

export function getBaseSiteTitle(siteName?: string, subtitle?: string): string {
  const name = siteName || FALLBACK_SITE_NAME;
  const cleanSubtitle = subtitle?.trim() || "";

  if (cleanSubtitle && cleanSubtitle !== name) {
    return `${name} - ${cleanSubtitle}`;
  }
  
  if (cleanSubtitle === name) {
    return name;
  }
  
  return name;
}

export function generatePageTitle(
  pageName?: string,
  siteName?: string,
  subtitle?: string,
): string {
  const name = siteName || FALLBACK_SITE_NAME;
  const cleanPageName = pageName?.trim() || "";
  const cleanSubtitle = subtitle?.trim() || "";
  
  if (!cleanPageName || cleanPageName === "Home" || cleanPageName === name) {
    return getBaseSiteTitle(name, cleanSubtitle);
  }
  
  const baseTitle = getBaseSiteTitle(name, cleanSubtitle);
  
  if (baseTitle.includes(cleanPageName)) {
    return baseTitle;
  }
  
  return `${cleanPageName} | ${baseTitle}`;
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

export async function getSites(): Promise<AboutResponse[]> {
  try {
    const sites = await fetchAllSitesFromAPI();
    return Array.isArray(sites) ? sites : [];
  } catch (error) {
    console.error("❌ Failed to fetch sites:", error);
    return [];
  }
}

export async function getLocales(): Promise<string[]> {
  if (cachedLocales !== null && Date.now() - lastCacheUpdate < CACHE_TTL) {
    console.log(`📦 Using cached locales: ${cachedLocales}`);
    return cachedLocales;
  }

  try {
    const languages = await remoteApi.getActiveLanguages();
    
    if (languages && Array.isArray(languages) && languages.length > 0) {
      const locales = languages
        .map((lang: any) => lang.code)
        .filter(Boolean);
      
      console.log(`📋 Fetched ${locales.length} locales from /api/languages:`, locales);
      cachedLocales = locales;
      lastCacheUpdate = Date.now();
      return locales;
    }

    const sites = await getSites();
    if (sites && Array.isArray(sites) && sites.length > 0) {
      const localeSet = new Set<string>();
      for (const site of sites) {
        if (site.locale) {
          localeSet.add(site.locale);
        }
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

    console.warn('⚠️ No locales found, using default: ["en", "fr"]');
    return ['en', 'fr'];
  } catch (error) {
    console.error('❌ Failed to fetch locales:', error);
    try {
      const languages = await remoteApi.getActiveLanguages();
      const locales = languages.map((l: any) => l.code).filter(Boolean);
      if (locales.length > 0) {
        return locales;
      }
    } catch (e) {
      console.error('❌ Failed to get languages from remoteApi:', e);
    }
    return ['en', 'fr'];
  }
}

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

export async function getDefaultLanguage(): Promise<string> {
  try {
    const defaultLang = await remoteApi.getDefaultLanguage();
    return defaultLang?.code || 'en';
  } catch (error) {
    console.error('❌ Failed to get default language:', error);
    return 'en';
  }
}

// ============================================================
// SITE DATA FUNCTIONS - Using FALLBACK
// ============================================================

function getFallbackSiteData(siteSlug?: string): SiteData {
  return {
    siteName: siteSlug ? siteSlug.charAt(0).toUpperCase() + siteSlug.slice(1) : FALLBACK_SITE_NAME,
    subtitle: FALLBACK_SUBTITLE,
    description: FALLBACK_DESCRIPTION,
    keywords: [...FALLBACK_KEYWORDS],
    twitterHandle: "",
    logo: "",
    favicon: "",
    ogImage: "",
    siteColor: FALLBACK_SITE_COLOR,
  };
}

export async function getSiteData(): Promise<SiteData> {
  try {
    const sites = await fetchAllSitesFromAPI();
    const defaultSite = sites.find((site: AboutResponse) => site.is_default === 1) || sites[0];

    if (!defaultSite) {
      console.warn("⚠️ No default site found, using fallback");
      return getFallbackSiteData();
    }

    return mapSettingsToSiteData(defaultSite);
  } catch (error) {
    console.error("❌ Failed to fetch default site data:", error);
    return getFallbackSiteData();
  }
}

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
      const fallbackData = getFallbackSiteData(siteSlug);
      cachedSiteData[siteSlug] = fallbackData;
      return fallbackData;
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

    return getFallbackSiteData(siteSlug);
  }
}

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
      return getFallbackSiteData();
    }

    return mapSettingsToSiteData(foundSite);
  } catch (error) {
    console.error(`❌ Failed to fetch site data for ID ${siteId}:`, error);
    return getFallbackSiteData();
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
// METADATA FUNCTIONS - Using FALLBACK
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
    console.error("❌ Failed to get default metadata, using fallback:", error);
    return {
      metadataBase: new URL(WEBSITE_URL),
      title: getDefaultSiteTitle(),
      description: FALLBACK_DESCRIPTION,
      keywords: FALLBACK_KEYWORDS,
      applicationName: FALLBACK_SITE_NAME,
      generator: "Next.js",
      creator: FALLBACK_SITE_NAME,
      publisher: FALLBACK_SITE_NAME,
      authors: [
        {
          name: FALLBACK_SITE_NAME,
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
        title: getDefaultSiteTitle(),
        description: FALLBACK_DESCRIPTION,
        url: WEBSITE_URL,
        siteName: FALLBACK_SITE_NAME,
        locale: "en_GM",
        type: "website",
        images: [
          {
            url: '/og-image.jpg',
            width: 1200,
            height: 630,
            alt: FALLBACK_SITE_NAME,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: getDefaultSiteTitle(),
        description: FALLBACK_DESCRIPTION,
        creator: TWITTER_HANDLER,
        images: ['/og-image.jpg'],
      },
      appleWebApp: {
        capable: true,
        title: FALLBACK_SITE_NAME,
        statusBarStyle: "default",
      },
      icons: {
        icon: [
          {
            url: '/favicon.ico',
          },
          {
            url: '/favicon.ico',
            sizes: "192x192",
            type: "image/png",
          },
          {
            url: '/favicon.ico',
            sizes: "512x512",
            type: "image/png",
          },
        ],
        shortcut: '/favicon.ico',
        apple: [
          {
            url: '/favicon.ico',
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
  try {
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
  } catch (error) {
    console.error('❌ Error creating page metadata, using fallback:', error);
    const fallbackTitle = title || getDefaultSiteTitle();
    return {
      metadataBase: new URL(WEBSITE_URL),
      title: fallbackTitle,
      description: description || FALLBACK_DESCRIPTION,
      keywords: [...FALLBACK_KEYWORDS, ...keywords],
      alternates: {
        canonical: `${WEBSITE_URL}${path || ''}`,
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
      openGraph: {
        title: fallbackTitle,
        description: description || FALLBACK_DESCRIPTION,
        url: `${WEBSITE_URL}${path || ''}`,
        siteName: FALLBACK_SITE_NAME,
        locale: ogLocale || getOpenGraphLocale(locale || 'en'),
        type: ogType || 'website',
        images: [
          {
            url: ogImage || image || '/og-image.jpg',
            width: 1200,
            height: 630,
            alt: fallbackTitle,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: fallbackTitle,
        description: description || FALLBACK_DESCRIPTION,
        images: [ogImage || image || '/og-image.jpg'],
        creator: TWITTER_HANDLER,
        site: TWITTER_HANDLER,
      },
    };
  }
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
      metadataBase: new URL(WEBSITE_URL),
      title: getDefaultSiteTitle(),
      description: FALLBACK_DESCRIPTION,
      robots: {
        index: true,
        follow: true,
      },
      openGraph: {
        title: getDefaultSiteTitle(),
        description: FALLBACK_DESCRIPTION,
        url: WEBSITE_URL,
        type: 'website',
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
// CONTEXT INTEGRATION HELPERS - Using FALLBACK
// ============================================================

export function getSiteDataFromContext(contextData: any): SiteData {
  if (!contextData) {
    return getFallbackSiteData();
  }

  const aboutData = contextData.aboutData || {};

  return {
    siteName: aboutData.name || aboutData.site_name || FALLBACK_SITE_NAME,
    subtitle: aboutData.subtitle || aboutData.tagline || FALLBACK_SUBTITLE,
    description:
      aboutData.meta_description ||
      aboutData.description ||
      FALLBACK_DESCRIPTION,
    keywords: aboutData.meta_keywords
      ? typeof aboutData.meta_keywords === "string"
        ? aboutData.meta_keywords
            .split(",")
            .map((k: string) => k.trim())
            .filter(Boolean)
        : aboutData.meta_keywords
      : [...FALLBACK_KEYWORDS],
    twitterHandle: aboutData.twitter || aboutData.twitter_handle || "",
    logo: aboutData.logo || aboutData.logo_url || "",
    favicon: aboutData.favicon || aboutData.favicon_url || "",
    ogImage:
      aboutData.website_image || aboutData.og_image || aboutData.logo || "",
    siteColor: aboutData.site_color || FALLBACK_SITE_COLOR, // ✅ Only site_color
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

  const finalTitle = generatePageTitle(title, siteName, subtitle) || getDefaultSiteTitle();
  const finalDescription =
    description || siteData.description || FALLBACK_DESCRIPTION;
  const imageUrl = image || siteData.ogImage || `${WEBSITE_URL}og-image.jpg`;
  const combinedKeywords = [...siteData.keywords, ...keywords];

  return {
    metadataBase: new URL(WEBSITE_URL),
    title: finalTitle,
    description: finalDescription,
    keywords: combinedKeywords.length > 0 ? combinedKeywords : undefined,
    applicationName: siteName || FALLBACK_SITE_NAME,
    alternates: {
      canonical: path ? `${WEBSITE_URL}${path}` : WEBSITE_URL,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: path ? `${WEBSITE_URL}${path}` : WEBSITE_URL,
      siteName: siteName || FALLBACK_SITE_NAME,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: siteName || FALLBACK_SITE_NAME,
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