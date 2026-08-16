// components/headers/HeaderCentered.tsx
'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import Logo from '@/components/headers/Logo';
import { useHeaderData } from './shared/useHeaderData';
import HeaderSkeleton from './shared/HeaderSkeleton';
import { HeaderActions } from './shared/HeaderActions';
import { MobileMenu } from './shared/MobileMenu';
import { DEFAULT_HEADER_CONFIG, HeaderConfig } from './types';
import HorizontalCategoryMenu from '@/components/menus/HorizontalMenu';
import MegaMenu from '@/components/menus/MegaMenu';

// ============================================================
// CENTERED HEADER WITH UNIQUE DESIGN
// Logo on left, floating pill navigation with white active indicators
// Configurable menu position: left, center, right
// Configurable subtitle visibility: true/false
// ============================================================

interface HeaderCenteredContentProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

function HeaderCenteredContent({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true
}: HeaderCenteredContentProps) {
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

  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  const renderMenu = () => {
    if (shouldShowLoading) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                width: '50px',
                height: '24px',
                background: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.1)',
                borderRadius: '4px',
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
          borderLine: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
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

  // Link style matching the menu components
  const linkStyle = (isActive: boolean, isHovered: boolean) => ({
    position: 'relative' as const,
    padding: '8px 14px',
    fontSize: '0.82rem',
    fontWeight: isActive ? '600' : '400',
    color: isActive 
      ? '#ffffff' 
      : (isHovered ? '#ffffff' : (isDarkMode ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.8)')),
    textDecoration: 'none' as const,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    background: isActive 
      ? 'rgba(255,255,255,0.12)' 
      : (isHovered ? 'rgba(255,255,255,0.06)' : 'transparent'),
    borderRadius: '8px',
    whiteSpace: 'nowrap' as const,
    letterSpacing: isActive ? '0.3px' : '0px',
    backdropFilter: isHovered ? 'blur(8px)' : 'none',
    WebkitBackdropFilter: isHovered ? 'blur(8px)' : 'none',
  });

  // Active indicator - White underline matching MegaMenu and HorizontalMenu style
  const activeIndicatorStyle = (isActive: boolean) => ({
    position: 'absolute' as const,
    bottom: '2px',
    left: '50%',
    transform: isActive ? 'translateX(-50%) scaleX(1)' : 'translateX(-50%) scaleX(0)',
    width: '20px',
    height: '2px',
    borderRadius: '2px',
    background: '#ffffff',
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    opacity: isActive ? 0.8 : 0,
    boxShadow: '0 0 8px rgba(255,255,255,0.3)',
  });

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
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${
            shouldUseCategoryStyling || !isDarkMode 
              ? 'rgba(255,255,255,0.08)' 
              : isDarkMode 
              ? 'rgba(255,255,255,0.04)' 
              : 'rgba(0,0,0,0.04)'
          }`,
          width: '100%',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          flexShrink: 0,
          padding: '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          boxShadow: isDarkMode 
            ? '0 1px 3px rgba(0,0,0,0.3)' 
            : '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* Left: Logo with decorative accent */}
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

          {/* Center: Navigation with floating pill design */}
          <nav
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
                style={linkStyle(homeLink.isActive, hoveredLink === 'home')}
                onMouseEnter={() => setHoveredLink('home')}
                onMouseLeave={() => setHoveredLink(null)}
              >
                {homeLink.label}
                <span style={activeIndicatorStyle(homeLink.isActive)} />
              </Link>
            )}

            {/* Menu Separator */}
            <span
              style={{
                width: '1px',
                height: '20px',
                background: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.08)',
                margin: '0 4px',
              }}
            />

            {/* Menu - Categories */}
            <div style={{ display: 'flex', alignItems: 'center', padding: '0 4px' }}>
              {renderMenu()}
            </div>

            {/* Menu Separator */}
            <span
              style={{
                width: '1px',
                height: '20px',
                background: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.08)',
                margin: '0 4px',
              }}
            />

            {/* About Link */}
            {aboutLink && (
              <Link
                href={getLocalizedHref(aboutLink.path)}
                style={linkStyle(aboutLink.isActive, hoveredLink === 'about')}
                onMouseEnter={() => setHoveredLink('about')}
                onMouseLeave={() => setHoveredLink(null)}
              >
                {aboutLink.label}
                <span style={activeIndicatorStyle(aboutLink.isActive)} />
              </Link>
            )}

            {/* Separator between About and Contact */}
            <span
              style={{
                width: '1px',
                height: '20px',
                background: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.08)',
                margin: '0 4px',
              }}
            />

            {/* Contact Link */}
            {contactLink && (
              <Link
                href={getLocalizedHref(contactLink.path)}
                style={linkStyle(contactLink.isActive, hoveredLink === 'contact')}
                onMouseEnter={() => setHoveredLink('contact')}
                onMouseLeave={() => setHoveredLink(null)}
              >
                {contactLink.label}
                <span style={activeIndicatorStyle(contactLink.isActive)} />
              </Link>
            )}
          </nav>

          {/* Right: Actions with enhanced design */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Desktop Actions */}
            <div className="desktop-actions-wrapper">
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

            {/* Mobile Theme Toggle */}
            {config.showThemeToggle && (
              <button
                onClick={handleToggleTheme}
                aria-label="Toggle theme"
                suppressHydrationWarning
                className="mobile-theme-toggle"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  border: 'none',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'none',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                }}
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
            )}

            {/* Mobile Menu Button - Unique ring design */}
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
              suppressHydrationWarning
              className="mobile-menu-button"
              style={{
                display: 'none',
                position: 'relative',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.08)',
                border: `2px solid ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.12)'}`,
                cursor: 'pointer',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                WebkitTapHighlightColor: 'transparent',
                padding: '0',
                transform: isMobileMenuOpen ? 'scale(0.92) rotate(90deg)' : 'scale(1) rotate(0deg)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: '18px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  transform: isMobileMenuOpen
                    ? 'rotate(45deg) translate(4px, 4px)'
                    : 'none',
                  opacity: isMobileMenuOpen ? 0.8 : 1,
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '18px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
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
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  transform: isMobileMenuOpen
                    ? 'rotate(-45deg) translate(4px, -4px)'
                    : 'none',
                  opacity: isMobileMenuOpen ? 0.8 : 1,
                }}
              />
              {/* Decorative ring glow */}
              <span
                style={{
                  position: 'absolute',
                  inset: '-4px',
                  borderRadius: '50%',
                  border: `1px solid ${shouldUseCategoryStyling ? brandColor : siteColor}`,
                  opacity: isMobileMenuOpen ? 0.3 : 0,
                  transition: 'all 0.4s ease',
                  pointerEvents: 'none',
                  transform: isMobileMenuOpen ? 'scale(1)' : 'scale(0.8)',
                }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu - Auto-detects websites and languages from context */}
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
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        /* Desktop styles */
        @media (min-width: 769px) {
          .mobile-theme-toggle,
          .mobile-menu-button {
            display: none !important;
          }
          .desktop-actions-wrapper {
            display: block !important;
          }
          .mobile-menu-overlay,
          .mobile-menu-panel {
            display: none !important;
          }
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          header nav,
          .desktop-actions-wrapper {
            display: none !important;
          }
          
          .mobile-theme-toggle,
          .mobile-menu-button {
            display: flex !important;
          }
          
          header {
            padding: 0 16px !important;
            height: 56px !important;
          }
          
          header > div > div:first-child > span {
            display: none !important;
          }
          
          header > div > div:first-child > div {
            display: none !important;
          }

          /* Mobile actions container */
          .mobile-actions {
            display: flex !important;
            align-items: center;
            gap: 6px;
          }
        }

        @media (max-width: 480px) {
          header {
            padding: 0 12px !important;
            height: 50px !important;
          }
        }
      `}</style>
    </>
  );
}

// ============================================================
// EXPORT WITH CONFIGURABLE OPTIONS
// ============================================================

interface HeaderCenteredProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

export default function HeaderCentered({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true
}: HeaderCenteredProps) {
  return (
    <Suspense fallback={<HeaderSkeleton variant="default" />}>
      <HeaderCenteredContent 
        config={config} 
        className={className} 
        menuPosition={menuPosition}
        showSubtitle={showSubtitle}
      />
    </Suspense>
  );
}