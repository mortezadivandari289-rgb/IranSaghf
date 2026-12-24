// Shared visual system for Iran Saghf.
import { StyleSheet } from "react-native";

export const colors = {
  primary: "#1685BC",
  primaryStrong: "#126F9F",
  navy: "#15344B",
  navyDeep: "#102D43",
  sky: "#70C2E8",
  skySoft: "#EAF4FB",
  canvas: "#F3F7FA",
  surface: "#FFFFFF",
  surfaceSoft: "#F7FAFC",
  border: "#DCE8EF",
  borderStrong: "#C9DFEB",
  text: "#15344B",
  textMuted: "#687B88",
  textSubtle: "#82919B",
  success: "#21865B",
  warning: "#B87524",
  danger: "#B84444",
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 14, lg: 18, xl: 22, pill: 999 };
export const typography = {
  caption: 12,
  body: 14,
  bodyLarge: 16,
  section: 18,
  title: 22,
  display: 28,
};

export const surfaces = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.lg,
    shadowColor: colors.navy, shadowOpacity: 0.06, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  input: {
    minHeight: 48, borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.md, color: colors.text,
    textAlign: "right", writingDirection: "rtl",
  },
  primaryButton: {
    minHeight: 48, borderRadius: radius.md, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.lg,
  },
  secondaryButton: {
    minHeight: 44, borderRadius: radius.md, backgroundColor: colors.skySoft,
    borderWidth: 1, borderColor: colors.borderStrong,
    alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.md,
  },
  chip: {
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  chipSelected: { backgroundColor: colors.navy, borderColor: colors.navy },
  rowRtl: { direction: "rtl", flexDirection: "row", alignItems: "center" },
  bottomNav: {
    direction: "rtl", flexDirection: "row", backgroundColor: colors.surface,
    borderTopWidth: 1, borderTopColor: colors.border, minHeight: 66,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.sm,
  },
  productCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
    shadowColor: colors.navy, shadowOpacity: 0.05, shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  roleCard: {
    direction: "rtl", flexDirection: "row", alignItems: "center",
    backgroundColor: colors.surface, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.border, padding: spacing.lg,
    shadowColor: colors.navy, shadowOpacity: 0.06, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
});
