import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { useFonts } from "@expo-google-fonts/vazirmatn/useFonts";
import { Vazirmatn_300Light, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_700Bold } from "@expo-google-fonts/vazirmatn";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { KeyboardAvoidingView, Platform } from "react-native";
import { I18nManager, ScrollView, StatusBar, StyleSheet, Text as NativeText, TextInput as NativeTextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AuthScreen from "./src/screens/AuthScreen";
import { signOut } from "./src/services/auth";
import SellerPanel from "./src/screens/SellerPanel";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

// Apply Persian RTL defaults to every text node and input, including nested cards.
function fontFamilyForWeight(weight) { const value = Number(weight || 400); return value >= 700 ? "Vazirmatn_700Bold" : value >= 500 ? "Vazirmatn_500Medium" : value <= 300 ? "Vazirmatn_300Light" : "Vazirmatn_400Regular"; }
function Text({ style, ...props }) { const flat = StyleSheet.flatten(style) || {}; return <NativeText {...props} style={[style, { textAlign: "right", writingDirection: "rtl", fontFamily: fontFamilyForWeight(flat.fontWeight) }]} />; }
function TextInput({ style, ...props }) { return <NativeTextInput {...props} style={[style, { textAlign: "right", writingDirection: "rtl", fontFamily: "Vazirmatn_400Regular" }]} />; }

class AppErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("IranSaghf render error:", error, info?.componentStack); }
  render() {
    if (this.state.error) {
      return <View style={{ flex: 1, backgroundColor: "#EAF4FB", justifyContent: "center", padding: 24 }}>
        <View style={{ backgroundColor: "#FFFFFF", borderRadius: 18, padding: 20, borderWidth: 1, borderColor: "#D7E8F3" }}>
          <NativeText style={{ color: "#15344B", fontSize: 18, fontWeight: "700", textAlign: "right" }}>برنامه با یک خطای داخلی روبه‌رو شد.</NativeText>
          <NativeText style={{ color: "#536879", fontSize: 12, lineHeight: 20, textAlign: "right", marginTop: 10 }}>برای جلوگیری از بسته‌شدن ناگهانی، این صفحه نمایش داده شده است. متن خطا برای بررسی فنی:</NativeText>
          <NativeText selectable style={{ color: "#9B382E", fontSize: 11, lineHeight: 18, textAlign: "left", marginTop: 10 }}>{String(this.state.error?.message || "خطای نامشخص")}</NativeText>
        </View>
      </View>;
    }
    return this.props.children;
  }
}

const ORANGE = "#258CCB";
const DARK = "#15344B";
import PRODUCTS, { CATEGORIES } from "./src/data/products";
const TABS = [["home","خانه","⌂"],["products","محصولات","▦"],["orders","سفارش‌ها","▤"],["tasks","کارتابل","☷"],["account","حساب من","●"]];

function Button({ title, onPress, small=false, secondary=false }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={[s.button, small && s.buttonSmall, secondary && s.buttonSecondary]}><Text style={[s.buttonText, secondary && s.buttonSecondaryText]}>{title}</Text></TouchableOpacity>;
}
function Quantity({ value, onMinus, onPlus }) {
  return <View style={s.qtyRow}><TouchableOpacity accessibilityRole="button" accessibilityLabel="کاهش تعداد" style={s.qtyBtn} onPress={onMinus}><Text style={s.qtyBtnText}>−</Text></TouchableOpacity><Text style={s.qtyValue}>{value}</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel="افزایش تعداد" style={s.qtyBtn} onPress={onPlus}><Text style={s.qtyBtnText}>+</Text></TouchableOpacity></View>;
}

function productImageIndex(p) {
  const name = String(p.name || "");
  const main = String(p.mainCategory || p.category || "");
  const sub = String(p.subCategory || "");
  const combined = sub + " " + name;

  // A few catalog rows have legacy/misaligned categories. Strong product-name
  // matches are handled first so tools never inherit a ceiling-material icon.
  if (/مچ.?بند|پانل.?بر|کاتر|اره|دریل|قیچی|متر|لیسه|کارتک|گونیا|اسپری|سنب[ۀه]|اسکروگان|پیچ.?زن|انبر|فرچه|نشانه.?گر|لباس کار|قچی/.test(name)) return 16;
  if (/تایل/.test(name)) return 3;
  if (/آسمان مجازی/.test(sub) || /آسمان مجازی|آسمان مولتی/.test(name)) return 14;
  if (/پانل/.test(sub) || /پانل/.test(name)) return 0;
  if (/استاد و کلیپس/.test(sub)) return /کلیپس|براکت/.test(name) ? 10 : 1;
  if (/^استاد$/.test(sub)) return 1;
  if (/^رانر$/.test(sub)) return 2;
  if (/^تایل$/.test(sub)) return 3;
  if (/^طلق$/.test(sub)) return 4;
  if (/پشم سنگ/.test(sub) || /پشم سنگ/.test(name)) return 5;
  if (/^بتونه$/.test(sub)) return 6;
  if (/نوار درزگیر/.test(sub) || /نوار درزگیر/.test(name)) return 7;
  if (/پیچ/.test(name) || /^انواع پیچ$/.test(sub) || main === "پیچ") return 8;
  if (/براکت/.test(sub) || /براکت/.test(name) || /کلیپس/.test(name)) return 10;
  if (/آویز|فنر|سیم مفتول|ضربه.?گیر/.test(name)) return 11;
  if (/نبشی/.test(sub) || /نبشی|لبه یو/.test(name)) return 12;
  if (/^لبه یو$/.test(sub)) return 12;
  if (/دریچه|درجه بازدید/.test(combined)) return 13;
  if (/دیوارپوش/.test(sub) || main === "دیوارپوش" || /دیوارپوش/.test(name)) return 15;
  if (/HT/.test(combined) || /سازه/.test(sub) || /پروفیل/.test(name)) return 1;
  if (/میخ|چاشنی/.test(name) || /میخ|چاشنی/.test(sub) || main === "میخ") return 9;
  if (/مش بور|دیبلو/.test(combined)) return 16;
  // Tools and uncategorized accessories use a neutral catalog mark rather
  // than an unrelated drill, scissors, tape measure, or putty-knife picture.
  return 16;
}
function ProductImage({ product }) {
  const index = productImageIndex(product);
  const symbols = ["▰", "║", "━", "▦", "◫", "▧", "◩", "▤", "⌁", "⋮", "⌜", "⌖", "⌞", "▣", "▦", "▥", "◈"];
  const labels = ["پانل گچی", "استاد و سازه", "رانر", "تایل سقفی", "طلق", "پشم سنگ", "بتونه", "نوار درزگیر", "پیچ", "میخ و چاشنی", "براکت و کلیپس", "آویز و اتصالات", "نبشی و لبه", "دریچه بازدید", "آسمان مجازی", "دیوارپوش", "سایر کالاها"];
  return <View style={{ width: "100%", height: "100%", overflow: "hidden", backgroundColor: "#E8F3FA", alignItems: "center", justifyContent: "center", padding: 6 }}>
    <NativeText style={{ color: "#258CCB", fontSize: 42, fontWeight: "700" }}>{symbols[index] || "▦"}</NativeText>
    <NativeText numberOfLines={1} style={{ color: "#31566E", fontSize: 10, fontWeight: "600", marginTop: 4 }}>{labels[index]}</NativeText>
  </View>;
}

const ProductCard = React.memo(function ProductCard({ p, layout, quantity, onQty, onOpen }) {
  return <View style={[s.product, layout === "list" && s.productRow]}>
    <TouchableOpacity activeOpacity={0.85} onPress={() => onOpen(p)} style={[s.visual, layout === "list" && s.visualList]} accessibilityRole="button" accessibilityLabel={`مشاهده مشخصات کالای ${p.name}`}>
      <View style={s.visualFrame}><ProductImage product={p}/></View>
    </TouchableOpacity>
    <View style={s.productInfo}>
      <Text style={s.productCategory}>{p.mainCategory || p.category}{p.subCategory ? " · " + p.subCategory : ""}</Text>
      <TouchableOpacity onPress={()=>onOpen(p)} accessibilityRole="button"><Text style={s.productName}>{p.name}</Text><Text style={s.productOpen}>مشاهده مشخصات و جزئیات ←</Text></TouchableOpacity>
      {!!p.description && <Text style={s.productDesc}>{p.description}</Text>}
      {!!p.unit && <Text style={s.unit}>{p.unit}</Text>}
      {quantity > 0 ? <Quantity value={quantity} onMinus={() => onQty(p.id, -1)} onPlus={() => onQty(p.id, 1)} /> : <Button title="افزودن به سفارش" small onPress={() => onQty(p.id, 1)} />}
    </View>
  </View>;
});

function MainApp() {
  const [fontsLoaded, fontLoadError] = useFonts({
    Vazirmatn_300Light,
    Vazirmatn_400Regular,
    Vazirmatn_500Medium,
    Vazirmatn_700Bold,
  });
  const sellerScrollRef = useRef(null);
  const [role,setRole] = useState(null);
  const [adminSession,setAdminSession] = useState(null);
  const [customerSession,setCustomerSession] = useState(null);
  const [products,setProducts] = useState(PRODUCTS);
  const [productsLoaded,setProductsLoaded] = useState(false);
  useEffect(()=>{ let active=true; AsyncStorage.getItem("iran-saghf.products.v1").then(raw=>{ if(active && raw){ const saved=JSON.parse(raw); const valid=Array.isArray(saved) && saved.length>0 && saved.every(p=>p && typeof p==="object" && (typeof p.id==="string" || typeof p.id==="number") && typeof p.name==="string"); if(valid && !(saved.length===8 && saved.every(p=>String(p.id).startsWith("p")))) setProducts(saved); } }).catch(()=>{}).finally(()=>{if(active)setProductsLoaded(true);}); return ()=>{active=false;}; },[]);
  useEffect(()=>{ if(productsLoaded) AsyncStorage.setItem("iran-saghf.products.v1",JSON.stringify(products)).catch(()=>{}); },[products,productsLoaded]);
  const [active,setActive] = useState("home");
  const [selectedProduct,setSelectedProduct] = useState(null);
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("همه");
  const [subCategory,setSubCategory] = useState("همه");
  const [layout,setLayout] = useState("grid");
  const [cart,setCart] = useState({});
  const [orders,setOrders] = useState([]);
  const [customerOrderId,setCustomerOrderId] = useState(null);
  const [customerDraft,setCustomerDraft] = useState(null);
  const [customerEditing,setCustomerEditing] = useState(false);
  const customerOrder = orders.find(order => order.id === customerOrderId) || null;
  const canCustomerRespond = customerOrder?.status === "پیشنهاد قیمت و زمان ارسال شد";
  const hasDraftChanges = !!customerOrder && !!customerDraft && JSON.stringify(customerDraft)!==JSON.stringify(customerOrder.items);
  const [notice,setNotice] = useState("");
  const [notifications,setNotifications] = useState([]);
  const [workflowDataLoaded,setWorkflowDataLoaded] = useState(false);
  useEffect(()=>{
    let active=true;
    AsyncStorage.multiGet(["iran-saghf.cart.v1","iran-saghf.orders.v1","iran-saghf.notifications.v1"])
      .then(entries=>{
        if(!active) return;
        const saved=Object.fromEntries(entries);
        if(saved["iran-saghf.cart.v1"]) {
          const value=JSON.parse(saved["iran-saghf.cart.v1"]);
          if(value && typeof value==="object" && !Array.isArray(value)) setCart(Object.fromEntries(Object.entries(value).filter(([id,qty])=>id && Number.isFinite(Number(qty)) && Number(qty)>0).map(([id,qty])=>[id,Number(qty)])));
        }
        if(saved["iran-saghf.orders.v1"]) {
          const value=JSON.parse(saved["iran-saghf.orders.v1"]);
          if(Array.isArray(value)) setOrders(value.filter(order=>order && typeof order==="object" && Array.isArray(order.items)).map(order=>({...order,items:order.items.filter(item=>item && typeof item==="object").map(item=>({...item,qty:Number.isFinite(Number(item.qty))?Number(item.qty):0}))})));
        }
        if(saved["iran-saghf.notifications.v1"]) {
          const value=JSON.parse(saved["iran-saghf.notifications.v1"]);
          if(Array.isArray(value)) setNotifications(value.filter(item=>item && typeof item==="object"));
        }
      })
      .catch(()=>{})
      .finally(()=>{if(active)setWorkflowDataLoaded(true);});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    if(!workflowDataLoaded) return;
    AsyncStorage.multiSet([
      ["iran-saghf.cart.v1",JSON.stringify(cart)],
      ["iran-saghf.orders.v1",JSON.stringify(orders)],
      ["iran-saghf.notifications.v1",JSON.stringify(notifications)]
    ]).catch(()=>{});
  },[cart,orders,notifications,workflowDataLoaded]);
  const unreadCount = notifications.filter(item=>!item.read && (item.audience==="all" || item.audience==="customer")).length;
  function addNotification(title,body,audience="all") { setNotifications(old=>[{id:"N-"+Date.now(),title,body,audience,date:new Date().toLocaleString("fa-IR"),read:false},...old]); }
  function markNotificationsRead(audience="customer") { setNotifications(old=>old.map(item=>(item.audience==="all" || item.audience===audience)?{...item,read:true}:item)); }
  const cartCount = Object.values(cart).reduce((a,b)=>a+b,0);
  const selected = products.filter(p => cart[p.id] > 0);
  const filtered = useMemo(() => products.filter(p => (category==="همه" || (p.mainCategory||p.category)===category) && (subCategory==="همه" || p.subCategory===subCategory) && (!query.trim() || [p.name,p.code,p.mainCategory,p.subCategory,p.category,p.description].filter(Boolean).join(" ").toLowerCase().includes(query.trim().toLowerCase()))), [products,category,query]);

  function qty(id,delta) {
    setCart(old => { const next={...old}; const value=(next[id]||0)+delta; if(value<=0) delete next[id]; else next[id]=value; return next; });
  }
  const handleProductQty = React.useCallback((id, delta) => {
    setCart(old => { const next={...old}; const value=(next[id]||0)+delta; if(value<=0) delete next[id]; else next[id]=value; return next; });
  }, []);
  function submit() {
    if(!cartCount) { setNotice("ابتدا کالاهای موردنیاز را انتخاب کنید."); return; }
    const order={id:"IS-"+String(orders.length+1).padStart(4,"0"),date:new Date().toLocaleDateString("fa-IR"),items:selected.map(p=>({name:p.name,qty:cart[p.id],unit:p.unit,unitPrice:null,prepDays:null})),status:"در انتظار بررسی فروشنده"};
    setOrders(old=>[order,...old]); addNotification("درخواست سفارش جدید",`سفارش ${order.id} برای بررسی فروشنده ثبت شد.`,"seller"); setCart({}); setNotice("درخواست در نسخه آزمایشی ثبت شد."); setActive("orders");
  }
  function go(screen) { setActive(screen); setNotice(""); setCustomerOrderId(null); setCustomerDraft(null); setCustomerEditing(false); setSelectedProduct(null); }
  function openProduct(product) { setSelectedProduct(product); setActive("product-detail"); setNotice(""); }
  function openCustomerOrder(order) { setCustomerOrderId(order.id); setCustomerDraft(order.items.map(item=>({...item}))); setCustomerEditing(false); }
  function cancelCustomerOrder() {
    if (!customerOrder || customerOrder.status === "تأیید نهایی مشتری") return;
    setOrders(old=>old.map(order=>order.id===customerOrder.id?{...order,status:"سفارش توسط مشتری لغو شد"}:order));
    addNotification("لغو سفارش",`مشتری سفارش ${customerOrder.id} را لغو کرد.`,"seller");
    setCustomerDraft(null); setCustomerEditing(false); setCustomerOrderId(null);
    setNotice("سفارش لغو شد.");
  }
  function updateCustomerDraft(index, patch) { setCustomerDraft(old=>old.map((item,i)=>i===index?{...item,...patch}:item)); }
  function saveCustomerChanges() {
    if (!customerOrder || !customerDraft) return;
    if (!customerDraft.length) setOrders(old=>old.map(order=>order.id===customerOrder.id?{...order,items:[],status:"سفارش توسط مشتری لغو شد"}:order));
    else { setOrders(old=>old.map(order=>order.id===customerOrder.id?{...order,items:customerDraft.map(item=>({...item,unitPrice:null,prepDays:null})),status:"نیازمند بررسی مجدد فروشنده"}:order)); addNotification("درخواست اصلاح سفارش",`مشتری تغییرات سفارش ${customerOrder.id} را برای بررسی مجدد فرستاد.`,"seller"); }
    setCustomerDraft(null); setCustomerEditing(false); setCustomerOrderId(null); setNotice("تغییرات سفارش برای فروشنده ارسال شد.");
  }

  function acceptCustomerQuote() {
    if (!customerOrder) return;
    setOrders(old=>old.map(order=>order.id===customerOrder.id?{...order,status:"تأیید نهایی مشتری"}:order));
    addNotification("فاکتور تأیید شد",`مشتری سفارش ${customerOrder.id} را تأیید نهایی کرد.`,"seller");
    setCustomerOrderId(null); setCustomerDraft(null); setCustomerEditing(false);
    setNotice("پیشنهاد فروشنده تأیید شد.");
  }

  async function leaveSeller() {
    try { await signOut("admin"); } catch {}
    setAdminSession(null);
    setRole(null);
  }
  async function leaveCustomer() {
    try { await signOut("customer"); } catch {}
    setCustomerSession(null);
    setRole(null);
  }


  if (!fontsLoaded && !fontLoadError) return <SafeAreaView style={s.safe}><View style={{flex:1,alignItems:"center",justifyContent:"center"}}><NativeText style={{fontFamily:"Vazirmatn_500Medium",color:DARK}}>در حال آماده‌سازی فونت برنامه...</NativeText></View></SafeAreaView>;
  if (fontLoadError) return <SafeAreaView style={s.safe}><View style={{flex:1,alignItems:"center",justifyContent:"center",padding:24}}><NativeText style={{color:DARK,textAlign:"center",fontSize:16}}>بارگذاری فونت با مشکل روبه‌رو شد. برنامه را دوباره اجرا کنید.</NativeText></View></SafeAreaView>;

  if (!role) return <SafeAreaView style={s.safe} edges={["top","right","bottom","left"]}>
    <StatusBar barStyle="light-content" backgroundColor="#102D43" translucent={false}/>
    <View style={s.welcomePage}>
      <View style={s.welcomeBrand}>
        <View style={s.brandMark}><Text style={s.brandMarkText}>IS</Text></View>
        <Text style={s.welcomeEyebrow}>IRAN SAGHF  ·  BUILDING MATERIALS</Text>
        <Text style={s.welcomeTitle}>ایران سقف</Text>
        <Text style={s.welcomeSubtitle}>خرید آسان و مدیریت سفارش‌های پروژه</Text>
        <View style={s.welcomeRule}/>
        <Text style={s.welcomeDescription}>برای ادامه، فضای کاری خود را انتخاب کنید.</Text>
      </View>
      <View style={s.roleOptions}>
        <TouchableOpacity activeOpacity={0.88} onPress={()=>{setRole("customer-auth");setActive("home");}} style={s.roleCard}>
          <View style={s.roleIcon}><Text style={s.roleIconText}>⌂</Text></View>
          <View style={s.roleCopy}><Text style={s.roleTitle}>ورود مشتریان</Text><Text style={s.roleDescription}>مشاهده محصولات، ساخت سبد خرید و پیگیری سفارش</Text></View>
          <Text style={s.roleArrow}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.88} onPress={()=>{setRole("seller-auth");setActive("seller");}} style={[s.roleCard,s.roleCardSeller]}>
          <View style={[s.roleIcon,s.roleIconSeller]}><Text style={s.roleIconText}>▤</Text></View>
          <View style={s.roleCopy}><Text style={s.roleTitle}>ورود فروشگاه</Text><Text style={s.roleDescription}>بررسی درخواست‌ها، قیمت‌گذاری و مدیریت کالاها</Text></View>
          <Text style={s.roleArrow}>←</Text>
        </TouchableOpacity>
      </View>
      <Text style={s.welcomeFootnote}>دسترسی فروشگاه فقط برای حساب‌های مجاز مدیر امکان‌پذیر است.</Text>
    </View>
  </SafeAreaView>;

  if (role === "customer-auth") return <SafeAreaView style={s.safe} edges={["top","right","bottom","left"]}>
    <StatusBar barStyle="light-content" backgroundColor={DARK} translucent={false}/>
    <View style={{flex:1,padding:18,justifyContent:"center"}}>
      <AuthScreen onAuthorized={session=>{setCustomerSession(session);setRole("customer");setActive("home");}} onCancel={()=>setRole(null)}/>
    </View>
  </SafeAreaView>;

  if (role === "seller-auth") return <SafeAreaView style={s.safe} edges={["top","right","bottom","left"]}>
    <StatusBar barStyle="light-content" backgroundColor={DARK} translucent={false}/>
    <View style={{flex:1,padding:18,justifyContent:"center"}}>
      <AuthScreen adminOnly onAuthorized={session=>{setAdminSession(session);setRole("seller");}} onCancel={()=>setRole(null)}/>
    </View>
  </SafeAreaView>;

  if (role === "seller") return <SafeAreaView style={s.safe} edges={["top","right","bottom","left"]}>
    <StatusBar barStyle="light-content" backgroundColor={DARK} translucent={false}/>
    <View style={s.header}>
      <View style={s.brandWrap}><Text style={s.brand}>ایران سقف</Text><Text style={s.caption}>محیط مدیریت فروشگاه</Text></View>
      <TouchableOpacity style={s.cartTop} onPress={leaveSeller}><Text style={s.cartTopText}>خروج از پنل</Text></TouchableOpacity>
    </View>
    <KeyboardAvoidingView style={{flex:1}} behavior="height" keyboardVerticalOffset={0}>
      <ScrollView style={s.scroller} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <SellerPanel adminAuthenticated={adminSession?.user?.role === "admin"} adminSession={adminSession} orders={orders} products={products} onUpdateProducts={setProducts} notifications={notifications.filter(item=>item.audience==="all"||item.audience==="seller")} onBack={leaveSeller} onUpdateOrder={(id,patch)=>{setOrders(old=>old.map(order=>order.id===id?{...order,...patch}:order));if(patch.status==="پیشنهاد قیمت و زمان ارسال شد")addNotification("پیشنهاد قیمت آماده شد",`فروشنده برای سفارش ${id} قیمت و زمان آماده‌سازی ثبت کرد.`,"customer");}}/>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;

  return <SafeAreaView style={s.safe} edges={["top","right","bottom","left"]}>
    <StatusBar barStyle="light-content" backgroundColor={DARK} translucent={false}/>
    <View style={s.header}>
      <View style={s.brandWrap}><Text style={s.brand}>ایران سقف</Text><Text style={s.caption}>سامانه سفارش‌گیری و فروش</Text></View>
      <TouchableOpacity accessibilityRole="button" style={s.cartTop} onPress={()=>{markNotificationsRead("customer");go("tasks");}}><Text style={s.cartTopText}>اعلان‌ها</Text><View style={s.topCount}><Text style={s.topCountText}>{unreadCount}</Text></View></TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" style={s.cartTop} onPress={()=>go("cart")}><Text style={s.cartTopText}>سبد سفارش</Text><View style={s.topCount}><Text style={s.topCountText}>{cartCount}</Text></View></TouchableOpacity>
    </View>

    <ScrollView style={s.scroller} contentContainerStyle={[s.content,{direction:"rtl"}]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {active==="home" && <>
        <Text style={s.heading}>به ایران سقف خوش آمدید</Text><Text style={s.sub}>کالاهای موردنیاز پروژه‌تان را انتخاب و درخواست سفارش ثبت کنید.</Text>
        <TouchableOpacity style={s.searchBox} onPress={()=>go("products")}><Text style={s.searchHint}>⌕  جستجوی کالا و محصولات</Text></TouchableOpacity>
        <View style={s.hero}><Text style={s.eyebrow}>ثبت سفارش آسان</Text><Text style={s.heroTitle}>هر آنچه برای سقف کاذب نیاز دارید</Text><Text style={s.heroText}>محصولات را انتخاب کنید؛ فروشگاه پس از بررسی، قیمت و زمان آماده‌سازی را اعلام می‌کند.</Text><Button title="مشاهده محصولات" onPress={()=>go("products")}/></View>
        <View style={s.section}><Text style={s.sectionTitle}>دسته‌بندی محصولات</Text><TouchableOpacity onPress={()=>go("products")}><Text style={s.link}>همه محصولات</Text></TouchableOpacity></View>
        <View style={s.categories}>{CATEGORIES.slice(1).map((c,i)=><TouchableOpacity key={c} style={s.categoryCard} onPress={()=>{setCategory(c);setSubCategory("همه");go("products");}}><Text style={s.categorySymbol}>{["▦","▤","◈","⚒"][i]}</Text><Text style={s.categoryName}>{c}</Text><Text style={s.categoryHint}>مشاهده کالاها ←</Text></TouchableOpacity>)}</View>
        <Text style={s.note}>فهرست کالاهای فروشگاه با گروه‌بندی اصلی و فرعی ثبت شده است.</Text>
      </>}

      {active==="product-detail" && selectedProduct && <>
        <TouchableOpacity style={s.detailBack} onPress={()=>{setActive("products");setSelectedProduct(null);}}><Text style={s.detailBackText}>→ بازگشت به فهرست محصولات</Text></TouchableOpacity>
        <View style={s.productDetailHero}><View style={s.productDetailVisual}><ProductImage product={selectedProduct}/></View><Text style={s.productDetailCategory}>{selectedProduct.mainCategory || selectedProduct.category}{selectedProduct.subCategory ? " · "+selectedProduct.subCategory : ""}</Text><Text style={s.productDetailName}>{selectedProduct.name}</Text></View>
        <View style={s.productDetailPanel}><Text style={s.productDetailSection}>مشخصات کالا</Text>
          {!!selectedProduct.code && <View style={s.productDetailRow}><Text style={s.productDetailValue}>{selectedProduct.code}</Text><Text style={s.productDetailLabel}>کد کالا</Text></View>}
          {!!selectedProduct.unit && <View style={s.productDetailRow}><Text style={s.productDetailValue}>{selectedProduct.unit}</Text><Text style={s.productDetailLabel}>واحد فروش</Text></View>}
          {!!selectedProduct.description && <Text style={s.productDetailDescription}>{selectedProduct.description}</Text>}
          {!selectedProduct.description && <Text style={s.productDetailDescription}>برای اطلاع از قیمت و زمان آماده‌سازی، این کالا را به درخواست سفارش اضافه کنید تا فروشگاه پیشنهاد خود را ارسال کند.</Text>}
          <Button title={cart[selectedProduct.id] ? "افزودن یک واحد دیگر به سفارش" : "افزودن به سبد سفارش"} onPress={()=>handleProductQty(selectedProduct.id,1)}/>
          {cart[selectedProduct.id]>0 && <Text style={s.productDetailAdded}>تعداد انتخاب‌شده: {cart[selectedProduct.id].toLocaleString("fa-IR")}</Text>}
          <Button title="مشاهده سبد سفارش" secondary onPress={()=>go("cart")}/>
        </View>
      </>}

      {active==="products" && <>
        <Text style={s.heading}>محصولات</Text><Text style={s.sub}>کالاهای موردنیاز را به سبد سفارش اضافه کنید.</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="جستجوی نام، کد یا گروه کالا..." placeholderTextColor="#8A929A" style={s.input} textAlign="right"/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>{CATEGORIES.map(c=><TouchableOpacity key={c} onPress={()=>{setCategory(c);setSubCategory("همه");}} style={[s.chip,category===c&&s.chipOn]}><Text style={[s.chipText,category===c&&s.chipTextOn]}>{c}</Text></TouchableOpacity>)}</ScrollView>
        {category!=="همه" && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>{["همه زیرگروه‌ها",...Array.from(new Set(products.filter(p=>(p.mainCategory||p.category)===category).map(p=>p.subCategory).filter(Boolean)))].map(sub=><TouchableOpacity key={sub} onPress={()=>setSubCategory(sub==="همه زیرگروه‌ها"?"همه":sub)} style={[s.chip,(subCategory===sub || (sub==="همه زیرگروه‌ها"&&subCategory==="همه"))&&s.chipOn]}><Text style={[s.chipText,(subCategory===sub || (sub==="همه زیرگروه‌ها"&&subCategory==="همه"))&&s.chipTextOn]}>{sub}</Text></TouchableOpacity>)}</ScrollView>}
        <View style={s.section}><Text style={s.sectionTitle}>{filtered.length} کالا</Text><View style={s.layoutSwitch}><TouchableOpacity onPress={()=>setLayout("grid")}><Text style={[s.layoutText,layout==="grid"&&s.on]}>▦ تصویری</Text></TouchableOpacity><TouchableOpacity onPress={()=>setLayout("list")}><Text style={[s.layoutText,layout==="list"&&s.on]}>☷ فهرستی</Text></TouchableOpacity></View></View>
        <View style={layout==="grid"?s.productGrid:s.productList}>{filtered.map(p=><ProductCard key={p.id} p={p} layout={layout} quantity={cart[p.id]||0} onQty={handleProductQty} onOpen={openProduct}/>)}</View>
        {!filtered.length && <Text style={s.empty}>کالایی با این مشخصات پیدا نشد.</Text>}
      </>}

      {active==="cart" && <>
        <Text style={s.heading}>سبد سفارش</Text><Text style={s.sub}>تعداد کالاها را تغییر دهید یا اقلام موردنیاز را حذف کنید.</Text>
        {selected.length ? <View style={s.cartPanel}>{selected.map(p=><View key={p.id} style={s.cartProduct}><View style={s.cartProductInfo}><Text style={s.cartName}>{p.name}</Text><Text style={s.cartQty}>{p.unit}</Text></View><Quantity value={cart[p.id]} onMinus={()=>qty(p.id,-1)} onPlus={()=>qty(p.id,1)}/></View>)}<Text style={s.note}>قیمت نمایش داده نمی‌شود؛ فروشنده پس از بررسی اعلام می‌کند.</Text><Button title="ثبت درخواست سفارش" onPress={submit}/><Button title="ادامه انتخاب محصولات" secondary onPress={()=>go("products")}/></View> : <View style={s.emptyCard}><Text style={s.emptyTitle}>سبد سفارش خالی است</Text><Text style={s.productDesc}>از صفحه محصولات، کالاهای موردنیاز را اضافه کنید.</Text><Button title="انتخاب محصولات" onPress={()=>go("products")}/></View>}
      </>}

      {active==="orders" && <>
        <Text style={s.heading}>سفارش‌های من</Text><Text style={s.sub}>برای مشاهده جزئیات و پاسخ به پیشنهاد فروشنده، هر سفارش را باز کنید.</Text>
        {customerOrder ? <View style={s.cartPanel}>
          <TouchableOpacity onPress={()=>setCustomerOrderId(null)}><Text style={s.link}>← بازگشت به فهرست سفارش‌ها</Text></TouchableOpacity>
          <Text style={s.orderId}>سفارش {customerOrder.id}</Text><Text style={s.orderStatus}>{customerOrder.status}</Text>
          {(customerDraft || customerOrder.items).map((it,i)=><View key={i} style={s.cartProduct}>
            <View style={s.cartProductInfo}><Text style={s.cartName}>{it.name}</Text><Text style={s.cartQty}>تعداد: {it.qty} {it.unit}</Text>
              {it.unitPrice!=null && <Text style={s.orderItem}>قیمت واحد: {Number(it.unitPrice).toLocaleString("fa-IR")} تومان</Text>}
              {it.prepDays!=null && <Text style={s.orderItem}>زمان آماده‌سازی: {it.prepDays} روز</Text>}
              {it.unitPrice!=null && <Text style={s.orderItem}>جمع این قلم: {(it.unitPrice*it.qty).toLocaleString("fa-IR")} تومان</Text>}
            </View>
            {canCustomerRespond && customerEditing && <View style={{alignItems:"center",gap:6}}>
              <Quantity value={it.qty} onMinus={()=>updateCustomerDraft(i,{qty:Math.max(1,it.qty-1)})} onPlus={()=>updateCustomerDraft(i,{qty:it.qty+1})}/>
              <TouchableOpacity onPress={()=>setCustomerDraft(old=>old.filter((_,idx)=>idx!==i))}><Text style={{color:"#C04438",fontSize:10,fontWeight:"800"}}>حذف قلم</Text></TouchableOpacity>
            </View>}
          </View>)}
          {customerOrder.status==="پیشنهاد قیمت و زمان ارسال شد" && customerOrder.items.every(it=>it.unitPrice!=null && it.prepDays!=null) && <>
            <Text style={s.orderStatus}>مبلغ کل: {customerOrder.items.reduce((sum,it)=>sum+it.unitPrice*it.qty,0).toLocaleString("fa-IR")} تومان</Text>
          </>}
          {canCustomerRespond && <View style={s.orderActions}>
            {!customerEditing ? <>
              <Button title="تأیید نهایی فاکتور و ثبت سفارش" onPress={acceptCustomerQuote}/>
              <Button title="ویرایش سفارش" secondary onPress={()=>{setCustomerDraft(customerOrder.items.map(item=>({...item})));setCustomerEditing(true);}}/>
              <Button title="لغو کامل سفارش" secondary onPress={cancelCustomerOrder}/>
            </> : <>
              <Text style={s.note}>تغییرات فقط در پیش‌نویس اعمال می‌شوند و تا زدن دکمه ارسال، برای فروشنده فرستاده نخواهند شد.</Text>
              <Button title="ارسال تغییرات برای بررسی فروشنده" onPress={saveCustomerChanges} />
              <Button title="لغو ویرایش و بازگشت به فاکتور اصلی" secondary onPress={()=>{setCustomerDraft(customerOrder.items.map(item=>({...item})));setCustomerEditing(false);}}/>
            </>}
          </View>}
          {customerOrder.status==="تأیید نهایی مشتری" && <Text style={s.note}>این سفارش توسط شما تأیید نهایی شده است؛ امکان ویرایش یا لغو آن از پنل مشتری وجود ندارد.</Text>}
          {customerOrder.status==="در انتظار بررسی فروشنده" && <Button title="لغو سفارش" secondary onPress={cancelCustomerOrder}/>}
          {customerOrder.status==="سفارش توسط مشتری لغو شد" && <Text style={s.note}>این سفارش لغو شده است.</Text>}
          {customerOrder.status==="نیازمند بررسی مجدد فروشنده" && <Text style={s.note}>تغییرات برای بررسی مجدد فروشنده ارسال شده‌اند؛ تا دریافت پیشنهاد جدید امکان ویرایش وجود ندارد.</Text>}
        </View> : orders.length ? orders.map(o=><TouchableOpacity key={o.id} onPress={()=>openCustomerOrder(o)} style={s.order}>
          <View style={s.section}><Text style={s.orderId}>{o.id}</Text><Text style={s.orderDate}>{o.date}</Text></View><Text style={s.orderStatus}>{o.status}</Text><Text style={s.orderItem}>{o.items.length} قلم کالا · مشاهده جزئیات ←</Text>
        </TouchableOpacity>) : <View style={s.emptyCard}><Text style={s.emptyTitle}>هنوز سفارشی ثبت نکرده‌اید</Text><Text style={s.productDesc}>بعد از انتخاب کالاها، درخواست شما اینجا نمایش داده می‌شود.</Text><Button title="انتخاب محصولات" onPress={()=>go("products")}/></View>}
      </>}

      {active==="tasks" && <>
        <Text style={s.heading}>کارتابل و اعلان‌ها</Text>
        <Text style={s.sub}>کارهای نیازمند اقدام و آخرین تغییرات سفارش‌های شما در این بخش جمع شده‌اند.</Text>
        <View style={s.cartPanel}>
          <Text style={s.sectionTitle}>کارهای نیازمند اقدام</Text>
          {orders.filter(o=>o.status==="پیشنهاد قیمت و زمان ارسال شد").map(o=><TouchableOpacity key={o.id} style={s.order} onPress={()=>{openCustomerOrder(o);setActive("orders");}}><Text style={s.orderId}>{o.id}</Text><Text style={s.orderStatus}>بررسی قیمت و تأیید فاکتور</Text><Text style={s.orderItem}>پیشنهاد فروشنده آماده پاسخ‌گویی است ←</Text></TouchableOpacity>)}
          {orders.filter(o=>o.status==="در انتظار بررسی فروشنده"||o.status==="نیازمند بررسی مجدد فروشنده").map(o=><View key={o.id} style={s.order}><Text style={s.orderId}>{o.id}</Text><Text style={s.orderStatus}>{o.status}</Text><Text style={s.orderItem}>منتظر بررسی فروشنده</Text></View>)}
          {!orders.some(o=>o.status==="پیشنهاد قیمت و زمان ارسال شد"||o.status==="در انتظار بررسی فروشنده"||o.status==="نیازمند بررسی مجدد فروشنده") && <Text style={s.note}>در حال حاضر کار بازی برای پیگیری وجود ندارد.</Text>}
        </View>
        <View style={s.cartPanel}>
          <View style={s.section}><Text style={s.sectionTitle}>آخرین اعلان‌ها</Text><TouchableOpacity onPress={()=>markNotificationsRead("customer")}><Text style={s.link}>علامت‌گذاری همه به‌عنوان خوانده‌شده</Text></TouchableOpacity></View>
          {notifications.filter(n=>n.audience==="all"||n.audience==="customer").length ? notifications.filter(n=>n.audience==="all"||n.audience==="customer").map(n=><View key={n.id} style={s.order}><Text style={s.orderId}>{n.title}</Text><Text style={s.orderItem}>{n.body}</Text><Text style={s.orderDate}>{n.date}{n.read?" · خوانده‌شده":" · جدید"}</Text></View>) : <Text style={s.note}>هنوز اعلانی ثبت نشده است.</Text>}
        </View>
      </>}
      {active==="account" && <><Text style={s.heading}>حساب کاربری مشتری</Text><Text style={s.sub}>{customerSession?.user?.fullName || "کاربر ایران سقف"}</Text><Text style={s.note}>شماره موبایل: {customerSession?.user?.phone || "—"}</Text><Text style={s.note}>وضعیت تأیید شماره: {customerSession?.user?.phoneVerified ? "تأییدشده" : "تأییدنشده"}</Text><Button title="خروج از حساب" secondary onPress={leaveCustomer}/></>}
      {!!notice && <TouchableOpacity onPress={()=>setNotice("")} style={s.notice}><Text style={s.noticeText}>{notice}  ×</Text></TouchableOpacity>}
    </ScrollView>

    {active==="products" && cartCount>0 && <View style={s.stickyCart}>
      <View style={s.stickyCartCount}><Text style={s.stickyCartCountText}>{cartCount}</Text></View>
      <TouchableOpacity style={s.stickyCartMain} onPress={()=>go("cart")}><Text style={s.stickyCartLabel}>مشاهده سبد سفارش</Text><Text style={s.stickyCartAction}>بررسی و ثبت سفارش ←</Text></TouchableOpacity>
    </View>}

    <View style={s.nav}>{TABS.map(([key,label,icon])=>{const selected=active===key || ((active==="product-detail" || active==="cart") && key==="products");return <TouchableOpacity accessibilityRole="button" accessibilityState={{selected}} accessibilityLabel={label} key={key} style={[s.tab,selected&&s.tabActive]} onPress={()=>go(key)}><Text style={[s.tabIcon,selected&&s.on]}>{icon}</Text><Text style={[s.tabLabel,selected&&s.on]}>{label}</Text></TouchableOpacity>;})}</View>
  </SafeAreaView>;
}

export default function App(){ return <AppErrorBoundary><SafeAreaProvider><MainApp/></SafeAreaProvider></AppErrorBoundary>; }

const s=StyleSheet.create({
  safe:{flex:1,backgroundColor:"#F3F7FA",direction:"rtl"},
  welcomePage:{flex:1,backgroundColor:"#F3F7FA",paddingHorizontal:22,justifyContent:"center",direction:"rtl"},
  welcomeBrand:{backgroundColor:"#102D43",borderRadius:28,padding:24,alignItems:"flex-end",shadowColor:"#102D43",shadowOpacity:0.18,shadowRadius:22,elevation:8},
  brandMark:{width:52,height:52,borderRadius:17,backgroundColor:"#1D83B8",alignItems:"center",justifyContent:"center",marginBottom:20},
  brandMarkText:{color:"#fff",fontSize:18,fontWeight:"900",letterSpacing:1},
  welcomeEyebrow:{color:"#70C2E8",fontSize:10,fontWeight:"900",letterSpacing:1.5,textAlign:"right"},
  welcomeTitle:{color:"#fff",fontSize:30,fontWeight:"900",marginTop:7,textAlign:"right"},
  welcomeSubtitle:{color:"#D8E5ED",fontSize:13,marginTop:5,textAlign:"right"},
  welcomeRule:{height:1,alignSelf:"stretch",backgroundColor:"rgba(255,255,255,0.16)",marginTop:22,marginBottom:14},
  welcomeDescription:{color:"#D8E5ED",fontSize:12,textAlign:"right"},
  roleOptions:{gap:12,marginTop:22},
  roleCard:{direction:"rtl",flexDirection:"row",alignItems:"center",backgroundColor:"#fff",borderRadius:21,padding:16,borderWidth:1,borderColor:"#E4ECF1",shadowColor:"#173A52",shadowOpacity:0.07,shadowRadius:14,elevation:3},
  roleCardSeller:{backgroundColor:"#EAF5FB",borderColor:"#CDE4F1"},
  roleIcon:{width:48,height:48,borderRadius:16,backgroundColor:"#E5F3FA",alignItems:"center",justifyContent:"center"},
  roleIconSeller:{backgroundColor:"#D3EAF6"},
  roleIconText:{color:"#167EB5",fontSize:24,fontWeight:"800"},
  roleCopy:{flex:1,alignItems:"flex-end",paddingHorizontal:12},
  roleTitle:{color:"#15344B",fontSize:16,fontWeight:"900",textAlign:"right"},
  roleDescription:{color:"#72818C",fontSize:10,lineHeight:18,textAlign:"right",marginTop:4},
  roleArrow:{color:"#1685BC",fontSize:22,fontWeight:"800"},
  welcomeFootnote:{color:"#8B99A3",fontSize:10,lineHeight:18,textAlign:"center",marginTop:18,paddingHorizontal:12},
  header:{direction:"rtl",backgroundColor:"rgba(21,52,75,0.94)",minHeight:72,paddingHorizontal:16,paddingVertical:10,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  brandWrap:{alignItems:"flex-end",flexShrink:1},brand:{color:"#fff",fontSize:21,fontWeight:"900",textAlign:"right"},caption:{color:"#C2C7CC",fontSize:10,marginTop:2,textAlign:"right"},
  cartTop:{direction:"rtl",backgroundColor:"rgba(255,255,255,0.14)",borderRadius:15,paddingHorizontal:11,paddingVertical:9,flexDirection:"row",alignItems:"center",gap:8},cartTopText:{color:"#fff",fontSize:11,fontWeight:"700"},topCount:{minWidth:23,height:23,borderRadius:15,backgroundColor:ORANGE,alignItems:"center",justifyContent:"center",paddingHorizontal:5},topCountText:{color:"#fff",fontSize:11,fontWeight:"900"},
  scroller:{flex:1},content:{paddingHorizontal:15,paddingTop:15,paddingBottom:20,direction:"rtl"},
  heading:{color:DARK,fontSize:23,fontWeight:"900",textAlign:"right"},sub:{color:"#737C85",fontSize:12,marginTop:6,marginBottom:16,textAlign:"right",lineHeight:20},
  searchBox:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:17,borderWidth:1,borderColor:"rgba(255,255,255,0.95)",padding:15},searchHint:{color:"#8A929A",textAlign:"right",fontSize:13},
  hero:{backgroundColor:"rgba(21,52,75,0.92)",borderRadius:18,padding:18,marginTop:15,alignItems:"flex-end"},eyebrow:{color:ORANGE,textAlign:"right",alignSelf:"stretch",fontWeight:"800",fontSize:12},heroTitle:{color:"#fff",fontSize:19,fontWeight:"900",textAlign:"right",alignSelf:"stretch",marginTop:8},heroText:{color:"#D2D6DA",fontSize:12,lineHeight:22,textAlign:"right",alignSelf:"stretch",marginTop:8},
  button:{backgroundColor:ORANGE,minHeight:43,borderRadius:11,alignItems:"center",justifyContent:"center",paddingHorizontal:14,marginTop:12},buttonSmall:{minHeight:35,marginTop:8,paddingHorizontal:10},buttonSecondary:{backgroundColor:"rgba(230,242,250,0.9)"},buttonText:{color:"#fff",fontWeight:"800",fontSize:12},buttonSecondaryText:{color:DARK},
  section:{direction:"rtl",flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:20,marginBottom:11},sectionTitle:{color:DARK,fontSize:14,fontWeight:"900"},link:{color:ORANGE,fontSize:12,fontWeight:"800"},
  categories:{direction:"rtl",flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},categoryCard:{width:"48.5%",backgroundColor:"rgba(255,255,255,0.78)",borderWidth:1,borderColor:"rgba(255,255,255,0.95)",borderRadius:19,padding:12,marginBottom:10,alignItems:"flex-end"},categorySymbol:{color:ORANGE,fontSize:24},categoryName:{color:DARK,fontSize:12,fontWeight:"800",marginTop:7,textAlign:"right"},categoryHint:{color:"#8A929A",fontSize:10,marginTop:5},note:{color:"#89919A",fontSize:10,lineHeight:18,textAlign:"right",marginTop:12},
  input:{backgroundColor:"rgba(255,255,255,0.78)",borderWidth:1,borderColor:"rgba(255,255,255,0.96)",borderRadius:15,minHeight:47,paddingHorizontal:13,color:DARK},chips:{gap:8,paddingVertical:13},chip:{borderWidth:1,borderColor:"rgba(255,255,255,0.96)",borderRadius:20,paddingHorizontal:13,paddingVertical:8,backgroundColor:"rgba(255,255,255,0.78)"},chipOn:{backgroundColor:DARK,borderColor:DARK},chipText:{fontSize:11,color:"#68717A"},chipTextOn:{color:"#fff",fontWeight:"800"},layoutSwitch:{flexDirection:"row",gap:12},layoutText:{fontSize:10,color:"#9299A1"},on:{color:ORANGE,fontWeight:"900"},
  productGrid:{direction:"rtl",flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},productList:{gap:10},product:{width:"48.5%",backgroundColor:"rgba(255,255,255,0.78)",borderRadius:18,borderWidth:1,borderColor:"rgba(255,255,255,0.95)",overflow:"hidden",marginBottom:10},productRow:{direction:"rtl",width:"100%",flexDirection:"row",marginBottom:0},visual:{height:108,aspectRatio:1.15,backgroundColor:"rgba(215,237,250,0.85)",alignItems:"center",justifyContent:"center",overflow:"hidden",padding:7},visualList:{width:108,height:108,aspectRatio:undefined,flexShrink:0},visualFrame:{width:"100%",height:"100%",borderRadius:9,backgroundColor:"rgba(255,255,255,0.62)",alignItems:"center",justifyContent:"center",overflow:"hidden"},visualIcon:{fontSize:29,color:"#258CCB"},visualHint:{fontSize:9,color:"#68717A",marginTop:3,textAlign:"center"},productInfo:{flex:1,padding:10,alignItems:"flex-end"},productCategory:{color:ORANGE,fontSize:9,fontWeight:"800"},productName:{color:DARK,fontSize:12,fontWeight:"900",textAlign:"right",marginTop:4},productOpen:{color:ORANGE,fontSize:9,fontWeight:"800",textAlign:"right",marginTop:5},
  detailBack:{alignSelf:"flex-start",paddingVertical:8,paddingHorizontal:4},detailBackText:{color:ORANGE,fontSize:11,fontWeight:"800",textAlign:"right"},productDetailHero:{backgroundColor:"#15344B",borderRadius:22,padding:18,alignItems:"flex-end",marginTop:8},productDetailVisual:{width:"100%",height:150,borderRadius:16,overflow:"hidden",marginBottom:14},productDetailCategory:{color:"#70C2E8",fontSize:10,fontWeight:"800",textAlign:"right"},productDetailName:{color:"#FFFFFF",fontSize:20,fontWeight:"900",textAlign:"right",marginTop:8},productDetailPanel:{backgroundColor:"#FFFFFF",borderRadius:20,borderWidth:1,borderColor:"#E1EBF1",padding:16,marginTop:14},productDetailSection:{color:DARK,fontSize:15,fontWeight:"900",textAlign:"right",marginBottom:12},productDetailRow:{direction:"rtl",flexDirection:"row",justifyContent:"space-between",paddingVertical:10,borderBottomWidth:1,borderBottomColor:"#EDF2F5"},productDetailLabel:{color:"#7A8790",fontSize:11,textAlign:"right"},productDetailValue:{color:DARK,fontSize:12,fontWeight:"800",textAlign:"right",writingDirection:"rtl"},productDetailDescription:{color:"#5E6E79",fontSize:12,lineHeight:22,textAlign:"right",marginTop:12},productDetailAdded:{color:"#1685BC",fontSize:11,fontWeight:"800",textAlign:"right",marginTop:8},productDesc:{color:"#7B858E",fontSize:10,lineHeight:17,textAlign:"right",marginTop:4},unit:{color:"#68717A",fontSize:10,marginTop:5},qtyRow:{direction:"rtl",flexDirection:"row",alignItems:"center",gap:10,marginTop:9},qtyBtn:{width:30,height:30,borderRadius:9,backgroundColor:"rgba(37,140,203,0.12)",alignItems:"center",justifyContent:"center"},qtyBtnText:{color:ORANGE,fontSize:19,fontWeight:"900"},qtyValue:{color:DARK,fontSize:13,fontWeight:"900"},empty:{textAlign:"center",color:"#7B858E",padding:24},
  cartPanel:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:19,padding:14,marginTop:12,borderWidth:1,borderColor:"rgba(255,255,255,0.96)",shadowColor:"#15344B",shadowOpacity:0.07,shadowRadius:14,elevation:3},orderActions:{marginTop:8},cartProduct:{direction:"rtl",flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingVertical:12,borderBottomWidth:1,borderBottomColor:"rgba(21,52,75,0.08)"},cartProductInfo:{flex:1,alignItems:"flex-end",paddingLeft:10},cartName:{color:DARK,fontSize:11,flex:1,textAlign:"right"},cartQty:{color:"#68717A",fontSize:10,marginTop:3},stickyCart:{direction:"rtl",minHeight:62,backgroundColor:"rgba(21,52,75,0.92)",paddingHorizontal:13,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:11},stickyCartCount:{width:34,height:34,borderRadius:17,backgroundColor:ORANGE,alignItems:"center",justifyContent:"center"},stickyCartCountText:{color:"#fff",fontWeight:"900",fontSize:13},stickyCartMain:{flex:1,alignItems:"flex-end"},stickyCartLabel:{color:"#fff",fontWeight:"800",fontSize:12},stickyCartAction:{color:"#FFC18F",fontSize:10,fontWeight:"800",marginTop:3},
  sellerEntry:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:19,padding:14,marginTop:18,borderWidth:1,borderColor:"rgba(255,255,255,0.96)"},sellerEntryTitle:{color:DARK,fontSize:14,fontWeight:"900",textAlign:"right"},sellerEntryText:{color:"#737C85",fontSize:11,lineHeight:19,textAlign:"right",marginTop:5},
  emptyCard:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:16,padding:20,alignItems:"center",marginTop:16},emptyTitle:{color:DARK,fontSize:15,fontWeight:"900",marginBottom:8},order:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:19,padding:14,marginBottom:10,borderWidth:1,borderColor:"rgba(255,255,255,0.96)",shadowColor:"#15344B",shadowOpacity:0.06,shadowRadius:12,elevation:2},orderId:{color:DARK,fontWeight:"900",fontSize:12},orderDate:{color:"#89919A",fontSize:10},orderStatus:{color:ORANGE,fontSize:11,fontWeight:"800",textAlign:"right",marginBottom:8},orderItem:{color:"#59636D",fontSize:11,textAlign:"right",lineHeight:21},notice:{backgroundColor:"#FFF1E7",borderRadius:10,padding:12,marginTop:14},noticeText:{color:"#8B4A1D",fontSize:11,textAlign:"right"},
  nav:{direction:"rtl",flexDirection:"row",backgroundColor:"rgba(255,255,255,0.96)",borderTopWidth:1,borderTopColor:"#DCEAF2",minHeight:64,paddingHorizontal:5,paddingVertical:6},tab:{flex:1,minHeight:48,alignItems:"center",justifyContent:"center",borderRadius:14,marginHorizontal:2},tabActive:{backgroundColor:"#E7F3FA",borderWidth:1,borderColor:"#D2E8F5"},tabIcon:{color:"#9299A1",fontSize:19,marginBottom:1},tabLabel:{color:"#9299A1",fontSize:10,fontWeight:"600"}
});
