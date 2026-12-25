import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, View } from "react-native";
import { palette, spacing } from "../theme";

export default function Screen({ children, scroll = true, style, contentStyle }) {
  const content = scroll ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, contentStyle]}>{children}</View>
  );

  return <SafeAreaView style={[styles.safe, style]}>{content}</SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, direction: "rtl", backgroundColor: palette.canvas },
  scroll: { flex: 1, direction: "rtl" },
  content: { padding: spacing.lg, gap: spacing.md, direction: "rtl", alignItems: "stretch" },
  fill: { flex: 1 },
});
