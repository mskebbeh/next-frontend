import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Post, CategoryGroup, FilterOptions } from '@/types';
import { APP_CONFIG } from '@/utils/constants';

interface UseCategoryFilterProps {
  categories: CategoryGroup[];
  allPosts: Post[];
  initialCategoryId?: string | number;
  postsPerPage?: number;
  searchParams?: URLSearchParams;
}

export function useCategoryFilter({
  categories,
  allPosts,
  initialCategoryId = 'all',
  postsPerPage = APP_CONFIG.POSTS_PER_PAGE,
  searchParams,
}: UseCategoryFilterProps) {
  // Track if we've initialized from URL params
  const isInitializedRef = useRef(false);
  const isUserActionRef = useRef(false);
  const prevCategoryIdRef = useRef<string | number>(initialCategoryId);

  // Get category from URL params
  const getCategoryFromParams = useCallback((): string | number => {
    if (!searchParams) return initialCategoryId;
    
    const categoryParam = searchParams.get('category');
    const tagParam = searchParams.get('tag');
    
    // Log for debugging
    if (process.env.NODE_ENV === 'development') {
      console.log('🔍 getCategoryFromParams:', { categoryParam, tagParam, categoriesCount: categories.length });
    }
    
    // First check for category param
    if (categoryParam && categories.length > 0) {
      const foundCategory = categories.find(
        item => 
          item.category.slug?.toLowerCase() === categoryParam.toLowerCase() ||
          item.category.id === parseInt(categoryParam) ||
          item.category.name?.toLowerCase() === categoryParam.toLowerCase()
      );
      if (foundCategory) {
        if (process.env.NODE_ENV === 'development') {
          console.log('✅ Found category by slug:', foundCategory.category.name, foundCategory.category.id);
        }
        return foundCategory.category.id;
      }
    }
    
    // Then check for tag param
    if (tagParam && allPosts.length > 0) {
      // Find a post that has this tag
      for (const post of allPosts) {
        if (post.tags && post.tags.length > 0) {
          const foundTag = post.tags.find(
            t => 
              t.slug?.toLowerCase() === tagParam.toLowerCase() ||
              t.name?.toLowerCase() === tagParam.replace(/-/g, ' ').toLowerCase()
          );
          if (foundTag) {
            if (process.env.NODE_ENV === 'development') {
              console.log('🏷️ Found tag:', foundTag.name, 'in category:', post.categoryId);
            }
            // Return the category ID of the post that has this tag
            return post.categoryId || 'all';
          }
        }
      }
    }
    
    return initialCategoryId;
  }, [searchParams, categories, allPosts, initialCategoryId]);

  // State - Initialize from URL params
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | number>(() => {
    const initial = getCategoryFromParams();
    prevCategoryIdRef.current = initial;
    if (process.env.NODE_ENV === 'development') {
      console.log('🏁 Initial category ID:', initial);
    }
    return initial;
  });
  
  const [filters, setFilters] = useState<Record<string, any>>(() => {
    const initialFilters: Record<string, any> = {};
    
    if (searchParams) {
      const tagParam = searchParams.get('tag');
      if (tagParam && allPosts.length > 0) {
        // Find the tag ID
        for (const post of allPosts) {
          if (post.tags && post.tags.length > 0) {
            const foundTag = post.tags.find(
              t => 
                t.slug?.toLowerCase() === tagParam.toLowerCase() ||
                t.name?.toLowerCase() === tagParam.replace(/-/g, ' ').toLowerCase()
            );
            if (foundTag) {
              initialFilters['all'] = {
                tags: [foundTag.id],
              };
              if (process.env.NODE_ENV === 'development') {
                console.log('🏷️ Initial tag filter set:', foundTag.name);
              }
              break;
            }
          }
        }
      }
    }
    
    return initialFilters;
  });
  
  const [searchQuery, setSearchQuery] = useState(() => {
    return searchParams?.get('search') || '';
  });
  
  const [currentPage, setCurrentPage] = useState(1);

  // FORCE sync with URL params - runs on every change
  useEffect(() => {
    if (!searchParams) return;
    
    // Skip if this is a user action (they clicked something)
    if (isUserActionRef.current) {
      if (process.env.NODE_ENV === 'development') {
        console.log('⏭️ Skipping URL sync - user action in progress');
      }
      isUserActionRef.current = false;
      return;
    }
    
    const categoryParam = searchParams.get('category');
    const tagParam = searchParams.get('tag');
    
    if (process.env.NODE_ENV === 'development') {
      console.log('🔄 URL sync effect running:', { categoryParam, tagParam, currentCategory: selectedCategoryId });
    }
    
    let newCategoryId = selectedCategoryId;
    let shouldUpdate = false;
    
    // Check for category param
    if (categoryParam && categories.length > 0) {
      const foundCategory = categories.find(
        item => 
          item.category.slug?.toLowerCase() === categoryParam.toLowerCase() ||
          item.category.id === parseInt(categoryParam) ||
          item.category.name?.toLowerCase() === categoryParam.toLowerCase()
      );
      if (foundCategory && foundCategory.category.id !== selectedCategoryId) {
        newCategoryId = foundCategory.category.id;
        shouldUpdate = true;
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 Updating category from URL:', foundCategory.category.name);
        }
      }
    }
    
    // Check for tag param if no category was found
    if (!shouldUpdate && tagParam && allPosts.length > 0) {
      for (const post of allPosts) {
        if (post.tags && post.tags.length > 0) {
          const foundTag = post.tags.find(
            t => 
              t.slug?.toLowerCase() === tagParam.toLowerCase() ||
              t.name?.toLowerCase() === tagParam.replace(/-/g, ' ').toLowerCase()
          );
          if (foundTag) {
            // Update filters with the tag
            setFilters(prev => {
              const categoryId = post.categoryId || 'all';
              const currentTags = prev[categoryId]?.tags || [];
              if (!currentTags.includes(foundTag.id)) {
                if (process.env.NODE_ENV === 'development') {
                  console.log('🔄 Setting tag filter:', foundTag.name);
                }
                return {
                  ...prev,
                  [categoryId]: {
                    ...prev[categoryId],
                    tags: [foundTag.id],
                  },
                };
              }
              return prev;
            });
            
            // If we have a category ID for this post, update category too
            if (post.categoryId && post.categoryId !== selectedCategoryId) {
              newCategoryId = post.categoryId;
              shouldUpdate = true;
            }
            break;
          }
        }
      }
    }
    
    // Update category if needed
    if (shouldUpdate && newCategoryId !== selectedCategoryId) {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Setting category from URL sync:', newCategoryId);
      }
      setSelectedCategoryId(newCategoryId);
      prevCategoryIdRef.current = newCategoryId;
      setCurrentPage(1);
    }
    
    // Handle search param
    const searchParam = searchParams.get('search');
    if (searchParam !== null && searchParam !== '') {
      setSearchQuery(searchParam);
    }
    
    // Mark as initialized
    isInitializedRef.current = true;
    
  }, [searchParams, categories, allPosts, selectedCategoryId]);

  // Effect to reset page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategoryId]);

  // Derived state
  const isAllSelected = selectedCategoryId === 'all';
  const selectedCategoryData = isAllSelected ? null : categories.find(
    item => item.category.id === selectedCategoryId
  );
  const selectedCategory = isAllSelected ? { id: 'all', name: 'All Categories' } : selectedCategoryData?.category || null;

  // Handlers
  const handleFilterChange = useCallback((categoryId: string | number, filterType: string, value: any) => {
    isUserActionRef.current = true;
    setFilters((prev: Record<string, any>) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        [filterType]: value,
      },
    }));
    setCurrentPage(1);
  }, []);

  const clearFilters = useCallback((categoryId: string | number) => {
    isUserActionRef.current = true;
    setFilters((prev: Record<string, any>) => ({
      ...prev,
      [categoryId]: {},
    }));
    setCurrentPage(1);
  }, []);

  const clearAllFilters = useCallback(() => {
    isUserActionRef.current = true;
    setFilters({});
    setSearchQuery('');
    setCurrentPage(1);
  }, []);

// In useCategoryFilter.ts - update handleCategoryChange

const handleCategoryChange = useCallback((categoryId: string | number) => {
  // Mark as user action to prevent URL sync from overriding
  isUserActionRef.current = true;
  
  if (process.env.NODE_ENV === 'development') {
    console.log('📂 User changed category to:', categoryId);
  }
  
  setSelectedCategoryId(categoryId);
  prevCategoryIdRef.current = categoryId;
  setSearchQuery('');
  setCurrentPage(1);
  
  // Clear ALL filters when changing categories
  // This prevents filters from one category affecting the view of another
  setFilters({});
}, []);

  // Filter posts
  const getFilteredPosts = useCallback((posts: Post[], categoryId: string | number) => {
    const categoryFilters = filters[categoryId] || {};
    const searchLower = searchQuery.toLowerCase();
    
    return posts.filter((post: Post) => {
      // Search filter
      if (searchQuery) {
        const matchesSearch = 
          post.title?.toLowerCase().includes(searchLower) ||
          post.body?.toLowerCase().includes(searchLower) ||
          post.location?.toLowerCase().includes(searchLower) ||
          post.categoryName?.toLowerCase().includes(searchLower) ||
          post.tags?.some(tag => tag.name.toLowerCase().includes(searchLower));
        if (!matchesSearch) return false;
      }

      // Tags filter
      if (categoryFilters.tags?.length > 0) {
        const postTagIds = new Set(post.tags?.map(t => t.id) || []);
        const hasMatchingTag = categoryFilters.tags.some((tagId: number) => postTagIds.has(tagId));
        if (!hasMatchingTag) {
          return false;
        }
      }

      // Location filter
      if (categoryFilters.location && post.location !== categoryFilters.location) {
        return false;
      }

      // Area filter
      if (categoryFilters.area) {
        const filterArea = String(categoryFilters.area).trim();
        const postArea = post.area !== null && post.area !== undefined 
          ? String(post.area).trim() 
          : null;
        
        if (postArea !== filterArea) {
          return false;
        }
      }

      // Price range filter
      if (categoryFilters.priceRange) {
        const { min, max } = categoryFilters.priceRange;
        const price = post.price !== null && post.price !== undefined 
          ? (typeof post.price === 'string' ? parseFloat(post.price) : post.price)
          : null;
        
        if (price === null || isNaN(price)) {
          if (min !== null || max !== null) return false;
          return true;
        }
        if (min !== null && min !== undefined && min !== '') {
          if (price < min) return false;
        }
        if (max !== null && max !== undefined && max !== '') {
          if (price > max) return false;
        }
      }

      // Bedrooms filter
      if (categoryFilters.bedrooms) {
        const filterBedrooms = Number(categoryFilters.bedrooms);
        const postBedrooms = post.bedrooms !== null && post.bedrooms !== undefined 
          ? Number(post.bedrooms) 
          : null;
        if (postBedrooms !== filterBedrooms) {
          return false;
        }
      }

      // Bathrooms filter
      if (categoryFilters.bathrooms) {
        const filterBathrooms = Number(categoryFilters.bathrooms);
        const postBathrooms = post.bathrooms !== null && post.bathrooms !== undefined 
          ? Number(post.bathrooms) 
          : null;
        if (postBathrooms !== filterBathrooms) {
          return false;
        }
      }

      return true;
    });
  }, [filters, searchQuery]);

  // Memoized filter options
  const filterOptions = useMemo((): FilterOptions => {
    const isAll = selectedCategoryId === 'all';
    const categoryData = isAll ? null : categories.find(
      item => item.category.id === selectedCategoryId
    );
    const posts = isAll ? allPosts : (categoryData?.posts || []);
    
    const tagMap = new Map<number, { id: number; name: string; count: number }>();
    const locationMap = new Map<string, number>();
    const areaMap = new Map<string, number>();
    const bedMap = new Map<number, number>();
    const bathMap = new Map<number, number>();
    let min: number | null = null, max: number | null = null;

    posts.forEach((post: Post) => {
      // Tags
      post.tags?.forEach(tag => {
        const existing = tagMap.get(tag.id);
        if (existing) {
          existing.count += 1;
        } else {
          tagMap.set(tag.id, { ...tag, count: 1 });
        }
      });
      
      // Location
      if (post.location) {
        locationMap.set(post.location, (locationMap.get(post.location) || 0) + 1);
      }
      
      // Area
      if (post.area && String(post.area).trim() !== '') {
        const areaKey = String(post.area).trim();
        areaMap.set(areaKey, (areaMap.get(areaKey) || 0) + 1);
      }
      
      // Bedrooms
      if (post.bedrooms !== null && post.bedrooms !== undefined) {
        const bedrooms = Number(post.bedrooms);
        if (!isNaN(bedrooms)) {
          bedMap.set(bedrooms, (bedMap.get(bedrooms) || 0) + 1);
        }
      }
      
      // Bathrooms
      if (post.bathrooms !== null && post.bathrooms !== undefined) {
        const bathrooms = Number(post.bathrooms);
        if (!isNaN(bathrooms)) {
          bathMap.set(bathrooms, (bathMap.get(bathrooms) || 0) + 1);
        }
      }
      
      // Price
      if (post.price !== null && post.price !== undefined) {
        const price = typeof post.price === 'string' ? parseFloat(post.price) : post.price;
        if (!isNaN(price) && price > 0) {
          if (min === null || price < min) min = price;
          if (max === null || price > max) max = price;
        }
      }
    });

    return {
      tags: Array.from(tagMap.values()),
      locations: Array.from(locationMap.entries()).map(([name, count]) => ({ name, count })),
      areas: Array.from(areaMap.entries()).map(([name, count]) => ({ name, count })),
      bedrooms: Array.from(bedMap.entries()).map(([value, count]) => ({ value, count })),
      bathrooms: Array.from(bathMap.entries()).map(([value, count]) => ({ value, count })),
      price_range: { min, max },
    };
  }, [allPosts, categories, selectedCategoryId]);

  // Memoized filtered results
  const { filteredPosts, totalPages, currentPosts, hasActiveFilters } = useMemo(() => {
    const isAll = selectedCategoryId === 'all';
    const categoryData = isAll ? null : categories.find(
      item => item.category.id === selectedCategoryId
    );
    
    let posts: Post[] = [];
    if (isAll) {
      posts = allPosts;
    } else if (categoryData) {
      const category = categoryData.category;
      posts = (categoryData.posts || []).map((post: Post) => ({
        ...post,
        categoryName: category.name || post.categoryName,
        categorySlug: category.slug || post.categorySlug,
        categoryId: category.id || post.categoryId,
        _category: category || post._category,
        categories: post.categories || [{
          id: category.id,
          name: category.name,
          slug: category.slug,
        }],
      }));
    }
    
    const filtered = getFilteredPosts(posts, selectedCategoryId);
    const total = Math.ceil(filtered.length / postsPerPage);
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const current = filtered.slice(startIndex, endIndex);
    
    const hasFilters = selectedCategoryId && 
      filters[selectedCategoryId] && 
      Object.keys(filters[selectedCategoryId]).length > 0;

    return {
      filteredPosts: filtered,
      totalPages: total || 1,
      currentPosts: current,
      hasActiveFilters: hasFilters,
    };
  }, [allPosts, categories, selectedCategoryId, filters, currentPage, getFilteredPosts, postsPerPage]);

  // Return
  return {
    selectedCategoryId,
    selectedCategory,
    isAllSelected,
    filters,
    searchQuery,
    currentPage,
    filterOptions,
    filteredPosts,
    totalPages,
    currentPosts,
    hasActiveFilters,
    setSelectedCategoryId: handleCategoryChange,
    setSearchQuery,
    setCurrentPage,
    handleFilterChange,
    clearFilters,
    clearAllFilters,
    handleCategoryChange,
  };
}