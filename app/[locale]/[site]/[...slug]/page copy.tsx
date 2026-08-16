// app/[locale]/[site]/[...slug]/page.tsx
import { Metadata } from 'next';
import PostDetailsClient from './page.client';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { 
  createPageMetadata,
  getSiteDataForSite,
  getLocales,
  getDefaultMetadata
} from '@/lib/seo';
import { PostLoadingFallback } from '@/lib/loadingComponents';
import { remoteApi } from '@/api/remoteApi';

// ============================================================
// STATIC EXPORT CONFIG
// ============================================================
export const dynamic = 'force-static';
export const revalidate = false;

// ============================================================
// GENERATE STATIC PATHS - FULLY AUTOMATIC
// ============================================================
export async function generateStaticParams() {
  console.time('⏱️ generateStaticParams - Catch All');
  
  try {
    // Get all locales dynamically
    const locales = await getLocales();
    
    // Get all sites from settings
    const settingsData = await remoteApi.getSettingsData();
    const sites = settingsData?.data || [];
    
    console.log(`📋 Found ${locales.length} locales and ${sites?.length || 0} sites`);
    
    // If no sites found, we can't generate paths
    if (!sites || sites.length === 0) {
      console.warn('⚠️ No sites found, returning empty paths');
      console.timeEnd('⏱️ generateStaticParams - Catch All');
      return [];
    }
    
    const allPaths: { locale: string; site: string; slug: string[] }[] = [];
    const seen = new Set<string>();
    
    // Process ALL sites
    for (const site of sites) {
      // Get the site slug
      const siteSlug = site.site_slug || 
                       site.slug || 
                       site.site_name?.toLowerCase().replace(/\s+/g, '-') || 
                       'default';
      
      console.log(`🔍 Processing site: ${site.site_name} (${siteSlug})`);
      
      // IMPORTANT: Set the site ID for each site before fetching
      // But we need to ensure getAllPosts uses this site ID
      remoteApi.setSiteId(site.site_name);
      
      // Process ALL locales for this site
      for (const locale of locales) {
        try {
          console.log(`  📍 Fetching posts for locale: ${locale} with site: ${site.site_name}`);
          
          // Fetch all posts for this locale AND site
          // The API should filter by the currently set site ID
          const postsData = await remoteApi.getAllPosts(locale);
          
          if (!postsData || !Array.isArray(postsData)) {
            console.warn(`  ⚠️ No posts data for ${locale}`);
            continue;
          }

          let totalPostsForSite = 0;
          
          // Process all categories and their posts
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

            // Process ALL posts in this category
            for (const post of categoryData.posts) {
              // Skip posts without a slug
              if (!post.slug || typeof post.slug !== 'string') {
                console.warn(`      ⚠️ Skipping post without slug: ${post.title || 'Unknown'}`);
                continue;
              }
              
              const cleanSlug = post.slug.trim();
              if (!cleanSlug) {
                console.warn(`      ⚠️ Skipping post with empty slug: ${post.title || 'Unknown'}`);
                continue;
              }

              // Get tag slug (use first tag or 'uncategorized')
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
              
              // Add path if not already seen
              if (!seen.has(key)) {
                seen.add(key);
                allPaths.push({ 
                  locale, 
                  site: siteSlug, 
                  slug: slugArray 
                });
                totalPostsForSite++;
                console.log(`      ✅ Added path: ${locale}/${siteSlug}/${slugArray.join('/')}`);
              }
            }
          }
          
          console.log(`  ✅ Generated ${totalPostsForSite} paths for ${site.site_name} (${locale})`);
        } catch (error) {
          console.error(`  ❌ Error fetching posts for ${site.site_name} (${locale}):`, error);
          // Continue with next locale even if this one fails
          continue;
        }
      }
    }
    
    console.log(`✅ Generated ${allPaths.length} total static paths`);
    console.timeEnd('⏱️ generateStaticParams - Catch All');
    
    // Return all generated paths (even if empty)
    return allPaths;
    
  } catch (error) {
    console.error('❌ Error generating static params:', error);
    console.timeEnd('⏱️ generateStaticParams - Catch All');
    
    // Return empty array on error - this will cause a build failure
    // but prevents generating incorrect paths
    return [];
  }
}

// ============================================================
// GENERATE METADATA
// ============================================================
export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ locale: string; site: string; slug: string[] }> 
}): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const { locale, site: siteSlug, slug } = resolvedParams;
    
    // Extract category, tag, post slug from slug array
    const [categorySlug, tagSlug, postSlug] = slug || ['', '', ''];
    
    console.log(`📝 Generating metadata for post: /${locale}/${siteSlug}/${slug?.join('/')}`);
    
    const siteData = await getSiteDataForSite(siteSlug);
    const supportedLocales = await getLocales();
    const localeArray = Array.isArray(supportedLocales) ? supportedLocales : ['en'];
    
    // Create a readable title from slug
    const title = postSlug
      .replace(/-/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    const finalTitle = `${title} | ${siteData.siteName}`;
    const description = siteData.description || `Read this article from ${siteData.siteName}`;
    const keywords = Array.isArray(siteData.keywords) ? siteData.keywords : [];
    
    return await createPageMetadata({
      title: finalTitle,
      description,
      path: `/${locale}/${siteSlug}/${slug?.join('/')}`,
      locale,
      supportedLocales: localeArray,
      keywords,
      ogTitle: finalTitle,
      ogDescription: description,
      ogUrl: `/${locale}/${siteSlug}/${slug?.join('/')}`,
      ogSiteName: siteData.siteName,
      ogLocale: locale,
      ogType: 'article',
      ogImage: siteData.ogImage || siteData.logo || '',
      siteSlug,
    });
    
  } catch (error) {
    console.error('❌ Error generating post metadata:', error);
    const defaultMetadata = await getDefaultMetadata();
    const resolvedParams = await params;
    const siteSlug = resolvedParams?.site || 'default';
    return {
      ...defaultMetadata,
      title: `Article | ${siteSlug}`,
      robots: { index: true, follow: true },
    };
  }
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function PostDetailsPage({ 
  params 
}: { 
  params: Promise<{ locale: string; site: string; slug: string[] }> 
}) {
  const resolvedParams = await params;
  const { locale, site: siteSlug, slug } = resolvedParams;
  
  // Extract category, tag, post slug from slug array
  const [categorySlug, tagSlug, postSlug] = slug || ['', '', ''];
  
  console.log(`🔄 Rendering post: /${locale}/${siteSlug}/${slug?.join('/')}`);
  
  if (!postSlug) {
    notFound();
  }
  
  // Get site data for the client component
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PostLoadingFallback />}>
      <PostDetailsClient 
        locale={locale}
        siteSlug={siteSlug}
        categorySlug={categorySlug}
        tagSlug={tagSlug}
        postSlug={postSlug}
        initialSiteData={siteData}
      />
    </Suspense>
  );
}