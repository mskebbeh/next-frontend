// app/context/CategoryContext.tsx
'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect, useRef } from 'react';

export interface CategoryData {
  id: string | number;
  slug: string;
  name: string;
  image?: string;
  color?: string;
  description?: string;
  banner?: string;
  total_posts?: number;
}

interface CategoryContextType {
  selectedCategory: CategoryData | null;
  setSelectedCategory: (category: CategoryData | null) => void;
  clearSelectedCategory: () => void;
  isCategorySelected: boolean;
  selectedCategoryId: string | number | null;
  hasCategory: boolean;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export function CategoryProvider({ children }: { children: ReactNode }) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryData | null>(null);
  const isInitializedRef = useRef(false);

  const clearSelectedCategory = useCallback(() => {
    setSelectedCategory(null);
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('selectedCategory');
      } catch (error) {
        // Ignore
      }
    }
  }, []);

  // Memoize derived values
  const isCategorySelected = useMemo(() => selectedCategory !== null, [selectedCategory]);
  const selectedCategoryId = useMemo(() => selectedCategory?.id || null, [selectedCategory]);
  const hasCategory = useMemo(() => selectedCategory !== null, [selectedCategory]);

  // Restore from sessionStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && !isInitializedRef.current) {
      try {
        const saved = sessionStorage.getItem('selectedCategory');
        if (saved) {
          const parsed = JSON.parse(saved);
          // Validate that the parsed object has the required fields
          if (parsed && parsed.id && parsed.slug && parsed.name) {
            setSelectedCategory(parsed);
            console.log('📂 Restored category from sessionStorage:', parsed.name);
          }
        }
      } catch (error) {
        // Ignore errors
        console.debug('Could not restore category from sessionStorage:', error);
      }
      isInitializedRef.current = true;
    }
  }, []);

  // Save to sessionStorage when selectedCategory changes
  useEffect(() => {
    if (typeof window !== 'undefined' && isInitializedRef.current) {
      try {
        if (selectedCategory) {
          sessionStorage.setItem('selectedCategory', JSON.stringify(selectedCategory));
        } else {
          sessionStorage.removeItem('selectedCategory');
        }
      } catch (error) {
        // Ignore errors
        console.debug('Could not save category to sessionStorage:', error);
      }
    }
  }, [selectedCategory]);

  const value = useMemo(() => ({
    selectedCategory,
    setSelectedCategory,
    clearSelectedCategory,
    isCategorySelected,
    selectedCategoryId,
    hasCategory,
  }), [selectedCategory, setSelectedCategory, clearSelectedCategory, isCategorySelected, selectedCategoryId, hasCategory]);

  return (
    <CategoryContext.Provider value={value}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategory() {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategory must be used within a CategoryProvider');
  }
  return context;
}

// Helper hooks for common use cases
export function useSelectedCategoryId(): string | number | null {
  const { selectedCategoryId } = useCategory();
  return selectedCategoryId;
}

export function useIsCategorySelected(): boolean {
  const { isCategorySelected } = useCategory();
  return isCategorySelected;
}

export function useSelectedCategoryData(): CategoryData | null {
  const { selectedCategory } = useCategory();
  return selectedCategory;
}

// Helper to check if a specific category is selected
export function useIsCategorySelectedById(categoryId: string | number): boolean {
  const { selectedCategoryId } = useCategory();
  return selectedCategoryId === categoryId;
}

// Helper to get the category name if selected
export function useSelectedCategoryName(): string | null {
  const { selectedCategory } = useCategory();
  return selectedCategory?.name || null;
}

// Helper to get the category slug if selected
export function useSelectedCategorySlug(): string | null {
  const { selectedCategory } = useCategory();
  return selectedCategory?.slug || null;
}

// Helper to check if a category matches the selected one
export function useIsCategoryMatch(categoryId: string | number): boolean {
  const { selectedCategoryId } = useCategory();
  return selectedCategoryId === categoryId;
}

// Helper to clear category with callback
export function useClearCategory() {
  const { clearSelectedCategory } = useCategory();
  return clearSelectedCategory;
}