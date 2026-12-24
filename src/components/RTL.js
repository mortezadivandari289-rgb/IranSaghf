import React from "react";
import { Text as NativeText, TextInput as NativeTextInput, StyleSheet, View } from "react-native";

function fontFamilyForWeight(weight) {
  const value = Number(weight || 400);
  if (value >= 700) return "Vazirmatn_700Bold";
  if (value >= 500) return "Vazirmatn_500Medium";
  if (value <= 300) return "Vazirmatn_300Light";
  return "Vazirmatn_400Regular";
}

// All Persian text and input direction is defined here, not screen by screen.
export function RTLText({ style, ...props }) {
  const flat = StyleSheet.flatten(style) || {};
  return <NativeText {...props} style={[
    { writingDirection: "rtl", textAlign: "right", fontFamily: fontFamilyForWeight(flat.fontWeight) },
    style
  ]} />;
}

export function RTLTextInput({ style, ...props }) {
  return <NativeTextInput {...props} style={[
    { writingDirection: "rtl", textAlign: "right", textAlignVertical: "center", fontFamily: "Vazirmatn_400Regular" },
    style
  ]} />;
}

// Reusable layout primitives. Rows always start at the right; columns inherit RTL.
export function RTLView({ style, ...props }) {
  return <View {...props} style={[styles.view, style]} />;
}

export function RTLRow({ style, ...props }) {
  return <View {...props} style={[styles.row, style]} />;
}

export function RTLColumn({ style, ...props }) {
  return <View {...props} style={[styles.column, style]} />;
}

// One direction boundary wraps the complete application, including safe areas and panels.
export function RTLLayoutRoot({ children, style, ...props }) {
  return <View {...props} style={[styles.layoutRoot, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  layoutRoot: { flex: 1, width: "100%", direction: "rtl" },
  view: { direction: "rtl" },
  row: { direction: "rtl", flexDirection: "row", alignItems: "center" },
  column: { direction: "rtl", flexDirection: "column", alignItems: "stretch" },
});
