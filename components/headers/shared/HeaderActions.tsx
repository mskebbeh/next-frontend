// components/headers/shared/HeaderActions.tsx
'use client';

import React from 'react';
import { WebsiteSelector } from '../WebsiteSelector';
import { LanguageSelector } from '../LanguageSelector';

interface HeaderActionsProps {
  showThemeToggle?: boolean;
  showSiteSelector?: boolean;
  showLanguageSelector?: boolean;
  isDarkMode: boolean;
  headerTextColor: string;
  shouldUseCategoryStyling: boolean;
  brandColor: string;
  onToggleTheme: () => void;
  disabled?: boolean;
}

export function HeaderActions({
  showThemeToggle = true,
  showSiteSelector = true,
  showLanguageSelector = true,
  isDarkMode,
  headerTextColor,
  shouldUseCategoryStyling,
  brandColor,
  onToggleTheme,
  disabled = false,
}: HeaderActionsProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      {showThemeToggle && (
        <button
          onClick={onToggleTheme}
          suppressHydrationWarning
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: 'none',
            fontSize: '1rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: shouldUseCategoryStyling
              ? 'rgba(255,255,255,0.2)'
              : isDarkMode
              ? 'rgba(255,255,255,0.1)'
              : 'rgba(0,0,0,0.05)',
            color: shouldUseCategoryStyling ? '#ffffff' : headerTextColor,
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>
      )}

      {showSiteSelector && (
        <WebsiteSelector 
          variant="desktop"
          disabled={disabled}
        />
      )}

      {showLanguageSelector && (
        <LanguageSelector 
          variant="desktop"
          disabled={disabled}
        />
      )}
    </div>
  );
}