// components/listing/VehicleSearch.tsx
'use client';

import React, { useState } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { hexToRgba } from '@/lib/colorUtils';

interface VehicleSearchProps {
  placeholder?: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  theme?: any;
  className?: string;
  inputStyle?: React.CSSProperties;
  height?: string | number;
}

const VehicleSearch = ({
  placeholder = 'Enter search criteria...',
  searchQuery,
  onSearchChange,
  theme: propTheme,
  className = '',
  inputStyle,
  height = 'auto',
}: VehicleSearchProps) => {
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const [isFocused, setIsFocused] = useState(false);

  // Use theme from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const siteColorFinal = theme.siteColor || siteColor;

  // Responsive styles
  const getPadding = () => {
    if (isSmallMobile) return '8px 12px';
    if (isMobile) return 'clamp(10px, 2.5vw, 12px) clamp(14px, 3.5vw, 16px)';
    return 'clamp(10px, 2.5vw, 14px) clamp(14px, 3.5vw, 20px)';
  };

  const getFontSize = () => {
    if (isSmallMobile) return 'clamp(0.75rem, 2vw, 0.85rem)';
    if (isMobile) return 'clamp(0.85rem, 2vw, 0.95rem)';
    return 'clamp(0.9rem, 2vw, 1rem)';
  };

  const getIconSize = () => {
    if (isSmallMobile) return '0.9rem';
    if (isMobile) return '1rem';
    return '1.1rem';
  };

  const getBorderRadius = () => {
    if (isSmallMobile) return '10px';
    return '12px';
  };

  const getGap = () => {
    if (isSmallMobile) return '4px';
    return '8px';
  };

  const getMinWidth = () => {
    if (isSmallMobile) return '80px';
    if (isMobile) return '100px';
    return '120px';
  };

  const getHeight = () => {
    if (height !== 'auto') return height;
    if (isSmallMobile) return '40px';
    if (isMobile) return '44px';
    return 'auto';
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        margin: '0 auto',
        borderRadius: getBorderRadius(),
        transition: 'all 0.3s ease',
        gap: getGap(),
        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.15)',
        border: isFocused 
          ? `1px solid ${hexToRgba(siteColorFinal, 0.5)}` 
          : '1px solid rgba(255,255,255,0.2)',
        boxShadow: isFocused 
          ? `0 8px 32px rgba(0,0,0,0.15)` 
          : '0 8px 32px rgba(0,0,0,0.08)',
        backdropFilter: 'blur(10px)',
        padding: getPadding(),
        maxWidth: isSmallMobile ? '100%' : '650px',
        height: getHeight(),
        minHeight: isSmallMobile ? '36px' : '40px',
        ...inputStyle,
      }}
      className={className}
    >
      <span style={{ 
        marginRight: isSmallMobile ? '2px' : '4px', 
        fontSize: getIconSize(), 
        opacity: 0.7, 
        flexShrink: 0, 
        color: '#fff' 
      }}>
        🔍
      </span>
      <input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          width: '100%',
          border: 'none',
          outline: 'none',
          padding: isSmallMobile ? '2px 0' : '4px 0',
          background: 'transparent',
          flex: 1,
          minWidth: getMinWidth(),
          color: '#fff',
          fontSize: getFontSize(),
          height: '100%',
        }}
        className="vehicles-search-input"
      />
      {searchQuery && (
        <button
          onClick={() => onSearchChange('')}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: isSmallMobile ? '0.7rem' : '0.9rem',
            cursor: 'pointer',
            padding: isSmallMobile ? '2px 4px' : '4px 8px',
            borderRadius: '4px',
            flexShrink: 0,
            color: 'rgba(255,255,255,0.6)',
            minHeight: isSmallMobile ? '24px' : '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default VehicleSearch;