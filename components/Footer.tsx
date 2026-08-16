// components/Footer.tsx
'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import FooterSelector from './footers/FooterSelector';
import { useFooterType, type FooterType } from './footers/FooterSelector';

// ============================================================
// TYPES
// ============================================================

interface FooterProps {
  className?: string;
  locale?: string;
  footerType?: FooterType;
  config?: any;
}

// ============================================================
// MAIN FOOTER COMPONENT
// ============================================================

export default function Footer({ 
  className = '', 
  locale: propLocale,
  footerType: propFooterType,
  config = {},
}: FooterProps) {
  // Get locale from context if not provided
  const { locale: contextLocale } = useLanguage();
  const { currentSite } = useWebsite();
  
  // Determine the locale to use
  const locale = propLocale || contextLocale || 'en';
  
  // 🔥 Pass the prop to useFooterType so it has priority
  const footerType = useFooterType(propFooterType);
  
  // Log which footer type is being used
  React.useEffect(() => {
    console.log(`📍 Footer Type: ${footerType} for site: ${currentSite?.site_name || 'unknown'}`);
    console.log(`📍 Prop Footer Type: ${propFooterType || 'not provided'}`);
  }, [footerType, currentSite, propFooterType]);

  return (
    <FooterSelector
      footerType={footerType}
      locale={locale}
      className={className}
      config={config}
    />
  );
}

// ============================================================
// EXPORT HOOKS AND TYPES
// ============================================================

export { useFooterType } from './footers/FooterSelector';
export type { FooterType } from './footers/FooterSelector';




