import React, { useState } from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import Screen from "../../components/Screen";
import AppText from "../../components/AppText";
import { palette, radii, spacing } from "../../theme";

function SampleRow({ label, direction, flexDirection = "row" }) {
  return (
    <View style={styles.sampleBlock}>
      <AppText weight="medium">{label}</AppText>
      <View style={[styles.sampleRow, { direction, flexDirection }]}>
        <View style={styles.rightTile}><AppText align="center" weight="bold" style={styles.tileText}>۱ · راست</AppText></View>
        <View style={styles.leftTile}><AppText align="center" weight="bold" style={styles.tileText}>۲ · چپ</AppText></View>
      </View>
    </View>
  );
}

export default function RtlDiagnosticScreen({ onBack }) {
  const [value, setValue] = useState("متن آزمایشی فارسی ۱۲۳");
  return (
    <Screen>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.back}><AppText weight="medium" style={styles.backText}>بازگشت</AppText></TouchableOpacity>
        <AppText weight="bold" style={styles.title}>آزمایش فنی راست‌چین</AppText>
      </View>
      <AppText style={styles.note}>این صفحه برای تشخیص رفتار واقعی React Native روی همین گوشی است. ترتیب دو خانه و محل شروع متن را بررسی می‌کنیم؛ این صفحه هنوز اصلاح نهایی رابط اصلی نیست.</AppText>
      <View style={styles.card}>
        <AppText weight="bold">۱. ردیف با direction: rtl</AppText>
        <SampleRow label="جهت RTL صریح + ردیف معمولی" direction="rtl" />
      </View>
      <View style={styles.card}>
        <AppText weight="bold">۲. ردیف بدون direction</AppText>
        <SampleRow label="فقط flexDirection: row" />
      </View>
      <View style={styles.card}>
        <AppText weight="bold">۳. ردیف معکوس</AppText>
        <SampleRow label="فقط flexDirection: row-reverse" flexDirection="row-reverse" />
      </View>
      <View style={styles.card}>
        <AppText weight="bold">۴. متن و ورودی فارسی</AppText>
        <AppText style={styles.autoText}>متن با تنظیم پیش‌فرض کامپوننت</AppText>
        <AppText style={styles.explicitText}>متن با راست‌چین و جهت RTL صریح</AppText>
        <TextInput value={value} onChangeText={setValue} placeholder="اینجا فارسی تایپ کنید" placeholderTextColor={palette.muted} style={styles.input} />
      </View>
      <View style={styles.card}>
        <AppText weight="bold">۵. مرزهای ظرف</AppText>
        <View style={styles.ruler}><View style={styles.rulerStart}/><View style={styles.rulerEnd}/></View>
        <AppText style={styles.note}>خط سبز سمت راست و خط آبی سمت چپ، مرزهای ظرف آزمایش را نشان می‌دهند.</AppText>
      </View>
      <AppText style={styles.footer}>لطفاً از همین صفحه عکس بفرست؛ ترتیب خانه‌ها و محل متن مشخص می‌کند کدام لایه جهت را نادیده می‌گیرد.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", direction: "rtl", alignItems: "center", justifyContent: "space-between" },
  back: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, backgroundColor: "#E5F2F8", borderRadius: radii.md },
  backText: { color: palette.primary },
  title: { fontSize: 20 },
  note: { color: palette.muted, lineHeight: 23 },
  card: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm },
  sampleBlock: { gap: spacing.xs, marginTop: spacing.sm },
  sampleRow: { width: "100%", minHeight: 58, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, padding: spacing.xs, alignItems: "center", justifyContent: "space-between" },
  rightTile: { width: "46%", minHeight: 42, borderRadius: radii.sm, backgroundColor: "#DDF3E8", alignItems: "center", justifyContent: "center" },
  leftTile: { width: "46%", minHeight: 42, borderRadius: radii.sm, backgroundColor: "#E2EEFC", alignItems: "center", justifyContent: "center" },
  tileText: { fontSize: 12, color: palette.navy },
  autoText: { width: "100%", backgroundColor: "#F1F5F8", padding: spacing.md, borderRadius: radii.sm },
  explicitText: { width: "100%", textAlign: "right", writingDirection: "rtl", backgroundColor: "#E5F2F8", padding: spacing.md, borderRadius: radii.sm },
  input: { width: "100%", minHeight: 50, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, paddingHorizontal: spacing.md, textAlign: "right", writingDirection: "rtl", color: palette.text },
  ruler: { height: 34, width: "100%", borderWidth: 1, borderColor: palette.border, borderRadius: radii.sm, flexDirection: "row", direction: "rtl", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.xs },
  rulerStart: { width: 7, height: 24, backgroundColor: "#21865B" },
  rulerEnd: { width: 7, height: 24, backgroundColor: "#2675D8" },
  footer: { color: palette.muted, fontSize: 12, lineHeight: 22, textAlign: "right" },
});
