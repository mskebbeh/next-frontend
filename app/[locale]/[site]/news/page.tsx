import { Metadata } from 'next';
import NewsClient from './NewsClient';
import { Suspense } from 'react';
import { getSiteDataForSite } from '@/lib/seo';
import { generateSiteStaticParams } from '@/lib/staticParams';
import { generateSitePageMetadata } from '@/lib/pageHelpers';
import { PageLoadingFallback } from '@/lib/loadingComponents';

// ============================================================
// TYPES
// ============================================================
interface NewsPageParams {
  locale: string;
  site: string;
}

interface NewsPageProps {
  params: Promise<NewsPageParams>;
}

// ============================================================
// GENERATE STATIC PATHS
// ============================================================
export async function generateStaticParams() {
  return generateSiteStaticParams();
}

// ============================================================
// GENERATE METADATA
// ============================================================
export async function generateMetadata({ params }: NewsPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  return generateSitePageMetadata({
    params: resolvedParams,
    pageType: 'news'
  });
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function NewsPage({ params }: NewsPageProps) {
  const { locale = 'en', site: siteSlug = 'default' } = await params;
  
  console.log(`📄 Rendering News Page for: ${siteSlug} (${locale})`);
  
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PageLoadingFallback message="Loading news page..." />}>
      <NewsClient 
        siteSlug={siteSlug}
        locale={locale}
        initialSiteData={siteData}
        pageType="news"
      />
    </Suspense>
  );
}