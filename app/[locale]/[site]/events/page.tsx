import { Metadata } from 'next';
import EventsClient from './EventsClient';
import { Suspense } from 'react';
import { getSiteDataForSite } from '@/lib/seo';
import { generateSiteStaticParams } from '@/lib/staticParams';
import { generateSitePageMetadata } from '@/lib/pageHelpers';
import { PageLoadingFallback } from '@/lib/loadingComponents';

// ============================================================
// TYPES
// ============================================================
interface EventsPageParams {
  locale: string;
  site: string;
}

interface EventsPageProps {
  params: Promise<EventsPageParams>;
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
export async function generateMetadata({ params }: EventsPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  return generateSitePageMetadata({
    params: resolvedParams,
    pageType: 'events'
  });
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function EventsPage({ params }: EventsPageProps) {
  const { locale = 'en', site: siteSlug = 'default' } = await params;
  
  console.log(`📄 Rendering Events Page for: ${siteSlug} (${locale})`);
  
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PageLoadingFallback message="Loading events page..." />}>
      <EventsClient 
        siteSlug={siteSlug}
        locale={locale}
        initialSiteData={siteData}
        pageType="events"
      />
    </Suspense>
  );
}