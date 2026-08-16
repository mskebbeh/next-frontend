// components/headers/HeaderSelector.tsx
'use client';

import React, { useMemo } from 'react';
import { useWebsite } from '@/context/WebsiteContext';
import { HeaderType, HeaderConfig, DEFAULT_HEADER_CONFIG } from './types';

// Import all header variants
import HeaderDefault from './HeaderDefault';
import HeaderMinimal from './HeaderMinimal';
import HeaderCentered from './HeaderCentered';
import HeaderTransparent from './HeaderTransparent';
import HeaderCompact from './HeaderCompact';

export type { HeaderType } from './types';

const HEADER_COMPONENTS: Record<HeaderType, React.ComponentType<any>> = {
  default: HeaderDefault,
  minimal: HeaderMinimal,
  centered: HeaderCentered,
  transparent: HeaderTransparent,
  compact: HeaderCompact,
};

export interface HeaderSelectorProps {
  headerType?: HeaderType;
  config?: HeaderConfig;
  className?: string;
  menuPosition?: 'left' | 'center' | 'right';
  showSubtitle?: boolean;
  [key: string]: any;
}

export function useHeaderType(propHeaderType?: HeaderType): HeaderType {
  const { currentSite } = useWebsite();

  if (propHeaderType) {
    const type = propHeaderType.toLowerCase().trim();
    const validTypes = ['default', 'minimal', 'centered', 'transparent', 'compact'];
    if (validTypes.includes(type)) {
      return type as HeaderType;
    }
  }

  if (currentSite?.header_type) {
    const type = currentSite.header_type.toLowerCase().trim();
    const validTypes = ['default', 'minimal', 'centered', 'transparent', 'compact'];
    if (validTypes.includes(type)) {
      return type as HeaderType;
    }
  }

  if (typeof window !== 'undefined') {
    const savedHeaderType = localStorage.getItem('headerType');
    if (savedHeaderType) {
      const type = savedHeaderType.toLowerCase().trim();
      const validTypes = ['default', 'minimal', 'centered', 'transparent', 'compact'];
      if (validTypes.includes(type)) {
        return type as HeaderType;
      }
    }
  }

  return 'default';
}

export default function HeaderSelector({
  headerType = 'default',
  config = DEFAULT_HEADER_CONFIG,
  className = '',
  menuPosition = 'center',
  showSubtitle = true,
  ...props
}: HeaderSelectorProps) {
  const HeaderComponent = useMemo(() => {
    if (!headerType || headerType === 'default') {
      return HeaderDefault;
    }
    if (HEADER_COMPONENTS[headerType]) {
      return HEADER_COMPONENTS[headerType];
    }
    return HeaderDefault;
  }, [headerType]);

  React.useEffect(() => {
    console.log(`🎨 Rendering Header: ${headerType}`);
    console.log(`📍 Menu Position: ${menuPosition}`);
    console.log(`📍 Show Subtitle: ${showSubtitle}`);
  }, [headerType, menuPosition, showSubtitle]);

  // ✅ Pass all props to the component
  return <HeaderComponent 
    {...props} 
    config={config} 
    className={className}
    menuPosition={menuPosition}
    showSubtitle={showSubtitle}
  />;
}