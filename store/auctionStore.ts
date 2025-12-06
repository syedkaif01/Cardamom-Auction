// store/auctionStore.ts
import { create } from "zustand";

export type Bid = {
  lotId: string;
  amount: number;
  userName: string;
  time: string; // human-readable
};

type AuctionState = {
  bids: Bid[];
  addBid: (b: Bid) => void;

  // when each lot's auction ends (epoch ms)
  endAt: Record<string, number | undefined>;
  setEndIfMissing: (lotId: string, msFromNow?: number) => void;
  clearEnd: (lotId: string) => void;
};

export const useAuctionStore = create<AuctionState>((set, get) => ({
  bids: [],
  addBid: (b) => set((s) => ({ bids: [...s.bids, b] })),

  endAt: {},
  setEndIfMissing: (lotId, msFromNow = 120_000) => {
    const map = get().endAt;
    if (!map[lotId]) {
      set({ endAt: { ...map, [lotId]: Date.now() + msFromNow } });
    }
  },
  clearEnd: (lotId) => {
    const map = { ...get().endAt };
    delete map[lotId];
    set({ endAt: map });
  },
}));
