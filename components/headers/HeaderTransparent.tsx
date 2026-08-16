// components/headers/HeaderTransparent.tsx
'use client';

import Link from 'next/link';
import { Suspense, useState, useEffect, useRef, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Logo from '@/components/headers/Logo';
import { useHeaderData } from './shared/useHeaderData';
import HeaderSkeleton from './shared/HeaderSkeleton';
import { HeaderActions } from './shared/HeaderActions';
import { MobileMenu } from './shared/MobileMenu';
import { DEFAULT_HEADER_CONFIG, HeaderConfig } from './types';
import HorizontalCategoryMenu from '@/components/menus/HorizontalMenu';
import MegaMenu from '@/components/menus/MegaMenu';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useWebsite } from '@/context/WebsiteContext';

// ============================================================
// TRANSPARENT HEADER - Supports Light & Dark Themes
// ============================================================

interface HeaderTransparentContentProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

function HeaderTransparentContent({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true
}: HeaderTransparentContentProps) {
  const pathname = usePathname();
  const { isDarkMode: themeIsDark } = useAppTheme();
  const { isSwitching: isSiteSwitching } = useWebsite();
  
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
  } = useHeaderData({ ...config, transparent: true });

  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [shouldUseSolidBg, setShouldUseSolidBg] = useState(false);
  const [headerTextColorState, setHeaderTextColorState] = useState('#ffffff');
  const [headerSubTextColorState, setHeaderSubTextColorState] = useState('rgba(255,255,255,0.7)');
  const [borderColorState, setBorderColorState] = useState('rgba(255,255,255,0.15)');
  const [backgroundColorState, setBackgroundColorState] = useState('transparent');
  const observerRef = useRef<MutationObserver | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  // Store previous state to prevent flashing during site switching
  const prevStateRef = useRef({
    backgroundColor: 'transparent',
    headerTextColor: '#ffffff',
    headerSubTextColor: 'rgba(255,255,255,0.7)',
    borderColor: 'rgba(255,255,255,0.15)',
    shouldUseSolidBg: false,
    siteColor: siteColor || '#0f3860',
  });

  // Check if we're on the contact page
  const isContactPage = pathname?.includes('/contact');

  // Get the website color (use brandColor if category styling is enabled, otherwise siteColor)
  const websiteColor = shouldUseCategoryStyling ? brandColor : siteColor;

  // Determine if dark theme is active (from either context or prop)
  const isDarkThemeActive = themeIsDark || isDarkMode;

  // Set initial load to false after first render
  useEffect(() => {
    setIsInitialLoad(false);
  }, []);

  // Memoize theme colors to prevent unnecessary re-renders
  const themeColors = useMemo(() => {
    const getThemeColors = (useSolid: boolean, isDark: boolean, isSwitchingSite: boolean = false) => {
      // DARK THEME - Always use dark background
      if (isDark) {
        return {
          bg: '#161b22',
          text: '#ffffff',
          subText: 'rgba(255,255,255,0.7)',
          border: 'rgba(255,255,255,0.08)',
          isDark: true,
        };
      }

      // LIGHT THEME - When switching sites, maintain the site color
      if (isSwitchingSite) {
        const colorToUse = prevStateRef.current.siteColor || websiteColor || '#0f3860';
        return {
          bg: colorToUse,
          text: '#ffffff',
          subText: 'rgba(255,255,255,0.8)',
          border: 'rgba(255,255,255,0.15)',
          isDark: false,
        };
      }

      // LIGHT THEME - Contact page
      if (isContactPage) {
        return {
          bg: websiteColor || '#0f3860',
          text: '#ffffff',
          subText: 'rgba(255,255,255,0.8)',
          border: 'rgba(255,255,255,0.15)',
          isDark: false,
        };
      }

      // LIGHT THEME - Solid background
      if (useSolid) {
        return {
          bg: websiteColor || '#0f3860',
          text: '#ffffff',
          subText: 'rgba(255,255,255,0.8)',
          border: 'rgba(255,255,255,0.15)',
          isDark: false,
        };
      }

      // LIGHT THEME - Transparent
      return {
        bg: 'transparent',
        text: '#ffffff',
        subText: 'rgba(255,255,255,0.7)',
        border: 'rgba(255,255,255,0.15)',
        isDark: false,
      };
    };

    return getThemeColors;
  }, [isContactPage, websiteColor]);

  // Get current colors based on state
  const getCurrentColors = () => {
    // If site is switching and in light mode, use previous site color
    if (isSiteSwitching && !isDarkThemeActive && prevStateRef.current) {
      const colors = themeColors(true, false, true);
      return {
        backgroundColor: colors.bg,
        headerTextColor: colors.text,
        headerSubTextColor: colors.subText,
        borderColor: colors.border,
        shouldUseSolidBg: true,
      };
    }

    // If site is switching in dark mode, use dark background
    if (isSiteSwitching && isDarkThemeActive) {
      const colors = themeColors(true, true, true);
      return {
        backgroundColor: colors.bg,
        headerTextColor: colors.text,
        headerSubTextColor: colors.subText,
        borderColor: colors.border,
        shouldUseSolidBg: true,
      };
    }

    if (isDarkThemeActive) {
      const colors = themeColors(true, true, false);
      return {
        backgroundColor: colors.bg,
        headerTextColor: colors.text,
        headerSubTextColor: colors.subText,
        borderColor: colors.border,
        shouldUseSolidBg: true,
      };
    }

    if (isContactPage || isScrolled) {
      const colors = themeColors(true, false, false);
      return {
        backgroundColor: colors.bg,
        headerTextColor: colors.text,
        headerSubTextColor: colors.subText,
        borderColor: colors.border,
        shouldUseSolidBg: true,
      };
    }

    // Check page background for light theme
    try {
      const mainContent = document.querySelector('main') || 
                         document.querySelector('[data-page-container]') ||
                         document.querySelector('.page-container') ||
                         document.querySelector('#__next > div') ||
                         document.body;
      
      const bgColor = window.getComputedStyle(mainContent).backgroundColor;
      const rgb = bgColor.match(/\d+/g);
      
      if (rgb && rgb.length >= 3) {
        const r = parseInt(rgb[0]);
        const g = parseInt(rgb[1]);
        const b = parseInt(rgb[2]);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const isLight = luminance > 0.5;
        
        if (isLight) {
          const colors = themeColors(true, false, false);
          return {
            backgroundColor: colors.bg,
            headerTextColor: colors.text,
            headerSubTextColor: colors.subText,
            borderColor: colors.border,
            shouldUseSolidBg: true,
          };
        }
      }
    } catch (error) {
      // Fall through to default
    }

    const colors = themeColors(false, false, false);
    return {
      backgroundColor: colors.bg,
      headerTextColor: colors.text,
      headerSubTextColor: colors.subText,
      borderColor: colors.border,
      shouldUseSolidBg: false,
    };
  };

  // Update state based on current conditions
  useEffect(() => {
    // Don't update if still loading and no previous state
    if (shouldShowLoading && isInitialLoad) {
      return;
    }

    const colors = getCurrentColors();
    
    // Store current state for future reference
    prevStateRef.current = {
      backgroundColor: colors.backgroundColor,
      headerTextColor: colors.headerTextColor,
      headerSubTextColor: colors.headerSubTextColor,
      borderColor: colors.borderColor,
      shouldUseSolidBg: colors.shouldUseSolidBg,
      siteColor: websiteColor || '#0f3860',
    };

    setBackgroundColorState(colors.backgroundColor);
    setHeaderTextColorState(colors.headerTextColor);
    setHeaderSubTextColorState(colors.headerSubTextColor);
    setBorderColorState(colors.borderColor);
    setShouldUseSolidBg(colors.shouldUseSolidBg);
  }, [isDarkThemeActive, isScrolled, isContactPage, isSiteSwitching, themeColors, websiteColor, shouldShowLoading, isInitialLoad]);

  // Detect page background color and adjust header
  useEffect(() => {
    // Skip if still loading
    if (shouldShowLoading && isInitialLoad) {
      return;
    }

    const detectPageBackground = () => {
      const colors = getCurrentColors();
      
      // Store current state
      prevStateRef.current = {
        backgroundColor: colors.backgroundColor,
        headerTextColor: colors.headerTextColor,
        headerSubTextColor: colors.headerSubTextColor,
        borderColor: colors.borderColor,
        shouldUseSolidBg: colors.shouldUseSolidBg,
        siteColor: websiteColor || '#0f3860',
      };

      setBackgroundColorState(colors.backgroundColor);
      setHeaderTextColorState(colors.headerTextColor);
      setHeaderSubTextColorState(colors.headerSubTextColor);
      setBorderColorState(colors.borderColor);
      setShouldUseSolidBg(colors.shouldUseSolidBg);
    };

    // Only run detection if not switching sites or if we need to update
    if (!isSiteSwitching) {
      detectPageBackground();
    }

    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled(scrolled);
      if (!isSiteSwitching && !(shouldShowLoading && isInitialLoad)) {
        detectPageBackground();
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', detectPageBackground);

    observerRef.current = new MutationObserver(() => {
      if (!isSiteSwitching && !(shouldShowLoading && isInitialLoad)) {
        detectPageBackground();
      }
    });
    
    observerRef.current.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'class'],
      childList: true,
      subtree: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', detectPageBackground);
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [isDarkThemeActive, isScrolled, isContactPage, isSiteSwitching, themeColors, websiteColor, shouldShowLoading, isInitialLoad]);

  const renderMenu = () => {
    // Show loading skeleton during initial load
    if (shouldShowLoading && isInitialLoad) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                width: '50px',
                height: '24px',
                background: 'rgba(255,255,255,0.08)',
                borderRadius: '4px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.1 + 0.1}s`,
              }}
            />
          ))}
        </div>
      );
    }

    // If switching sites, show a placeholder menu
    if (isSiteSwitching) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.7 }}>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                padding: '8px 14px',
                fontSize: '0.82rem',
                color: '#ffffff',
                background: 'rgba(255,255,255,0.06)',
                borderRadius: '8px',
                whiteSpace: 'nowrap',
              }}
            >
              {i === 1 ? 'Home' : i === 2 ? 'About' : i === 3 ? 'Services' : 'Contact'}
            </div>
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
          isDarkMode={isDarkThemeActive}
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
          isDarkMode: isDarkThemeActive,
          siteColor,
          textMain: headerTextColorState,
          textSub: headerSubTextColorState,
          borderLine: borderColorState,
          categoryColor: '',
          selectedCategory,
          headerFooterColor: '',
          setCategoryColor,
          setSelectedCategory,
        }}
        brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
        isDarkMode={isDarkThemeActive}
        selectedCategoryId={shouldShowActive ? selectedCategory : null}
      />
    );
  };

  // Get individual links
  const homeLink = navLinksWithActive.find(link => link.path === '/');
  const aboutLink = navLinksWithActive.find(link => link.path === '/about');
  const contactLink = navLinksWithActive.find(link => link.path === '/contact');

  // Link style with ALWAYS WHITE text
  const linkStyle = (isActive: boolean, isHovered: boolean) => ({
    position: 'relative' as const,
    padding: '8px 14px',
    fontSize: '0.82rem',
    fontWeight: isActive ? '600' : '400',
    color: '#ffffff',
    textDecoration: 'none' as const,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    background: isActive 
      ? 'rgba(255,255,255,0.15)' 
      : (isHovered ? 'rgba(255,255,255,0.08)' : 'transparent'),
    borderRadius: '8px',
    whiteSpace: 'nowrap' as const,
    letterSpacing: isActive ? '0.3px' : '0px',
    backdropFilter: isHovered ? 'blur(8px)' : 'none',
    WebkitBackdropFilter: isHovered ? 'blur(8px)' : 'none',
  });

  // Active indicator - ALWAYS white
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

  const isTransparent = backgroundColorState === 'transparent' && !isDarkThemeActive;

  // If loading and initial load, show skeleton
  if (shouldShowLoading && isInitialLoad) {
    return (
      <HeaderSkeleton 
        variant="transparent" 
        isDarkMode={isDarkThemeActive}
        siteColor={websiteColor}
      />
    );
  }

  return (
    <>
      <header
        className={className}
        data-contact-page={isContactPage}
        data-dark-theme={isDarkThemeActive}
        data-switching={isSiteSwitching}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          backgroundColor: backgroundColorState,
          backdropFilter: isTransparent ? 'blur(16px)' : 'blur(0px)',
          WebkitBackdropFilter: isTransparent ? 'blur(16px)' : 'blur(0px)',
          borderBottom: (shouldUseSolidBg || isDarkThemeActive) ? `1px solid ${borderColorState}` : 'none',
          width: '100%',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          flexShrink: 0,
          padding: '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          pointerEvents: isSiteSwitching ? 'none' : 'auto',
          opacity: isSiteSwitching ? 0.9 : 1,
          boxShadow: (shouldUseSolidBg || isDarkThemeActive) 
            ? (isDarkThemeActive ? '0 4px 24px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.06)')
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
          <div style={{ display: 'flex', alignItems: 'center', gap: showSubtitle ? '16px' : '0px' }}>
            <Logo 
              theme={{
                isDarkMode: isDarkThemeActive,
                siteColor,
                textMain: '#ffffff',
                textSub: 'rgba(255,255,255,0.7)',
                borderLine: borderColorState,
                categoryColor: '',
                selectedCategory,
                headerFooterColor: '',
                setCategoryColor,
                setSelectedCategory,
              }} 
              brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
              size="default"
              lightMode={false}
            />
            
            {/* Decorative divider - only show when subtitle is visible */}
            {showSubtitle && (
              <div
                style={{
                  width: '1px',
                  height: '24px',
                  background: borderColorState,
                  display: 'block',
                }}
              />
            )}
            
            {/* Tagline or subtitle - ALWAYS white */}
            {showSubtitle && (
              <span
                style={{
                  fontSize: '0.7rem',
                  color: 'rgba(255,255,255,0.7)',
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
                background: borderColorState,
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
                background: borderColorState,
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
                background: borderColorState,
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
                isDarkMode={isDarkThemeActive}
                headerTextColor="#ffffff"
                shouldUseCategoryStyling={false}
                brandColor={siteColor}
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
                  border: `1px solid ${borderColorState}`,
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'none',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: (shouldUseSolidBg || isDarkThemeActive) 
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(255,255,255,0.08)',
                  color: '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'all 0.2s ease',
                  backdropFilter: isTransparent ? 'blur(8px)' : 'none',
                  WebkitBackdropFilter: isTransparent ? 'blur(8px)' : 'none',
                }}
              >
                {isDarkThemeActive ? '☀️' : '🌙'}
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
                background: (shouldUseSolidBg || isDarkThemeActive) 
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(255,255,255,0.06)',
                border: `2px solid ${isMobileMenuOpen ? borderColorState : borderColorState}`,
                cursor: 'pointer',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                backdropFilter: isTransparent ? 'blur(8px)' : 'none',
                WebkitBackdropFilter: isTransparent ? 'blur(8px)' : 'none',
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
        isDarkMode={isDarkThemeActive}
        siteColor={siteColor}
        brandColor={brandColor}
        headerTextColor="#ffffff"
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

        /* ============================================= */
        /* CONTACT PAGE SPECIFIC STYLES - REDUCE GAP    */
        /* ============================================= */
        [data-contact-page="true"] ~ .page-container,
        [data-contact-page="true"] ~ main,
        [data-contact-page="true"] + .page-container,
        [data-contact-page="true"] + main,
        [data-contact-page="true"] ~ div > div[style*="padding-top"],
        [data-contact-page="true"] + div > div[style*="padding-top"] {
          padding-top: 60px !important;
        }

        /* For mobile */
        @media (max-width: 768px) {
          [data-contact-page="true"] ~ .page-container,
          [data-contact-page="true"] ~ main,
          [data-contact-page="true"] + .page-container,
          [data-contact-page="true"] + main,
          [data-contact-page="true"] ~ div > div[style*="padding-top"],
          [data-contact-page="true"] + div > div[style*="padding-top"] {
            padding-top: 52px !important;
          }
        }

        @media (max-width: 480px) {
          [data-contact-page="true"] ~ .page-container,
          [data-contact-page="true"] ~ main,
          [data-contact-page="true"] + .page-container,
          [data-contact-page="true"] + main,
          [data-contact-page="true"] ~ div > div[style*="padding-top"],
          [data-contact-page="true"] + div > div[style*="padding-top"] {
            padding-top: 46px !important;
          }
        }
      `}</style>
    </>
  );
}

interface HeaderTransparentProps {
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

export default function HeaderTransparent({ 
  config = DEFAULT_HEADER_CONFIG, 
  className = '',
  menuPosition = 'center',
  showSubtitle = true
}: HeaderTransparentProps) {
  return (
    <Suspense fallback={<HeaderSkeleton variant="transparent" />}>
      <HeaderTransparentContent 
        config={config} 
        className={className}
        menuPosition={menuPosition}
        showSubtitle={showSubtitle}
      />
    </Suspense>
  );
}