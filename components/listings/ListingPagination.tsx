// components/listing/ListingPagination.tsx
'use client';

import React, { memo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface ListingPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  theme?: any;
  color?: string;
  className?: string;
}

const ListingPagination = memo(({
  currentPage,
  totalPages,
  onPageChange,
  theme: propTheme,
  color: propColor,
  className = '',
}: ListingPaginationProps) => {
  const { t } = useLanguage();
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  if (totalPages <= 1) return null;

  // Use theme values from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const color = propColor || siteColor;

  const getPaginationNumbers = (): (number | string)[] => {
    const numbers: (number | string)[] = [];
    const maxVisible = isSmallMobile ? 3 : 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        numbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          numbers.push(i);
        }
        numbers.push('...');
        numbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        numbers.push(1);
        numbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          numbers.push(i);
        }
      } else {
        numbers.push(1);
        numbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          numbers.push(i);
        }
        numbers.push('...');
        numbers.push(totalPages);
      }
    }
    return numbers;
  };
  
  // Get accessibility labels from translations
  const prevLabel = t('common.previous') || 'Previous';
  const nextLabel = t('common.next') || 'Next';
  const goToLabel = t('common.goTo') || 'Go to';
  const pageLabel = t('common.page') || 'page';

  // Responsive sizes
  const getButtonSize = () => {
    if (isSmallMobile) return '32px';
    if (isMobile) return '36px';
    return '40px';
  };

  const getFontSize = () => {
    if (isSmallMobile) return '0.75rem';
    if (isMobile) return '0.8rem';
    return '0.9rem';
  };

  const getIconSize = () => {
    if (isSmallMobile) return 14;
    if (isMobile) return 16;
    return 18;
  };

  const getGap = () => {
    if (isSmallMobile) return '3px';
    if (isMobile) return '4px';
    return '6px';
  };

  const getPadding = () => {
    if (isSmallMobile) return '14px 0';
    return '20px 0';
  };

  const getMinWidth = () => {
    if (isSmallMobile) return '32px';
    if (isMobile) return '36px';
    return '40px';
  };

  const buttonSize = getButtonSize();
  const fontSize = getFontSize();
  const iconSize = getIconSize();
  const gap = getGap();
  const padding = getPadding();
  const minWidth = getMinWidth();

  // Get button style
  const getButtonStyle = (isActive?: boolean, isDisabled?: boolean) => ({
    minWidth,
    height: buttonSize,
    borderRadius: '8px',
    border: `1px solid ${isActive ? color : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)')}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    backgroundColor: isActive ? color : (isDark ? '#161b22' : '#ffffff'),
    color: isActive ? '#ffffff' : (theme.textMain || textMain),
    opacity: isDisabled ? 0.4 : 1,
    fontSize,
    fontWeight: isActive ? '600' : '400',
    padding: '0 4px',
  });

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        marginTop: isSmallMobile ? '6px' : '10px',
        padding: padding,
      }}
      className={className}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: gap,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label={prevLabel}
          style={{
            ...getButtonStyle(false, currentPage === 1),
            width: buttonSize,
          }}
          className="vehicles-pagination-arrow"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>

        {/* Page Numbers */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: isSmallMobile ? '2px' : '4px',
          flexWrap: 'wrap',
        }}>
          {getPaginationNumbers().map((page, index) => (
            page === '...' ? (
              <span 
                key={`ellipsis-${index}`} 
                style={{
                  padding: '0 2px',
                  fontSize: isSmallMobile ? '0.8rem' : '1rem',
                  fontWeight: '500',
                  color: theme.textSub || textSub,
                  minWidth: isSmallMobile ? '16px' : '20px',
                  textAlign: 'center',
                }}
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={page}
                onClick={() => onPageChange(page as number)}
                aria-label={`${goToLabel} ${pageLabel} ${page}`}
                style={{
                  ...getButtonStyle(page === currentPage, false),
                  width: buttonSize,
                }}
                className="vehicles-pagination-number"
              >
                {page}
              </button>
            )
          ))}
        </div>

        {/* Next Button */}
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          aria-label={nextLabel}
          style={{
            ...getButtonStyle(false, currentPage === totalPages),
            width: buttonSize,
          }}
          className="vehicles-pagination-arrow"
        >
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>
      </div>
    </div>
  );
});

ListingPagination.displayName = 'ListingPagination';

export default ListingPagination;