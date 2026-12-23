import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BackendSettings from "./BackendSettings";
import { colors, spacing, surfaces } from "../theme";
import { createAdminAccount, transferAdminOwnership } from "../services/auth";
import { ScrollView, StyleSheet, Text as NativeText, TextInput as NativeTextInput, TouchableOpacity, View } from "react-native";

function fontFamilyForWeight(weight) { const value = Number(weight || 400); return value >= 700 ? "Vazirmatn_700Bold" : value >= 500 ? "Vazirmatn_500Medium" : value <= 300 ? "Vazirmatn_300Light" : "Vazirmatn_400Regular"; }
function Text({ style, ...props }) { const flat = StyleSheet.flatten(style) || {}; return <NativeText {...props} style={[style, { textAlign: "right", writingDirection: "rtl", fontFamily: fontFamilyForWeight(flat.fontWeight), fontSize: Math.max(Number(flat.fontSize || 14), 12) }]} />; }
function TextInput({ style, ...props }) { return <NativeTextInput {...props} style={[style, { textAlign: "right", writingDirection: "rtl", fontFamily: "Vazirmatn_400Regular" }]} />; }

const ORANGE = colors.primary;
const DARK = colors.navy;
function digitsOnly(value) { return String(value ?? "").replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^0-9]/g, ""); }

function Action({ title, onPress, secondary=false, disabled=false }) {
  return <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.action, secondary && s.secondary, disabled && s.disabled]}><Text style={[s.actionText, secondary && s.secondaryText]}>{title}</Text></TouchableOpacity>;
}

export default function SellerPanel({ orders, notifications=[], products=[], onUpdateProducts=()=>{}, onBack, onUpdateOrder, onInputFocus, adminAuthenticated=false, adminSession=null }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeSection,setActiveSection] = useState(null);
  const [editMainFilter,setEditMainFilter] = useState("همه");
  const [editSubFilter,setEditSubFilter] = useState("همه");
  const [prices, setPrices] = useState({});
  const [days, setDays] = useState({});
  const [quoteMessage, setQuoteMessage] = useState("");
  const [inventory, setInventory] = useState({});
  const [stockInputs, setStockInputs] = useState({});
  const [stockHistory, setStockHistory] = useState([]);
  const [inventoryQuery, setInventoryQuery] = useState("");
  const [inventoryLoaded, setInventoryLoaded] = useState(false);
  const [managerName, setManagerName] = useState("");
  const [managerPhone, setManagerPhone] = useState("");
  const [managerPassword, setManagerPassword] = useState("");
  const [transferPhone, setTransferPhone] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.multiGet(["iran-saghf.inventory.v1", "iran-saghf.inventory-history.v1"])
      .then(entries => {
        if (!active) return;
        const savedInventory = entries.find(([key]) => key === "iran-saghf.inventory.v1")?.[1];
        const savedHistory = entries.find(([key]) => key === "iran-saghf.inventory-history.v1")?.[1];
        if (savedInventory) {
          const parsed = JSON.parse(savedInventory);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) setInventory(parsed);
        }
        if (savedHistory) {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) setStockHistory(parsed.filter(item => item && typeof item === "object"));
        }
      })
      .catch(() => {})
      .finally(() => { if (active) setInventoryLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!inventoryLoaded) return;
    AsyncStorage.multiSet([
      ["iran-saghf.inventory.v1", JSON.stringify(inventory)],
      ["iran-saghf.inventory-history.v1", JSON.stringify(stockHistory)]
    ]).catch(() => {});
  }, [inventory, stockHistory, inventoryLoaded]);
  const [inventoryMode, setInventoryMode] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);
  const [productSearch, setProductSearch] = useState("");
  const selectedOrder = useMemo(() => orders.find(order => order.id === selectedId) || null, [orders, selectedId]);
  useEffect(() => { setPrices({}); setDays({}); setQuoteMessage(""); }, [selectedId]);
  const pending = orders.filter(order => order.status === "در انتظار بررسی فروشنده" || order.status === "نیازمند بررسی مجدد فروشنده");
  const quoted = orders.filter(order => order.status === "پیشنهاد قیمت و زمان ارسال شد");
  const completed = orders.filter(order => order.status !== "در انتظار بررسی فروشنده" && order.status !== "نیازمند بررسی مجدد فروشنده" && order.status !== "پیشنهاد قیمت و زمان ارسال شد");
  const approved = orders.filter(order=>order.status==="تأیید نهایی مشتری");

  function sendQuote() {
    if (!selectedOrder || (selectedOrder.status !== "در انتظار بررسی فروشنده" && selectedOrder.status !== "نیازمند بررسی مجدد فروشنده")) return;
    const missing = selectedOrder.items.some((item, index) =>
      String(prices[index] ?? item.unitPrice ?? "").trim() === "" ||
      String(days[index] ?? item.prepDays ?? "").trim() === ""
    );
    if (missing) {
      setQuoteMessage("برای تمام کالاها، قیمت واحد و زمان آماده‌سازی را وارد کنید؛ برای آماده‌سازی همان‌روز عدد ۰ را بنویسید.");
      return;
    }
    const items = selectedOrder.items.map((item, index) => ({
      ...item,
      unitPrice: Number(digitsOnly(prices[index] ?? item.unitPrice)),
      prepDays: Number(digitsOnly(days[index] ?? item.prepDays)),
    }));
    if (items.some(item => !Number.isSafeInteger(item.unitPrice) || item.unitPrice <= 0 || !Number.isSafeInteger(item.prepDays) || item.prepDays < 0)) {
      setQuoteMessage("قیمت باید عدد صحیح بیشتر از صفر و زمان آماده‌سازی باید عدد صحیح صفر یا بیشتر باشد.");
      return;
    }
    setQuoteMessage("");
    onUpdateOrder(selectedOrder.id, { items, status: "پیشنهاد قیمت و زمان ارسال شد" });
    setSelectedId(null);
  }

  return <View style={s.wrap}>
    <View style={s.top}>
      <View style={{flex:1}}>
        <Text style={s.kicker}>فضای مدیریت فروشگاه</Text>
        <Text style={s.title}>پنل فروشنده</Text>
      </View>
      
    </View>
    <View style={s.demo}><Text style={s.demoText}>ورود مدیر از طریق Cloudflare احراز هویت می‌شود؛ سفارش‌ها و موجودی هنوز محلی هستند و همگام‌سازی ابری در مرحله بعد انجام می‌شود.</Text></View>
    {selectedOrder ? <View style={s.detail}>
      <TouchableOpacity onPress={()=>setSelectedId(null)}><Text style={s.back}>← بازگشت به فهرست سفارش‌ها</Text></TouchableOpacity>
      <Text style={s.detailTitle}>سفارش {selectedOrder.id}</Text>
      <Text style={s.muted}>ثبت‌شده در {selectedOrder.date}</Text>
      {selectedOrder.items.map((item,index)=><View key={index} style={s.item}>
        <Text style={s.itemName}>{item.name} · {item.qty} {item.unit}</Text>
        {selectedOrder.status==="سفارش توسط مشتری لغو شد" ? <Text style={s.help}>این سفارش توسط مشتری لغو شده است و دیگر قابل قیمت‌گذاری یا ارسال پیشنهاد نیست.</Text> : (selectedOrder.status==="تأیید نهایی مشتری" || selectedOrder.status==="پیشنهاد قیمت و زمان ارسال شد") ? <>
          <Text style={s.muted}>قیمت واحد: {Number(item.unitPrice||0).toLocaleString("fa-IR")} تومان</Text>
          <Text style={s.muted}>زمان آماده‌سازی: {item.prepDays} روز</Text>
          <Text style={s.muted}>جمع قلم: {Number((item.unitPrice||0)*item.qty).toLocaleString("fa-IR")} تومان</Text>
        </> : <>
          <Text style={s.fieldLabel}>قیمت هر واحد (تومان)</Text>
          <TextInput value={prices[index] ?? (item.unitPrice ? String(item.unitPrice) : "")} onChangeText={value=>setPrices(old=>({...old,[index]:digitsOnly(value)}))} onFocus={onInputFocus} keyboardType="number-pad" placeholder="مثلاً ۲۵۰۰۰۰" placeholderTextColor="#8A929A" style={s.input}/>
          <Text style={s.fieldLabel}>زمان آماده‌سازی (روز)</Text>
          <TextInput value={days[index] ?? (item.prepDays !== null && item.prepDays !== undefined ? String(item.prepDays) : "")} onChangeText={value=>setDays(old=>({...old,[index]:digitsOnly(value)}))} onFocus={onInputFocus} keyboardType="number-pad" placeholder="مثلاً ۳" placeholderTextColor="#8A929A" style={s.input}/>
        </>}
      </View>)}
      {selectedOrder.status==="تأیید نهایی مشتری" ? <View style={s.total}><Text style={s.totalText}>مبلغ نهایی فاکتور: {selectedOrder.items.reduce((sum,item)=>sum+(item.unitPrice||0)*item.qty,0).toLocaleString("fa-IR")} تومان</Text><Text style={s.help}>مشتری فاکتور را تأیید کرده است. جزئیات این سفارش در این بخش فقط قابل مشاهده است.</Text></View> : selectedOrder.status==="پیشنهاد قیمت و زمان ارسال شد" ? <View style={s.total}><Text style={s.totalText}>مبلغ پیشنهادی: {selectedOrder.items.reduce((sum,item)=>sum+(item.unitPrice||0)*item.qty,0).toLocaleString("fa-IR")} تومان</Text><Text style={s.help}>پیشنهاد برای مشتری ارسال شده و منتظر پاسخ اوست. تا پاسخ مشتری امکان تغییر پیشنهاد وجود ندارد.</Text></View> : selectedOrder.status==="سفارش توسط مشتری لغو شد" ? null : <>
        <Action title="ثبت و ارسال پیشنهاد به مشتری" onPress={sendQuote}/>
        {!!quoteMessage && <Text style={s.validationMessage}>{quoteMessage}</Text>}
        <Text style={s.help}>برای هر قلم، قیمت واحد و تعداد روز آماده‌سازی را وارد کنید. برای تحویل همان‌روز، عدد ۰ را ثبت کنید.</Text>
      </>}
    </View> : <>
      {!activeSection ? <>
        <View style={s.stats}>
          <View style={s.stat}><Text style={s.statNumber}>{pending.length}</Text><Text style={s.statLabel}>در انتظار بررسی</Text></View>
          <View style={s.stat}><Text style={s.statNumber}>{quoted.length}</Text><Text style={s.statLabel}>پیشنهاد ارسال‌شده</Text></View>
          <View style={s.stat}><Text style={s.statNumber}>{orders.length}</Text><Text style={s.statLabel}>کل سفارش‌ها</Text></View>
        </View>
        <Text style={s.section}>بخش‌های مدیریت فروشگاه</Text>
        <View style={s.moduleGrid}>
          {[["products","مدیریت کالاها","ویرایش، گروه‌بندی و افزودن کالا","▦",products.length],["inventory","انبارداری","ثبت موجودی و سوابق","▤",Object.keys(inventory).length],["orders","سفارشات مشتریان","بررسی درخواست‌ها و ارسال پیش‌فاکتور","☷",pending.length],...(adminAuthenticated ? [["backend","تنظیمات اتصال سرور","تغییر سرویس و آزمایش اتصال","⇄",""]]:[]),...(adminSession?.user?.isOwner ? [["admins","مدیریت مدیران","افزودن مدیر و انتقال مالکیت","♙",""]]:[])].map(([key,title,desc,symbol,count])=><TouchableOpacity key={key} style={s.moduleCard} onPress={()=>setActiveSection(key)}><Text style={s.moduleSymbol}>{symbol}</Text><Text style={s.moduleTitle}>{title}</Text><Text style={s.moduleDesc}>{desc}</Text>{count!=="" && <Text style={s.moduleCount}>{count} مورد</Text>}<Text style={s.moduleOpen}>ورود به بخش ←</Text></TouchableOpacity>)}
        </View>
      </> : <View style={s.pageHeader}>
        <TouchableOpacity style={s.moduleBack} onPress={()=>{setActiveSection(null);setSelectedId(null);setEditingProduct(null);}}><Text style={s.moduleBackText}>بازگشت به داشبورد</Text></TouchableOpacity>
        <Text style={s.pageTitle}>{({products:"مدیریت کالاها",inventory:"انبارداری",orders:"سفارشات مشتریان",backend:"تنظیمات اتصال سرور",admins:"مدیریت مدیران"})[activeSection] || "بخش مدیریت"}</Text>
      </View>}
      {activeSection==="backend" && adminAuthenticated && <BackendSettings onBack={()=>setActiveSection(null)}/>}
      {activeSection==="admins" && adminSession?.user?.isOwner && <View style={s.detail}>
        <Text style={s.detailTitle}>مدیریت دسترسی مدیران</Text>
        <View style={s.demo}><Text style={s.demoText}>فقط مالک اصلی می‌تواند مدیر جدید بسازد یا مالکیت را منتقل کند. مدیر جدید ابتدا با شماره موبایل خودش ساخته می‌شود؛ سپس می‌توانید مالکیت را به همان حساب منتقل کنید.</Text></View>
        <Text style={s.fieldLabel}>نام مدیر جدید</Text>
        <TextInput value={managerName} onChangeText={setManagerName} placeholder="نام و نام خانوادگی" placeholderTextColor="#8A929A" style={s.input}/>
        <Text style={s.fieldLabel}>شماره موبایل مدیر جدید</Text>
        <TextInput value={managerPhone} onChangeText={setManagerPhone} keyboardType="phone-pad" placeholder="۰۹۱۲..." placeholderTextColor="#8A929A" style={s.input}/>
        <Text style={s.fieldLabel}>رمز عبور اولیه مدیر جدید</Text>
        <TextInput value={managerPassword} onChangeText={setManagerPassword} secureTextEntry placeholder="حداقل ۸ کاراکتر" placeholderTextColor="#8A929A" style={s.input}/>
        <Action title={adminBusy ? "در حال انجام..." : "ایجاد حساب مدیر جدید"} disabled={adminBusy} onPress={async()=>{
          setAdminMessage("");
          if(managerName.trim().length<2 || managerPhone.trim().length<8 || managerPassword.length<8){setAdminMessage("نام، شماره موبایل و رمز عبور معتبر را وارد کنید.");return;}
          setAdminBusy(true);
          try { await createAdminAccount({phone:managerPhone,fullName:managerName,password:managerPassword}); setAdminMessage("حساب مدیر جدید ساخته شد. برای انتقال مالکیت، شماره او را در بخش پایین وارد کنید."); setManagerName("");setManagerPhone("");setManagerPassword(""); }
          catch(error){setAdminMessage(error?.message||"ساخت حساب مدیر انجام نشد.");}
          finally{setAdminBusy(false);}
        }}/>
        <Text style={s.section}>انتقال مالکیت سامانه</Text>
        <Text style={s.fieldLabel}>شماره موبایل مدیر جدیدی که قبلاً ساخته‌اید</Text>
        <TextInput value={transferPhone} onChangeText={setTransferPhone} keyboardType="phone-pad" placeholder="شماره مدیر مقصد" placeholderTextColor="#8A929A" style={s.input}/>
        <Text style={s.fieldLabel}>رمز عبور فعلی مالک</Text>
        <TextInput value={ownerPassword} onChangeText={setOwnerPassword} secureTextEntry placeholder="برای تأیید انتقال" placeholderTextColor="#8A929A" style={s.input}/>
        <Action title={adminBusy ? "در حال انجام..." : "انتقال دائمی مالکیت"} disabled={adminBusy} onPress={async()=>{
          setAdminMessage("");
          if(transferPhone.trim().length<8 || !ownerPassword){setAdminMessage("شماره مدیر مقصد و رمز عبور مالک را وارد کنید.");return;}
          setAdminBusy(true);
          try { const result=await transferAdminOwnership({targetPhone:transferPhone,password:ownerPassword}); setAdminMessage(result.message||"مالکیت منتقل شد. حساب فعلی از دسترس خارج می‌شود."); setOwnerPassword(""); }
          catch(error){setAdminMessage(error?.message||"انتقال مالکیت انجام نشد.");}
          finally{setAdminBusy(false);}
        }}/>
        {!!adminMessage && <Text style={s.help}>{adminMessage}</Text>}
      </View>}
      {activeSection==="orders" && <>
      <Text style={s.section}>سفارش‌های نیازمند بررسی</Text>
      {pending.length ? pending.map(order=><TouchableOpacity key={order.id} style={s.order} onPress={()=>setSelectedId(order.id)}>
        <View style={s.orderHead}><Text style={s.orderId}>{order.id}</Text><Text style={s.date}>{order.date}</Text></View>
        <Text style={s.status}>{order.status}</Text>
        <Text style={s.muted}>{order.items.length} قلم کالا · {order.items.reduce((sum,item)=>sum+item.qty,0)} عدد/واحد</Text>
        <Text style={s.open}>بررسی سفارش ←</Text>
      </TouchableOpacity>) : <View style={s.empty}><Text style={s.emptyTitle}>سفارش جدیدی وجود ندارد</Text><Text style={s.muted}>درخواست‌های ثبت‌شده مشتریان در این بخش نمایش داده می‌شوند.</Text></View>}
      {!!quoted.length && <><Text style={s.section}>کارتابل: منتظر پاسخ مشتری</Text>{quoted.map(order=><TouchableOpacity key={order.id} style={s.order} onPress={()=>setSelectedId(order.id)}><Text style={s.orderId}>{order.id}</Text><Text style={s.status}>منتظر تأیید یا درخواست اصلاح مشتری</Text><Text style={s.open}>مشاهده پیشنهاد ←</Text></TouchableOpacity>)}</>}
      {!!approved.length && <><Text style={s.section}>کارتابل: سفارش‌های تأییدشده</Text>{approved.map(order=><TouchableOpacity key={order.id} style={s.order} onPress={()=>setSelectedId(order.id)}><Text style={s.orderId}>{order.id}</Text><Text style={s.status}>تأیید نهایی مشتری · آماده پیگیری اجرا/تحویل</Text><Text style={s.open}>مشاهده جزئیات قطعی ←</Text></TouchableOpacity>)}</>}
      </>}
      {activeSection==="products" && <>
      <Text style={s.section}>مدیریت و ویرایش کالاها</Text>
      <View style={s.demo}><Text style={s.demoText}>اطلاعات کالاها قابل ویرایش است و تغییرات روی همین دستگاه ذخیره می‌شود. می‌توانید کالا اضافه یا حذف کنید؛ نام، کد، گروه، واحد و توضیحات هر کالا قابل تغییر است.</Text></View>
      {editingProduct ? <View style={s.detail}>
        <Text style={s.detailTitle}>{editingProduct.id ? "ویرایش کالا" : "افزودن کالای جدید"}</Text>
        <Text style={s.fieldLabel}>گروه اصلی</Text>
        <View style={s.groupChoices}>{Array.from(new Set(products.map(p=>p.mainCategory||p.category).filter(Boolean))).map(group=><TouchableOpacity key={group} style={[s.groupChoice,(editingProduct.mainCategory||editingProduct.category)===group&&s.groupChoiceOn]} onPress={()=>setEditingProduct(old=>({...old,mainCategory:group,category:group,subCategory:""}))}><Text style={[s.groupChoiceText,(editingProduct.mainCategory||editingProduct.category)===group&&s.groupChoiceTextOn]}>{group}</Text></TouchableOpacity>)}</View>
        [[ "name","نام کالا" ],[ "code","کد کالا" ],[ "subCategory","گروه فرعی" ],[ "unit","واحد فروش" ],[ "description","مشخصات و توضیحات" ]].map(([key,label])=><View key={key}><Text style={s.fieldLabel}>{label}</Text>{key==="subCategory" ? <View style={s.groupChoices}>{Array.from(new Set(products.filter(p=>(p.mainCategory||p.category)===(editingProduct.mainCategory||editingProduct.category)).map(p=>p.subCategory).filter(Boolean))).map(group=><TouchableOpacity key={group} style={[s.groupChoice,editingProduct.subCategory===group&&s.groupChoiceOn]} onPress={()=>setEditingProduct(old=>({...old,subCategory:group}))}><Text style={[s.groupChoiceText,editingProduct.subCategory===group&&s.groupChoiceTextOn]}>{group}</Text></TouchableOpacity>)}</View> : <TextInput value={editingProduct[key]||""} onChangeText={v=>setEditingProduct(old=>({...old,[key]:v}))} placeholder={label} placeholderTextColor="#8A929A" style={s.input}/>}</View>)}
        <Action title="ذخیره تغییرات کالا" onPress={()=>{
          if(!editingProduct.name?.trim()) return;
          if(editingProduct.id) onUpdateProducts(old=>old.map(p=>p.id===editingProduct.id?{...editingProduct,name:editingProduct.name.trim(),category:editingProduct.mainCategory||editingProduct.category||""}:p));
          else onUpdateProducts(old=>[{...editingProduct,category:editingProduct.mainCategory||editingProduct.category||"",id:"custom-"+Date.now()},...old]);
          setEditingProduct(null);
        }}/>
        <Action title="انصراف" secondary onPress={()=>setEditingProduct(null)}/>
      </View> : <>
        <TextInput value={productSearch} onChangeText={setProductSearch} placeholder="جستجوی کالا برای ویرایش..." placeholderTextColor="#8A929A" style={s.input}/>
        <View style={s.inventoryFilters}>{["همه",...Array.from(new Set(products.map(p=>p.mainCategory||p.category).filter(Boolean)))].map(group=><TouchableOpacity key={group} onPress={()=>{setEditMainFilter(group);setEditSubFilter("همه");}} style={[s.inventoryFilter,editMainFilter===group&&s.inventoryFilterOn]}><Text style={[s.inventoryFilterText,editMainFilter===group&&s.inventoryFilterTextOn]}>{group}</Text></TouchableOpacity>)}</View>
        {editMainFilter!=="همه" && <View style={s.inventoryFilters}>{["همه",...Array.from(new Set(products.filter(p=>(p.mainCategory||p.category)===editMainFilter).map(p=>p.subCategory).filter(Boolean)))].map(group=><TouchableOpacity key={group} onPress={()=>setEditSubFilter(group)} style={[s.inventoryFilter,editSubFilter===group&&s.inventoryFilterOn]}><Text style={[s.inventoryFilterText,editSubFilter===group&&s.inventoryFilterTextOn]}>{group}</Text></TouchableOpacity>)}</View>}
        <Action title="افزودن کالای جدید" onPress={()=>setEditingProduct({name:"",code:"",category:"",mainCategory:"",subCategory:"",unit:"",description:""})}/>
        {products.filter(p=>(editMainFilter==="همه" || (p.mainCategory||p.category)===editMainFilter) && (editSubFilter==="همه" || p.subCategory===editSubFilter) && (p.name+" "+(p.code||"")+" "+(p.mainCategory||p.category||"")+" "+(p.subCategory||"")).toLowerCase().includes(productSearch.trim().toLowerCase())).map(product=><View key={product.id} style={s.inventoryRow}>
          <Text style={s.inventoryName}>{product.name}</Text><Text style={s.inventoryCode}>کد: {product.code||"ثبت‌نشده"} · {product.mainCategory||product.category||"بدون گروه"}{product.subCategory ? " · "+product.subCategory : ""}</Text>
          <View style={s.inventoryEdit}>
            <Action title="ویرایش" onPress={()=>setEditingProduct({...product})}/>
            <Action title="حذف کالا" secondary onPress={()=>onUpdateProducts(old=>old.filter(p=>p.id!==product.id))}/>
          </View>
        </View>)}
      </>}
      </>}
      {activeSection==="inventory" && <>
      <Text style={s.section}>مدیریت موجودی انبار</Text>
      <View style={s.demo}><Text style={s.demoText}>موجودی همه کالاها در شروع «ثبت‌نشده» است. عدد صفر فقط زمانی ثبت می‌شود که واقعاً موجودی صفر باشد. این اطلاعات فعلاً روی همین دستگاه آزمایشی نگهداری می‌شود.</Text></View>
      <TextInput value={inventoryQuery} onChangeText={setInventoryQuery} placeholder="جستجوی نام کالا..." placeholderTextColor="#8A929A" style={s.input}/>
      <View style={s.inventoryFilters}>
        {[[ "all","همه" ],[ "unregistered","ثبت‌نشده" ],[ "low","کم‌موجود" ]].map(([key,label])=><TouchableOpacity key={key} onPress={()=>setInventoryMode(key)} style={[s.inventoryFilter,inventoryMode===key&&s.inventoryFilterOn]}><Text style={[s.inventoryFilterText,inventoryMode===key&&s.inventoryFilterTextOn]}>{label}</Text></TouchableOpacity>)}
      </View>
      {(products||[]).filter(product=>{
        const value=inventory[product.id];
        const match=product.name.toLowerCase().includes(inventoryQuery.trim().toLowerCase());
        return match && (inventoryMode==="all" || (inventoryMode==="unregistered" && value===undefined) || (inventoryMode==="low" && value!==undefined && value<=5));
      }).map(product=>{
        const value=inventory[product.id];
        return <View key={product.id} style={s.inventoryRow}>
          <View style={s.inventoryHead}><Text style={s.inventoryName}>{product.name}</Text><Text style={s.inventoryCode}>{(product.code ? "کد: "+product.code+" · " : "")+(product.mainCategory||product.category||"")+" · "+(product.subCategory||"")}</Text></View>
          <Text style={s.inventoryValue}>{value===undefined ? "موجودی: ثبت‌نشده" : "موجودی ثبت‌شده: "+Number(value).toLocaleString("fa-IR")+" "+(product.unit||"واحد")}</Text>
          <View style={s.inventoryEdit}>
            <TextInput value={stockInputs[product.id]??""} onChangeText={v=>setStockInputs(old=>({...old,[product.id]:digitsOnly(v)}))} keyboardType="number-pad" placeholder="مقدار جدید موجودی" placeholderTextColor="#8A929A" style={[s.input,{flex:1,height:42}]}/>
            <TouchableOpacity style={s.inventorySave} onPress={()=>{
              const raw=stockInputs[product.id];
              if(raw===undefined || raw.trim()==="") return;
              const next=Math.max(0,Number(raw));
              const previous=inventory[product.id];
              setInventory(old=>({...old,[product.id]:next}));
              setStockHistory(old=>[{id:Date.now(),name:product.name,from:previous===undefined?"ثبت‌نشده":String(previous),to:String(next),date:new Date().toLocaleString("fa-IR")},...old]);
              setStockInputs(old=>({...old,[product.id]:""}));
            }}><Text style={s.inventorySaveText}>ثبت موجودی</Text></TouchableOpacity>
          </View>
        </View>;
      })}
      {!(products||[]).length && <View style={s.empty}><Text style={s.muted}>فهرست کالاها هنوز بارگذاری نشده است.</Text></View>}
      {!!stockHistory.length && <><Text style={s.section}>سوابق تغییر موجودی</Text>{stockHistory.slice(0,12).map(item=><View key={item.id} style={s.order}><Text style={s.orderId}>{item.name}</Text><Text style={s.muted}>از {item.from} به {item.to}</Text><Text style={s.date}>{item.date}</Text></View>)}</>}
      </>}
      {activeSection==="orders" && <>
      <Text style={s.section}>آخرین اعلان‌ها</Text>
      {notifications.length ? notifications.slice(0,8).map(n=><View key={n.id} style={s.order}><Text style={s.orderId}>{n.title}</Text><Text style={s.muted}>{n.body}</Text><Text style={s.date}>{n.date}</Text></View>) : <View style={s.empty}><Text style={s.muted}>هنوز اعلانی ثبت نشده است.</Text></View>}
      {!!completed.length && <><Text style={s.section}>سایر سفارش‌ها</Text>{completed.map(order=><TouchableOpacity key={order.id} style={s.order} onPress={()=>setSelectedId(order.id)}><Text style={s.orderId}>{order.id}</Text><Text style={s.muted}>{order.status}</Text><Text style={s.open}>مشاهده جزئیات سفارش ←</Text></TouchableOpacity>)}</>}
      </>}
    </>}
  </View>;
}

const s=StyleSheet.create({
 wrap:{paddingBottom:18,direction:"rtl",backgroundColor:"#EAF4FB"},moduleGrid:{flexDirection:"column",gap:spacing.md},moduleCard:{width:"100%",minHeight:88,backgroundColor:"#FFFFFF",borderRadius:18,borderWidth:1,borderColor:"#E2ECF2",padding:14,alignItems:"flex-end",shadowColor:"#15344B",shadowOpacity:0.07,shadowRadius:12,elevation:3},moduleCardOn:{borderColor:ORANGE,backgroundColor:"rgba(226,243,253,0.92)"},moduleSymbol:{fontSize:23,color:ORANGE},moduleTitle:{fontSize:13,color:DARK,fontWeight:"900",textAlign:"right",marginTop:8},moduleDesc:{fontSize:10,color:"#78828B",textAlign:"right",lineHeight:17,marginTop:4},moduleOpen:{fontSize:10,color:ORANGE,fontWeight:"800",marginTop:8},pageHeader:{marginBottom:12},pageTitle:{fontSize:20,color:DARK,fontWeight:"900",textAlign:"right",marginTop:10},moduleCount:{fontSize:10,color:ORANGE,fontWeight:"800",marginTop:7},moduleBack:{alignSelf:"flex-start",paddingVertical:10},moduleBackText:{fontSize:11,color:ORANGE,fontWeight:"800",textAlign:"right"},groupChoices:{flexDirection:"row",flexWrap:"wrap",gap:6,marginTop:6},groupChoice:{paddingHorizontal:10,paddingVertical:8,borderRadius:17,borderWidth:1,borderColor:"rgba(255,255,255,0.95)",backgroundColor:"rgba(255,255,255,0.62)"},groupChoiceOn:{backgroundColor:DARK,borderColor:DARK},groupChoiceText:{fontSize:10,color:"#59636D"},groupChoiceTextOn:{color:"#fff",fontWeight:"800"},top:{flexDirection:"row-reverse",alignItems:"center",justifyContent:"space-between",gap:8,marginBottom:12},kicker:{fontSize:10,color:ORANGE,textAlign:"right",fontWeight:"800"},title:{fontSize:22,color:DARK,fontWeight:"900",textAlign:"right",marginTop:3},
 demo:{backgroundColor:"rgba(226,243,253,0.88)",borderRadius:15,padding:11,marginBottom:14},demoText:{color:"#8B4A1D",fontSize:10,lineHeight:18,textAlign:"right"},
 action:{minHeight:43,backgroundColor:ORANGE,borderRadius:18,alignItems:"center",justifyContent:"center",paddingHorizontal:12,marginTop:8},actionText:{color:"#fff",fontWeight:"800",fontSize:11},secondary:{backgroundColor:"rgba(230,242,250,0.9)"},secondaryText:{color:DARK},disabled:{opacity:.5},
 stats:{flexDirection:"row-reverse",gap:8},stat:{flex:1,backgroundColor:"rgba(255,255,255,0.78)",borderRadius:16,paddingVertical:13,alignItems:"center",borderWidth:1,borderColor:"rgba(255,255,255,0.96)",shadowColor:"#15344B",shadowOpacity:0.06,shadowRadius:10,elevation:2},statNumber:{fontSize:21,color:ORANGE,fontWeight:"900"},statLabel:{fontSize:9,color:"#68717A",marginTop:4},
 section:{fontSize:14,color:DARK,fontWeight:"900",textAlign:"right",marginTop:20,marginBottom:9},order:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:17,borderWidth:1,borderColor:"rgba(255,255,255,0.96)",padding:13,marginBottom:9,shadowColor:"#15344B",shadowOpacity:0.06,shadowRadius:12,elevation:2},orderHead:{flexDirection:"row-reverse",justifyContent:"space-between"},orderId:{fontSize:12,color:DARK,fontWeight:"900"},date:{fontSize:10,color:"#89919A"},status:{fontSize:11,color:ORANGE,fontWeight:"800",textAlign:"right",marginTop:8},muted:{fontSize:10,color:"#78828B",textAlign:"right",marginTop:5,lineHeight:17},open:{fontSize:11,color:ORANGE,fontWeight:"800",textAlign:"right",marginTop:10},
 empty:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:17,padding:18,alignItems:"center"},emptyTitle:{fontSize:13,color:DARK,fontWeight:"800"},
 inventoryFilters:{flexDirection:"row",gap:7,marginTop:10,marginBottom:10,flexWrap:"wrap"},inventoryFilter:{paddingHorizontal:12,paddingVertical:8,borderRadius:18,backgroundColor:"rgba(255,255,255,0.78)",borderWidth:1,borderColor:"rgba(255,255,255,0.96)"},inventoryFilterOn:{backgroundColor:DARK,borderColor:DARK},inventoryFilterText:{fontSize:10,color:"#68717A"},inventoryFilterTextOn:{color:"#fff",fontWeight:"800"},inventoryRow:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:16,borderWidth:1,borderColor:"rgba(255,255,255,0.96)",padding:12,marginTop:8,shadowColor:"#15344B",shadowOpacity:0.05,shadowRadius:10,elevation:2},inventoryHead:{alignItems:"flex-end"},inventoryName:{fontSize:12,color:DARK,fontWeight:"900",textAlign:"right"},inventoryCode:{fontSize:9,color:"#89919A",marginTop:3},inventoryValue:{fontSize:10,color:ORANGE,fontWeight:"800",textAlign:"right",marginTop:8},inventoryEdit:{flexDirection:"row-reverse",alignItems:"center",gap:8,marginTop:8},inventorySave:{minHeight:42,backgroundColor:ORANGE,borderRadius:17,paddingHorizontal:11,alignItems:"center",justifyContent:"center"},inventorySaveText:{color:"#fff",fontSize:10,fontWeight:"800"},
 detail:{backgroundColor:"rgba(255,255,255,0.78)",borderRadius:18,padding:14,borderWidth:1,borderColor:"rgba(255,255,255,0.96)",shadowColor:"#15344B",shadowOpacity:0.07,shadowRadius:14,elevation:3},back:{color:ORANGE,textAlign:"right",fontSize:11,fontWeight:"800"},detailTitle:{fontSize:17,color:DARK,fontWeight:"900",textAlign:"right",marginTop:14},item:{borderTopWidth:1,borderTopColor:"rgba(21,52,75,0.08)",paddingTop:12,marginTop:12},itemName:{fontSize:12,color:DARK,fontWeight:"800",textAlign:"right",marginBottom:8},fieldLabel:{fontSize:10,color:"#59636D",textAlign:"right",marginTop:8,marginBottom:5},input:{height:44,borderWidth:1,borderColor:"rgba(255,255,255,0.96)",borderRadius:17,paddingHorizontal:10,color:DARK,textAlign:"right",writingDirection:"rtl",backgroundColor:"rgba(255,255,255,0.68)"},help:{fontSize:10,color:"#7B858E",textAlign:"right",lineHeight:18,marginTop:9},total:{backgroundColor:"#FFF1E7",borderRadius:18,padding:12,marginTop:12},totalText:{fontSize:13,color:DARK,fontWeight:"900",textAlign:"right"}
});
