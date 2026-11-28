import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface Bookmark {
  schemeId: string;
  createdAt: string;
  notes?: string;
}

interface BookmarkContextType {
  bookmarks: Bookmark[];
  isBookmarked: (schemeId: string) => boolean;
  addBookmark: (schemeId: string, notes?: string) => void;
  removeBookmark: (schemeId: string) => void;
  updateBookmarkNotes: (schemeId: string, notes: string) => void;
  getBookmarkCount: () => number;
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  // Load bookmarks when user changes
  useEffect(() => {
    if (user) {
      const storedBookmarks = localStorage.getItem(`voicesathi_bookmarks_${user.id}`);
      if (storedBookmarks) {
        try {
          setBookmarks(JSON.parse(storedBookmarks));
        } catch (error) {
          setBookmarks([]);
        }
      }
    } else {
      setBookmarks([]);
    }
  }, [user]);

  // Save bookmarks when they change
  useEffect(() => {
    if (user && bookmarks.length >= 0) {
      localStorage.setItem(`voicesathi_bookmarks_${user.id}`, JSON.stringify(bookmarks));
    }
  }, [bookmarks, user]);

  const isBookmarked = (schemeId: string): boolean => {
    return bookmarks.some(b => b.schemeId === schemeId);
  };

  const addBookmark = (schemeId: string, notes?: string) => {
    if (!isBookmarked(schemeId)) {
      setBookmarks(prev => [...prev, {
        schemeId,
        createdAt: new Date().toISOString(),
        notes
      }]);
    }
  };

  const removeBookmark = (schemeId: string) => {
    setBookmarks(prev => prev.filter(b => b.schemeId !== schemeId));
  };

  const updateBookmarkNotes = (schemeId: string, notes: string) => {
    setBookmarks(prev => prev.map(b => 
      b.schemeId === schemeId ? { ...b, notes } : b
    ));
  };

  const getBookmarkCount = () => bookmarks.length;

  return (
    <BookmarkContext.Provider value={{
      bookmarks,
      isBookmarked,
      addBookmark,
      removeBookmark,
      updateBookmarkNotes,
      getBookmarkCount
    }}>
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const context = useContext(BookmarkContext);
  if (context === undefined) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
}
