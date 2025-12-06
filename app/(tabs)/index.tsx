// app/(tabs)/index.tsx
import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Pressable,
  ImageBackground,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLotsStore, type Lot } from "../../store/lotsStore";

const FAV_KEY = "favLots";
const BG_IMG = { uri: "https://i.ibb.co/0Jm7wTX/cardamom-light-bg.jpg" }; // light background

export default function Home(): React.ReactElement {
  const lots = useLotsStore((s) => s.lots);

  // search/sort/filter
  const [query, setQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<"price" | "qty" | null>(null);
  const [favOnly, setFavOnly] = React.useState(false);

  // favorites (persisted)
  const [favorites, setFavorites] = React.useState<Set<string>>(new Set());
  React.useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(FAV_KEY);
        if (raw) setFavorites(new Set(JSON.parse(raw) as string[]));
      } catch {}
    })();
  }, []);
  const saveFavs = React.useCallback(async (next: Set<string>) => {
    setFavorites(new Set(next));
    try {
      await AsyncStorage.setItem(FAV_KEY, JSON.stringify([...next]));
    } catch {}
  }, []);
  const toggleFav = React.useCallback(
    (id: string) => {
      const next = new Set(favorites);
      next.has(id) ? next.delete(id) : next.add(id);
      saveFavs(next);
    },
    [favorites, saveFavs]
  );

  // search/sort/filter pipeline
  const filteredLots = React.useMemo(() => {
    let out = lots.filter(
      (l) =>
        l.title.toLowerCase().includes(query.toLowerCase()) ||
        l.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        l.description.toLowerCase().includes(query.toLowerCase())
    );
    if (favOnly) out = out.filter((l) => favorites.has(l.id));
    if (sortBy === "price") out = [...out].sort((a, b) => a.basePrice - b.basePrice);
    if (sortBy === "qty") out = [...out].sort((a, b) => a.qtyKg - b.qtyKg);
    return out;
  }, [query, sortBy, favOnly, favorites, lots]);

  const renderCard = ({ item }: { item: Lot }) => {
    const isFav = favorites.has(item.id);
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push(`/lot/${encodeURIComponent(item.id)}`)}
        style={styles.card}
      >
        <View style={{ flexDirection: "row", gap: 14 }}>
          <View style={styles.thumbWrap}>
            <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>
              {item.title} • <Text style={{ fontWeight: "800" }}>{item.subtitle}</Text>
            </Text>
            <Text style={styles.meta}>
              {item.qtyKg} kg • Base ₹{item.basePrice}
            </Text>
            <Text style={styles.desc} numberOfLines={2}>
              {item.description}
            </Text>

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.bidBtn}
                onPress={() => router.push(`/lot/${encodeURIComponent(item.id)}/auction`)}
              >
                <Text style={styles.bidBtnText}>BID NOW</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => toggleFav(item.id)} style={styles.heartBtn}>
                <Text style={{ fontSize: 22 }}>{isFav ? "❤️" : "🤍"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground source={BG_IMG} style={{ flex: 1 }} resizeMode="cover">
      {/* Soft overlay for readability */}
      <View style={styles.overlay} />

      {/* Header */}
      <SafeAreaView edges={["top"]} style={styles.headerSafe}>
        <View style={styles.headerRow}>
          <Text style={styles.h1}>Available Lots</Text>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => router.push("/history")}
              style={[styles.pillBtn, styles.historyBtn]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.pillText}>History</Text>
            </TouchableOpacity>

            {/* Go to PIN gate (/admin) then it forwards to Manage Lots */}
            <TouchableOpacity
              onPress={() => router.push("/admin" as any)}
              style={[styles.pillBtn, styles.adminBtn]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.pillText}>Admin</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* Search + chips */}
      <View style={{ paddingHorizontal: 16 }}>
        <View style={styles.searchBox}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search grade, quality,"
            placeholderTextColor="#555"
            style={{ fontSize: 16 }}
          />
        </View>

        <View style={styles.chipsRow}>
          <Pressable
            onPress={() => setSortBy((s) => (s === "price" ? null : "price"))}
            style={[styles.chip, sortBy === "price" && styles.chipActive]}
          >
            <Text style={[styles.chipText, sortBy === "price" && styles.chipTextActive]}>
              Price
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSortBy((s) => (s === "qty" ? null : "qty"))}
            style={[styles.chip, sortBy === "qty" && styles.chipActive]}
          >
            <Text style={[styles.chipText, sortBy === "qty" && styles.chipTextActive]}>
              Qty
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFavOnly((v) => !v)}
            style={[styles.chip, favOnly && styles.chipActive]}
          >
            <Text style={[styles.chipText, favOnly && styles.chipTextActive]}>❤️ Fav</Text>
          </Pressable>
        </View>

        {/* 🔗 Entry points row */}
        <View style={styles.linksRow}>
          <TouchableOpacity
            onPress={() => router.push("/auth/phone-login" as any)}
            style={styles.linkBtn}
          >
            <Text style={styles.linkText}>📱 Phone Login (OTP)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/admin/review-signups" as any)}
            style={styles.linkBtn}
          >
            <Text style={styles.linkText}>📝 Review Signups</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredLots}
        keyExtractor={(i) => i.id}
        renderItem={renderCard}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />

      {/* Footer note */}
      <Text style={styles.footerText}>
        Finest cardamom directly from trusted growers and auction networks.
      </Text>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.75)",
  },
  headerSafe: { backgroundColor: "transparent" },
  headerRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  h1: { fontSize: 28, fontWeight: "800" },

  actionsRow: { flexDirection: "row", gap: 10 },
  pillBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  historyBtn: { backgroundColor: "#0ea5ff" },
  adminBtn: { backgroundColor: "#10b981" },
  pillText: { color: "#fff", fontWeight: "800" },

  searchBox: {
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 12,
    justifyContent: "center",
    marginBottom: 12,
  },

  chipsRow: { flexDirection: "row", gap: 10, marginBottom: 8 },
  chip: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: { backgroundColor: "#d6edff" },
  chipText: { fontSize: 15, color: "#334155", fontWeight: "600" },
  chipTextActive: { color: "#0ea5ff" },

  // quick links
  linksRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  linkBtn: {
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  linkText: { fontWeight: "800", color: "#0f172a" },

  card: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 14,
    padding: 14,
    elevation: 3,
  },
  thumbWrap: {
    width: 120,
    height: 110,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#e6ebf1",
  },
  thumb: { width: "100%", height: "100%" },
  cardTitle: { fontSize: 20, fontWeight: "700" },
  meta: { marginTop: 4, color: "#6b7280", fontWeight: "600" },
  desc: { marginTop: 6, color: "#606b7a" },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  bidBtn: {
    backgroundColor: "#0ea5ff",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  bidBtnText: { color: "#fff", fontWeight: "800" },
  heartBtn: { paddingHorizontal: 6, paddingVertical: 4 },

  footerText: {
    textAlign: "center",
    padding: 10,
    color: "#374151",
    fontWeight: "600",
    opacity: 0.7,
  },
});



