// components/headers/types.ts
export type HeaderType = 'default' | 'minimal' | 'centered' | 'transparent' | 'compact';

export interface HeaderConfig {
  showLogo?: boolean;
  showNavLinks?: boolean;
  showThemeToggle?: boolean;
  showSiteSelector?: boolean;
  showLanguageSelector?: boolean;
  showMobileMenu?: boolean;
  sticky?: boolean;
  transparent?: boolean;
}

export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  showLogo: true,
  showNavLinks: true,
  showThemeToggle: true,
  showSiteSelector: true,
  showLanguageSelector: true,
  showMobileMenu: true,
  sticky: true,
  transparent: false,
};