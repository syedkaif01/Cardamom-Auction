// components/ui/collapsible.tsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

type Props = {
  title: string;
  children?: React.ReactNode;
};

export default function Collapsible({ title, children }: Props) {
  const [open, setOpen] = React.useState(false);
  return (
    <View style={styles.wrap}>
      <TouchableOpacity onPress={() => setOpen((s) => !s)} style={styles.header}>
        <Text style={styles.title}>{title}</Text>
      </TouchableOpacity>
      {open && <View style={styles.body}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  header: { padding: 12, backgroundColor: "#f3f4f6", borderRadius: 8 },
  title: { fontWeight: "700" },
  body: { padding: 12, backgroundColor: "#fff" },
});
