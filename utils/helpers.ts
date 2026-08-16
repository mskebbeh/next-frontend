// utils/helpers.ts
import { API_URL } from '@/api/remoteApi';

export const stripHtml = (html: string): string => {
  if (!html) return '';
  if (typeof window !== 'undefined') {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }
  // Server-side fallback
  return html.replace(/<[^>]*>/g, '');
};

export const getImageUrl = (image: string | null, folder: string = 'post'): string | null => {
  if (!image) return null;
  if (image.startsWith('http') || image.startsWith('//')) return image;
  if (image.startsWith('/storage')) return image;
  return `${API_URL}storage/${folder}/${image}`;
};

export const getGalleryImage = (galleryItem: { name?: string } | null): string | null => {
  if (!galleryItem?.name) return null;
  if (galleryItem.name.startsWith('http') || galleryItem.name.startsWith('//')) return galleryItem.name;
  if (galleryItem.name.startsWith('/storage')) return galleryItem.name;
  return `${API_URL}storage/post/gallery/${galleryItem.name}`;
};

export const getCategoryImage = (category: any): string | null => {
  if (!category?.image) return null;
  if (category.image.startsWith('http') || category.image.startsWith('//')) return category.image;
  if (category.image.startsWith('/storage')) return category.image;
  return `${API_URL}storage/category/thumb/${category.image}`;
};

export const getCategoryBanner = (category: any): string | null => {
  if (!category?.banner) return null;
  if (category.banner.startsWith('http') || category.banner.startsWith('//')) return category.banner;
  if (category.banner.startsWith('/storage')) return category.banner;
  return `${API_URL}storage/category/banner/${category.banner}`;
};

export const getCategoryColor = (category: any, defaultColor: string = '#0562d2'): string => {
  if (!category) return defaultColor;
  return category.color || category.category_color || defaultColor;
};

export const getCategoryName = (post: any): string => {
  return post.categories?.[0]?.name || post.categoryName || '';
};

export const getCategorySlug = (post: any): string => {
  return post.categories?.[0]?.slug || post.categorySlug || '';
};

export const getTagName = (post: any): string => {
  return post.tags?.[0]?.name || '';
};

export const getTagSlug = (post: any): string => {
  return post.tags?.[0]?.slug || '';
};

export const hasTechnicalSpecs = (post: any): boolean => {
  return post?.technical_specs?.length > 0;
};

export const formatPostTitle = (title: string): { mainTitle: string; subtitle: string } => {
  if (!title) return { mainTitle: '', subtitle: '' };
  
  const upperTitle = title.toUpperCase();
  
  if (upperTitle.startsWith('MERCEDES BENZ')) {
    const mainTitle = 'MERCEDES BENZ';
    const subtitle = upperTitle.substring('MERCEDES BENZ'.length).trim();
    return { mainTitle, subtitle };
  }
  
  const words = upperTitle.split(' ');
  const mainTitle = words[0] || '';
  const subtitle = words.slice(1).join(' ');
  return { mainTitle, subtitle };
};

export const formatViewCount = (views: number): string => {
  if (!views) return '0';
  if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
  if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
  return views.toString();
};

export const formatDate = (dateString: string, locale: string = 'en-US'): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatCurrency = (value: number | null | undefined): string => {
  if (!value && value !== 0) return 'Price not available';
  return `GMD ${Number(value).toLocaleString()}`;
};

export const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Get the plural suffix for a count
 * @param count - The number to check
 * @returns 's' if count !== 1, otherwise ''
 * @example
 * getPluralSuffix(1) // ''
 * getPluralSuffix(2) // 's'
 * getPluralSuffix(0) // 's'
 */
export const getPluralSuffix = (count: number): string => {
  return count !== 1 ? 's' : '';
};