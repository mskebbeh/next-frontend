// app/[locale]/LocaleRedirectClient.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { remoteApi, DEFAULT_SITE_NAME } from '@/api/remoteApi';

export default function LocaleRedirectClient() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const locale = params?.locale as string || 'en';
  
  const [status, setStatus] = useState<'loading' | 'redirecting' | 'error' | 'ready'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const hasRedirected = useRef(false);
  const isMountedRef = useRef(true);

  // ✅ Set mounted flag after hydration
  useEffect(() => {
    setIsMounted(true);
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // ✅ Skip if not mounted or already redirected or during static generation
    if (!isMounted || hasRedirected.current || typeof window === 'undefined') {
      return;
    }

    // ✅ Skip if we're on a valid site path
    const pathSegments = pathname?.split('/').filter(Boolean) || [];
    if (pathSegments.length >= 2) {
      setStatus('ready');
      hasRedirected.current = true;
      return;
    }

    const redirectToDefaultSite = async () => {
      try {
        // Step 1: Check localStorage for saved site
        const savedSiteSlug = localStorage.getItem('selectedSiteSlug');
        const savedSiteName = localStorage.getItem('selectedSiteName');
        
        if (savedSiteSlug) {
          const redirectPath = `/${locale}/${savedSiteSlug}/`;
          
          if (window.location.pathname !== redirectPath) {
            console.log(`🔄 Redirecting to saved site: ${savedSiteName || savedSiteSlug}`);
            hasRedirected.current = true;
            setStatus('redirecting');
            
            if (isMountedRef.current) {
              router.replace(redirectPath);
            }
          } else {
            setStatus('ready');
            hasRedirected.current = true;
          }
          return;
        }

        // Step 2: No saved site - fetch settings data
        setStatus('loading');
        console.log('📡 Fetching settings for redirect...');
        
        // ✅ Add timeout to prevent hanging
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('API request timeout')), 5000);
        });
        
        const settingsPromise = remoteApi.getSettingsData();
        const settingsData = await Promise.race([settingsPromise, timeoutPromise]) as any;
        
        // Extract sites from settings data
        const sites = settingsData?.data || [];
        
        if (!sites || !Array.isArray(sites) || sites.length === 0) {
          console.warn('⚠️ No sites found in settings, redirecting to default');
          if (isMountedRef.current) {
            hasRedirected.current = true;
            setStatus('redirecting');
            router.replace(`/${locale}/default/`);
          }
          return;
        }

        // Step 3: Find the default site
        let defaultSite = sites.find((s: any) => s.is_default === 1);
        
        if (!defaultSite && sites.length > 0) {
          defaultSite = sites[0];
        }

        if (!defaultSite) {
          if (isMountedRef.current) {
            hasRedirected.current = true;
            setStatus('redirecting');
            router.replace(`/${locale}/default/`);
          }
          return;
        }

        // Step 4: Get the site slug
        const siteSlug = defaultSite.site_slug || 
                         defaultSite.slug ||
                         defaultSite.site_name?.toLowerCase().replace(/\s+/g, '-') || 
                         'default';

        // Step 5: Save to localStorage
        try {
          localStorage.setItem('selectedSiteName', defaultSite.site_name);
          localStorage.setItem('selectedSiteSlug', siteSlug);
          localStorage.setItem('selectedSiteId', String(defaultSite.site_id || defaultSite.id));
        } catch (err) {
          console.debug('Could not save to localStorage:', err);
        }

        // Step 6: Redirect
        const redirectPath = `/${locale}/${siteSlug}/`;
        console.log(`🔄 Redirecting to default site: ${redirectPath}`);
        
        if (isMountedRef.current) {
          hasRedirected.current = true;
          setStatus('redirecting');
          router.replace(redirectPath);
        }

      } catch (error) {
        console.error('❌ Redirect error:', error);
        
        if (isMountedRef.current) {
          setStatus('error');
          setErrorMessage(error instanceof Error ? error.message : 'Failed to redirect');
        }
        
        // Fallback redirect
        try {
          setTimeout(() => {
            if (isMountedRef.current && typeof window !== 'undefined') {
              window.location.href = `/${locale}/default/`;
            }
          }, 2000);
        } catch (fallbackError) {
          console.error('Fallback redirect failed:', fallbackError);
        }
      }
    };

    // Small delay to ensure hydration is complete
    const timeoutId = setTimeout(() => {
      redirectToDefaultSite();
    }, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [locale, router, pathname, isMounted]);

  // ✅ During static generation or before mount, show loading
  if (!isMounted || typeof window === 'undefined') {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        padding: '20px'
      }}>
        <div style={{ 
          display: 'inline-block',
          width: '40px',
          height: '40px',
          border: '4px solid #e2e8f0',
          borderTop: '4px solid #0f3860',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ marginTop: '16px', color: '#64748b' }}>Loading...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // ✅ If already on a site path, return null
  if (status === 'ready') {
    return null;
  }

  // Render loading or error state
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      padding: '20px'
    }}>
      {status === 'error' ? (
        <>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <h2 style={{ 
            color: '#dc2626', 
            marginBottom: '8px',
            fontSize: '1.5rem',
            fontWeight: '600'
          }}>
            Redirect Error
          </h2>
          <p style={{ 
            color: '#64748b', 
            marginBottom: '16px',
            textAlign: 'center',
            maxWidth: '400px'
          }}>
            {errorMessage || 'Unable to redirect to the default site.'}
          </p>
          <button
            onClick={() => {
              setStatus('loading');
              setErrorMessage(null);
              window.location.href = `/${locale}/default/`;
            }}
            style={{
              padding: '10px 24px',
              backgroundColor: '#0f3860',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1a4a7a';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0f3860';
            }}
          >
            Go to Home
          </button>
        </>
      ) : (
        <>
          <div style={{ 
            display: 'inline-block',
            width: '40px',
            height: '40px',
            border: '4px solid #e2e8f0',
            borderTop: '4px solid #0f3860',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ 
            marginTop: '16px', 
            color: '#64748b',
            fontSize: '1rem'
          }}>
            {status === 'redirecting' ? 'Redirecting...' : 'Loading...'}
          </p>
        </>
      )}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}