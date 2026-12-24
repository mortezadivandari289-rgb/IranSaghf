/**
 * IranSaghf Design System — طرح ۱ (مینیمال) + طرح ۴ (کارت‌محور)
 * راست‌چین بصری ثابت، مستقل از زبان سیستم تا حد ممکن
 */
import { I18nManager, Platform } from "react-native";

// اجازه RTL؛ force نمی‌کنیم تا دوبار برعکس نشود
I18nManager.allowRTL(true);

/** آیا لایهٔ سیستم RTL است؟ */
export const IS_RTL = I18nManager.isRTL;

/**
 * برای ردیف افقی: اولین فرزند JSX همیشه سمت راست صفحه دیده شود
 * سیستم RTL → row | سیستم LTR → row-reverse
 */
export const ROW = IS_RTL ? "row" : "row-reverse";

/** چسباندن محتوا به لبهٔ راستِ بصری */
export const ALIGN_END = IS_RTL ? "flex-start" : "flex-end";
export const ALIGN_START = IS_RTL ? "flex-end" : "flex-start";

export const colors = {
  bg: "#F3F4F6",
  surface: "#FFFFFF",
  surfaceMuted: "#F8F9FA",
  dark: "#1A1F26",
  darkSoft: "#2A313A",
  text: "#1A1F26",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  border: "#E5E7EB",
  borderSoft: "#EEF0F2",
  orange: "#F07824",
  orangeSoft: "#FFF4EC",
  orangeDeep: "#D96512",
  success: "#0F9D58",
  danger: "#C04438",
  white: "#FFFFFF",
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  full: 999,
};

/** نام فونت‌های بارگذاری‌شده با expo-font / Google Fonts */
export const font = {
  regular: "Vazirmatn_400Regular",
  medium: "Vazirmatn_500Medium",
  semiBold: "Vazirmatn_600SemiBold",
  bold: "Vazirmatn_700Bold",
  extraBold: "Vazirmatn_800ExtraBold",
};

/** استایل پایهٔ متن فارسی — عرض کامل + راست‌چین فیزیکی */
export const textBase = {
  textAlign: "right",
  writingDirection: "rtl",
  fontFamily: font.regular,
  color: colors.text,
};

export const typography = {
  display: {
    ...textBase,
    fontFamily: font.extraBold,
    fontSize: 26,
    lineHeight: 36,
  },
  title: {
    ...textBase,
    fontFamily: font.bold,
    fontSize: 22,
    lineHeight: 32,
  },
  heading: {
    ...textBase,
    fontFamily: font.bold,
    fontSize: 18,
    lineHeight: 28,
  },
  body: {
    ...textBase,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 24,
  },
  bodyStrong: {
    ...textBase,
    fontFamily: font.semiBold,
    fontSize: 14,
    lineHeight: 24,
  },
  caption: {
    ...textBase,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  label: {
    ...textBase,
    fontFamily: font.medium,
    fontSize: 11,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  button: {
    ...textBase,
    fontFamily: font.bold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    color: colors.white,
  },
};

export const shadow = Platform.select({
  ios: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  android: {
    elevation: 2,
  },
  default: {},
});
