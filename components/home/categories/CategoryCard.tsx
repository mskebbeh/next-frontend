// components/CategoryCard.tsx
'use client';

import React, { useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useCategory } from '@/context/CategoryContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { getCategoryImage } from '@/utils/helpers';
import { Locale } from '@/context/LanguageContext';

interface CategoryCardProps {
  category: any;
  theme?: any;
  locale?: Locale;
}

const CategoryCard = ({ category, theme: propTheme, locale: propLocale }: CategoryCardProps) => {
  const params = useParams();
  const { locale: contextLocale, getLocalizedHref, t } = useLanguage();
  const { currentSite, getSiteSlug } = useWebsite();
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const locale = propLocale || contextLocale;
  const { setSelectedCategory } = useCategory();
  const router = useRouter();

  // 🔥 Get site slug dynamically
  const siteSlug = useMemo(() => {
    if (!currentSite) return 'default';
    return getSiteSlug(currentSite);
  }, [currentSite, getSiteSlug]);

  // Use theme from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const textMainFinal = theme.textMain || textMain;
  const textSubFinal = theme.textSub || textSub;
  const borderLineFinal = theme.borderLine || borderLine;

  // Handle both formats: direct category or category with nested data
  const catData = category.category || category;
  const imageUrl = getCategoryImage(catData);
  
  // Get posts from either format
  const posts = category.posts || catData.posts || [];
  const postCount = posts.length || 0;
  
  const tags = useMemo(() => {
    if (!posts.length) return [];
    const tagSet = new Set<string>();
    posts.forEach((post: any) => {
      if (post.tags && Array.isArray(post.tags)) {
        post.tags.forEach((tag: { name: string }) => {
          if (tag.name) tagSet.add(tag.name);
        });
      }
    });
    return Array.from(tagSet).slice(0, isSmallMobile ? 2 : 4);
  }, [posts, isSmallMobile]);

  const handleClick = () => {
    setSelectedCategory({
      id: catData.id,
      slug: catData.slug,
      name: catData.name,
      image: catData.image,
      color: catData.color,
    });
    
    // ✅ getLocalizedHref already includes site slug from LanguageContext
    const listingsPath = getLocalizedHref('/listings');
    router.push(listingsPath);
  };

  // Responsive sizes
  const getIconSize = () => {
    if (isSmallMobile) return '32px';
    if (isMobile) return '36px';
    return '40px';
  };

  const getFontSize = () => {
    if (isSmallMobile) return 'clamp(0.75rem, 1.5vw, 0.85rem)';
    if (isMobile) return 'clamp(0.8rem, 1.8vw, 0.9rem)';
    return 'clamp(0.85rem, 2vw, 0.95rem)';
  };

  const getTagFontSize = () => {
    if (isSmallMobile) return 'clamp(0.4rem, 1vw, 0.5rem)';
    if (isMobile) return 'clamp(0.45rem, 1.2vw, 0.55rem)';
    return 'clamp(0.5rem, 1.3vw, 0.6rem)';
  };

  const getCountFontSize = () => {
    if (isSmallMobile) return 'clamp(0.5rem, 1.2vw, 0.55rem)';
    if (isMobile) return 'clamp(0.55rem, 1.4vw, 0.6rem)';
    return 'clamp(0.6rem, 1.5vw, 0.65rem)';
  };

  const getPadding = () => {
    if (isSmallMobile) return '8px 10px';
    if (isMobile) return '8px 12px';
    return '10px 14px';
  };

  const getGap = () => {
    if (isSmallMobile) return '8px';
    if (isMobile) return '10px';
    return '12px';
  };

  const iconSize = getIconSize();
  const fontSize = getFontSize();
  const tagFontSize = getTagFontSize();
  const countFontSize = getCountFontSize();
  const padding = getPadding();
  const gap = getGap();

  return (
    <div
      style={{
        borderRadius: '10px',
        border: '1px solid',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        textDecoration: 'none',
        padding: padding,
        backgroundColor: isDark ? '#161b22' : '#ffffff',
        borderColor: borderLineFinal,
      }}
      className="category-card"
      onClick={handleClick}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: gap
      }}>
        <div style={{
          flexShrink: 0,
          width: iconSize,
          height: iconSize,
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'
        }}>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={catData.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain' as React.CSSProperties['objectFit']
              }}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.parentElement?.querySelector('.category-icon-fallback');
                if (fallback) (fallback as HTMLElement).style.display = 'flex';
              }}
            />
          ) : (
            <div className="category-icon-fallback" style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'
            }}>
              <span style={{ fontSize: isSmallMobile ? '1.2rem' : '1.5rem' }}>➝</span>
            </div>
          )}
        </div>
        
        <div style={{
          flex: 1,
          minWidth: 0
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px'
          }}>
            <h3 style={{ 
              fontSize: fontSize,
              fontWeight: '600',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: textMainFinal
            }}>
              {catData.name}
            </h3>
            <span style={{
              fontSize: countFontSize,
              fontWeight: '600',
              padding: isSmallMobile ? '1px 6px' : '2px 10px',
              borderRadius: '30px',
              flexShrink: 0,
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0',
              color: textSubFinal
            }}>
              {postCount}
            </span>
          </div>
          
          {tags.length > 0 && (
            <div style={{
              display: 'flex',
              gap: isSmallMobile ? '4px' : '6px',
              marginTop: isSmallMobile ? '2px' : '4px',
              flexWrap: 'wrap' as React.CSSProperties['flexWrap']
            }}>
              {tags.map((tag, index) => (
                <span 
                  key={index}
                  style={{
                    padding: isSmallMobile ? '1px 6px' : '1px 8px',
                    borderRadius: '4px',
                    fontSize: tagFontSize,
                    fontWeight: '500',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                    color: textSubFinal
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;