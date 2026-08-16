// components/common/LoadingState.tsx
'use client';

import { CSSProperties } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { lightenColor } from '@/lib/colorUtils';

interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'medium' | 'large';
  retryCount?: number;
  maxRetries?: number;
  onCancel?: () => void;
  showSpinner?: boolean;
}

export function LoadingState({
  message = 'Loading...',
  fullScreen = true,
  size = 'medium',
  retryCount,
  maxRetries,
  onCancel,
  showSpinner = true,
}: LoadingStateProps) {
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine, 
    bodyBg 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  const siteColorLight = lightenColor(siteColor, 60);

  const sizeMap = {
    small: { 
      spinner: isSmallMobile ? '24px' : '32px', 
      border: isSmallMobile ? '2px' : '3px', 
      fontSize: isSmallMobile ? '0.7rem' : '0.8rem' 
    },
    medium: { 
      spinner: isSmallMobile ? '32px' : isMobile ? '40px' : '48px', 
      border: isSmallMobile ? '3px' : '4px', 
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

  // Responsive button padding
  const getButtonPadding = () => {
    if (isSmallMobile) return '8px 16px';
    if (isMobile) return '8px 20px';
    return '10px 24px';
  };

  // Responsive button font size
  const getButtonFontSize = () => {
    if (isSmallMobile) return '0.8rem';
    if (isMobile) return '0.85rem';
    return '0.9rem';
  };

  return (
    <div style={containerStyle}>
      {showSpinner && (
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
      )}
      {message && (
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
      {retryCount !== undefined && maxRetries !== undefined && retryCount > 0 && (
        <p style={{ 
          color: textSub, 
          fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
          opacity: 0.7,
          margin: 0,
        }}>
          Attempt {retryCount + 0} of {maxRetries}
        </p>
      )}
      {onCancel && (
        <button
          onClick={onCancel}
          style={{
            padding: getButtonPadding(),
            borderRadius: '8px',
            border: `1px solid ${borderLine}`,
            background: 'transparent',
            color: textMain,
            cursor: 'pointer',
            fontSize: getButtonFontSize(),
            transition: 'all 0.2s ease',
            minHeight: isSmallMobile ? '36px' : '44px',
            minWidth: isSmallMobile ? '80px' : 'auto',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = isDarkMode 
              ? `${siteColor}30` 
              : `${siteColor}10`;
            e.currentTarget.style.borderColor = siteColor;
            e.currentTarget.style.color = isDarkMode ? '#ffffff' : siteColor;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = borderLine;
            e.currentTarget.style.color = textMain;
          }}
        >
          {isSmallMobile ? 'Retry' : 'Cancel & Retry Now'}
        </button>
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