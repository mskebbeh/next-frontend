// components/PostSidebar.tsx
'use client';

import { useRouter } from 'next/navigation';
import { Icon } from '@/components/common/Icon';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLanguage } from '@/context/LanguageContext';
import { useCategory } from '@/context/CategoryContext';
import { useTag } from '@/context/TagContext';
import { useResponsive } from '@/hooks/useResponsive';
import { getCategoryImage, formatDate } from '@/utils/helpers';
import { hexToRgba, hasValidColor } from '@/lib/colorUtils';
import SocialShare from './SocialShare';

interface PostSidebarProps {
  post: any;
  carouselItems: { src: string; alt?: string; isMain?: boolean }[];
  hasAmenities: boolean;
  amenities: { name: string }[];
  isMobile?: boolean;
  categorySlug: string;
  tagSlug?: string;
  onTagClick: (tagName: string) => void;
}

export default function PostSidebar({
  post,
  carouselItems,
  hasAmenities,
  amenities,
  isMobile: propIsMobile = false,
  categorySlug,
  tagSlug,
  onTagClick,
}: PostSidebarProps) {
  const router = useRouter();
  const { locale, t, getLocalizedHref } = useLanguage();
  const { setSelectedCategory } = useCategory();
  const { setSelectedTag } = useTag();
  const { 
    siteColor, 
    textMain, 
    textSub, 
    borderLine, 
    isDarkMode,
    categoryColor,
    selectedCategory,
  } = useAppTheme();
  const { isMobile: responsiveIsMobile, isSmallMobile } = useResponsive();
  
  // Use prop or fallback to responsive hook
  const isMobile = propIsMobile || responsiveIsMobile;

  // ✅ Determine if category styling should be used (same logic as header and footer)
  const hasCategorySelected = selectedCategory !== 'all' && selectedCategory !== null && selectedCategory !== undefined;
  const hasValidCategoryColor = hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;
  
  // ✅ Get the post's category color (from post data)
  const postCategoryColor = 
    post?.category?.color || 
    post?._category?.color || 
    (post?.category?._color) ||
    null;
  
  // ✅ Determine if we should use the post's specific category color
  const usePostColor = shouldUseCategoryStyling && postCategoryColor;
  
  // ✅ Active color to use (post's category color, or the global category color, or site color)
  const activeColor = usePostColor ? postCategoryColor : (shouldUseCategoryStyling ? categoryColor : siteColor);

  // Only render if post exists
  if (!post) {
    return null;
  }

  // ============================================
  // ✅ CONFIGURATION FLAGS - Control what to show
  // ============================================
  const showSidebarTitle = true;           // Set to false to hide "Information" title
  const showDateInfo = true;              // Set to false to hide date
  const showViewCountInfo = true;         // Set to false to hide view count
  const showPhotoCountInfo = true;        // Set to false to hide photo count
  const showCategorySection = true;       // Set to false to hide category section
  const showTagsSection = true;           // Set to false to hide tags section
  const showAmenitiesSection = true;      // Set to false to hide amenities section
  const showSocialShare = true;           // Set to false to hide social share

  const categoryImage = post?.category ? getCategoryImage(post.category) : null;

  const handleCategoryClick = () => {
    if (post?.category) {
      setSelectedCategory({
        id: post.category.id,
        slug: post.category.slug || categorySlug,
        name: post.category.name,
        image: post.category.image,
        color: post.category.color,
      });
    }
    const listingsPath = getLocalizedHref('/listings');
    router.push(listingsPath);
  };

  const handleTagClick = (tag: any) => {
    const tagSlug = tag.slug || tag.name.toLowerCase().replace(/\s+/g, '-');
    setSelectedTag({
      id: tag.id,
      slug: tagSlug,
      name: tag.name,
    });
    const listingsPath = getLocalizedHref('/listings');
    router.push(listingsPath);
  };

  // Responsive helpers
  const getPadding = () => {
    if (isSmallMobile) return '12px';
    if (isMobile) return '16px';
    return '24px';
  };

  const getItemPadding = () => {
    if (isSmallMobile) return '4px 8px';
    if (isMobile) return '6px 10px';
    return '8px 12px';
  };

  const getItemGap = () => {
    if (isSmallMobile) return '8px';
    if (isMobile) return '10px';
    return '12px';
  };

  const getFontSize = () => {
    if (isSmallMobile) return '0.65rem';
    if (isMobile) return '0.75rem';
    return '0.85rem';
  };

  const getTitleFontSize = () => {
    if (isSmallMobile) return '0.6rem';
    if (isMobile) return '0.7rem';
    return '0.8rem';
  };

  const getTagFontSize = () => {
    if (isSmallMobile) return '0.5rem';
    if (isMobile) return '0.6rem';
    return '0.7rem';
  };

  const getAmenityFontSize = () => {
    if (isSmallMobile) return '0.5rem';
    if (isMobile) return '0.6rem';
    return '0.7rem';
  };

  const getIconSize = (defaultSize: number) => {
    if (isSmallMobile) return defaultSize - 4;
    if (isMobile) return defaultSize - 2;
    return defaultSize;
  };

  const getCategoryImageSize = () => {
    if (isSmallMobile) return '36px';
    if (isMobile) return '40px';
    return '44px';
  };

  const getMaxAmenitiesDisplay = () => {
    if (isSmallMobile) return 2;
    if (isMobile) return 3;
    return 5;
  };

  const maxAmenitiesDisplay = getMaxAmenitiesDisplay();

  // ✅ Mobile: Only show SocialShare
  if (isMobile) {
    return showSocialShare ? <SocialShare post={post} isMobile={isMobile} /> : null;
  }

  // ✅ Desktop: Show full sidebar with ALL information including SocialShare
  return (
    <div style={{
      position: 'sticky',
      top: '100px',
      alignSelf: 'start',
    }}>
      <div style={{
        background: isDarkMode ? '#161b22' : '#fff',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: usePostColor 
          ? `0 1px 20px ${hexToRgba(activeColor, 0.08)}`
          : '0 1px 3px rgba(0,0,0,0.06)',
        border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.15) : borderLine}`,
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      }}>
        {/* Sidebar Title */}
        {showSidebarTitle && (
          <h4 style={{
            fontSize: '0.8rem',
            fontWeight: '700',
            marginBottom: '16px',
            color: usePostColor ? activeColor : textSub,
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Icon name="list" size={18} color={usePostColor ? activeColor : textSub} />
            {t('post.information')}
          </h4>
        )}
        
        {/* Info Items */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}>
          {showDateInfo && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 12px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              color: textMain,
              background: usePostColor 
                ? hexToRgba(activeColor, 0.06)
                : (isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc'),
              border: usePostColor ? `1px solid ${hexToRgba(activeColor, 0.08)}` : 'none',
              transition: 'all 0.3s ease',
            }}>
              <Icon name="calendar" size={16} color={usePostColor ? activeColor : textSub} />
              <span>{post.created_at ? formatDate(post.created_at, locale) : t('post.dateUnknown')}</span>
            </div>
          )}

          {showViewCountInfo && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 12px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              color: textMain,
              background: usePostColor 
                ? hexToRgba(activeColor, 0.06)
                : (isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc'),
              border: usePostColor ? `1px solid ${hexToRgba(activeColor, 0.08)}` : 'none',
              transition: 'all 0.3s ease',
            }}>
              <Icon name="eye" size={16} color={usePostColor ? activeColor : textSub} />
              <span>{post.view_count || 0} {t('post.views')}</span>
            </div>
          )}

          {showPhotoCountInfo && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 12px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              color: textMain,
              background: usePostColor 
                ? hexToRgba(activeColor, 0.06)
                : (isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc'),
              border: usePostColor ? `1px solid ${hexToRgba(activeColor, 0.08)}` : 'none',
              transition: 'all 0.3s ease',
            }}>
              <Icon name="image" size={16} color={usePostColor ? activeColor : textSub} />
              <span>{carouselItems.length} {t('post.photos')}</span>
            </div>
          )}
        </div>

        {/* Category Section */}
        {showCategorySection && post.category && (
          <div
            onClick={handleCategoryClick}
            style={{
              marginTop: '16px',
              padding: '14px',
              borderRadius: '12px',
              background: usePostColor 
                ? hexToRgba(activeColor, 0.10)
                : (isDarkMode ? `${siteColor}25` : `${siteColor}10`),
              border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.20) : (isDarkMode ? `${siteColor}40` : `${siteColor}20`)}`,
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = `0 4px 20px ${hexToRgba(activeColor, 0.15)}`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {/* ✅ Category color accent bar */}
            {usePostColor && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: `linear-gradient(90deg, ${activeColor}, ${activeColor}dd)`,
                }}
              />
            )}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}>
              {categoryImage ? (
                <img
                  src={categoryImage}
                  alt={post.category.name}
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    objectFit: 'contain',
                    border: usePostColor ? `2px solid ${hexToRgba(activeColor, 0.15)}` : 'none',
                  }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: usePostColor 
                    ? hexToRgba(activeColor, 0.15)
                    : (isDarkMode ? `${siteColor}40` : `${siteColor}20`),
                  fontSize: '1.2rem',
                  border: usePostColor ? `1px solid ${hexToRgba(activeColor, 0.15)}` : 'none',
                }}>
                  📁
                </div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '0.6rem',
                  color: isDarkMode ? 'rgba(255,255,255,0.7)' : textSub,
                  textTransform: 'uppercase',
                  fontWeight: '600',
                  letterSpacing: '0.5px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flexWrap: 'wrap',
                }}>
                  {t('post.category')}
                  <span style={{
                    fontSize: '0.55rem',
                    color: usePostColor ? activeColor : (isDarkMode ? '#ffffff' : siteColor),
                    fontWeight: '700',
                    background: usePostColor 
                      ? hexToRgba(activeColor, 0.15)
                      : (isDarkMode ? `${siteColor}40` : `${siteColor}10`),
                    padding: '2px 10px',
                    borderRadius: '12px',
                    border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.20) : (isDarkMode ? `${siteColor}50` : `${siteColor}20`)}`,
                  }}>
                    {t('post.clickToBrowse')}
                  </span>
                </div>
                <div style={{
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  color: usePostColor ? activeColor : (isDarkMode ? '#ffffff' : siteColor),
                }}>
                  {post.category.name}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tags Section */}
        {showTagsSection && post.tags && post.tags.length > 0 && (
          <div style={{
            marginTop: '14px',
            paddingTop: '14px',
            borderTop: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.1) : borderLine}`,
          }}>
            <div style={{ 
              fontSize: '0.7rem',
              color: textSub, 
              textTransform: 'uppercase', 
              fontWeight: '600', 
              letterSpacing: '0.5px',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <Icon name="tag" size={14} color={usePostColor ? activeColor : textSub} />
              {t('post.tags')}
            </div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px',
            }}>
              {post.tags.map((tag: any, index: number) => (
                <span
                  key={index}
                  onClick={() => handleTagClick(tag)}
                  style={{
                    padding: '2px 10px',
                    background: usePostColor 
                      ? hexToRgba(activeColor, 0.08)
                      : (isDarkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
                    borderRadius: '20px',
                    fontSize: '0.7rem',
                    color: usePostColor ? activeColor : textSub,
                    border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.15) : (isDarkMode ? 'rgba(255,255,255,0.04)' : '#e8edf4')}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'inline-block',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = usePostColor 
                      ? hexToRgba(activeColor, 0.15)
                      : (isDarkMode ? 'rgba(255,255,255,0.10)' : '#e8edf4');
                    e.currentTarget.style.transform = 'scale(1.02)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = usePostColor 
                      ? hexToRgba(activeColor, 0.08)
                      : (isDarkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9');
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Amenities Section */}
        {showAmenitiesSection && hasAmenities && amenities.length > 0 && (
          <div style={{
            marginTop: '14px',
            paddingTop: '14px',
            borderTop: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.1) : borderLine}`,
          }}>
            <div style={{ 
              fontSize: '0.7rem',
              color: textSub, 
              textTransform: 'uppercase', 
              fontWeight: '600', 
              letterSpacing: '0.5px',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <Icon name="briefcase" size={14} color={usePostColor ? activeColor : textSub} />
              {t('post.amenities')} ({amenities.length})
            </div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px',
            }}>
              {amenities.slice(0, 5).map((amenity, index) => (
                <span
                  key={index}
                  style={{
                    padding: '2px 10px',
                    background: usePostColor 
                      ? hexToRgba(activeColor, 0.06)
                      : (isDarkMode ? 'rgba(255,255,255,0.04)' : '#f1f5f9'),
                    borderRadius: '6px',
                    fontSize: '0.7rem',
                    color: usePostColor ? activeColor : textSub,
                    border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.10) : (isDarkMode ? 'rgba(255,255,255,0.04)' : '#e8edf4')}`,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {amenity.name}
                </span>
              ))}
              {amenities.length > 5 && (
                <span style={{
                  padding: '2px 10px',
                  fontSize: '0.7rem',
                  color: usePostColor ? activeColor : textSub,
                  fontWeight: '600',
                  background: usePostColor ? hexToRgba(activeColor, 0.06) : 'transparent',
                  borderRadius: '6px',
                }}>
                  +{amenities.length - 5} {t('post.more')}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Social Share */}
        {showSocialShare && <SocialShare post={post} isMobile={isMobile} />}
      </div>
    </div>
  );
}