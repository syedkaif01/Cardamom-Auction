// app/(tabs)/explore.tsx
import React from "react";
import { View, Text, StyleSheet, ScrollView, Linking } from "react-native";

export default function Explore() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Explore (dev)</Text>

      <View style={styles.box}>
        <Text style={styles.heading}>Useful files</Text>
        <Text style={styles.line}>app/(tabs)/index.tsx</Text>
        <Text style={styles.line}>app/(tabs)/explore.tsx</Text>
        <Text style={styles.note}>
          The layout file is app/(tabs)/_layout.tsx — you can edit it to change the tabs.
        </Text>
        <Text
          style={[styles.link]}
          onPress={() => Linking.openURL("https://docs.expo.dev/")}
        >
          Learn more (expo docs)
        </Text>
      </View>

      <View style={styles.box}>
        <Text style={styles.heading}>Images</Text>
        <Text style={styles.line}>Use @2x and @3x suffixes for static images</Text>
        <Text style={styles.link} onPress={() => Linking.openURL("https://reactnative.dev/")}>
          Learn more (react-native)
        </Text>
      </View>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, backgroundColor: "#fff", minHeight: "100%" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  box: { padding: 12, borderRadius: 8, backgroundColor: "#f7f7f8", marginBottom: 12 },
  heading: { fontWeight: "700", marginBottom: 8 },
  line: { color: "#333", marginBottom: 6 },
  note: { color: "#666", marginTop: 6, marginBottom: 8 },
  link: { color: "#0ea5ff", fontWeight: "700" },
});
