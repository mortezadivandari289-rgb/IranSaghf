import React from "react";
import { Text as NativeText, StyleSheet } from "react-native";
import { palette } from "../theme";

export default function AppText({ children, style, weight = "regular", align = "right", fullWidth = true, ...props }) {
  return (
    <NativeText
      {...props}
      style={[
        styles.base,
        weight === "medium" && styles.medium,
        weight === "bold" && styles.bold,
        { textAlign: align, writingDirection: "rtl" },
        fullWidth && styles.fullWidth,
        style,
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
