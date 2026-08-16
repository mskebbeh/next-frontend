// components/LightboxGallery.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Icon } from '@/components/common/Icon';
import { useResponsive } from '@/hooks/useResponsive';
import { useAppTheme } from '@/hooks/useAppTheme';

interface LightboxGalleryProps {
  images: { src: string; alt?: string; isMain?: boolean; description?: string; size?: string; id?: number | string }[];
  isOpen: boolean;
  onClose: () => void;
  initialIndex?: number;
}
export default function LightboxGallery({ 
  images, 
  isOpen, 
  onClose, 
  initialIndex = 0 
}: LightboxGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const imageRef = useRef<HTMLImageElement>(null);
  const { isMobile, isSmallMobile } = useResponsive();
  const { isDarkMode } = useAppTheme();

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsZoomed(false);
  }, [initialIndex, isOpen]);

  const goToPrevious = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setIsZoomed(false);
  };

  const goToNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setIsZoomed(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleKeyDown]);

  // Handle wheel scroll for navigation
  const handleWheel = useCallback((e: WheelEvent) => {
    if (isOpen && images.length > 1) {
      if (e.deltaY > 0) {
        goToNext();
      } else if (e.deltaY < 0) {
        goToPrevious();
      }
    }
  }, [isOpen, images.length]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('wheel', handleWheel, { passive: true });
    }
    return () => {
      document.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen, handleWheel]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const deltaX = e.touches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 20) {
      setDragOffset(deltaX);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (Math.abs(dragOffset) > 50) {
      if (dragOffset > 0) goToPrevious();
      else goToNext();
    }
    setDragOffset(0);
  };

  // Responsive sizes
  const getPadding = () => {
    if (isSmallMobile) return '8px';
    if (isMobile) return '16px';
    return '20px';
  };

  const getButtonSize = () => {
    if (isSmallMobile) return '36px';
    if (isMobile) return '40px';
    return '48px';
  };

  const getIconSize = () => {
    if (isSmallMobile) return 16;
    if (isMobile) return 18;
    return 24;
  };

  const getThumbSize = () => {
    if (isSmallMobile) return { width: '32px', height: '26px' };
    if (isMobile) return { width: '48px', height: '36px' };
    return { width: '64px', height: '48px' };
  };

  const getThumbGap = () => {
    if (isSmallMobile) return '4px';
    if (isMobile) return '6px';
    return '8px';
  };

  const getThumbPadding = () => {
    if (isSmallMobile) return '4px 8px';
    if (isMobile) return '6px 12px';
    return '10px 16px';
  };

  const getMaxHeight = () => {
    if (isSmallMobile) return '55vh';
    if (isMobile) return '60vh';
    return '75vh';
  };

  if (!isOpen || !images || images.length === 0) return null;

  const currentImage = images[currentIndex];
  const thumbSize = getThumbSize();
  const iconSize = getIconSize();
  const buttonSize = getButtonSize();

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: isDarkMode ? 'rgba(0,0,0,0.95)' : 'rgba(0,0,0,0.92)',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: getPadding(),
        animation: 'fadeIn 0.3s ease',
        backdropFilter: 'blur(8px)',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: scale(0.95) translateY(20px); opacity: 0; }
          to { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes zoomIn {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        
        .lightbox-thumb {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          border-radius: 6px;
          overflow: hidden;
          cursor: pointer;
          flex-shrink: 0;
          border: 2px solid transparent;
        }
        
        .lightbox-thumb:hover {
          transform: scale(1.05);
          opacity: 0.8;
        }
        
        .lightbox-thumb.active {
          border-color: #ffffff;
          opacity: 1;
          transform: scale(1.05);
          box-shadow: 0 0 20px rgba(255,255,255,0.15);
        }
        
        .lightbox-btn {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.15);
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          backdropFilter: 'blur(10px)';
          z-index: 10;
        }
        
        .lightbox-btn:hover {
          background: rgba(255,255,255,0.2);
          transform: scale(1.05);
          border-color: rgba(255,255,255,0.3);
        }
        
        .lightbox-btn:active {
          transform: scale(0.95);
        }
      `}</style>

      {/* Close Button */}
      <button
        onClick={onClose}
        className="lightbox-btn"
        style={{
          position: 'absolute',
          top: isSmallMobile ? '12px' : '24px',
          right: isSmallMobile ? '12px' : '24px',
          width: buttonSize,
          height: buttonSize,
          borderRadius: '50%',
        }}
        aria-label="Close lightbox"
      >
        <Icon name="x" size={iconSize} color="#fff" />
      </button>

      {/* Counter */}
      <div
        style={{
          position: 'absolute',
          top: isSmallMobile ? '12px' : '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'rgba(255,255,255,0.7)',
          fontSize: isSmallMobile ? '0.65rem' : '0.85rem',
          background: 'rgba(0,0,0,0.4)',
          padding: isSmallMobile ? '3px 10px' : '6px 18px',
          borderRadius: '20px',
          fontWeight: '500',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.05)',
          userSelect: 'none',
        }}
      >
        {currentIndex + 1} / {images.length}
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="lightbox-btn"
            style={{
              position: 'absolute',
              left: isSmallMobile ? '6px' : '20px',
              width: isSmallMobile ? '36px' : '48px',
              height: isSmallMobile ? '36px' : '48px',
              borderRadius: '50%',
            }}
            aria-label="Previous image"
          >
            <Icon name="chevronLeft" size={iconSize} color="#fff" />
          </button>
          <button
            onClick={goToNext}
            className="lightbox-btn"
            style={{
              position: 'absolute',
              right: isSmallMobile ? '6px' : '20px',
              width: isSmallMobile ? '36px' : '48px',
              height: isSmallMobile ? '36px' : '48px',
              borderRadius: '50%',
            }}
            aria-label="Next image"
          >
            <Icon name="chevronRight" size={iconSize} color="#fff" />
          </button>
        </>
      )}

      {/* Main Image */}
      <div
        style={{
          position: 'relative',
          maxWidth: '92vw',
          maxHeight: getMaxHeight(),
          animation: 'slideIn 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: isZoomed ? 'zoom-out' : 'zoom-in',
          transition: 'transform 0.3s ease',
          transform: isZoomed ? (isSmallMobile ? 'scale(1.1)' : 'scale(1.3)') : 'scale(1)',
          zIndex: 5,
        }}
        onClick={() => setIsZoomed(!isZoomed)}
      >
        <img
          ref={imageRef}
          src={currentImage.src}
          alt={currentImage.alt || `Image ${currentIndex + 1}`}
          style={{
            maxWidth: '92vw',
            maxHeight: getMaxHeight(),
            objectFit: 'contain',
            borderRadius: '12px',
            boxShadow: '0 8px 80px rgba(0,0,0,0.6)',
            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
          onError={(e) => {
            e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23222"/%3E%3Ctext x="200" y="150" font-family="Arial" font-size="16" fill="%23666" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
          }}
        />
        
        {/* Zoom indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            right: '16px',
            background: 'rgba(0,0,0,0.5)',
            color: 'rgba(255,255,255,0.7)',
            padding: isSmallMobile ? '2px 8px' : '4px 12px',
            borderRadius: '12px',
            fontSize: isSmallMobile ? '0.55rem' : '0.7rem',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            userSelect: 'none',
          }}
        >
          <Icon name={isZoomed ? "zoomOut" : "zoomIn"} size={isSmallMobile ? 10 : 14} color="rgba(255,255,255,0.7)" />
          {isZoomed ? 'Zoom Out' : 'Zoom In'}
        </div>

        {/* Image Description - Bottom Left */}
        {currentImage.description && (
          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              background: 'rgba(0,0,0,0.6)',
              color: '#ffffff',
              padding: isSmallMobile ? '6px 12px' : '8px 16px',
              borderRadius: '12px',
              fontSize: isSmallMobile ? '0.7rem' : '0.85rem',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.05)',
              maxWidth: '70%',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              userSelect: 'none',
            }}
          >
            <span style={{ fontWeight: '500' }}>
              {currentImage.description}
            </span>
            {currentImage.size && (
              <span style={{
                fontSize: isSmallMobile ? '0.55rem' : '0.7rem',
                opacity: 0.7,
              }}>
                Size: {currentImage.size}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div
          style={{
            position: 'absolute',
            bottom: isSmallMobile ? '10px' : '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: getThumbGap(),
            padding: getThumbPadding(),
            background: 'rgba(0,0,0,0.5)',
            borderRadius: '16px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.05)',
            maxWidth: '90%',
            overflowX: 'auto',
            zIndex: 10,
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(255,255,255,0.2) transparent',
          }}
        >
          {images.map((img, index) => {
            const isActive = index === currentIndex;
            return (
              <div
                key={index}
                className={`lightbox-thumb ${isActive ? 'active' : ''}`}
                style={{
                  width: thumbSize.width,
                  height: thumbSize.height,
                }}
                onClick={() => {
                  setCurrentIndex(index);
                  setIsZoomed(false);
                }}
              >
                <img
                  src={img.src}
                  alt={`Thumb ${index + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}