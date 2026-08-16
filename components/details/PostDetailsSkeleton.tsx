// components/PostDetailsSkeleton.tsx
'use client';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface PostDetailsSkeletonProps {
  isMobile?: boolean;
  isSmallMobile?: boolean;
}

export default function PostDetailsSkeleton({ 
  isMobile: propIsMobile, 
  isSmallMobile: propIsSmallMobile 
}: PostDetailsSkeletonProps) {
  const { isDarkMode, borderLine, textSub, bodyBg } = useAppTheme();
  const { isMobile: responsiveIsMobile, isSmallMobile: responsiveIsSmallMobile } = useResponsive();
  
  // Use props or fallback to responsive hook
  const isMobile = propIsMobile !== undefined ? propIsMobile : responsiveIsMobile;
  const isSmallMobile = propIsSmallMobile !== undefined ? propIsSmallMobile : responsiveIsSmallMobile;

  const Skeleton = ({ width, height, borderRadius = '8px', style = {}, delay = '0s' }: any) => (
    <div
      style={{
        width: width || '100%',
        height: height || '20px',
        borderRadius: borderRadius,
        background: isDarkMode 
          ? 'linear-gradient(90deg, #1a1a2e 25%, #2a2a3e 50%, #1a1a2e 75%)'
          : 'linear-gradient(90deg, #e8edf4 25%, #f0f3f8 50%, #e8edf4 75%)',
        backgroundSize: '200% 100%',
        animation: `skeletonLoading 1.5s ease-in-out infinite`,
        animationDelay: delay,
        opacity: 0.7,
        ...style,
      }}
    />
  );

  const skeletonStyles = `
    @keyframes skeletonLoading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `;

  // Responsive values
  const getPadding = () => {
    if (isSmallMobile) return '8px';
    if (isMobile) return '12px';
    return 'clamp(16px, 3vw, 40px)';
  };

  const getHeroHeight = () => {
    if (isSmallMobile) return '180px';
    if (isMobile) return '220px';
    return '400px';
  };

  const getGalleryColumns = () => {
    if (isSmallMobile) return 'repeat(3, 1fr)';
    return 'repeat(4, 1fr)';
  };

  const getGalleryGap = () => {
    if (isSmallMobile) return '2px';
    return '4px';
  };

  const getGalleryPadding = () => {
    if (isSmallMobile) return '2px';
    return '4px';
  };

  const getContentPadding = () => {
    if (isSmallMobile) return '12px';
    if (isMobile) return '16px';
    return '28px';
  };

  const getTitleHeight = () => {
    if (isSmallMobile) return '24px';
    if (isMobile) return '32px';
    return '40px';
  };

  const getTextHeight = () => {
    if (isSmallMobile) return '14px';
    if (isMobile) return '16px';
    return '18px';
  };

  const getTabWidth = () => {
    if (isMobile) return '60px';
    return '80px';
  };

  const getTabHeight = () => {
    if (isMobile) return '32px';
    return '40px';
  };

  const getRelatedPostsColumns = () => {
    if (isSmallMobile) return '1fr 1fr';
    if (isMobile) return '1fr 1fr';
    return 'repeat(auto-fill, minmax(180px, 1fr))';
  };

  const getRelatedPostsGap = () => {
    if (isSmallMobile) return '8px';
    return '12px';
  };

  const getRelatedPostsCount = () => {
    if (isSmallMobile) return 2;
    if (isMobile) return 2;
    return 4;
  };

  const getRelatedImageHeight = () => {
    if (isSmallMobile) return '80px';
    if (isMobile) return '100px';
    return '130px';
  };

  const getSidebarPadding = () => {
    if (isMobile) return '16px';
    return '24px';
  };

  return (
    <>
      <style>{skeletonStyles}</style>
      <div style={{
        minHeight: '100vh',
        backgroundColor: bodyBg,
        padding: getPadding(),
        transition: 'background-color 0.3s ease',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 320px',
            gap: isMobile ? '14px' : '24px',
          }}>
            {/* Main Content */}
            <div>
              <div style={{
                background: isDarkMode ? '#161b22' : '#fff',
                borderRadius: '16px',
                overflow: 'hidden',
                border: `1px solid ${borderLine}`,
              }}>
                {/* Hero Image */}
                <div style={{
                  width: '100%',
                  height: getHeroHeight(),
                  background: isDarkMode ? '#0d1117' : '#e8edf4',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  <Skeleton width="100%" height="100%" borderRadius="0" />
                </div>

                {/* Gallery Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: getGalleryColumns(),
                  gap: getGalleryGap(),
                  padding: getGalleryPadding(),
                  backgroundColor: isDarkMode ? '#0d1117' : '#f1f5f9',
                }}>
                  {[...Array(isSmallMobile ? 3 : 4)].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        position: 'relative',
                        paddingBottom: isSmallMobile ? '100%' : '75%',
                        backgroundColor: isDarkMode ? '#161b22' : '#e8edf4',
                        borderRadius: isSmallMobile ? '2px' : '4px',
                        overflow: 'hidden',
                      }}
                    >
                      <Skeleton 
                        width="100%" 
                        height="100%" 
                        borderRadius="0" 
                        delay={`${i * 0.1}s`}
                      />
                    </div>
                  ))}
                </div>

                {/* Content */}
                <div style={{ padding: getContentPadding() }}>
                  {/* Title Section */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: isSmallMobile ? '4px' : '8px',
                      marginBottom: '6px',
                      flexWrap: 'wrap',
                    }}>
                      <Skeleton 
                        width="60px" 
                        height={isSmallMobile ? '14px' : '18px'} 
                        borderRadius="16px" 
                        delay="0s"
                      />
                      <Skeleton 
                        width="100px" 
                        height={isSmallMobile ? '12px' : '16px'} 
                        borderRadius="4px" 
                        delay="0.1s"
                      />
                      {!isSmallMobile && (
                        <Skeleton 
                          width="80px" 
                          height="16px" 
                          borderRadius="4px" 
                          delay="0.2s"
                        />
                      )}
                    </div>
                    <Skeleton 
                      width="70%" 
                      height={getTitleHeight()} 
                      borderRadius="4px" 
                      delay="0.1s"
                    />
                  </div>

                  {/* Tabs */}
                  <div style={{
                    display: 'flex',
                    gap: isMobile ? '2px' : '4px',
                    padding: isMobile ? '3px' : '4px',
                    background: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                    borderRadius: '14px',
                    border: `1px solid ${borderLine}`,
                    marginBottom: isMobile ? '16px' : '24px',
                  }}>
                    {[...Array(4)].map((_, i) => (
                      <Skeleton
                        key={i}
                        width={getTabWidth()}
                        height={getTabHeight()}
                        borderRadius="10px"
                        delay={`${i * 0.1}s`}
                      />
                    ))}
                  </div>

                  {/* Description */}
                  <div>
                    <Skeleton 
                      height={getTextHeight()} 
                      borderRadius="4px" 
                      delay="0s"
                    />
                    <Skeleton 
                      height={getTextHeight()} 
                      borderRadius="4px" 
                      style={{ marginTop: '8px' }} 
                      delay="0.1s"
                    />
                    <Skeleton 
                      height={getTextHeight()} 
                      borderRadius="4px" 
                      style={{ marginTop: '8px' }} 
                      delay="0.2s"
                    />
                    <Skeleton 
                      width="80%" 
                      height={getTextHeight()} 
                      borderRadius="4px" 
                      style={{ marginTop: '8px' }} 
                      delay="0.3s"
                    />
                    <div style={{ marginTop: '20px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <Skeleton width="60px" height="24px" borderRadius="20px" delay="0.1s" />
                      <Skeleton width="70px" height="24px" borderRadius="20px" delay="0.2s" />
                      <Skeleton width="50px" height="24px" borderRadius="20px" delay="0.3s" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Related Posts */}
              <div style={{
                marginTop: '20px',
                background: isDarkMode ? '#161b22' : '#fff',
                borderRadius: '16px',
                padding: isSmallMobile ? '12px' : isMobile ? '16px' : '24px',
                border: `1px solid ${borderLine}`,
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                }}>
                  <Skeleton width="150px" height="24px" borderRadius="4px" delay="0s" />
                  <Skeleton width="40px" height="16px" borderRadius="4px" delay="0.1s" />
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: getRelatedPostsColumns(),
                  gap: getRelatedPostsGap(),
                }}>
                  {[...Array(getRelatedPostsCount())].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        background: isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        border: `1px solid ${borderLine}`,
                      }}
                    >
                      <Skeleton 
                        height={getRelatedImageHeight()} 
                        borderRadius="0" 
                        delay={`${i * 0.1}s`}
                      />
                      <div style={{ padding: isSmallMobile ? '8px 10px' : '10px 12px' }}>
                        <Skeleton 
                          height={isSmallMobile ? '14px' : '16px'} 
                          borderRadius="4px" 
                          delay={`${i * 0.1 + 0.05}s`}
                        />
                        <Skeleton 
                          width="60%" 
                          height={isSmallMobile ? '12px' : '14px'} 
                          borderRadius="4px" 
                          style={{ marginTop: '6px' }} 
                          delay={`${i * 0.1 + 0.1}s`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar - Desktop only */}
            {!isMobile && (
              <div style={{
                background: isDarkMode ? '#161b22' : '#fff',
                borderRadius: '16px',
                padding: getSidebarPadding(),
                border: `1px solid ${borderLine}`,
                position: 'sticky',
                top: '100px',
                alignSelf: 'start',
              }}>
                <Skeleton width="100px" height="20px" borderRadius="4px" delay="0s" />
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Skeleton height="40px" borderRadius="10px" delay="0.1s" />
                  <Skeleton height="40px" borderRadius="10px" delay="0.2s" />
                  <Skeleton height="40px" borderRadius="10px" delay="0.3s" />
                  <Skeleton height="40px" borderRadius="10px" delay="0.4s" />
                </div>
                <div style={{ 
                  marginTop: '16px', 
                  paddingTop: '16px', 
                  borderTop: `1px solid ${borderLine}` 
                }}>
                  <Skeleton width="80px" height="16px" borderRadius="4px" delay="0.1s" />
                  <div style={{ marginTop: '8px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    <Skeleton width="50px" height="24px" borderRadius="20px" delay="0.2s" />
                    <Skeleton width="60px" height="24px" borderRadius="20px" delay="0.3s" />
                    <Skeleton width="40px" height="24px" borderRadius="20px" delay="0.4s" />
                  </div>
                </div>
                <div style={{ 
                  marginTop: '16px', 
                  paddingTop: '16px', 
                  borderTop: `1px solid ${borderLine}` 
                }}>
                  <Skeleton width="120px" height="16px" borderRadius="4px" delay="0.2s" />
                  <div style={{ 
                    marginTop: '12px', 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(5, 1fr)', 
                    gap: '6px' 
                  }}>
                    {[...Array(5)].map((_, i) => (
                      <Skeleton 
                        key={i} 
                        height="50px" 
                        borderRadius="12px" 
                        delay={`${i * 0.1 + 0.3}s`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Sidebar */}
          {isMobile && (
            <div style={{ marginTop: '14px' }}>
              <div style={{
                background: isDarkMode ? '#161b22' : '#fff',
                borderRadius: '16px',
                padding: '16px',
                border: `1px solid ${borderLine}`,
              }}>
                <Skeleton width="100px" height="20px" borderRadius="4px" delay="0s" />
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Skeleton height="40px" borderRadius="10px" delay="0.1s" />
                  <Skeleton height="40px" borderRadius="10px" delay="0.2s" />
                  <Skeleton height="40px" borderRadius="10px" delay="0.3s" />
                  <Skeleton height="40px" borderRadius="10px" delay="0.4s" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}