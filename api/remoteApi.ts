// app/api/remoteApi.ts
import axios from "axios";
import { getGlobalLocale } from "@/context/LanguageContext";

export const API_URL = "http://api.icontech.gm/";
export const WEBSITE_URL = "https://icontech.gm/";
export const DEFAULT_SITE_NAME = "ICONTECH";
export const DEFAULT_SUBTITLE = "Business I.T Solutions";
export const DEFAULT_DESCRIPTION =
  "Icontech Business I.T Solutions is a leading technology services provider dedicated to empowering businesses with cutting-edge IT solutions.";

export const TWITTER_HANDLER = "@icontech";
export const CACHE_DURATION = 5 * 60 * 1000;

// Simple state
let currentLocale = "en";
let currentSiteId: string = DEFAULT_SITE_NAME;
let siteIdPromise: Promise<string> | null = null;
const siteChangeListeners: ((siteId: string) => void)[] = [];

export const setApiLocale = (locale: string) => {
  currentLocale = locale;
};

export const getApiLocale = () => {
  return getGlobalLocale() || currentLocale;
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (axios.isAxiosError(error)) {
      const url = error.config?.url;
      const status = error.response?.status;
      
      const isWebsites = url?.includes("/api/websites");
      const isSettings404 = status === 404 && url?.includes("/api/settings");
      
      // Skip logging for /api/websites and settings 404s
      if (!isWebsites && !isSettings404) {
        console.error(
          "API Error:",
          error.message,
          status || "N/A",
        );
      }
    }
    return Promise.reject(error);
  },
);

export const getStorageImageUrl = (
  path: string,
  folder: string = "settings",
) => {
  if (!path) return null;
  if (
    path.startsWith("http") ||
    path.startsWith("//") ||
    path.startsWith("/storage")
  )
    return path;
  return `${API_URL}storage/${folder}/${path}`;
};

// Get site ID with proper caching and localStorage support
const getSiteId = async (): Promise<string> => {
  console.log(`🔍 getSiteId called - currentSiteId: ${currentSiteId}`);

  // If we have a current site ID and it's not the default, use it
  if (currentSiteId && currentSiteId !== DEFAULT_SITE_NAME) {
    console.log(`📌 Using current site ID: ${currentSiteId}`);
    return currentSiteId;
  }

  // Check localStorage for saved site
  if (typeof window !== "undefined") {
    const savedSiteName = localStorage.getItem("selectedSiteName");
    const savedSiteId = localStorage.getItem("selectedSiteId");
    console.log(`💾 localStorage: Name=${savedSiteName}, ID=${savedSiteId}`);

    if (savedSiteName) {
      console.log(`📌 Restoring site from localStorage: ${savedSiteName}`);
      currentSiteId = savedSiteName;
      return currentSiteId;
    }
  }

  // If there's a pending promise, wait for it
  if (siteIdPromise) {
    console.log(`⏳ Waiting for pending site ID promise...`);
    return siteIdPromise;
  }

  // Only fetch from API if we don't have a saved site
  siteIdPromise = (async () => {
    try {
      console.log(`🔄 Fetching sites from API...`);
      const { data } = await api.get("/api/websites");
      const sites = data?.data || [];
      console.log(`📋 Got ${sites.length} sites from API`);

      let site = null;

      // Check localStorage again in case it was set while we were fetching
      if (typeof window !== "undefined") {
        const savedSiteName = localStorage.getItem("selectedSiteName");
        if (savedSiteName) {
          site = sites.find((s: any) => s.site_name === savedSiteName);
          if (site) {
            console.log(`✅ Found site by saved name: ${site.site_name}`);
          }
        }
      }

      // If not found, use default
      if (!site) {
        site = sites.find((s: any) => s.is_default === 1) || sites[0];
        console.log(
          `ℹ️ Using default site: ${site?.site_name || DEFAULT_SITE_NAME}`,
        );
      }

      const siteName = site?.site_name || DEFAULT_SITE_NAME;
      currentSiteId = siteName;

      // Save to localStorage
      if (site && typeof window !== "undefined") {
        localStorage.setItem("selectedSiteId", String(site.id));
        localStorage.setItem("selectedSiteName", site.site_name);
        console.log(
          `💾 Saved to localStorage: ID=${site.id}, Name=${site.site_name}`,
        );
      }

      return currentSiteId;
    } catch (error) {
      console.error("❌ Failed to fetch site ID:", error);
      currentSiteId = DEFAULT_SITE_NAME;
      return currentSiteId;
    } finally {
      siteIdPromise = null;
    }
  })();

  return siteIdPromise;
};

// Set site ID and notify listeners
export const setSiteId = (siteId: string) => {
  console.log(`🔄 setSiteId called: ${siteId} (was: ${currentSiteId})`);

  if (currentSiteId !== siteId) {
    currentSiteId = siteId;
    siteIdPromise = null;

    // Save to localStorage if in browser
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedSiteName", siteId);
      console.log(`💾 Saved site name to localStorage: ${siteId}`);
    }

    // Notify all listeners
    console.log(`📢 Notifying ${siteChangeListeners.length} listeners`);
    siteChangeListeners.forEach((fn) => {
      try {
        fn(siteId);
      } catch (error) {
        console.error("Error in site change listener:", error);
      }
    });
  } else {
    console.log(`ℹ️ Site ID already set to: ${siteId}`);
  }
};

// Register site change listeners
export const onSiteChange = (listener: (siteId: string) => void) => {
  siteChangeListeners.push(listener);
  console.log(`👂 Added listener (total: ${siteChangeListeners.length})`);
  return () => {
    const i = siteChangeListeners.indexOf(listener);
    if (i > -1) {
      siteChangeListeners.splice(i, 1);
      console.log(
        `👂 Removed listener (remaining: ${siteChangeListeners.length})`,
      );
    }
  };
};

// Helper for API calls - UPDATED to accept siteSlug parameter
const call = async <T>(
  fn: (siteId: string) => Promise<T>,
  locale: string,
  fallback: T,
  siteSlug?: string, // NEW: Optional site slug to use directly
): Promise<T> => {
  try {
    let siteId = siteSlug || currentSiteId; // Use provided slug or current

    // If no site ID set, try localStorage
    if (!siteId || siteId === DEFAULT_SITE_NAME) {
      if (typeof window !== "undefined") {
        const savedName = localStorage.getItem("selectedSiteName");
        if (savedName) {
          siteId = savedName;
          currentSiteId = siteId;
          console.log(`📌 Using saved site for API: ${siteId}`);
        }
      }
    }

    // If still no site ID, fetch from API
    if (!siteId || siteId === DEFAULT_SITE_NAME) {
      siteId = await getSiteId();
    }

    console.log(`📡 API call with site ID: ${siteId}`);

    try {
      return await fn(siteId);
    } catch (error) {
      // If the call fails with 404 and we have a siteId, try without it
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404 &&
        siteId
      ) {
        console.warn(
          `⚠️ API call failed with site ID "${siteId}", retrying without site filter`,
        );
        try {
          return await fn("");
        } catch (retryError) {
          console.warn(`⚠️ Retry without site also failed, using fallback`);
          return fallback;
        }
      }
      throw error;
    }
  } catch (error) {
    console.error("❌ API call failed:", error);
    return fallback;
  }
};

// Default language
let defaultLang: string = "en";
let langPromise: Promise<string> | null = null;

const getDefaultLang = async (): Promise<string> => {
  if (defaultLang) return defaultLang;
  if (langPromise) return langPromise;

  langPromise = (async () => {
    try {
      const { data } = await api.get("/api/languages");
      const lang = data?.data?.find((l: any) => l.is_default === 1);
      defaultLang = lang?.code || "en";
      return defaultLang;
    } catch {
      defaultLang = "en";
      return defaultLang;
    } finally {
      langPromise = null;
    }
  })();

  return langPromise;
};

export const remoteApi = {
  getSiteId,
  setSiteId,
  onSiteChange,
  clearSiteIdCache: () => {
    console.log(`🧹 Clearing site ID cache`);
    currentSiteId = DEFAULT_SITE_NAME;
    siteIdPromise = null;
  },
  getFreshSiteId: async () => {
    console.log(`🔄 Getting fresh site ID...`);
    currentSiteId = DEFAULT_SITE_NAME;
    siteIdPromise = null;
    return getSiteId();
  },

  getSites: async () => {
    console.log(`📋 Fetching sites...`);
    const { data } = await api.get("/api/websites");
    console.log(`📋 Got ${data?.data?.length || 0} sites`);
    return data?.data || [];
  },

  getSiteColor: async () => {
    try {
      const sites = await remoteApi.getSettingsData();
      let id = currentSiteId;
      if (!id || id === DEFAULT_SITE_NAME) {
        id = await getSiteId();
      }
      const site =
        sites.find((s: any) => s.site_name === id) ||
        sites.find((s: any) => s.is_default === 1) ||
        sites[0];
      return site?.site_color || "#0f3860";
    } catch {
      return "#0f3860";
    }
  },

  getLanguages: async () => {
    const { data } = await api.get("/api/languages");
    const langs = data?.data || [];
    const def = langs.find((l: any) => l.is_default === 1);
    if (def) {
      defaultLang = def.code;
      currentLocale = def.code;
    }
    return langs;
  },

  getActiveLanguages: async () => {
    const langs = await remoteApi.getLanguages();
    return langs.filter((l: any) => l.is_active === 1);
  },

  getDefaultLanguage: async () => {
    const langs = await remoteApi.getLanguages();
    return langs.find((l: any) => l.is_default === 1) || null;
  },

  getLanguageByCode: async (code: string) => {
    const langs = await remoteApi.getLanguages();
    return langs.find((l: any) => l.code === code) || null;
  },

  // UPDATED: getAllPosts now accepts siteSlug parameter
  getAllPosts: async (locale?: string, siteSlug?: string) => {
    const l = locale || currentLocale || (await getDefaultLang());
    return call(
      async (siteId) => {
        const params = new URLSearchParams();
        if (siteId) params.append("site", siteId);
        params.append("locale", l);
        const { data } = await api.get(`/api/all-post?${params.toString()}`);
        return data?.data || [];
      },
      l,
      [],
      siteSlug // Pass the site slug to the call helper
    );
  },

  getSliders: async (locale?: string, siteSlug?: string) => {
    const l = locale || currentLocale || (await getDefaultLang());
    return call(
      async (siteId) => {
        const params = new URLSearchParams();
        if (siteId) params.append("site", siteId);
        params.append("locale", l);
        const { data } = await api.get(`/api/sliders?${params.toString()}`);
        return data?.data || [];
      },
      l,
      [],
      siteSlug
    );
  },

  getSettingsData: async (locale?: string, siteSlug?: string) => {
    const l = locale || currentLocale || (await getDefaultLang());
    return call(
      async (siteId) => {
        const params = new URLSearchParams();
        if (siteId) params.append("site", siteId);
        params.append("locale", l);
        const { data } = await api.get(`/api/settings?${params.toString()}`);
        return data || { success: false, data: [] };
      },
      l,
      { success: false, data: [] },
      siteSlug
    );
  },

  getAllEvents: async (locale?: string, siteSlug?: string) => {
    const l = locale || currentLocale || (await getDefaultLang());
    return call(
      async (siteId) => {
        const params = new URLSearchParams();
        if (siteId) params.append("site", siteId);
        params.append("locale", l);
        const { data } = await api.get(`/api/events?${params.toString()}`);
        return data?.data || [];
      },
      l,
      [],
      siteSlug
    );
  },

  incrementPostView: async (id: number, locale?: string) => {
    const l = locale || currentLocale || (await getDefaultLang());
    try {
      let siteId = currentSiteId;
      if (!siteId || siteId === DEFAULT_SITE_NAME) {
        siteId = await getSiteId();
      }
      const params = new URLSearchParams();
      if (siteId) params.append("site", siteId);
      params.append("locale", l);
      const { data } = await api.post(
        `/api/posts/view/${id}?${params.toString()}`,
      );
      return data;
    } catch {
      return { success: false, message: "Failed", view_count: 0 };
    }
  },
};

export default api;