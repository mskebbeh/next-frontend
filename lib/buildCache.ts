// lib/buildCache.ts
import { remoteApi } from '@/api/remoteApi';
import fs from 'fs';
import path from 'path';

// ============================================================
// FILE-BASED BUILD CACHE - Persists across all workers
// ============================================================

const CACHE_FILE = path.join(process.cwd(), '.build-cache.json');
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CacheData {
  sites: any[] | null;
  locales: string[] | null;
  aboutData: any | null;
  siteData: {
    siteName: string;
    subtitle: string;
    description: string;
    keywords: string[];
    twitterHandle: string;
    logo: string;
    favicon: string;
    ogImage: string;
  } | null;
  timestamp: number;
}

let memoryCache: CacheData | null = null;
let isInitializing = false;
let initPromise: Promise<void> | null = null;

// ============================================================
// FILE CACHE HELPERS
// ============================================================

function readCacheFromFile(): CacheData | null {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const content = fs.readFileSync(CACHE_FILE, 'utf-8');
      const data = JSON.parse(content);
      const now = Date.now();
      if (data.timestamp && (now - data.timestamp) < CACHE_TTL) {
        return data;
      }
    }
  } catch (error) {
    // Cache file doesn't exist or is corrupted
  }
  return null;
}

function writeCacheToFile(data: CacheData): void {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Failed to write cache file:', error);
  }
}

function isCacheValid(cache: CacheData | null): boolean {
  if (!cache) return false;
  const now = Date.now();
  return cache.sites !== null && (now - cache.timestamp) < CACHE_TTL;
}

// ============================================================
// DEFAULT FALLBACK DATA - Minimal fallback when API fails
// ============================================================
function getDefaultCacheData(): CacheData {
  return {
    sites: [],
    locales: ['en'],
    aboutData: null,
    siteData: {
      siteName: 'Default Site',
      subtitle: '',
      description: 'Technology solutions provider',
      keywords: ['technology', 'solutions', 'innovation'],
      twitterHandle: '',
      logo: '',
      favicon: '',
      ogImage: '',
    },
    timestamp: Date.now(),
  };
}

// ============================================================
// INITIALIZE CACHE - Fetches all data ONCE
// ============================================================
async function initializeCache(): Promise<void> {
  if (memoryCache && isCacheValid(memoryCache)) {
    console.log('📦 Build cache already initialized and valid (memory)');
    return;
  }

  const fileCache = readCacheFromFile();
  if (fileCache && isCacheValid(fileCache)) {
    console.log('📦 Build cache loaded from file');
    memoryCache = fileCache;
    return;
  }

  if (isInitializing) {
    console.log('⏳ Build cache already initializing, waiting...');
    if (initPromise) {
      await initPromise;
    }
    return;
  }

  isInitializing = true;
  initPromise = (async () => {
    console.log('🚀 Initializing build cache...');
    const startTime = Date.now();

    try {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('API request timeout')), 10000);
      });

      // ✅ Use getSettingsData instead of getSites
      const fetchPromise = Promise.all([
        remoteApi.getSettingsData().catch(() => ({ success: false, data: [] })),
        remoteApi.getLanguages().catch(() => []),
      ]);

      const [settingsData, locales] = await Promise.race([
        fetchPromise,
        timeoutPromise,
      ]) as [any, any[]];

      // ✅ Extract sites from settings data
      const sitesFromSettings = settingsData?.data || [];
      
      // Process sites
      const processedSites = sitesFromSettings.map((site: any) => ({
        ...site,
        site_slug: site.site_slug || 
                   site.slug || 
                   site.site_name?.toLowerCase().replace(/\s+/g, '-') || 
                   'default'
      }));

      // If no sites, use empty array (will trigger fallbacks elsewhere)
      if (processedSites.length === 0) {
        console.warn('⚠️ No sites from settings API');
      }

      // Process locales
      const processedLocales = (locales || [])
        .filter((lang: any) => lang.is_active === 1 || lang.is_active === true)
        .map((lang: any) => lang.code)
        .filter(Boolean);

      if (processedLocales.length === 0) {
        console.warn('⚠️ No locales from API, using default ["en"]');
        processedLocales.push('en');
      }

      // Process about data - get the default site from settings
      const defaultSite = processedSites.find((s: any) => s.is_default === 1) || processedSites[0];
      const aboutDataItem = defaultSite || null;

      // Build siteData from the default site
      const siteData = {
        siteName: aboutDataItem?.name || aboutDataItem?.site_name || 'Default Site',
        subtitle: aboutDataItem?.subtitle || '',
        description: aboutDataItem?.meta_description || aboutDataItem?.description || 'Technology solutions provider',
        keywords: aboutDataItem?.meta_keywords 
          ? typeof aboutDataItem.meta_keywords === 'string'
            ? aboutDataItem.meta_keywords.split(',').map((k: string) => k.trim())
            : aboutDataItem.meta_keywords
          : ['technology', 'solutions', 'innovation'],
        twitterHandle: aboutDataItem?.twitter 
          ? aboutDataItem.twitter.replace('https://twitter.com/', '').replace('https://www.twitter.com/', '').replace('@', '')
          : '',
        logo: aboutDataItem?.logo || '',
        favicon: aboutDataItem?.favicon || '',
        ogImage: aboutDataItem?.website_image || aboutDataItem?.og_image || '',
      };

      memoryCache = {
        sites: processedSites,
        locales: processedLocales.length > 0 ? processedLocales : ['en'],
        aboutData: aboutDataItem,
        siteData: siteData,
        timestamp: Date.now(),
      };

      writeCacheToFile(memoryCache);

      const siteCount = memoryCache?.sites?.length || 0;
      const localeCount = memoryCache?.locales?.length || 0;
      console.log(`✅ Build cache initialized in ${Date.now() - startTime}ms`);
      console.log(`📋 Sites: ${siteCount}, Locales: ${localeCount}`);
    } catch (error) {
      console.error('❌ Failed to initialize build cache:', error);
      
      memoryCache = getDefaultCacheData();
      writeCacheToFile(memoryCache);
    } finally {
      isInitializing = false;
      initPromise = null;
    }
  })();

  await initPromise;
}

// ============================================================
// PUBLIC FUNCTIONS - NO API CALLS!
// ============================================================

export async function getCachedSites() {
  if (memoryCache && isCacheValid(memoryCache)) {
    const sites = memoryCache.sites || [];
    return JSON.parse(JSON.stringify(sites));
  }

  const fileCache = readCacheFromFile();
  if (fileCache && isCacheValid(fileCache)) {
    memoryCache = fileCache;
    const sites = fileCache.sites || [];
    return JSON.parse(JSON.stringify(sites));
  }

  if (!memoryCache || !isCacheValid(memoryCache)) {
    await initializeCache();
  }
  const sites = memoryCache?.sites || [];
  return JSON.parse(JSON.stringify(sites));
}

export async function getCachedLocales() {
  if (memoryCache && isCacheValid(memoryCache)) {
    const locales = memoryCache.locales || ['en'];
    return JSON.parse(JSON.stringify(locales));
  }

  const fileCache = readCacheFromFile();
  if (fileCache && isCacheValid(fileCache)) {
    memoryCache = fileCache;
    const locales = fileCache.locales || ['en'];
    return JSON.parse(JSON.stringify(locales));
  }

  if (!memoryCache || !isCacheValid(memoryCache)) {
    await initializeCache();
  }
  const locales = memoryCache?.locales || ['en'];
  return JSON.parse(JSON.stringify(locales));
}

export async function getCachedSiteData() {
  if (memoryCache && isCacheValid(memoryCache)) {
    return memoryCache.siteData || getDefaultCacheData().siteData;
  }

  const fileCache = readCacheFromFile();
  if (fileCache && isCacheValid(fileCache)) {
    memoryCache = fileCache;
    return fileCache.siteData || getDefaultCacheData().siteData;
  }

  if (!memoryCache || !isCacheValid(memoryCache)) {
    await initializeCache();
  }
  return memoryCache?.siteData || getDefaultCacheData().siteData;
}

export async function getCachedAboutData() {
  if (!memoryCache || !isCacheValid(memoryCache)) {
    await initializeCache();
  }
  return memoryCache?.aboutData || null;
}

export function isCacheReady(): boolean {
  return memoryCache !== null && isCacheValid(memoryCache);
}

export function clearBuildCache(): void {
  memoryCache = null;
  isInitializing = false;
  initPromise = null;
  try {
    if (fs.existsSync(CACHE_FILE)) {
      fs.unlinkSync(CACHE_FILE);
    }
  } catch (error) {
    // Ignore
  }
}