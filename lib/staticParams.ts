// lib/staticParams.ts - Add this new function

import { getSites, getLocales } from '@/lib/seo';
import { remoteApi } from '@/api/remoteApi';

// ============================================================
// TYPES
// ============================================================
export interface BaseStaticParams {
  locale: string;
  site: string;
}

export interface PostStaticParams extends BaseStaticParams {
  slug: string[]; // [category, tag, post-slug]
}

// ============================================================
// SHARED CONSTANTS
// ============================================================
export const RESERVED_PATHS = new Set(['contact', 'about', 'privacy', 'terms', 'sitemap', 'listings']);

// ============================================================
// SHARED PARAMS GENERATION
// ============================================================

/**
 * Generate static params for pages with pattern: [locale]/[site]
 * Used for: home, about, contact, news, events, listings, etc.
 */
export async function generateSiteStaticParams(): Promise<BaseStaticParams[]> {
  const startTime = performance.now();
  
  try {
    const [locales, sites] = await Promise.all([
      getLocales(),
      getSites(),
    ]);

    const localeArray = Array.isArray(locales) ? locales : ['en'];
    const allPaths: BaseStaticParams[] = [];

    // If no sites found, generate default paths for each locale
    if (!sites?.length) {
      console.warn('⚠️ No sites found, generating default paths');
      for (const locale of localeArray) {
        allPaths.push({ locale, site: 'default' });
        allPaths.push({ locale, site: 'icontech' });
      }
      return allPaths;
    }

    const seen = new Set<string>();

    for (const site of sites) {
      const siteSlug = site.site_slug || 
                       site.slug || 
                       site.site_name?.toLowerCase().replace(/\s+/g, '-') || 
                       'default';

      if (!siteSlug) continue;

      for (const locale of localeArray) {
        const key = `${locale}-${siteSlug}`;
        if (!seen.has(key)) {
          seen.add(key);
          allPaths.push({ locale, site: siteSlug });
        }
      }
    }

    // Ensure we have at least some paths
    if (allPaths.length === 0) {
      for (const locale of localeArray) {
        allPaths.push({ locale, site: 'default' });
        allPaths.push({ locale, site: 'icontech' });
      }
    }

    console.log(`✅ Generated ${allPaths.length} static paths for site pages in ${(performance.now() - startTime).toFixed(2)}ms`);
    return allPaths;
  } catch (error) {
    console.error('❌ Error generating static params for site pages:', error);
    // Return fallback paths on error
    return [
      { locale: 'en', site: 'default' },
      { locale: 'en', site: 'icontech' },
    ];
  }
}

// ============================================================
// POST DETAILS STATIC PARAMS
// ============================================================

/**
 * Generate static params for post details pages
 * Pattern: [locale]/[site]/[category]/[tag]/[post-slug]
 */
export async function generatePostStaticParams(): Promise<PostStaticParams[]> {
  const startTime = performance.now();
  console.log('🔄 Generating post static params...');
  
  try {
    const [locales, sites] = await Promise.all([
      getLocales(),
      getSites(),
    ]);

    const localeArray = Array.isArray(locales) ? locales : ['en'];
    const allPaths: PostStaticParams[] = [];
    const seen = new Set<string>();

    console.log(`📋 Found ${localeArray.length} locales and ${sites?.length || 0} sites`);

    // If no sites found, return empty
    if (!sites?.length) {
      console.warn('⚠️ No sites found, returning empty paths for posts');
      return [];
    }

    // Process each site
    for (const site of sites) {
      const siteSlug = site.site_slug || 
                       site.slug || 
                       site.site_name?.toLowerCase().replace(/\s+/g, '-') || 
                       'default';

      if (!siteSlug) {
        console.warn(`⚠️ Site has no slug: ${site.site_name}, skipping`);
        continue;
      }

      console.log(`🔍 Processing site: ${site.site_name} (${siteSlug})`);

      // Process each locale
      for (const locale of localeArray) {
        console.log(`  📍 Processing locale: ${locale} for site: ${siteSlug}`);
        
        try {
          // Fetch posts for this site and locale
          let postsData = await remoteApi.getAllPosts(locale, siteSlug);
          
          // If no data, try without site filter and filter manually
          if (!postsData || !Array.isArray(postsData) || postsData.length === 0) {
            console.log(`  📡 No data with site filter, trying without`);
            const allData = await remoteApi.getAllPosts(locale);
            
            if (allData && Array.isArray(allData) && allData.length > 0) {
              // Filter by site_slug manually
              postsData = allData
                .map((categoryData: any) => ({
                  ...categoryData,
                  posts: categoryData.posts?.filter((post: any) => 
                    post.site_slug === siteSlug
                  ) || []
                }))
                .filter((categoryData: any) => categoryData.posts.length > 0);
              
              console.log(`  📊 Manual filter result: ${postsData.length} categories`);
            }
          }

          if (!postsData || !Array.isArray(postsData) || postsData.length === 0) {
            console.warn(`  ⚠️ No posts data for ${siteSlug} (${locale})`);
            continue;
          }

          let totalPostsForSite = 0;

          // Process each category
          for (const categoryData of postsData) {
            const category = categoryData.category;
            if (!category) continue;
            
            const categorySlug = category.slug || 
                               category.name?.toLowerCase().replace(/\s+/g, '-') || 
                               'uncategorized';

            if (!categoryData.posts || !Array.isArray(categoryData.posts)) {
              continue;
            }

            console.log(`    📂 Category: ${category.name} (${categoryData.posts.length} posts)`);

            // Process each post
            for (const post of categoryData.posts) {
              if (!post.slug || typeof post.slug !== 'string') continue;
              const cleanSlug = post.slug.trim();
              if (!cleanSlug) continue;

              // Get tag slug
              let tagSlug = 'uncategorized';
              if (post.tags && post.tags.length > 0 && post.tags[0]) {
                const firstTag = post.tags[0];
                tagSlug = firstTag.slug || 
                         firstTag.name?.toLowerCase().replace(/\s+/g, '-') || 
                         'uncategorized';
              }
              
              // Create slug array: [category, tag, post-slug]
              const slugArray = [categorySlug, tagSlug, cleanSlug];
              const key = `${locale}|${siteSlug}|${slugArray.join('/')}`;
              
              if (!seen.has(key)) {
                seen.add(key);
                allPaths.push({ 
                  locale, 
                  site: siteSlug, 
                  slug: slugArray 
                });
                totalPostsForSite++;
                console.log(`      ✅ Added: /${locale}/${siteSlug}/${slugArray.join('/')}`);
              }
            }
          }

          console.log(`  ✅ Generated ${totalPostsForSite} paths for ${siteSlug} (${locale})`);
        } catch (error) {
          console.error(`  ❌ Error fetching posts for ${siteSlug} (${locale}):`, error);
          continue;
        }
      }
    }

    console.log(`✅ Generated ${allPaths.length} total post static paths in ${(performance.now() - startTime).toFixed(2)}ms`);
    
    // Log paths by site
    const pathsBySite: Record<string, number> = {};
    allPaths.forEach(p => {
      pathsBySite[p.site] = (pathsBySite[p.site] || 0) + 1;
    });
    console.log(`📊 Paths by site:`, pathsBySite);
    
    return allPaths;
    
  } catch (error) {
    console.error('❌ Error generating post static params:', error);
    return [];
  }
}