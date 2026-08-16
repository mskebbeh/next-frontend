import { Category } from '@/types';
import { APP_CONFIG } from '@/utils/constants';
import { API_URL } from '@/api/remoteApi'; // Adjust the import path as needed

export const hasValidColor = (category: Category | null | undefined): boolean => {
  if (!category) return false;
  const color = category.color || category.category_color;
  return !!(color && color.trim() !== '' && color !== 'null' && color !== 'undefined');
};

export const getCategoryColorWithFallback = (
  category: Category | null | undefined, 
  defaultColor: string = APP_CONFIG.PRIMARY_COLOR
): string => {
  if (!category) return defaultColor;
  const color = category.color || category.category_color || defaultColor;
  if (!color || color.trim() === '' || color === 'null' || color === 'undefined') {
    return defaultColor;
  }
  return color;
};

export const shouldUseThemeStyling = (category: Category | null | undefined): boolean => {
  if (!category) return true;
  return !hasValidColor(category);
};

export const getCategoryDisplayName = (categoryName: string): string => {
  return categoryName === 'All' ? 'All' : categoryName.toUpperCase();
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