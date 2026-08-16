// app/listings/components/SortSelect.tsx
'use client';

import React, { useCallback, memo, useMemo, useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

// ============================================================
// SORTING TYPES & OPTIONS
// ============================================================
export type SortOption = 'newest' | 'oldest' | 'price_high' | 'price_low' | 'popular' | 'title_asc' | 'title_desc';

export interface SortOptionType {
  value: SortOption;
  label: string;
  icon?: string;
  translationKey: string;
}

// ============================================================
// SORTING UTILITIES
// ============================================================
export const getPostDate = (post: any): Date => {
  const dateStr = post.created_at || post.published_at || post.updated_at || post.date;
  if (!dateStr) return new Date(0);
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? new Date(0) : date;
};

export const getPostPrice = (post: any): number => {
  const price = post.price || 0;
  return price > 0 ? price : 0;
};

export const hasPriceGreaterThanZero = (posts: any[]): boolean => {
  return posts.some(post => getPostPrice(post) > 0);
};

export const sortPosts = (posts: any[], sortBy: SortOption): any[] => {
  const sorted = [...posts];
  
  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) => {
        const dateA = getPostDate(a);
        const dateB = getPostDate(b);
        return dateB.getTime() - dateA.getTime();
      });
      
    case 'oldest':
      return sorted.sort((a, b) => {
        const dateA = getPostDate(a);
        const dateB = getPostDate(b);
        return dateA.getTime() - dateB.getTime();
      });
      
    case 'price_high':
      return sorted.sort((a, b) => {
        const priceA = getPostPrice(a);
        const priceB = getPostPrice(b);
        if (priceA === 0 && priceB === 0) return 0;
        if (priceA === 0) return 1;
        if (priceB === 0) return -1;
        return priceB - priceA;
      });
      
    case 'price_low':
      return sorted.sort((a, b) => {
        const priceA = getPostPrice(a);
        const priceB = getPostPrice(b);
        if (priceA === 0 && priceB === 0) return 0;
        if (priceA === 0) return 1;
        if (priceB === 0) return -1;
        return priceA - priceB;
      });
      
    case 'popular':
      return sorted.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
      
    case 'title_asc':
      return sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      
    case 'title_desc':
      return sorted.sort((a, b) => (b.title || '').localeCompare(a.title || ''));
      
    default:
      return sorted;
  }
};

// ============================================================
// GET AVAILABLE SORT OPTIONS WITH TRANSLATIONS
// ============================================================
export const getSortOptionsWithTranslations = (t: (key: string) => string): SortOptionType[] => {
  return [
    { value: 'newest', label: t('sort.newest'), icon: '📅', translationKey: 'sort.newest' },
    { value: 'oldest', label: t('sort.oldest'), icon: '📅', translationKey: 'sort.oldest' },
    { value: 'price_high', label: t('sort.price_high'), icon: '💰', translationKey: 'sort.price_high' },
    { value: 'price_low', label: t('sort.price_low'), icon: '💰', translationKey: 'sort.price_low' },
    { value: 'popular', label: t('sort.popular'), icon: '⭐', translationKey: 'sort.popular' },
    { value: 'title_asc', label: t('sort.title_asc'), icon: '🔤', translationKey: 'sort.title_asc' },
    { value: 'title_desc', label: t('sort.title_desc'), icon: '🔤', translationKey: 'sort.title_desc' },
  ];
};

export const getAvailableSortOptions = (posts: any[], t: (key: string) => string): SortOptionType[] => {
  const hasPrices = hasPriceGreaterThanZero(posts);
  const allOptions = getSortOptionsWithTranslations(t);
  
  return allOptions.filter(option => {
    if (option.value === 'price_high' || option.value === 'price_low') {
      return hasPrices;
    }
    return true;
  });
};

// ============================================================
// SORT SELECT COMPONENT - Enhanced Design
// ============================================================
export interface SortSelectProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
  theme?: any;
  borderColor?: string;
  className?: string;
  style?: React.CSSProperties;
  options?: SortOptionType[];
  posts?: any[];
  ariaLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'outlined';
}

export const SortSelect = memo(({
  value,
  onChange,
  theme: propTheme,
  borderColor: propBorderColor,
  className = '',
  style = {},
  options,
  posts,
  ariaLabel,
  size = 'md',
  variant = 'default'
}: SortSelectProps) => {
  const { t } = useLanguage();
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Use theme values from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const borderColor = propBorderColor || borderLine;
  const isDark = theme.isDarkMode ?? isDarkMode;

  // Get sort options with translations
  const sortOptions = useMemo(() => {
    return getSortOptionsWithTranslations(t);
  }, [t]);

  // Determine which options to show
  const availableOptions = useMemo(() => {
    if (options) return options;
    if (posts) return getAvailableSortOptions(posts, t);
    return sortOptions;
  }, [options, posts, t, sortOptions]);

  // Find current selected option
  const currentOption = useMemo(() => {
    return availableOptions.find(opt => opt.value === value) || availableOptions[0];
  }, [availableOptions, value]);

  // Check if current value is available
  const isCurrentValueAvailable = useMemo(() => {
    return availableOptions.some(opt => opt.value === value);
  }, [availableOptions, value]);

  // Reset sort if current value is not available
  useEffect(() => {
    if (!isCurrentValueAvailable && availableOptions.length > 0) {
      onChange(availableOptions[0].value);
    }
  }, [isCurrentValueAvailable, availableOptions, onChange]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Size configurations
  const sizeStyles = {
    sm: {
      padding: isSmallMobile ? '4px 8px' : '4px 12px',
      fontSize: isSmallMobile ? '0.65rem' : '0.75rem',
      minHeight: isSmallMobile ? '26px' : '30px',
      iconSize: isSmallMobile ? '12px' : '14px',
    },
    md: {
      padding: isSmallMobile ? '4px 10px' : '6px 16px',
      fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
      minHeight: isSmallMobile ? '30px' : '36px',
      iconSize: isSmallMobile ? '14px' : '16px',
    },
    lg: {
      padding: isSmallMobile ? '6px 14px' : '8px 20px',
      fontSize: isSmallMobile ? '0.75rem' : '0.9rem',
      minHeight: isSmallMobile ? '34px' : '42px',
      iconSize: isSmallMobile ? '16px' : '18px',
    },
  };

  const currentSize = sizeStyles[size] || sizeStyles.md;

  // Variant styles
  const variantStyles = {
    default: {
      background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
      border: `1px solid ${borderColor}`,
      borderRadius: isSmallMobile ? '8px' : '10px',
      hoverBackground: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
    },
    minimal: {
      background: 'transparent',
      border: 'none',
      borderRadius: '0px',
      hoverBackground: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
    },
    outlined: {
      background: 'transparent',
      border: `2px solid ${borderColor}`,
      borderRadius: isSmallMobile ? '8px' : '10px',
      hoverBackground: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
    },
  };

  const currentVariant = variantStyles[variant] || variantStyles.default;

  const handleSelect = useCallback((optionValue: SortOption) => {
    onChange(optionValue);
    setIsOpen(false);
    if (buttonRef.current) {
      buttonRef.current.focus();
    }
  }, [onChange]);

  const toggleDropdown = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  // Default aria label
  const defaultAriaLabel = t('sort.label') || 'Sort listings';

  return (
    <div
      ref={selectRef}
      className={`sort-select-wrapper ${className}`}
      style={{
        position: 'relative',
        display: 'inline-block',
        width: '100%',
        minWidth: isSmallMobile ? '90px' : isMobile ? '110px' : '140px',
        ...style
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="sort-select-trigger"
        onClick={toggleDropdown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: isSmallMobile ? '4px' : '8px',
          width: '100%',
          padding: currentSize.padding,
          fontSize: currentSize.fontSize,
          minHeight: currentSize.minHeight,
          background: isHovered || isOpen ? currentVariant.hoverBackground : currentVariant.background,
          border: currentVariant.border,
          borderRadius: currentVariant.borderRadius,
          color: theme.textMain || textMain,
          cursor: 'pointer',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          outline: 'none',
          fontFamily: 'inherit',
          boxShadow: isOpen ? `0 0 0 3px ${borderColor}40` : 'none',
          transform: isHovered ? 'translateY(-1px)' : 'none',
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel || defaultAriaLabel}
      >
        <span className="sort-select-value" style={{
          display: 'flex',
          alignItems: 'center',
          gap: isSmallMobile ? '4px' : '8px',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
        }}>
          <span style={{
            fontSize: currentSize.iconSize,
            opacity: 0.7,
          }}>
            {currentOption?.icon || '📋'}
          </span>
          <span style={{
            fontWeight: 500,
            opacity: 0.9,
            fontSize: currentSize.fontSize,
          }}>
            {isSmallMobile ? currentOption?.label?.substring(0, 6) : currentOption?.label || t('sort.label')}
          </span>
        </span>
        <span className="sort-select-arrow" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          fontSize: currentSize.iconSize,
          opacity: 0.5,
        }}>
          <svg width={parseInt(currentSize.iconSize)} height={parseInt(currentSize.iconSize)} viewBox="0 0 20 20" fill="none">
            <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="sort-select-dropdown"
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: '0',
            right: '0',
            minWidth: isSmallMobile ? '160px' : '200px',
            background: isDark ? '#1a2332' : '#ffffff',
            border: `1px solid ${borderColor}40`,
            borderRadius: isSmallMobile ? '10px' : '12px',
            boxShadow: `0 12px 40px ${isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.15)'}`,
            padding: isSmallMobile ? '4px' : '6px',
            zIndex: 1000,
            animation: 'sortDropdownIn 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            maxHeight: isSmallMobile ? '200px' : '300px',
            overflowY: 'auto',
          }}
        >
          <style>{`
            @keyframes sortDropdownIn {
              from {
                opacity: 0;
                transform: scale(0.95) translateY(-8px);
              }
              to {
                opacity: 1;
                transform: scale(1) translateY(0);
              }
            }
            
            .sort-select-dropdown::-webkit-scrollbar {
              width: 4px;
            }
            
            .sort-select-dropdown::-webkit-scrollbar-track {
              background: transparent;
            }
            
            .sort-select-dropdown::-webkit-scrollbar-thumb {
              background: ${borderColor}60;
              border-radius: 2px;
            }
            
            .sort-select-dropdown::-webkit-scrollbar-thumb:hover {
              background: ${borderColor}80;
            }
          `}</style>
          
          {availableOptions.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className="sort-select-option"
                onClick={() => handleSelect(option.value)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: isSmallMobile ? '6px' : '10px',
                  width: '100%',
                  padding: isSmallMobile ? '6px 8px' : '8px 12px',
                  fontSize: currentSize.fontSize,
                  fontWeight: isSelected ? 600 : 400,
                  color: isSelected ? (theme.textMain || textMain) : (theme.textSub || textSub),
                  background: isSelected 
                    ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)')
                    : 'transparent',
                  border: 'none',
                  borderRadius: isSmallMobile ? '6px' : '8px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  fontFamily: 'inherit',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <span style={{
                  fontSize: currentSize.iconSize,
                  opacity: isSelected ? 1 : 0.5,
                }}>
                  {option.icon || '📋'}
                </span>
                <span style={{
                  flex: 1,
                  fontSize: currentSize.fontSize,
                }}>
                  {option.label}
                </span>
                {isSelected && (
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: borderColor || siteColor,
                  }}>
                    <svg width={isSmallMobile ? '12' : '16'} height={isSmallMobile ? '12' : '16'} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .sort-select-wrapper {
            min-width: 100% !important;
          }
          .sort-select-trigger {
            justify-content: center !important;
          }
          .sort-select-dropdown {
            min-width: 100% !important;
            left: 0 !important;
            right: 0 !important;
          }
        }
        
        @media (max-width: 480px) {
          .sort-select-trigger {
            padding: 6px 10px !important;
            font-size: 0.7rem !important;
            min-height: 28px !important;
          }
          .sort-select-option {
            padding: 5px 8px !important;
            font-size: 0.7rem !important;
          }
        }
        
        @media (max-width: 380px) {
          .sort-select-trigger {
            padding: 4px 6px !important;
            font-size: 0.65rem !important;
            min-height: 24px !important;
          }
          .sort-select-option {
            padding: 4px 6px !important;
            font-size: 0.65rem !important;
          }
        }
        
        @media (min-width: 769px) and (max-width: 1024px) {
          .sort-select-wrapper {
            min-width: 120px !important;
          }
        }
      `}</style>
    </div>
  );
});

SortSelect.displayName = 'SortSelect';

// ============================================================
// SORT HOOK
// ============================================================
export interface UseSortReturn {
  sortBy: SortOption;
  setSortBy: (value: SortOption) => void;
  sortedPosts: (posts: any[]) => any[];
  currentSort: SortOption;
  availableOptions: SortOptionType[];
}

export const useSort = (initialSort: SortOption = 'newest', posts: any[] = []): UseSortReturn => {
  const { t } = useLanguage();
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);

  const availableOptions = useMemo(() => {
    return getAvailableSortOptions(posts, t);
  }, [posts, t]);

  useEffect(() => {
    const isAvailable = availableOptions.some(opt => opt.value === sortBy);
    if (!isAvailable && availableOptions.length > 0) {
      setSortBy(availableOptions[0].value);
    }
  }, [availableOptions, sortBy]);

  const sortedPosts = useCallback((postsToSort: any[]) => {
    return sortPosts(postsToSort, sortBy);
  }, [sortBy]);

  return {
    sortBy,
    setSortBy,
    sortedPosts,
    currentSort: sortBy,
    availableOptions,
  };
};

// ============================================================
// SORTED LISTINGS HOOK
// ============================================================
export interface UseSortedListingsProps {
  posts: any[];
  sortBy: SortOption;
  itemsPerPage?: number;
  currentPage?: number;
}

export interface UseSortedListingsReturn {
  sortedPosts: any[];
  totalPages: number;
  currentPagePosts: any[];
  totalItems: number;
  hasPrices: boolean;
}

export const useSortedListings = ({
  posts,
  sortBy,
  itemsPerPage = 12,
  currentPage = 1
}: UseSortedListingsProps): UseSortedListingsReturn => {
  const hasPrices = useMemo(() => {
    return hasPriceGreaterThanZero(posts);
  }, [posts]);

  const sortedPosts = useMemo(() => {
    return sortPosts(posts, sortBy);
  }, [posts, sortBy]);

  const totalPages = useMemo(() => {
    return Math.ceil(sortedPosts.length / itemsPerPage);
  }, [sortedPosts.length, itemsPerPage]);

  const currentPagePosts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedPosts.slice(startIndex, endIndex);
  }, [sortedPosts, currentPage, itemsPerPage]);

  return {
    sortedPosts,
    totalPages,
    currentPagePosts,
    totalItems: sortedPosts.length,
    hasPrices,
  };
};