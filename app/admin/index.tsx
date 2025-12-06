// app/admin/index.tsx
import * as React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";

const ADMIN_PIN = "admin@";

export default function AdminPinGate(): React.ReactElement {
  const [pin, setPin] = React.useState("");
  const isDark = useColorScheme() === "dark";

  const bg = { backgroundColor: isDark ? "#0b1220" : "#f7f9fc" };
  const cardBg = { backgroundColor: isDark ? "#111827" : "#fff" };
  const text = { color: isDark ? "#e5e7eb" : "#111827" };
  const sub = { color: isDark ? "#94a3b8" : "#6b7280" };

  const onContinue = () => {
    if (pin.trim() === ADMIN_PIN) {
      // use object form and cast to silence strict route typing
      router.replace({ pathname: "/admin/manage-lots" } as any);
    } else {
      Alert.alert("Invalid PIN", "Please enter the correct admin PIN.");
    }
  };

  return (
    <View style={[styles.screen, bg]}>
      <Text style={[styles.h1, text]}>Admin Access</Text>

      <View style={[styles.card, cardBg]}>
        <Text style={[styles.label, sub]}>Enter Admin PIN</Text>

        <TextInput
          value={pin}
          onChangeText={setPin}
          placeholder="Enter PIN"
          placeholderTextColor={isDark ? "#64748b" : "#94a3b8"}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          style={[
            styles.input,
            { color: text.color, backgroundColor: isDark ? "#0f172a" : "#eef3f8" },
          ]}
        />

        <TouchableOpacity onPress={onContinue} style={styles.btn} activeOpacity={0.9}>
          <Text style={styles.btnText}>Continue</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  h1: { fontSize: 28, fontWeight: "800", marginBottom: 12 },
  card: {
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  label: { fontWeight: "700", marginBottom: 8 },
  input: {
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: "#0ea5ff",
    height: 46,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "800" },
  backBtn: { marginTop: 14, alignSelf: "flex-start" },
  backTxt: { fontWeight: "700", color: "#0ea5ff" },
});

