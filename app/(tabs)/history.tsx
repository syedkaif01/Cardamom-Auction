// app/(tabs)/history.tsx
import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { useAuctionStore, type Bid } from "../../store/auctionStore";

export default function BidHistory(): React.ReactElement {
  const colorScheme = useColorScheme();
  const dark = colorScheme === "dark";

  const bids = useAuctionStore((s) => s.bids);
  const items = React.useMemo(() => [...bids].reverse(), [bids]);

  const bg = dark ? "#000" : "#f7f9fc";
  const cardBg = dark ? "#111" : "#fff";
  const textPrimary = dark ? "#fff" : "#111";
  const textSecondary = dark ? "#aaa" : "#6b7280";

  const renderItem = ({ item }: { item: Bid }) => (
    <View style={[styles.card, { backgroundColor: cardBg }]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.lot, { color: textPrimary }]}>Lot: {item.lotId}</Text>
        <Text style={[styles.time, { color: textSecondary }]}>{item.time}</Text>
      </View>
      <View style={styles.rowBetween}>
        <Text style={[styles.user, { color: textPrimary }]}>{item.userName}</Text>
        <Text style={[styles.amount, { color: textPrimary }]}>₹{item.amount}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: bg }]}>
      <View style={[styles.header, { backgroundColor: bg }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.h1, { color: textPrimary }]}>Bid History</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyText, { color: textPrimary }]}>
            No bids yet.
          </Text>
          <Text style={[styles.emptySub, { color: textSecondary }]}>
            Place a bid to see it here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(_, idx) => `bid-${idx}`}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#0ea5ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  backTxt: { color: "#fff", fontWeight: "700" },
  h1: { fontSize: 26, fontWeight: "800" },

  card: {
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between" },
  lot: { fontSize: 16, fontWeight: "700" },
  time: { fontWeight: "600" },
  user: { marginTop: 6, fontWeight: "700" },
  amount: { marginTop: 6, fontSize: 18, fontWeight: "900" },

  emptyWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 18, fontWeight: "800" },
  emptySub: { marginTop: 6 },
});
