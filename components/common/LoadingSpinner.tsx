// components/common/LoadingSpinner.tsx
'use client';

import { CSSProperties } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export function LoadingSpinner({ 
  message = 'Loading...', 
  fullScreen = true,
  size = 'medium',
  showText = true,
}: LoadingSpinnerProps) {
  const { 
    isDarkMode, 
    siteColor, 
    siteColorLight, 
    bodyBg, 
    textSub 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  // Responsive size map
  const sizeMap = {
    small: { 
      spinner: isSmallMobile ? '24px' : '32px', 
      border: isSmallMobile ? '2px' : '3px', 
      fontSize: isSmallMobile ? '0.7rem' : isMobile ? '0.75rem' : '0.8rem' 
    },
    medium: { 
      spinner: isSmallMobile ? '32px' : isMobile ? '40px' : '48px', 
      border: isSmallMobile ? '3px' : isMobile ? '3px' : '4px', 
      fontSize: isSmallMobile ? '0.8rem' : isMobile ? '0.85rem' : '0.95rem' 
    },
    large: { 
      spinner: isSmallMobile ? '40px' : isMobile ? '48px' : '64px', 
      border: isSmallMobile ? '3px' : isMobile ? '4px' : '5px', 
      fontSize: isSmallMobile ? '0.9rem' : isMobile ? '1rem' : '1.1rem' 
    },
  };

  const containerStyle: CSSProperties = fullScreen
    ? {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bodyBg,
        gap: isSmallMobile ? '12px' : '16px',
        padding: isSmallMobile ? '12px' : '20px',
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isSmallMobile ? '12px' : '16px',
        padding: isSmallMobile ? '20px 12px' : '40px 20px',
        minHeight: isSmallMobile ? '150px' : '200px',
      };

  return (
    <div style={containerStyle}>
      <div
        style={{
          width: sizeMap[size].spinner,
          height: sizeMap[size].spinner,
          border: `${sizeMap[size].border} solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}`,
          borderTop: `${sizeMap[size].border} solid ${isDarkMode ? siteColorLight : siteColor}`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      {showText && message && (
        <p style={{ 
          color: textSub, 
          fontSize: sizeMap[size].fontSize,
          margin: 0,
          textAlign: 'center',
          padding: isSmallMobile ? '0 8px' : '0',
        }}>
          {message}
        </p>
      )}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}