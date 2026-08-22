// components/headers/Logo.tsx
'use client';

import Link from 'next/link';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { useData } from '@/context/DataContext';
import { DEFAULT_SITE_NAME, getStorageImageUrl } from '@/api/remoteApi';

interface LogoProps {
  theme?: any;
  brandColor?: string;
  size?: 'small' | 'medium' | 'large' | 'default';
  lightMode?: boolean;
  className?: string;
  onClick?: () => void;
}

// Size mappings
const SIZE_MAP = {
  small: { height: '28px', fontSize: '0.9rem', gap: '4px', padding: '2px' },
  medium: { height: '36px', fontSize: '1.1rem', gap: '6px', padding: '3px' },
  large: { height: '52px', fontSize: '1.6rem', gap: '12px', padding: '6px' },
  default: { height: '44px', fontSize: '1.3rem', gap: '10px', padding: '4px' },
};

export default function Logo({ 
  theme: propTheme, 
  brandColor: propBrandColor,
  size = 'default',
  lightMode = false,
  className = '',
  onClick,
}: LogoProps) {
  const { getLocalizedHref } = useLanguage();
  const { currentSite, isSwitching } = useWebsite();
  const { isDarkMode, textMain, headerFooterColor } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const { 
    getLogo, 
    getSiteName, 
    isLoading: isDataLoading 
  } = useData();
  
  const [currentDisplayLogo, setCurrentDisplayLogo] = useState<{
    url: string | null;
    name: string;
    hasImage: boolean;
  }>(() => {
    try {
      const cached = localStorage.getItem('logo_cache');
      if (cached) {
        const data = JSON.parse(cached);
        if (data && data.url && data.name) {
          return {
            url: data.url,
            name: data.name,
            hasImage: true,
          };
        }
      }
    } catch (e) {
      // Ignore cache errors
    }
    return {
      url: null,
      name: DEFAULT_SITE_NAME,
      hasImage: false,
    };
  });
  
  const [isLoadingNewLogo, setIsLoadingNewLogo] = useState(false);
  const [imageError, setImageError] = useState(false);
  const mountedRef = useRef(true);
  const currentSiteIdRef = useRef<number | null>(null);
  const isInitialLoadRef = useRef(true);
  const logoCacheRef = useRef<{ url: string; name: string } | null>(null);
  const loadTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    };
  }, []);

  // Cache logo
  const cacheLogo = useCallback((url: string, name: string) => {
    try {
      localStorage.setItem('logo_cache', JSON.stringify({ url, name }));
      logoCacheRef.current = { url, name };
    } catch (e) {
      // Ignore cache errors
    }
  }, []);

  // Load logo
  useEffect(() => {
    const siteName = getSiteName() || DEFAULT_SITE_NAME;
    const logoPath = getLogo();
    const currentSiteId = currentSite?.id ?? null;
    
    // Skip if no logo path and current display has image
    if (!logoPath && currentDisplayLogo.hasImage) {
      return;
    }
    
    currentSiteIdRef.current = currentSiteId;
    
    if (logoPath) {
      setIsLoadingNewLogo(true);
      
      // Get logo URL using helper
      const logoUrl = getStorageImageUrl(logoPath, 'settings');
      
      // Check if logoUrl is valid
      if (!logoUrl) {
        console.warn('⚠️ Invalid logo URL from path:', logoPath);
        setCurrentDisplayLogo({
          url: null,
          name: siteName,
          hasImage: false,
        });
        setImageError(true);
        setIsLoadingNewLogo(false);
        isInitialLoadRef.current = false;
        return;
      }
      
      // Check cache
      if (logoCacheRef.current?.url === logoUrl && logoCacheRef.current?.name === siteName) {
        setCurrentDisplayLogo({
          url: logoUrl,
          name: siteName,
          hasImage: true,
        });
        setIsLoadingNewLogo(false);
        isInitialLoadRef.current = false;
        return;
      }
      
      // Load image
      const img = new Image();
      
      const handleLoad = () => {
        if (!mountedRef.current) return;
        console.log('✅ Logo image loaded successfully:', logoUrl);
        
        setCurrentDisplayLogo({
          url: logoUrl,
          name: siteName,
          hasImage: true,
        });
        setImageError(false);
        setIsLoadingNewLogo(false);
        cacheLogo(logoUrl, siteName);
        isInitialLoadRef.current = false;
      };
      
      const handleError = () => {
        if (!mountedRef.current) return;
        console.warn('⚠️ Failed to load logo image:', logoUrl);
        
        if (!currentDisplayLogo.hasImage) {
          setCurrentDisplayLogo({
            url: null,
            name: siteName,
            hasImage: false,
          });
        }
        setImageError(true);
        setIsLoadingNewLogo(false);
        isInitialLoadRef.current = false;
      };
      
      img.onload = handleLoad;
      img.onerror = handleError;
      
      // Set timeout to prevent hanging
      loadTimeoutRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        if (isLoadingNewLogo) {
          console.warn('⚠️ Logo load timeout:', logoUrl);
          handleError();
        }
      }, 10000);
      
      img.src = logoUrl;
    } else {
      // No logo path - use text
      if (currentDisplayLogo.name !== siteName || currentDisplayLogo.hasImage) {
        setCurrentDisplayLogo({
          url: null,
          name: siteName,
          hasImage: false,
        });
      }
      setIsLoadingNewLogo(false);
      isInitialLoadRef.current = false;
    }
    
    // Cleanup timeout on dependency change
    return () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
        loadTimeoutRef.current = null;
      }
    };
  }, [getLogo, getSiteName, currentSite?.id, cacheLogo, currentDisplayLogo.hasImage, currentDisplayLogo.name, isLoadingNewLogo]);

  // Update name when site changes
  useEffect(() => {
    if (!currentDisplayLogo.hasImage) {
      const siteName = getSiteName() || DEFAULT_SITE_NAME;
      if (currentDisplayLogo.name !== siteName) {
        setCurrentDisplayLogo(prev => ({
          ...prev,
          name: siteName,
        }));
      }
    }
  }, [getSiteName, currentDisplayLogo.hasImage, currentDisplayLogo.name]);

  // Get localized home href
  const homeHref = getLocalizedHref('/');

  // Get size configuration
  const getSizeConfig = () => {
    // If specific size is provided, use it
    if (size !== 'default' && SIZE_MAP[size]) {
      return SIZE_MAP[size];
    }
    
    // Otherwise use responsive sizes
    return {
      height: isSmallMobile ? 'clamp(24px, 3vw, 32px)' : 
              isMobile ? 'clamp(28px, 3.5vw, 38px)' : 
              'clamp(36px, 4.5vw, 55px)',
      fontSize: isSmallMobile ? 'clamp(0.85rem, 2vw, 1.1rem)' :
                isMobile ? 'clamp(1rem, 2.5vw, 1.2rem)' :
                'clamp(1.2rem, 3.5vw, 1.5rem)',
      gap: isSmallMobile ? '4px' : isMobile ? '6px' : '10px',
      padding: isSmallMobile ? '1px' : isMobile ? '2px' : '5px',
    };
  };

  const sizeConfig = getSizeConfig();

  // Get min/max widths
  const getMinWidth = () => {
    if (isSmallMobile) return '20px';
    if (isMobile) return '28px';
    return '40px';
  };

  const getMaxWidth = () => {
    if (isSmallMobile) return '120px';
    if (isMobile) return '160px';
    return '220px';
  };

  // Get text color
  const getTextColor = () => {
    // If lightMode is true, always use white
    if (lightMode) return '#ffffff';
    
    // Use provided brand color
    const color = propBrandColor || propTheme?.brandColor || headerFooterColor || textMain;
    
    // In dark mode, ensure text is white if background is dark
    if (isDarkMode && headerFooterColor && headerFooterColor.includes('0d')) {
      return '#ffffff';
    }
    
    return color;
  };

  const displayLogo = currentDisplayLogo;
  const showLoadingIndicator = isLoadingNewLogo && displayLogo.hasImage;
  const textColor = getTextColor();

  // Handle click
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  return (
    <Link
      href={homeHref}
      onClick={handleClick}
      className={className}
      style={{
        fontSize: sizeConfig.fontSize,
        fontWeight: '800',
        letterSpacing: '-0.02em',
        display: 'flex',
        alignItems: 'center',
        gap: sizeConfig.gap,
        color: textColor,
        textDecoration: 'none',
        transition: 'all 0.2s ease',
        minHeight: sizeConfig.height,
        minWidth: getMinWidth(),
        maxWidth: getMaxWidth(),
        flexShrink: 0,
        flexGrow: 0,
        position: 'relative',
        overflow: 'visible',
        zIndex: 1,
        cursor: 'pointer',
        background: 'transparent',
        border: 'none',
        outline: 'none',
      }}
    >
      {displayLogo.hasImage && displayLogo.url ? (
        <>
          <img
            src={displayLogo.url}
            alt={displayLogo.name}
            className="logo-image"
            style={{
              height: sizeConfig.height,
              padding: sizeConfig.padding,
              objectFit: 'contain',
              objectPosition: 'left center',
              transition: 'opacity 0.4s ease, transform 0.4s ease',
              opacity: isLoadingNewLogo ? 0.85 : 1,
              width: 'auto',
              maxWidth: '100%',
              maxHeight: sizeConfig.height,
              transform: isLoadingNewLogo ? 'scale(0.98)' : 'scale(1)',
              display: 'block',
              flexShrink: 0,
              overflow: 'hidden',
              color: 'transparent',
              backgroundColor: 'transparent',
              fontSize: '0',
              lineHeight: '0',
              borderRadius: '4px',
            }}
            loading="eager"
            decoding="async"
            onError={() => {
              setImageError(true);
              setCurrentDisplayLogo(prev => ({
                ...prev,
                hasImage: false,
                url: null,
              }));
            }}
          />
          
          {showLoadingIndicator && (
            <div
              style={{
                position: 'absolute',
                bottom: -2,
                left: 0,
                right: 0,
                height: isSmallMobile ? '1.5px' : '2px',
                background: `linear-gradient(90deg, 
                  transparent 0%, 
                  ${textColor}40 30%, 
                  ${textColor} 50%, 
                  ${textColor}40 70%, 
                  transparent 100%
                )`,
                borderRadius: '2px',
                animation: 'logoLoader 1.5s ease-in-out infinite',
                opacity: 0.6,
                display: isSmallMobile ? 'none' : 'block',
              }}
            />
          )}
        </>
      ) : (
        <span
          style={{
            fontSize: sizeConfig.fontSize,
            fontWeight: '700',
            letterSpacing: '-0.5px',
            color: textColor,
            opacity: 1,
            transition: 'opacity 0.4s ease',
            display: 'inline-block',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: getMaxWidth(),
            lineHeight: 1.2,
          }}
        >
          {displayLogo.name}
        </span>
      )}
      
      <style jsx>{`
        @keyframes logoLoader {
          0% {
            transform: translateX(-100%);
            opacity: 0;
          }
          50% {
            opacity: 0.6;
          }
          100% {
            transform: translateX(100%);
            opacity: 0;
          }
        }
        
        .logo-image {
          border-radius: 50% !important;
        }
        
        .logo-image {
          font-size: 0 !important;
          line-height: 0 !important;
          color: transparent !important;
        }
        
        .logo-image::before,
        .logo-image::after {
          display: none !important;
          content: none !important;
        }
        
        @media (max-width: 480px) {
          .logo-image {
            max-width: 100px !important;
          }
        }
        
        .logo-image[loading="eager"] {
          -webkit-transition: opacity 0.4s ease;
          transition: opacity 0.4s ease;
        }
        
        a:has(.logo-image) {
          min-width: 20px;
        }
        
        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .logo-image {
            filter: brightness(0.9);
          }
        }
      `}</style>
    </Link>
  );
}