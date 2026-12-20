import React, { useState } from "react";
import { I18nManager, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const ORANGE = "#F07824";
const DARK = "#20252B";
const CATEGORIES = [
  ["▦", "کناف", "پنل، سازه و اتصالات"],
  ["▤", "تایل سقفی", "گچی، معدنی و PVC"],
  ["▧", "عایق و متعلقات", "انواع عایق و لوازم نصب"],
  ["⚒", "ابزار و تجهیزات", "ابزار موردنیاز اجرا"]
];
const TABS = [["home", "خانه", "⌂"], ["products", "محصولات", "▦"], ["orders", "سفارش‌ها", "▤"], ["account", "حساب من", "●"]];

export default function App() {
  const [active, setActive] = useState("home");
  const pageTitle = TABS.find(item => item[0] === active)?.[1] || "خانه";

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>ایران سقف</Text>
          <Text style={styles.caption}>سامانه سفارش‌گیری و فروش</Text>
        </View>
        <TouchableOpacity style={styles.bell} onPress={() => setActive("orders")} accessibilityLabel="اعلان‌ها">
          <Text style={styles.bellText}>♧</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>{active === "home" ? "خوش آمدید" : pageTitle}</Text>
        <Text style={styles.subtitle}>برای شروع، بخش موردنظرتان را انتخاب کنید.</Text>

        {active === "home" || active === "products" ? (
          <>
            <TouchableOpacity style={styles.search} onPress={() => setActive("products")}>
              <Text style={styles.searchText}>⌕   جستجوی کالا و محصولات</Text>
            </TouchableOpacity>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>دسته‌بندی محصولات</Text>
              <Text style={styles.link}>مشاهده همه</Text>
            </View>
            <View style={styles.grid}>
              {CATEGORIES.map(([icon, title, description]) => (
                <TouchableOpacity key={title} style={styles.card}>
                  <View style={styles.categoryIcon}><Text style={styles.categoryIconText}>{icon}</Text></View>
                  <Text style={styles.cardTitle}>{title}</Text>
                  <Text style={styles.cardDescription}>{description}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>ثبت سفارش آسان</Text>
              <Text style={styles.bannerText}>کالاهای موردنیازتان را انتخاب کنید و سفارش را برای بررسی و اعلام قیمت ارسال کنید.</Text>
              <TouchableOpacity style={styles.button} onPress={() => setActive("products")}>
                <Text style={styles.buttonText}>شروع سفارش</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{active === "orders" ? "هنوز سفارشی ثبت نشده" : "حساب کاربری"}</Text>
            <Text style={styles.cardDescription}>
              {active === "orders" ? "پس از ثبت سفارش، وضعیت و جزئیات آن در این بخش نمایش داده می‌شود." : "ورود و تنظیمات حساب در مرحله احراز هویت اضافه خواهد شد."}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.nav}>
        {TABS.map(([key, label, icon]) => (
          <TouchableOpacity key={key} style={styles.tab} onPress={() => setActive(key)} accessibilityRole="button">
            <Text style={[styles.tabIcon, active === key && styles.selected]}>{icon}</Text>
            <Text style={[styles.tabLabel, active === key && styles.selected]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#F5F6F7"},
  header:{backgroundColor:DARK,paddingHorizontal:20,paddingVertical:18,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  brand:{color:"#fff",fontSize:22,fontWeight:"800",textAlign:"right"},
  caption:{color:"#C2C7CC",fontSize:12,marginTop:4,textAlign:"right"},
  bell:{width:42,height:42,borderRadius:14,backgroundColor:"#343B43",alignItems:"center",justifyContent:"center"},
  bellText:{color:"#fff",fontSize:23},
  content:{padding:20,paddingBottom:28},
  heading:{color:DARK,fontSize:25,fontWeight:"800",textAlign:"right"},
  subtitle:{color:"#77808A",fontSize:13,marginTop:7,marginBottom:20,textAlign:"right"},
  search:{minHeight:52,borderRadius:15,backgroundColor:"#fff",borderWidth:1,borderColor:"#E6E8EA",justifyContent:"center",paddingHorizontal:16},
  searchText:{color:"#9299A1",fontSize:14,textAlign:"right"},
  sectionRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:26,marginBottom:14},
  sectionTitle:{color:DARK,fontSize:17,fontWeight:"800"},
  link:{color:ORANGE,fontSize:12,fontWeight:"700"},
  grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},
  card:{width:"48%",minHeight:142,backgroundColor:"#fff",borderRadius:16,borderWidth:1,borderColor:"#EAECED",padding:14,marginBottom:12,alignItems:"flex-end"},
  categoryIcon:{width:42,height:42,borderRadius:13,backgroundColor:"#FFF1E7",alignItems:"center",justifyContent:"center",marginBottom:12},
  categoryIconText:{color:ORANGE,fontSize:23,fontWeight:"800"},
  cardTitle:{color:DARK,fontSize:14,fontWeight:"800",textAlign:"right"},
  cardDescription:{color:"#77808A",fontSize:11,marginTop:6,textAlign:"right",lineHeight:19},
  banner:{backgroundColor:DARK,borderRadius:18,padding:18,marginTop:12},
  bannerTitle:{color:"#fff",fontSize:17,fontWeight:"800",textAlign:"right"},
  bannerText:{color:"#D0D4D8",fontSize:12,lineHeight:21,marginTop:8,textAlign:"right"},
  button:{backgroundColor:ORANGE,borderRadius:12,minHeight:46,alignItems:"center",justifyContent:"center",marginTop:16},
  buttonText:{color:"#fff",fontSize:14,fontWeight:"800"},
  empty:{backgroundColor:"#fff",borderRadius:18,padding:28,alignItems:"center",marginTop:28},
  emptyTitle:{color:DARK,fontSize:17,fontWeight:"800",marginBottom:8},
  nav:{flexDirection:"row",backgroundColor:"#fff",borderTopWidth:1,borderTopColor:"#E8EAEC",paddingVertical:9},
  tab:{flex:1,minHeight:48,alignItems:"center",justifyContent:"center"},
  tabIcon:{color:"#9299A1",fontSize:21,marginBottom:3},
  tabLabel:{color:"#9299A1",fontSize:10,fontWeight:"600"},
  selected:{color:ORANGE,fontWeight:"800"}
});
