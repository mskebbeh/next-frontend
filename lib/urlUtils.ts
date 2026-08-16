// lib/urlUtils.ts
import { Post } from '@/types';

interface UrlOptions {
  locale?: string;
  siteSlug?: string;
}

/**
 * 🔥 NEW: Normalize a URL to ensure it has the correct locale and site slug
 * This prevents double locale issues
 */
export const normalizeUrl = (url: string, locale: string, siteSlug: string): string => {
  if (!url) return `/${locale}/${siteSlug}/`;
  
  // Remove leading/trailing slashes and split
  const cleanUrl = url.replace(/^\/+|\/+$/g, '');
  const parts = cleanUrl.split('/').filter(Boolean);
  
  // If empty, return home
  if (parts.length === 0) {
    return `/${locale}/${siteSlug}/`;
  }
  
  // Check if first part is a locale
  const localePattern = /^[a-z]{2}$/;
  const hasLocale = localePattern.test(parts[0]);
  
  // Check if second part is a site slug (if locale exists)
  const hasSiteSlug = hasLocale && parts.length > 1 && 
    !['listings', 'api', 'admin', 'auth', 'contact', 'about', 'privacy', 'terms', 'sitemap'].includes(parts[1]);
  
  let result;
  
  // If we have locale and site slug, ensure they're correct
  if (hasLocale && hasSiteSlug) {
    const rest = parts.slice(2);
    result = '/' + [locale, siteSlug, ...rest].join('/');
  } else if (hasLocale && !hasSiteSlug) {
    // Has locale but no site slug
    const rest = parts.slice(1);
    result = '/' + [locale, siteSlug, ...rest].join('/');
  } else if (!hasLocale && parts.length > 0) {
    // No locale - add both
    // Check if first part might be a site slug
    const firstPart = parts[0];
    const isSiteSlug = !['listings', 'api', 'admin', 'auth', 'contact', 'about', 'privacy', 'terms', 'sitemap'].includes(firstPart);
    
    if (isSiteSlug && parts.length > 1) {
      // First part is site slug, second might be category etc.
      const rest = parts.slice(1);
      result = '/' + [locale, siteSlug, ...rest].join('/');
    } else {
      // First part is something else (like a category)
      result = '/' + [locale, siteSlug, ...parts].join('/');
    }
  } else {
    // Empty or just '/' - go home
    result = `/${locale}/${siteSlug}/`;
  }
  
  // Ensure no double slashes
  result = result.replace(/\/+/g, '/');
  
  // Ensure trailing slash for directories
  if (result.length > 1 && !result.endsWith('/') && !result.includes('?')) {
    // Don't add trailing slash if it has a file extension
    const lastPart = result.split('/').pop() || '';
    if (!lastPart.includes('.')) {
      result += '/';
    }
  }
  
  return result;
};

/**
 * Get the URL for a post with site slug support
 * Priority: full_link > site_slug from post > provided siteSlug
 */
export const getPostUrl = (post: Post, options: UrlOptions = {}): string => {
  const { locale = '', siteSlug = '' } = options;
  
  // Priority 1: Use full_link from API (already includes site_slug and locale)
  if (post.full_link) {
    let link = post.full_link;
    if (!link.startsWith('/')) {
      link = '/' + link;
    }
    
    // If we have locale and siteSlug, normalize the URL
    if (locale && siteSlug) {
      return normalizeUrl(link, locale, siteSlug);
    }
    
    return link;
  }
  
  // Priority 2: Use site_slug from post data
  const postSiteSlug = post.site_slug || siteSlug || 'default';
  
  // Get category slug
  let categorySlug = '';
  
  if (post.category_slug) {
    categorySlug = post.category_slug;
  } else if (post.categorySlug) {
    categorySlug = post.categorySlug;
  } else if (post._category) {
    categorySlug = post._category.slug || '';
  } else if (post.categories && post.categories.length > 0) {
    categorySlug = post.categories[0].slug || '';
  } else if (post.categoryName) {
    categorySlug = post.categoryName.toLowerCase().replace(/\s+/g, '-');
  }
  
  if (!categorySlug) {
    if (post._category?.name) {
      categorySlug = post._category.name.toLowerCase().replace(/\s+/g, '-');
    } else {
      categorySlug = 'vehicles';
    }
  }
  
  // Get tag slug
  let tagSlug = '';
  if (post.tag_slug) {
    tagSlug = post.tag_slug;
  } else if (post.tags && post.tags.length > 0) {
    tagSlug = post.tags[0].slug || 
      (post.tags[0].name ? post.tags[0].name.toLowerCase().replace(/\s+/g, '-') : '');
  }
  
  if (!tagSlug) {
    tagSlug = post.title ? post.title.toLowerCase().replace(/\s+/g, '-').substring(0, 30) : 'general';
  }
  
  // Get post slug
  const postSlug = post.slug || `post-${post.id}`;
  
  // Build URL with locale and site slug
  let url = '';
  if (locale && postSiteSlug) {
    url = `/${locale}/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
  } else if (postSiteSlug) {
    url = `/${postSiteSlug}/${categorySlug}/${tagSlug}/${postSlug}/`;
  } else {
    url = `/${categorySlug}/${tagSlug}/${postSlug}/`;
  }
  
  // Clean up double slashes
  return url.replace(/\/+/g, '/');
};

/**
 * Get the URL for a category page with site slug
 */
export const getCategoryUrl = (categorySlug: string, options: UrlOptions = {}): string => {
  const { locale = '', siteSlug = '' } = options;
  
  if (locale && siteSlug) {
    return `/${locale}/${siteSlug}/listings?category=${categorySlug}`;
  } else if (siteSlug) {
    return `/${siteSlug}/listings?category=${categorySlug}`;
  } else if (locale) {
    return `/${locale}/listings?category=${categorySlug}`;
  }
  return `/listings?category=${categorySlug}`;
};

/**
 * Get the URL for a tag page with site slug
 */
export const getTagUrl = (tagSlug: string, options: UrlOptions = {}): string => {
  const { locale = '', siteSlug = '' } = options;
  
  if (locale && siteSlug) {
    return `/${locale}/${siteSlug}/listings?tag=${tagSlug}`;
  } else if (siteSlug) {
    return `/${siteSlug}/listings?tag=${tagSlug}`;
  } else if (locale) {
    return `/${locale}/listings?tag=${tagSlug}`;
  }
  return `/listings?tag=${tagSlug}`;
};

/**
 * Get the URL for the listings page with site slug
 */
export const getListingsUrl = (options: UrlOptions = {}): string => {
  const { locale = '', siteSlug = '' } = options;
  
  if (locale && siteSlug) {
    return `/${locale}/${siteSlug}/listings`;
  } else if (siteSlug) {
    return `/${siteSlug}/listings`;
  } else if (locale) {
    return `/${locale}/listings`;
  }
  return '/listings';
};

/**
 * Get the URL for the home page with locale and site slug
 */
export const getHomeUrl = (options: UrlOptions = {}): string => {
  const { locale = '', siteSlug = '' } = options;
  
  if (locale && siteSlug) {
    return `/${locale}/${siteSlug}/`;
  } else if (siteSlug) {
    return `/${siteSlug}/`;
  } else if (locale) {
    return `/${locale}/`;
  }
  return '/';
};

// Legacy exports for backward compatibility (without site slug)
export const getPostUrlLegacy = (post: Post): string => {
  let categorySlug = '';
  
  if (post.categorySlug) {
    categorySlug = post.categorySlug;
  } else if (post._category) {
    categorySlug = post._category.slug || '';
  } else if (post.categories && post.categories.length > 0) {
    categorySlug = post.categories[0].slug || '';
  } else if (post.categoryName) {
    categorySlug = post.categoryName.toLowerCase().replace(/\s+/g, '-');
  }
  
  if (!categorySlug) {
    if (post._category?.name) {
      categorySlug = post._category.name.toLowerCase().replace(/\s+/g, '-');
    } else {
      categorySlug = 'vehicles';
    }
  }
  
  let tagSlug = '';
  if (post.tags && post.tags.length > 0) {
    tagSlug = post.tags[0].slug || 
      (post.tags[0].name ? post.tags[0].name.toLowerCase().replace(/\s+/g, '-') : '');
  }
  
  if (!tagSlug) {
    tagSlug = post.title ? post.title.toLowerCase().replace(/\s+/g, '-').substring(0, 30) : 'post';
  }
  
  return `/${categorySlug}/${tagSlug}/${post.slug}`;
};

export const getCategoryUrlLegacy = (categorySlug: string): string => {
  return `/vehicles?category=${categorySlug}`;
};

export const getTagUrlLegacy = (tagSlug: string): string => {
  return `/vehicles?tag=${tagSlug}`;
};