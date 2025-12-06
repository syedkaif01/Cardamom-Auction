// store/lotsStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Lot = {
  id: string;          // e.g., "AG-1"
  title: string;       // same as id for now
  subtitle: string;    // "Premium" | "Standard" | "Budget"
  qtyKg: number;       // quantity in kg
  basePrice: number;   // base price
  description: string;
  imageUrl: string;
};

type LotsState = {
  lots: Lot[];
  addLot: (lot: Lot) => void;
  removeLot: (id: string) => void;
  updateLot: (id: string, patch: Partial<Lot>) => void;
  resetLots: () => void;
};

// Seed (same 3 you’re using)
const SEED: Lot[] = [
  {
    id: "AG-1",
    title: "AG-1",
    subtitle: "Premium",
    qtyKg: 50,
    basePrice: 1200,
    description: "Fresh green cardamom with a rich aroma and vibrant color.",
    imageUrl:
      "https://shop.wayanadcraft.com/wp-content/uploads/2023/08/Cardamom-Oct-scaled.jpg",
  },
  {
    id: "BG-2",
    title: "BG-2",
    subtitle: "Standard",
    qtyKg: 80,
    basePrice: 950,
    description: "High-quality pods with balanced fragrance and flavor.",
    imageUrl:
      "https://greenspices.in/wp-content/uploads/2021/07/Cardamom.jpg",
  },
  {
    id: "CG-3",
    title: "CG-3",
    subtitle: "Budget",
    qtyKg: 120,
    basePrice: 700,
    description: "Affordable bulk dry cardamom, perfect for wholesale.",
    imageUrl:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvdhKmydur6NPGLOBcuGiyH_iWphHAICScmQ&s",
  },
];

export const useLotsStore = create<LotsState>()(
  persist(
    (set, get) => ({
      lots: SEED,
      addLot: (lot) => {
        const exists = get().lots.some((l) => l.id === lot.id);
        if (exists) {
          // overwrite if same id
          set({ lots: get().lots.map((l) => (l.id === lot.id ? lot : l)) });
        } else {
          set({ lots: [lot, ...get().lots] });
        }
      },
      removeLot: (id) => set({ lots: get().lots.filter((l) => l.id !== id) }),
      updateLot: (id, patch) =>
        set({
          lots: get().lots.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        }),
      resetLots: () => set({ lots: SEED }),
    }),
    {
      name: "lots-store",
      storage: createJSONStorage(() => AsyncStorage),
      // versioning/migrations can be added later
    }
  )
);
