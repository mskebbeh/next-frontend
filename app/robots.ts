// app/robots.ts
import { MetadataRoute } from 'next';
import { WEBSITE_URL } from '@/api/remoteApi';

// Force static generation
export const dynamic = 'force-static';

export function generateStaticParams() {
  return [{}];
}

export default function robots(): MetadataRoute.Robots {
  const websiteUrl = WEBSITE_URL;
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/dashboard/',
        '/login/',
        '/register/',
        '/_next/',
        '/_static/',
      ],
    },
    sitemap: [
      `${websiteUrl}/sitemap.xml`,
    ],
  };
}