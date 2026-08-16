// lib/constants.ts
export const APP_CONFIG = {
  PRIMARY_COLOR: '#0562d2',
  PRIMARY_LIGHT: '#3b82f6',
  PRIMARY_DARK: '#1e40af',
  SECONDARY_COLOR: '#0891b2',
  MAX_RETRIES: 3, 
  RETRY_DELAY: 3000, // retry interval (3 seconds)
  POSTS_PER_PAGE: 12,
  CACHE_DURATION: 7 * 24 * 60 * 60 * 1000,
} as const;

export const ERROR_TYPES = {
  NETWORK: 'network',
  SERVER: 'server',
  DATA: 'data',
  UNKNOWN: 'unknown',
} as const;

export const TAB_TYPES = {
  RECENT: 'recent',
  POPULAR: 'popular',
  FEATURED: 'featured',
} as const;

export const BADGE_CONFIG = {
  RECENT: {
    label: 'New',
    color: '#0562d2',
  },
  POPULAR: {
    label: '🔥 Popular',
    color: '#dc2626',
  },
  FEATURED: {
    label: '⭐ Featured',
    color: '#f59e0b',
  },
} as const;