// app/[locale]/[site]/about/page.tsx

import { Metadata } from 'next';
import AboutClient from './AboutClient';
import { Suspense } from 'react';
import { getSiteDataForSite } from '@/lib/seo';
import { generateSiteStaticParams } from '@/lib/staticParams';
import { generateSitePageMetadata } from '@/lib/pageHelpers';
import { PageLoadingFallback } from '@/lib/loadingComponents';

// ============================================================
// TYPES
// ============================================================
interface AboutPageParams {
  locale: string;
  site: string;
}

interface AboutPageProps {
  params: Promise<AboutPageParams>;
}

// ============================================================
// STATIC EXPORT CONFIG
// ============================================================
export const dynamic = 'force-static';
export const revalidate = false;

// ============================================================
// GENERATE STATIC PATHS
// ============================================================
export async function generateStaticParams() {
  return generateSiteStaticParams();
}

// ============================================================
// GENERATE METADATA
// ============================================================
export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  return generateSitePageMetadata({
    params: resolvedParams,
    pageType: 'about'
  });
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function AboutPage({ params }: AboutPageProps) {
  const { locale = 'en', site: siteSlug = 'default' } = await params;
  
  console.log(`📄 Rendering About Page for: ${siteSlug} (${locale})`);
  
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PageLoadingFallback message="Loading about page..." />}>
      <AboutClient 
        siteSlug={siteSlug}
        locale={locale}
        initialSiteData={siteData}
        pageType="about"
      />
    </Suspense>
  );
}