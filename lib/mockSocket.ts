// lib/mockSocket.ts
// Simple in-memory "websocket" simulator for demo/live updates.
// Usage: const stop = startPriceSimulation('1', (update) => {...}); stop();

type Update = {
  lotId: string;
  price: number;
  ts: number;
};

const state: Record<string, { price: number }> = {};

/**
 * seedPriceIfMissing - ensures we have an initial price for lot
 */
function seedPriceIfMissing(lotId: string, seed = 100) {
  if (!state[lotId]) state[lotId] = { price: seed };
  return state[lotId].price;
}

/**
 * pickDelta - returns a small ± change
 */
function pickDelta() {
  // random small delta - can be negative or positive
  const magnitude = Math.floor(Math.random() * 15) + 1; // 1..15
  const sign = Math.random() > 0.5 ? 1 : -1;
  return sign * magnitude;
}

/**
 * singlePriceTick - produce new price based on previous
 */
export function singlePriceTick(lotId: string, seedIfMissing = 100) {
  const prev = seedPriceIfMissing(lotId, seedIfMissing);
  const delta = pickDelta();
  let next = prev + delta;
  if (next < 1) next = prev + Math.abs(delta); // avoid negative
  state[lotId].price = next;
  return { lotId, price: next, ts: Date.now() } as Update;
}

/**
 * startPriceSimulation - emits updates to callback every intervalMs
 * returns a stop() function.
 */
export function startPriceSimulation(
  lotId: string,
  onUpdate: (u: Update) => void,
  options?: { intervalMs?: number; initialPrice?: number }
) {
  const intervalMs = options?.intervalMs ?? 3000;
  const initialPrice = options?.initialPrice ?? 100;

  // seed price
  state[lotId] = { price: initialPrice };

  // emit an immediate initial update
  onUpdate({ lotId, price: state[lotId].price, ts: Date.now() });

  const id = setInterval(() => {
    const u = singlePriceTick(lotId, initialPrice);
    onUpdate(u);
  }, intervalMs);

  return {
    stop: () => clearInterval(id),
  };
}
