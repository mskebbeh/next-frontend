'use client';

import { Icon } from '@/components/common/Icon';
import BeautifulTabs from '@/components/details/BeautifulTabs';
import TechnicalSpecs from '@/components/details/TechnicalSpecs';
import AmenitiesList from '@/components/details/AmenitiesList';
import EventsList from '@/components/details/EventsList';
import FloorPlanGallery from '@/components/details/FloorPlanGallery';
import { getCategoryImage, formatDate } from '@/utils/helpers';
import { PostPhotos } from '@/components/details/PostPhotos';
import { PostBreadcrumb } from '@/components/details/PostBreadcrumb';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useTag } from '@/context/TagContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { hexToRgba, hasValidColor } from '@/lib/colorUtils';

interface PostContentProps {
  post: any;
  carouselItems: any[];
  galleryImages: any[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tabs: any[];
  isMobile: boolean;
  isSmallMobile: boolean;
  isDarkMode: boolean;
  borderLine: string;
  siteColor: string;
  textMain: string;
  textSub: string;
  categorySlug: string;
  handleMainImageClick: (index: number) => void;
  handleGalleryImageClick: (index: number) => void;
  handleBreadcrumbCategoryClick: () => void;
  t: (key: string) => string;
  locale: string;
  floorPlans?: any[];
  hasFloorPlans?: boolean;
  onFloorPlanLightboxOpen?: (index: number) => void;
  galleryItems?: any[];
  hasGallery?: boolean;
}

export function PostContent({
  post,
  carouselItems,
  galleryImages,
  activeTab,
  setActiveTab,
  tabs,
  isMobile,
  isSmallMobile,
  isDarkMode,
  borderLine,
  siteColor,
  textMain,
  textSub,
  categorySlug,
  handleMainImageClick,
  handleGalleryImageClick,
  handleBreadcrumbCategoryClick,
  t,
  locale,
  floorPlans = [],
  hasFloorPlans = false,
  onFloorPlanLightboxOpen,
  galleryItems = [],
  hasGallery = false,
}: PostContentProps) {
  const router = useRouter();
  const { getLocalizedHref } = useLanguage();
  const { setSelectedTag } = useTag();
  const { 
    categoryColor, 
    selectedCategory,
  } = useAppTheme();

  const hasCategorySelected = selectedCategory !== 'all' && selectedCategory !== null && selectedCategory !== undefined;
  const hasValidCategoryColor = hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;
  
  const postCategoryColor = 
    post?.category?.color || 
    post?._category?.color || 
    (post?.category?._color) ||
    null;
  
  const usePostColor = shouldUseCategoryStyling && postCategoryColor;
  const activeColor = usePostColor ? postCategoryColor : (shouldUseCategoryStyling ? categoryColor : siteColor);

  const showBreadcrumb = true;
  const showHeroImage = true;
  const showGalleryGrid = true;
  const showCategoryBadge = true;
  const showDate = false;
  const showViewCount = false;
  const showFeaturedBadge = true;
  const showImageCount = true;
  const showPostTitle = true;

  const showDescriptionTab = true;
  const showAmenitiesTab = true;
  const showSpecificationsTab = true;
  const showEventsTab = true;
  const showFloorPlanTab = true;
  const showPhotosTab = true;

  const showTabsContainer = true;
  const showTabLabels = true;
  const showTabCounts = true;
  const showTabUnderline = false;
  const showTabIcons = true;
  const enableTabAnimation = true;

  const mainImage = carouselItems.length > 0 ? carouselItems[0].src : null;
  const categoryImage = post?.category ? getCategoryImage(post.category) : null;
  const hasAmenities = post?.amenities?.length > 0;
  const hasSpecs = post?.technical_specs?.length > 0;
  const hasEvents = post?.events?.length > 0;

  const filteredTabs = tabs.filter(tab => {
    if (tab.id === 'description') return showDescriptionTab;
    if (tab.id === 'amenities') return showAmenitiesTab && hasAmenities;
    if (tab.id === 'specifications') return showSpecificationsTab && hasSpecs;
    if (tab.id === 'events') return showEventsTab && hasEvents;
    if (tab.id === 'floorplans') return showFloorPlanTab && hasFloorPlans;
    if (tab.id === 'photos') return showPhotosTab && hasGallery;
    return true;
  });

  const isActiveTabVisible = filteredTabs.some(tab => tab.id === activeTab);
  const currentActiveTab = isActiveTabVisible ? activeTab : filteredTabs[0]?.id || 'description';

  if (currentActiveTab !== activeTab) {
    setActiveTab(currentActiveTab);
  }

  const HeroImage = () => {
    if (!mainImage || !showHeroImage) return null;

    const mainImageData = carouselItems[0];
    const mainImageDescription = mainImageData?.description || post?.title || '';

    return (
      <div
        style={{
          position: 'relative',
          height: isSmallMobile ? '180px' : isMobile ? '220px' : '400px',
          cursor: 'pointer',
          overflow: 'hidden',
          backgroundColor: isDarkMode ? '#0d1117' : '#f8fafc',
          borderTop: usePostColor ? `3px solid ${activeColor}` : 'none',
        }}
        onClick={() => handleMainImageClick(0)}
      >
        <img
          src={mainImage}
          alt={mainImageDescription || post?.title || 'Post image'}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.6s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.03)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
          onError={(e) => {
            e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"%3E%3Crect width="800" height="450" fill="%23f0f0f0"/%3E%3Ctext x="400" y="225" font-family="Arial" font-size="20" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
          }}
        />
        
        {showCategoryBadge && categoryImage && (
          <div style={{
            position: 'absolute',
            bottom: isSmallMobile ? '12px' : '16px',
            left: isSmallMobile ? '12px' : '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: usePostColor 
              ? `${hexToRgba(activeColor, 0.85)}`
              : 'rgba(0,0,0,0.75)',
            padding: isSmallMobile ? '6px 12px' : '8px 16px',
            borderRadius: '24px',
            backdropFilter: 'blur(12px)',
            border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.3) : 'rgba(255,255,255,0.1)'}`,
          }}>
            <img
              src={categoryImage}
              alt={post?.category?.name || 'Category'}
              style={{
                width: isSmallMobile ? '24px' : '32px',
                height: isSmallMobile ? '24px' : '32px',
                borderRadius: '6px',
                objectFit: 'contain',
              }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            <span style={{
              color: '#fff',
              fontSize: isSmallMobile ? '0.6rem' : '0.75rem',
              fontWeight: '600',
            }}>
              {post?.category?.name || ''}
            </span>
          </div>
        )}
        
        {showImageCount && carouselItems.length > 1 && (
          <div style={{
            position: 'absolute',
            bottom: isSmallMobile ? '8px' : '12px',
            right: isSmallMobile ? '8px' : '12px',
            background: usePostColor 
              ? `${hexToRgba(activeColor, 0.85)}`
              : 'rgba(0,0,0,0.7)',
            color: '#fff',
            padding: isSmallMobile ? '2px 8px' : '4px 12px',
            borderRadius: '20px',
            fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
            fontWeight: '600',
            backdropFilter: 'blur(10px)',
            border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.3) : 'rgba(255,255,255,0.1)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Icon name="image" size={isSmallMobile ? 10 : 14} color="#fff" />
            {carouselItems.length}
          </div>
        )}

        {showFeaturedBadge && post?.is_featured && (
          <div style={{
            position: 'absolute',
            top: isSmallMobile ? '8px' : '12px',
            left: isSmallMobile ? '8px' : '12px',
            background: 'linear-gradient(135deg, #f59e0b, #f97316)',
            color: '#fff',
            padding: isSmallMobile ? '2px 10px' : '4px 12px',
            borderRadius: '20px',
            fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
            fontWeight: '700',
            boxShadow: '0 4px 16px rgba(245,158,11,0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Icon name="star" size={isSmallMobile ? 10 : 12} color="#fff" />
            {!isSmallMobile && t('listing.featured')}
          </div>
        )}

        {/* Main Hero image description 
        {mainImageDescription && (
          <div style={{
            position: 'absolute',
            bottom: isSmallMobile ? '50px' : '70px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '600px',
            textAlign: 'center',
            color: '#fff',
            fontSize: isSmallMobile ? '0.65rem' : isMobile ? '0.75rem' : '0.9rem',
            fontWeight: '500',
            textShadow: '0 2px 20px rgba(0,0,0,0.6)',
            padding: isSmallMobile ? '4px 12px' : '8px 20px',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: '12px',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.1)',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {mainImageDescription}
          </div>
        )}*/}
      </div>
    );
  };

  const GalleryGrid = () => {
    if (galleryImages.length === 0 || !showGalleryGrid) return null;

    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: isSmallMobile ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)',
        gap: isSmallMobile ? '2px' : '4px',
        padding: isSmallMobile ? '2px' : '4px',
        backgroundColor: isDarkMode ? '#0d1117' : '#f1f5f9',
      }}>
        {galleryImages.map((img, index) => {
          const maxDisplay = isSmallMobile ? 3 : 4;
          if (galleryImages.length > maxDisplay && index >= maxDisplay) return null;
          const isLastVisible = index === (maxDisplay - 1) && galleryImages.length > maxDisplay;
          const remainingCount = galleryImages.length - maxDisplay;
          
          return (
            <div
              key={index}
              style={{
                position: 'relative',
                paddingBottom: isSmallMobile ? '100%' : '75%',
                cursor: 'pointer',
                overflow: 'hidden',
                backgroundColor: '#f8fafc',
                borderRadius: isSmallMobile ? '2px' : '4px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                border: usePostColor ? `2px solid ${hexToRgba(activeColor, 0.15)}` : 'none',
              }}
              onClick={() => handleMainImageClick(index + 1)}
            >
              <img
                src={img.src}
                alt={img.description || `Gallery ${index + 1}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              {isLastVisible && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: usePostColor 
                      ? `${hexToRgba(activeColor, 0.7)}`
                      : 'rgba(0,0,0,0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: isSmallMobile ? '0.9rem' : '1.8rem',
                    fontWeight: '700',
                    backdropFilter: 'blur(4px)',
                  }}
                >
                  +{remainingCount}
                </div>
              )}
              {img.description && (
                <div style={{
                  position: 'absolute',
                  bottom: '4px',
                  left: '4px',
                  right: '4px',
                  background: 'rgba(0,0,0,0.6)',
                  color: '#fff',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: isSmallMobile ? '0.4rem' : '0.5rem',
                  textAlign: 'center',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {img.description}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const PostHeader = () => (
    <div style={{ marginBottom: '16px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: isSmallMobile ? '4px' : '8px',
        marginBottom: '6px',
        flexWrap: 'wrap',
      }}>
        {showCategoryBadge && (
          <span 
            onClick={handleBreadcrumbCategoryClick}
            style={{
              fontSize: isSmallMobile ? '0.55rem' : '0.65rem',
              padding: isSmallMobile ? '1px 8px' : '2px 12px',
              borderRadius: '16px',
              background: usePostColor ? activeColor : siteColor,
              color: '#fff',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'inline-block',
              boxShadow: usePostColor ? `0 2px 12px ${hexToRgba(activeColor, 0.3)}` : 'none',
            }}
          >
          {post?._category?.name || post?.category?.name || categorySlug.replace(/-/g, ' ')}
          </span>
        )}
        
        {showDate && (
          <span style={{
            fontSize: isSmallMobile ? '0.55rem' : '0.7rem',
            color: textSub,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Icon name="calendar" size={isSmallMobile ? 10 : 12} color={textSub} />
            {post?.created_at ? formatDate(post.created_at, locale) : ''}
          </span>
        )}
        
        {showViewCount && !isSmallMobile && (
          <span style={{
            fontSize: '0.7rem',
            color: textSub,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Icon name="eye" size={12} color={textSub} />
            {post?.view_count || 0}
          </span>
        )}
      </div>
      
      {showPostTitle && (
        <h1 style={{
          fontSize: isSmallMobile ? '1rem' : isMobile ? 'clamp(1.2rem, 4vw, 1.5rem)' : 'clamp(1.8rem, 3vw, 2.2rem)',
          fontWeight: '700',
          margin: '4px 0 2px 0',
          color: usePostColor ? activeColor : textMain,
          lineHeight: '1.3',
          transition: 'color 0.3s ease',
        }}>
          {post?.title || ''}
        </h1>
      )}
    </div>
  );

  const TabContent = () => (
    <div>
      {currentActiveTab === 'description' && showDescriptionTab && (
        <div
          style={{
            fontSize: isSmallMobile ? '0.75rem' : isMobile ? '0.85rem' : '0.95rem',
            lineHeight: isSmallMobile ? '1.6' : '1.8',
            color: textMain,
            maxWidth: '100%',
            overflowWrap: 'break-word',
            wordBreak: 'break-word',
          }}
          dangerouslySetInnerHTML={{ __html: post?.body || '' }}
        />
      )}

      {currentActiveTab === 'amenities' && showAmenitiesTab && hasAmenities && (
        <>
          <h3 style={{
            fontSize: isMobile ? '0.85rem' : '0.95rem',
            fontWeight: '600',
            color: usePostColor ? activeColor : textMain,
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Icon name="briefcase" size={isMobile ? 16 : 18} color={usePostColor ? activeColor : siteColor} />
            {t('post.amenities')}
          </h3>
          <AmenitiesList 
            amenities={post.amenities.map((a: any) => ({ name: a.name || 'Amenity' }))} 
            isMobile={isMobile} 
          />
        </>
      )}

      {currentActiveTab === 'specifications' && showSpecificationsTab && hasSpecs && (
        <TechnicalSpecs specs={post?.technical_specs || []} isMobile={isMobile} />
      )}

      {currentActiveTab === 'events' && showEventsTab && hasEvents && (
        <EventsList events={post.events} isMobile={isMobile} isDarkMode={isDarkMode} />
      )}

      {currentActiveTab === 'floorplans' && showFloorPlanTab && hasFloorPlans && floorPlans.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <FloorPlanGallery
            floorPlans={floorPlans}
            isMobile={isMobile}
            isSmallMobile={isSmallMobile}
            isDarkMode={isDarkMode}
            borderLine={borderLine}
            textMain={textMain}
            textSub={textSub}
            onImageClick={(index) => {
              if (onFloorPlanLightboxOpen) {
                onFloorPlanLightboxOpen(index);
              }
            }}
          />
        </div>
      )}

      {currentActiveTab === 'photos' && showPhotosTab && hasGallery && (
        <PostPhotos 
          galleryItems={galleryItems}
          isMobile={isMobile}
          isSmallMobile={isSmallMobile}
          textSub={textSub}
          handleImageClick={handleGalleryImageClick}
          t={t}
        />
      )}
    </div>
  );

  return (
    <>
      {showBreadcrumb && (
        <PostBreadcrumb
          categorySlug={categorySlug}
          tagSlug={post?.tags?.[0]?.slug || ''}
          postSlug={post?.slug || ''}
          post={post}
          isMobile={isMobile}
          textMain={textMain}
          textSub={textSub}
          siteColor={usePostColor ? activeColor : siteColor}
          getLocalizedHref={getLocalizedHref}
          handleBreadcrumbCategoryClick={handleBreadcrumbCategoryClick}
          setSelectedTag={setSelectedTag}
          router={router}
          t={t}
        />
      )}

      <div style={{
        background: isDarkMode ? '#161b22' : '#fff',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: usePostColor 
          ? `0 1px 20px ${hexToRgba(activeColor, 0.08)}`
          : '0 1px 3px rgba(0,0,0,0.06)',
        border: `1px solid ${usePostColor ? hexToRgba(activeColor, 0.15) : borderLine}`,
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      }}>
        <HeroImage />
        <GalleryGrid />

        <div style={{ padding: isSmallMobile ? '12px' : isMobile ? '16px' : '28px' }}>
          <PostHeader />
          
          {showTabsContainer && filteredTabs.length > 0 && (
            <BeautifulTabs
              tabs={filteredTabs}
              activeTab={currentActiveTab}
              setActiveTab={setActiveTab}
              isMobile={isMobile}
              showLabels={showTabLabels}
              showCounts={showTabCounts}
              showUnderline={showTabUnderline}
              showIcons={showTabIcons}
              enableAnimation={enableTabAnimation}
              activeColor={usePostColor ? activeColor : siteColor}
            />
          )}

          <TabContent />
        </div>
      </div>
    </>
  );
}