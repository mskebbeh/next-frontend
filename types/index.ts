// types/index.ts

export interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  color?: string;
  banner?: string;
  posts?: Post[];
  filters?: any;
  total_posts?: number;
  category_color?: string;
  site_slug?: string; // ✅ Add site_slug for category
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  body: string;
  image?: string;
  price?: number;
  view_count?: number;
  is_featured?: boolean;
  location?: string;
  area?: string;
  bedrooms?: number;
  bathrooms?: number;
  created_at?: string;
  updated_at?: string;
  categoryName?: string;
  categoryId?: number;
  categorySlug?: string;
  tags?: { id: number; name: string; slug?: string }[];
  categories?: { id: number; name: string; slug?: string }[];
  technical_specs?: any[];
  amenities?: any[];
  gallery?: { name?: string }[];
  _category?: any;
  user?: {
    id: number;
    name: string;
    email?: string;
    avatar?: string;
    phone?: string;
  };
  // ✅ New fields from API
  full_link?: string;
  category_slug?: string;
  tag_slug?: string;
  category_name?: string;
  tag_name?: string;
  site_slug?: string; // ✅ Add site_slug for post
  site?: {
    id: number;
    site_name: string;
    site_slug?: string;
    navigation?: string;
  }; // ✅ Add site object for post
}

export interface Tag {
  id: number;
  name: string;
  slug?: string;
  site_slug?: string; // ✅ Add site_slug for tag
}

export interface TechnicalSpec {
  id?: number;
  name?: string;
  value?: string;
  category_name?: string;
  items?: TechnicalSpec[];
}

export interface Amenity {
  id: number;
  name: string;
}

export interface GalleryItem {
  name?: string;
}

export interface CategoryGroup {
  category: Category;
  posts: Post[];
  filters?: FilterOptions;
}

export interface FilterOptions {
  tags: { id: number; name: string; count: number }[];
  locations: { name: string; count: number }[];
  areas: { name: string; count: number }[];
  bedrooms: { value: number; count: number }[];
  bathrooms: { value: number; count: number }[];
  price_range: { min: number | null; max: number | null };
}

export interface Slider {
  id: number | string;
  title: string;
  description: string;
  image: string;
  link?: string;
  order?: number;
  site?: string;
  locale?: string;
  post_id?: number | null;
  site_slug?: string; // ✅ Add site_slug for slider
  category_slug?: string; // ✅ Add category_slug for slider
  tag_slug?: string; // ✅ Add tag_slug for slider
  post_slug?: string; // ✅ Add post_slug for slider
  category_name?: string;
  tag_name?: string;
}

export interface Theme {
  isDarkMode: boolean;
  textMain: string;
  textSub: string;
  bodyBg: string;
  borderLine: string;
  cardBg: string;
  categoryColor: string;
  siteColor: string;
  selectedCategory: number | string | null;
  setCategoryColor: (color: string) => void;
  setSelectedCategory: (id: number | string | null) => void;
}

export interface ErrorState {
  hasError: boolean;
  error: Error | null;
  errorType: 'network' | 'server' | 'data' | 'unknown' | null;
}

export interface TabItem {
  id: string;
  label: string;
  icon: string;
  count: number;
}

// ✅ Add Site interface
export interface Site {
  id: number;
  site_name: string;
  site_slug?: string;
  slug?: string;
  is_active: number | boolean;
  is_default: number | boolean;
  site_color?: string;
  navigation?: string;
}

// ✅ Add Pagination interface
export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

// ✅ Add ApiResponse interface
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// ✅ Add MenuItem interface
export interface MenuItem {
  id: number;
  label: string;
  path: string;
  icon?: string;
  children?: MenuItem[];
}

// ✅ Add Breadcrumb interface
export interface Breadcrumb {
  label: string;
  path: string;
  isActive?: boolean;
}