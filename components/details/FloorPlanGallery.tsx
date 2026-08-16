// components/details/FloorPlanGallery.tsx
'use client';

import { Icon } from '@/components/common/Icon';
import { getImageUrl } from '@/utils/helpers';

interface FloorPlanGalleryProps {
  floorPlans: any[];
  isMobile?: boolean;
  isSmallMobile?: boolean;
  isDarkMode?: boolean;
  borderLine?: string;
  textMain?: string;
  textSub?: string;
  onImageClick?: (index: number) => void;
}

export default function FloorPlanGallery({
  floorPlans,
  isMobile = false,
  isSmallMobile = false,
  isDarkMode = false,
  borderLine = '#e5e7eb',
  textMain = '#1f2937',
  textSub = '#6b7280',
  onImageClick,
}: FloorPlanGalleryProps) {
  if (!floorPlans || floorPlans.length === 0) {
    return null;
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: isSmallMobile ? '1fr' : isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(250px, 1fr))',
      gap: isMobile ? '12px' : '16px',
      padding: isMobile ? '8px 0' : '16px 0',
    }}>
      {floorPlans.map((floorPlan, index) => {
        const imageUrl = getImageUrl(floorPlan.image_url, 'post/floor-plan');
        
        return (
          <div
            key={floorPlan.id || index}
            style={{
              borderRadius: '12px',
              overflow: 'hidden',
              border: `1px solid ${borderLine}`,
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#ffffff',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              position: 'relative',
            }}
            onClick={() => {
              if (onImageClick) onImageClick(index);
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.02)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{
              position: 'relative',
              width: '100%',
              paddingTop: '75%',
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : '#f9fafb',
              overflow: 'hidden',
            }}>
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={floorPlan.description || `Floor Plan ${index + 1}`}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.5s ease',
                  }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const fallback = document.createElement('div');
                      fallback.style.cssText = `
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: ${textSub};
                        font-size: 14px;
                        background: ${isDarkMode ? 'rgba(255,255,255,0.05)' : '#f3f4f6'};
                      `;
                      fallback.textContent = 'No Image';
                      parent.appendChild(fallback);
                    }
                  }}
                />
              ) : (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: textSub,
                  fontSize: '14px',
                  background: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f3f4f6',
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <Icon name="image" size={32} color={textSub} />
                    <p style={{ margin: '8px 0 0 0' }}>No Image</p>
                  </div>
                </div>
              )}
              
              <div style={{
                position: 'absolute',
                bottom: '8px',
                right: '8px',
                backgroundColor: 'rgba(0,0,0,0.7)',
                color: '#ffffff',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '500',
              }}>
                {index + 1} / {floorPlans.length}
              </div>
            </div>
            
            {floorPlan.description && (
              <div style={{
                padding: isMobile ? '8px 12px' : '12px 16px',
                borderTop: `1px solid ${borderLine}`,
              }}>
                <p style={{
                  margin: 0,
                  color: textMain,
                  fontSize: isMobile ? '0.8rem' : '0.9rem',
                  fontWeight: '500',
                  lineHeight: 1.5,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {floorPlan.description}
                </p>
                {floorPlan.size && (
                  <p style={{
                    margin: '4px 0 0 0',
                    color: textSub,
                    fontSize: '0.75rem',
                  }}>
                    Size: {floorPlan.size}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}