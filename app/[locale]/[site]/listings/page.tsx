import { Metadata } from 'next';
import ListingsClient from './ListingsClient';
import { Suspense } from 'react';
import { getSiteDataForSite } from '@/lib/seo';
import { generateSiteStaticParams } from '@/lib/staticParams';
import { generateSitePageMetadata } from '@/lib/pageHelpers';
import { PageLoadingFallback } from '@/lib/loadingComponents';

// ============================================================
// TYPES
// ============================================================
interface ListingsPageParams {
  locale: string;
  site: string;
}

interface ListingsPageProps {
  params: Promise<ListingsPageParams>;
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
export async function generateMetadata({ params }: ListingsPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  return generateSitePageMetadata({
    params: resolvedParams,
    pageType: 'listings'
  });
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function ListingsPage({ params }: ListingsPageProps) {
  const { locale = 'en', site: siteSlug = 'default' } = await params;
  
  console.log(`📄 Rendering Listings Page for: ${siteSlug} (${locale})`);
  
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PageLoadingFallback message="Loading listings page..." />}>
      <ListingsClient 
        siteSlug={siteSlug}
        locale={locale}
        initialSiteData={siteData}
        pageType="listings"
      />
    </Suspense>
  );
}