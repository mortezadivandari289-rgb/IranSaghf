import React from "react";
import { Text as NativeText, TextInput as NativeTextInput, StyleSheet, View } from "react-native";

function fontFamilyForWeight(weight) {
  const value = Number(weight || 400);
  if (value >= 700) return "Vazirmatn_700Bold";
  if (value >= 500) return "Vazirmatn_500Medium";
  if (value <= 300) return "Vazirmatn_300Light";
  return "Vazirmatn_400Regular";
}

// One shared Persian text baseline for every screen.
// Defaults come first so a component can intentionally request centered/left text.
export function RTLText({ style, ...props }) {
  const flat = StyleSheet.flatten(style) || {};
  return <NativeText {...props} style={[
    { writingDirection: "rtl", textAlign: "right", fontFamily: fontFamilyForWeight(flat.fontWeight), fontSize: Math.max(Number(flat.fontSize || 14), 12) },
    style
  ]} />;
}

export function RTLTextInput({ style, ...props }) {
  return <NativeTextInput {...props} style={[
    { writingDirection: "rtl", textAlign: "right", fontFamily: "Vazirmatn_400Regular" },
    style
  ]} />;
}


// The single layout-direction boundary for the entire app. Keep native RTL disabled;
// Yoga receives RTL here, while text components independently control text direction.
export function RTLLayoutRoot({ children }) {
  return <View style={styles.layoutRoot}>{children}</View>;
}

const styles = StyleSheet.create({ layoutRoot: { flex: 1, direction: "rtl" } });
