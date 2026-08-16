// components/footers/FooterSelector.tsx
'use client';

import React, { useMemo } from 'react';
import { useWebsite } from '@/context/WebsiteContext';

import FooterDefault from './FooterDefault';
import FooterOne from './FooterOne';
import FooterTwo from './FooterTwo';
import FooterThree from './FooterThree';
import FooterFour from './FooterFour';

export type FooterType = 'default' | 'one' | 'two' | 'three' | 'four';

export interface FooterSelectorProps {
  footerType?: FooterType;
  className?: string;
  locale?: string;
  [key: string]: any;
}

const FOOTER_COMPONENTS: Record<FooterType, React.ComponentType<any>> = {
  default: FooterDefault,
  one: FooterOne,
  two: FooterTwo,
  three: FooterThree,
  four: FooterFour,
};

export function useFooterType(propFooterType?: FooterType): FooterType {
  const { currentSite } = useWebsite();

  if (propFooterType) {
    const type = propFooterType.toLowerCase().trim();
    const validTypes = ['default', 'one', 'two', 'three', 'four'];
    if (validTypes.includes(type)) {
      return type as FooterType;
    }
  }

  if (currentSite?.footer_type) {
    const type = currentSite.footer_type.toLowerCase().trim();
    const validTypes = ['default', 'one', 'two', 'three', 'four'];
    if (validTypes.includes(type)) {
      return type as FooterType;
    }
  }

  if (typeof window !== 'undefined') {
    const savedFooterType = localStorage.getItem('footerType');
    if (savedFooterType) {
      const type = savedFooterType.toLowerCase().trim();
      const validTypes = ['default', 'one', 'two', 'three', 'four'];
      if (validTypes.includes(type)) {
        return type as FooterType;
      }
    }
  }

  return 'default';
}

export default function FooterSelector({
  footerType = 'default',
  className = '',
  locale = 'en',
  ...props
}: FooterSelectorProps) {
  const FooterComponent = useMemo(() => {
    const type = footerType || 'default';
    return FOOTER_COMPONENTS[type] || FooterDefault;
  }, [footerType]);

  React.useEffect(() => {
    console.log(`🎨 Rendering Footer: ${footerType}`);
  }, [footerType]);

  return <FooterComponent {...props} className={className} locale={locale} />;
}