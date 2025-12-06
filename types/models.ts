export interface Lot {
  id: string;
  grade: string;
  quality: string;
  quantityKg: number;
  basePrice: number;
  photos: string[];
  description?: string;
}

export interface Bid {
  id: string;
  lotId: string;
  userId: string;
  amount: number;
  createdAt: string; // ISO
}

