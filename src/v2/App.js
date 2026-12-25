import React from "react";
import { ActivityIndicator, StatusBar, StyleSheet, TouchableOpacity, View } from "react-native";
import { useFonts, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_700Bold } from "@expo-google-fonts/vazirmatn";
import Screen from "./components/Screen";
import AppText from "./components/AppText";
import CatalogScreen from "./features/catalog/CatalogScreen";
import RtlDiagnosticScreen from "./features/rtl/RtlDiagnosticScreen";
import PRODUCTS from "../data/products";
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

function Header({ title, onBack }) {
  return (
    <View style={styles.pageHeader}>
      <TouchableOpacity onPress={onBack} style={styles.backSmall}><AppText weight="medium" style={styles.backText}>بازگشت</AppText></TouchableOpacity>
      <AppText weight="bold" style={styles.heading}>{title}</AppText>
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_700Bold });
  const [role, setRole] = React.useState(null);
  const [cart, setCart] = React.useState({});
  const [screen, setScreen] = React.useState("catalog");
  const [localRequests, setLocalRequests] = React.useState([]);

  const changeCart = React.useCallback((id, delta) => {
    setCart((old) => {
      const next = { ...old };
      const amount = (next[id] || 0) + delta;
      if (amount <= 0) delete next[id];
      else next[id] = amount;
      return next;
    });
  }, []);

  if (!fontsLoaded) return <View style={styles.loading}><ActivityIndicator size="large" color={palette.primary} /></View>;

  if (screen === "rtl-test") {
    return <><StatusBar barStyle="dark-content" backgroundColor={palette.canvas} /><RtlDiagnosticScreen onBack={() => setScreen("catalog")} /></>;
  }

  if (role === "customer" && screen === "catalog") {
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => { setRole(null); setScreen("catalog"); }}><AppText fullWidth={false} style={styles.topLink}>خروج از محیط آزمایشی</AppText></TouchableOpacity>
          <AppText weight="bold" fullWidth={false} style={styles.topTitle}>ایران سقف · مشتری</AppText>
        </View>
        <CatalogScreen cart={cart} onCartChange={changeCart} onOpenCart={() => setScreen("cart")} />
      </>
    );
  }

  if (role === "customer" && screen === "cart") {
    const selected = PRODUCTS.filter((p) => cart[p.id] > 0);
    const total = Object.values(cart).reduce((sum, value) => sum + value, 0);
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
        <Screen>
          <Header title="سبد سفارش" onBack={() => setScreen("catalog")} />
          {selected.length === 0 ? <AppText style={styles.description}>سبد سفارش خالی است.</AppText> : selected.map((p) => (
            <View key={p.id} style={styles.cartItem}>
              <View style={styles.cartInfo}>
                <AppText weight="bold">{p.name}</AppText>
                <AppText style={styles.meta}>کد کالا: {p.code} · تعداد: {cart[p.id]}</AppText>
              </View>
              <View style={styles.inlineActions}>
                <TouchableOpacity onPress={() => changeCart(p.id, 1)} style={styles.qty}><AppText weight="bold" align="center">+</AppText></TouchableOpacity>
                <TouchableOpacity onPress={() => changeCart(p.id, -1)} style={styles.qty}><AppText weight="bold" align="center">−</AppText></TouchableOpacity>
              </View>
            </View>
          ))}
          <View style={styles.submitPanel}>
            <AppText weight="bold">{total} عدد از {selected.length} قلم کالا</AppText>
            <AppText style={styles.meta}>این مرحله فقط پیش‌نویس محلی است؛ هنوز به فروشگاه ارسال نمی‌شود.</AppText>
            <TouchableOpacity disabled={!total} onPress={() => {
              const request = { id: "DRAFT-" + Date.now(), items: selected.map((p) => ({ id: p.id, name: p.name, code: p.code, quantity: cart[p.id] })) };
              setLocalRequests((old) => [request, ...old]);
              setCart({});
              setScreen("requests");
            }} style={[styles.primary, !total && styles.disabled]}>
              <AppText weight="bold" style={styles.primaryText}>ثبت پیش‌نویس سفارش</AppText>
            </TouchableOpacity>
          </View>
        </Screen>
      </>
    );
  }

  if (role === "customer" && screen === "requests") {
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
        <Screen>
          <Header title="پیش‌نویس‌های سفارش" onBack={() => setScreen("catalog")} />
          {localRequests.length === 0 ? <AppText style={styles.description}>هنوز پیش‌نویسی ثبت نشده است.</AppText> : localRequests.map((request) => (
            <View key={request.id} style={styles.cartItem}>
              <View style={styles.cartInfo}>
                <AppText weight="bold">پیش‌نویس {request.id.slice(-6)}</AppText>
                <AppText style={styles.meta}>{request.items.length} قلم کالا · ذخیره‌شده فقط در همین اجرا</AppText>
                {request.items.map((item) => <AppText key={item.id} style={styles.meta}>{item.name} — {item.quantity}</AppText>)}
              </View>
            </View>
          ))}
        </Screen>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      <Screen>
        <View style={styles.brand}>
          <View style={styles.brandMark}><AppText weight="bold" align="center" style={styles.markText}>IS</AppText></View>
          <AppText weight="bold" align="center" style={styles.brandName}>ایران سقف</AppText>
          <AppText align="center" style={styles.brandSub}>سامانه سفارش‌گیری و ارتباط با فروشگاه</AppText>
        </View>
        {role === null ? (
          <>
            <AppText weight="bold" style={styles.heading}>به ایران سقف خوش آمدید</AppText>
            <AppText style={styles.description}>برای ادامه، محیط موردنظر را انتخاب کنید.</AppText>
            <Choice title="پنل مشتری" description="مشاهده کالاها، جست‌وجو و ساخت پیش‌نویس سفارش" onPress={() => { setRole("customer"); setScreen("catalog"); }} />
            <Choice title="پنل فروشنده" description="پنل مستقل فروشنده در مرحله بعد ساخته می‌شود." onPress={() => setRole("seller")} />
          </>
        ) : (
          <View style={styles.notice}>
            <AppText weight="bold" style={styles.heading}>پنل فروشنده</AppText>
            <AppText style={styles.description}>این بخش هنوز پیاده‌سازی نشده و ورود واقعی فروشنده در این نسخه فعال نیست.</AppText>
            <TouchableOpacity accessibilityRole="button" onPress={() => setRole(null)} style={styles.back}><AppText weight="medium" style={styles.backText}>بازگشت</AppText></TouchableOpacity>
          </View>
        )}
        <TouchableOpacity onPress={() => setScreen("rtl-test")} style={styles.testLink}><AppText weight="medium" style={styles.link}>اجرای آزمایش فنی راست‌چین</AppText></TouchableOpacity>
        <AppText style={styles.footer}>بازنویسی مستقل نسخه ۲ · مرحله کاتالوگ</AppText>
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
  heading: { fontSize: 20, marginTop: spacing.md, textAlign: "right", writingDirection: "rtl", alignSelf: "stretch" },
  description: { color: palette.muted, lineHeight: 23, textAlign: "right", writingDirection: "rtl", alignSelf: "stretch" },
  choice: { backgroundColor: palette.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: palette.border, padding: spacing.lg, gap: spacing.sm, direction: "rtl", alignItems: "stretch" },
  choiceTitle: { fontSize: 18, textAlign: "right", writingDirection: "rtl", alignSelf: "stretch" },
  link: { color: palette.primary, marginTop: spacing.xs, textAlign: "right", writingDirection: "rtl", alignSelf: "stretch" },
  notice: { backgroundColor: palette.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: palette.border, padding: spacing.lg, gap: spacing.md },
  back: { backgroundColor: palette.primary, borderRadius: radii.md, padding: spacing.md, alignItems: "center" },
  backText: { color: "#FFFFFF" },
  footer: { color: palette.muted, textAlign: "center", fontSize: 11, marginTop: spacing.xl },
  testLink: { alignSelf: "stretch", padding: spacing.md, borderWidth: 1, borderColor: palette.primary, borderRadius: radii.md, alignItems: "center" },
  topBar: { backgroundColor: palette.surface, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderBottomWidth: 1, borderColor: palette.border, flexDirection: "row", direction: "rtl", justifyContent: "space-between", alignItems: "center" },
  topTitle: { color: palette.navy },
  topLink: { color: palette.primary, fontSize: 11 },
  pageHeader: { gap: spacing.md, alignItems: "flex-start", direction: "rtl" },
  backSmall: { paddingVertical: spacing.xs },
  cartItem: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, padding: spacing.md, flexDirection: "row", direction: "rtl", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  cartInfo: { flex: 1, gap: 5 },
  meta: { color: palette.muted, fontSize: 11, lineHeight: 18 },
  inlineActions: { flexDirection: "row", direction: "rtl", gap: spacing.xs },
  qty: { minWidth: 34, height: 34, borderRadius: radii.sm, backgroundColor: palette.sky + "22", alignItems: "center", justifyContent: "center" },
  submitPanel: { padding: spacing.md, borderRadius: radii.md, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, gap: spacing.sm },
  primary: { backgroundColor: palette.primary, borderRadius: radii.md, minHeight: 46, justifyContent: "center", alignItems: "center" },
  disabled: { opacity: 0.4 },
  primaryText: { color: "#FFFFFF" },
});
