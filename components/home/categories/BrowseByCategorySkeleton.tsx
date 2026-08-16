// components/home/categories/BrowseByCategorySkeleton.tsx
'use client';

import React, { memo } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface BrowseByCategorySkeletonProps {
  count?: number;
}

const BrowseByCategorySkeleton = memo(({ count = 6 }: BrowseByCategorySkeletonProps) => {
  const { isDarkMode, borderLine } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  const getSkeletonColor = (opacity: number = 0.05) => {
    return isDarkMode ? `rgba(255,255,255,${opacity})` : `rgba(0,0,0,${opacity})`;
  };

  const getSkeletonPulse = (delay: string = '0s') => ({
    animation: 'skeletonPulse 1.5s ease-in-out infinite',
    animationDelay: delay,
  });

  // Determine grid columns for skeleton
  let gridColumns = '1fr';
  if (!isMobile) {
    if (count >= 4) gridColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
    else if (count === 3) gridColumns = 'repeat(3, 1fr)';
    else if (count === 2) gridColumns = 'repeat(2, 1fr)';
    else gridColumns = '1fr';
  } else if (isSmallMobile) {
    gridColumns = 'repeat(2, 1fr)';
  } else {
    gridColumns = 'repeat(3, 1fr)';
  }

  return (
    <div style={{
      width: '100%',
      maxWidth: '1400px',
      margin: '0 auto',
      padding: isMobile ? '16px 12px' : '24px 20px',
    }}>
      {/* Header skeleton */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: isMobile ? '16px' : '24px',
        ...getSkeletonPulse('0s'),
      }}>
        <div>
          <div style={{
            height: isMobile ? '20px' : '28px',
            width: isMobile ? '120px' : '200px',
            borderRadius: '6px',
            backgroundColor: getSkeletonColor(0.08),
            marginBottom: '8px',
          }} />
          <div style={{
            height: isMobile ? '12px' : '16px',
            width: isMobile ? '180px' : '300px',
            borderRadius: '4px',
            backgroundColor: getSkeletonColor(0.06),
          }} />
        </div>
        <div style={{
          height: isMobile ? '28px' : '36px',
          width: isMobile ? '80px' : '100px',
          borderRadius: '8px',
          backgroundColor: getSkeletonColor(0.06),
        }} />
      </div>

      {/* Categories grid skeleton */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: gridColumns,
        gap: isMobile ? '10px' : '16px',
      }}>
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            style={{
              borderRadius: isMobile ? '10px' : '14px',
              overflow: 'hidden',
              border: `1px solid ${borderLine}`,
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : '#ffffff',
              ...getSkeletonPulse(`${index * 0.06}s`),
              height: isMobile ? '80px' : '100px',
              display: 'flex',
              alignItems: 'center',
              padding: isMobile ? '10px' : '16px',
              gap: isMobile ? '10px' : '16px',
            }}
          >
            {/* Icon skeleton */}
            <div style={{
              width: isMobile ? '40px' : '56px',
              height: isMobile ? '40px' : '56px',
              borderRadius: isMobile ? '8px' : '12px',
              backgroundColor: getSkeletonColor(0.08),
              flexShrink: 0,
            }} />
            
            {/* Text skeleton */}
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}>
              <div style={{
                height: isMobile ? '14px' : '18px',
                width: '70%',
                borderRadius: '4px',
                backgroundColor: getSkeletonColor(0.08),
              }} />
              <div style={{
                height: isMobile ? '10px' : '12px',
                width: '40%',
                borderRadius: '4px',
                backgroundColor: getSkeletonColor(0.05),
              }} />
            </div>

            {/* Arrow skeleton */}
            <div style={{
              width: isMobile ? '20px' : '24px',
              height: isMobile ? '20px' : '24px',
              borderRadius: '50%',
              backgroundColor: getSkeletonColor(0.06),
              flexShrink: 0,
            }} />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes skeletonPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
});

BrowseByCategorySkeleton.displayName = 'BrowseByCategorySkeleton';

export default BrowseByCategorySkeleton;