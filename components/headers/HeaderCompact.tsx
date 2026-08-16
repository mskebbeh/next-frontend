// components/headers/HeaderCompact.tsx
'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import Logo from '@/components/headers/Logo';
import { useHeaderData } from './shared/useHeaderData';
import HeaderSkeleton from './shared/HeaderSkeleton';
import { HeaderActions } from './shared/HeaderActions';
import { MobileMenu } from './shared/MobileMenu';
import { DEFAULT_HEADER_CONFIG, HeaderConfig } from './types';

function HeaderCompactContent({ config = DEFAULT_HEADER_CONFIG }: { config?: HeaderConfig }) {
  const {
    headerBg,
    headerTextColor,
    shouldUseCategoryStyling,
    brandColor,
    siteColor,
    isDarkMode,
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    handleToggleTheme,
    navLinksWithActive,
    mobileNavLinksWithActive,
    getLocalizedHref,
    router,
    t,
    currentSite,
    categories,
    categoryTags,
    selectedCategory,
    setCategoryColor,
    setSelectedCategory,
  } = useHeaderData(config);

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: headerBg,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${
            shouldUseCategoryStyling || !isDarkMode 
              ? 'rgba(255,255,255,0.08)' 
              : 'rgba(255,255,255,0.05)'
          }`,
          width: '100%',
          transition: 'background-color 0.3s ease',
          flexShrink: 0,
          padding: '0 16px',
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '44px',
          }}
        >
          <Logo 
            theme={{
              isDarkMode,
              siteColor,
              textMain: headerTextColor,
              textSub: 'rgba(255,255,255,0.6)',
              borderLine: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              categoryColor: '',
              selectedCategory,
              headerFooterColor: '',
              setCategoryColor,
              setSelectedCategory,
            }} 
            brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
            size="small"
          />

          <nav style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {navLinksWithActive.map((link) => (
              <Link
                key={link.path}
                href={getLocalizedHref(link.path)}
                style={{
                  fontSize: '0.75rem',
                  color: link.isActive
                    ? '#ffffff'
                    : (isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.85)'),
                  textDecoration: 'none',
                  fontWeight: link.isActive ? '600' : '400',
                  transition: 'opacity 0.2s ease',
                  padding: '2px 6px',
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <HeaderActions
            showThemeToggle={config.showThemeToggle}
            showSiteSelector={config.showSiteSelector}
            showLanguageSelector={config.showLanguageSelector}
            isDarkMode={isDarkMode}
            headerTextColor={headerTextColor}
            shouldUseCategoryStyling={shouldUseCategoryStyling}
            brandColor={brandColor}
            onToggleTheme={handleToggleTheme}
          />

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
            suppressHydrationWarning
            style={{
              display: 'none',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              cursor: 'pointer',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '0',
            }}
          >
            <span style={{ display: 'block', width: '16px', height: '2px', borderRadius: '2px', background: '#ffffff' }} />
            <span style={{ display: 'block', width: '16px', height: '2px', borderRadius: '2px', background: '#ffffff' }} />
            <span style={{ display: 'block', width: '16px', height: '2px', borderRadius: '2px', background: '#ffffff' }} />
          </button>
        </div>
      </header>

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        navLinks={mobileNavLinksWithActive}
        isDarkMode={isDarkMode}
        siteColor={siteColor}
        brandColor={brandColor}
        headerTextColor={headerTextColor}
        shouldUseCategoryStyling={shouldUseCategoryStyling}
        categories={categories}
        categoryTags={categoryTags}
        selectedCategory={selectedCategory}
        setCategoryColor={setCategoryColor}
        setSelectedCategory={setSelectedCategory}
        getLocalizedHref={getLocalizedHref}
        router={router}
        t={t}
        currentSite={currentSite}
      />

      <style>{`
        @media (max-width: 768px) {
          header nav,
          header > div > div:last-child {
            display: none !important;
          }
          header > div > button:last-child {
            display: flex !important;
          }
          header > div {
            height: 40px !important;
          }
        }
        @media (min-width: 769px) {
          header > div > button:last-child {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}

export default function HeaderCompact({ config = DEFAULT_HEADER_CONFIG }: { config?: HeaderConfig }) {
  return (
    <Suspense fallback={<HeaderSkeleton />}>
      <HeaderCompactContent config={config} />
    </Suspense>
  );
}