'use client';

import React, { memo, useState, useEffect, useMemo } from 'react';
import PostCard from '@/components/cards/PostCard';
import EmptyState from '@/components/common/EmptyState';
import { Post } from '@/types';
import { Locale } from '@/context/LanguageContext';

interface ListingGridProps {
  posts: Post[];
  theme: any;
  type?: 'recent' | 'popular' | 'featured';
  onHover?: (id: number) => void;
  onLeave?: () => void;
  activeHoverId?: number | null;
  showViews?: boolean;
  priority?: boolean;
  columns?: number;
  gap?: string | number;
  emptyMessage?: string;
  imageHeight?: string;
  minCardWidth?: string;
  locale?: Locale;
}

const ListingGrid = memo(({
  posts,
  theme,
  type = 'recent',
  onHover,
  onLeave,
  activeHoverId,
  showViews = true,
  priority = false,
  columns,
  gap = '30px',
  emptyMessage,
  imageHeight = 'clamp(300px, 45vw, 300px)',
  minCardWidth = '380px',
  locale,
}: ListingGridProps) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filter out any invalid posts (null, undefined, or missing id)
  const validPosts = useMemo(() => {
    if (!posts || !Array.isArray(posts)) return [];
    return posts.filter(post => post && post.id);
  }, [posts]);

  if (!validPosts || validPosts.length === 0) {
    return <EmptyState theme={theme} locale={locale} />;
  }

  // Original grid template logic
  const gridTemplateColumns = columns 
    ? `repeat(${columns}, 1fr)`
    : `repeat(auto-fill, minmax(${minCardWidth}, 1fr))`;

  // If not mobile, render original layout
  if (!isMobile) {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns,
          gap,
        }}
        className="vehicle-grid"
      >
        {validPosts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            theme={theme}
            type={type}
            onHover={onHover}
            onLeave={onLeave}
            isExpanded={activeHoverId === post.id}
            showViews={showViews}
            priority={priority && index < 3}
            imageHeight={imageHeight}
          />
        ))}
      </div>
    );
  }

  // Mobile layout with square images - simplified
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '5px',
        width: '100%',
        maxWidth: '100%',
        padding: '4px',
      }}
    >
      {validPosts.map((post, index) => (
        <div 
          key={post.id} 
          style={{ 
            width: '100%',
            borderRadius: '13px',
            overflow: 'hidden',
            backgroundColor: '#f0f0f0',
          }}
        >
          <div style={{
            width: '100%',
            aspectRatio: '1 / 1',
            overflow: 'hidden',
          }}>
            <PostCard
              post={post}
              theme={theme}
              type={type}
              onHover={onHover}
              onLeave={onLeave}
              isExpanded={activeHoverId === post.id}
              showViews={showViews}
              priority={priority && index < 3}
              imageHeight="100%"
            />
          </div>
        </div>
      ))}
    </div>
  );
});

ListingGrid.displayName = 'ListingGrid';

export default ListingGrid;