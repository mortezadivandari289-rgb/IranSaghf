import React from "react";
import { Text as NativeText, StyleSheet, I18nManager, Platform } from "react-native";
import { palette } from "../theme";

export default function AppText({ children, style, weight = "regular", align, fullWidth = true, ...props }) {
  // React Native mirrors physical left/right text alignment in native RTL layouts.
  // In an RTL app, use "left" in JS to render text at the visual right edge.
  const requestedAlign = align ?? StyleSheet.flatten(style)?.textAlign ?? "right";
  const resolvedAlign = I18nManager.isRTL
    ? requestedAlign === "right" ? "left" : requestedAlign === "left" ? "right" : requestedAlign
    : requestedAlign;

  return (
    <NativeText
      {...props}
      style={[
        styles.base,
        weight === "medium" && styles.medium,
        weight === "bold" && styles.bold,
        fullWidth && styles.fullWidth,
        style,
        { textAlign: resolvedAlign },
        Platform.OS === "ios" ? { writingDirection: I18nManager.isRTL ? "rtl" : "ltr" } : null,
      ]}
    >
      {children}
    </NativeText>
  );
}

const styles = StyleSheet.create({
  base: { color: palette.text, fontFamily: "Vazirmatn_400Regular", fontSize: 14, includeFontPadding: false },
  fullWidth: { width: "100%" },
  medium: { fontFamily: "Vazirmatn_500Medium" },
  bold: { fontFamily: "Vazirmatn_700Bold" },
});
