// components/parallax-scroll-view.tsx
import React from "react";
import { ScrollView, View, Image, StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");
const HEADER_HEIGHT = 160;

export default function ParallaxScrollView({ children, header }: { children?: React.ReactNode; header?: any }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.headerWrap}>
        {header ? (
          header
        ) : (
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1542291026-7eec264c27ff" }}
            style={styles.headerImage}
            resizeMode="cover"
          />
        )}
      </View>

      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerWrap: { height: HEADER_HEIGHT, width, backgroundColor: "#111" },
  headerImage: { height: HEADER_HEIGHT, width },
  content: { padding: 12, backgroundColor: "#fff" },
});
