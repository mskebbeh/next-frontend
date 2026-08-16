// components/headers/shared/MobileMenu.tsx
'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { getImageUrl } from '@/utils/helpers'; // ✅ Import from helpers
import { remoteApi } from '@/api/remoteApi';
import { useWebsite } from '@/context/WebsiteContext';
import { useLanguage } from '@/context/LanguageContext';

// ============================================
// Mobile Website Selector - Self-contained
// ============================================
function MobileWebsiteSelector({ 
  onClose,
  isDarkMode,
  siteColor,
  shouldUseCategoryStyling,
  brandColor
}: { 
  onClose: () => void;
  isDarkMode: boolean;
  siteColor: string;
  shouldUseCategoryStyling: boolean;
  brandColor: string;
}) {
  const { 
    currentSite, 
    activeSites, 
    isLoading: sitesLoading,
    switchSite,
    isSwitching: isSiteSwitching,
    triggerLogoRefresh,
  } = useWebsite();
  
  const [isChanging, setIsChanging] = useState(false);

  const handleSiteChange = useCallback(async (siteId: number, siteName: string) => {
    if (siteId === currentSite?.id) {
      onClose();
      return;
    }

    try {
      setIsChanging(true);
      await switchSite(siteName);
      triggerLogoRefresh();
      onClose();
    } catch (error) {
      console.error('Failed to switch site:', error);
      setIsChanging(false);
    } finally {
      setIsChanging(false);
    }
  }, [currentSite, switchSite, triggerLogoRefresh, onClose]);

  if (sitesLoading || activeSites.length <= 1) {
    return null;
  }

  const isLoading = isSiteSwitching || isChanging;
  const activeColor = isDarkMode ? '#ffffff' : siteColor;
  const inactiveColor = isDarkMode ? '#d0d0d0' : '#444';
  const checkColor = isDarkMode ? '#ffffff' : siteColor;

  return (
    <div
      style={{
        padding: '12px 14px',
        borderRadius: '10px',
        border: `1px solid ${
          isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
        }`,
        backgroundColor: isDarkMode
          ? 'rgba(255,255,255,0.02)'
          : 'rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ 
        marginBottom: '8px', 
        fontSize: '0.65rem', 
        opacity: 0.5, 
        fontWeight: '600',
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        color: isDarkMode ? '#8b949e' : '#6b7280'
      }}>
        Switch Website
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {activeSites.map((site: any) => {
          const isActive = currentSite?.id === site.id;
          return (
            <button
              key={site.id}
              onClick={() => handleSiteChange(site.id, site.site_name)}
              disabled={isLoading}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: isActive
                  ? `2px solid ${shouldUseCategoryStyling ? brandColor : siteColor}` 
                  : `1px solid ${
                      isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'
                    }`,
                background: isActive
                  ? shouldUseCategoryStyling
                    ? `${brandColor}15`
                    : `${siteColor}10`
                  : isDarkMode
                  ? 'rgba(255,255,255,0.03)'
                  : 'rgba(0,0,0,0.02)',
                color: isActive ? activeColor : inactiveColor,
                fontSize: '0.75rem',
                cursor: isLoading ? 'default' : 'pointer',
                fontWeight: isActive ? '600' : '400',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                WebkitTapHighlightColor: 'transparent',
                opacity: isLoading && !isActive ? 0.5 : 1,
                flex: '1 0 auto',
                minWidth: '80px',
                justifyContent: 'center',
              }}
            >
              {site.logo ? (
                <img
                  src={getImageUrl(site.logo, 'settings') || ''}
                  alt={site.site_name}
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '3px',
                    objectFit: 'contain',
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span style={{ fontSize: '0.8rem' }}>🏢</span>
              )}
              <span>{site.site_name}</span>
              {site.is_default === 1 && (
                <span style={{ 
                  fontSize: '0.5rem', 
                  opacity: 0.4,
                  marginLeft: '1px',
                }}>
                  ★
                </span>
              )}
              {isActive && (
                <span style={{ 
                  color: checkColor,
                  fontSize: '0.7rem',
                }}>
                  ✓
                </span>
              )}
              {isLoading && isActive && (
                <span style={{ 
                  display: 'inline-block',
                  width: '10px',
                  height: '10px',
                  border: '2px solid rgba(5,98,210,0.3)',
                  borderTop: `2px solid ${siteColor}`,
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// Mobile Language Selector - Self-contained
// ============================================
function MobileLanguageSelector({ 
  onClose,
  isDarkMode,
  siteColor,
}: { 
  onClose: () => void;
  isDarkMode: boolean;
  siteColor: string;
}) {
  const { 
    locale, 
    setLocale, 
    switchLanguage,
    isSwitching: isLanguageSwitching,
  } = useLanguage();
  
  const [isChanging, setIsChanging] = useState(false);
  const [availableLanguages, setAvailableLanguages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const langData = await remoteApi.getLanguages();
        if (langData && langData.length > 0) {
          const activeLanguages = langData.filter((lang: any) => lang.is_active === 1);
          setAvailableLanguages(activeLanguages);
        } else {
          setAvailableLanguages([
            { code: 'en', name: 'English', flag: '🇬🇧', is_active: 1 },
            { code: 'fr', name: 'French', flag: '🇫🇷', is_active: 1 },
            { code: 'es', name: 'Spanish', flag: '🇪🇸', is_active: 1 },
          ]);
        }
      } catch (error) {
        console.error('Error fetching languages:', error);
        setAvailableLanguages([
          { code: 'en', name: 'English', flag: '🇬🇧', is_active: 1 },
          { code: 'fr', name: 'French', flag: '🇫🇷', is_active: 1 },
          { code: 'es', name: 'Spanish', flag: '🇪🇸', is_active: 1 },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLanguages();
  }, []);

  const handleLanguageChange = useCallback(async (newLocale: string) => {
    if (newLocale === locale) {
      onClose();
      return;
    }

    try {
      setIsChanging(true);
      await switchLanguage(newLocale);
      onClose();
    } catch (error) {
      console.error('Error switching language:', error);
      setLocale(locale as any);
      onClose();
    } finally {
      setIsChanging(false);
    }
  }, [locale, switchLanguage, setLocale, onClose]);

  if (isLoading || availableLanguages.length <= 1) {
    return null;
  }

  const isLoadingState = isLanguageSwitching || isChanging;
  const activeColor = isDarkMode ? '#ffffff' : siteColor;
  const inactiveColor = isDarkMode ? '#d0d0d0' : '#444';
  const checkColor = isDarkMode ? '#ffffff' : siteColor;

  return (
    <div
      style={{
        padding: '12px 14px',
        borderRadius: '10px',
        border: `1px solid ${
          isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
        }`,
        backgroundColor: isDarkMode
          ? 'rgba(255,255,255,0.02)'
          : 'rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ 
        marginBottom: '8px', 
        fontSize: '0.65rem', 
        opacity: 0.5, 
        fontWeight: '600',
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        color: isDarkMode ? '#8b949e' : '#6b7280'
      }}>
        Select Language
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {availableLanguages.map((lang: any) => {
          const isActive = locale === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              disabled={isLoadingState}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: isActive
                  ? `2px solid ${siteColor}` 
                  : `1px solid ${
                      isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'
                    }`,
                background: isActive
                  ? `${siteColor}10`
                  : isDarkMode
                  ? 'rgba(255,255,255,0.03)'
                  : 'rgba(0,0,0,0.02)',
                color: isActive ? activeColor : inactiveColor,
                fontSize: '0.75rem',
                cursor: isLoadingState ? 'default' : 'pointer',
                fontWeight: isActive ? '600' : '400',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                WebkitTapHighlightColor: 'transparent',
                opacity: isLoadingState && !isActive ? 0.5 : 1,
                flex: '1 0 auto',
                minWidth: '60px',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: '0.9rem' }}>{lang.flag || '🌐'}</span>
              <span>{lang.code.toUpperCase()}</span>
              {isActive && (
                <span style={{ 
                  color: checkColor,
                  fontSize: '0.7rem',
                }}>
                  ✓
                </span>
              )}
              {isLoadingState && isActive && (
                <span style={{ 
                  display: 'inline-block',
                  width: '10px',
                  height: '10px',
                  border: '2px solid rgba(5,98,210,0.3)',
                  borderTop: `2px solid ${siteColor}`,
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// Main MobileMenu Component - Self-contained
// ============================================

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: Array<{ label: string; path: string; isActive: boolean }>;
  isDarkMode: boolean;
  siteColor: string;
  brandColor: string;
  headerTextColor: string;
  shouldUseCategoryStyling: boolean;
  categoryColor?: string;
  categories?: any[];
  categoryTags?: Record<number, any[]>;
  selectedCategory?: any;
  setCategoryColor: (color: string) => void;
  setSelectedCategory: (id: any) => void;
  getLocalizedHref: (path: string) => string;
  router: any;
  t: (key: string) => string;
  currentSite?: any;
  onThemeToggle?: () => void;
  isDarkModeValue?: boolean;
}

export function MobileMenu({
  isOpen,
  onClose,
  navLinks,
  isDarkMode,
  siteColor,
  brandColor,
  headerTextColor,
  shouldUseCategoryStyling,
  categoryColor = '',
  categories = [],
  categoryTags = {},
  selectedCategory,
  setCategoryColor,
  setSelectedCategory,
  getLocalizedHref,
  router,
  t,
  currentSite,
  onThemeToggle,
  isDarkModeValue = false,
}: MobileMenuProps) {
  const getMobileItemTextColor = (isActive: boolean) => {
    if (isActive) {
      if (shouldUseCategoryStyling || isDarkMode) {
        return '#ffffff';
      }
      return categoryColor || siteColor;
    }
    return isDarkMode ? '#d0d0d0' : '#444';
  };

  const getMobileItemBackground = (isActive: boolean) => {
    if (isActive) {
      if (shouldUseCategoryStyling || isDarkMode) {
        return 'rgba(255,255,255,0.08)';
      }
      return `${siteColor}10`;
    }
    return 'transparent';
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`mobile-menu-overlay ${isOpen ? 'active' : ''}`}
        suppressHydrationWarning
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 9998,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'all' : 'none',
          transition: 'opacity 0.3s ease',
        }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`mobile-menu-panel ${isOpen ? 'open' : ''}`}
        suppressHydrationWarning
        style={{
          position: 'fixed',
          top: 0,
          right: isOpen ? '0' : '-100%',
          width: '85%',
          maxWidth: '340px',
          height: '100%',
          zIndex: 9999,
          transition: 'right 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          overflowY: 'auto',
          boxShadow: '-10px 0 40px rgba(0,0,0,0.15)',
          backgroundColor: isDarkMode ? '#1a1a2e' : '#ffffff',
          padding: '0',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 20px 16px',
            borderBottom: `1px solid ${
              isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
            }`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            minHeight: '56px',
          }}
        >
          <span
            style={{
              fontSize: '1.1rem',
              fontWeight: '700',
              color: isDarkMode ? '#f0f6fc' : '#1a1a1a',
              letterSpacing: '-0.3px',
            }}
          >
            {t('header.menu') || 'Menu'}
          </span>
          <button
            onClick={onClose}
            suppressHydrationWarning
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              border: 'none',
              fontSize: '1rem',
              cursor: 'pointer',
              color: isDarkMode ? '#8b949e' : '#6b7280',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            ✕
          </button>
        </div>

        {/* Navigation Links */}
        <div style={{ padding: '8px 12px', flex: 1 }}>
          {navLinks.map((item) => (
            <Link
              key={item.path}
              href={getLocalizedHref(item.path)}
              suppressHydrationWarning
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textDecoration: 'none',
                fontSize: '0.95rem',
                fontWeight: item.isActive ? '600' : '500',
                padding: '12px 14px',
                margin: '2px 0',
                borderRadius: '10px',
                transition: 'all 0.2s ease',
                color: getMobileItemTextColor(item.isActive),
                backgroundColor: getMobileItemBackground(item.isActive),
                position: 'relative',
                WebkitTapHighlightColor: 'transparent',
              }}
              onClick={onClose}
            >
              <span>{item.label}</span>
              {item.isActive && (
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: shouldUseCategoryStyling
                      ? brandColor
                      : isDarkMode
                      ? '#ffffff'
                      : siteColor,
                    boxShadow: `0 0 10px ${
                      shouldUseCategoryStyling
                        ? brandColor
                        : isDarkMode
                        ? 'rgba(255,255,255,0.3)'
                        : `${siteColor}40`
                    }`,
                  }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Divider */}
        <div
          style={{
            height: '1px',
            background: `linear-gradient(to right, ${
              isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
            }, ${
              isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
            }, ${
              isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
            })`,
            margin: '0 20px',
          }}
        />

        {/* Bottom Actions - Mobile Selectors (Auto-detected from context) */}
        <div
          style={{
            padding: '16px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {/* ✅ Mobile Website Selector - Auto-detects from context */}
          <MobileWebsiteSelector
            onClose={onClose}
            isDarkMode={isDarkMode}
            siteColor={siteColor}
            shouldUseCategoryStyling={shouldUseCategoryStyling}
            brandColor={brandColor}
          />

          {/* ✅ Mobile Language Selector - Auto-detects from context */}
          <MobileLanguageSelector
            onClose={onClose}
            isDarkMode={isDarkMode}
            siteColor={siteColor}
          />

          {/* Primary CTA Button */}
          <button
            onClick={() => {
              router.push(getLocalizedHref('/listings'));
              onClose();
            }}
            suppressHydrationWarning
            style={{
              padding: '14px 18px',
              borderRadius: '10px',
              border: 'none',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              background: `linear-gradient(135deg, ${
                shouldUseCategoryStyling ? brandColor : siteColor
              }, ${
                shouldUseCategoryStyling 
                  ? `${brandColor}cc`
                  : `${siteColor}dd`
              })`,
              color: '#ffffff',
              boxShadow: `0 2px 12px ${
                shouldUseCategoryStyling
                  ? `${brandColor}30`
                  : `${siteColor}25`
              }`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              WebkitTapHighlightColor: 'transparent',
              width: '100%',
            }}
          >
            <span>🚀</span>
            {t('header.listings') || 'Explore Listings'}
          </button>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            marginTop: 'auto',
            borderTop: `1px solid ${
              isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'
            }`,
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '0.6rem',
              color: isDarkMode ? '#8b949e' : '#6b7280',
              margin: 0,
              opacity: 0.5,
              fontWeight: '500',
            }}
          >
            © {new Date().getFullYear()} {currentSite?.site_name || 'My Site'}
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .mobile-menu-panel {
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: contain;
        }
      `}</style>
    </>
  );
}