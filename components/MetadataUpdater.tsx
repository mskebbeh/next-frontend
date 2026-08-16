'use client';

import { useEffect, useRef } from 'react';
import { useData } from '@/context/DataContext';
import { useWebsite } from '@/context/WebsiteContext';
import { WEBSITE_URL, DEFAULT_SITE_NAME, getStorageImageUrl } from '@/api/remoteApi';

export function MetadataUpdater() {
  const { currentSite } = useWebsite();
  const { 
    aboutData,
    getSiteName, 
    getFavicon, 
    getSiteDescription,
    getSiteSubtitle,
    getSiteKeywords,
    getTwitterHandle,
    isLoading 
  } = useData();

  const previousSiteIdRef = useRef<number | null>(null);
  const previousSiteNameRef = useRef<string | null>(null);
  const previousAboutDataRef = useRef<any>(null);

  useEffect(() => {
    // Skip if still loading or no site
    if (isLoading || !currentSite) return;

    // Check if site or about data changed
    const siteChanged = previousSiteIdRef.current !== currentSite.id;
    const aboutDataChanged = previousAboutDataRef.current !== aboutData;
    const siteNameChanged = previousSiteNameRef.current !== currentSite.site_name;

    if (!siteChanged && !aboutDataChanged && !siteNameChanged) return;

    // Update refs
    previousSiteIdRef.current = currentSite.id;
    previousSiteNameRef.current = currentSite.site_name;
    previousAboutDataRef.current = aboutData;

    // Get site data with proper fallbacks
    const siteName = getSiteName() || currentSite.site_name || DEFAULT_SITE_NAME;
    
    // Get favicon from aboutData
    let favicon = getFavicon();
    if (favicon && favicon !== '/favicon.ico') {
      // If it's a path, convert to full URL
      favicon = getStorageImageUrl(favicon, 'settings') || favicon;
    }
    // Fallback to the common favicon URL
    if (!favicon || favicon === '/favicon.ico') {
      favicon = `/favicon.ico`;
    }
    
    const description = getSiteDescription() || '';
    const subtitle = getSiteSubtitle() || '';
    const keywords = getSiteKeywords() || [];
    const twitterHandle = getTwitterHandle() || '';

    console.log(`🔄 Updating metadata for site: ${siteName}`);
    console.log(`🖼️ Favicon: ${favicon}`);

    // 1. Update document title
    const title = subtitle ? `${siteName} | ${subtitle}` : siteName;
    document.title = title;

    // 2. Update favicon
    let faviconLink = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (!faviconLink) {
      faviconLink = document.createElement('link');
      faviconLink.rel = 'icon';
      document.head.appendChild(faviconLink);
    }
    faviconLink.href = favicon;

    // Also update shortcut icon
    let shortcutIcon = document.querySelector('link[rel="shortcut icon"]') as HTMLLinkElement;
    if (!shortcutIcon) {
      shortcutIcon = document.createElement('link');
      shortcutIcon.rel = 'shortcut icon';
      document.head.appendChild(shortcutIcon);
    }
    shortcutIcon.href = favicon;

    // 3. Update apple-touch-icon
    let appleIconLink = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement;
    if (!appleIconLink) {
      appleIconLink = document.createElement('link');
      appleIconLink.rel = 'apple-touch-icon';
      document.head.appendChild(appleIconLink);
    }
    appleIconLink.href = favicon;

    // 4. Use static manifest - no need to update, it's static
    // The manifest is served from /manifest.webmanifest

    // 5. Update meta tags
    const metaUpdates = [
      { selector: 'meta[name="description"]', attribute: 'content', value: description },
      { selector: 'meta[property="og:title"]', attribute: 'content', value: title },
      { selector: 'meta[property="og:description"]', attribute: 'content', value: description },
      { selector: 'meta[property="og:site_name"]', attribute: 'content', value: siteName },
      { selector: 'meta[name="twitter:title"]', attribute: 'content', value: title },
      { selector: 'meta[name="twitter:description"]', attribute: 'content', value: description },
      { selector: 'meta[name="application-name"]', attribute: 'content', value: siteName },
    ];

    metaUpdates.forEach(({ selector, attribute, value }) => {
      let meta = document.querySelector(selector) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        if (selector.startsWith('meta[property=')) {
          const property = selector.match(/property="([^"]+)"/)?.[1];
          if (property) meta.setAttribute('property', property);
        } else if (selector.startsWith('meta[name=')) {
          const name = selector.match(/name="([^"]+)"/)?.[1];
          if (name) meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute(attribute, value);
    });

    // 6. Update keywords
    let keywordsMeta = document.querySelector('meta[name="keywords"]') as HTMLMetaElement;
    if (!keywordsMeta) {
      keywordsMeta = document.createElement('meta');
      keywordsMeta.setAttribute('name', 'keywords');
      document.head.appendChild(keywordsMeta);
    }
    keywordsMeta.setAttribute('content', keywords.join(', '));

    // 7. Update Twitter creator
    if (twitterHandle) {
      let twitterCreator = document.querySelector('meta[name="twitter:creator"]') as HTMLMetaElement;
      if (!twitterCreator) {
        twitterCreator = document.createElement('meta');
        twitterCreator.setAttribute('name', 'twitter:creator');
        document.head.appendChild(twitterCreator);
      }
      twitterCreator.setAttribute('content', `@${twitterHandle}`);
    }

    // 8. Update Open Graph image
    const ogImage = aboutData?.og_image || `${WEBSITE_URL}/og-image.jpg`;
    let ogImageMeta = document.querySelector('meta[property="og:image"]') as HTMLMetaElement;
    if (!ogImageMeta) {
      ogImageMeta = document.createElement('meta');
      ogImageMeta.setAttribute('property', 'og:image');
      document.head.appendChild(ogImageMeta);
    }
    ogImageMeta.setAttribute('content', ogImage);

    // 9. Update Twitter image
    let twitterImageMeta = document.querySelector('meta[name="twitter:image"]') as HTMLMetaElement;
    if (!twitterImageMeta) {
      twitterImageMeta = document.createElement('meta');
      twitterImageMeta.setAttribute('name', 'twitter:image');
      document.head.appendChild(twitterImageMeta);
    }
    twitterImageMeta.setAttribute('content', ogImage);

    // 10. Update theme-color
    let themeColorMeta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta');
      themeColorMeta.setAttribute('name', 'theme-color');
      document.head.appendChild(themeColorMeta);
    }
    themeColorMeta.setAttribute('content', aboutData?.theme_color || '#0562d2');

  }, [currentSite, aboutData, isLoading, getSiteName, getFavicon, getSiteDescription, getSiteSubtitle, getSiteKeywords, getTwitterHandle]);

  return null;
}