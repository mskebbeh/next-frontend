// hooks/useHeroSection.ts
import { useHeroTypeFromContext } from '@/context/WebsiteContext';
import type { HeroType } from '@/components/home/slider/HeroSectionSelector';

/**
 * Hook to get the current hero type from the WebsiteContext
 * The hero_type comes directly from the /api/websites endpoint
 */
export function useHeroSection(): HeroType {
  const heroType = useHeroTypeFromContext();
  
  // Ensure we return a valid hero type
  // If the context returns a value, use it, otherwise default to 'one'
  if (!heroType || heroType === 'default') {
    return 'one';
  }
  
  return heroType as HeroType;
}