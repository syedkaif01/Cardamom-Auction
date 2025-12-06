// store/authStore.ts
import { create } from "zustand";

export type UserRole = "viewer" | "bidder" | "admin";
export type UserStatus = "pending" | "approved" | "rejected";

export type AuthUser = {
  uid: string;
  phone: string;
  role: UserRole;     // default 'viewer'
  status: UserStatus; // 'pending' until admin approves
};

type AuthState = {
  user: AuthUser | null;
  setUser: (u: AuthUser | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (u) => set({ user: u }),
}));
