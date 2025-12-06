// services/mock.ts
import type { Lot } from "../types/models";

export const mockLots: Lot[] = [
  {
    id: "1",
    grade: "AG-1",
    quality: "Premium",
    quantityKg: 50,
    basePrice: 1200,
    description: "Fresh green cardamom with a rich aroma and vibrant color.",
    photos: [
      "https://5.imimg.com/data5/FN/QB/MY-9533343/fresh-green-cardamom-1000x1000.jpg",
    ],
  },
  {
    id: "2",
    grade: "BG-2",
    quality: "Standard",
    quantityKg: 80,
    basePrice: 950,
    description: "High-quality cardamom pods with balanced aroma and flavor.",
    photos: [
      "https://m.media-amazon.com/images/I/619PRi5mrvL._UF350,350_QL80_.jpg",
    ],
  },
  {
    id: "3",
    grade: "CG-3",
    quality: "Budget",
    quantityKg: 120,
    basePrice: 700,
    description: "Affordable bulk dry cardamom, perfect for industrial use.",
    photos: [
      "https://www.orgenikbulk.com/public/uploads/all/3mLE0ww7sANh8GJbgwx62oHtaF2NHeiXwVhwLSrz.jpg",
    ],
  },
];

export async function fetchLots(): Promise<Lot[]> {
  // simulate API latency
  return new Promise((resolve) => setTimeout(() => resolve(mockLots), 400));
}

export async function fetchLotById(id: string): Promise<Lot | undefined> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(mockLots.find((l) => l.id === id)), 300)
  );
}

