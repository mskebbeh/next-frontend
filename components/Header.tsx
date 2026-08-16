// components/Header.tsx
'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import HeaderSelector from './headers/HeaderSelector';
import { useHeaderType } from './headers/HeaderSelector';
import { HeaderType, HeaderConfig, DEFAULT_HEADER_CONFIG } from './headers/types';

interface HeaderProps {
  className?: string;
  locale?: string;
  headerType?: HeaderType;
  config?: HeaderConfig;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
}

export default function Header({ 
  className = '', 
  locale: propLocale,
  headerType: propHeaderType,
  config = DEFAULT_HEADER_CONFIG,
  menuPosition = 'center',
  showSubtitle,
}: HeaderProps) {
  const { locale: contextLocale } = useLanguage();
  const { currentSite } = useWebsite();
  
  const locale = propLocale || contextLocale || 'en';
  const headerType = useHeaderType(propHeaderType);

  console.log('🔵 Header Props:', { headerType, menuPosition, showSubtitle });

  return (
    <HeaderSelector
      headerType={headerType}
      locale={locale}
      className={className}
      config={config}
      menuPosition={menuPosition}
      showSubtitle={showSubtitle}
    />
  );
}

export { useHeaderType } from './headers/HeaderSelector';
export type { HeaderType } from './headers/types';
export type { HeaderConfig } from './headers/types';