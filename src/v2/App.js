import React, { useEffect } from "react";
import { ActivityIndicator, StatusBar, StyleSheet, TouchableOpacity, View } from "react-native";
import { useFonts, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_700Bold } from "@expo-google-fonts/vazirmatn";
import Screen from "./components/Screen";
import AppText from "./components/AppText";
import { palette, radii, spacing } from "./theme";

function Choice({ title, description, onPress }) {
  return (
    <TouchableOpacity accessibilityRole="button" activeOpacity={0.82} onPress={onPress} style={styles.choice}>
      <AppText weight="bold" style={styles.choiceTitle}>{title}</AppText>
      <AppText style={styles.description}>{description}</AppText>
      <AppText weight="medium" style={styles.link}>ورود به پنل ←</AppText>
    </TouchableOpacity>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Vazirmatn_400Regular,
    Vazirmatn_500Medium,
    Vazirmatn_700Bold,
  });
  const [role, setRole] = React.useState(null);

  useEffect(() => {
    // All layout direction is configured at the native app entry point.
    // Individual components must not reverse rows a second time.
  }, []);

  if (!fontsLoaded) {
    return <View style={styles.loading}><ActivityIndicator size="large" color={palette.primary} /></View>;
  }

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      <Screen>
        <View style={styles.brand}>
          <View style={styles.brandMark}><AppText weight="bold" style={styles.markText}>IS</AppText></View>
          <AppText weight="bold" style={styles.brandName}>ایران سقف</AppText>
          <AppText style={styles.brandSub}>سامانه سفارش‌گیری و ارتباط با فروشگاه</AppText>
        </View>

        {role === null ? (
          <>
            <AppText weight="bold" style={styles.heading}>به ایران سقف خوش آمدید</AppText>
            <AppText style={styles.description}>برای ادامه، محیط موردنظر را انتخاب کنید.</AppText>
            <Choice title="پنل مشتری" description="مشاهده کالاها، ثبت سفارش و پیگیری پیشنهاد قیمت" onPress={() => setRole("customer")} />
            <Choice title="پنل فروشنده" description="مدیریت درخواست‌ها، قیمت‌گذاری و کارتابل فروشگاه" onPress={() => setRole("seller")} />
          </>
        ) : (
          <View style={styles.notice}>
            <AppText weight="bold" style={styles.heading}>{role === "customer" ? "پنل مشتری" : "پنل فروشنده"}</AppText>
            <AppText style={styles.description}>پایه نسخه جدید ساخته شده است. امکانات این پنل در مرحله‌های بعدی به‌صورت مستقل پیاده‌سازی و آزمون می‌شوند.</AppText>
            <TouchableOpacity accessibilityRole="button" onPress={() => setRole(null)} style={styles.back}>
              <AppText weight="medium" style={styles.backText}>بازگشت به انتخاب پنل</AppText>
            </TouchableOpacity>
          </View>
        )}
        <AppText style={styles.footer}>نسخه بازنویسی‌شده · مرحله پایه رابط</AppText>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.canvas },
  brand: { alignItems: "center", paddingVertical: spacing.xl, gap: spacing.xs },
  brandMark: { width: 58, height: 58, borderRadius: 18, backgroundColor: palette.navy, alignItems: "center", justifyContent: "center" },
  markText: { color: "#FFFFFF", fontSize: 20 },
  brandName: { fontSize: 26, color: palette.navy },
  brandSub: { color: palette.muted, fontSize: 12 },
  heading: { fontSize: 20, marginTop: spacing.md },
  description: { color: palette.muted, lineHeight: 23 },
  choice: { backgroundColor: palette.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: palette.border, padding: spacing.lg, gap: spacing.sm },
  choiceTitle: { fontSize: 18 },
  link: { color: palette.primary, marginTop: spacing.xs },
  notice: { backgroundColor: palette.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: palette.border, padding: spacing.lg, gap: spacing.md },
  back: { backgroundColor: palette.primary, borderRadius: radii.md, padding: spacing.md, alignItems: "center" },
  backText: { color: "#FFFFFF" },
  footer: { color: palette.muted, textAlign: "center", fontSize: 11, marginTop: spacing.xl },
});
