// app/components/TabGroup.tsx
'use client';

import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { hexToRgba, lightenColor, darkenColor } from '@/lib/colorUtils';

interface TabGroupProps {
  tabs: { id: string; label: string; icon: string; count: number }[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  theme?: any;
  locale?: string;
}

const TabGroup = ({ 
  tabs, 
  activeTab, 
  onTabChange, 
  theme: propTheme, 
  locale = 'en' 
}: TabGroupProps) => {
  const { t } = useLanguage();
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [isReady, setIsReady] = useState(false);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const containerRef = useRef<HTMLDivElement>(null);

  // Use theme from props or app theme
  const theme = propTheme || { isDarkMode, siteColor, textMain, textSub, borderLine };
  const isDark = theme.isDarkMode ?? isDarkMode;
  const siteColorFinal = theme.siteColor || siteColor;
  
  // Helper to lighten/darken colors
  const adjustColor = useCallback((color: string, amount: number): string => {
    if (!color || !color.startsWith('#')) return color;
    
    let r = parseInt(color.slice(1, 3), 16);
    let g = parseInt(color.slice(3, 5), 16);
    let b = parseInt(color.slice(5, 7), 16);
    
    r = Math.min(255, Math.max(0, r + amount));
    g = Math.min(255, Math.max(0, g + amount));
    b = Math.min(255, Math.max(0, b + amount));
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }, []);

  // Get tab colors based on type with dynamic site color for recent
  const getTabColors = useMemo(() => {
    const recentColor = siteColorFinal;
    const recentColorLight = adjustColor(siteColorFinal, 40);
    
    const colors: Record<string, { 
      gradient: string; 
      active: string; 
      glow: string;
      light: string;
      dark: string;
    }> = {
      recent: {
        gradient: `linear-gradient(135deg, ${recentColor}, ${recentColorLight})`,
        active: recentColor,
        glow: hexToRgba(siteColorFinal, 0.3),
        light: hexToRgba(siteColorFinal, 0.1),
        dark: hexToRgba(siteColorFinal, 0.2)
      },
      popular: {
        gradient: 'linear-gradient(135deg, #ef4444, #f87171)',
        active: '#ef4444',
        glow: 'rgba(239, 68, 68, 0.3)',
        light: 'rgba(239, 68, 68, 0.1)',
        dark: 'rgba(239, 68, 68, 0.2)'
      },
      featured: {
        gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
        active: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.3)',
        light: 'rgba(245, 158, 11, 0.1)',
        dark: 'rgba(245, 158, 11, 0.2)'
      }
    };
    return colors;
  }, [siteColorFinal, adjustColor]);

  // Locale-aware tab labels
  const localizedTabs = useMemo(() => {
    const tabTranslationMap: Record<string, string> = {
      recent: 'tabs.recent',
      popular: 'tabs.popular',
      featured: 'tabs.featured'
    };

    return tabs.map(tab => {
      const translationKey = tabTranslationMap[tab.id];
      const localizedLabel = translationKey ? t(translationKey) : null;
      
      return {
        ...tab,
        label: localizedLabel || tab.label
      };
    });
  }, [tabs, t]);

  // Update indicator position with better timing
  const updateIndicator = useCallback(() => {
    const activeElement = tabRefs.current[activeTab];
    if (activeElement && containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const elementRect = activeElement.getBoundingClientRect();
      
      setIndicatorStyle({
        left: elementRect.left - containerRect.left,
        width: elementRect.width
      });
      setIsReady(true);
    }
  }, [activeTab]);

  // Initial indicator setup with RAF for better timing
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setTimeout(updateIndicator, 50);
    });

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [updateIndicator]);

  // Update indicator when active tab or tabs change
  useEffect(() => {
    const timeoutId = setTimeout(updateIndicator, 0);
    return () => clearTimeout(timeoutId);
  }, [activeTab, localizedTabs, updateIndicator]);

  // Handle resize with debounce
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateIndicator, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [updateIndicator]);

  // Update indicator when site color changes (theme updates)
  useEffect(() => {
    const timeoutId = setTimeout(updateIndicator, 100);
    return () => clearTimeout(timeoutId);
  }, [siteColorFinal, updateIndicator]);

  // Responsive sizing
  const getPadding = () => {
    if (isSmallMobile) return '0 4px';
    if (isMobile) return '0 8px';
    return '0 20px';
  };

  const getMarginBottom = () => {
    if (isSmallMobile) return '12px';
    if (isMobile) return '16px';
    return '40px';
  };

  const getContainerPadding = () => {
    if (isSmallMobile) return '3px';
    if (isMobile) return '4px';
    return '6px';
  };

  const getBorderRadius = () => {
    if (isSmallMobile) return '10px';
    if (isMobile) return '12px';
    return '18px';
  };

  const getTabPadding = () => {
    if (isSmallMobile) return '6px 4px';
    if (isMobile) return '8px 6px';
    return '14px 28px';
  };

  const getTabBorderRadius = () => {
    if (isSmallMobile) return '6px';
    if (isMobile) return '8px';
    return '12px';
  };

  const getTabFontSize = () => {
    if (isSmallMobile) return '0.6rem';
    if (isMobile) return '0.7rem';
    return '0.85rem';
  };

  const getMinHeight = () => {
    if (isSmallMobile) return '36px';
    if (isMobile) return '44px';
    return '60px';
  };

  const getIconSize = () => {
    if (isSmallMobile) return '0.8rem';
    if (isMobile) return '0.9rem';
    return '1.2rem';
  };

  const getIndicatorTop = () => {
    if (isSmallMobile) return '3px';
    if (isMobile) return '4px';
    return '6px';
  };

  const getIndicatorHeight = () => {
    if (isSmallMobile) return 'calc(100% - 6px)';
    if (isMobile) return 'calc(100% - 8px)';
    return 'calc(100% - 12px)';
  };

  const getIndicatorBorderRadius = () => {
    if (isSmallMobile) return '6px';
    if (isMobile) return '8px';
    return '12px';
  };

  const getGap = () => {
    if (isSmallMobile) return '2px';
    if (isMobile) return '4px';
    return '10px';
  };

  const getMinWidth = () => {
    if (isSmallMobile) return '0';
    if (isMobile) return '0';
    return '120px';
  };

  const getTabLabelDisplay = () => {
    if (isSmallMobile || (isMobile && window.innerWidth < 380)) return 'none';
    return 'inline';
  };

  const getTabLabelMaxWidth = () => {
    if (isSmallMobile) return '40px';
    if (isMobile) return '60px';
    return 'none';
  };

  return (
    <div style={{
      width: '100%',
      padding: getPadding(),
      marginBottom: getMarginBottom(),
      maxWidth: '100%',
      overflow: 'hidden',
    }}>
      {/* Tab Container */}
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
          borderRadius: getBorderRadius(),
          padding: getContainerPadding(),
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'}`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: isDark 
            ? '0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)'
            : '0 4px 24px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
          maxWidth: '100%',
          overflow: 'hidden',
          minHeight: getMinHeight(),
        }}
      >
        {/* Sliding Indicator - Only show when ready */}
        {isReady && (
          <div
            style={{
              position: 'absolute',
              top: getIndicatorTop(),
              left: indicatorStyle.left,
              width: indicatorStyle.width,
              height: getIndicatorHeight(),
              borderRadius: getIndicatorBorderRadius(),
              background: getTabColors[activeTab as keyof typeof getTabColors]?.gradient || getTabColors.recent.gradient,
              transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
              boxShadow: `0 4px 16px ${getTabColors[activeTab as keyof typeof getTabColors]?.glow || 'rgba(59, 130, 246, 0.2)'}`,
              zIndex: 0,
              willChange: 'transform, width, left',
            }}
          />
        )}

        {/* Tabs */}
        {localizedTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const tabColor = getTabColors[tab.id as keyof typeof getTabColors] || getTabColors.recent;
          const hasCount = tab.count !== undefined && tab.count > 0;

          return (
            <button
              key={tab.id}
              ref={(el) => { 
                tabRefs.current[tab.id] = el; 
              }}
              onClick={() => onTabChange(tab.id)}
              style={{
                position: 'relative',
                zIndex: 1,
                // FIXED: Use flex shorthand or separate properties consistently
                flex: isMobile ? '1 1 0%' : '1 0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: getGap(),
                padding: getTabPadding(),
                borderRadius: getTabBorderRadius(),
                fontSize: getTabFontSize(),
                fontWeight: isActive ? '700' : '500',
                cursor: 'pointer',
                border: 'none',
                background: 'transparent',
                color: isActive ? '#ffffff' : (isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)'),
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                minHeight: isMobile ? '36px' : '48px',
                minWidth: getMinWidth(),
                letterSpacing: isActive ? '0.3px' : '0px',
                textTransform: 'uppercase',
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
                outline: 'none',
                userSelect: 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: isMobile ? '100%' : 'none',
              }}
              onTouchStart={(e) => {
                if (!isActive) {
                  e.currentTarget.style.transform = 'scale(0.95)';
                }
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)';
                }
              }}
              aria-selected={isActive}
              role="tab"
            >
              {/* Icon */}
              <span style={{
                fontSize: getIconSize(),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                transform: isActive ? 'scale(1.1)' : 'scale(1)',
                flexShrink: 0,
              }}>
                {tab.icon}
              </span>
              
              {/* Label - Hide on very small screens */}
              <span style={{
                display: getTabLabelDisplay(),
                fontWeight: isActive ? '700' : '500',
                fontSize: isMobile ? '0.65rem' : '0.85rem',
                letterSpacing: '0.3px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: getTabLabelMaxWidth(),
                flexShrink: 1,
              }}>
                {tab.label}
              </span>

              {/* Count Badge */}
              {hasCount && (
                <span style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isSmallMobile ? '0.4rem' : isMobile ? '0.5rem' : '0.65rem',
                  padding: isSmallMobile ? '1px 3px' : isMobile ? '1px 4px' : '2px 10px',
                  borderRadius: '20px',
                  fontWeight: '700',
                  minWidth: isSmallMobile ? '10px' : isMobile ? '14px' : '20px',
                  height: isSmallMobile ? '10px' : isMobile ? '14px' : '20px',
                  backgroundColor: isActive 
                    ? 'rgba(255,255,255,0.25)' 
                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                  color: isActive 
                    ? '#ffffff' 
                    : (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'),
                  border: isActive ? '1px solid rgba(255,255,255,0.2)' : 'none',
                  transition: 'all 0.3s ease',
                  flexShrink: 0,
                  lineHeight: 1,
                }}>
                  {tab.count > 99 ? '99+' : tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Animation styles */}
      <style>{`
        @keyframes tabSlideIn {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes countPulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.2);
          }
        }

        .tab-container {
          animation: tabSlideIn 0.4s ease-out;
        }

        /* Responsive breakpoints */
        @media (max-width: 640px) {
          .tab-button {
            min-height: 36px !important;
            padding: 6px 8px !important;
            gap: 4px !important;
          }
        }

        @media (max-width: 480px) {
          .tab-button {
            min-height: 32px !important;
            padding: 4px 6px !important;
            gap: 3px !important;
          }
          
          .tab-button span:first-child {
            font-size: 0.8rem !important;
          }
          
          .tab-count {
            font-size: 0.45rem !important;
            min-width: 12px !important;
            height: 12px !important;
            padding: 0 3px !important;
          }
        }

        @media (max-width: 380px) {
          .tab-button {
            padding: 4px 4px !important;
            gap: 2px !important;
          }
          
          .tab-button span:first-child {
            font-size: 0.7rem !important;
          }
        }

        /* Touch device optimizations */
        @media (hover: none) {
          .tab-button:hover {
            transform: none !important;
          }
        }

        /* Prevent text selection on tap */
        .tab-button {
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          user-select: none;
        }

        /* Smooth color transition when site changes */
        .tab-indicator {
          transition: background 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), 
                      box-shadow 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
    </div>
  );
};

export default TabGroup;