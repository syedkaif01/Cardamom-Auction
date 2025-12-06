// store/userStore.ts
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

type LocalUser = { uid: string; phone: string | null; name: string | null };

type UserState = {
  uid: string | null;
  phone: string | null;
  name: string | null;
  setUser: (u: LocalUser) => void;
  clearUser: () => void;
  loadUserFromStorage: () => Promise<void>;
};

const KEY = "localUser";

export const useUserStore = create<UserState>((set) => ({
  uid: null,
  phone: null,
  name: null,
  setUser: (u) => {
    set({ uid: u.uid, phone: u.phone, name: u.name });
    // persist manually
    AsyncStorage.setItem(KEY, JSON.stringify(u)).catch(() => {});
  },
  clearUser: () => {
    set({ uid: null, phone: null, name: null });
    AsyncStorage.removeItem(KEY).catch(() => {});
  },
  loadUserFromStorage: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const u = JSON.parse(raw) as LocalUser;
        set({ uid: u.uid, phone: u.phone, name: u.name });
      }
    } catch {}
  },
}));
