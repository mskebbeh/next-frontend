// hooks/useAppTheme.ts
import { useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { lightenColor, darkenColor, hexToRgba, isColorDark } from '@/lib/colorUtils';

export interface AppThemeReturn {
  // Direct theme values
  isDarkMode: boolean;
  siteColor: string;
  siteColorLight: string;
  siteColorDark: string;
  textMain: string;
  textSub: string;
  bodyBg: string;
  borderLine: string;
  cardBg: string;
  headerFooterColor: string;
  categoryColor: string;
  selectedCategory: string | number | null;
  siteColorRgba: (alpha: number) => string;
  isSiteColorDark: boolean;
  
  // Theme methods
  setCategoryColor: (color: string) => void;
  setSelectedCategory: (id: string | number | null) => void;
  toggleTheme: () => void;
  refreshSiteColor: () => Promise<void>;
  
  // Helper functions
  getActiveColor: (color?: string) => string;
  getActiveBackground: (color?: string) => string;
  getActiveBorder: (color?: string) => string;
  getTextColor: () => string;
  getSubTextColor: () => string;
  getBorderColor: () => string;
  getBackgroundColor: () => string;
}

export function useAppTheme(): AppThemeReturn {
  const { theme, toggleTheme, refreshSiteColor } = useTheme();
  
  const isDarkMode = theme?.isDarkMode || false;
  const siteColor = theme?.siteColor || '#0f3860';
  const categoryColor = theme?.categoryColor || siteColor;
  const selectedCategory = theme?.selectedCategory || 'all';
  const headerFooterColor = theme?.headerFooterColor || siteColor;
  
  const siteColorLight = useMemo(() => lightenColor(siteColor, 60), [siteColor]);
  const siteColorDark = useMemo(() => darkenColor(siteColor, 30), [siteColor]);
  const isSiteColorDark = useMemo(() => isColorDark(siteColor), [siteColor]);
  
  const textMain = isDarkMode ? '#f0f6fc' : '#1a1a1a';
  const textSub = isDarkMode ? '#8b949e' : '#6b7280';
  const bodyBg = isDarkMode ? '#0d1117' : '#f8fafc';
  const borderLine = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const cardBg = isDarkMode ? '#161b22' : '#ffffff';
  
  const siteColorRgba = useMemo(() => {
    return (alpha: number) => hexToRgba(siteColor, alpha);
  }, [siteColor]);
  
  const getActiveColor = (color?: string) => {
    if (isDarkMode) return '#ffffff';
    return color || siteColor;
  };
  
  const getActiveBackground = (color?: string) => {
    const baseColor = color || siteColor;
    if (isDarkMode) {
      return hexToRgba(siteColor, 0.15);
    }
    return hexToRgba(baseColor, 0.10);
  };
  
  const getActiveBorder = (color?: string) => {
    const baseColor = color || siteColor;
    if (isDarkMode) {
      return hexToRgba(siteColor, 0.25);
    }
    return hexToRgba(baseColor, 0.20);
  };
  
  const getTextColor = () => {
    if (isDarkMode) return '#ffffff';
    return textMain;
  };
  
  const getSubTextColor = () => {
    if (isDarkMode) return 'rgba(255,255,255,0.7)';
    return textSub;
  };
  
  const getBorderColor = () => {
    if (isDarkMode) return 'rgba(255,255,255,0.06)';
    return borderLine;
  };
  
  const getBackgroundColor = () => {
    if (isDarkMode) return '#0d1117';
    return siteColor;
  };
  
  return {
    // Direct values
    isDarkMode,
    siteColor,
    siteColorLight,
    siteColorDark,
    textMain,
    textSub,
    bodyBg,
    borderLine,
    cardBg,
    headerFooterColor,
    categoryColor,
    selectedCategory,
    siteColorRgba,
    isSiteColorDark,
    
    // Theme methods
    setCategoryColor: theme.setCategoryColor,
    setSelectedCategory: theme.setSelectedCategory,
    toggleTheme,
    refreshSiteColor,
    
    // Helper functions
    getActiveColor,
    getActiveBackground,
    getActiveBorder,
    getTextColor,
    getSubTextColor,
    getBorderColor,
    getBackgroundColor,
  };
}