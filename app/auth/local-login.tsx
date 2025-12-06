// app/auth/local-login.tsx
import * as React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter, useLocalSearchParams, type Href } from "expo-router";
import { useUserStore } from "../../store/userStore";

export default function LocalLogin() { // ← FIXED here
  const router = useRouter();
  const params = useLocalSearchParams();

  let from = (params?.from as string) || "/";
  if (!from.startsWith("/")) from = `/${from}`;
  const href = from as Href;

  const [name, setName] = React.useState("");
  const setUser = useUserStore((s) => s.setUser);

  const onSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert("Required", "Please enter your name");
      return;
    }
    setUser({
      uid: "local-" + Date.now(),
      phone: null,
      name: trimmed,
    });
    Alert.alert("Saved", `Welcome, ${trimmed}!`);
    router.replace(href);
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.h1}>Enter your name</Text>
      <Text style={styles.label}>This will be shown on your bids.</Text>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g., xyz"
        style={styles.input}
      />

      <TouchableOpacity style={styles.btn} onPress={onSave}>
        <Text style={styles.btnText}>Save & Continue</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 12 }}>
        <Text style={{ color: "#0ea5ff", fontWeight: "600" }}>← Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 18, backgroundColor: "#fff" },
  h1: { fontSize: 24, fontWeight: "800", marginBottom: 10 },
  label: { color: "#475569", marginBottom: 10 },
  input: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: "#0ea5ff",
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "800" },
});
