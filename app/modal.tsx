// app/modal.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { router } from "expo-router";

export default function SimpleModal() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>This is a modal</Text>

      <TouchableOpacity style={styles.btn} onPress={() => router.push("/")}>
        <Text style={styles.btnText}>Go to home screen</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  btn: { padding: 12, backgroundColor: "#0ea5ff", borderRadius: 8, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
});
