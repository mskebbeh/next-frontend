// components/PostPhotos.tsx
'use client';

import { Icon } from '@/components/common/Icon';

interface PostPhotosProps {
  galleryItems: any[];
  isMobile: boolean;
  isSmallMobile: boolean;
  textSub: string;
  handleImageClick: (index: number) => void;
  t: (key: string) => string;
}

export function PostPhotos({
  galleryItems,
  isMobile,
  isSmallMobile,
  textSub,
  handleImageClick,
  t,
}: PostPhotosProps) {
  if (!galleryItems || galleryItems.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: isMobile ? '30px 20px' : '40px 20px',
        color: textSub,
      }}>
        <Icon name="image" size={isMobile ? 32 : 40} color={textSub} />
        <p style={{ fontSize: isMobile ? '0.85rem' : '1rem' }}>{t('post.noPhotos')}</p>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: isSmallMobile ? '1fr 1fr' : isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
      gap: isSmallMobile ? '6px' : '10px',
    }}>
      {galleryItems.map((img, index) => (
        <div
          key={img.id || index}
          style={{
            position: 'relative',
            paddingBottom: isSmallMobile ? '100%' : '75%',
            borderRadius: '10px',
            overflow: 'hidden',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            backgroundColor: '#f8fafc',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
          onClick={() => handleImageClick(index)}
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
            onError={(e) => {
              e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"%3E%3Crect width="200" height="150" fill="%23f0f0f0"/%3E%3Ctext x="100" y="75" font-family="Arial" font-size="12" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
            }}
          />
          
          {/* Image counter badge - top right */}
          <div style={{
            position: 'absolute',
            top: '6px',
            right: '6px',
            background: 'rgba(0,0,0,0.7)',
            color: '#fff',
            padding: '2px 8px',
            borderRadius: '10px',
            fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
            fontWeight: '500',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Icon name="image" size={isSmallMobile ? 8 : 10} color="#fff" />
            #{index + 1}
          </div>

          {/* Image description - bottom */}
          {img.description && (
            <div style={{
              position: 'absolute',
              bottom: '6px',
              left: '6px',
              right: '6px',
              background: 'rgba(0,0,0,0.75)',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: '8px',
              fontSize: isSmallMobile ? '0.45rem' : '0.55rem',
              fontWeight: '500',
              backdropFilter: 'blur(4px)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textAlign: 'center',
              border: '1px solid rgba(255,255,255,0.05)',
            }}>
              {img.description}
              {img.size && (
                <span style={{
                  marginLeft: '6px',
                  opacity: 0.6,
                  fontSize: isSmallMobile ? '0.4rem' : '0.5rem',
                }}>
                  • {img.size}
                </span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}