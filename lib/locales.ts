// lib/locales.ts
import { remoteApi } from '@/api/remoteApi';

// Cache for locales
let cachedLocales: string[] | null = null;
let cacheTime: number | null = null;
const CACHE_DURATION = 3600000; // 1 hour in milliseconds

/**
 * Get all supported locales dynamically from the API
 * Caches the result for 1 hour to avoid repeated API calls during build
 */
export async function getSupportedLocales(): Promise<string[]> {
  // Return cached locales if still valid
  if (cachedLocales && cacheTime && Date.now() - cacheTime < CACHE_DURATION) {
    return cachedLocales;
  }

  try {
    // ✅ Use the API's getActiveLanguages method
    const languages = await remoteApi.getActiveLanguages();
    
    if (languages && languages.length > 0) {
      // Extract language codes from the API response
      const codes = languages.map((lang: any) => lang.code).filter(Boolean);
      
      if (codes.length > 0) {
        cachedLocales = codes;
        cacheTime = Date.now();
        console.log(`✅ Fetched ${codes.length} locales from API:`, codes);
        return codes;
      }
    }

    // ✅ If API returns empty, try to get all languages (including inactive)
    const allLanguages = await remoteApi.getLanguages();
    if (allLanguages && allLanguages.length > 0) {
      const codes = allLanguages.map((lang: any) => lang.code).filter(Boolean);
      if (codes.length > 0) {
        cachedLocales = codes;
        cacheTime = Date.now();
        console.log(`✅ Fetched ${codes.length} locales from all languages:`, codes);
        return codes;
      }
    }

    // ✅ If still no locales, try to get default language
    const defaultLang = await remoteApi.getDefaultLanguage();
    if (defaultLang && defaultLang.code) {
      const fallback = [defaultLang.code];
      cachedLocales = fallback;
      cacheTime = Date.now();
      console.log(`ℹ️ Using default language as fallback:`, fallback);
      return fallback;
    }

    // ✅ ABSOLUTE LAST RESORT: Return empty array
    // This ensures we're not hardcoding any locales
    console.warn('⚠️ No locales available from API, returning empty array');
    cachedLocales = [];
    cacheTime = Date.now();
    return [];
  } catch (error) {
    console.error('❌ Error fetching locales from API:', error);
    
    // ✅ Try to get default language as fallback
    try {
      const defaultLang = await remoteApi.getDefaultLanguage();
      if (defaultLang && defaultLang.code) {
        const fallback = [defaultLang.code];
        cachedLocales = fallback;
        cacheTime = Date.now();
        console.log(`ℹ️ Using default language as fallback after error:`, fallback);
        return fallback;
      }
    } catch (e) {
      console.error('Failed to get default language:', e);
    }
    
    // ✅ Return empty array - no hardcoded values
    cachedLocales = [];
    cacheTime = Date.now();
    return [];
  }
}

/**
 * Clear the locales cache (useful for development)
 */
export function clearLocalesCache(): void {
  cachedLocales = null;
  cacheTime = null;
  console.log('🔄 Locales cache cleared');
}

/**
 * Get a locale's metadata by code
 */
export async function getLocaleMetadata(localeCode: string): Promise<any | null> {
  try {
    const languages = await remoteApi.getLanguages();
    return languages.find((lang: any) => lang.code === localeCode) || null;
  } catch (error) {
    console.error(`Error fetching metadata for locale ${localeCode}:`, error);
    return null;
  }
}

/**
 * Check if a locale is supported
 */
export async function isLocaleSupported(localeCode: string): Promise<boolean> {
  const locales = await getSupportedLocales();
  return locales.includes(localeCode);
}

/**
 * Get default locale
 */
export async function getDefaultLocale(): Promise<string> {
  try {
    const defaultLang = await remoteApi.getDefaultLanguage();
    if (defaultLang?.code) {
      return defaultLang.code;
    }
    
    // If no default, get the first supported locale
    const supported = await getSupportedLocales();
    if (supported.length > 0) {
      return supported[0];
    }
    
    // If all else fails, return empty string (will be handled by the app)
    return '';
  } catch (error) {
    console.error('Error fetching default locale:', error);
    
    // Try to get from supported locales
    try {
      const supported = await getSupportedLocales();
      if (supported.length > 0) {
        return supported[0];
      }
    } catch (e) {}
    
    return '';
  }
}

/**
 * Prefetch locales and cache them
 */
export async function prefetchLocales(): Promise<string[]> {
  const locales = await getSupportedLocales();
  
  // Also prefetch language data
  try {
    await remoteApi.getLanguages();
  } catch (e) {
    console.warn('Could not prefetch language data:', e);
  }
  
  return locales;
}

/**
 * Get locales with their full metadata
 */
export async function getLocalesWithMetadata(): Promise<Array<{ code: string; name: string; flag?: string; is_active: boolean }>> {
  try {
    const languages = await remoteApi.getActiveLanguages();
    if (languages && languages.length > 0) {
      return languages;
    }
    return [];
  } catch (error) {
    console.error('Error fetching locales with metadata:', error);
    return [];
  }
}

/**
 * Get locale names mapping
 */
export async function getLocaleNames(): Promise<Record<string, string>> {
  try {
    const languages = await remoteApi.getActiveLanguages();
    const names: Record<string, string> = {};
    languages.forEach((lang: any) => {
      if (lang.code && lang.name) {
        names[lang.code] = lang.name;
      }
    });
    return names;
  } catch (error) {
    console.error('Error fetching locale names:', error);
    return {};
  }
}

/**
 * Get locale flags mapping
 */
export async function getLocaleFlags(): Promise<Record<string, string>> {
  try {
    const languages = await remoteApi.getActiveLanguages();
    const flags: Record<string, string> = {};
    languages.forEach((lang: any) => {
      if (lang.code && lang.flag) {
        flags[lang.code] = lang.flag;
      }
    });
    return flags;
  } catch (error) {
    console.error('Error fetching locale flags:', error);
    return {};
  }
}