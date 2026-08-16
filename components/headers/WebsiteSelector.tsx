// components/headers/WebsiteSelector.tsx
'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { getImageUrl } from '@/utils/helpers';

interface WebsiteSelectorProps {
  className?: string;
  variant?: 'desktop' | 'mobile';
  onSiteChange?: (siteName: string) => void;
  disabled?: boolean;
}

export function WebsiteSelector({ 
  className = '', 
  variant = 'desktop',
  onSiteChange,
  disabled = false
}: WebsiteSelectorProps) {
  const { 
    currentSite, 
    activeSites, 
    isLoading: sitesLoading,
    switchSite,
    isSwitching: isSiteSwitching,
    triggerLogoRefresh,
  } = useWebsite();
  
  const { isDarkMode, siteColor } = useAppTheme();
  const [isSiteMenuOpen, setIsSiteMenuOpen] = useState(false);
  const [isWebsiteChanging, setIsWebsiteChanging] = useState(false);
  const siteMenuRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Close site menu when clicking outside
  useClickOutside(siteMenuRef, () => setIsSiteMenuOpen(false));

  // Reset loading state when switching completes
  useEffect(() => {
    if (!isSiteSwitching && isWebsiteChanging) {
      // Site switching completed
      setIsWebsiteChanging(false);
    }
  }, [isSiteSwitching, isWebsiteChanging]);

  const handleSiteChange = useCallback(async (siteName: string) => {
    if (siteName === currentSite?.site_name || disabled) {
      setIsSiteMenuOpen(false);
      return;
    }

    try {
      setIsWebsiteChanging(true);
      setIsSiteMenuOpen(false);
      await switchSite(siteName);
      
      // Only update state if component is still mounted
      if (isMountedRef.current) {
        triggerLogoRefresh();
        onSiteChange?.(siteName);
        // The loading state will be reset by the useEffect above
      }
    } catch (error) {
      console.error('Failed to switch site:', error);
      if (isMountedRef.current) {
        setIsWebsiteChanging(false);
        setIsSiteMenuOpen(false);
      }
    }
  }, [currentSite, switchSite, triggerLogoRefresh, onSiteChange, disabled]);

  // Loading state
  if (sitesLoading) {
    return (
      <button
        suppressHydrationWarning
        className={`website-selector-loading ${className}`}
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
        <span style={{ fontSize: '0.9rem' }}>🏢</span>
        <span>Loading...</span>
      </button>
    );
  }

  // Only show if multiple sites exist
  if (activeSites.length <= 1) {
    return null;
  }

  const activeColor = isDarkMode ? '#ffffff' : siteColor;
  const inactiveColor = isDarkMode ? '#d0d0d0' : '#444';
  const checkColor = isDarkMode ? '#ffffff' : siteColor;
  const isLoading = isSiteSwitching || isWebsiteChanging;

  return (
    <div 
      className={`website-selector-container ${className}`} 
      ref={siteMenuRef}
      style={{ position: 'relative' }}
    >
      <button
        onClick={() => !disabled && !isLoading && setIsSiteMenuOpen(!isSiteMenuOpen)}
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
        {/* Site logo */}
        {currentSite?.logo ? (
          <img
            src={getImageUrl(currentSite.logo, 'settings') || ''}
            alt={currentSite.site_name}
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '4px',
              objectFit: 'contain',
              flexShrink: 0,
            }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;
              if (parent) {
                const fallback = document.createElement('span');
                fallback.textContent = '🏢';
                fallback.style.fontSize = '0.9rem';
                fallback.style.flexShrink = '0';
                parent.insertBefore(fallback, e.currentTarget);
              }
            }}
          />
        ) : (
          <span style={{ fontSize: '0.9rem', flexShrink: 0 }}>🏢</span>
        )}
        <span>{currentSite?.site_name || 'Select Site'}</span>
        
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
            transform: isSiteMenuOpen ? 'rotate(180deg)' : 'rotate(0)',
            flexShrink: 0,
          }}
        >
          <path d="M2 4l4 4 4-4"/>
        </svg>
      </button>

      {isSiteMenuOpen && !disabled && !isLoading && (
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
            minWidth: '200px',
            zIndex: 100,
          }}
        >
          {activeSites.map((site: any, index: number) => {
            const isActive = currentSite?.id === site.id;
            return (
              <button
                key={site.id || index}
                onClick={() => handleSiteChange(site.site_name)}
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
                  borderBottom: index < activeSites.length - 1
                    ? `1px solid ${isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`
                    : 'none',
                  opacity: isLoading && !isActive ? 0.5 : 1,
                }}
              >
                {/* Site logo - dropdown */}
                {site.logo ? (
                  <img
                    src={getImageUrl(site.logo, 'settings') || ''}
                    alt={site.site_name}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '4px',
                      objectFit: 'contain',
                      flexShrink: 0,
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const parent = e.currentTarget.parentElement;
                      if (parent) {
                        const fallback = document.createElement('span');
                        fallback.textContent = '🏢';
                        fallback.style.fontSize = '1rem';
                        fallback.style.width = '24px';
                        fallback.style.flexShrink = '0';
                        parent.insertBefore(fallback, e.currentTarget);
                      }
                    }}
                  />
                ) : (
                  <span style={{ fontSize: '1rem', width: '24px', flexShrink: 0 }}>🏢</span>
                )}
                <span style={{ flex: 1, textAlign: 'left' }}>{site.site_name}</span>
                {site.is_default === 1 && (
                  <span style={{ 
                    fontSize: '0.6rem', 
                    opacity: 0.5,
                    fontWeight: '500',
                    background: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}>
                    Default
                  </span>
                )}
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
    function listener(event: PointerEvent) {
      const element = ref.current;

      if (!element || element.contains(event.target as Node)) {
        return;
      }

      handler();
    }

    document.addEventListener('pointerdown', listener);

    return () => {
      document.removeEventListener('pointerdown', listener);
    };
  }, [ref, handler]);
}