// app/components/BrowseByCategory.tsx
'use client';

import React, { useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { Locale } from '@/context/LanguageContext';
import CategoryCard from './CategoryCard';
import type { CategoryGroup } from '@/types';

interface BrowseByCategoryProps {
  categories: CategoryGroup[];
  theme?: any;
  isLoading?: boolean;
  locale?: Locale;
  limit?: number;
}

const BrowseByCategory = ({ 
  categories, 
  theme: propTheme,
  isLoading = false, 
  locale: propLocale,
  limit = 8 
}: BrowseByCategoryProps) => {
  const { locale: contextLocale, t } = useLanguage();
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const locale = propLocale || contextLocale;

  // Use theme from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;

  // Limit categories to show
  const displayedCategories = useMemo(() => {
    if (!categories || categories.length === 0) return [];
    return categories.slice(0, limit);
  }, [categories, limit]);

  // Responsive grid columns
  const getGridTemplateColumns = () => {
    if (isSmallMobile) return '1fr';
    if (isMobile) return 'repeat(2, 1fr)';
    return 'repeat(auto-fill, minmax(280px, 1fr))';
  };

  // Responsive gap
  const getGap = () => {
    if (isSmallMobile) return '10px';
    if (isMobile) return '12px';
    return '16px';
  };

  if (isLoading) {
    return (
      <div style={{
        padding: isSmallMobile ? '12px 0' : '20px 0',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: getGridTemplateColumns(),
          gap: getGap(),
        }}>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                height: isSmallMobile ? '60px' : '70px',
                borderRadius: '10px',
                background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    );
  }

  if (!displayedCategories || displayedCategories.length === 0) {
    return null;
  }

  return (
    <div style={{
      padding: isSmallMobile ? '12px 0' : '20px 0',
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: getGridTemplateColumns(),
        gap: getGap(),
      }}>
        {displayedCategories.map((categoryGroup: CategoryGroup) => {
          const categoryData = categoryGroup.category || categoryGroup;
          
          return (
            <CategoryCard
              key={categoryData.id || categoryData.slug || Math.random().toString()}
              category={categoryGroup}
              theme={theme}
              locale={locale}
            />
          );
        })}
      </div>
    </div>
  );
};

export default BrowseByCategory;