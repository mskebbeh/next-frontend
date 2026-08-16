// components/listing/MobileComponents.tsx
'use client';

import React, { memo } from 'react';
import { APP_CONFIG } from '@/utils/constants';
import { getCategoryImage } from '@/utils/categoryUtils';
import { formatCurrency } from '@/utils/helpers';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { useLanguage } from '@/context/LanguageContext';
import type { CategoryGroup, Post } from '@/types';

// ============================================================
// MOBILE TOP BAR
// ============================================================

interface MobileTopBarProps {
  selectedCategoryName: string;
  selectedCategoryImage: string | null;
  isAllSelected: boolean;
  isUsingThemeStyling: boolean;
  hasActiveFilters: boolean;
  categoryColor: string;
  onCategoryOpen: () => void;
  onFilterOpen: () => void;
  theme?: any;
  borderColor: string;
  t?: any; // Add t as optional prop
}

export const MobileTopBar = memo(({
  selectedCategoryName,
  selectedCategoryImage,
  isAllSelected,
  isUsingThemeStyling,
  hasActiveFilters,
  categoryColor,
  onCategoryOpen,
  onFilterOpen,
  theme: propTheme,
  borderColor,
  t: propT
}: MobileTopBarProps) => {
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  const { t: contextT } = useLanguage();
  
  // Use passed t or fallback to context
  const t = propT || contextT;
  
  // Use theme values from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const siteColorFinal = theme.siteColor || siteColor;
  const textMainFinal = theme.textMain || textMain;

  return (
    <div style={{
      display: 'flex',
      gap: isSmallMobile ? '6px' : 'clamp(8px, 2vw, 12px)',
      padding: isSmallMobile ? '10px 12px' : 'clamp(16px, 2.5vw, 14px)',
      position: 'sticky',
      top: 0,
      zIndex: 9999,
      backdropFilter: 'blur(8px)',
      backgroundColor: (isAllSelected || isUsingThemeStyling)
        ? (isDark ? '#161b22' : '#ffffff')
        : `${categoryColor}08`,
      borderBottom: `1px solid ${(isAllSelected || isUsingThemeStyling) ? (theme.borderLine || borderLine) : borderColor}`
    }}>
      <button
        onClick={onCategoryOpen}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isSmallMobile ? '6px 10px' : 'clamp(8px, 2vw, 10px) clamp(12px, 3vw, 16px)',
          borderRadius: '12px',
          border: `1px solid ${(isAllSelected || isUsingThemeStyling) ? (theme.borderLine || borderLine) : borderColor}`,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          fontWeight: '500',
          minHeight: isSmallMobile ? '36px' : '44px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          position: 'relative',
          backgroundColor: (isAllSelected || isUsingThemeStyling)
            ? (isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc')
            : `${categoryColor}12`,
          color: (isAllSelected || isUsingThemeStyling) ? (theme.textMain || textMainFinal) : categoryColor,
          flex: 1.5
        }}
        className="mobile-category-btn"
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: isSmallMobile ? '4px' : 'clamp(6px, 1.5vw, 10px)',
          width: '100%',
          justifyContent: 'center'
        }}>
          {selectedCategoryImage && !isAllSelected && !isUsingThemeStyling ? (
            <img
              src={selectedCategoryImage}
              alt={selectedCategoryName}
              style={{
                width: isSmallMobile ? '20px' : 'clamp(24px, 5vw, 32px)',
                height: isSmallMobile ? '20px' : 'clamp(24px, 5vw, 32px)',
                borderRadius: isSmallMobile ? '4px' : '6px',
                objectFit: 'contain',
                flexShrink: 0,
                backgroundColor: 'rgba(255,255,255,0.5)'
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <span style={{
              width: isSmallMobile ? '20px' : 'clamp(24px, 5vw, 32px)',
              height: isSmallMobile ? '20px' : 'clamp(24px, 5vw, 32px)',
              borderRadius: isSmallMobile ? '4px' : '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.9rem, 2.2vw, 1.1rem)',
              flexShrink: 0,
              backgroundColor: (isAllSelected || isUsingThemeStyling)
                ? (isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0')
                : `${categoryColor}20`
            }}>
              {isAllSelected ? '📋' : '➝'}
            </span>
          )}
          <span style={{
            fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.9rem)',
            fontWeight: '600',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: isSmallMobile ? '60px' : 'clamp(80px, 20vw, 150px)'
          }}>
            {selectedCategoryName}
          </span>
          <span style={{
            fontSize: isSmallMobile ? '0.5rem' : 'clamp(0.6rem, 1.5vw, 0.7rem)',
            opacity: 0.6,
            marginLeft: 'auto',
            flexShrink: 0
          }}>▼</span>
        </div>
      </button>

      <button
        onClick={onFilterOpen}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px) clamp(10px, 2.5vw, 14px)',
          borderRadius: '12px',
          border: `1px solid ${(isAllSelected || isUsingThemeStyling) ? (theme.borderLine || borderLine) : borderColor}`,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          fontWeight: '500',
          minHeight: isSmallMobile ? '36px' : '44px',
          gap: isSmallMobile ? '2px' : 'clamp(4px, 1vw, 8px)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          position: 'relative',
          backgroundColor: (isAllSelected || isUsingThemeStyling)
            ? (isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc')
            : `${categoryColor}12`,
          color: (isAllSelected || isUsingThemeStyling) ? (theme.textMain || textMainFinal) : categoryColor,
          flex: 0.8
        }}
        className="mobile-filter-btn"
      >
        <span style={{ fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.9rem, 2.2vw, 1.1rem)', flexShrink: 0 }}>🔍</span>
        <span style={{
          fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.8rem, 2vw, 0.9rem)',
          fontWeight: '600',
          whiteSpace: 'nowrap'
        }}>
          {isSmallMobile ? t('filter') : t('listings.filters')}
        </span>
        {hasActiveFilters && (
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            width: isSmallMobile ? '8px' : '12px',
            height: isSmallMobile ? '8px' : '12px',
            borderRadius: '50%',
            border: '2px solid #ffffff',
            boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
            backgroundColor: categoryColor
          }} />
        )}
      </button>
    </div>
  );
});

MobileTopBar.displayName = 'MobileTopBar';

// ============================================================
// MOBILE CATEGORY DRAWER
// ============================================================

interface MobileCategoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryGroup[];
  selectedCategoryId: string | number;
  isAllSelected: boolean;
  allPosts: Post[];
  onCategoryChange: (id: string | number) => void;
  theme?: any;
  t: any; // Make t required since it's always passed
}

export const MobileCategoryDrawer = memo(({
  isOpen,
  onClose,
  categories,
  selectedCategoryId,
  isAllSelected,
  allPosts,
  onCategoryChange,
  theme: propTheme,
  t
}: MobileCategoryDrawerProps) => {
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const siteColorFinal = theme.siteColor || siteColor;
  const textMainFinal = theme.textMain || textMain;
  const textSubFinal = theme.textSub || textSub;
  const borderLineFinal = theme.borderLine || borderLine;

  if (!isOpen) return null;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 999,
          animation: 'fadeIn 0.3s ease'
        }}
        onClick={onClose}
      />
      <div
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          backgroundColor: isDark ? '#161b22' : '#ffffff',
          zIndex: 9999,
          padding: isSmallMobile ? '12px' : 'clamp(16px, 4vw, 24px)',
          animation: 'slideInLeft 0.3s ease',
          overflowY: 'auto',
          boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          width: isSmallMobile ? '90%' : '85%',
          maxWidth: isSmallMobile ? '280px' : '320px',
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: isSmallMobile ? '12px' : 'clamp(16px, 4vw, 20px)',
          paddingBottom: isSmallMobile ? '8px' : 'clamp(12px, 3vw, 16px)',
          borderBottom: `1px solid ${borderLineFinal}`
        }}>
          <h3 style={{
            color: textMainFinal,
            fontSize: isSmallMobile ? '0.9rem' : 'clamp(1rem, 2.5vw, 1.1rem)',
            fontWeight: '700',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            📂 {t('listings.all_categories')}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: isDark ? 'rgba(255,255,255,0.1)' : '#f1f5f9',
              border: 'none',
              width: isSmallMobile ? '28px' : '32px',
              height: isSmallMobile ? '28px' : '32px',
              borderRadius: '8px',
              fontSize: isSmallMobile ? '1rem' : '1.2rem',
              cursor: 'pointer',
              color: textMainFinal,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: isSmallMobile ? '8px' : '12px',
              padding: isSmallMobile ? '8px 10px' : 'clamp(10px, 2.5vw, 14px) clamp(12px, 3vw, 16px)',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              marginBottom: '2px',
              backgroundColor: isAllSelected ? siteColorFinal : 'transparent',
              color: isAllSelected ? '#fff' : textMainFinal,
              borderLeft: isAllSelected ? `3px solid ${siteColorFinal}` : '3px solid transparent'
            }}
            onClick={() => {
              onCategoryChange('all');
              onClose();
            }}
          >
            <span style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: isSmallMobile ? '28px' : '36px',
              height: isSmallMobile ? '28px' : '36px',
              borderRadius: '8px',
              backgroundColor: isAllSelected ? 'rgba(255,255,255,0.2)' : (isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0'),
              fontSize: isSmallMobile ? '1rem' : '1.2rem',
              flexShrink: 0
            }}>📋</span>
            <span style={{ flex: 1, fontWeight: isAllSelected ? '600' : '500', fontSize: isSmallMobile ? '0.85rem' : '1rem' }}>
              {t('listings.all_categories')}
            </span>
            <span style={{
              padding: isSmallMobile ? '1px 6px' : '2px 10px',
              borderRadius: '20px',
              backgroundColor: isAllSelected ? 'rgba(255,255,255,0.2)' : (isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'),
              fontSize: isSmallMobile ? '0.55rem' : 'clamp(0.65rem, 1.6vw, 0.75rem)',
              fontWeight: '600'
            }}>
              {allPosts.length}
            </span>
          </div>

          {categories.map((item: CategoryGroup) => {
            const cat = item.category;
            const isActive = selectedCategoryId === cat.id;
            const postCount = cat.total_posts || item.posts?.length || 0;
            const imageUrl = getCategoryImage(cat);
            const catColor = cat.color || siteColorFinal;

            return (
              <div
                key={cat.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: isSmallMobile ? '8px' : '12px',
                  padding: isSmallMobile ? '8px 10px' : 'clamp(10px, 2.5vw, 14px) clamp(12px, 3vw, 16px)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  marginBottom: '2px',
                  backgroundColor: isActive ? catColor : 'transparent',
                  color: isActive ? '#fff' : textMainFinal,
                  borderLeft: isActive ? `3px solid ${catColor}` : '3px solid transparent'
                }}
                onClick={() => {
                  onCategoryChange(cat.id);
                  onClose();
                }}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={cat.name}
                    style={{
                      width: isSmallMobile ? '28px' : '36px',
                      height: isSmallMobile ? '28px' : '36px',
                      borderRadius: '8px',
                      objectFit: 'contain',
                      flexShrink: 0,
                      border: isActive ? '2px solid rgba(255,255,255,0.3)' : 'none'
                    }}
                  />
                ) : (
                  <span style={{
                    width: isSmallMobile ? '28px' : '36px',
                    height: isSmallMobile ? '28px' : '36px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : (isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0'),
                    fontSize: isSmallMobile ? '1rem' : '1.2rem',
                    flexShrink: 0
                  }}>
                    ➝
                  </span>
                )}
                <span style={{
                  flex: 1,
                  fontWeight: isActive ? '600' : '500',
                  fontSize: isSmallMobile ? '0.8rem' : 'clamp(0.85rem, 2vw, 0.95rem)'
                }}>
                  {cat.name}
                </span>
                <span style={{
                  padding: isSmallMobile ? '1px 6px' : '2px 10px',
                  borderRadius: '20px',
                  backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : (isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'),
                  fontSize: isSmallMobile ? '0.55rem' : 'clamp(0.65rem, 1.6vw, 0.75rem)',
                  fontWeight: '600'
                }}>
                  {postCount}
                </span>
              </div>
            );
          })}
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: isSmallMobile ? '10px' : 'clamp(12px, 3vw, 14px)',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9',
            color: textMainFinal,
            fontSize: isSmallMobile ? '0.8rem' : 'clamp(0.9rem, 2.2vw, 1rem)',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            marginTop: 'auto'
          }}
        >
          {t('listings.close_menu')}
        </button>
      </div>
    </>
  );
});

MobileCategoryDrawer.displayName = 'MobileCategoryDrawer';

// ============================================================
// MOBILE FILTER DRAWER
// ============================================================

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategoryId: string | number;
  filters: any;
  filterOptions: any;
  hasActiveFilters: boolean;
  onFilterChange: (categoryId: string | number, key: string, value: any) => void;
  onClearFilters: () => void;
  theme?: any;
  t: any; // Make t required since it's always passed
}

export const MobileFilterDrawer = memo(({
  isOpen,
  onClose,
  selectedCategoryId,
  filters,
  filterOptions,
  hasActiveFilters,
  onFilterChange,
  onClearFilters,
  theme: propTheme,
  t
}: MobileFilterDrawerProps) => {
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const siteColorFinal = theme.siteColor || siteColor;
  const textMainFinal = theme.textMain || textMain;
  const textSubFinal = theme.textSub || textSub;
  const borderLineFinal = theme.borderLine || borderLine;

  if (!isOpen) return null;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 999,
          animation: 'fadeIn 0.3s ease'
        }}
        onClick={onClose}
      />
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight: isSmallMobile ? '80vh' : '85vh',
          backgroundColor: isDark ? '#161b22' : '#ffffff',
          borderRadius: isSmallMobile ? '16px 16px 0 0' : '20px 20px 0 0',
          zIndex: 9999,
          padding: isSmallMobile ? '12px' : 'clamp(16px, 4vw, 24px)',
          paddingBottom: isSmallMobile ? '16px' : 'clamp(20px, 5vw, 30px)',
          animation: 'slideUp 0.3s ease',
          overflowY: 'auto',
          boxShadow: '0 -10px 40px rgba(0,0,0,0.15)'
        }}
      >
        <div style={{
          width: isSmallMobile ? '32px' : '40px',
          height: isSmallMobile ? '3px' : '4px',
          borderRadius: '2px',
          backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : '#d1d5db',
          margin: '0 auto clamp(8px, 3vw, 20px)'
        }} />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: isSmallMobile ? '12px' : 'clamp(16px, 4vw, 24px)'
        }}>
          <h3 style={{
            color: textMainFinal,
            fontSize: isSmallMobile ? '0.9rem' : 'clamp(1rem, 2.5vw, 1.1rem)',
            fontWeight: '700',
            margin: 0
          }}>
            🔍 {t('listings.filters')}
          </h3>
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              style={{
                background: 'transparent',
                border: 'none',
                color: siteColorFinal,
                fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.8rem)',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {t('listings.clear_all')}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: isSmallMobile ? '8px' : 'clamp(12px, 3vw, 16px)' }}>
          {/* Areas */}
          {filterOptions.areas && filterOptions.areas.length > 0 && (
            <div>
              <label style={{
                fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.75rem)',
                fontWeight: '600',
                marginBottom: '4px',
                display: 'block',
                color: textSubFinal
              }}>
                📍 {t('listings.area')}
              </label>
              <select
                style={{
                  width: '100%',
                  padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px)',
                  borderRadius: '8px',
                  border: '1px solid',
                  fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.85rem)',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                  color: textMainFinal,
                  borderColor: borderLineFinal
                }}
                value={filters[selectedCategoryId]?.area || ''}
                onChange={(e) => onFilterChange(selectedCategoryId, 'area', e.target.value)}
              >
                <option value="">{t('listings.all_area')}</option>
                {filterOptions.areas.map((area: { name: string; count: number }) => (
                  <option key={area.name} value={area.name}>
                    {area.name} ({area.count})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Locations */}
          {filterOptions.locations && filterOptions.locations.length > 0 && (
            <div>
              <label style={{
                fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.75rem)',
                fontWeight: '600',
                marginBottom: '4px',
                display: 'block',
                color: textSubFinal
              }}>
                📍 {t('listings.location')}
              </label>
              <select
                style={{
                  width: '100%',
                  padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px)',
                  borderRadius: '8px',
                  border: '1px solid',
                  fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.85rem)',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                  color: textMainFinal,
                  borderColor: borderLineFinal
                }}
                value={filters[selectedCategoryId]?.location || ''}
                onChange={(e) => onFilterChange(selectedCategoryId, 'location', e.target.value)}
              >
                <option value="">{t('listings.all_locations')}</option>
                {filterOptions.locations.map((loc: { name: string; count: number }) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name} ({loc.count})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Bedrooms & Bathrooms */}
          <div style={{ display: 'grid', gridTemplateColumns: isSmallMobile ? '1fr 1fr' : '1fr 1fr', gap: isSmallMobile ? '6px' : '12px' }}>
            {filterOptions.bedrooms && filterOptions.bedrooms.length > 0 && (
              <div>
                <label style={{
                  fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.75rem)',
                  fontWeight: '600',
                  marginBottom: '4px',
                  display: 'block',
                  color: textSubFinal
                }}>
                  🛏 {t('listings.bedrooms')}
                </label>
                <select
                  style={{
                    width: '100%',
                    padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px)',
                    borderRadius: '8px',
                    border: '1px solid',
                    fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.85rem)',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                    color: textMainFinal,
                    borderColor: borderLineFinal
                  }}
                  value={filters[selectedCategoryId]?.bedrooms || ''}
                  onChange={(e) => onFilterChange(
                    selectedCategoryId,
                    'bedrooms',
                    e.target.value ? Number(e.target.value) : null
                  )}
                >
                  <option value="">{t('listings.all_bedrooms')}</option>
                  {filterOptions.bedrooms.map((bed: { value: number; count: number }) => (
                    <option key={bed.value} value={bed.value}>
                      {bed.value} ({bed.count})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filterOptions.bathrooms && filterOptions.bathrooms.length > 0 && (
              <div>
                <label style={{
                  fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.75rem)',
                  fontWeight: '600',
                  marginBottom: '4px',
                  display: 'block',
                  color: textSubFinal
                }}>
                  🛁 {t('listings.bathrooms')}
                </label>
                <select
                  style={{
                    width: '100%',
                    padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px)',
                    borderRadius: '8px',
                    border: '1px solid',
                    fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.85rem)',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                    color: textMainFinal,
                    borderColor: borderLineFinal
                  }}
                  value={filters[selectedCategoryId]?.bathrooms || ''}
                  onChange={(e) => onFilterChange(
                    selectedCategoryId,
                    'bathrooms',
                    e.target.value ? Number(e.target.value) : null
                  )}
                >
                  <option value="">{t('listings.all_bathrooms')}</option>
                  {filterOptions.bathrooms.map((bath: { value: number; count: number }) => (
                    <option key={bath.value} value={bath.value}>
                      {bath.value} ({bath.count})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Price Range */}
          {filterOptions.price_range &&
            filterOptions.price_range.min !== null &&
            filterOptions.price_range.max !== null && (
              <div>
                <label style={{
                  fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.75rem)',
                  fontWeight: '600',
                  marginBottom: '4px',
                  display: 'block',
                  color: textSubFinal
                }}>
                  💰 {t('listings.price_range')}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: isSmallMobile ? '1fr 1fr' : '1fr 1fr', gap: isSmallMobile ? '4px' : '8px' }}>
                  <div>
                    <label style={{
                      fontSize: isSmallMobile ? '0.5rem' : 'clamp(0.55rem, 1.4vw, 0.6rem)',
                      fontWeight: '500',
                      marginBottom: '2px',
                      display: 'block',
                      color: textSubFinal,
                      opacity: 0.7
                    }}>
                      {t('listings.min')}
                    </label>
                    <input
                      type="number"
                      placeholder={formatCurrency(filterOptions.price_range.min)}
                      style={{
                        padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px)',
                        borderRadius: '8px',
                        border: '1px solid',
                        fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.85rem)',
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                        color: textMainFinal,
                        borderColor: borderLineFinal,
                        width: '100%'
                      }}
                      value={filters[selectedCategoryId]?.priceRange?.min || ''}
                      onChange={(e) => {
                        const current = filters[selectedCategoryId]?.priceRange || {};
                        onFilterChange(selectedCategoryId, 'priceRange', {
                          ...current,
                          min: e.target.value ? Number(e.target.value) : null
                        });
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      fontSize: isSmallMobile ? '0.5rem' : 'clamp(0.55rem, 1.4vw, 0.6rem)',
                      fontWeight: '500',
                      marginBottom: '2px',
                      display: 'block',
                      color: textSubFinal,
                      opacity: 0.7
                    }}>
                      {t('listings.max')}
                    </label>
                    <input
                      type="number"
                      placeholder={formatCurrency(filterOptions.price_range.max)}
                      style={{
                        padding: isSmallMobile ? '6px 8px' : 'clamp(8px, 2vw, 10px)',
                        borderRadius: '8px',
                        border: '1px solid',
                        fontSize: isSmallMobile ? '0.7rem' : 'clamp(0.8rem, 2vw, 0.85rem)',
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                        color: textMainFinal,
                        borderColor: borderLineFinal,
                        width: '100%'
                      }}
                      value={filters[selectedCategoryId]?.priceRange?.max || ''}
                      onChange={(e) => {
                        const current = filters[selectedCategoryId]?.priceRange || {};
                        onFilterChange(selectedCategoryId, 'priceRange', {
                          ...current,
                          max: e.target.value ? Number(e.target.value) : null
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

          {/* Tags */}
          {filterOptions.tags && filterOptions.tags.length > 0 && (
            <div>
              <label style={{
                fontSize: isSmallMobile ? '0.6rem' : 'clamp(0.7rem, 1.8vw, 0.75rem)',
                fontWeight: '600',
                marginBottom: isSmallMobile ? '4px' : '8px',
                display: 'block',
                color: textSubFinal
              }}>
                🏷️ {t('listings.tags')}
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: isSmallMobile ? '4px' : '6px' }}>
                {filterOptions.tags.slice(0, isSmallMobile ? 6 : 10).map((tag: { id: number; name: string; count: number }) => {
                  const isActive = filters[selectedCategoryId]?.tags?.includes(tag.id) || false;
                  return (
                    <button
                      key={tag.id}
                      style={{
                        padding: isSmallMobile ? '2px 8px' : 'clamp(4px, 1.5vw, 6px) clamp(10px, 2.5vw, 14px)',
                        borderRadius: '20px',
                        border: 'none',
                        fontSize: isSmallMobile ? '0.55rem' : 'clamp(0.65rem, 1.6vw, 0.75rem)',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        backgroundColor: isActive ? siteColorFinal : (isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
                        color: isActive ? '#fff' : textSubFinal,
                        minHeight: isSmallMobile ? '24px' : 'auto',
                      }}
                      onClick={() => {
                        const currentTags = filters[selectedCategoryId]?.tags || [];
                        const newTags = currentTags.includes(tag.id)
                          ? currentTags.filter((id: number) => id !== tag.id)
                          : [...currentTags, tag.id];
                        onFilterChange(selectedCategoryId, 'tags', newTags);
                      }}
                    >
                      {tag.name} ({tag.count})
                    </button>
                  );
                })}
                {filterOptions.tags.length > (isSmallMobile ? 6 : 10) && (
                  <span style={{
                    fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                    color: textSubFinal,
                    padding: isSmallMobile ? '2px 4px' : '2px 8px',
                    opacity: 0.6,
                  }}>
                    +{filterOptions.tags.length - (isSmallMobile ? 6 : 10)} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: isSmallMobile ? '10px' : 'clamp(12px, 3vw, 14px)',
            marginTop: isSmallMobile ? '12px' : 'clamp(16px, 4vw, 20px)',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: siteColorFinal,
            color: '#fff',
            fontSize: isSmallMobile ? '0.8rem' : 'clamp(0.9rem, 2.2vw, 1rem)',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            minHeight: isSmallMobile ? '40px' : 'auto',
          }}
        >
          {t('listings.apply_filters')}
        </button>
      </div>
    </>
  );
});

MobileFilterDrawer.displayName = 'MobileFilterDrawer';

// ============================================================
// STYLES (Add to global CSS or component)
// ============================================================
export const mobileComponentStyles = `
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideInLeft {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
`;