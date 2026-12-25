import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import PRODUCTS, { CATEGORIES } from "../../../data/products";
import AppText from "../../components/AppText";
import Screen from "../../components/Screen";
import { palette, radii, spacing } from "../../theme";

function Action({ title, onPress, muted = false }) {
  return (
    <TouchableOpacity accessibilityRole="button" onPress={onPress} style={[styles.action, muted && styles.actionMuted]}>
      <AppText weight="bold" align="center" style={[styles.actionText, muted && styles.actionMutedText]}>{title}</AppText>
    </TouchableOpacity>
  );
}

function Product({ product, quantity, onChange, list }) {
  return (
    <View style={[styles.product, list && styles.productList]}>
      <View style={styles.productTop}>
        <AppText weight="bold" style={styles.productName}>{product.name}</AppText>
        <AppText style={styles.productCode}>کد: {product.code}</AppText>
        {!!product.subCategory && <AppText style={styles.subCategory}>{product.subCategory}</AppText>}
      </View>
      <View style={styles.quantityRow}>
        <Action title="+" onPress={() => onChange(product.id, 1)} />
        <AppText weight="bold" align="center" style={styles.quantity}>{quantity || 0}</AppText>
        <Action title="−" muted onPress={() => onChange(product.id, -1)} />
      </View>
    </View>
  );
}

export default function CatalogScreen({ cart, onCartChange, onOpenCart }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("همه");
  const [layout, setLayout] = useState("grid");
  const items = useMemo(() => PRODUCTS.filter((p) => {
    const matchesCategory = category === "همه" || p.mainCategory === category;
    const term = query.trim().toLocaleLowerCase();
    const matchesQuery = !term || [p.name, p.code, p.mainCategory, p.subCategory].filter(Boolean).join(" ").toLocaleLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  }), [category, query]);
  const count = Object.values(cart).reduce((sum, value) => sum + value, 0);

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <AppText weight="bold" style={styles.title}>انتخاب کالا</AppText>
        <AppText style={styles.subtitle}>کالاهای موردنیاز را به سفارش اضافه کنید.</AppText>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="جست‌وجوی نام یا کد کالا"
        placeholderTextColor={palette.muted}
        textAlign="right"
        style={styles.search}
        accessibilityLabel="جست‌وجوی کالا"
      />

      <View style={styles.toolbar}>
        <AppText weight="medium">دسته‌بندی</AppText>
        <View style={styles.toggle}>
          <Action title="شبکه‌ای" muted={layout !== "grid"} onPress={() => setLayout("grid")} />
          <Action title="فهرستی" muted={layout !== "list"} onPress={() => setLayout("list")} />
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {CATEGORIES.map((item) => (
          <TouchableOpacity key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipSelected]}>
            <AppText weight="medium" style={[styles.chipText, category === item && styles.chipSelectedText]}>{item}</AppText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <AppText style={styles.resultCount}>{items.length} کالا</AppText>
      <View style={[styles.products, layout === "list" && styles.productsList]}>
        {items.map((product) => (
          <View key={product.id} style={[styles.productWrap, layout === "list" && styles.productWrapList]}>
            <Product product={product} quantity={cart[product.id] || 0} onChange={onCartChange} list={layout === "list"} />
          </View>
        ))}
      </View>
      {items.length === 0 && <AppText style={styles.empty}>کالایی با این مشخصات پیدا نشد.</AppText>}

      <View style={styles.cartBar}>
        <View>
          <AppText weight="bold">سبد سفارش</AppText>
          <AppText style={styles.cartCount}>{count} قلم انتخاب‌شده</AppText>
        </View>
        <Action title="مشاهده سبد" onPress={onOpenCart} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl },
  header: { gap: 4, direction: "rtl", alignItems: "stretch" },
  title: { fontSize: 23 },
  subtitle: { color: palette.muted, lineHeight: 22 },
  search: { minHeight: 48, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, backgroundColor: palette.surface, paddingHorizontal: spacing.md, color: palette.text, writingDirection: "rtl", fontFamily: "Vazirmatn_400Regular" },
  toolbar: { gap: spacing.sm, direction: "rtl", alignItems: "stretch" },
  toggle: { flexDirection: "row", direction: "rtl", gap: spacing.sm },
  categories: { gap: spacing.sm, paddingVertical: 2, direction: "rtl" },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.pill, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  chipSelected: { backgroundColor: palette.navy, borderColor: palette.navy },
  chipText: { color: palette.text, fontSize: 12 },
  chipSelectedText: { color: "#FFFFFF" },
  resultCount: { color: palette.muted, fontSize: 12 },
  products: { flexDirection: "row", direction: "rtl", flexWrap: "wrap", gap: spacing.sm },
  productsList: { flexDirection: "column", direction: "rtl" },
  productWrap: { width: "48%" },
  productWrapList: { width: "100%" },
  product: { minHeight: 150, backgroundColor: palette.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: palette.border, padding: spacing.md, justifyContent: "space-between", gap: spacing.md },
  productList: { minHeight: 100 },
  productTop: { gap: 5, direction: "rtl", alignItems: "stretch" },
  productName: { fontSize: 14, lineHeight: 22 },
  productCode: { color: palette.muted, fontSize: 11 },
  subCategory: { color: palette.primary, fontSize: 11 },
  quantityRow: { flexDirection: "row", direction: "rtl", alignItems: "center", gap: spacing.sm },
  quantity: { minWidth: 24, textAlign: "center" },
  action: { minHeight: 36, minWidth: 38, paddingHorizontal: spacing.md, borderRadius: radii.md, backgroundColor: palette.primary, alignItems: "center", justifyContent: "center" },
  actionMuted: { backgroundColor: palette.sky + "22", borderWidth: 1, borderColor: palette.border },
  actionText: { color: "#FFFFFF", fontSize: 13 },
  actionMutedText: { color: palette.navy },
  empty: { textAlign: "center", color: palette.muted, padding: spacing.xl },
  cartBar: { marginTop: spacing.md, padding: spacing.md, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: radii.lg, flexDirection: "row", direction: "rtl", alignItems: "center", justifyContent: "space-between" },
  cartCount: { color: palette.muted, fontSize: 12 },
});
