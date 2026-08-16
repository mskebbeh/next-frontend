// app/components/SearchSectionHeader.tsx
'use client';

import React from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface SearchSectionHeaderProps {
  title: string;
  subtitle?: string;
  theme?: any;
  align?: 'center' | 'left';
  locale?: string;
}

const SearchSectionHeader = ({ 
  title, 
  subtitle, 
  theme: propTheme, 
  align = 'center', 
  locale = 'en' 
}: SearchSectionHeaderProps) => {
  const { siteColor, textMain, textSub, isDarkMode } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  // Use theme from props or fallback to app theme
  const theme = propTheme || { textMain, textSub, isDarkMode };
  const primaryColor = siteColor;
  
  // Responsive font sizes
  const getTitleFontSize = () => {
    if (align === 'left') {
      return isSmallMobile ? 'clamp(1.1rem, 3vw, 1.4rem)' : 'clamp(1.3rem, 3.5vw, 1.8rem)';
    }
    return isSmallMobile ? 'clamp(1.2rem, 3.5vw, 1.6rem)' : 'clamp(1.5rem, 4vw, 2.2rem)';
  };

  const getSubtitleFontSize = () => {
    if (align === 'left') {
      return isSmallMobile ? 'clamp(0.7rem, 1.2vw, 0.8rem)' : 'clamp(0.8rem, 1.5vw, 0.95rem)';
    }
    return isSmallMobile ? 'clamp(0.75rem, 1.2vw, 0.85rem)' : 'clamp(0.85rem, 1.5vw, 1rem)';
  };

  const getMarginBottom = () => {
    if (align === 'left') {
      return isSmallMobile ? '12px' : '20px';
    }
    return isSmallMobile ? '20px' : '30px';
  };

  const getTitleMarginBottom = () => {
    return align === 'left' ? '0' : '8px';
  };

  const getGap = () => {
    return isSmallMobile ? '4px' : '6px';
  };

  if (align === 'left') {
    return (
      <div style={{
        textAlign: 'left',
        marginBottom: getMarginBottom(),
        display: 'flex',
        flexDirection: 'column' as React.CSSProperties['flexDirection'],
        alignItems: 'flex-start',
        gap: getGap(),
      }}>
        <div style={{
          display: 'flex',
          gap: isSmallMobile ? '6px' : '8px',
          alignItems: 'center',
          marginBottom: isSmallMobile ? '2px' : '4px',
        }}>
          <span style={{ 
            display: 'block', 
            width: isSmallMobile ? '30px' : '40px', 
            height: isSmallMobile ? '2px' : '3px', 
            borderRadius: '2px', 
            backgroundColor: primaryColor 
          }} />
        </div>
        <h2 style={{ 
          fontSize: getTitleFontSize(),
          fontWeight: '700',
          letterSpacing: '0.02em',
          margin: 0,
          fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
          color: theme.textMain,
          lineHeight: '1.2',
        }}>
          {title}
        </h2>
        {subtitle && (
          <p style={{ 
            fontSize: getSubtitleFontSize(),
            opacity: 0.7,
            margin: 0,
            fontWeight: '400',
            color: theme.textSub,
            lineHeight: '1.5',
          }}>
            {subtitle}
          </p>
        )}
      </div>
    );
  }
  
  return (
    <div style={{ 
      textAlign: 'center', 
      marginBottom: getMarginBottom(),
      display: 'flex',
      flexDirection: 'column' as React.CSSProperties['flexDirection'],
      alignItems: 'center',
      gap: getGap(),
    }}>
      <div style={{ display: 'flex', gap: isSmallMobile ? '6px' : '8px', alignItems: 'center' }}>
        <span style={{ 
          display: 'block', 
          width: isSmallMobile ? '20px' : '30px', 
          height: isSmallMobile ? '2px' : '3px', 
          borderRadius: '2px', 
          backgroundColor: primaryColor 
        }} />
        <span style={{ 
          display: 'block', 
          width: isSmallMobile ? '14px' : '20px', 
          height: isSmallMobile ? '2px' : '3px', 
          borderRadius: '2px', 
          backgroundColor: primaryColor 
        }} />
      </div>
      <h2 style={{ 
        fontSize: getTitleFontSize(),
        fontWeight: '800', 
        letterSpacing: '0.03em', 
        marginBottom: getTitleMarginBottom(),
        fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
        color: theme.textMain,
        lineHeight: '1.2',
      }}>
        {title}
      </h2>
      {subtitle && (
        <p style={{ 
          fontSize: getSubtitleFontSize(),
          opacity: 0.7, 
          margin: 0,
          fontWeight: '400',
          color: theme.textSub,
          lineHeight: '1.5',
        }}>
          {subtitle}
        </p>
      )}
      <div style={{ display: 'flex', gap: isSmallMobile ? '6px' : '8px', alignItems: 'center' }}>
        <span style={{ 
          display: 'block', 
          width: isSmallMobile ? '14px' : '20px', 
          height: isSmallMobile ? '2px' : '3px', 
          borderRadius: '2px', 
          backgroundColor: primaryColor 
        }} />
        <span style={{ 
          display: 'block', 
          width: isSmallMobile ? '20px' : '30px', 
          height: isSmallMobile ? '2px' : '3px', 
          borderRadius: '2px', 
          backgroundColor: primaryColor 
        }} />
      </div>
    </div>
  );
};

export default SearchSectionHeader;