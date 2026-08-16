// components/AmenitiesList.tsx
'use client';

import { Icon } from '@/components/common/Icon';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface AmenitiesListProps {
  amenities: { name: string }[];
  isMobile?: boolean;
}

export default function AmenitiesList({ amenities, isMobile: propIsMobile = false }: AmenitiesListProps) {
  const { siteColor, textMain, borderLine, isDarkMode } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  // Use prop isMobile or fallback to responsive hook
  const isMobileDevice = propIsMobile || isMobile;
  const isSmallDevice = isSmallMobile;

  if (!amenities || amenities.length === 0) return null;

  // Responsive grid columns
  const getGridColumns = () => {
    if (isSmallDevice) return '1fr 1fr';
    if (isMobileDevice) return '1fr 1fr';
    if (amenities.length <= 4) return `repeat(${amenities.length}, 1fr)`;
    return 'repeat(auto-fill, minmax(160px, 1fr))';
  };

  // Responsive gap
  const getGap = () => {
    if (isSmallDevice) return '6px';
    if (isMobileDevice) return '8px';
    return '10px';
  };

  // Responsive padding
  const getItemPadding = () => {
    if (isSmallDevice) return '6px 8px';
    if (isMobileDevice) return '8px 10px';
    return '10px 14px';
  };

  // Responsive font size
  const getFontSize = () => {
    if (isSmallDevice) return '0.65rem';
    if (isMobileDevice) return '0.75rem';
    return '0.85rem';
  };

  // Responsive icon size
  const getIconSize = () => {
    if (isSmallDevice) return 12;
    if (isMobileDevice) return 14;
    return 18;
  };

  // Responsive border radius
  const getBorderRadius = () => {
    if (isSmallDevice) return '8px';
    return '12px';
  };

  return (
    <div style={{ 
      display: 'grid',
      gridTemplateColumns: getGridColumns(),
      gap: getGap(),
      padding: '4px 0',
    }}>
      {amenities.map((amenity, index) => (
        <div
          key={index}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobileDevice ? '8px' : '10px',
            padding: getItemPadding(),
            background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc',
            borderRadius: getBorderRadius(),
            border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.06)' : '#e8edf4'}`,
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            fontSize: getFontSize(),
            color: textMain,
            cursor: 'default',
            minHeight: isSmallDevice ? '32px' : 'auto',
          }}
        >
          <Icon name="check" size={getIconSize()} color={siteColor} />
          <span style={{ 
            fontWeight: '500',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {amenity.name}
          </span>
        </div>
      ))}
    </div>
  );
}