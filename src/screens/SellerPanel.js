import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BackendSettings from "./BackendSettings";
import { createAdminAccount, transferAdminOwnership } from "../services/auth";
import { I18nManager, ScrollView, StyleSheet, Text as NativeText, TextInput as NativeTextInput, TouchableOpacity, View } from "react-native";

const IS_RTL = I18nManager.isRTL;
const ROW = IS_RTL ? "row" : "row-reverse";
const ALIGN_END = IS_RTL ? "flex-start" : "flex-end";
const ALIGN_START = IS_RTL ? "flex-end" : "flex-start";

function Text({ style, ...props }) {
  return <NativeText {...props} style={[{ textAlign: "right", writingDirection: "rtl" }, style]} />;
}
function TextInput({ style, ...props }) {
  return <NativeTextInput {...props} style={[{ textAlign: "right", writingDirection: "rtl" }, style]} />;
}

const ORANGE = "#F07824";
const DARK = "#20252B";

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
        if (savedInventory) setInventory(JSON.parse(savedInventory));
        if (savedHistory) setStockHistory(JSON.parse(savedHistory));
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
  useEffect(() => { setPrices({}); setDays({}); }, [selectedId]);
  const pending = orders.filter(order => order.status === "در انتظار بررسی فروشنده" || order.status === "نیازمند بررسی مجدد فروشنده");
  const quoted = orders.filter(order => order.status === "پیشنهاد قیمت و زمان ارسال شد");
  const completed = orders.filter(order => order.status !== "در انتظار بررسی فروشنده" && order.status !== "نیازمند بررسی مجدد فروشنده" && order.status !== "پیشنهاد قیمت و زمان ارسال شد");
  const approved = orders.filter(order=>order.status==="تأیید نهایی مشتری");

  function sendQuote() {
    if (!selectedOrder || (selectedOrder.status !== "در انتظار بررسی فروشنده" && selectedOrder.status !== "نیازمند بررسی مجدد فروشنده")) return;
    const items = selectedOrder.items.map((item, index) => ({
      ...item,
      unitPrice: Number(prices[index] || 0),
      prepDays: Number(days[index] || 0),
    }));
    if (items.some(item => !Number.isFinite(item.unitPrice) || item.unitPrice <= 0 || !Number.isInteger(item.prepDays) || item.prepDays < 0)) return;
    onUpdateOrder(selectedOrder.id, { items, status: "پیشنهاد قیمت و زمان ارسال شد" });
    setSelectedId(null);
  }

  return <View style={s.wrap}>
    <View style={s.top}>
      <View style={{flex:1,alignItems:ALIGN_END}}>
        <Text style={s.kicker}>فضای مدیریت فروشگاه</Text>
        <Text style={s.title}>پنل فروشنده</Text>
      </View>
      <Action title="خروج از پنل فروشنده" secondary onPress={onBack}/>
    </View>
    <View style={s.demo}><Text style={s.demoText}>ورود مدیر از طریق Cloudflare احراز هویت می‌شود؛ سفارش‌ها و موجودی هنوز محلی هستند و همگام‌سازی ابری در مرحله بعد انجام می‌شود.</Text></View>
    {selectedOrder ? <View style={s.detail}>
      <TouchableOpacity onPress={()=>setSelectedId(null)}><Text style={s.back}>← بازگشت به فهرست سفارش‌ها</Text></TouchableOpacity>
      <Text style={s.detailTitle}>سفارش {selectedOrder.id}</Text>
      <Text style={s.muted}>ثبت‌شده در {selectedOrder.date}</Text>
      {selectedOrder.items.map((item,index)=><View key={index} style={s.item}>
        <Text style={s.itemName}>{item.name} · {item.qty} {item.unit}</Text>
        {(selectedOrder.status==="تأیید نهایی مشتری" || selectedOrder.status==="پیشنهاد قیمت و زمان ارسال شد") ? <>
          <Text style={s.muted}>قیمت واحد: {Number(item.unitPrice||0).toLocaleString("fa-IR")} تومان</Text>
          <Text style={s.muted}>زمان آماده‌سازی: {item.prepDays} روز</Text>
          <Text style={s.muted}>جمع قلم: {Number((item.unitPrice||0)*item.qty).toLocaleString("fa-IR")} تومان</Text>
        </> : <>
          <Text style={s.fieldLabel}>قیمت هر واحد (تومان)</Text>
          <TextInput value={prices[index] ?? (item.unitPrice ? String(item.unitPrice) : "")} onChangeText={value=>setPrices(old=>({...old,[index]:value.replace(/[^0-9]/g,"")}))} onFocus={onInputFocus} keyboardType="number-pad" placeholder="مثلاً ۲۵۰۰۰۰" placeholderTextColor="#8A929A" style={s.input}/>
          <Text style={s.fieldLabel}>زمان آماده‌سازی (روز)</Text>
          <TextInput value={days[index] ?? (item.prepDays !== null && item.prepDays !== undefined ? String(item.prepDays) : "")} onChangeText={value=>setDays(old=>({...old,[index]:value.replace(/[^0-9]/g,"")}))} onFocus={onInputFocus} keyboardType="number-pad" placeholder="مثلاً ۳" placeholderTextColor="#8A929A" style={s.input}/>
        </>}
      </View>)}
      {selectedOrder.status==="تأیید نهایی مشتری" ? <View style={s.total}><Text style={s.totalText}>مبلغ نهایی فاکتور: {selectedOrder.items.reduce((sum,item)=>sum+(item.unitPrice||0)*item.qty,0).toLocaleString("fa-IR")} تومان</Text><Text style={s.help}>مشتری فاکتور را تأیید کرده است. جزئیات این سفارش در این بخش فقط قابل مشاهده است.</Text></View> : selectedOrder.status==="پیشنهاد قیمت و زمان ارسال شد" ? <View style={s.total}><Text style={s.totalText}>مبلغ پیشنهادی: {selectedOrder.items.reduce((sum,item)=>sum+(item.unitPrice||0)*item.qty,0).toLocaleString("fa-IR")} تومان</Text><Text style={s.help}>پیشنهاد برای مشتری ارسال شده و منتظر پاسخ اوست. تا پاسخ مشتری امکان تغییر پیشنهاد وجود ندارد.</Text></View> : <>
        <Action title="ثبت و ارسال پیشنهاد به مشتری" onPress={sendQuote}/>
        <Text style={s.help}>برای هر قلم، قیمت واحد و تعداد روز آماده‌سازی را وارد کنید. همه فیلدها باید تکمیل شوند.</Text>
      </>}
    </View> : <>
      <View style={s.stats}>
        <View style={s.stat}><Text style={s.statNumber}>{pending.length}</Text><Text style={s.statLabel}>در انتظار بررسی</Text></View>
        <View style={s.stat}><Text style={s.statNumber}>{quoted.length}</Text><Text style={s.statLabel}>پیشنهاد ارسال‌شده</Text></View>
        <View style={s.stat}><Text style={s.statNumber}>{orders.length}</Text><Text style={s.statLabel}>کل سفارش‌ها</Text></View>
      </View>
      <Text style={s.section}>بخش‌های مدیریت فروشگاه</Text>
      <View style={s.moduleGrid}>
        {[["products","مدیریت کالاها","ویرایش، گروه‌بندی و افزودن کالا","▦",products.length],["inventory","انبارداری","ثبت موجودی و سوابق","▤",Object.keys(inventory).length],["orders","سفارشات مشتریان","بررسی درخواست‌ها و ارسال پیش‌فاکتور","☷",pending.length],...(adminAuthenticated ? [["backend","تنظیمات اتصال سرور","تغییر سرویس و آزمایش اتصال","⇄",""]]:[]),...(adminSession?.user?.isOwner ? [["admins","مدیریت مدیران","افزودن مدیر و انتقال مالکیت","♙",""]]:[])].map(([key,title,desc,symbol,count])=><TouchableOpacity key={key} style={[s.moduleCard,activeSection===key&&s.moduleCardOn]} onPress={()=>setActiveSection(key)}><Text style={s.moduleSymbol}>{symbol}</Text><Text style={s.moduleTitle}>{title}</Text><Text style={s.moduleDesc}>{desc}</Text>{count!=="" && <Text style={s.moduleCount}>{count} مورد</Text>}</TouchableOpacity>)}
      </View>
      {activeSection && <TouchableOpacity style={s.moduleBack} onPress={()=>{setActiveSection(null);setSelectedId(null);setEditingProduct(null);}}><Text style={s.moduleBackText}>← بازگشت به بخش‌های مدیریت</Text></TouchableOpacity>}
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
        {[[ "name","نام کالا" ],[ "code","کد کالا" ],[ "subCategory","گروه فرعی" ],[ "unit","واحد فروش" ],[ "description","مشخصات و توضیحات" ]].map(([key,label])=><View key={key}><Text style={s.fieldLabel}>{label}</Text>{key==="subCategory" ? <View style={s.groupChoices}>{Array.from(new Set(products.filter(p=>(p.mainCategory||p.category)===(editingProduct.mainCategory||editingProduct.category)).map(p=>p.subCategory).filter(Boolean))).map(group=><TouchableOpacity key={group} style={[s.groupChoice,editingProduct.subCategory===group&&s.groupChoiceOn]} onPress={()=>setEditingProduct(old=>({...old,subCategory:group}))}><Text style={[s.groupChoiceText,editingProduct.subCategory===group&&s.groupChoiceTextOn]}>{group}</Text></TouchableOpacity>)}</View> : <TextInput value={editingProduct[key]||""} onChangeText={v=>setEditingProduct(old=>({...old,[key]:v}))} placeholder={label} placeholderTextColor="#8A929A" style={s.input}/>}</View>)}
        <Action title="ذخیره تغییرات کالا" onPress={()=>{
          if(!editingProduct.name?.trim()) return;
          if(editingProduct.id) onUpdateProducts(old=>old.map(p=>p.id===editingProduct.id?{...editingProduct,name:editingProduct.name.trim(),category:editingProduct.mainCategory||editingProduct.category||""}:p));
          else onUpdateProducts(old=>[{id:"p"+Date.now(),name:editingProduct.name.trim(),code:editingProduct.code||"",category:editingProduct.mainCategory||editingProduct.category||"",mainCategory:editingProduct.mainCategory||editingProduct.category||"",subCategory:editingProduct.subCategory||"",unit:editingProduct.unit||"",description:editingProduct.description||""},...old]);
          setEditingProduct(null);
        }}/>
        <Action title="انصراف" secondary onPress={()=>setEditingProduct(null)}/>
      </View> : <>
        <TextInput value={productSearch} onChangeText={setProductSearch} placeholder="جستجوی کالا..." placeholderTextColor="#8A929A" style={s.input}/>
        <Action title="افزودن کالای جدید" onPress={()=>setEditingProduct({name:"",code:"",mainCategory:"",category:"",subCategory:"",unit:"",description:""})}/>
        {products.filter(p=>!productSearch.trim()||[p.name,p.code,p.mainCategory,p.subCategory].filter(Boolean).join(" ").includes(productSearch.trim())).slice(0,40).map(p=><TouchableOpacity key={p.id} style={s.order} onPress={()=>setEditingProduct({...p})}><Text style={s.orderId}>{p.name}</Text><Text style={s.muted}>{p.mainCategory||p.category}{p.subCategory?" · "+p.subCategory:""}</Text></TouchableOpacity>)}
      </>}
      </>}
      {activeSection==="inventory" && <>
      <Text style={s.section}>انبارداری</Text>
      <TextInput value={inventoryQuery} onChangeText={setInventoryQuery} placeholder="جستجوی کالا در انبار..." placeholderTextColor="#8A929A" style={s.input}/>
      <View style={s.inventoryFilters}>
        {[["all","همه"],["low","کم‌موجود"],["zero","صفر"]].map(([k,l])=><TouchableOpacity key={k} style={[s.inventoryFilter,inventoryMode===k&&s.inventoryFilterOn]} onPress={()=>setInventoryMode(k)}><Text style={[s.inventoryFilterText,inventoryMode===k&&s.inventoryFilterTextOn]}>{l}</Text></TouchableOpacity>)}
      </View>
      {products.filter(p=>{
        const q=inventoryQuery.trim();
        if(q && ![p.name,p.code].filter(Boolean).join(" ").includes(q)) return false;
        const stock=Number(inventory[p.id]||0);
        if(inventoryMode==="low") return stock>0 && stock<10;
        if(inventoryMode==="zero") return stock<=0;
        return true;
      }).slice(0,50).map(p=><View key={p.id} style={s.inventoryRow}>
        <View style={s.inventoryHead}><Text style={s.inventoryName}>{p.name}</Text><Text style={s.inventoryCode}>{p.code}</Text></View>
        <Text style={s.inventoryValue}>موجودی: {Number(inventory[p.id]||0).toLocaleString("fa-IR")}</Text>
        <View style={s.inventoryEdit}>
          <TextInput value={stockInputs[p.id]??""} onChangeText={v=>setStockInputs(old=>({...old,[p.id]:v.replace(/[^0-9]/g,"")}))} keyboardType="number-pad" placeholder="مقدار" placeholderTextColor="#8A929A" style={[s.input,{flex:1,marginBottom:0}]}/>
          <TouchableOpacity style={s.inventorySave} onPress={()=>{
            const next=Number(stockInputs[p.id]||0);
            setInventory(old=>({...old,[p.id]:next}));
            setStockHistory(old=>[{id:Date.now(),productId:p.id,name:p.name,qty:next,date:new Date().toLocaleString("fa-IR")},...old].slice(0,100));
            setStockInputs(old=>{const n={...old};delete n[p.id];return n;});
          }}><Text style={s.inventorySaveText}>ثبت</Text></TouchableOpacity>
        </View>
      </View>)}
      </>}
      {!activeSection && <Text style={s.help}>یک بخش را از کارت‌های بالا انتخاب کنید.</Text>}
    </>}
  </View>;
}

const s=StyleSheet.create({
 wrap:{paddingBottom:18},
 moduleGrid:{flexDirection:ROW,flexWrap:"wrap",gap:9},
 moduleCard:{width:"48%",minHeight:142,backgroundColor:"#fff",borderRadius:13,borderWidth:1,borderColor:"#E7E9EB",padding:12,alignItems:ALIGN_END},
 moduleCardOn:{borderColor:ORANGE,backgroundColor:"#FFF8F3"},
 moduleSymbol:{fontSize:23,color:ORANGE},
 moduleTitle:{fontSize:13,color:DARK,fontWeight:"900",textAlign:"right",marginTop:8,width:"100%"},
 moduleDesc:{fontSize:9,color:"#78828B",textAlign:"right",lineHeight:16,marginTop:4,width:"100%"},
 moduleCount:{fontSize:10,color:ORANGE,fontWeight:"800",marginTop:7,textAlign:"right",width:"100%"},
 moduleBack:{alignSelf:ALIGN_END,paddingVertical:10},
 moduleBackText:{fontSize:11,color:ORANGE,fontWeight:"800",textAlign:"right"},
 groupChoices:{flexDirection:ROW,flexWrap:"wrap",gap:6,marginTop:6},
 groupChoice:{paddingHorizontal:10,paddingVertical:8,borderRadius:9,borderWidth:1,borderColor:"#E0E4E7",backgroundColor:"#FAFBFC"},
 groupChoiceOn:{backgroundColor:DARK,borderColor:DARK},
 groupChoiceText:{fontSize:10,color:"#59636D"},
 groupChoiceTextOn:{color:"#fff",fontWeight:"800"},
 top:{flexDirection:ROW,alignItems:"center",justifyContent:"space-between",gap:8,marginBottom:12},
 kicker:{fontSize:10,color:ORANGE,textAlign:"right",fontWeight:"800",width:"100%"},
 title:{fontSize:22,color:DARK,fontWeight:"900",textAlign:"right",marginTop:3,width:"100%"},
 demo:{backgroundColor:"#FFF1E7",borderRadius:11,padding:11,marginBottom:14},
 demoText:{color:"#8B4A1D",fontSize:10,lineHeight:18,textAlign:"right",width:"100%"},
 action:{minHeight:43,backgroundColor:ORANGE,borderRadius:10,alignItems:"center",justifyContent:"center",paddingHorizontal:12,marginTop:8},
 actionText:{color:"#fff",fontWeight:"800",fontSize:11},
 secondary:{backgroundColor:"#EEF0F2"},
 secondaryText:{color:DARK},
 disabled:{opacity:.5},
 stats:{flexDirection:ROW,gap:8},
 stat:{flex:1,backgroundColor:"#fff",borderRadius:12,paddingVertical:13,alignItems:"center",borderWidth:1,borderColor:"#E7E9EB"},
 statNumber:{fontSize:21,color:ORANGE,fontWeight:"900"},
 statLabel:{fontSize:9,color:"#68717A",marginTop:4},
 section:{fontSize:14,color:DARK,fontWeight:"900",textAlign:"right",marginTop:20,marginBottom:9,width:"100%"},
 order:{backgroundColor:"#fff",borderRadius:13,borderWidth:1,borderColor:"#E7E9EB",padding:13,marginBottom:9},
 orderHead:{flexDirection:ROW,justifyContent:"space-between"},
 orderId:{fontSize:12,color:DARK,fontWeight:"900",textAlign:"right"},
 date:{fontSize:10,color:"#89919A"},
 status:{fontSize:11,color:ORANGE,fontWeight:"800",textAlign:"right",marginTop:8,width:"100%"},
 muted:{fontSize:10,color:"#78828B",textAlign:"right",marginTop:5,lineHeight:17,width:"100%"},
 open:{fontSize:11,color:ORANGE,fontWeight:"800",textAlign:"right",marginTop:10,width:"100%"},
 empty:{backgroundColor:"#fff",borderRadius:13,padding:18,alignItems:"center"},
 emptyTitle:{fontSize:13,color:DARK,fontWeight:"800"},
 inventoryFilters:{flexDirection:ROW,gap:7,marginTop:10,marginBottom:10,flexWrap:"wrap"},
 inventoryFilter:{paddingHorizontal:12,paddingVertical:8,borderRadius:18,backgroundColor:"#fff",borderWidth:1,borderColor:"#E2E5E8"},
 inventoryFilterOn:{backgroundColor:DARK,borderColor:DARK},
 inventoryFilterText:{fontSize:10,color:"#68717A"},
 inventoryFilterTextOn:{color:"#fff",fontWeight:"800"},
 inventoryRow:{backgroundColor:"#fff",borderRadius:12,borderWidth:1,borderColor:"#E7E9EB",padding:12,marginTop:8},
 inventoryHead:{alignItems:ALIGN_END},
 inventoryName:{fontSize:12,color:DARK,fontWeight:"900",textAlign:"right",width:"100%"},
 inventoryCode:{fontSize:9,color:"#89919A",marginTop:3,textAlign:"right",width:"100%"},
 inventoryValue:{fontSize:10,color:ORANGE,fontWeight:"800",textAlign:"right",marginTop:8,width:"100%"},
 inventoryEdit:{flexDirection:ROW,alignItems:"center",gap:8,marginTop:8},
 inventorySave:{minHeight:42,backgroundColor:ORANGE,borderRadius:9,paddingHorizontal:11,alignItems:"center",justifyContent:"center"},
 inventorySaveText:{color:"#fff",fontSize:10,fontWeight:"800"},
 detail:{backgroundColor:"#fff",borderRadius:14,padding:14,borderWidth:1,borderColor:"#E7E9EB"},
 back:{color:ORANGE,textAlign:"right",fontSize:11,fontWeight:"800",width:"100%"},
 detailTitle:{fontSize:17,color:DARK,fontWeight:"900",textAlign:"right",marginTop:14,width:"100%"},
 item:{borderTopWidth:1,borderTopColor:"#F0F1F2",paddingTop:12,marginTop:12},
 itemName:{fontSize:12,color:DARK,fontWeight:"800",textAlign:"right",marginBottom:8,width:"100%"},
 fieldLabel:{fontSize:10,color:"#59636D",textAlign:"right",marginTop:8,marginBottom:5,width:"100%"},
 input:{height:44,borderWidth:1,borderColor:"#E2E5E8",borderRadius:10,paddingHorizontal:10,color:DARK,textAlign:"right",writingDirection:"rtl",backgroundColor:"#FAFAFA"},
 help:{fontSize:10,color:"#7B858E",textAlign:"right",lineHeight:18,marginTop:9,width:"100%"},
 total:{backgroundColor:"#FFF1E7",borderRadius:12,padding:12,marginTop:12},
 totalText:{fontSize:13,color:DARK,fontWeight:"900",textAlign:"right",width:"100%"}
});
