// lib/mockApi.ts
// Mock API used while backend is not ready.
// Simple delays + in-memory state for demo.

type Lot = {
  id: string;
  name: string;
  startPrice: number;
  currentBid: number;
  auctionEndAt: number; // ms epoch
};

let MOCK_LOTS: Record<string, Lot> = {
  "1": {
    id: "1",
    name: "Cardamom Lot 1",
    startPrice: 100,
    currentBid: 120,
    auctionEndAt: Date.now() + 1000 * 60 * 5, // +5 minutes
  },
  "2": {
    id: "2",
    name: "Cardamom Lot 2",
    startPrice: 200,
    currentBid: 200,
    auctionEndAt: Date.now() + 1000 * 60 * 8,
  },
};

let MOCK_HISTORY: Record<string, { user: string; amount: number; ts: number }[]> = {
  "1": [
    { user: "Rahul", amount: 120, ts: Date.now() - 1000 * 60 },
    { user: "Shashank", amount: 110, ts: Date.now() - 1000 * 120 },
  ],
  "2": [{ user: "Joyal", amount: 200, ts: Date.now() - 1000 * 30 }],
};

function delay(ms = 600) {
  return new Promise((res) => setTimeout(res, ms));
}

export async function getLotDetails(lotId: string) {
  await delay();
  const found = MOCK_LOTS[lotId];
  if (!found) {
    // return a minimal default if missing
    return {
      id: lotId,
      name: `Cardamom Lot ${lotId}`,
      startPrice: 100,
      currentBid: 100,
      auctionEndAt: Date.now() + 1000 * 60 * 3,
    };
  }
  // return a shallow copy
  return { ...found };
}

export async function getBidHistory(lotId: string) {
  await delay();
  return (MOCK_HISTORY[lotId] || []).slice().sort((a, b) => b.ts - a.ts);
}

/**
 * placeBidApi - tries to place bid; if bid > currentBid then accept.
 * returns { success, newBid, message }
 */
export async function placeBidApi(lotId: string, user: string, amount: number) {
  await delay();
  const lot = MOCK_LOTS[lotId];
  if (!lot) return { success: false, message: "Lot not found" };

  const now = Date.now();
  if (now > lot.auctionEndAt) {
    return { success: false, message: "Auction ended" };
  }

  if (amount <= lot.currentBid) {
    return { success: false, message: "Bid must be higher than current bid" };
  }

  // accept bid
  lot.currentBid = amount;
  MOCK_HISTORY[lotId] = MOCK_HISTORY[lotId] || [];
  MOCK_HISTORY[lotId].push({ user, amount, ts: Date.now() });

  return { success: true, newBid: amount, message: "Bid placed" };
}
