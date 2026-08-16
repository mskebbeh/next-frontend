// components/headers/HeaderMinimal.tsx
'use client';

import Link from 'next/link';
import { Suspense, useState, useRef, useEffect } from 'react';
import Logo from '@/components/headers/Logo';
import { useHeaderData } from './shared/useHeaderData';
import HeaderSkeleton from './shared/HeaderSkeleton';
import { HeaderActions } from './shared/HeaderActions';
import { MobileMenu } from './shared/MobileMenu';
import { DEFAULT_HEADER_CONFIG, HeaderConfig } from './types';
import HorizontalCategoryMenu from '@/components/menus/HorizontalMenu';
import MegaMenu from '@/components/menus/MegaMenu';

// ============================================================
// PREMIUM MINIMAL HEADER - Modern Luxury Design
// Taller header, configurable menu position, premium styling
// ============================================================

interface HeaderMinimalContentProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

function HeaderMinimalContent({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true
}: HeaderMinimalContentProps) {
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
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Scroll detection for dynamic header
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderMenu = () => {
    if (shouldShowLoading) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                width: '45px',
                height: '20px',
                background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.08)',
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

  // Premium link style with underline indicator
  const linkStyle = (isActive: boolean, isHovered: boolean) => ({
    position: 'relative' as const,
    padding: '8px 18px',
    fontSize: '0.85rem',
    fontWeight: isActive ? '600' : '400',
    color: isActive 
      ? '#ffffff' 
      : (isHovered ? '#ffffff' : (isDarkMode ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.8)')),
    textDecoration: 'none' as const,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    background: isActive 
      ? 'rgba(255,255,255,0.10)' 
      : (isHovered ? 'rgba(255,255,255,0.05)' : 'transparent'),
    borderRadius: '8px',
    whiteSpace: 'nowrap' as const,
    letterSpacing: isActive ? '0.3px' : '0px',
  });

  // Clean underline indicator
  const underlineIndicator = (isActive: boolean) => ({
    position: 'absolute' as const,
    bottom: '4px',
    left: '50%',
    transform: isActive ? 'translateX(-50%) scaleX(1)' : 'translateX(-50%) scaleX(0)',
    width: '24px',
    height: '2.5px',
    borderRadius: '2px',
    background: '#ffffff',
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    opacity: isActive ? 0.9 : 0,
    boxShadow: '0 0 12px rgba(255,255,255,0.25)',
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
        ref={headerRef}
        className={className}
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: scrolled 
            ? isDarkMode 
              ? `${headerBg}dd` 
              : `${headerBg}dd`
            : headerBg,
          backdropFilter: scrolled ? 'blur(24px) saturate(1.2)' : 'blur(16px) saturate(1)',
          WebkitBackdropFilter: scrolled ? 'blur(24px) saturate(1.2)' : 'blur(16px) saturate(1)',
          borderBottom: `1px solid ${
            shouldUseCategoryStyling || !isDarkMode 
              ? `rgba(255,255,255,${scrolled ? 0.12 : 0.06})` 
              : isDarkMode 
              ? `rgba(255,255,255,${scrolled ? 0.08 : 0.04})` 
              : `rgba(0,0,0,${scrolled ? 0.08 : 0.04})`
          }`,
          width: '100%',
          transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          flexShrink: 0,
          padding: scrolled ? '0 24px' : '0 32px',
          height: scrolled ? '64px' : '80px',
          display: 'flex',
          alignItems: 'center',
          boxShadow: scrolled 
            ? (isDarkMode 
              ? '0 4px 40px rgba(0,0,0,0.4)' 
              : '0 4px 40px rgba(0,0,0,0.08)')
            : 'none',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: showSubtitle ? '16px' : '0px', flexShrink: 0 }}>
            <Logo 
              theme={{
                isDarkMode,
                siteColor,
                textMain: headerTextColor,
                textSub: 'rgba(255,255,255,0.4)',
                borderLine: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                categoryColor: '',
                selectedCategory,
                headerFooterColor: '',
                setCategoryColor,
                setSelectedCategory,
              }} 
              brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
              size={scrolled ? 'small' : 'default'}
            />
            
            {/* Decorative divider - only show when subtitle is visible */}
            {showSubtitle && (
              <div
                style={{
                  width: '1px',
                  height: scrolled ? '20px' : '28px',
                  background: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.12)',
                  display: 'block',
                  transition: 'all 0.4s ease',
                }}
              />
            )}
            
            {/* Tagline or subtitle - controlled by showSubtitle prop */}
            {showSubtitle && (
              <span
                style={{
                  fontSize: scrolled ? '0.6rem' : '0.7rem',
                  color: isDarkMode ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.6)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  fontWeight: '300',
                  display: 'block',
                  transition: 'all 0.4s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentSite?.subtitle || 'Subtitle'}
              </span>
            )}
          </div>

          {/* Center/Left/Right: Navigation with premium design */}
          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              flex: 1,
              padding: '0 20px',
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
                <span style={underlineIndicator(homeLink.isActive)} />
              </Link>
            )}

            {/* Separator */}
            <span
              style={{
                width: '1px',
                height: scrolled ? '20px' : '28px',
                background: `linear-gradient(to bottom, transparent, ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.1)'}, transparent)`,
                margin: '0 6px',
              }}
            />

            {/* Menu - Categories */}
            <div style={{ display: 'flex', alignItems: 'center', padding: '0 4px' }}>
              {renderMenu()}
            </div>

            {/* Separator */}
            <span
              style={{
                width: '1px',
                height: scrolled ? '20px' : '28px',
                background: `linear-gradient(to bottom, transparent, ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.1)'}, transparent)`,
                margin: '0 6px',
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
                <span style={underlineIndicator(aboutLink.isActive)} />
              </Link>
            )}

            {/* Separator between About and Contact */}
            <span
              style={{
                width: '1px',
                height: scrolled ? '20px' : '28px',
                background: `linear-gradient(to bottom, transparent, ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.1)'}, transparent)`,
                margin: '0 6px',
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
                <span style={underlineIndicator(contactLink.isActive)} />
              </Link>
            )}
          </nav>

          {/* Right: Premium actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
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
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.1)'}`,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'none',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)',
                  color: '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                }}
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
            )}

            {/* Premium Luxe Mobile Menu Button */}
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
              suppressHydrationWarning
              className="mobile-menu-button"
              style={{
                display: 'none',
                position: 'relative',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: isDarkMode 
                  ? `rgba(255,255,255,${isMobileMenuOpen ? 0.12 : 0.04})` 
                  : `rgba(255,255,255,${isMobileMenuOpen ? 0.15 : 0.06})`,
                border: `2px solid ${isDarkMode 
                  ? `rgba(255,255,255,${isMobileMenuOpen ? 0.2 : 0.06})` 
                  : `rgba(255,255,255,${isMobileMenuOpen ? 0.25 : 0.08})`
                }`,
                cursor: 'pointer',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                WebkitTapHighlightColor: 'transparent',
                padding: '0',
                transform: isMobileMenuOpen ? 'scale(0.9) rotate(180deg)' : 'scale(1) rotate(0deg)',
                boxShadow: isMobileMenuOpen 
                  ? `0 0 30px ${shouldUseCategoryStyling ? brandColor : siteColor}20` 
                  : 'none',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: '20px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  transform: isMobileMenuOpen
                    ? 'rotate(45deg) translate(5px, 5px)'
                    : 'none',
                  opacity: isMobileMenuOpen ? 0.8 : 1,
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '20px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  opacity: isMobileMenuOpen ? 0 : 1,
                  transform: isMobileMenuOpen ? 'scaleX(0)' : 'scaleX(1)',
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '20px',
                  height: '2px',
                  borderRadius: '2px',
                  background: '#ffffff',
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  transformOrigin: 'center',
                  transform: isMobileMenuOpen
                    ? 'rotate(-45deg) translate(5px, -5px)'
                    : 'none',
                  opacity: isMobileMenuOpen ? 0.8 : 1,
                }}
              />
              
              {/* Glow ring */}
              <span
                style={{
                  position: 'absolute',
                  inset: '-6px',
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}25, transparent 70%)`,
                  opacity: isMobileMenuOpen ? 0.6 : 0,
                  transition: 'all 0.6s ease',
                  pointerEvents: 'none',
                  transform: isMobileMenuOpen ? 'scale(1.3)' : 'scale(0.6)',
                }}
              />
              
              {/* Outer ring */}
              <span
                style={{
                  position: 'absolute',
                  inset: '-4px',
                  borderRadius: '50%',
                  border: `2px solid ${shouldUseCategoryStyling ? brandColor : siteColor}`,
                  opacity: isMobileMenuOpen ? 0.3 : 0,
                  transition: 'all 0.6s ease',
                  pointerEvents: 'none',
                  transform: isMobileMenuOpen ? 'scale(1)' : 'scale(0.6)',
                  animation: isMobileMenuOpen ? 'spin-ring 3s linear infinite' : 'none',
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
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        @keyframes spin-ring {
          0% { transform: rotate(0deg) scale(1); }
          100% { transform: rotate(360deg) scale(1); }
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
            height: 60px !important;
          }
          
          header > div > div:first-child > div:last-child {
            display: none !important;
          }

          .mobile-actions {
            display: flex !important;
            align-items: center;
            gap: 6px;
          }
        }

        @media (max-width: 480px) {
          header {
            padding: 0 12px !important;
            height: 54px !important;
          }
          
          .mobile-theme-toggle {
            width: 32px !important;
            height: 32px !important;
            font-size: 0.8rem !important;
          }
          
          .mobile-menu-button {
            width: 36px !important;
            height: 36px !important;
          }
          
          .mobile-menu-button span {
            width: 16px !important;
          }
        }
      `}</style>
    </>
  );
}

// ============================================================
// EXPORT WITH CONFIGURABLE MENU POSITION AND SUBTITLE
// ============================================================

interface HeaderMinimalProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

export default function HeaderMinimal({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true
}: HeaderMinimalProps) {
  return (
    <Suspense fallback={<HeaderSkeleton variant="minimal" />}>
      <HeaderMinimalContent 
        config={config} 
        className={className} 
        menuPosition={menuPosition}
        showSubtitle={showSubtitle}
      />
    </Suspense>
  );
}