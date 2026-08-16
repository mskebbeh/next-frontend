// components/headers/HeaderConfig.ts
export interface HeaderConfig {
  showLogo?: boolean;
  showSiteSelector?: boolean;
  showLanguageSelector?: boolean;
  showThemeToggle?: boolean;
  showNavLinks?: boolean;
  showMobileMenu?: boolean;
}

export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  showLogo: true,
  showSiteSelector: true,
  showLanguageSelector: true,
  showThemeToggle: true,
  showNavLinks: true,
  showMobileMenu: true,
};