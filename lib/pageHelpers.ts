// lib/pageHelpers.ts
import { Metadata } from 'next';
import { 
  createPageMetadata,
  getSiteDataForSite,
  getLocales,
  getDefaultMetadata
} from '@/lib/seo';

// ============================================================
// TYPES
// ============================================================
export type PageType = 'home' | 'about' | 'contact' | 'news' | 'events' | 'listings';

export interface PageMetadataConfig {
  params: { locale: string; site: string };
  pageType: PageType;
  customTitle?: string;
  customDescription?: string;
  customKeywords?: string[];
  customOgTitle?: string;
  customOgDescription?: string;
}

// ============================================================
// SHARED METADATA GENERATION
// ============================================================

/**
 * Generate metadata for site pages (home, about, contact, etc.)
 */
export async function generateSitePageMetadata({
  params,
  pageType,
  customTitle,
  customDescription,
  customKeywords,
  customOgTitle,
  customOgDescription
}: PageMetadataConfig): Promise<Metadata> {
  try {
    const { locale = 'en', site: siteSlug = 'default' } = params;
    
    console.log(`📝 Generating metadata for ${pageType} page: locale=${locale}, site=${siteSlug}`);
    
    const [siteData, supportedLocales] = await Promise.all([
      getSiteDataForSite(siteSlug),
      getLocales(),
    ]);

    const localeArray = Array.isArray(supportedLocales) ? supportedLocales : ['en'];
    const siteName = siteData.siteName || 'Company';
    const subtitle = siteData.subtitle || '';
    
    // Page-specific metadata configurations
    const pageConfigs: Record<PageType, any> = {
      home: {
        title: customTitle || `Home | ${siteName}${subtitle ? ` | ${subtitle}` : ''}`,
        description: customDescription || (siteData as any).homeDescription || siteData.description || `Welcome to ${siteName}, a leading provider of innovative technology solutions.`,
        keywords: customKeywords || [
          'home',
          'technology solutions',
          'software development',
          'IT consulting',
          'digital transformation',
          'innovation',
          'tech company',
          'business solutions',
          'enterprise technology',
          'software platforms',
          'cloud solutions',
          'digital innovation'
        ],
        path: `/${locale}/${siteSlug}`,
        ogType: 'website',
        ogTitle: customOgTitle || 'Home',
        ogDescription: customOgDescription || `Welcome to ${siteName}`
      },
      about: {
        title: customTitle || `About Us | ${siteName}${subtitle ? ` | ${subtitle}` : ''}`,
        description: customDescription || (siteData as any).aboutDescription || siteData.description || `Learn about ${siteName}, a leading provider of innovative technology solutions. Discover our mission to drive digital transformation, our vision for the future, and the values that guide our work.`,
        keywords: customKeywords || [
          'about us',
          'company overview',
          'mission statement',
          'vision',
          'core values',
          'team',
          'technology solutions',
          'innovation',
          'digital transformation',
          'company culture',
          'leadership',
          'excellence'
        ],
        path: `/${locale}/${siteSlug}/about`,
        ogType: 'article',
        ogTitle: customOgTitle || 'About Us',
        ogDescription: customOgDescription || `Learn about ${siteName}`
      },
      contact: {
        title: customTitle || `Contact Us | ${siteName}${subtitle ? ` | ${subtitle}` : ''}`,
        description: customDescription || (siteData as any).contactDescription || siteData.description || `Get in touch with ${siteName} for inquiries, sales, and support. Visit our location, call us, or send an email. We're here to help with all your technology needs.`,
        keywords: customKeywords || [
          'contact us',
          'get in touch',
          'inquiries',
          'sales',
          'support',
          'location',
          'phone number',
          'email address',
          'office hours',
          'visit us',
          'customer service',
          'technology solutions'
        ],
        path: `/${locale}/${siteSlug}/contact`,
        ogType: 'article',
        ogTitle: customOgTitle || 'Contact Us',
        ogDescription: customOgDescription || `Get in touch with ${siteName}`
      },
      news: {
        title: customTitle || `News & Updates | ${siteName}`,
        description: customDescription || `Stay updated with the latest news, announcements, and important updates from ${siteName}. Read our latest stories and articles.`,
        keywords: customKeywords || ['news', 'announcements', 'updates', 'articles', 'stories', siteName],
        path: `/${locale}/${siteSlug}/news`,
        ogType: 'article',
        ogTitle: customOgTitle || 'News & Updates',
        ogDescription: customOgDescription || `Latest news from ${siteName}`
      },
      events: {
        title: customTitle || `Events & Announcements | ${siteName}`,
        description: customDescription || `Stay updated with the latest events, announcements, and important updates from ${siteName}. Join us for upcoming events and activities.`,
        keywords: customKeywords || ['events', 'announcements', 'updates', 'news', 'activities', siteName],
        path: `/${locale}/${siteSlug}/events`,
        ogType: 'article',
        ogTitle: customOgTitle || 'Events & Announcements',
        ogDescription: customOgDescription || `Upcoming events from ${siteName}`
      },
      listings: {
        title: customTitle || `Technology Solutions | ${siteName}${subtitle ? ` - ${subtitle}` : ''} | Listings`,
        description: customDescription || (siteData as any).listingsDescription || siteData.description || `Explore our comprehensive technology solutions and services from ${siteName}. Discover innovative products, software platforms, and IT consulting services designed to transform your business.`,
        keywords: customKeywords || [
          'listings',
          'services',
          'solutions',
          'technology',
          'software',
          'platforms',
          'innovation',
          'digital transformation',
          'IT consulting',
          'tech solutions',
          'business technology',
          'enterprise solutions'
        ],
        path: `/${locale}/${siteSlug}/listings`,
        ogType: 'website',
        ogTitle: customOgTitle || 'Technology Solutions',
        ogDescription: customOgDescription || `Explore solutions from ${siteName}`
      }
    };

    const config = pageConfigs[pageType];
    
    // Merge site keywords with page keywords
    const finalKeywords = Array.isArray(siteData.keywords) 
      ? [...new Set([...siteData.keywords, ...config.keywords])]
      : config.keywords;

    console.log(`✅ Generated ${pageType} metadata: "${config.title}"`);

    return await createPageMetadata({
      title: config.title,
      description: config.description,
      path: config.path,
      locale,
      supportedLocales: localeArray,
      keywords: finalKeywords,
      ogTitle: config.ogTitle,
      ogDescription: config.ogDescription,
      ogUrl: config.path,
      ogSiteName: siteName,
      ogLocale: locale,
      ogType: config.ogType,
      ogImage: siteData.ogImage || siteData.logo || '',
      siteSlug,
    });
    
  } catch (error) {
    console.error(`❌ Error generating ${pageType} page metadata:`, error);
    
    const defaultMetadata = await getDefaultMetadata();
    return {
      ...defaultMetadata,
      title: `${pageType.charAt(0).toUpperCase() + pageType.slice(1)} | Company`,
      description: `Learn more about our ${pageType} page.`,
      robots: {
        index: true,
        follow: true,
      },
    };
  }
}