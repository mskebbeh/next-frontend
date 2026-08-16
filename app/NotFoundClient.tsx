// app/NotFoundClient.tsx
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { PageContainer } from '@/components/common/PageContainer';

export default function NotFoundClient() {
  const router = useRouter();
  const { t, getLocalizedHref, locale } = useLanguage();
  const { currentSite, defaultSite, getSiteSlug } = useWebsite();
  const { isDarkMode, siteColor, textMain, textSub, bodyBg } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  // Get the correct home URL with site slug
  const getHomeUrl = () => {
    const site = currentSite || defaultSite;
    const siteSlug = site ? getSiteSlug(site) : 'default';
    return `/${locale}/${siteSlug}/`;
  };

  const homeHref = getHomeUrl();

  // Get translations with fallbacks
  const pageTitle = t('notFound.title') || 'Page Not Found';
  const description = t('notFound.description') || 'The page you are looking for does not exist or has been moved.';
  const goHome = t('notFound.goHome') || 'Go Back Home';
  const errorCode = t('notFound.errorCode') || 'ERROR 404';

  return (
    <PageContainer fullWidth>
      <div
        style={{
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: isSmallMobile ? '20px' : isMobile ? '30px' : '40px',
          backgroundColor: bodyBg,
        }}
      >
        {/* Large 404 Number */}
        <div
          style={{
            fontSize: isSmallMobile ? '4rem' : isMobile ? '6rem' : '8rem',
            fontWeight: '900',
            color: siteColor,
            lineHeight: 1,
            marginBottom: isSmallMobile ? '8px' : '16px',
            fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
            textShadow: isDarkMode ? `0 0 60px ${siteColor}30` : `0 0 60px ${siteColor}15`,
          }}
        >
          404
        </div>

        {/* Page Title */}
        <h1
          style={{
            fontSize: isSmallMobile ? '1.2rem' : isMobile ? '1.5rem' : '2rem',
            fontWeight: '700',
            color: textMain,
            marginBottom: isSmallMobile ? '8px' : '12px',
          }}
        >
          {pageTitle}
        </h1>

        {/* Description */}
        <p
          style={{
            fontSize: isSmallMobile ? '0.85rem' : isMobile ? '0.95rem' : '1.05rem',
            color: textSub,
            maxWidth: '500px',
            marginBottom: isSmallMobile ? '20px' : '30px',
            lineHeight: '1.6',
          }}
        >
          {description}
        </p>

        {/* Home Button */}
        <Link
          href={homeHref}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: isSmallMobile ? '10px 24px' : '14px 32px',
            borderRadius: '50px',
            backgroundColor: siteColor,
            color: '#ffffff',
            textDecoration: 'none',
            fontSize: isSmallMobile ? '0.85rem' : isMobile ? '0.9rem' : '1rem',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: `0 4px 20px ${siteColor}40`,
            minHeight: isSmallMobile ? '40px' : '48px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 8px 30px ${siteColor}60`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = `0 4px 20px ${siteColor}40`;
          }}
        >
          <span>🏠</span>
          {goHome}
        </Link>

        {/* ErrorCode Text */}
        <p
          style={{
            fontSize: isSmallMobile ? '0.7rem' : isMobile ? '0.75rem' : '0.8rem',
            color: textMain,
            marginTop: isSmallMobile ? '16px' : '24px',
            opacity: 0.5,
          }}
        >
          {errorCode}
        </p>
      </div>
    </PageContainer>
  );
}