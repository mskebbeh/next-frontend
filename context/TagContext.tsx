// app/context/TagContext.tsx
'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';

export interface TagData {
  id: number | string;
  slug: string;
  name: string;
  description?: string;
  count?: number;
}

interface TagContextType {
  selectedTag: TagData | null;
  setSelectedTag: (tag: TagData | null) => void;
  clearSelectedTag: () => void;
  isTagSelected: boolean;
  selectedTagId: string | number | null;
}

const TagContext = createContext<TagContextType | undefined>(undefined);

export function TagProvider({ children }: { children: ReactNode }) {
  const [selectedTag, setSelectedTag] = useState<TagData | null>(null);

  const clearSelectedTag = useCallback(() => {
    setSelectedTag(null);
  }, []);

  // Memoize derived values
  const isTagSelected = useMemo(() => selectedTag !== null, [selectedTag]);
  const selectedTagId = useMemo(() => selectedTag?.id || null, [selectedTag]);

  // Optional: Persist selected tag to sessionStorage to survive page refreshes
  useEffect(() => {
    // Restore from sessionStorage on mount
    if (typeof window !== 'undefined') {
      try {
        const saved = sessionStorage.getItem('selectedTag');
        if (saved) {
          const parsed = JSON.parse(saved);
          setSelectedTag(parsed);
        }
      } catch (error) {
        // Ignore errors
      }
    }
  }, []);

  // Save to sessionStorage when selectedTag changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        if (selectedTag) {
          sessionStorage.setItem('selectedTag', JSON.stringify(selectedTag));
        } else {
          sessionStorage.removeItem('selectedTag');
        }
      } catch (error) {
        // Ignore errors
      }
    }
  }, [selectedTag]);

  const value = useMemo(() => ({
    selectedTag,
    setSelectedTag,
    clearSelectedTag,
    isTagSelected,
    selectedTagId,
  }), [selectedTag, setSelectedTag, clearSelectedTag, isTagSelected, selectedTagId]);

  return (
    <TagContext.Provider value={value}>
      {children}
    </TagContext.Provider>
  );
}

export function useTag() {
  const context = useContext(TagContext);
  if (context === undefined) {
    throw new Error('useTag must be used within a TagProvider');
  }
  return context;
}

// Helper hooks for common use cases
export function useSelectedTagId(): string | number | null {
  const { selectedTagId } = useTag();
  return selectedTagId;
}

export function useIsTagSelected(): boolean {
  const { isTagSelected } = useTag();
  return isTagSelected;
}

export function useSelectedTagData(): TagData | null {
  const { selectedTag } = useTag();
  return selectedTag;
}