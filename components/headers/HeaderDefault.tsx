// components/headers/HeaderDefault.tsx
'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import Logo from '@/components/headers/Logo';
import { useHeaderData } from './shared/useHeaderData';
import HeaderSkeleton from './shared/HeaderSkeleton';
import { HeaderActions } from './shared/HeaderActions';
import { MobileMenu } from './shared/MobileMenu';
import { DEFAULT_HEADER_CONFIG, HeaderConfig } from './types';
import HorizontalCategoryMenu from '@/components/menus/HorizontalMenu';
import MegaMenu from '@/components/menus/MegaMenu';

interface HeaderDefaultProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

function HeaderDefaultContent({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true,
}: HeaderDefaultProps) {
  const {
    headerBg,
    headerTextColor,
    headerSubTextColor,
    shouldUseCategoryStyling,
    brandColor,
    siteColor,
    categoryColor,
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
    posts,
    navigationType,
    isListingsPage,
    isPostPage,
    selectedCategory,
    setCategoryColor,
    setSelectedCategory,
    shouldShowLoading,
    forceUpdate,
    locale,
    siteSlug,
  } = useHeaderData(config);

  const renderMenu = () => {
    if (shouldShowLoading) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                width: '60px',
                height: '28px',
                background: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.15)',
                borderRadius: '6px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.1 + 0.1}s`,
              }}
            />
          ))}
        </div>
      );
    }

    if (!categories || categories.length === 0) return null;

    const isHorizontal = navigationType?.includes('Horizontal Menu');
    const isMultiple = navigationType?.includes('Multiple Dropdown');
    const shouldShowActive = isListingsPage() || isPostPage();

    if (isHorizontal || isMultiple) {
      return (
        <HorizontalCategoryMenu
          key={`menu-${currentSite?.id}-${locale}-${forceUpdate}`}
          categories={categories}
          tags={categoryTags}
          posts={isMultiple ? posts : undefined}
          isDarkMode={isDarkMode}
          siteColor={shouldUseCategoryStyling ? brandColor : siteColor}
          selectedCategoryId={shouldShowActive ? selectedCategory : null}
          maxVisibleItems={4}
        />
      );
    }

    return (
      <MegaMenu
        key={`mega-${currentSite?.id}-${locale}-${forceUpdate}`}
        theme={{
          isDarkMode,
          siteColor,
          textMain: headerTextColor,
          textSub: headerSubTextColor,
          borderLine: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
          categoryColor: '',
          selectedCategory,
          headerFooterColor: '',
          setCategoryColor,
          setSelectedCategory,
        }}
        brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
        isDarkMode={isDarkMode}
        selectedCategoryId={shouldShowActive ? selectedCategory : null}
      />
    );
  };

  // Get individual links
  const homeLink = navLinksWithActive.find(link => link.path === '/');
  const aboutLink = navLinksWithActive.find(link => link.path === '/about');
  const contactLink = navLinksWithActive.find(link => link.path === '/contact');

  // Get menu position styles
  const getMenuPositionStyles = () => {
    switch (menuPosition) {
      case 'left':
        return { justifyContent: 'flex-start' };
      case 'right':
        return { justifyContent: 'flex-end' };
      case 'center':
      default:
        return { justifyContent: 'center' };
    }
  };

  return (
    <>
      <header
        className={className}
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: headerBg,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${
            shouldUseCategoryStyling || !isDarkMode 
              ? 'rgba(255,255,255,0.1)' 
              : isDarkMode 
              ? 'rgba(255,255,255,0.05)' 
              : 'rgba(0,0,0,0.05)'
          }`,
          width: '100%',
          transition: 'background-color 0.3s ease',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            padding: '0 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '56px',
          }}
        >
          {/* Left: Logo with decorative accent and subtitle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: showSubtitle ? '16px' : '0px' }}>
            <Logo 
              theme={{
                isDarkMode,
                siteColor,
                textMain: headerTextColor,
                textSub: 'rgba(255,255,255,0.5)',
                borderLine: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                categoryColor: '',
                selectedCategory,
                headerFooterColor: '',
                setCategoryColor,
                setSelectedCategory,
              }} 
              brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
              size="default"
            />
            
            {/* Decorative divider - only show when subtitle is visible */}
            {showSubtitle && (
              <div
                style={{
                  width: '1px',
                  height: '24px',
                  background: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.12)',
                  display: 'block',
                }}
              />
            )}
            
            {/* Tagline or subtitle - controlled by showSubtitle prop */}
            {showSubtitle && (
              <span
                style={{
                  fontSize: '0.7rem',
                  color: isDarkMode ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.6)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  fontWeight: '300',
                  display: 'block',
                }}
              >
                {currentSite?.subtitle || 'Premium'}
              </span>
            )}
          </div>

          {/* Navigation - Center - Desktop Only */}
          <nav
            className="desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              flex: 1,
              padding: '0 16px',
              ...getMenuPositionStyles(),
            }}
          >
            {/* Home Link */}
            {homeLink && (
              <Link
                href={getLocalizedHref(homeLink.path)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: homeLink.isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  color: homeLink.isActive
                    ? '#ffffff'
                    : (isDarkMode ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.9)'),
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: homeLink.isActive ? '600' : '500',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {homeLink.label}
              </Link>
            )}

            {/* Menu - Between Home and About */}
            <div style={{ padding: '4px 0', display: 'flex', alignItems: 'center' }}>
              {renderMenu()}
            </div>

            {/* About Link */}
            {aboutLink && (
              <Link
                href={getLocalizedHref(aboutLink.path)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: aboutLink.isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  color: aboutLink.isActive
                    ? '#ffffff'
                    : (isDarkMode ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.9)'),
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: aboutLink.isActive ? '600' : '500',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {aboutLink.label}
              </Link>
            )}

            {/* Contact Link */}
            {contactLink && (
              <Link
                href={getLocalizedHref(contactLink.path)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: contactLink.isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  color: contactLink.isActive
                    ? '#ffffff'
                    : (isDarkMode ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.9)'),
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: contactLink.isActive ? '600' : '500',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {contactLink.label}
              </Link>
            )}
          </nav>

          {/* Actions - Right - Desktop Only */}
          <div className="desktop-actions">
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
          </div>

          {/* Mobile Actions - Only Theme Toggle and Menu Button */}
          <div className="mobile-actions">
            {config.showThemeToggle && (
              <button
                onClick={handleToggleTheme}
                aria-label="Toggle theme"
                suppressHydrationWarning
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: 'none',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                }}
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
            )}
            
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
              suppressHydrationWarning
              style={{
                position: 'relative',
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                WebkitTapHighlightColor: 'transparent',
                padding: '0',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: '18px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  transform: isMobileMenuOpen
                    ? 'rotate(45deg) translate(4px, 4px)'
                    : 'none',
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '18px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  opacity: isMobileMenuOpen ? 0 : 1,
                  transform: isMobileMenuOpen ? 'scaleX(0)' : 'scaleX(1)',
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '18px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  transform: isMobileMenuOpen
                    ? 'rotate(-45deg) translate(4px, -4px)'
                    : 'none',
                }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        navLinks={mobileNavLinksWithActive}
        isDarkMode={isDarkMode}
        siteColor={siteColor}
        brandColor={brandColor}
        headerTextColor={headerTextColor}
        shouldUseCategoryStyling={shouldUseCategoryStyling}
        categoryColor={categoryColor}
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
          .desktop-nav,
          .desktop-actions {
            display: none !important;
          }
          .mobile-actions {
            display: flex !important;
          }
          header > div {
            height: 48px !important;
          }
          header > div > div:first-child > span {
            display: none !important;
          }
          header > div > div:first-child > div {
            display: none !important;
          }
        }
        @media (min-width: 769px) {
          .mobile-actions {
            display: none !important;
          }
          .mobile-menu-overlay,
          .mobile-menu-panel {
            display: none !important;
          }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </>
  );
}

export default function HeaderDefault({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true,
}: HeaderDefaultProps) {
  return (
    <Suspense fallback={<HeaderSkeleton variant="default" />}>
      <HeaderDefaultContent 
        config={config} 
        className={className}
        menuPosition={menuPosition}
        showSubtitle={showSubtitle}
      />
    </Suspense>
  );
}