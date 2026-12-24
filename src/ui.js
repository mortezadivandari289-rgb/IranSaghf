/**
 * کامپوننت‌های پایه UI — طرح ۱+۴، راست‌چین ثابت، فونت وزیرمتن
 */
import React from "react";
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ALIGN_END,
  ROW,
  colors,
  font,
  radius,
  shadow,
  space,
  textBase,
  typography,
} from "./theme";

/** متن فارسی با وزیرمتن و راست‌چین */
export function Text({ style, weight = "regular", ...props }) {
  const family =
    weight === "bold"
      ? font.bold
      : weight === "semiBold"
        ? font.semiBold
        : weight === "medium"
          ? font.medium
          : weight === "extraBold"
            ? font.extraBold
            : font.regular;
  return (
    <RNText
      {...props}
      style={[{ ...textBase, fontFamily: family }, style]}
    />
  );
}

/** ورودی راست‌چین */
export function TextInput({ style, ...props }) {
  return (
    <RNTextInput
      {...props}
      placeholderTextColor={colors.textMuted}
      style={[styles.input, style]}
      textAlign="right"
    />
  );
}

/** دکمه اصلی / ثانویه */
export function Button({
  title,
  onPress,
  secondary = false,
  small = false,
  disabled = false,
  style,
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.btn,
        secondary && styles.btnSecondary,
        small && styles.btnSmall,
        disabled && styles.btnDisabled,
        style,
      ]}
    >
      <Text
        weight="bold"
        style={[
          styles.btnText,
          secondary && styles.btnTextSecondary,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

/** کارت سفید با گوشه گرد — طرح ۴ */
export function Card({ children, style, onPress }) {
  const body = <View style={[styles.card, style]}>{children}</View>;
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
        {body}
      </TouchableOpacity>
    );
  }
  return body;
}

/** ردیف افقی با ترتیب بصری راست‌به‌چپ */
export function Row({ children, style, between = false, gap = space.sm }) {
  return (
    <View
      style={[
        {
          flexDirection: ROW,
          alignItems: "center",
          gap,
          justifyContent: between ? "space-between" : "flex-start",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** بلوک محتوا چسبیده به راست */
export function AlignEnd({ children, style }) {
  return (
    <View style={[{ width: "100%", alignItems: ALIGN_END }, style]}>
      {children}
    </View>
  );
}

/** هدر تیره مینیمال */
export function AppHeader({ title, subtitle, right, left }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerBrand}>
        <Text weight="extraBold" style={styles.headerTitle}>
          {title}
        </Text>
        {!!subtitle && (
          <Text style={styles.headerSub}>{subtitle}</Text>
        )}
      </View>
      <View style={styles.headerActions}>
        {left}
        {right}
      </View>
    </View>
  );
}

/** آیتم کارت لیستی تمام‌عرض — طرح ۴ */
export function ListCard({ title, subtitle, icon, onPress, trailing }) {
  return (
    <Card onPress={onPress} style={styles.listCard}>
      <Row between style={{ width: "100%" }}>
        <View style={styles.listCardText}>
          <Text weight="bold" style={styles.listCardTitle}>
            {title}
          </Text>
          {!!subtitle && (
            <Text style={styles.listCardSub}>{subtitle}</Text>
          )}
        </View>
        <View style={styles.listCardIconWrap}>
          {typeof icon === "string" ? (
            <Text style={styles.listCardIcon}>{icon}</Text>
          ) : (
            icon
          )}
        </View>
      </Row>
      {trailing}
    </Card>
  );
}

const styles = StyleSheet.create({
  input: {
    ...textBase,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    minHeight: 48,
    paddingHorizontal: space.lg,
    fontSize: 14,
    color: colors.text,
  },
  btn: {
    backgroundColor: colors.orange,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.lg,
    marginTop: space.md,
  },
  btnSecondary: {
    backgroundColor: colors.borderSoft,
  },
  btnSmall: {
    minHeight: 40,
    marginTop: space.sm,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnText: {
    ...typography.button,
    width: "auto",
  },
  btnTextSecondary: {
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: space.lg,
    ...shadow,
  },
  header: {
    backgroundColor: colors.dark,
    minHeight: 72,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: ROW,
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerBrand: {
    flex: 1,
    alignItems: ALIGN_END,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 20,
    textAlign: "right",
    width: "100%",
  },
  headerSub: {
    color: "#C5CAD1",
    fontSize: 11,
    marginTop: 2,
    textAlign: "right",
    width: "100%",
  },
  headerActions: {
    flexDirection: ROW,
    alignItems: "center",
    gap: space.sm,
  },
  listCard: {
    marginBottom: space.md,
    paddingVertical: space.lg,
  },
  listCardText: {
    flex: 1,
    alignItems: ALIGN_END,
    paddingStart: space.md,
  },
  listCardTitle: {
    fontSize: 15,
    textAlign: "right",
    width: "100%",
  },
  listCardSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: "right",
    width: "100%",
  },
  listCardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  listCardIcon: {
    fontSize: 20,
    color: colors.orange,
  },
});
