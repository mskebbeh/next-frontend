import { remoteApi, API_URL } from "@/api/remoteApi";
import { Locale } from '@/context/LanguageContext';

type InfoData = {
  id: number;
  logo: string;
  name: string;
  subtitle: string;
  website_image: string;
  aboutus: string;
  years_in_operation: number;
  footer: string;
  location: string;
  phone: string;
  email: string;
  address: string;
  facebook: string | null;
  twitter: string | null;
  instagram: string | null;
  tiktok: string | null;
  whatsapp_number: string;
  meta_keywords: string;
  meta_description: string;
};

type ApiResponse = {
  success: boolean;
  data: InfoData[];
};

const isDev = process.env.NODE_ENV === 'development';
const CACHE_DURATION = isDev ? 0 : 3600000;

let cachedData: Record<string, InfoData | null> = {};
let cacheTime: Record<string, number> = {};

let globalLocale: Locale = 'en';
let translationFn: ((key: string, params?: Record<string, string | number>) => string) | null = null;

export const setTranslationFn = (t: (key: string, params?: Record<string, string | number>) => string): void => {
  translationFn = t;
};

export const setGlobalLocale = (locale: Locale): void => {
  globalLocale = locale;
};

const getCurrentLocale = (): Locale => {
  return globalLocale || 'en';
};

const getTranslation = (key: string, params?: Record<string, string | number>): string => {
  if (!translationFn) {
    console.warn(`Translation function not set for key: ${key}`);
    return key;
  }
  
  try {
    const result = translationFn(key, params);
    return result || key;
  } catch (error) {
    console.error(`Translation failed for key: ${key}`, error);
    return key;
  }
};

export async function getSettingsData(locale?: Locale): Promise<InfoData | null> {
  const currentLocale = locale || getCurrentLocale();
  const now = Date.now();
  const cacheKey = currentLocale;
  
  if (!isDev && cachedData[cacheKey] && now - cacheTime[cacheKey] < CACHE_DURATION) {
    return cachedData[cacheKey];
  }

  try {
    const result: ApiResponse = await remoteApi.getSettingsData(currentLocale);
    
    if (result.success && result.data && result.data.length > 0) {
      if (!isDev) {
        cachedData[cacheKey] = result.data[0];
        cacheTime[cacheKey] = now;
      }
      return result.data[0];
    }
    
    // Try English fallback if requested locale failed
    if (currentLocale !== 'en') {
      console.warn(`⚠️ About data not found for locale: ${currentLocale}, trying English fallback`);
      const fallbackResult: ApiResponse = await remoteApi.getSettingsData('en');
      if (fallbackResult.success && fallbackResult.data && fallbackResult.data.length > 0) {
        const fallbackData = fallbackResult.data[0];
        if (!isDev) {
          cachedData[cacheKey] = fallbackData;
          cacheTime[cacheKey] = now;
        }
        return fallbackData;
      }
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching about data for locale ${currentLocale}:`, error);
    
    if (currentLocale !== 'en') {
      try {
        console.warn('⚠️ Fallback to English for about data');
        const fallbackResult: ApiResponse = await remoteApi.getSettingsData('en');
        if (fallbackResult.success && fallbackResult.data && fallbackResult.data.length > 0) {
          return fallbackResult.data[0];
        }
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
      }
    }
    
    return cachedData[cacheKey] || null;
  }
}

export async function getSettingsInfo(locale?: Locale) {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  
  if (!aboutData) {
    console.error('No about data available');
    return null;
  }
  
  let imageUrl = '/og-image.jpg';
  if (aboutData?.website_image) {
    const timestamp = isDev ? `?t=${Date.now()}` : '';
    imageUrl = `${API_URL}storage/settings/${aboutData.website_image}${timestamp}`;
  }
  
  return {
    name: aboutData.name || '',
    subtitle: aboutData.subtitle || '',
    description: aboutData.aboutus || '',
    content: aboutData.aboutus || '',
    image: imageUrl,
    keywords: aboutData.meta_keywords ? aboutData.meta_keywords.split(',').map((k: string) => k.trim()) : [],
    address: aboutData.address || '',
    phone: aboutData.phone || '',
    email: aboutData.email || '',
    whatsapp_number: aboutData.whatsapp_number || '',
    footer: aboutData.footer || '',
    location: aboutData.location || '',
    meta_description: aboutData.meta_description || '',
    meta_keywords: aboutData.meta_keywords || '',
    rawData: aboutData,
    locale: currentLocale,
  };
}

export async function getContactInfo(locale?: Locale) {
  return getSettingsInfo(locale);
}

export async function getLocalizedFooter(locale?: Locale): Promise<string> {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  return aboutData?.footer || getTranslation('contact.footer');
}

export async function getLocalizedAboutContent(locale?: Locale): Promise<string> {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  return aboutData?.aboutus || getTranslation('about.content');
}

export async function getLocalizedAddress(locale?: Locale): Promise<string> {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  return aboutData?.address || getTranslation('contact.address');
}

export async function getLocalizedMetaDescription(locale?: Locale): Promise<string> {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  return aboutData?.meta_description || getTranslation('contact.meta_description');
}

export async function getLocalizedMetaKeywords(locale?: Locale): Promise<string[]> {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  const keywords = aboutData?.meta_keywords || getTranslation('contact.meta_keywords');
  return keywords ? keywords.split(',').map((k: string) => k.trim()) : [];
}

export async function getAboutPageData(locale?: Locale) {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  const info = await getSettingsInfo(currentLocale);
  
  if (!aboutData || !info) {
    console.error('No about data available for page');
    return null;
  }
  
  return {
    ...info,
    title: getTranslation('about.title'),
    metaTitle: aboutData.meta_description || '',
    metaDescription: aboutData.meta_description || '',
    keywords: info.keywords,
    yearsInOperation: aboutData.years_in_operation || 0,
    logo: aboutData.logo ? `${API_URL}storage/settings/${aboutData.logo}` : null,
    websiteImage: aboutData.website_image ? `${API_URL}storage/settings/${aboutData.website_image}` : null,
    displayName: aboutData.name || '',
    displayContent: aboutData.aboutus || '',
  };
}

export async function getContactPageData(locale?: Locale) {
  const currentLocale = locale || getCurrentLocale();
  const info = await getSettingsInfo(currentLocale);
  const aboutData = await getSettingsData(currentLocale);
  
  if (!aboutData || !info) {
    console.error('No contact data available');
    return null;
  }
  
  return {
    ...info,
    title: getTranslation('contact.page_title'),
    metaTitle: aboutData.meta_description || '',
    metaDescription: aboutData.meta_description || '',
    keywords: info.keywords,
    pageTitle: getTranslation('contact.page_title'),
    pageSubtitle: getTranslation('contact.page_subtitle'),
    displayPhone: aboutData.phone || '',
    displayEmail: aboutData.email || '',
    displayAddress: aboutData.address || '',
    displayFooter: aboutData.footer || '',
    displayWhatsApp: aboutData.whatsapp_number || '',
  };
}

export function clearInfoCache(locale?: Locale) {
  if (locale) {
    cachedData[locale] = null;
    cacheTime[locale] = 0;
    console.log(`Info cache cleared for locale: ${locale}`);
  } else {
    cachedData = {};
    cacheTime = {};
    console.log('All info cache cleared');
  }
}

export async function refreshAboutData(locale?: Locale): Promise<InfoData | null> {
  const currentLocale = locale || getCurrentLocale();
  clearInfoCache(currentLocale);
  return getSettingsData(currentLocale);
}

export async function preloadAboutData() {
  const locales: Locale[] = ['en', 'fr'];
  await Promise.all(locales.map(locale => getSettingsData(locale)));
  console.log('✅ About data preloaded for all locales');
}

export async function getFieldWithFallback<T>(
  field: keyof InfoData,
  locale?: Locale,
  translationKey?: string
): Promise<T | null> {
  const currentLocale = locale || getCurrentLocale();
  const aboutData = await getSettingsData(currentLocale);
  
  if (aboutData && aboutData[field] !== undefined && aboutData[field] !== null && aboutData[field] !== '') {
    return aboutData[field] as T;
  }
  
  if (translationKey) {
    return getTranslation(translationKey) as T;
  }
  
  return null;
}

export default {
  getSettingsData,
  getSettingsInfo,
  getContactInfo,
  getLocalizedFooter,
  getLocalizedAboutContent,
  getLocalizedAddress,
  getLocalizedMetaDescription,
  getLocalizedMetaKeywords,
  getAboutPageData,
  getContactPageData,
  clearInfoCache,
  refreshAboutData,
  preloadAboutData,
  setGlobalLocale,
  getCurrentLocale,
  setTranslationFn,
  getFieldWithFallback,
};