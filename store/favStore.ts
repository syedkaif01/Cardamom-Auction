// mobile/store/favStore.ts
import { create } from "zustand";

type FavState = {
  favIds: string[];                   // store lot ids as strings
  toggleFav: (id: string) => void;
  isFav: (id: string) => boolean;
  clear: () => void;
};

export const useFavStore = create<FavState>((set, get) => ({
  favIds: [],
  toggleFav: (id) =>
    set((state) => {
      const has = state.favIds.includes(id);
      return { favIds: has ? state.favIds.filter((x) => x !== id) : [...state.favIds, id] };
    }),
  isFav: (id) => get().favIds.includes(id),
  clear: () => set({ favIds: [] }),
}));
