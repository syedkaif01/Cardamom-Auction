// app/lot/[id]/auction.tsx
import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, router } from "expo-router";

import { useAuctionStore, type Bid } from "../../../store/auctionStore";
import { useUserStore } from "../../../store/userStore";
import { useLotsStore } from "../../../store/lotsStore";

import PriceChart from "../../../components/PriceChart"; // <<-- adjust if your PriceChart is located elsewhere

// Demo behaviour flags:
const DEMO_MODE = true; // when true: ignore approval gating (allows mock bids)
const DURATION_MS = 2 * 60 * 1000; // auction length for demo (2 minutes)
const endKey = (lotId: string) => `auctionEndAt::${lotId}`;

export default function AuctionPage(): React.ReactElement {
  const params = useLocalSearchParams();
  const lotId = (params?.id ?? "") as string;

  // stores
  const addBid = useAuctionStore((s) => s.addBid);
  const bids = useAuctionStore((s) => s.bids);
  const userName = useUserStore((s) => s.name ?? "");
  const lot = useLotsStore((s) => s.lots.find((l) => l.id === lotId));

  // redirect to local login if no name — keeps UX consistent
  React.useEffect(() => {
    if (!userName) {
      router.replace({ pathname: "/auth/local-login" } as any);
    }
  }, [userName]);

  // --- approval state (demo-friendly) ---
  const [isApproved, setIsApproved] = React.useState<boolean | null>(null);
  const [isRequestingApproval, setIsRequestingApproval] = React.useState(false);

  React.useEffect(() => {
    setIsApproved(null);
    const t = setTimeout(() => {
      if (!userName) {
        setIsApproved(false);
      } else if (DEMO_MODE) {
        // In demo we show "not approved" but allow bidding, unless user name includes admin
        setIsApproved(userName.toLowerCase().includes("admin")); // admins show approved
      } else {
        // non-demo: default to false (would normally check Firestore)
        setIsApproved(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [userName]);

  // --- Bids for this lot ---
  const bidsForLot = React.useMemo(
    () => bids.filter((b) => b.lotId === lotId),
    [bids, lotId]
  );

  // current price starts at lot.basePrice if no bids
  const currentPrice = React.useMemo(() => {
    if (bidsForLot.length > 0) return Math.max(...bidsForLot.map((b) => b.amount));
    return lot?.basePrice ?? 0;
  }, [bidsForLot, lot]);

  // --- Timer state (persist endAt per lot so it survives reloads) ---
  const [endAt, setEndAt] = React.useState<number | null>(null);
  const [now, setNow] = React.useState<number>(Date.now());
  const [announced, setAnnounced] = React.useState(false);

  // load or create the end time for this lot
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!lotId) return;
        const saved = await AsyncStorage.getItem(endKey(lotId));
        if (saved) {
          const ts = Number(saved);
          if (mounted) setEndAt(ts);
        } else {
          const ts = Date.now() + DURATION_MS;
          await AsyncStorage.setItem(endKey(lotId), String(ts));
          if (mounted) setEndAt(ts);
        }
      } catch {
        const ts = Date.now() + DURATION_MS;
        if (mounted) setEndAt(ts);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [lotId]);

  // tick every second
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remainingMs = endAt ? Math.max(0, endAt - now) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const isClosed = remainingMs <= 0;

  // announce winner once when closed
  React.useEffect(() => {
    if (isClosed && !announced) {
      setAnnounced(true);
      let winner: Bid | undefined;
      for (let i = bidsForLot.length - 1; i >= 0; i--) {
        const b = bidsForLot[i];
        if (!winner || b.amount >= (winner?.amount ?? 0)) winner = b;
      }
      if (winner) {
        Alert.alert("Auction closed", `Winner: ${winner.userName} at ₹${winner.amount}`);
      } else {
        Alert.alert("Auction closed", "No bids were placed.");
      }
    }
  }, [isClosed, announced, bidsForLot]);

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const ss = String(remainingSec % 60).padStart(2, "0");

  // Place a mock bid (DEMO): allow even if not approved in demo mode
  const placeBid = () => {
    if (isClosed) {
      Alert.alert("Bidding closed", "Time is up for this lot.");
      return;
    }
    if (!lot) {
      Alert.alert("Error", "Lot not found.");
      return;
    }

    // Normal guard: block unapproved users if NOT in demo
    if (!DEMO_MODE && isApproved === false) {
      Alert.alert(
        "Account not approved",
        "Your account is not approved to bid. Request approval first.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Request approval", onPress: requestApproval },
        ]
      );
      return;
    }

    if (isApproved === null) {
      Alert.alert("Please wait", "Checking account approval status. Try again shortly.");
      return;
    }

    // allowed to bid (mock local)
    const bidIncrement = 100;
    const nextAmount = (currentPrice || lot.basePrice) + bidIncrement;
    const newBid: Bid = {
      lotId,
      amount: nextAmount,
      userName: userName || "you",
      time: new Date().toLocaleTimeString(),
    };
    addBid(newBid);
    Alert.alert("Bid placed (demo)", `You placed ₹${nextAmount}`);
  };

  // Demo: requestApproval just shows a message
  async function requestApproval() {
    if (!userName) {
      Alert.alert("Login required", "Please login before requesting approval.");
      return;
    }
    setIsRequestingApproval(true);
    setTimeout(() => {
      setIsRequestingApproval(false);
      if (DEMO_MODE) {
        Alert.alert("Requested (demo)", "Approval noted (demo). You can still bid in demo mode.");
      } else {
        Alert.alert("Requested", "Approval request sent. Admin will review.");
      }
    }, 700);
  }

  // Dev helper to reset timer for the current lot
  const resetTimer = async () => {
    const ts = Date.now() + DURATION_MS;
    await AsyncStorage.setItem(endKey(lotId), String(ts));
    setEndAt(ts);
    setAnnounced(false);
    Alert.alert("Timer reset (dev)", "Auction timer restarted for this lot.");
  };

  const renderBid = ({ item }: { item: Bid }) => (
    <View style={styles.bidItem}>
      <View style={styles.bidRow}>
        <Text style={styles.bidUser}>{item.userName}</Text>
        <Text style={styles.bidTime}>{item.time}</Text>
      </View>
      <Text style={styles.bidAmount}>₹{item.amount}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Lot: {lotId || "unknown"}</Text>

      <Text style={styles.currentTitle}>Current price:</Text>
      <Text style={styles.price}>₹{currentPrice || "—"}</Text>

      {/* Approval UI (in demo we still show message but do not block) */}
      {isApproved === null ? (
        <Text style={{ color: "#6b7280", marginBottom: 8 }}>Checking approval…</Text>
      ) : isApproved === false ? (
        <View style={{ marginBottom: 8 }}>
          <Text style={{ color: "#ef4444", fontWeight: "700" }}>
            Your account is not approved to bid.
          </Text>
          <TouchableOpacity
            style={[styles.requestBtn, isRequestingApproval && { opacity: 0.6 }]}
            onPress={requestApproval}
            disabled={isRequestingApproval}
          >
            <Text style={{ color: "#fff", fontWeight: "700" }}>
              {isRequestingApproval ? "Requesting…" : "Request approval (demo)"}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={{ color: "#10b981", marginBottom: 8 }}>Approved to bid</Text>
      )}

      <View style={[styles.timerPill, isClosed && styles.timerClosed]}>
        <Text style={[styles.timerText, isClosed && styles.timerTextClosed]}>
          {isClosed ? "BIDDING CLOSED" : `Time left: ${mm}:${ss}`}
        </Text>
      </View>

      {/* Place Bid: in demo mode approval gating is ignored. Only disabled when auction is closed. */}
      <TouchableOpacity
        style={[styles.bidButton, isClosed && { backgroundColor: "#9ca3af" }]}
        onPress={placeBid}
        disabled={isClosed}
        activeOpacity={0.9}
      >
        <Text style={styles.bidButtonText}>
          {isClosed ? "BIDDING CLOSED" : "PLACE BID +100"}
        </Text>
      </TouchableOpacity>

      {/* Dev reset button */}
      <TouchableOpacity style={styles.devReset} onPress={resetTimer}>
        <Text style={{ color: "#111" }}>Reset auction timer (dev)</Text>
      </TouchableOpacity>

      {/* Price chart reads from local auction store */}
      <PriceChart lotId={lotId} />

      <Text style={styles.recentTitle}>Recent bids for this lot</Text>

      {bidsForLot.length === 0 ? (
        <Text style={styles.empty}>No bids yet</Text>
      ) : (
        <FlatList
          data={[...bidsForLot].reverse()}
          keyExtractor={(i, idx) => `${i.lotId}-${i.amount}-${idx}`}
          renderItem={renderBid}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  backBtn: {
    marginTop: 8,
    backgroundColor: "#0ea5ff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  backText: { color: "#fff", fontWeight: "700" },

  title: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  currentTitle: { fontWeight: "700", marginTop: 8 },
  price: { fontSize: 28, fontWeight: "800", marginVertical: 12 },

  timerPill: {
    alignSelf: "flex-start",
    backgroundColor: "#d6edff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 10,
  },
  timerText: { color: "#0ea5ff", fontWeight: "900", letterSpacing: 0.5 },
  timerClosed: { backgroundColor: "#fee2e2" },
  timerTextClosed: { color: "#ef4444" },

  bidButton: {
    backgroundColor: "#0ea5ff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 12,
  },
  bidButtonText: { color: "#fff", fontWeight: "700" },

  requestBtn: {
    marginTop: 8,
    backgroundColor: "#f59e0b",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
  },

  devReset: {
    alignSelf: "flex-start",
    marginVertical: 8,
    backgroundColor: "#eee",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  recentTitle: { fontSize: 18, fontWeight: "700", marginTop: 8 },

  bidItem: { paddingVertical: 8 },
  bidRow: { flexDirection: "row", justifyContent: "space-between" },
  bidUser: { fontWeight: "700" },
  bidTime: { color: "#777" },
  bidAmount: { fontSize: 16, marginTop: 4 },

  sep: { height: 1, backgroundColor: "#eee", marginVertical: 6 },
  empty: { color: "#777", padding: 12 },
});