import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'english' | 'telugu';

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  bookmarkedIds: string[];
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  readHistory: string[];
  addToHistory: (id: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'english',
      setLanguage: (lang) => set({ language: lang }),

      bookmarkedIds: [],
      toggleBookmark: (id) =>
        set((state) => ({
          bookmarkedIds: state.bookmarkedIds.includes(id)
            ? state.bookmarkedIds.filter((x) => x !== id)
            : [...state.bookmarkedIds, id]
        })),
      isBookmarked: (id) => get().bookmarkedIds.includes(id),

      readHistory: [],
      addToHistory: (id) =>
        set((state) => ({
          readHistory: [id, ...state.readHistory.filter((x) => x !== id)].slice(0, 100)
        }))
    }),
    {
      name: 'telugu-people-storage',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);