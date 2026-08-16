'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDataFetching } from '@/hooks/useDataFetching';
import { APP_CONFIG } from '@/utils/constants';
import { remoteApi } from '@/api/remoteApi';
import { useParams, usePathname } from 'next/navigation';

interface LanguageSelectorProps {
  className?: string;
  variant?: 'desktop' | 'mobile';
  onLanguageChange?: (locale: string) => void;
  disabled?: boolean;
}

export function LanguageSelector({ 
  className = '', 
  variant = 'desktop',
  onLanguageChange,
  disabled = false
}: LanguageSelectorProps) {
  const { 
    locale, 
    setLocale, 
    t, 
    getLocalizedHref, 
    switchLanguageWithSlugs,
    switchLanguage,
    isSwitching: isLanguageSwitchingContext,
  } = useLanguage();
  
  const pathname = usePathname();
  const params = useParams();
  const { isDarkMode, siteColor } = useAppTheme();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [isLanguageSwitching, setIsLanguageSwitching] = useState(false);
  const [isLanguageChanging, setIsLanguageChanging] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useClickOutside(languageMenuRef, () => setIsLanguageMenuOpen(false));

  // Fetch languages
  const fetchLanguages = useCallback(async () => {
    const langData = await remoteApi.getLanguages();
    if (langData && langData.length > 0) {
      return langData;
    } else {
      throw new Error('No languages available');
    }
  }, []);

  const {
    data: languages,
    isLoading: languagesLoading,
    isError: languagesError,
    retry: retryLanguages,
    isRetrying: languagesRetrying,
  } = useDataFetching<any[]>(fetchLanguages, {
    maxRetries: APP_CONFIG.MAX_RETRIES,
    retryDelay: APP_CONFIG.RETRY_DELAY,
    autoRetryOnNetwork: true,
    backgroundUpdate: true,
  });

  // 🔥 FIXED: Handle language change with proper path construction
  const handleLanguageChange = useCallback(async (newLocale: string) => {
    if (newLocale === locale || disabled) {
      setIsLanguageMenuOpen(false);
      return;
    }

    setIsLanguageSwitching(true);
    setIsLanguageChanging(true);

    try {
      // Get the current path segments
      const segments = pathname.split('/').filter(Boolean);
      
      // Check if we're on a post page (has slug array)
      const slugArray = (params.slug as string[]) || [];
      const siteSlug = (params.site as string) || segments[1] || '';
      
      console.log('🔄 Language switch - Current path:', pathname);
      console.log('🔄 Language switch - Segments:', segments);
      console.log('🔄 Language switch - Slug array:', slugArray);
      console.log('🔄 Language switch - Site slug:', siteSlug);
      console.log('🔄 Language switch - New locale:', newLocale);
      
      // If we have a slug array (post page), use switchLanguageWithSlugs
      if (slugArray.length >= 3) {
        const [categorySlug, tagSlug, postSlug] = slugArray;
        console.log(`🔄 Switching language with slugs: ${categorySlug}/${tagSlug}/${postSlug}`);
        await switchLanguageWithSlugs(newLocale, categorySlug, tagSlug, postSlug);
      } else {
        // For non-post pages, use regular switchLanguage
        await switchLanguage(newLocale);
      }
      
      onLanguageChange?.(newLocale);
    } catch (error) {
      console.error('Error switching language:', error);
      // Fallback: try regular switch
      try {
        await switchLanguage(newLocale);
      } catch (fallbackError) {
        console.error('Fallback language switch also failed:', fallbackError);
        setLocale(newLocale as any);
      }
    } finally {
      setIsLanguageSwitching(false);
      setIsLanguageChanging(false);
    }

    setIsLanguageMenuOpen(false);
  }, [locale, switchLanguage, switchLanguageWithSlugs, setLocale, onLanguageChange, disabled, pathname, params]);

  // Filter active languages
  const activeLanguages = languages 
    ? languages.filter((lang: any) => lang.is_active === 1)
    : [];

  const currentLanguage = activeLanguages.find((lang: any) => lang.code === locale);

  // Loading state
  if (languagesLoading || languagesRetrying) {
    return (
      <button
        suppressHydrationWarning
        className={`language-selector-loading ${className}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px 6px 8px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.15)',
          cursor: 'default',
          background: 'rgba(255,255,255,0.1)',
          color: '#ffffff',
          fontSize: '0.75rem',
          fontWeight: '500',
          height: '34px',
          minWidth: '80px',
          opacity: 0.6,
        }}
      >
        <span style={{ fontSize: '0.9rem' }}>🌐</span>
        <span>Loading...</span>
      </button>
    );
  }

  // Error state
  if (languagesError) {
    return (
      <button
        onClick={retryLanguages}
        suppressHydrationWarning
        className={`language-selector-error ${className}`}
        style={{
          padding: '6px 12px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.15)',
          background: 'rgba(255,0,0,0.1)',
          color: '#ffffff',
          fontSize: '0.7rem',
          cursor: 'pointer',
          height: '34px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <span>⚠️</span>
        <span>Retry</span>
      </button>
    );
  }

  // Only show if multiple languages exist
  if (activeLanguages.length <= 1) {
    return null;
  }

  const isLoading = isLanguageSwitching || isLanguageSwitchingContext || languagesLoading;
  const activeColor = isDarkMode ? '#ffffff' : siteColor;
  const inactiveColor = isDarkMode ? '#d0d0d0' : '#444';
  const checkColor = isDarkMode ? '#ffffff' : siteColor;

  return (
    <div 
      className={`language-selector-container ${className}`} 
      ref={languageMenuRef}
      style={{ position: 'relative' }}
    >
      <button
        onClick={() => !disabled && !isLoading && setIsLanguageMenuOpen(!isLanguageMenuOpen)}
        suppressHydrationWarning
        disabled={disabled || isLoading}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px 6px 8px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.15)',
          cursor: (disabled || isLoading) ? 'default' : 'pointer',
          transition: 'all 0.2s ease',
          background: 'rgba(255,255,255,0.1)',
          color: '#ffffff',
          fontSize: '0.75rem',
          fontWeight: '500',
          height: '34px',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          opacity: (disabled || isLoading) ? 0.7 : 1,
        }}
      >
        <span style={{ fontSize: '0.9rem' }}>
          {currentLanguage?.flag || '🌐'}
        </span>
        <span>{currentLanguage?.code.toUpperCase() || locale.toUpperCase()}</span>
        
        {isLoading && (
          <span style={{ 
            display: 'inline-block',
            width: '12px',
            height: '12px',
            border: '2px solid rgba(255,255,255,0.2)',
            borderTop: '2px solid #ffffff',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            flexShrink: 0,
          }} />
        )}
        
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transition: 'transform 0.2s ease',
            transform: isLanguageMenuOpen ? 'rotate(180deg)' : 'rotate(0)',
            flexShrink: 0,
          }}
        >
          <path d="M2 4l4 4 4-4"/>
        </svg>
      </button>

      {isLanguageMenuOpen && !disabled && !isLoading && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            background: isDarkMode ? 'rgba(26, 26, 46, 0.98)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: '12px',
            boxShadow: isDarkMode
              ? '0 10px 40px rgba(0,0,0,0.4)'
              : '0 10px 40px rgba(0,0,0,0.15)',
            border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
            overflow: 'hidden',
            minWidth: '180px',
            zIndex: 100,
          }}
        >
          {activeLanguages.map((lang: any, index: number) => {
            const isActive = locale === lang.code;
            return (
              <button
                key={lang.code || lang.id || index}
                onClick={() => handleLanguageChange(lang.code)}
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: 'none',
                  background: 'transparent',
                  color: isActive ? activeColor : inactiveColor,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? '600' : '400',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.15s ease',
                  borderBottom: index < activeLanguages.length - 1
                    ? `1px solid ${isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`
                    : 'none',
                  opacity: isLoading && !isActive ? 0.5 : 1,
                }}
              >
                <span style={{ fontSize: '1rem', width: '24px', flexShrink: 0 }}>
                  {lang.flag || '🌐'}
                </span>
                <span style={{ flex: 1, textAlign: 'left' }}>{lang.name}</span>
                <span style={{ 
                  fontSize: '0.6rem', 
                  opacity: 0.5,
                  fontWeight: '500',
                  background: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}>
                  {lang.code.toUpperCase()}
                </span>
                {isActive && (
                  <span style={{ 
                    color: checkColor,
                    fontSize: '0.8rem',
                  }}>
                    ✓
                  </span>
                )}
                {isLoading && isActive && (
                  <span style={{ 
                    display: 'inline-block',
                    width: '12px',
                    height: '12px',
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
      )}
    </div>
  );
}

// Hook for click outside
function useClickOutside<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  handler: () => void
) {
  useEffect(() => {
    function listener(event: MouseEvent) {
      const element = ref.current;

      if (!element || element.contains(event.target as Node)) {
        return;
      }

      handler();
    }

    document.addEventListener("mousedown", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
    };
  }, [ref, handler]);
}