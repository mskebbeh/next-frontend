// components/SiteSync.tsx
'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useWebsite } from '@/context/WebsiteContext';
import { useLanguage } from '@/context/LanguageContext';

export function SiteSync() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentSite, getSiteSlug, isLoading, isSwitching } = useWebsite();
  const { locale } = useLanguage();
  const isSyncingRef = useRef(false);

  useEffect(() => {
    // Don't sync while switching or loading
    if (isLoading || isSwitching || !currentSite) return;

    // Prevent multiple syncs
    if (isSyncingRef.current) return;

    const siteSlug = getSiteSlug(currentSite);
    const pathSegments = pathname?.split('/').filter(Boolean) || [];
    
    if (pathSegments.length < 2) return;

    const pathLocale = pathSegments[0];
    const urlSiteSlug = pathSegments[1];

    // Check if the URL has a site slug and if it matches the current site
    if (urlSiteSlug && urlSiteSlug !== siteSlug) {
      console.log(`🔄 Site sync: ${urlSiteSlug} → ${siteSlug}`);
      
      isSyncingRef.current = true;
      
      // Keep the rest of the path
      const remainingPath = pathSegments.slice(2).join('/');
      const newPath = `/${pathLocale}/${siteSlug}${remainingPath ? '/' + remainingPath : ''}`;
      
      // Use replace to avoid adding to history
      router.replace(newPath);
      
      // Reset the sync flag after a delay
      setTimeout(() => {
        isSyncingRef.current = false;
      }, 500);
    } else {
      // If the URL doesn't have a site slug (e.g., /en), redirect to the site slug
      if (pathSegments.length === 1) {
        console.log(`🔄 Site sync: Adding site slug to URL: /${pathLocale}/${siteSlug}/`);
        isSyncingRef.current = true;
        router.replace(`/${pathLocale}/${siteSlug}/`);
        setTimeout(() => {
          isSyncingRef.current = false;
        }, 500);
      }
    }
  }, [currentSite, pathname, router, getSiteSlug, isLoading, isSwitching]);

  // Also listen for siteChange events
  useEffect(() => {
    const handleSiteChange = (event: CustomEvent) => {
      const newSiteSlug = event.detail?.siteSlug;
      if (newSiteSlug) {
        console.log(`📢 SiteSync: Received siteChange event for ${newSiteSlug}`);
        // Trigger a re-sync
        isSyncingRef.current = false;
      }
    };

    window.addEventListener('siteChange', handleSiteChange as EventListener);
    
    return () => {
      window.removeEventListener('siteChange', handleSiteChange as EventListener);
    };
  }, []);

  return null;
}