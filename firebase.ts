// mobile/firebase.ts
// Lightweight dev stub so app can import "firebase" - no native modules, no network.

import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Keep a simple placeholder config so imports expecting it won't crash.
 */
export const firebaseConfig = {
  apiKey: "DEV-PLACEHOLDER",
  authDomain: "DEV-PLACEHOLDER",
  projectId: "dev-project",
  storageBucket: "DEV-PLACEHOLDER",
  messagingSenderId: "DEV-PLACEHOLDER",
  appId: "DEV-PLACEHOLDER",
};

/** Minimal "app" value for compatibility */
export function getFirebaseApp() {
  return { name: "DEV_APP" } as const;
}

/**
 * Small local helpers for "pending signups".
 * We use AsyncStorage as the backing store so the Review screen can see requests across app reloads.
 */
const PENDING_KEY = "mock_pending_signups_v1";

export type PendingSignup = {
  id: string;
  name?: string;
  phone?: string;
  note?: string;
  createdAt: number;
  approved?: boolean;
  rejected?: boolean;
};

async function readPending(): Promise<PendingSignup[]> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as PendingSignup[]) : [];
  } catch {
    return [];
  }
}
async function writePending(items: PendingSignup[]) {
  await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(items));
}

/** public API used by app screens */
export const db = {
  async addPendingSignup(payload: Omit<PendingSignup, "id" | "createdAt">) {
    const items = await readPending();
    const id = Date.now().toString();
    const next: PendingSignup = { id, ...payload, createdAt: Date.now() };
    items.push(next);
    await writePending(items);
    return next;
  },
  async listPendingSignups() {
    return await readPending();
  },
  async approvePending(id: string) {
    const items = await readPending();
    const idx = items.findIndex((i) => i.id === id);
    if (idx >= 0) {
      items[idx].approved = true;
      items[idx].rejected = false;
      await writePending(items);
      return true;
    }
    return false;
  },
  async rejectPending(id: string) {
    const items = await readPending();
    const idx = items.findIndex((i) => i.id === id);
    if (idx >= 0) {
      items[idx].rejected = true;
      items[idx].approved = false;
      await writePending(items);
      return true;
    }
    return false;
  },
  async clearAll() {
    await writePending([]);
  },
};

export async function getFirestoreSafe() {
  // compatibility: return object with same functions as above
  return db;
}

export async function getAuthSafe() {
  return null;
}

export default getFirebaseApp;

