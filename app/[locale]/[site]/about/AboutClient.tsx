// app/[locale]/[site]/about/AboutClient.tsx (Fixed - Maintains Old Loading Style)
'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useLanguage, Locale } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useData } from '@/context/DataContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { WEBSITE_URL, API_URL } from '@/api/remoteApi';

// ============================================
// CONSTANTS
// ============================================
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80';

// ============================================
// TYPES
// ============================================
interface AboutClientProps {
  locale?: Locale;
  siteSlug?: string;
  initialSiteData?: any;
  pageType?: string;
}

interface AboutInfo {
  name: string;
  subtitle: string;
  content: string;
  image: string;
  description: string;
  keywords: string[];
  address: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  footer: string;
  location: string;
  meta_description: string;
  meta_keywords: string;
  foundingDate: string;
  rawData: any;
  locale: string;
  site_slug?: string;
}

interface RawData {
  website_image?: string;
  name?: string;
  subtitle?: string;
  meta_description?: string;
  aboutus?: string;
  content?: string;
  meta_keywords?: string;
  address?: string;
  phone?: string;
  email?: string;
  whatsapp_number?: string;
  footer?: string;
  location?: string;
  founding_date?: string;
  years_in_operation?: string;
  [key: string]: any;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
const getImageUrl = (image: string | undefined): string => {
  if (!image) return FALLBACK_IMAGE;
  
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }
  
  return `${API_URL}storage/settings/${image}`;
};

const getSiteSlugFromParams = (params: any, currentSite: any): string => {
  return (params?.site as string) || 
         currentSite?.site_slug || 
         currentSite?.site_name?.toLowerCase().replace(/\s+/g, '-') || 
         'default';
};

// ============================================
// MAIN ABOUT CLIENT COMPONENT
// ============================================
export default function AboutClient({ 
  locale: propLocale,
  siteSlug: propSiteSlug,
  initialSiteData,
  pageType = 'about'
}: AboutClientProps) {
  // ============================================
  // HOOKS
  // ============================================
  const params = useParams();
  const { t, locale: contextLocale, isSwitching: isLanguageSwitching } = useLanguage();
  const { currentSite, isSwitching: isSiteSwitching } = useWebsite();
  const { 
    aboutData, 
    isLoading: dataLoading, 
    isError: dataError,
    getSiteName,
    getSiteDescription,
    getSiteSubtitle,
    getLogo,
    refetch 
  } = useData();
  const { isDarkMode, bodyBg, textMain, textSub, borderLine, siteColor, setSelectedCategory } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  // ============================================
  // STATE
  // ============================================
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [aboutInfo, setAboutInfo] = useState<AboutInfo | null>(null);
  const [siteData, setSiteData] = useState(initialSiteData || null);
  const hasLoadedData = useRef(false);
  const isMountedRef = useRef(true);
  const prevLocaleRef = useRef<string>(propLocale || contextLocale || 'en');
  const prevSiteSlugRef = useRef<string>(propSiteSlug || '');

  // ============================================
  // COMPUTED VALUES
  // ============================================
  const locale = propLocale || contextLocale || 'en';
  const siteSlug = propSiteSlug || getSiteSlugFromParams(params, currentSite);
  
  const websiteUrl = useMemo(() => WEBSITE_URL, []);
  const canonicalUrl = useMemo(() => 
    `${websiteUrl}/${locale}/${siteSlug}/about`,
    [websiteUrl, locale, siteSlug]
  );

  // Check if we're switching (language or site)
  const isSwitching = isLanguageSwitching || isSiteSwitching;

  // Determine if we should show loading (only on initial load)
  const shouldShowLoading = useMemo(() => {
    // If we have data, don't show loading
    if (hasLoadedData.current && aboutInfo) return false;
    
    // Show loading only during initial load
    return (isLoading || dataLoading) && !hasLoadedData.current;
  }, [isLoading, dataLoading, aboutInfo]);

  // ============================================
  // EFFECTS
  // ============================================
  
  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Clear category selection on mount
  useEffect(() => {
    setSelectedCategory('all');
  }, [setSelectedCategory]);

  // Process about data
  useEffect(() => {
    // If we're switching, don't process yet (wait for new data)
    if (isSwitching && hasLoadedData.current) {
      return;
    }

    const processAboutData = () => {
      try {
        // Determine the source data
        const sourceData: RawData | null = aboutData || siteData || currentSite || null;

        if (!sourceData) {
          // Use fallback data from translations
          const siteName = getSiteName() || 'Our Company';
          const fallbackData: AboutInfo = {
            name: siteName,
            subtitle: getSiteSubtitle() || t('about.subtitle'),
            content: t('about.content'),
            image: getLogo() || FALLBACK_IMAGE,
            description: getSiteDescription() || t('about.subtitle'),
            keywords: [],
            address: '',
            phone: '',
            email: '',
            whatsapp_number: '',
            footer: '',
            location: '',
            meta_description: '',
            meta_keywords: '',
            rawData: null,
            locale,
            foundingDate: '2006',
            site_slug: siteSlug,
          };
          
          if (isMountedRef.current) {
            setAboutInfo(fallbackData);
            hasLoadedData.current = true;
            setIsLoading(false);
          }
          return;
        }

        // Build about info from source data
        const siteName = sourceData.name || 
                        sourceData.site_name || 
                        sourceData.siteName || 
                        getSiteName() || 
                        'Our Company';

        const subtitle = sourceData.subtitle || 
                        sourceData.site_subtitle || 
                        getSiteSubtitle() || 
                        t('about.subtitle');

        const image = getImageUrl(sourceData.website_image || getLogo());

        const aboutContent = sourceData.aboutus || 
                            sourceData.about_content || 
                            sourceData.content || 
                            t('about.content');

        const aboutInfoData: AboutInfo = {
          name: siteName,
          subtitle,
          content: aboutContent,
          image,
          description: sourceData.meta_description || sourceData.description || getSiteDescription() || t('about.subtitle'),
          keywords: sourceData.meta_keywords?.split(',').map(k => k.trim()) || [],
          address: sourceData.address || '',
          phone: sourceData.phone || '',
          email: sourceData.email || '',
          whatsapp_number: sourceData.whatsapp_number || '',
          footer: sourceData.footer || '',
          location: sourceData.location || '',
          meta_description: sourceData.meta_description || '',
          meta_keywords: sourceData.meta_keywords || '',
          rawData: sourceData,
          locale,
          foundingDate: sourceData.founding_date || sourceData.years_in_operation || '2006',
          site_slug: siteSlug,
        };

        if (isMountedRef.current) {
          setAboutInfo(aboutInfoData);
          hasLoadedData.current = true;
          setError(null);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('❌ Error processing about data:', err);
        if (isMountedRef.current) {
          setError(err instanceof Error ? err : new Error('Failed to process about data'));
          setIsLoading(false);
        }
      }
    };

    // Only process if not loading or if we already have data
    if (!dataLoading || hasLoadedData.current) {
      processAboutData();
    } else if (!hasLoadedData.current) {
      setIsLoading(true);
    }
  }, [
    aboutData, 
    dataLoading, 
    siteData, 
    currentSite, 
    locale, 
    t, 
    getSiteName, 
    getSiteSubtitle, 
    getSiteDescription, 
    getLogo, 
    siteSlug,
    isSwitching
  ]);

  // Handle locale changes - update content without resetting
  useEffect(() => {
    const currentLocale = propLocale || contextLocale || 'en';
    if (prevLocaleRef.current !== currentLocale && hasLoadedData.current && aboutInfo) {
      console.log(`🔄 Locale changed from ${prevLocaleRef.current} to ${currentLocale}`);
      prevLocaleRef.current = currentLocale;
      
      // Update the about info with new locale data
      if (isMountedRef.current) {
        setAboutInfo({
          ...aboutInfo,
          locale: currentLocale,
          content: t('about.content'),
          subtitle: getSiteSubtitle() || t('about.subtitle'),
          description: getSiteDescription() || t('about.subtitle'),
        });
      }
    }
  }, [propLocale, contextLocale, aboutInfo, t, getSiteSubtitle, getSiteDescription]);

  // Handle site slug changes
  useEffect(() => {
    const currentSiteSlug = propSiteSlug || getSiteSlugFromParams(params, currentSite);
    if (prevSiteSlugRef.current !== currentSiteSlug && hasLoadedData.current && aboutInfo) {
      console.log(`🔄 Site slug changed from ${prevSiteSlugRef.current} to ${currentSiteSlug}`);
      prevSiteSlugRef.current = currentSiteSlug;
      
      if (isMountedRef.current) {
        setAboutInfo({
          ...aboutInfo,
          site_slug: currentSiteSlug,
        });
      }
    }
  }, [propSiteSlug, params, currentSite, aboutInfo]);

  // ============================================
  // HANDLERS
  // ============================================
  const handleRetry = useCallback(() => {
    setError(null);
    setIsLoading(true);
    hasLoadedData.current = false;
    refetch?.();
    // Clear and refetch site data if needed
    if (!initialSiteData) {
      setSiteData(null);
    }
  }, [refetch, initialSiteData]);

  // ============================================
  // JSON-LD STRUCTURED DATA
  // ============================================
  const jsonLd = useMemo(() => {
    const name = aboutInfo?.name || getSiteName() || t('about.name');
    const description = aboutInfo?.subtitle || aboutInfo?.description || t('about.subtitle');
    
    return {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": `About ${name}`,
      "description": description,
      "url": canonicalUrl,
      "mainEntity": {
        "@type": "Organization",
        "name": name,
        "description": description,
        ...(aboutInfo?.foundingDate && {
          "foundingDate": aboutInfo.foundingDate
        }),
        ...(aboutInfo?.address && {
          "address": {
            "@type": "PostalAddress",
            "addressCountry": "GM",
            "addressLocality": aboutInfo.address
          }
        }),
        ...(aboutInfo?.phone && {
          "telephone": aboutInfo.phone
        }),
        ...(aboutInfo?.email && {
          "email": aboutInfo.email
        })
      }
    };
  }, [aboutInfo, getSiteName, t, canonicalUrl]);

  const breadcrumbLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": t('header.home'),
        "item": `${websiteUrl}/${locale}/${siteSlug}`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": t('about.title'),
        "item": canonicalUrl
      }
    ]
  }), [websiteUrl, locale, siteSlug, t, canonicalUrl]);

  // ============================================
  // RENDER HELPERS
  // ============================================
  
  // Loading state - only on initial load
  if (shouldShowLoading) {
    return <LoadingState message={t('common.loading')} fullScreen />;
  }

  // Error state
  if (error || dataError) {
    return (
      <div style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <ErrorDisplay
          variant="error"
          title={t('common.error')}
          message={error?.message || t('error.notFoundMessage')}
          onRetry={handleRetry}
          error={error || undefined}
          isNetworkError={true}
          showDetails={false} 
        />
      </div>
    );
  }

  // Empty state
  if (!aboutInfo && !isLoading && !hasLoadedData.current) {
    return (
      <div style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <ErrorDisplay
          variant="empty"
          title={t('about.title') || 'No About Information'}
          message={t('about.no_data_desc') || 'Unable to load about information. Please try again.'}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  // Display info with fallback from translations
  const displayInfo: AboutInfo = aboutInfo || {
    name: getSiteName() || t('about.name'),
    subtitle: getSiteSubtitle() || t('about.subtitle'),
    content: t('about.content'),
    image: getLogo() || FALLBACK_IMAGE,
    description: getSiteDescription() || t('about.subtitle'),
    keywords: [],
    address: '',
    phone: '',
    email: '',
    whatsapp_number: '',
    footer: '',
    location: '',
    meta_description: '',
    meta_keywords: '',
    rawData: null,
    locale: locale,
    foundingDate: '2006',
    site_slug: siteSlug,
  };

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <>
      {/* JSON-LD for structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      
      <PageContainer fullWidth>
        {/* Hero Section */}
        <section
          style={{
            position: 'relative',
            height: isSmallMobile ? '280px' : isMobile ? '350px' : '450px',
            width: '100%',
            overflow: 'hidden',
            marginBottom: isMobile ? '24px' : '40px',
            opacity: isSwitching ? 0.6 : 1,
            transition: 'opacity 0.3s ease',
          }}
        >
          <img
            src={displayInfo.image}
            alt={`${displayInfo.name} - About Us`}
            onError={(e) => {
              console.error('❌ Hero image failed to load:', displayInfo.image);
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            loading="eager"
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,.8), rgba(0,0,0,.2))',
            }}
          />

          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              color: '#fff',
              maxWidth: '800px',
              width: '90%',
              textAlign: 'center',
              padding: '0 20px',
            }}
          >
            {/* About Badge */}
            <div
              style={{
                display: 'inline-block',
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)',
                padding: '6px 16px',
                borderRadius: '20px',
                fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
                fontWeight: 600,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                marginBottom: isSmallMobile ? '8px' : '16px',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              {t('about.title') || 'About Us'}
            </div>

            <h1
              style={{
                fontSize: isSmallMobile 
                  ? 'clamp(1.8rem, 5vw, 2.5rem)' 
                  : isMobile 
                    ? 'clamp(2rem, 5vw, 3rem)' 
                    : 'clamp(2.5rem, 6vw, 4.5rem)',
                fontWeight: 800,
                marginBottom: isSmallMobile ? '4px' : '10px',
                fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
                textShadow: '0 2px 40px rgba(0,0,0,0.3)',
                letterSpacing: '0.02em',
              }}
            >
              {displayInfo.name}
            </h1>

            {displayInfo.subtitle && (
              <p
                style={{
                  fontSize: isSmallMobile 
                    ? 'clamp(0.8rem, 1.5vw, 1rem)' 
                    : isMobile 
                      ? 'clamp(0.9rem, 1.8vw, 1.1rem)' 
                      : 'clamp(1rem, 2vw, 1.4rem)',
                  opacity: 0.95,
                  fontWeight: '500',
                  textShadow: '0 2px 20px rgba(0,0,0,0.2)',
                }}
              >
                {displayInfo.subtitle}
              </p>
            )}
          </div>
          
          {/* Small loading indicator during switch */}
          {isSwitching && (
            <div
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '32px',
                height: '32px',
                background: 'rgba(0,0,0,0.5)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(8px)',
                zIndex: 10,
              }}
            >
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.2)',
                  borderTop: '2px solid #ffffff',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
            </div>
          )}
        </section>

        {/* Content Section */}
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: isSmallMobile ? '0 12px 40px' : isMobile ? '0 16px 60px' : '0 20px 80px',
            opacity: isSwitching ? 0.6 : 1,
            transition: 'opacity 0.3s ease',
            pointerEvents: isSwitching ? 'none' : 'auto',
          }}
        >
          <section
            style={{
              background: isDarkMode ? '#161b22' : '#ffffff',
              borderRadius: isSmallMobile ? '16px' : isMobile ? '20px' : '24px',
              padding: isSmallMobile ? 'clamp(16px, 3vw, 24px)' : isMobile ? 'clamp(20px, 4vw, 32px)' : 'clamp(24px, 5vw, 50px)',
              boxShadow: '0 8px 30px rgba(0,0,0,.06)',
              border: `1px solid ${borderLine}`,
            }}
          >
            {/* Section Header */}
            <div
              style={{
                marginBottom: isSmallMobile ? '16px' : '24px',
                paddingBottom: isSmallMobile ? '12px' : '20px',
                borderBottom: `2px solid ${siteColor}`,
              }}
            >
              <h2
                style={{
                  fontSize: isSmallMobile 
                    ? 'clamp(1.2rem, 2.5vw, 1.5rem)' 
                    : 'clamp(1.5rem, 3vw, 2rem)',
                  fontWeight: 700,
                  color: textMain,
                  margin: 0,
                }}
              >
                 {displayInfo.name}
              </h2>
              {displayInfo.subtitle && (
                <p
                  style={{
                    color: textSub,
                    fontSize: isSmallMobile 
                      ? 'clamp(0.8rem, 1.2vw, 0.9rem)' 
                      : 'clamp(0.9rem, 1.4vw, 1rem)',
                    marginTop: '8px',
                    marginBottom: 0,
                  }}
                >
                  {displayInfo.subtitle}
                </p>
              )}
            </div>

            {/* Content */}
            <div
              style={{
                color: textMain,
                lineHeight: isSmallMobile ? '1.7' : '1.9',
                fontSize: isSmallMobile 
                  ? 'clamp(0.85rem, 1.2vw, 0.95rem)' 
                  : isMobile 
                    ? 'clamp(0.9rem, 1.4vw, 1rem)' 
                    : 'clamp(0.95rem, 1.5vw, 1.08rem)',
              }}
              dangerouslySetInnerHTML={{
                __html: displayInfo.content,
              }}
            />
          </section>
        </div>
      </PageContainer>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}