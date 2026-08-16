// components/home/slider/HeroSectionSelector.tsx
'use client';

import React, { useMemo } from 'react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import type { CategoryGroup, Post } from '@/types';

// Import all hero section variants
import HeroSection from './HeroSection'; // Original/default
import HeroSectionAcademy from './HeroSectionAcademy';//Twelve
import HeroSectionApex from './HeroSectionApex';//Two
import HeroSectionBanks from './HeroSectionBanks'; //Ten
import HeroSectionCard from './HeroSectionCard';// Eleven
import HeroSectionEclipse from './HeroSectionEclipse';//Three
import HeroSectionInfinity from './HeroSectionInfinity';//Eight
import HeroSectionNova from './HeroSectionNova';//Six
import HeroSectionQuantum from './HeroSectionQuantum'; //Seven
import HeroSectionShowcase from './HeroSectionShowcase'; //One
import HeroSectionVelocity from './HeroSectionVelocity'; //Nine
import HeroSectionVista from './HeroSectionVista'; //Four
import HeroSectionZenith from './HeroSectionZenith'; //Five

// ============================================================
// TYPES
// ============================================================

export type HeroType = 'one' | 'two' | 'three' | 'four' | 'five' | 'six' | 'seven' | 'eight' | 'nine' | 'ten' | 'eleven' | 'twelve' | 'default';

export interface HeroSectionSelectorProps {
  theme?: any;
  query: string;
  setQuery: (query: string) => void;
  searchCategory: string;
  setSearchCategory: (category: string) => void;
  searchResults: Post[];
  isLoading: boolean;
  isError: boolean;
  sliders?: any[];
  slidersLoading?: boolean;
  categories: CategoryGroup[];
  popularPosts: Post[];
  onPopularSearch: (term: string) => void;
  onReadMoreClick: (title: string) => void;
  locale?: string;
  heroType?: HeroType;
  config?: any;
  key?: string;
}

// ============================================================
// HERO SECTION MAPPER
// ============================================================

const HERO_COMPONENTS: Record<HeroType, React.ComponentType<any>> = {
  one: HeroSectionShowcase,
  two: HeroSectionApex,
  three: HeroSectionEclipse,
  four: HeroSectionVista,
  five: HeroSectionZenith,
  six: HeroSectionNova,
  seven: HeroSectionQuantum,
  eight: HeroSectionInfinity,
  nine: HeroSectionVelocity,
  ten: HeroSectionBanks,
  eleven: HeroSectionCard,
  twelve: HeroSectionAcademy,
  default: HeroSection,
};

// ============================================================
// MAIN SELECTOR COMPONENT
// ============================================================

export default function HeroSectionSelector({
  heroType = 'default',
  config = {},
  ...props
}: HeroSectionSelectorProps) {
  // Determine which hero component to use
  const HeroComponent = useMemo(() => {
    if (!heroType || heroType === 'default') {
      return HeroSection;
    }
    if (HERO_COMPONENTS[heroType]) {
      return HERO_COMPONENTS[heroType];
    }
    return HeroSection;
  }, [heroType]);

  // Merge default config with custom config
  const mergedConfig = useMemo(() => {
    // Default configs for each hero type with popularTagsConfig
    const defaultConfigs = {
      one: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showMorphingBackground: true,
        showPremiumOverlay: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1400px',
        padding: '40px 24px',
      },
      two: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showFloatingCards: true,
        showGradientBorder: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        cardCount: 3,
        maxWidth: '1400px',
        padding: '40px 60px',
      },
      three: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showFloatingElements: true,
        showGradientOverlay: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        glassIntensity: 'medium' as const,
        maxWidth: '1400px',
        padding: '40px 24px',
      },
      four: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showSplitScreen: true,
        showAnimatedBorder: true,
        showParticleEffect: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        splitPosition: 'right' as const,
        maxWidth: '1400px',
        padding: '40px 24px',
      },
      five: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        show3DDepth: true,
        showGradientMesh: true,
        showGlowEffect: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        depthIntensity: 'medium' as const,
        maxWidth: '1200px',
        padding: '60px 32px',
      },
      six: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showFloatingOrbs: true,
        showTypewriter: true,
        showGradientText: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        typewriterSpeed: 80,
        maxWidth: '1400px',
        padding: '40px 24px',
      },
      seven: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showParallaxEffect: true,
        showGlowOrbs: true,
        showScanLines: false,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1400px',
        padding: '40px 24px',
      },
      eight: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showParallaxEffect: true,
        showGlowOrbs: true,
        showScanLines: false,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1400px',
        padding: '40px 24px',
      },

       nine: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showParallaxEffect: true,
        showGlowOrbs: true,
        showScanLines: false,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1400px',
        padding: '40px 24px',
      },

       ten: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showParallaxEffect: true,
        showGlowOrbs: true,
        showScanLines: false,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1400px',
        padding: '40px 24px',
      },

       eleven: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showParallaxEffect: true,
        showGlowOrbs: true,
        showScanLines: false,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1200px',
        padding: '60px 32px',
      },

       twelve: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showParallaxEffect: true,
        showGlowOrbs: true,
        showScanLines: false,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1400px',
        padding: '40px 24px',
      },

      default: {
        showTitle: true,
        showDescription: true,
        showCTAs: true,
        showSearchBar: true,
        showCategoryFilter: true,
        showPopularTags: true,
        showSearchResultsCount: true,
        showSlideDots: true,
        showNavigationArrows: true,
        showProgressBar: true,
        showMorphingBackground: true,
        showPremiumOverlay: true,
        autoPlay: true,
        autoPlayInterval: 6000,
        enableAnimations: true,
        maxTitleLength: 50,
        maxDescriptionLength: 140,
        popularTagsColor: 'white' as const,
        popularTagsConfig: {
          showLabel: true,
          showCounts: true,
          showRemainingIndicator: true,
          enableHoverEffects: true,
          enableClickFeedback: true,
          useContextData: true,
          showEmoji: true,
        },
        maxWidth: '1000px',
        padding: '40px 24px',
      },
    };

    const defaultConfig = defaultConfigs[heroType === 'default' ? 'default' : heroType] || defaultConfigs.one;
    
    return {
      ...defaultConfig,
      ...config,
    };
  }, [heroType, config]);

  // Log which hero is being rendered
  React.useEffect(() => {
    console.log(`🎨 Rendering HeroSection: ${heroType} (${HeroComponent.displayName || 'Unknown'})`);
  }, [heroType, HeroComponent]);

  // Render loading state
  if (props.isLoading || props.slidersLoading) {
    return (
      <div style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: '650px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a14',
      }}>
        <LoadingSpinner 
          message="Loading..." 
          fullScreen={false} 
          size="medium" 
        />
      </div>
    );
  }

  // Render the selected hero component with merged config
  return (
    <HeroComponent
      {...props}
      config={mergedConfig}
    />
  );
}