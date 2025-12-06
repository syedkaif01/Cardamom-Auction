// app/admin/manage-lots.tsx
import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Image,
  ScrollView,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { useLotsStore, type Lot } from "../../store/lotsStore";

export default function ManageLots(): React.ReactElement {
  const theme = useColorScheme(); // "light" | "dark"
  const isDark = theme === "dark";

  const lots = useLotsStore((s) => s.lots);
  const addLot = useLotsStore((s) => s.addLot);
  const removeLot = useLotsStore((s) => s.removeLot);

  // Form state
  const [form, setForm] = React.useState<Lot>({
    id: "",
    title: "",
    subtitle: "",
    qtyKg: 0,
    basePrice: 0,
    description: "",
    imageUrl: "",
  });

  const onChange = <K extends keyof Lot>(k: K, v: Lot[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (
      !form.id.trim() ||
      !form.title.trim() ||
      !form.subtitle.trim() ||
      !form.description.trim() ||
      !form.imageUrl.trim()
    ) {
      Alert.alert("Missing fields", "Please fill all text fields.");
      return;
    }
    if (!Number.isFinite(form.qtyKg) || !Number.isFinite(form.basePrice)) {
      Alert.alert("Invalid numbers", "Qty and Base Price must be numbers.");
      return;
    }
    if (lots.some((l) => l.id === form.id.trim())) {
      Alert.alert("Duplicate ID", `Lot with id "${form.id}" already exists.`);
      return;
    }

    addLot({
      ...form,
      id: form.id.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      qtyKg: Number(form.qtyKg),
      basePrice: Number(form.basePrice),
    });

    Alert.alert("Added", `Lot "${form.id}" created.`);
    setForm({
      id: "",
      title: "",
      subtitle: "",
      qtyKg: 0,
      basePrice: 0,
      description: "",
      imageUrl: "",
    });
  };

  const askDelete = (id: string) => {
    Alert.alert("Delete lot", `Remove lot "${id}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => removeLot(id),
      },
    ]);
  };

  const renderItem = ({ item }: { item: Lot }) => (
    <View style={[styles.card, isDark && styles.cardDark]}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={styles.thumbWrap}>
          <Image
            source={{ uri: item.imageUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, isDark && styles.textDark]}>
            {item.title} • <Text style={{ fontWeight: "900" }}>{item.subtitle}</Text>
          </Text>
          <Text style={[styles.meta, isDark && styles.textDark]}>
            {item.qtyKg} kg • Base ₹{item.basePrice}
          </Text>
          <Text style={[styles.desc, isDark && styles.textDark]} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.deleteBtn} onPress={() => askDelete(item.id)}>
        <Text style={styles.deleteBtnText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.screen, isDark && styles.screenDark]}>
      {/* Header */}
      <View style={[styles.header, isDark && styles.screenDark]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.h1, isDark && styles.textDark]}>Manage Lots (Admin)</Text>
      </View>

      {/* Form */}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 10 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.form, isDark && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Add new lot</Text>

          <TextInput
            placeholder="ID (e.g. AG-4)"
            placeholderTextColor="#8893a4"
            value={form.id}
            onChangeText={(t) => onChange("id", t)}
            style={[styles.input, isDark && styles.inputDark]}
          />
          <TextInput
            placeholder="Title"
            placeholderTextColor="#8893a4"
            value={form.title}
            onChangeText={(t) => onChange("title", t)}
            style={[styles.input, isDark && styles.inputDark]}
          />
          <TextInput
            placeholder="Subtitle"
            placeholderTextColor="#8893a4"
            value={form.subtitle}
            onChangeText={(t) => onChange("subtitle", t)}
            style={[styles.input, isDark && styles.inputDark]}
          />
          <TextInput
            placeholder="Quantity kg"
            placeholderTextColor="#8893a4"
            keyboardType="numeric"
            value={String(form.qtyKg || "")}
            onChangeText={(t) => onChange("qtyKg", Number(t))}
            style={[styles.input, isDark && styles.inputDark]}
          />
          <TextInput
            placeholder="Base price"
            placeholderTextColor="#8893a4"
            keyboardType="numeric"
            value={String(form.basePrice || "")}
            onChangeText={(t) => onChange("basePrice", Number(t))}
            style={[styles.input, isDark && styles.inputDark]}
          />
          <TextInput
            placeholder="Description"
            placeholderTextColor="#8893a4"
            value={form.description}
            onChangeText={(t) => onChange("description", t)}
            style={[styles.input, isDark && styles.inputDark, { height: 80 }]}
            multiline
          />
          <TextInput
            placeholder="Image URL"
            placeholderTextColor="#8893a4"
            value={form.imageUrl}
            onChangeText={(t) => onChange("imageUrl", t)}
            style={[styles.input, isDark && styles.inputDark]}
          />

          <TouchableOpacity style={styles.addBtn} onPress={submit}>
            <Text style={styles.addBtnText}>Add Lot</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Text style={[styles.sectionTitle, isDark && styles.textDark, { paddingHorizontal: 16, marginTop: 8 }]}>
        Existing lots
      </Text>
      <FlatList
        data={lots}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f9fc" },
  screenDark: { backgroundColor: "#111" },

  textDark: { color: "#fff" },

  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  backBtn: {
    backgroundColor: "#0ea5ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  backTxt: { color: "#fff", fontWeight: "700" },
  h1: { fontSize: 24, fontWeight: "800" },

  form: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    elevation: 2,
  },
  cardDark: {
    backgroundColor: "#1e1e1e",
  },

  sectionTitle: { fontSize: 18, fontWeight: "800", marginBottom: 10 },
  input: {
    backgroundColor: "#eef3f8",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  inputDark: {
    backgroundColor: "#222",
    color: "#fff",
  },

  addBtn: {
    backgroundColor: "#0ea5ff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "800", fontSize: 16 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    elevation: 2,
  },

  thumbWrap: {
    width: 100,
    height: 90,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#e6ebf1",
  },

  cardTitle: { fontSize: 18, fontWeight: "700" },
  meta: { marginTop: 4, color: "#6b7280", fontWeight: "600" },
  desc: { marginTop: 6, color: "#606b7a" },

  deleteBtn: {
    alignSelf: "flex-end",
    marginTop: 10,
    backgroundColor: "#ef4444",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteBtnText: { color: "#fff", fontWeight: "800" },
});

