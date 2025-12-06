// app/admin/review-signups.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { db as mockDb, type PendingSignup } from "../../firebase";

export default function ReviewSignups() {
  const [items, setItems] = useState<PendingSignup[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const list = await mockDb.listPendingSignups();
      // show most recent first
      setItems([...list].sort((a, b) => b.createdAt - a.createdAt));
    } catch (err) {
      console.warn("load review-signups err", err);
      Alert.alert("Error", "Could not load signup requests (local demo).");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // refresh every 4s so the demo shows new requests quickly
    const id = setInterval(load, 4000);
    return () => clearInterval(id);
  }, []);

  async function handleApprove(item: PendingSignup) {
    setActioningId(item.id);
    try {
      await mockDb.approvePending(item.id);
      Alert.alert("Approved", `${item.name ?? "User"} approved (local demo).`);
      await load();
    } catch (err) {
      console.warn("approve error", err);
      Alert.alert("Error", "Could not approve (local demo).");
    } finally {
      setActioningId(null);
    }
  }

  async function handleReject(item: PendingSignup) {
    setActioningId(item.id);
    try {
      await mockDb.rejectPending(item.id);
      Alert.alert("Rejected", `${item.name ?? "User"} rejected (local demo).`);
      await load();
    } catch (err) {
      console.warn("reject error", err);
      Alert.alert("Error", "Could not reject (local demo).");
    } finally {
      setActioningId(null);
    }
  }

  if (loading) {
    return (
      <View style={[styles.center, { flex: 1 }]}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Loading demo requests...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Review signups (local demo)</Text>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={{ color: "#666" }}>No pending signup requests</Text>
        </View>
      ) : (
        items.map((it) => (
          <View key={it.id} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{it.name ?? "Unknown"}</Text>
              <Text style={styles.sub}>
                {it.note ?? `Requested at ${new Date(it.createdAt).toLocaleString()}`}
              </Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#16a34a" }]}
                onPress={() => handleApprove(it)}
                disabled={actioningId === it.id}
              >
                <Text style={styles.btnText}>{actioningId === it.id ? "..." : "Approve"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#ef4444", marginTop: 8 }]}
                onPress={() => handleReject(it)}
                disabled={actioningId === it.id}
              >
                <Text style={styles.btnText}>{actioningId === it.id ? "..." : "Reject"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    minHeight: "100%",
    backgroundColor: "#fff",
  },
  center: { justifyContent: "center", alignItems: "center" },
  header: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  emptyBox: {
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    alignItems: "center",
  },
  name: { fontSize: 16, fontWeight: "700" },
  sub: { color: "#444", marginTop: 6 },
  actions: { marginLeft: 12, alignItems: "flex-end" },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
