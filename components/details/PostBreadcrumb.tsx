// components/PostBreadcrumb.tsx
'use client';

import Link from 'next/link';

interface PostBreadcrumbProps {
  categorySlug: string;
  tagSlug: string;
  postSlug: string;
  post: any;
  isMobile: boolean;
  textMain: string;
  textSub: string;
  siteColor: string;
  getLocalizedHref: (path: string) => string;
  handleBreadcrumbCategoryClick: () => void;
  setSelectedTag: (tag: any) => void;
  router: any;
  t: (key: string) => string;
}

export function PostBreadcrumb({
  categorySlug,
  tagSlug,
  postSlug,
  post,
  isMobile,
  textMain,
  textSub,
  siteColor,
  getLocalizedHref,
  handleBreadcrumbCategoryClick,
  setSelectedTag,
  router,
  t,
}: PostBreadcrumbProps) {
  const handleTagClick = () => {
    if (post?.tags && post.tags.length > 0) {
      const tag = post.tags[0];
      setSelectedTag({
        id: tag.id,
        slug: tag.slug || tag.name.toLowerCase().replace(/\s+/g, '-'),
        name: tag.name,
      });
    }
    const listingsPath = getLocalizedHref('/listings');
    router.push(listingsPath);
  };

  return (
    <nav style={{
      padding: isMobile ? '8px 4px 12px 4px' : '12px 4px 16px 4px',
      fontSize: isMobile ? '0.7rem' : '0.8rem',
      color: textSub,
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '4px',
    }}>
      <Link 
        href={getLocalizedHref('/')} 
        style={{ color: textSub, textDecoration: 'none', transition: 'color 0.2s' }}
        onMouseEnter={(e) => e.currentTarget.style.color = siteColor}
        onMouseLeave={(e) => e.currentTarget.style.color = textSub}
      >
        {t('header.home')}
      </Link>
      <span style={{ margin: '0 2px', color: textSub, opacity: 0.5 }}>›</span>
      <span 
        onClick={handleBreadcrumbCategoryClick}
        style={{ color: textSub, textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer' }}
        onMouseEnter={(e) => e.currentTarget.style.color = siteColor}
        onMouseLeave={(e) => e.currentTarget.style.color = textSub}
      >
        {post?.category?.name || categorySlug.replace(/-/g, ' ')}
      </span>
      {tagSlug && (
        <>
          <span style={{ margin: '0 2px', color: textSub, opacity: 0.5 }}>›</span>
          <span 
            onClick={handleTagClick}
            style={{ color: textSub, textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer' }}
            onMouseEnter={(e) => e.currentTarget.style.color = siteColor}
            onMouseLeave={(e) => e.currentTarget.style.color = textSub}
          >
            {post?.tags?.[0]?.name || tagSlug.replace(/-/g, ' ')}
          </span>
        </>
      )}
      
      {/* Only show the post title on non-mobile devices */}
      {!isMobile && (
        <>
          <span style={{ margin: '0 2px', color: textSub, opacity: 0.5 }}>›</span>
          <span style={{ 
            color: textMain, 
            fontWeight: '600', 
            maxWidth: '300px', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap' 
          }}>
            {post?.title || postSlug}
          </span>
        </>
      )}
    </nav>
  );
}