import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useLotsStore } from "../../store/lotsStore";


export default function LotDetails(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const lots = useLotsStore((s) => s.lots);
  const lot = lots.find((l) => l.id === id);

  if (!lot) {
    return (
      <View style={[styles.center, { backgroundColor: isDark ? "#000" : "#fff" }]}>
        <Text style={{ color: isDark ? "#fff" : "#111" }}>Lot not found.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16 }}
      style={{ backgroundColor: isDark ? "#0b0b0b" : "#fff" }}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Image source={{ uri: lot.imageUrl }} style={styles.image} />

        <Text style={styles.title}>
          {lot.title} • <Text style={{ fontWeight: "800" }}>{lot.subtitle}</Text>
        </Text>

        <Text style={styles.meta}>
          {lot.qtyKg} kg • Base ₹{lot.basePrice}
        </Text>

        <Text style={styles.desc}>{lot.description}</Text>

        <TouchableOpacity
          style={styles.bidBtn}
          onPress={() => router.push(`/lot/${encodeURIComponent(lot.id)}/auction`)}
        >
          <Text style={styles.bidBtnText}>BID NOW</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },

  backBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#0ea5ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  backText: { color: "#fff", fontWeight: "700" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  image: { width: "100%", height: 220, borderRadius: 12, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 6 },
  meta: { color: "#6b7280", fontWeight: "600", marginBottom: 10 },
  desc: { color: "#374151", marginBottom: 16 },
  bidBtn: {
    backgroundColor: "#0ea5ff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  bidBtnText: { color: "#fff", fontWeight: "800" },
});
