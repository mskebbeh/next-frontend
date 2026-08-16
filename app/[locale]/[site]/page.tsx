import { Metadata } from 'next';
import HomeClient from './HomeClient';
import { Suspense } from 'react';
import { getSiteDataForSite } from '@/lib/seo';
import { generateSiteStaticParams } from '@/lib/staticParams';
import { generateSitePageMetadata } from '@/lib/pageHelpers';
import { PageLoadingFallback } from '@/lib/loadingComponents';

// ============================================================
// TYPES
// ============================================================
interface HomePageParams {
  locale: string;
  site: string;
}

interface HomePageProps {
  params: Promise<HomePageParams>;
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
export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const resolvedParams = await params;
  return generateSitePageMetadata({
    params: resolvedParams,
    pageType: 'home'
  });
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function HomePage({ params }: HomePageProps) {
  const { locale = 'en', site: siteSlug = 'default' } = await params;
  
  console.log(`📄 Rendering Home Page for: ${siteSlug} (${locale})`);
  
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PageLoadingFallback message="Loading home page..." />}>
      <HomeClient 
        siteSlug={siteSlug}
        locale={locale}
        initialSiteData={siteData}
        pageType="home"
      />
    </Suspense>
  );
}