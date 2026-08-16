// components/ThemeColorUpdater.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { hasValidColor } from '@/lib/colorUtils';

export function ThemeColorUpdater() {
  const { 
    siteColor, 
    categoryColor, 
    selectedCategory, 
    isDarkMode,
    headerFooterColor,
  } = useAppTheme();
  
  const previousColorRef = useRef<string | null>(null);

  useEffect(() => {
    // Determine the theme color - same logic as header/footer
    let themeColor = siteColor || '#0d1117'; // Default to site color or dark

    // If category is selected and has a valid color, use it
    if (selectedCategory && categoryColor && hasValidColor(categoryColor)) {
      themeColor = categoryColor;
    } 
    // Otherwise use site color (already set above)
    
    // In dark mode, use dark background
    if (isDarkMode) {
      themeColor = '#0d1117';
    }

    // Only update if the color has changed
    if (previousColorRef.current !== themeColor) {
      previousColorRef.current = themeColor;
      
      // Update the theme-color meta tag
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', themeColor);
      } else {
        // Create if it doesn't exist
        const meta = document.createElement('meta');
        meta.name = 'theme-color';
        meta.content = themeColor;
        document.head.appendChild(meta);
      }
    }
  }, [siteColor, categoryColor, selectedCategory, isDarkMode, headerFooterColor]);

  return null;
}