// app/sitemap.ts
import { MetadataRoute } from 'next';
import { remoteApi, WEBSITE_URL } from '@/api/remoteApi';
import { getSupportedLocales, getDefaultLocale } from '@/lib/locales';

// Cache for API responses
const cache = new Map();
const CACHE_DURATION = 3600000; // 1 hour

async function getCachedData<T>(
  key: string, 
  fetchFn: () => Promise<T>
): Promise<T> {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  
  const data = await fetchFn();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}

export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour

export async function generateStaticParams() {
  return [{}];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || WEBSITE_URL;
  
  // Get all supported locales
  const locales = await getSupportedLocales();
  const defaultLocale = await getDefaultLocale();
  const availableLocales = locales.length > 0 ? locales : [defaultLocale || 'en'];
  
  const allPages: MetadataRoute.Sitemap = [];
  
  // Fetch all content in parallel with caching
  const fetchPromises = availableLocales.map(async (locale) => {
    const [posts, about] = await Promise.all([
      getCachedData(`posts_${locale}`, () => remoteApi.getAllPosts(locale)),
      getCachedData(`about_${locale}`, () => remoteApi.getSettingsData(locale)),
    ]);
    
    return { locale, posts, about };
  });
  
  const allData = await Promise.all(fetchPromises);
  
  // Define route types with their configuration
  const routeConfigs = {
    static: [
      { path: '', priority: 1.0, frequency: 'daily' as const },
      { path: '/about', priority: 0.8, frequency: 'monthly' as const },
      { path: '/contact', priority: 0.8, frequency: 'monthly' as const },
      { path: '/listings', priority: 0.9, frequency: 'daily' as const },
    ],
    post: { frequency: 'weekly' as const, priority: 0.6 },
  };
  
  // Generate all pages
  for (const { locale, posts, about } of allData) {
    // Static pages
    for (const route of routeConfigs.static) {
      allPages.push({
        url: `${baseUrl}/${locale}${route.path}`,
        lastModified: new Date(),
        changeFrequency: route.frequency,
        priority: route.priority,
      });
    }
    
    // ✅ Blog posts - Use full_link from the API
    if (Array.isArray(posts) && posts.length > 0) {
      for (const categoryData of posts) {
        if (categoryData.posts && Array.isArray(categoryData.posts)) {
          for (const post of categoryData.posts) {
            if (!post.slug) continue;
            
            // ✅ Use full_link if available, otherwise build the URL
            let postUrl;
            if (post.full_link) {
              // Use the full_link from the API
              postUrl = `${baseUrl}${post.full_link}`;
            } else {
              // Fallback: build the URL manually
              const categorySlug = categoryData.category?.slug || 'uncategorized';
              const tagSlug = post.tags?.[0]?.slug || 'uncategorized';
              postUrl = `${baseUrl}/${locale}/${categorySlug}/${tagSlug}/${post.slug}`;
            }
            
            allPages.push({
              url: postUrl,
              lastModified: new Date(post.updated_at || post.created_at || Date.now()),
              changeFrequency: routeConfigs.post.frequency,
              priority: routeConfigs.post.priority,
            });
          }
        }
      }
    }
  }
  
  // Add root URL
  allPages.push({
    url: baseUrl,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 1.0,
  });
  
  // Remove duplicates
  const uniquePages = Array.from(
    new Map(allPages.map(item => [item.url, item])).values()
  );
  
  console.log(`✅ Sitemap generated with ${uniquePages.length} URLs`);
  
  return uniquePages;
}