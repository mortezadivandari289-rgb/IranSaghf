import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  useFonts,
  Vazirmatn_400Regular,
  Vazirmatn_500Medium,
  Vazirmatn_600SemiBold,
  Vazirmatn_700Bold,
  Vazirmatn_800ExtraBold,
} from "@expo-google-fonts/vazirmatn";
import AuthScreen from "./src/screens/AuthScreen";
import { signOut } from "./src/services/auth";
import SellerPanel from "./src/screens/SellerPanel";
import PRODUCTS, { CATEGORIES } from "./src/data/products";
import {
  ALIGN_END,
  ROW,
  colors,
  font,
  radius,
  shadow,
  space,
  textBase,
} from "./src/theme";
import { Text, TextInput, Button, Card, Row, AppHeader, ListCard } from "./src/ui";

const TABS = [
  ["home", "خانه", "⌂"],
  ["products", "محصولات", "▦"],
  ["orders", "سفارش‌ها", "▤"],
  ["tasks", "کارتابل", "☷"],
  ["account", "حساب من", "●"],
];

function Quantity({ value, onMinus, onPlus }) {
  return (
    <View style={s.qtyRow}>
      <TouchableOpacity accessibilityRole="button" style={s.qtyBtn} onPress={onMinus}>
        <Text weight="bold" style={s.qtyBtnText}>−</Text>
      </TouchableOpacity>
      <Text weight="bold" style={s.qtyValue}>{value}</Text>
      <TouchableOpacity accessibilityRole="button" style={s.qtyBtn} onPress={onPlus}>
        <Text weight="bold" style={s.qtyBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const ProductCard = React.memo(function ProductCard({ p, layout, quantity, onQty }) {
  return (
    <Card style={[s.product, layout === "list" && s.productRow]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onQty(p.id, 1)}
        style={[s.visual, layout === "list" && s.visualList]}
      >
        <View style={s.visualFrame}>
          <Text style={s.visualIcon}>▧</Text>
          <Text style={s.visualHint}>برای افزودن لمس کنید</Text>
        </View>
      </TouchableOpacity>
      <View style={s.productInfo}>
        <Text weight="medium" style={s.productCategory}>
          {p.mainCategory || p.category}
          {p.subCategory ? " · " + p.subCategory : ""}
        </Text>
        <Text weight="bold" style={s.productName}>{p.name}</Text>
        {!!p.description && <Text style={s.productDesc}>{p.description}</Text>}
        {!!p.unit && <Text style={s.unit}>{p.unit}</Text>}
        {quantity > 0 ? (
          <Quantity value={quantity} onMinus={() => onQty(p.id, -1)} onPlus={() => onQty(p.id, 1)} />
        ) : (
          <Button title="افزودن به سفارش" small onPress={() => onQty(p.id, 1)} />
        )}
      </View>
    </Card>
  );
});

function MainApp() {
  const [role, setRole] = useState(null);
  const [adminSession, setAdminSession] = useState(null);
  const [customerSession, setCustomerSession] = useState(null);
  const [products, setProducts] = useState(PRODUCTS);
  const [productsLoaded, setProductsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem("iran-saghf.products.v1")
      .then((raw) => {
        if (active && raw) {
          const saved = JSON.parse(raw);
          if (
            Array.isArray(saved) &&
            !(saved.length === 8 && saved.every((p) => String(p.id).startsWith("p")))
          ) {
            setProducts(saved);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setProductsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (productsLoaded) {
      AsyncStorage.setItem("iran-saghf.products.v1", JSON.stringify(products)).catch(() => {});
    }
  }, [products, productsLoaded]);

  const [active, setActive] = useState("home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("همه");
  const [subCategory, setSubCategory] = useState("همه");
  const [layout, setLayout] = useState("grid");
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState([]);
  const [customerOrderId, setCustomerOrderId] = useState(null);
  const [customerDraft, setCustomerDraft] = useState(null);
  const [customerEditing, setCustomerEditing] = useState(false);
  const customerOrder = orders.find((order) => order.id === customerOrderId) || null;
  const canCustomerRespond = customerOrder?.status === "پیشنهاد قیمت و زمان ارسال شد";
  const [notice, setNotice] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [workflowDataLoaded, setWorkflowDataLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.multiGet([
      "iran-saghf.cart.v1",
      "iran-saghf.orders.v1",
      "iran-saghf.notifications.v1",
    ])
      .then((entries) => {
        if (!active) return;
        const saved = Object.fromEntries(entries);
        if (saved["iran-saghf.cart.v1"]) setCart(JSON.parse(saved["iran-saghf.cart.v1"]));
        if (saved["iran-saghf.orders.v1"]) setOrders(JSON.parse(saved["iran-saghf.orders.v1"]));
        if (saved["iran-saghf.notifications.v1"])
          setNotifications(JSON.parse(saved["iran-saghf.notifications.v1"]));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setWorkflowDataLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!workflowDataLoaded) return;
    AsyncStorage.multiSet([
      ["iran-saghf.cart.v1", JSON.stringify(cart)],
      ["iran-saghf.orders.v1", JSON.stringify(orders)],
      ["iran-saghf.notifications.v1", JSON.stringify(notifications)],
    ]).catch(() => {});
  }, [cart, orders, notifications, workflowDataLoaded]);

  const unreadCount = notifications.filter(
    (item) => !item.read && (item.audience === "all" || item.audience === "customer")
  ).length;
  function addNotification(title, body, audience = "all") {
    setNotifications((old) => [
      {
        id: "N-" + Date.now(),
        title,
        body,
        audience,
        date: new Date().toLocaleString("fa-IR"),
        read: false,
      },
      ...old,
    ]);
  }
  function markNotificationsRead(audience = "customer") {
    setNotifications((old) =>
      old.map((item) =>
        item.audience === "all" || item.audience === audience ? { ...item, read: true } : item
      )
    );
  }
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const selected = products.filter((p) => cart[p.id] > 0);
  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === "همه" || (p.mainCategory || p.category) === category) &&
          (subCategory === "همه" || p.subCategory === subCategory) &&
          (!query.trim() ||
            [p.name, p.code, p.mainCategory, p.subCategory, p.category, p.description]
              .filter(Boolean)
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()))
      ),
    [products, category, subCategory, query]
  );

  function qty(id, delta) {
    setCart((old) => {
      const next = { ...old };
      const value = (next[id] || 0) + delta;
      if (value <= 0) delete next[id];
      else next[id] = value;
      return next;
    });
  }
  const handleProductQty = React.useCallback((id, delta) => {
    setCart((old) => {
      const next = { ...old };
      const value = (next[id] || 0) + delta;
      if (value <= 0) delete next[id];
      else next[id] = value;
      return next;
    });
  }, []);
  function submit() {
    if (!cartCount) {
      setNotice("ابتدا کالاهای موردنیاز را انتخاب کنید.");
      return;
    }
    const order = {
      id: "IS-" + String(orders.length + 1).padStart(4, "0"),
      date: new Date().toLocaleDateString("fa-IR"),
      items: selected.map((p) => ({
        name: p.name,
        qty: cart[p.id],
        unit: p.unit,
        unitPrice: null,
        prepDays: null,
      })),
      status: "در انتظار بررسی فروشنده",
    };
    setOrders((old) => [order, ...old]);
    addNotification(
      "درخواست سفارش جدید",
      `سفارش ${order.id} برای بررسی فروشنده ثبت شد.`,
      "seller"
    );
    setCart({});
    setNotice("درخواست در نسخه آزمایشی ثبت شد.");
    setActive("orders");
  }
  function go(screen) {
    setActive(screen);
    setNotice("");
    setCustomerOrderId(null);
    setCustomerDraft(null);
    setCustomerEditing(false);
  }
  function openCustomerOrder(order) {
    setCustomerOrderId(order.id);
    setCustomerDraft(order.items.map((item) => ({ ...item })));
    setCustomerEditing(false);
  }
  function cancelCustomerOrder() {
    if (!customerOrder || customerOrder.status === "تأیید نهایی مشتری") return;
    setOrders((old) =>
      old.map((order) =>
        order.id === customerOrder.id ? { ...order, status: "سفارش توسط مشتری لغو شد" } : order
      )
    );
    addNotification("لغو سفارش", `مشتری سفارش ${customerOrder.id} را لغو کرد.`, "seller");
    setCustomerDraft(null);
    setCustomerEditing(false);
    setCustomerOrderId(null);
    setNotice("سفارش لغو شد.");
  }
  function updateCustomerDraft(index, patch) {
    setCustomerDraft((old) => old.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }
  function saveCustomerChanges() {
    if (!customerOrder || !customerDraft) return;
    if (!customerDraft.length) {
      setOrders((old) =>
        old.map((order) =>
          order.id === customerOrder.id
            ? { ...order, items: [], status: "سفارش توسط مشتری لغو شد" }
            : order
        )
      );
    } else {
      setOrders((old) =>
        old.map((order) =>
          order.id === customerOrder.id
            ? {
                ...order,
                items: customerDraft.map((item) => ({
                  ...item,
                  unitPrice: null,
                  prepDays: null,
                })),
                status: "نیازمند بررسی مجدد فروشنده",
              }
            : order
        )
      );
      addNotification(
        "درخواست اصلاح سفارش",
        `مشتری تغییرات سفارش ${customerOrder.id} را برای بررسی مجدد فرستاد.`,
        "seller"
      );
    }
    setCustomerDraft(null);
    setCustomerEditing(false);
    setCustomerOrderId(null);
    setNotice("تغییرات سفارش برای فروشنده ارسال شد.");
  }
  function acceptCustomerQuote() {
    if (!customerOrder) return;
    setOrders((old) =>
      old.map((order) =>
        order.id === customerOrder.id ? { ...order, status: "تأیید نهایی مشتری" } : order
      )
    );
    addNotification(
      "فاکتور تأیید شد",
      `مشتری سفارش ${customerOrder.id} را تأیید نهایی کرد.`,
      "seller"
    );
    setCustomerOrderId(null);
    setCustomerDraft(null);
    setCustomerEditing(false);
    setNotice("پیشنهاد فروشنده تأیید شد.");
  }
  async function leaveSeller() {
    try {
      await signOut("admin");
    } catch {}
    setAdminSession(null);
    setRole(null);
  }
  async function leaveCustomer() {
    try {
      await signOut("customer");
    } catch {}
    setCustomerSession(null);
    setRole(null);
  }

  if (!role) {
    return (
      <SafeAreaView style={s.safe} edges={["top", "right", "bottom", "left"]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.dark} />
        <View style={s.roleWrap}>
          <Card style={s.roleHero}>
            <Text weight="medium" style={s.roleEyebrow}>IRAN SAGHF</Text>
            <Text weight="extraBold" style={s.roleTitle}>ایران سقف</Text>
            <Text style={s.roleSub}>برای ورود به محیط آزمایشی، فضای موردنظر را انتخاب کنید.</Text>
          </Card>
          <ListCard
            title="پنل مشتری"
            subtitle="مشاهده کالاها، سبد خرید و ثبت و پیگیری سفارش"
            icon="●"
            onPress={() => { setRole("customer-auth"); setActive("home"); }}
          />
          <ListCard
            title="پنل فروشنده"
            subtitle="مدیریت درخواست‌ها، قیمت‌گذاری و زمان آماده‌سازی"
            icon="▣"
            onPress={() => { setRole("seller-auth"); setActive("seller"); }}
          />
          <Text style={s.roleNote}>
            ورود به پنل فروشنده فقط با حسابی امکان‌پذیر است که مدیر اصلی در سامانه مجوز داده باشد.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (role === "customer-auth") {
    return (
      <SafeAreaView style={s.safe} edges={["top", "right", "bottom", "left"]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.dark} />
        <View style={{ flex: 1, padding: space.lg, justifyContent: "center" }}>
          <AuthScreen
            onAuthorized={(session) => {
              setCustomerSession(session);
              setRole("customer");
              setActive("home");
            }}
            onCancel={() => setRole(null)}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (role === "seller-auth") {
    return (
      <SafeAreaView style={s.safe} edges={["top", "right", "bottom", "left"]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.dark} />
        <View style={{ flex: 1, padding: space.lg, justifyContent: "center" }}>
          <AuthScreen
            adminOnly
            onAuthorized={(session) => {
              setAdminSession(session);
              setRole("seller");
            }}
            onCancel={() => setRole(null)}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (role === "seller") {
    return (
      <SafeAreaView style={s.safe} edges={["top", "right", "bottom", "left"]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.dark} />
        <AppHeader
          title="ایران سقف"
          subtitle="محیط مدیریت فروشگاه"
          right={
            <TouchableOpacity style={s.chipBtn} onPress={leaveSeller}>
              <Text weight="semiBold" style={s.chipBtnText}>خروج از پنل</Text>
            </TouchableOpacity>
          }
        />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="height">
          <ScrollView style={s.scroller} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            <SellerPanel
              adminAuthenticated={adminSession?.user?.role === "admin"}
              adminSession={adminSession}
              orders={orders}
              products={products}
              onUpdateProducts={setProducts}
              notifications={notifications.filter((item) => item.audience === "all" || item.audience === "seller")}
              onBack={leaveSeller}
              onUpdateOrder={(id, patch) => {
                setOrders((old) => old.map((order) => (order.id === id ? { ...order, ...patch } : order)));
                if (patch.status === "پیشنهاد قیمت و زمان ارسال شد") {
                  addNotification("پیشنهاد قیمت آماده شد", `فروشنده برای سفارش ${id} قیمت و زمان آماده‌سازی ثبت کرد.`, "customer");
                }
              }}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={["top", "right", "bottom", "left"]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.dark} />
      <AppHeader
        title="ایران سقف"
        subtitle="سامانه سفارش‌گیری و فروش"
        right={
          <TouchableOpacity style={s.chipBtn} onPress={() => { markNotificationsRead("customer"); go("tasks"); }}>
            <Text weight="semiBold" style={s.chipBtnText}>اعلان‌ها</Text>
            <View style={s.badge}><Text weight="bold" style={s.badgeText}>{unreadCount}</Text></View>
          </TouchableOpacity>
        }
        left={
          <TouchableOpacity style={s.chipBtn} onPress={() => go("cart")}>
            <Text weight="semiBold" style={s.chipBtnText}>سبد</Text>
            <View style={s.badge}><Text weight="bold" style={s.badgeText}>{cartCount}</Text></View>
          </TouchableOpacity>
        }
      />

      <ScrollView style={s.scroller} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {active === "home" && (
          <>
            <Text weight="extraBold" style={s.heading}>به ایران سقف خوش آمدید</Text>
            <Text style={s.sub}>کالاهای موردنیاز پروژه‌تان را انتخاب و درخواست سفارش ثبت کنید.</Text>
            <TouchableOpacity style={s.searchBox} onPress={() => go("products")}>
              <Text style={s.searchHint}>⌕  جستجوی کالا و محصولات</Text>
            </TouchableOpacity>
            <Card style={s.hero}>
              <Text weight="bold" style={s.eyebrow}>ثبت سفارش آسان</Text>
              <Text weight="extraBold" style={s.heroTitle}>هر آنچه برای سقف کاذب نیاز دارید</Text>
              <Text style={s.heroText}>محصولات را انتخاب کنید؛ فروشگاه پس از بررسی، قیمت و زمان آماده‌سازی را اعلام می‌کند.</Text>
              <Button title="مشاهده محصولات" onPress={() => go("products")} />
            </Card>
            <Row between style={{ marginTop: space.xl, marginBottom: space.md, width: "100%" }}>
              <Text weight="bold" style={s.sectionTitle}>دسته‌بندی محصولات</Text>
              <TouchableOpacity onPress={() => go("products")}>
                <Text weight="bold" style={s.link}>همه محصولات</Text>
              </TouchableOpacity>
            </Row>
            {CATEGORIES.slice(1).map((c, i) => (
              <ListCard
                key={c}
                title={c}
                subtitle="مشاهده کالاها"
                icon={["▦", "▤", "◈", "⚒"][i] || "▦"}
                onPress={() => { setCategory(c); setSubCategory("همه"); go("products"); }}
              />
            ))}
            <Text style={s.note}>فهرست کالاهای فروشگاه با گروه‌بندی اصلی و فرعی ثبت شده است.</Text>
          </>
        )}

        {active === "products" && (
          <>
            <Text weight="extraBold" style={s.heading}>محصولات</Text>
            <Text style={s.sub}>کالاهای موردنیاز را به سبد سفارش اضافه کنید.</Text>
            <TextInput value={query} onChangeText={setQuery} placeholder="جستجوی نام، کد یا گروه کالا..." style={{ marginBottom: space.md }} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity key={c} onPress={() => { setCategory(c); setSubCategory("همه"); }} style={[s.chip, category === c && s.chipOn]}>
                  <Text weight={category === c ? "bold" : "regular"} style={[s.chipText, category === c && s.chipTextOn]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Row between style={{ marginVertical: space.md, width: "100%" }}>
              <Text weight="bold" style={s.sectionTitle}>{filtered.length} کالا</Text>
              <Row gap={space.md}>
                <TouchableOpacity onPress={() => setLayout("grid")}>
                  <Text weight={layout === "grid" ? "bold" : "regular"} style={layout === "grid" ? s.on : s.layoutText}>▦ تصویری</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setLayout("list")}>
                  <Text weight={layout === "list" ? "bold" : "regular"} style={layout === "list" ? s.on : s.layoutText}>☷ فهرستی</Text>
                </TouchableOpacity>
              </Row>
            </Row>
            <View style={layout === "grid" ? s.productGrid : s.productList}>
              {filtered.map((p) => (
                <ProductCard key={p.id} p={p} layout={layout} quantity={cart[p.id] || 0} onQty={handleProductQty} />
              ))}
            </View>
            {!filtered.length && <Text style={s.empty}>کالایی با این مشخصات پیدا نشد.</Text>}
          </>
        )}

        {active === "cart" && (
          <>
            <Text weight="extraBold" style={s.heading}>سبد سفارش</Text>
            <Text style={s.sub}>تعداد کالاها را تغییر دهید یا اقلام موردنیاز را حذف کنید.</Text>
            {selected.length ? (
              <Card>
                {selected.map((p) => (
                  <View key={p.id} style={s.cartProduct}>
                    <View style={s.cartProductInfo}>
                      <Text weight="bold" style={s.cartName}>{p.name}</Text>
                      <Text style={s.cartQty}>{p.unit}</Text>
                    </View>
                    <Quantity value={cart[p.id]} onMinus={() => qty(p.id, -1)} onPlus={() => qty(p.id, 1)} />
                  </View>
                ))}
                <Text style={s.note}>قیمت نمایش داده نمی‌شود؛ فروشنده پس از بررسی اعلام می‌کند.</Text>
                <Button title="ثبت درخواست سفارش" onPress={submit} />
                <Button title="ادامه انتخاب محصولات" secondary onPress={() => go("products")} />
              </Card>
            ) : (
              <Card style={{ alignItems: "center" }}>
                <Text weight="bold" style={s.emptyTitle}>سبد سفارش خالی است</Text>
                <Text style={s.productDesc}>از صفحه محصولات، کالاهای موردنیاز را اضافه کنید.</Text>
                <Button title="انتخاب محصولات" onPress={() => go("products")} />
              </Card>
            )}
          </>
        )}

        {active === "orders" && (
          <>
            <Text weight="extraBold" style={s.heading}>سفارش‌های من</Text>
            <Text style={s.sub}>برای مشاهده جزئیات و پاسخ به پیشنهاد فروشنده، هر سفارش را باز کنید.</Text>
            {customerOrder ? (
              <Card>
                <TouchableOpacity onPress={() => setCustomerOrderId(null)}>
                  <Text weight="bold" style={s.link}>← بازگشت به فهرست سفارش‌ها</Text>
                </TouchableOpacity>
                <Text weight="bold" style={s.orderId}>سفارش {customerOrder.id}</Text>
                <Text weight="semiBold" style={s.orderStatus}>{customerOrder.status}</Text>
                {(customerDraft || customerOrder.items).map((it, i) => (
                  <View key={i} style={s.cartProduct}>
                    <View style={s.cartProductInfo}>
                      <Text weight="bold" style={s.cartName}>{it.name}</Text>
                      <Text style={s.cartQty}>تعداد: {it.qty} {it.unit}</Text>
                      {it.unitPrice != null && <Text style={s.orderItem}>قیمت واحد: {Number(it.unitPrice).toLocaleString("fa-IR")} تومان</Text>}
                      {it.prepDays != null && <Text style={s.orderItem}>زمان آماده‌سازی: {it.prepDays} روز</Text>}
                    </View>
                    {canCustomerRespond && customerEditing && (
                      <View style={{ alignItems: "center", gap: 6 }}>
                        <Quantity value={it.qty} onMinus={() => updateCustomerDraft(i, { qty: Math.max(1, it.qty - 1) })} onPlus={() => updateCustomerDraft(i, { qty: it.qty + 1 })} />
                        <TouchableOpacity onPress={() => setCustomerDraft((old) => old.filter((_, idx) => idx !== i))}>
                          <Text weight="bold" style={{ color: colors.danger, fontSize: 10 }}>حذف قلم</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
                {canCustomerRespond && (
                  <View style={{ marginTop: space.sm }}>
                    {!customerEditing ? (
                      <>
                        <Button title="تأیید نهایی فاکتور و ثبت سفارش" onPress={acceptCustomerQuote} />
                        <Button title="ویرایش سفارش" secondary onPress={() => { setCustomerDraft(customerOrder.items.map((item) => ({ ...item }))); setCustomerEditing(true); }} />
                        <Button title="لغو کامل سفارش" secondary onPress={cancelCustomerOrder} />
                      </>
                    ) : (
                      <>
                        <Text style={s.note}>تغییرات فقط در پیش‌نویس اعمال می‌شوند و تا زدن دکمه ارسال، برای فروشنده فرستاده نخواهند شد.</Text>
                        <Button title="ارسال تغییرات برای بررسی فروشنده" onPress={saveCustomerChanges} />
                        <Button title="لغو ویرایش و بازگشت به فاکتور اصلی" secondary onPress={() => { setCustomerDraft(customerOrder.items.map((item) => ({ ...item }))); setCustomerEditing(false); }} />
                      </>
                    )}
                  </View>
                )}
                {customerOrder.status === "در انتظار بررسی فروشنده" && (
                  <Button title="لغو سفارش" secondary onPress={cancelCustomerOrder} />
                )}
              </Card>
            ) : orders.length ? (
              orders.map((o) => (
                <ListCard key={o.id} title={o.id} subtitle={`${o.status} · ${o.date}`} icon="▤" onPress={() => openCustomerOrder(o)} />
              ))
            ) : (
              <Card style={{ alignItems: "center" }}>
                <Text weight="bold" style={s.emptyTitle}>هنوز سفارشی ثبت نکرده‌اید</Text>
                <Button title="انتخاب محصولات" onPress={() => go("products")} />
              </Card>
            )}
          </>
        )}

        {active === "tasks" && (
          <>
            <Text weight="extraBold" style={s.heading}>کارتابل و اعلان‌ها</Text>
            <Text style={s.sub}>کارهای نیازمند اقدام و آخرین تغییرات سفارش‌های شما.</Text>
            <Card style={{ marginBottom: space.md }}>
              <Text weight="bold" style={s.sectionTitle}>کارهای نیازمند اقدام</Text>
              {orders.filter((o) => o.status === "پیشنهاد قیمت و زمان ارسال شد").map((o) => (
                <ListCard key={o.id} title={o.id} subtitle="بررسی قیمت و تأیید فاکتور" icon="!" onPress={() => { openCustomerOrder(o); setActive("orders"); }} />
              ))}
              {!orders.some((o) => o.status === "پیشنهاد قیمت و زمان ارسال شد") && (
                <Text style={s.note}>در حال حاضر کار بازی برای پیگیری وجود ندارد.</Text>
              )}
            </Card>
            <Card>
              <Row between style={{ width: "100%", marginBottom: space.md }}>
                <Text weight="bold" style={s.sectionTitle}>آخرین اعلان‌ها</Text>
                <TouchableOpacity onPress={() => markNotificationsRead("customer")}>
                  <Text weight="bold" style={s.link}>خوانده‌شد</Text>
                </TouchableOpacity>
              </Row>
              {notifications.filter((n) => n.audience === "all" || n.audience === "customer").map((n) => (
                <View key={n.id} style={s.noticeItem}>
                  <Text weight="bold" style={s.orderId}>{n.title}</Text>
                  <Text style={s.orderItem}>{n.body}</Text>
                  <Text style={s.note}>{n.date}{n.read ? " · خوانده‌شده" : " · جدید"}</Text>
                </View>
              ))}
              {!notifications.filter((n) => n.audience === "all" || n.audience === "customer").length && (
                <Text style={s.note}>هنوز اعلانی ثبت نشده است.</Text>
              )}
            </Card>
          </>
        )}

        {active === "account" && (
          <>
            <Text weight="extraBold" style={s.heading}>حساب کاربری مشتری</Text>
            <Card>
              <Text weight="bold" style={s.sub}>{customerSession?.user?.fullName || "کاربر ایران سقف"}</Text>
              <Text style={s.note}>شماره موبایل: {customerSession?.user?.phone || "—"}</Text>
              <Text style={s.note}>وضعیت تأیید شماره: {customerSession?.user?.phoneVerified ? "تأییدشده" : "تأییدنشده"}</Text>
              <Button title="خروج از حساب" secondary onPress={leaveCustomer} />
            </Card>
          </>
        )}

        {!!notice && (
          <TouchableOpacity onPress={() => setNotice("")} style={s.notice}>
            <Text weight="semiBold" style={s.noticeText}>{notice} ×</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {active === "products" && cartCount > 0 && (
        <View style={s.stickyCart}>
          <View style={s.stickyCartCount}>
            <Text weight="bold" style={s.stickyCartCountText}>{cartCount}</Text>
          </View>
          <TouchableOpacity style={s.stickyCartMain} onPress={() => go("cart")}>
            <Text weight="bold" style={s.stickyCartLabel}>مشاهده سبد سفارش</Text>
            <Text weight="semiBold" style={s.stickyCartAction}>بررسی و ثبت سفارش ←</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={s.nav}>
        {TABS.map(([key, label, icon]) => (
          <TouchableOpacity key={key} style={s.tab} onPress={() => go(key)}>
            <Text style={[s.tabIcon, active === key && s.on]}>{icon}</Text>
            <Text weight={active === key ? "bold" : "regular"} style={[s.tabLabel, active === key && s.on]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Vazirmatn_400Regular,
    Vazirmatn_500Medium,
    Vazirmatn_600SemiBold,
    Vazirmatn_700Bold,
    Vazirmatn_800ExtraBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.orange} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroller: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.xl },
  roleWrap: { flex: 1, justifyContent: "center", padding: space.xl },
  roleHero: { backgroundColor: colors.dark, marginBottom: space.lg, alignItems: ALIGN_END },
  roleEyebrow: { color: colors.orange, fontSize: 12, width: "100%", textAlign: "right" },
  roleTitle: { color: colors.white, fontSize: 28, marginTop: space.sm, width: "100%", textAlign: "right" },
  roleSub: { color: "#D2D6DA", fontSize: 13, lineHeight: 22, marginTop: space.sm, width: "100%", textAlign: "right" },
  roleNote: { ...textBase, color: colors.textMuted, fontSize: 11, lineHeight: 18, marginTop: space.md, width: "100%" },
  chipBtn: { backgroundColor: colors.darkSoft, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 10, flexDirection: ROW, alignItems: "center", gap: space.sm },
  chipBtnText: { color: colors.white, fontSize: 11 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  badgeText: { color: colors.white, fontSize: 11 },
  heading: { fontSize: 24, width: "100%", textAlign: "right", color: colors.text },
  sub: { ...textBase, color: colors.textSecondary, fontSize: 13, marginTop: space.sm, marginBottom: space.lg, width: "100%" },
  searchBox: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.lg, ...shadow },
  searchHint: { ...textBase, color: colors.textMuted, fontSize: 13, width: "100%" },
  hero: { backgroundColor: colors.dark, marginTop: space.lg, alignItems: ALIGN_END },
  eyebrow: { color: colors.orange, fontSize: 12, width: "100%", textAlign: "right" },
  heroTitle: { color: colors.white, fontSize: 18, marginTop: space.sm, width: "100%", textAlign: "right" },
  heroText: { color: "#D2D6DA", fontSize: 12, lineHeight: 22, marginTop: space.sm, width: "100%", textAlign: "right" },
  sectionTitle: { ...textBase, fontFamily: font.bold, fontSize: 15, color: colors.text },
  link: { color: colors.orange, fontSize: 12 },
  note: { ...textBase, color: colors.textMuted, fontSize: 11, lineHeight: 18, marginTop: space.md, width: "100%" },
  chips: { gap: space.sm, paddingVertical: space.sm },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.dark, borderColor: colors.dark },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextOn: { color: colors.white },
  layoutText: { fontSize: 11, color: colors.textMuted },
  on: { color: colors.orange },
  productGrid: { flexDirection: ROW, flexWrap: "wrap", justifyContent: "space-between" },
  productList: { gap: space.md },
  product: { width: "48.5%", padding: 0, overflow: "hidden", marginBottom: space.md },
  productRow: { width: "100%", flexDirection: ROW, marginBottom: 0 },
  visual: { height: 108, backgroundColor: "#E9ECEF", alignItems: "center", justifyContent: "center", padding: space.sm },
  visualList: { width: 108, height: 108, flexShrink: 0 },
  visualFrame: { width: "100%", height: "100%", borderRadius: radius.sm, backgroundColor: "#E1E5E8", alignItems: "center", justifyContent: "center" },
  visualIcon: { fontSize: 28, color: "#9BA3AA" },
  visualHint: { fontSize: 9, color: colors.textSecondary, marginTop: 3, textAlign: "center" },
  productInfo: { flex: 1, padding: space.md, alignItems: ALIGN_END },
  productCategory: { color: colors.orange, fontSize: 10, width: "100%", textAlign: "right" },
  productName: { fontSize: 13, marginTop: 4, width: "100%", textAlign: "right" },
  productDesc: { ...textBase, color: colors.textSecondary, fontSize: 11, lineHeight: 18, marginTop: 4, width: "100%" },
  unit: { ...textBase, color: colors.textSecondary, fontSize: 11, marginTop: 4, width: "100%" },
  qtyRow: { flexDirection: ROW, alignItems: "center", gap: space.md, marginTop: space.sm },
  qtyBtn: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" },
  qtyBtnText: { color: colors.orange, fontSize: 18 },
  qtyValue: { color: colors.text, fontSize: 14 },
  empty: { textAlign: "center", color: colors.textSecondary, padding: space.xl },
  emptyTitle: { fontSize: 15, marginBottom: space.sm, textAlign: "center" },
  cartProduct: { flexDirection: ROW, alignItems: "center", justifyContent: "space-between", paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  cartProductInfo: { flex: 1, alignItems: ALIGN_END, paddingStart: space.md },
  cartName: { fontSize: 13, width: "100%", textAlign: "right" },
  cartQty: { ...textBase, color: colors.textSecondary, fontSize: 11, marginTop: 3, width: "100%" },
  stickyCart: { minHeight: 62, backgroundColor: colors.dark, paddingHorizontal: space.lg, paddingVertical: space.sm, flexDirection: ROW, alignItems: "center", gap: space.md },
  stickyCartCount: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  stickyCartCountText: { color: colors.white, fontSize: 13 },
  stickyCartMain: { flex: 1, alignItems: ALIGN_END },
  stickyCartLabel: { color: colors.white, fontSize: 13 },
  stickyCartAction: { color: "#FFC18F", fontSize: 11, marginTop: 2 },
  orderId: { fontSize: 13, width: "100%", textAlign: "right" },
  orderStatus: { color: colors.orange, fontSize: 12, marginVertical: space.sm, width: "100%", textAlign: "right" },
  orderItem: { ...textBase, color: colors.textSecondary, fontSize: 12, width: "100%" },
  noticeItem: { marginBottom: space.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, paddingBottom: space.sm },
  notice: { backgroundColor: colors.orangeSoft, borderRadius: radius.md, padding: space.md, marginTop: space.lg },
  noticeText: { color: "#8B4A1D", fontSize: 12, width: "100%", textAlign: "right" },
  nav: { flexDirection: ROW, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.borderSoft, minHeight: 58, paddingVertical: 4 },
  tab: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center" },
  tabIcon: { color: colors.textMuted, fontSize: 18, marginBottom: 1 },
  tabLabel: { color: colors.textMuted, fontSize: 10 },
});
