// components/TechnicalSpecs.tsx
'use client';

import { Icon } from '@/components/common/Icon';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { useState } from 'react';

interface TechnicalSpecsProps {
  specs: any[];
  isMobile?: boolean;
  showIcons?: boolean;
  showCategoryIcons?: boolean;
  enableAnimation?: boolean;
  maxItemsToShow?: number;
  showViewAll?: boolean;
}

export default function TechnicalSpecs({ 
  specs, 
  isMobile: propIsMobile = false,
  showIcons = true,
  showCategoryIcons = true,
  enableAnimation = true,
  maxItemsToShow = 10,
  showViewAll = true,
}: TechnicalSpecsProps) {
  const { siteColor, textMain, textSub, borderLine, isDarkMode } = useAppTheme();
  const { isMobile: responsiveIsMobile, isSmallMobile, isTablet } = useResponsive();
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});
  
  // Use prop or fallback to responsive hook
  const isMobile = propIsMobile || responsiveIsMobile;

  if (!specs || specs.length === 0) return null;

  const toggleGroup = (groupIndex: number) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupIndex]: !prev[groupIndex]
    }));
  };

  // ✅ Enhanced responsive helpers for mobile
  const getTitleFontSize = () => {
    if (isSmallMobile) return '0.75rem';      // Very small phones
    if (isMobile) return '0.85rem';           // Regular phones
    if (isTablet) return '0.95rem';           // Tablets
    return '1rem';                            // Desktop
  };

  const getValueFontSize = () => {
    if (isSmallMobile) return '0.65rem';      // Very small phones
    if (isMobile) return '0.75rem';           // Regular phones
    if (isTablet) return '0.85rem';           // Tablets
    return '0.9rem';                          // Desktop
  };

  const getLabelFontSize = () => {
    if (isSmallMobile) return '0.6rem';       // Very small phones
    if (isMobile) return '0.7rem';            // Regular phones
    if (isTablet) return '0.8rem';            // Tablets
    return '0.85rem';                         // Desktop
  };

  const getIconSize = () => {
    if (isSmallMobile) return 10;             // Very small phones
    if (isMobile) return 12;                  // Regular phones
    if (isTablet) return 14;                  // Tablets
    return 16;                                // Desktop
  };

  const getCategoryIconSize = () => {
    if (isSmallMobile) return 14;             // Very small phones
    if (isMobile) return 16;                  // Regular phones
    if (isTablet) return 18;                  // Tablets
    return 20;                                // Desktop
  };

  const getPadding = () => {
    if (isSmallMobile) return '8px 10px';     // Very small phones
    if (isMobile) return '10px 14px';         // Regular phones
    if (isTablet) return '12px 18px';         // Tablets
    return '14px 20px';                       // Desktop
  };

  const getItemPadding = () => {
    if (isSmallMobile) return '6px 8px';      // Very small phones
    if (isMobile) return '8px 12px';          // Regular phones
    if (isTablet) return '10px 14px';         // Tablets
    return '12px 16px';                       // Desktop
  };

  const getGap = () => {
    if (isSmallMobile) return '4px';          // Very small phones
    if (isMobile) return '6px';               // Regular phones
    if (isTablet) return '8px';               // Tablets
    return '10px';                            // Desktop
  };

  const getCardMargin = () => {
    if (isSmallMobile) return '10px';         // Very small phones
    if (isMobile) return '14px';              // Regular phones
    if (isTablet) return '18px';              // Tablets
    return '22px';                            // Desktop
  };

  const getCardBorderRadius = () => {
    if (isSmallMobile) return '8px';          // Very small phones
    if (isMobile) return '10px';              // Regular phones
    return '12px';                            // Tablet/Desktop
  };

  const getItemBorderRadius = () => {
    if (isSmallMobile) return '4px';          // Very small phones
    if (isMobile) return '6px';               // Regular phones
    return '8px';                             // Tablet/Desktop
  };

  const getMinItemHeight = () => {
    if (isSmallMobile) return '28px';         // Very small phones
    if (isMobile) return '32px';              // Regular phones
    if (isTablet) return '36px';              // Tablets
    return '38px';                            // Desktop
  };

  const getValueMaxWidth = () => {
    if (isSmallMobile) return '45%';          // Very small phones
    if (isMobile) return '50%';               // Regular phones
    if (isTablet) return '55%';               // Tablets
    return '60%';                             // Desktop
  };

  // Get category icon
  const getCategoryIcon = (categoryName: string): string => {
    const icons: Record<string, string> = {
      'Engine': 'engine',
      'Performance': 'speed',
      'Dimensions': 'ruler',
      'Weight': 'weight',
      'Fuel': 'fuel',
      'Electric': 'battery',
      'Transmission': 'gearshift',
      'Brakes': 'brake',
      'Suspension': 'suspension',
      'Tires': 'tire',
      'Safety': 'shield',
      'Interior': 'seat',
      'Exterior': 'car',
      'Technology': 'cpu',
      'Audio': 'speaker',
      'Climate': 'thermometer',
      'Warranty': 'shield-check',
    };
    return icons[categoryName] || 'settings';
  };

  return (
    <div style={{ 
      width: '100%',
      maxWidth: '100%',
      padding: '0',
      margin: '0',
      boxSizing: 'border-box',
      // ✅ Mobile touch optimization
      WebkitTapHighlightColor: 'transparent',
    }}>
      {specs.map((specGroup, groupIndex) => {
        const isExpanded = expandedGroups[groupIndex] || false;
        const items = specGroup.items || [];
        const displayItems = isExpanded ? items : items.slice(0, maxItemsToShow);
        const hasMoreItems = items.length > maxItemsToShow;

        return (
          <div 
            key={groupIndex} 
            style={{ 
              marginBottom: getCardMargin(),
              background: isDarkMode ? 'rgba(255,255,255,0.02)' : '#ffffff',
              borderRadius: getCardBorderRadius(),
              overflow: 'hidden',
              border: `1px solid ${borderLine}`,
              boxShadow: isMobile ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            {/* Category Header - Touch friendly */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: getGap(),
                padding: getPadding(),
                background: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f8fafc',
                borderBottom: `1px solid ${borderLine}`,
                cursor: 'pointer',
                transition: enableAnimation ? 'all 0.3s ease' : 'none',
                width: '100%',
                boxSizing: 'border-box',
                // ✅ Minimum touch target size for mobile
                minHeight: isMobile ? '44px' : 'auto',
              }}
              onClick={() => toggleGroup(groupIndex)}
            >
              {showCategoryIcons && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: getCategoryIconSize() + 8,
                  height: getCategoryIconSize() + 8,
                  borderRadius: '6px',
                  background: `${siteColor}15`,
                  flexShrink: 0,
                }}>
                  <Icon 
                    name={getCategoryIcon(specGroup.category_name)} 
                    size={getCategoryIconSize()} 
                    color={siteColor} 
                  />
                </div>
              )}
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flex: 1,
                flexWrap: 'wrap',
              }}>
                <h4 style={{
                  fontSize: getTitleFontSize(),
                  fontWeight: '700',
                  color: textMain,
                  margin: 0,
                  // ✅ Allow text to wrap on small screens
                  wordBreak: 'break-word',
                }}>
                  {specGroup.category_name}
                </h4>
                <span style={{
                  fontSize: isSmallMobile ? '0.5rem' : '0.6rem',
                  fontWeight: '500',
                  color: textSub,
                  background: isDarkMode ? 'rgba(255,255,255,0.08)' : '#e8edf4',
                  padding: isSmallMobile ? '1px 6px' : '2px 10px',
                  borderRadius: '12px',
                  flexShrink: 0,
                }}>
                  {items.length}
                </span>
              </div>
              
              {hasMoreItems && (
                <Icon 
                  name={isExpanded ? 'chevronUp' : 'chevronDown'} 
                  size={isSmallMobile ? 14 : 16} 
                  color={textSub} 
                />
              )}
            </div>

            {/* Spec Items - Flex layout */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: isSmallMobile ? '3px' : '4px',
              padding: isSmallMobile ? '4px' : '6px',
              width: '100%',
              boxSizing: 'border-box',
            }}>
              {displayItems.map((item: any, index: number) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: isSmallMobile ? '6px' : '8px',
                    padding: getItemPadding(),
                    borderRadius: getItemBorderRadius(),
                    background: isDarkMode ? 'rgba(255,255,255,0.03)' : '#fafbfc',
                    border: `1px solid ${borderLine}`,
                    transition: enableAnimation ? 'all 0.15s ease' : 'none',
                    width: '100%',
                    boxSizing: 'border-box',
                    // ✅ Minimum touch target for mobile
                    minHeight: getMinItemHeight(),
                  }}
                >
                  {/* Label - Left side */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isSmallMobile ? '4px' : '6px',
                    flex: '1',
                    minWidth: 0,
                  }}>
                    {showIcons && (
                      <div style={{
                        width: '2px',
                        height: isSmallMobile ? '10px' : '14px',
                        borderRadius: '2px',
                        background: siteColor,
                        flexShrink: 0,
                        opacity: 0.5,
                      }} />
                    )}
                    <span style={{
                      fontSize: getLabelFontSize(),
                      fontWeight: '500',
                      color: textSub,
                      lineHeight: '1.4',
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word',
                    }}>
                      {item.name}
                    </span>
                  </div>

                  {/* Value - Right side with badge style */}
                  <div style={{
                    fontSize: getValueFontSize(),
                    fontWeight: '600',
                    color: textMain,
                    textAlign: 'right',
                    flexShrink: 0,
                    padding: isSmallMobile ? '2px 6px' : '2px 10px',
                    background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                    borderRadius: '4px',
                    border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                    wordBreak: 'break-word',
                    lineHeight: '1.4',
                    maxWidth: getValueMaxWidth(),
                  }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {/* View All / Show Less Button - Touch friendly */}
            {hasMoreItems && showViewAll && (
              <button
                onClick={() => toggleGroup(groupIndex)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  width: '100%',
                  padding: isSmallMobile ? '8px' : '10px',
                  background: 'transparent',
                  border: 'none',
                  borderTop: `1px solid ${borderLine}`,
                  color: siteColor,
                  fontSize: isSmallMobile ? '0.6rem' : '0.75rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: enableAnimation ? 'all 0.3s ease' : 'none',
                  // ✅ Minimum touch target for mobile
                  minHeight: isMobile ? '44px' : 'auto',
                }}
              >
                <Icon 
                  name={isExpanded ? 'chevronUp' : 'chevronDown'} 
                  size={isSmallMobile ? 12 : 14} 
                  color={siteColor} 
                />
                {isExpanded ? 'Show Less' : `View All (${items.length - maxItemsToShow} more)`}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}