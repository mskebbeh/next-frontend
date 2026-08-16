import { Metadata } from 'next';
import ContactClient from './ContactClient';
import { Suspense } from 'react';
import { getSiteDataForSite } from '@/lib/seo';
import { generateSiteStaticParams } from '@/lib/staticParams';
import { generateSitePageMetadata } from '@/lib/pageHelpers';
import { PageLoadingFallback } from '@/lib/loadingComponents';

// ============================================================
// TYPES
// ============================================================
interface ContactPageParams {
  locale: string;
  site: string;
}

interface ContactPageProps {
  params: Promise<ContactPageParams>;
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
export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  return generateSitePageMetadata({
    params: resolvedParams,
    pageType: 'contact'
  });
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function ContactPage({ params }: ContactPageProps) {
  const { locale = 'en', site: siteSlug = 'default' } = await params;
  
  console.log(`📄 Rendering Contact Page for: ${siteSlug} (${locale})`);
  
  const siteData = await getSiteDataForSite(siteSlug);
  
  return (
    <Suspense fallback={<PageLoadingFallback message="Loading contact page..." />}>
      <ContactClient 
        siteSlug={siteSlug}
        locale={locale}
        initialSiteData={siteData}
        pageType="contact"
      />
    </Suspense>
  );
}