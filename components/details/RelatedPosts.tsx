// components/RelatedPosts.tsx
'use client';

import Link from 'next/link';
import { Icon } from '@/components/common/Icon';
import { getImageUrl, formatCurrency } from '@/utils/helpers';

interface RelatedPostsProps {
  relatedPosts: any[];
  currentPostId: number;
  isMobile: boolean;
  isSmallMobile: boolean;
  isDarkMode: boolean;
  borderLine: string;
  siteColor: string;
  textMain: string;
  textSub: string;
  categorySlug: string;
  getLocalizedHref: (path: string) => string;
  t: (key: string) => string;
}

export function RelatedPosts({
  relatedPosts,
  currentPostId,
  isMobile,
  isSmallMobile,
  isDarkMode,
  borderLine,
  siteColor,
  textMain,
  textSub,
  categorySlug,
  getLocalizedHref,
  t,
}: RelatedPostsProps) {
  const filteredPosts = relatedPosts.filter((p: any) => p && p.id !== currentPostId);
  
  if (filteredPosts.length === 0) return null;

  const getRelatedPostUrl = (related: any) => {
    if (related?.full_link) {
      return related.full_link.startsWith('/') ? related.full_link : '/' + related.full_link;
    }
    const relatedTagSlug = related?.tags?.length > 0 
      ? (related.tags[0].slug || related.tags[0].name.toLowerCase().replace(/\s+/g, '-'))
      : '';
    const relatedCategorySlug = related?.category?.slug || categorySlug;
    return getLocalizedHref(`/${relatedCategorySlug}/${relatedTagSlug}/${related?.slug || ''}`);
  };

  const getDisplayCount = () => {
    if (isSmallMobile) return 2;
    if (isMobile) return 2;
    return 4;
  };

  return (
    <div style={{
      marginTop: '20px',
      background: isDarkMode ? '#161b22' : '#fff',
      borderRadius: '16px',
      padding: isSmallMobile ? '12px' : isMobile ? '16px' : '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      border: `1px solid ${borderLine}`,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
      }}>
        <h3 style={{
          fontSize: isMobile ? '0.85rem' : '1.05rem',
          fontWeight: '700',
          margin: 0,
          color: textMain,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <Icon name="tag" size={isMobile ? 16 : 18} color={siteColor} />
          {t('post.relatedItems')}
        </h3>
        <span style={{
          fontSize: '0.7rem',
          color: textSub,
        }}>
          {filteredPosts.length}
        </span>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: isSmallMobile ? '1fr 1fr' : isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: isSmallMobile ? '8px' : '12px',
      }}>
        {filteredPosts.slice(0, getDisplayCount()).map((related: any) => (
          <Link
            key={related?.id || Math.random()}
            href={getRelatedPostUrl(related)}
            style={{
              textDecoration: 'none',
              color: 'inherit',
              background: isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc',
              borderRadius: '12px',
              overflow: 'hidden',
              border: `1px solid ${borderLine}`,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
            }}
          >
            {related?.image && (
              <img
                src={getImageUrl(related.image, 'post') || ''}
                alt={related?.title || ''}
                style={{
                  width: '100%',
                  height: isSmallMobile ? '80px' : isMobile ? '100px' : '130px',
                  objectFit: 'cover',
                  transition: 'transform 0.3s ease',
                }}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"%3E%3Crect width="200" height="150" fill="%23f0f0f0"/%3E%3Ctext x="100" y="75" font-family="Arial" font-size="12" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
                }}
              />
            )}
            <div style={{ padding: isSmallMobile ? '8px 10px' : '10px 12px' }}>
              <h4 style={{
                fontSize: isSmallMobile ? '0.65rem' : isMobile ? '0.75rem' : '0.8rem',
                fontWeight: '600',
                margin: '0 0 2px 0',
                color: textMain,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                lineHeight: '1.4',
              }}>
                {related?.title || ''}
              </h4>
              {related?.price > 0 && (
                <span style={{
                  fontSize: isSmallMobile ? '0.6rem' : '0.75rem',
                  fontWeight: '700',
                  color: siteColor,
                }}>
                  {formatCurrency(related.price)}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}