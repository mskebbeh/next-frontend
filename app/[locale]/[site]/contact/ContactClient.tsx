// app/[locale]/[site]/contact/ContactClient.tsx
'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useLanguage, Locale } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useData } from '@/context/DataContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { WEBSITE_URL } from '@/api/remoteApi';

// ============================================
// WHATSAPP ICON
// ============================================
const WhatsAppIcon = ({ size = 24, color = '#25D366' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// ============================================
// TYPES
// ============================================
interface ContactClientProps {
  locale?: Locale;
  siteSlug?: string;
  initialSiteData?: any;
  pageType?: string;
}

interface ContactInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  footer: string;
  location: string;
  meta_description: string;
  meta_keywords: string;
  site_slug?: string;
  rawData?: any;
  locale?: string;
}

interface RawData {
  name?: string;
  site_name?: string;
  siteName?: string;
  address?: string;
  phone?: string;
  email?: string;
  whatsapp_number?: string;
  footer?: string;
  working_hours?: string;
  location?: string;
  meta_description?: string;
  meta_keywords?: string;
  [key: string]: any;
}

// ============================================
// CONTACT CARD COMPONENT
// ============================================
interface ContactCardProps {
  children: React.ReactNode;
  isDarkMode: boolean;
  borderLine: string;
  isMobile: boolean;
  isSmallMobile: boolean;
}

const ContactCard = ({ children, isDarkMode, borderLine, isMobile, isSmallMobile }: ContactCardProps) => (
  <div
    style={{
      border: `1px solid ${borderLine}`,
      backgroundColor: isDarkMode ? '#161b22' : '#ffffff',
      padding: isSmallMobile ? '16px' : isMobile ? '20px' : '30px',
      borderRadius: isMobile ? '12px' : '16px',
      width: '100%',
    }}
  >
    {children}
  </div>
);

// ============================================
// CONTACT ITEM COMPONENT
// ============================================
interface ContactItemProps {
  icon: React.ReactNode;
  iconBg?: string;
  title: string;
  children: React.ReactNode;
  isDarkMode: boolean;
  textSub: string;
  textMain: string;
  siteColor: string;
  isMobile: boolean;
  isSmallMobile: boolean;
}

const ContactItem = ({ 
  icon, 
  iconBg, 
  title, 
  children, 
  isDarkMode, 
  textSub, 
  textMain, 
  siteColor, 
  isMobile, 
  isSmallMobile 
}: ContactItemProps) => {
  const color = siteColor || '#0f3860';
  
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: isMobile ? '12px' : '16px',
        marginBottom: '20px',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: iconBg || (isDarkMode ? `${color}30` : `${color}10`),
          width: isMobile ? '38px' : '44px',
          height: isMobile ? '38px' : '44px',
          borderRadius: isMobile ? '10px' : '12px',
          fontSize: isMobile ? '1.1rem' : '1.3rem',
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3
          style={{
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            margin: '0 0 4px 0',
            color: isDarkMode ? 'rgba(255,255,255,0.7)' : textSub,
            fontSize: isMobile ? '0.6rem' : '0.7rem',
          }}
        >
          {title}
        </h3>
        {children}
      </div>
    </div>
  );
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
const getSiteSlugFromParams = (params: any, currentSite: any): string => {
  return (params?.site as string) || 
         currentSite?.site_slug || 
         currentSite?.site_name?.toLowerCase().replace(/\s+/g, '-') || 
         'default';
};

// ============================================
// MAIN CONTACT CLIENT COMPONENT
// ============================================
export default function ContactClient({ 
  locale: propLocale,
  siteSlug: propSiteSlug,
  initialSiteData,
  pageType = 'contact'
}: ContactClientProps) {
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
    getFavicon,
    refetch 
  } = useData();
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine, 
    bodyBg,
    setSelectedCategory 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  // ============================================
  // STATE
  // ============================================
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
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
    `${websiteUrl}/${locale}/${siteSlug}/contact`,
    [websiteUrl, locale, siteSlug]
  );

  // Check if we're switching (language or site)
  const isSwitching = isLanguageSwitching || isSiteSwitching;

  // Determine if we should show loading (only on initial load)
  const shouldShowLoading = useMemo(() => {
    // If we have data, don't show loading
    if (hasLoadedData.current && contactInfo) return false;
    
    // Show loading only during initial load
    return (isLoading || dataLoading) && !hasLoadedData.current;
  }, [isLoading, dataLoading, contactInfo]);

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

  // Process contact data
  useEffect(() => {
    // If we're switching, don't process yet (wait for new data)
    if (isSwitching && hasLoadedData.current) {
      return;
    }

    const processContactData = () => {
      try {
        // Determine the source data
        const sourceData: RawData | null = aboutData || siteData || currentSite || null;

        if (!sourceData) {
          // Use fallback data from translations
          const siteName = getSiteName() || 'Our Company';
          const fallbackData: ContactInfo = {
            name: siteName,
            address: t('contact.address'),
            phone: '+220 3770179',
            email: 'info@icontech.gm',
            whatsapp_number: '+220 3770179',
            footer: t('contact.working_hours'),
            location: '',
            meta_description: t('contact.meta_description'),
            meta_keywords: '',
            site_slug: siteSlug,
            rawData: null,
            locale,
          };
          
          if (isMountedRef.current) {
            setContactInfo(fallbackData);
            hasLoadedData.current = true;
            setIsLoading(false);
          }
          return;
        }

        // Build contact info from source data
        const contactInfoData: ContactInfo = {
          name: sourceData.name || 
                sourceData.site_name || 
                sourceData.siteName || 
                getSiteName() || 
                t('contact.company_name'),
          address: sourceData.address || t('contact.address'),
          phone: sourceData.phone || '+220 3770179',
          email: sourceData.email || 'info@icontech.gm',
          whatsapp_number: sourceData.whatsapp_number || '+220 3770179',
          footer: sourceData.footer || sourceData.working_hours || t('contact.working_hours'),
          location: sourceData.location || '',
          meta_description: sourceData.meta_description || t('contact.meta_description'),
          meta_keywords: sourceData.meta_keywords || '',
          site_slug: siteSlug,
          rawData: sourceData,
          locale,
        };

        if (isMountedRef.current) {
          setContactInfo(contactInfoData);
          hasLoadedData.current = true;
          setError(null);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('❌ Error processing contact data:', err);
        if (isMountedRef.current) {
          setError(err instanceof Error ? err : new Error('Failed to process contact data'));
          setIsLoading(false);
        }
      }
    };

    // Only process if not loading or if we already have data
    if (!dataLoading || hasLoadedData.current) {
      processContactData();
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
    siteSlug,
    isSwitching
  ]);

  // Handle locale changes - update content without resetting
  useEffect(() => {
    const currentLocale = propLocale || contextLocale || 'en';
    if (prevLocaleRef.current !== currentLocale && hasLoadedData.current && contactInfo) {
      console.log(`🔄 Locale changed from ${prevLocaleRef.current} to ${currentLocale}`);
      prevLocaleRef.current = currentLocale;
      
      // Update the contact info with new locale data
      if (isMountedRef.current) {
        setContactInfo({
          ...contactInfo,
          locale: currentLocale,
          address: t('contact.address'),
          footer: t('contact.working_hours'),
          meta_description: t('contact.meta_description'),
        });
      }
    }
  }, [propLocale, contextLocale, contactInfo, t]);

  // Handle site slug changes
  useEffect(() => {
    const currentSiteSlug = propSiteSlug || getSiteSlugFromParams(params, currentSite);
    if (prevSiteSlugRef.current !== currentSiteSlug && hasLoadedData.current && contactInfo) {
      console.log(`🔄 Site slug changed from ${prevSiteSlugRef.current} to ${currentSiteSlug}`);
      prevSiteSlugRef.current = currentSiteSlug;
      
      if (isMountedRef.current) {
        setContactInfo({
          ...contactInfo,
          site_slug: currentSiteSlug,
        });
      }
    }
  }, [propSiteSlug, params, currentSite, contactInfo]);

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
  // MEMOIZED VALUES
  // ============================================
  const contactValues = useMemo(() => {
    if (!contactInfo) {
      return {
        name: t('contact.company_name'),
        address: t('contact.address'),
        phone: '+220 3770179',
        email: 'info@icontech.gm',
        whatsappNumber: '+220 3770179',
        footer: t('contact.working_hours'),
        metaDescription: t('contact.meta_description'),
        site_slug: siteSlug,
      };
    }

    return {
      name: contactInfo.name?.trim() || t('contact.company_name'),
      address: contactInfo.address?.trim() || t('contact.address'),
      phone: contactInfo.phone?.trim() || '+220 5000556',
      email: contactInfo.email?.trim() || 'info@icontech.gm',
      whatsappNumber: contactInfo.whatsapp_number?.trim() || '+220 5000556',
      footer: contactInfo.footer?.trim() || t('contact.working_hours'),
      metaDescription: contactInfo.meta_description?.trim() || t('contact.meta_description'),
      site_slug: contactInfo.site_slug || siteSlug,
    };
  }, [contactInfo, t, siteSlug]);

  const phoneNumbers = useMemo(() => {
    return contactValues.phone ? contactValues.phone.split(',').map(p => p.trim()) : ['+220 5000556'];
  }, [contactValues.phone]);

  const emails = useMemo(() => {
    return contactValues.email ? contactValues.email.split(',').map(p => p.trim()) : ['info@icontech.gm'];
  }, [contactValues.email]);

  const whatsappClean = useMemo(() => {
    return contactValues.whatsappNumber ? contactValues.whatsappNumber.replace(/\s/g, '').replace('+', '') : '2203770179';
  }, [contactValues.whatsappNumber]);

  const whatsappDisplay = contactValues.whatsappNumber || '+220 3770179';

  // ============================================
  // CONSTANTS
  // ============================================
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?q=Espace%20Motors%20Gambia&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=Espace%20Motors%20Gambia`;

  // All text comes from translations
  const pageTitle = t('contact.page_title');
  const pageSubtitle = t('contact.page_subtitle');
  const addressLabel = t('contact.address_label');
  const callLabel = t('contact.call_label');
  const emailLabel = t('contact.email_label');
  const whatsappLabel = t('contact.whatsapp_label');
  const footerLabel = t('contact.hours_label'); 
  const directions = t('contact.get_directions');
  const directionsShort = t('contact.directions_short');
  const inTouch = t('contact.get_in_touch');
  const mapTitle = t('contact.map_title');
  const navHome = t('nav.home');
  const navContact = t('nav.contact');

  // ============================================
  // JSON-LD STRUCTURED DATA
  // ============================================
  const jsonLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": `${contactValues.name} - ${pageTitle}`,
    "description": contactValues.metaDescription,
    "url": canonicalUrl,
    "mainEntity": {
      "@type": "Organization",
      "name": contactValues.name,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": contactValues.address,
        "addressCountry": "GM"
      },
      "telephone": contactValues.phone,
      "email": contactValues.email,
      "openingHours": contactValues.footer,
    }
  }), [contactValues, pageTitle, canonicalUrl]);

  const breadcrumbLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": navHome,
        "item": `${websiteUrl}/${locale}/${siteSlug}`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": navContact,
        "item": canonicalUrl
      }
    ]
  }), [websiteUrl, locale, siteSlug, navHome, navContact, canonicalUrl]);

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
  if (!contactInfo && !isLoading && !hasLoadedData.current) {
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
          title={t('contact.no_data') || 'No Contact Information'}
          message={t('contact.no_data_desc') || 'Unable to load contact information. Please try again.'}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  // Display info with fallback from translations
  const displayInfo: ContactInfo = contactInfo || {
    name: getSiteName() || t('contact.company_name'),
    address: t('contact.address'),
    phone: '+220 3770179',
    email: 'info@icontech.gm',
    whatsapp_number: '+220 3770179',
    footer: t('contact.working_hours'),
    location: '',
    meta_description: t('contact.meta_description'),
    meta_keywords: '',
    site_slug: siteSlug,
    rawData: null,
    locale: locale,
  };

  // ============================================
  // RENDER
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
        <div
          style={{
            padding: isSmallMobile
              ? '12px 8px 30px 8px'
              : isMobile
              ? '16px 12px 40px 12px'
              : '20px 20px 60px 20px',
            opacity: isSwitching ? 0.6 : 1,
            transition: 'opacity 0.3s ease',
            pointerEvents: isSwitching ? 'none' : 'auto',
          }}
        >
          <div
            style={{
              maxWidth: '1200px',
              margin: '0 auto',
              width: '100%',
              padding: isSmallMobile ? '0 4px' : '0',
            }}
          >
            {/* Header Section */}
            <div
              style={{
                marginTop: isMobile ? '16px' : '30px',
                marginBottom: isMobile ? '16px' : '40px',
              }}
            >
              <div
                style={{
                  textAlign: 'center',
                  backgroundColor: isDarkMode ? '#161b22' : '#ffffff',
                  borderBottom: `1px solid ${borderLine}`,
                  padding: isSmallMobile
                    ? '20px 12px 16px 12px'
                    : isMobile
                    ? '30px 20px 25px 20px'
                    : '50px 0 40px 0',
                  borderRadius: isMobile ? '12px' : '15px',
                  position: 'relative',
                }}
              >
                {/* Small loading indicator during switch */}
                {isSwitching && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      width: '28px',
                      height: '28px',
                      background: 'rgba(0,0,0,0.4)',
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
                        width: '14px',
                        height: '14px',
                        border: '2px solid rgba(255,255,255,0.2)',
                        borderTop: '2px solid #ffffff',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite',
                      }}
                    />
                  </div>
                )}

                <h1
                  style={{
                    fontWeight: 800,
                    margin: '0 0 8px 0',
                    letterSpacing: '0.03em',
                    fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
                    color: textMain,
                    fontSize: isSmallMobile
                      ? '1.4rem'
                      : isMobile
                      ? 'clamp(1.6rem, 5vw, 2.2rem)'
                      : 'clamp(2rem, 5vw, 3rem)',
                    wordBreak: 'break-word',
                  }}
                >
                  {pageTitle}
                </h1>
                <p
                  style={{
                    fontWeight: 400,
                    margin: 0,
                    opacity: 0.8,
                    lineHeight: 1.5,
                    color: isDarkMode ? 'rgba(255,255,255,0.8)' : textSub,
                    fontSize: isSmallMobile
                      ? '0.75rem'
                      : isMobile
                      ? 'clamp(0.8rem, 2vw, 0.95rem)'
                      : 'clamp(0.9rem, 1.5vw, 1.1rem)',
                    padding: isSmallMobile ? '0 4px' : '0',
                  }}
                >
                  {pageSubtitle}
                </p>
              </div>
            </div>

            {/* Main Content Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                gap: isSmallMobile ? '12px' : isMobile ? '16px' : '30px',
                alignItems: 'start',
              }}
            >
              {/* Left Column - Contact Info */}
              <ContactCard 
                isDarkMode={isDarkMode} 
                borderLine={borderLine} 
                isMobile={isMobile} 
                isSmallMobile={isSmallMobile}
              >
                <h2
                  style={{
                    fontWeight: 700,
                    margin: '0 0 16px 0',
                    fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
                    color: textMain,
                    fontSize: isSmallMobile
                      ? '1rem'
                      : isMobile
                      ? 'clamp(1.1rem, 3vw, 1.4rem)'
                      : 'clamp(1.3rem, 2.5vw, 1.8rem)',
                    wordBreak: 'break-word',
                  }}
                >
                  {displayInfo.name}
                </h2>

                {/* Address */}
                <ContactItem
                  icon="📍"
                  iconBg={isDarkMode ? `${siteColor}30` : `${siteColor}15`}
                  title={addressLabel}
                  isDarkMode={isDarkMode}
                  textSub={textSub}
                  textMain={textMain}
                  siteColor={siteColor}
                  isMobile={isMobile}
                  isSmallMobile={isSmallMobile}
                >
                  <p
                    style={{
                      fontWeight: 500,
                      margin: 0,
                      lineHeight: 1.5,
                      color: isDarkMode ? 'rgba(255,255,255,0.9)' : textMain,
                      fontSize: isSmallMobile
                        ? '0.78rem'
                        : isMobile
                        ? 'clamp(0.8rem, 2vw, 0.9rem)'
                        : 'clamp(0.9rem, 1.2vw, 1rem)',
                      wordBreak: 'break-word',
                    }}
                  >
                    {contactValues.address}
                  </p>
                </ContactItem>

                {/* Map */}
                <div style={{ marginTop: isSmallMobile ? '6px' : '10px' }}>
                  <div
                    style={{
                      border: `1px solid ${borderLine}`,
                      overflow: 'hidden',
                      position: 'relative',
                      backgroundColor: isDarkMode ? '#1c2333' : '#f1f5f9',
                      height: isSmallMobile
                        ? '140px'
                        : isMobile
                        ? '180px'
                        : '250px',
                      borderRadius: isMobile ? '10px' : '12px',
                      width: '100%',
                    }}
                  >
                    <iframe
                      title={mapTitle}
                      src={mapEmbedUrl}
                      style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                      }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 10,
                        width: 'auto',
                        maxWidth: '90%',
                        bottom: isSmallMobile ? '6px' : isMobile ? '10px' : '20px',
                      }}
                    >
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          borderRadius: 50,
                          fontWeight: 600,
                          textDecoration: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          boxShadow: `0 4px 16px ${isDarkMode ? `${siteColor}50` : `${siteColor}30`}`,
                          transition: 'all 0.3s ease',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: siteColor,
                          color: '#ffffff',
                          padding: isSmallMobile
                            ? '5px 12px'
                            : isMobile
                            ? '7px 16px'
                            : '10px 24px',
                          fontSize: isSmallMobile
                            ? '0.6rem'
                            : isMobile
                            ? '0.7rem'
                            : '0.85rem',
                          whiteSpace: 'nowrap',
                          minHeight: isMobile ? '32px' : '44px',
                        }}
                        className="get-directions-btn"
                      >
                        <span style={{ marginRight: isSmallMobile ? '3px' : '6px' }}>📍</span>
                        {isSmallMobile ? directionsShort : directions}
                      </a>
                    </div>
                  </div>
                </div>
              </ContactCard>

              {/* Right Column - Contact Details */}
              <ContactCard 
                isDarkMode={isDarkMode} 
                borderLine={borderLine} 
                isMobile={isMobile} 
                isSmallMobile={isSmallMobile}
              >
                <h2
                  style={{
                    fontWeight: 700,
                    margin: '0 0 16px 0',
                    fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
                    color: textMain,
                    fontSize: isSmallMobile
                      ? '1rem'
                      : isMobile
                      ? 'clamp(1.1rem, 3vw, 1.4rem)'
                      : 'clamp(1.3rem, 2.5vw, 1.8rem)',
                    wordBreak: 'break-word',
                  }}
                >
                  {inTouch}
                </h2>

                {/* Phone */}
                <ContactItem
                  icon="📞"
                  iconBg={isDarkMode ? `${siteColor}30` : `${siteColor}10`}
                  title={callLabel}
                  isDarkMode={isDarkMode}
                  textSub={textSub}
                  textMain={textMain}
                  siteColor={siteColor}
                  isMobile={isMobile}
                  isSmallMobile={isSmallMobile}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {phoneNumbers.map((phoneNum, index) => (
                      <a
                        key={index}
                        href={`tel:${phoneNum.replace(/\s/g, '')}`}
                        style={{
                          fontWeight: 600,
                          textDecoration: 'none',
                          transition: 'opacity 0.2s ease',
                          display: 'inline-block',
                          color: isDarkMode ? 'rgba(255,255,255,0.9)' : siteColor,
                          fontSize: isSmallMobile
                            ? '0.8rem'
                            : isMobile
                            ? 'clamp(0.85rem, 2.5vw, 0.95rem)'
                            : 'clamp(0.95rem, 1.2vw, 1.05rem)',
                          wordBreak: 'break-word',
                          minHeight: isMobile ? '32px' : 'auto',
                          padding: isMobile ? '2px 0' : '0',
                        }}
                        className="phone-link"
                      >
                        {phoneNum}
                      </a>
                    ))}
                  </div>
                </ContactItem>

                {/* Email */}
                <ContactItem
                  icon="✉️"
                  iconBg={isDarkMode ? `${siteColor}30` : `${siteColor}10`}
                  title={emailLabel}
                  isDarkMode={isDarkMode}
                  textSub={textSub}
                  textMain={textMain}
                  siteColor={siteColor}
                  isMobile={isMobile}
                  isSmallMobile={isSmallMobile}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: isSmallMobile ? '2px' : '4px' }}>
                    {emails.map((emailAddr, index) => (
                      <a
                        key={index}
                        href={`mailto:${emailAddr}`}
                        style={{
                          fontWeight: 600,
                          textDecoration: 'none',
                          transition: 'opacity 0.2s ease',
                          display: 'inline-block',
                          color: isDarkMode ? 'rgba(255,255,255,0.9)' : siteColor,
                          fontSize: isSmallMobile
                            ? '0.75rem'
                            : isMobile
                            ? 'clamp(0.8rem, 2.2vw, 0.9rem)'
                            : 'clamp(0.95rem, 1.2vw, 1.05rem)',
                          wordBreak: 'break-all',
                          minHeight: isMobile ? '32px' : 'auto',
                          padding: isMobile ? '2px 0' : '0',
                        }}
                        className="email-link"
                      >
                        {emailAddr}
                      </a>
                    ))}
                  </div>
                </ContactItem>

                {/* WhatsApp */}
                <ContactItem
                  icon={<WhatsAppIcon size={isMobile ? 20 : 24} color="#25D366" />}
                  iconBg="#25D36615"
                  title={whatsappLabel}
                  isDarkMode={isDarkMode}
                  textSub={textSub}
                  textMain={textMain}
                  siteColor={siteColor}
                  isMobile={isMobile}
                  isSmallMobile={isSmallMobile}
                >
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontWeight: 600,
                      textDecoration: 'none',
                      transition: 'opacity 0.2s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      color: '#25D366',
                      fontSize: isSmallMobile
                        ? '0.8rem'
                        : isMobile
                        ? 'clamp(0.85rem, 2.5vw, 0.95rem)'
                        : 'clamp(0.95rem, 1.2vw, 1.05rem)',
                      minHeight: isMobile ? '32px' : 'auto',
                      padding: isMobile ? '2px 0' : '0',
                    }}
                    className="whatsapp-link"
                  >
                    {whatsappDisplay}
                  </a>
                </ContactItem>

                {/* Footer Information */}
                <ContactItem
                  icon="📋"
                  iconBg={isDarkMode ? `${siteColor}30` : `${siteColor}10`}
                  title={footerLabel}
                  isDarkMode={isDarkMode}
                  textSub={textSub}
                  textMain={textMain}
                  siteColor={siteColor}
                  isMobile={isMobile}
                  isSmallMobile={isSmallMobile}
                >
                  <div
                    style={{
                      fontWeight: 500,
                      margin: 0,
                      lineHeight: 1.6,
                      color: isDarkMode ? 'rgba(255,255,255,0.9)' : textMain,
                      fontSize: isSmallMobile
                        ? '0.78rem'
                        : isMobile
                        ? 'clamp(0.8rem, 2vw, 0.9rem)'
                        : 'clamp(0.9rem, 1.1vw, 1rem)',
                      wordBreak: 'break-word',
                      whiteSpace: 'pre-line',
                    }}
                    dangerouslySetInnerHTML={{ __html: contactValues.footer }}
                  />
                </ContactItem>
              </ContactCard>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .get-directions-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px ${isDarkMode ? `${siteColor}70` : `${siteColor}40`};
          }

          .whatsapp-link:hover,
          .phone-link:hover,
          .email-link:hover {
            opacity: 0.7 !important;
          }

          @media (max-width: 380px) {
            .get-directions-btn {
              font-size: 0.55rem !important;
              padding: 4px 10px !important;
              min-height: 28px !important;
            }
          }

          @media (max-width: 480px) {
            .get-directions-btn {
              font-size: 0.6rem !important;
              padding: 5px 12px !important;
              min-height: 32px !important;
            }
          }

          @media (hover: none) {
            .get-directions-btn,
            .whatsapp-link,
            .phone-link,
            .email-link {
              min-height: 44px !important;
              display: inline-flex !important;
              align-items: center !important;
            }
          }

          @media (pointer: coarse) {
            .phone-link,
            .email-link,
            .whatsapp-link {
              min-height: 44px !important;
              padding: 8px 0 !important;
            }
          }
        `}</style>
      </PageContainer>
    </>
  );
}