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
import { generatePostStaticParams } from '@/lib/staticParams';

// ============================================================
// STATIC EXPORT CONFIG
// ============================================================
export const dynamic = 'force-static';
export const revalidate = false;

// ============================================================
// GENERATE STATIC PATHS - Using the helper
// ============================================================
export async function generateStaticParams() {
  return generatePostStaticParams();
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
    
    const [categorySlug, tagSlug, postSlug] = slug || ['', '', ''];
    
    console.log(`📝 Generating metadata for post: /${locale}/${siteSlug}/${slug?.join('/')}`);
    
    const siteData = await getSiteDataForSite(siteSlug);
    const supportedLocales = await getLocales();
    const localeArray = Array.isArray(supportedLocales) ? supportedLocales : ['en'];
    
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
  
  const [categorySlug, tagSlug, postSlug] = slug || ['', '', ''];
  
  console.log(`🔄 Rendering post: /${locale}/${siteSlug}/${slug?.join('/')}`);
  
  if (!postSlug) {
    notFound();
  }
  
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