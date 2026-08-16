// utils/urlUtils.ts
import { Locale } from '@/context/LanguageContext';
import { getSupportedLocales, getDefaultLocale } from '@/lib/locales';

// Cache for locale codes to avoid repeated async calls
let cachedLocaleCodes: string[] | null = null;
let cachedLocaleSet: Set<string> | null = null;

/**
 * Get cached locale codes
 */
const getCachedLocaleCodes = async (): Promise<Set<string>> => {
  if (cachedLocaleSet) {
    return cachedLocaleSet;
  }
  
  const supported = await getSupportedLocales();
  cachedLocaleCodes = supported;
  cachedLocaleSet = new Set(supported);
  return cachedLocaleSet;
};

/**
 * Check if a string is a valid locale
 */
export const isValidLocale = async (locale: string): Promise<boolean> => {
  const supported = await getSupportedLocales();
  return supported.includes(locale);
};

/**
 * Validate and sanitize a locale
 */
export const validateLocale = async (locale: string): Promise<string> => {
  const supported = await getSupportedLocales();
  if (supported.includes(locale)) {
    return locale;
  }
  return await getDefaultLocale();
};

/**
 * Check if a slug conflicts with a locale code
 */
export const isLocaleConflict = async (slug: string): Promise<boolean> => {
  const localeSet = await getCachedLocaleCodes();
  return localeSet.has(slug);
};

/**
 * Sanitize a slug and ensure it doesn't conflict with locale codes
 */
export const sanitizeSlugWithLocaleCheck = async (slug: string): Promise<string> => {
  if (!slug) return 'uncategorized';
  
  const sanitized = sanitizeSlug(slug);
  
  if (await isLocaleConflict(sanitized)) {
    return `${sanitized}-cat`;
  }
  
  return sanitized;
};

// ============================================================
// ✅ NEW: URL Functions with Site Slug Support
// ============================================================

/**
 * Get a post URL with site slug support
 * Priority: full_link > site_slug from post > provided siteSlug
 */
export const getPostUrlWithSite = (
  post: any,
  locale: Locale = 'en',
  siteSlug: string = 'default'
): string => {
  // Priority 1: Use full_link from API (already includes site_slug)
  if (post?.full_link) {
    let link = post.full_link;
    if (!link.startsWith('/')) {
      link = '/' + link;
    }
    return link;
  }
  
  if (!post) return `/${locale}/${siteSlug}/listings`;
  
  // Priority 2: Use site_slug from post data
  const postSiteSlug = post.site_slug || siteSlug;
  
  // Get category slug
  const categorySlug = post.category_slug || 
                       post._category?.slug || 
                       post.categories?.[0]?.slug || 
                       post.categorySlug ||
                       'uncategorized';
  
  // Get tag slug
  const tagSlug = post.tag_slug || 
                  post.tags?.[0]?.slug || 
                  post.tagSlug ||
                  'general';
  
  // Get post slug
  const postSlug = post.slug || `post-${post.id}`;
  
  return `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
};

/**
 * Get the URL for the home page with site slug
 */
export const getHomeUrl = (locale: Locale = 'en', siteSlug: string = 'default'): string => {
  return `/${locale}/${siteSlug}/`;
};

/**
 * Get the URL for listings page with site slug
 */
export const getListingsUrl = (locale: Locale = 'en', siteSlug: string = 'default'): string => {
  return `/${locale}/${siteSlug}/listings`;
};

/**
 * Get the URL for about page with site slug
 */
export const getAboutUrl = (locale: Locale = 'en', siteSlug: string = 'default'): string => {
  return `/${locale}/${siteSlug}/about`;
};

/**
 * Get the URL for contact page with site slug
 */
export const getContactUrl = (locale: Locale = 'en', siteSlug: string = 'default'): string => {
  return `/${locale}/${siteSlug}/contact`;
};

/**
 * Get the URL for a category with site slug
 */
export const getCategoryUrlWithSite = (
  category: any,
  locale: Locale = 'en',
  siteSlug: string = 'default'
): string => {
  if (!category) return `/${locale}/${siteSlug}/listings`;
  
  const slug = category.slug || slugify(category.name || 'uncategorized');
  const sanitizedSlug = sanitizeSlug(slug);
  
  return `/${locale}/${siteSlug}/category/${sanitizedSlug}`;
};

/**
 * Get the URL for a tag with site slug
 */
export const getTagUrlWithSite = (
  tag: any,
  locale: Locale = 'en',
  siteSlug: string = 'default'
): string => {
  if (!tag) return `/${locale}/${siteSlug}/listings`;
  
  const slug = tag.slug || slugify(tag.name || 'uncategorized');
  const sanitizedSlug = sanitizeSlug(slug);
  
  return `/${locale}/${siteSlug}/tag/${sanitizedSlug}`;
};

/**
 * Build a URL with query parameters and site slug
 */
export const buildUrlWithSite = (
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>,
  locale: Locale = 'en',
  siteSlug: string = 'default'
): string => {
  const cleanPath = path.startsWith('/') ? path : '/' + path;
  let url = `/${locale}/${siteSlug}${cleanPath}`;
  
  if (params) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }
  
  return url.replace(/\/+/g, '/');
};

// ============================================================
// DEPRECATED FUNCTIONS (kept for backward compatibility)
// ============================================================

/**
 * @deprecated Use getPostUrlWithSite() instead
 */
export const getPostUrl = (post: any, locale: Locale = 'en'): string => {
  return getPostUrlWithSite(post, locale);
};

/**
 * @deprecated Use getCategoryUrlWithSite() instead
 */
export const getCategoryUrl = (category: any, locale: Locale = 'en'): string => {
  if (!category) return `/${locale}/listings`;
  const slug = category.slug || slugify(category.name || 'uncategorized');
  const sanitizedSlug = sanitizeSlug(slug);
  return `/${locale}/category/${sanitizedSlug}`;
};

/**
 * @deprecated Use getTagUrlWithSite() instead
 */
export const getTagUrl = (tag: any, locale: Locale = 'en'): string => {
  if (!tag) return `/${locale}/listings`;
  const slug = tag.slug || slugify(tag.name || 'uncategorized');
  const sanitizedSlug = sanitizeSlug(slug);
  return `/${locale}/tag/${sanitizedSlug}`;
};

/**
 * @deprecated Use buildUrlWithSite() instead
 */
export const buildUrl = (
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>,
  locale: Locale = 'en'
): string => {
  return buildUrlWithSite(path, params, locale);
};

/**
 * Extract category slug from post with multiple fallbacks
 */
export const getCategorySlug = (post: any): string => {
  if (!post) return 'uncategorized';
  
  if (post.category_slug) {
    return post.category_slug;
  }
  
  if (post._category?.slug) {
    return post._category.slug;
  }
  
  if (post.categories && post.categories.length > 0) {
    return post.categories[0].slug || 'uncategorized';
  }
  
  if (post.categorySlug) {
    return post.categorySlug;
  }
  
  if (post.category?.slug) {
    return post.category.slug;
  }
  
  if (post.categoryName) {
    return post.categoryName.toLowerCase().replace(/\s+/g, '-');
  }
  
  return 'uncategorized';
};

/**
 * Extract tag slug from post with multiple fallbacks
 */
export const getTagSlug = (post: any): string => {
  if (!post) return 'uncategorized';
  
  if (post.tag_slug) {
    return post.tag_slug;
  }
  
  if (post.tags && post.tags.length > 0) {
    return post.tags[0].slug || 'uncategorized';
  }
  
  if (post.tagSlug) {
    return post.tagSlug;
  }
  
  if (post.tagName) {
    return post.tagName.toLowerCase().replace(/\s+/g, '-');
  }
  
  return 'uncategorized';
};

/**
 * Extract post slug with fallback to ID
 */
export const getPostSlug = (post: any): string => {
  if (!post) return 'unknown';
  
  if (post.slug) {
    return post.slug;
  }
  
  if (post.id) {
    return String(post.id);
  }
  
  if (post.title) {
    return sanitizeSlug(post.title);
  }
  
  return 'unknown';
};

/**
 * Sanitize a slug by removing special characters and spaces
 */
export const sanitizeSlug = (slug: string): string => {
  if (!slug) return 'uncategorized';
  
  return slug
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

/**
 * Get the localized path for a given path
 */
export const getLocalizedPath = (path: string, locale: Locale = 'en'): string => {
  if (!path) return `/${locale}`;
  
  const cleanPath = removeLocaleFromPath(path);
  const localizedPath = `/${locale}${cleanPath}`;
  
  return localizedPath.replace(/\/+/g, '/');
};

/**
 * Remove locale prefix from a path
 */
export const removeLocaleFromPath = (path: string): string => {
  if (!path) return '';
  
  const segments = path.split('/').filter(Boolean);
  
  if (segments.length > 0 && /^[a-z]{2,3}$/.test(segments[0])) {
    return '/' + segments.slice(1).join('/');
  }
  
  return path.startsWith('/') ? path : '/' + path;
};

/**
 * Check if a path has a locale prefix
 */
export const hasLocalePrefix = (path: string): boolean => {
  if (!path) return false;
  
  const segments = path.split('/').filter(Boolean);
  
  if (segments.length === 0) return false;
  
  return /^[a-z]{2,3}$/.test(segments[0]);
};

/**
 * Get the current locale from a path
 */
export const getLocaleFromPath = (path: string): Locale | null => {
  if (!path) return null;
  
  const segments = path.split('/').filter(Boolean);
  
  if (segments.length === 0) return null;
  
  const first = segments[0];
  
  if (/^[a-z]{2,3}$/.test(first)) {
    return first as Locale;
  }
  
  return null;
};

/**
 * Shuffle an array (Fisher-Yates algorithm)
 */
export const shuffleArray = <T>(array: T[]): T[] => {
  if (!array || array.length === 0) return [];
  
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Get a safe slug from a string
 */
export const slugify = (text: string): string => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

/**
 * Get a truncated slug for URLs (max 50 chars)
 */
export const getTruncatedSlug = (slug: string, maxLength: number = 50): string => {
  if (!slug) return '';
  
  if (slug.length <= maxLength) return slug;
  
  const truncated = slug.substring(0, maxLength);
  const lastHyphen = truncated.lastIndexOf('-');
  
  if (lastHyphen > 0) {
    return truncated.substring(0, lastHyphen);
  }
  
  return truncated;
};

/**
 * Get a listings search URL with site slug
 */
export const getListingSearchUrlWithSite = (
  locale: Locale = 'en',
  siteSlug: string = 'default',
  filters?: {
    category?: string | number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    tags?: number[];
  }
): string => {
  let url = `/${locale}/${siteSlug}/listings`;
  
  if (filters) {
    const params = new URLSearchParams();
    
    if (filters.category) {
      params.append('category', String(filters.category));
    }
    
    if (filters.search) {
      params.append('search', filters.search);
    }
    
    if (filters.minPrice) {
      params.append('minPrice', String(filters.minPrice));
    }
    
    if (filters.maxPrice) {
      params.append('maxPrice', String(filters.maxPrice));
    }
    
    if (filters.location) {
      params.append('location', filters.location);
    }
    
    if (filters.tags && filters.tags.length > 0) {
      params.append('tags', filters.tags.join(','));
    }
    
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }
  
  return url;
};

/**
 * @deprecated Use getListingSearchUrlWithSite() instead
 */
export const getListingSearchUrl = (
  locale: Locale = 'en',
  filters?: {
    category?: string | number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    tags?: number[];
  }
): string => {
  return getListingSearchUrlWithSite(locale, 'default', filters);
};

/**
 * Format currency with locale support
 */
export const formatCurrency = (value: number | null | undefined, locale: Locale = 'en'): string => {
  if (!value && value !== 0) return 'Price not available';
  
  const currencyMap: Record<string, string> = {
    en: 'GMD',
    fr: 'GMD',
    es: 'GMD',
    de: 'GMD',
    it: 'GMD',
    pt: 'GMD',
    nl: 'GMD',
    ru: 'GMD',
    zh: 'GMD',
    ja: 'GMD',
    ar: 'GMD',
  };
  
  const currency = currencyMap[locale] || 'GMD';
  const formattedNumber = Number(value).toLocaleString(locale);
  return `${currency} ${formattedNumber}`;
};

/**
 * Get all supported locales (async)
 */
export const getSupportedLocalesAsync = async (): Promise<string[]> => {
  return await getSupportedLocales();
};

/**
 * Get the default locale (async)
 */
export const getDefaultLocaleAsync = async (): Promise<string> => {
  return await getDefaultLocale();
};

/**
 * Check if a site slug is valid
 */
export const isValidSiteSlug = (slug: string): boolean => {
  if (!slug) return false;
  return /^[a-z0-9-]+$/.test(slug) && slug.length > 0 && slug.length <= 50;
};

/**
 * Normalize a site slug
 */
export const normalizeSiteSlug = (slug: string): string => {
  if (!slug) return 'default';
  return slug
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export default {
  // New functions with site slug
  getPostUrlWithSite,
  getHomeUrl,
  getListingsUrl,
  getAboutUrl,
  getContactUrl,
  getCategoryUrlWithSite,
  getTagUrlWithSite,
  buildUrlWithSite,
  getListingSearchUrlWithSite,
  isValidSiteSlug,
  normalizeSiteSlug,
  
  // Deprecated functions (backward compatibility)
  getPostUrl,
  getCategorySlug,
  getTagSlug,
  getPostSlug,
  sanitizeSlug,
  getLocalizedPath,
  removeLocaleFromPath,
  hasLocalePrefix,
  getLocaleFromPath,
  buildUrl,
  shuffleArray,
  slugify,
  getTruncatedSlug,
  getCategoryUrl,
  getTagUrl,
  getListingSearchUrl,
  formatCurrency,
  isValidLocale,
  validateLocale,
  getSupportedLocalesAsync,
  getDefaultLocaleAsync,
  isLocaleConflict,
  sanitizeSlugWithLocaleCheck,
};