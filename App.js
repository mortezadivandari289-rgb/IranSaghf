import React, { useMemo, useState } from "react";
import { I18nManager, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import AuthScreen from "./src/screens/AuthScreen";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const ORANGE="#F07824", DARK="#20252B";
const CATEGORIES=["همه","کناف","تایل سقفی","عایق و متعلقات","ابزار و تجهیزات"];
const PRODUCTS=[
{id:"p1",name:"پنل گچی ساده",category:"کناف",unit:"هر برگ",description:"پنل گچی مناسب اجرای دیوار و سقف کاذب"},
{id:"p2",name:"پنل گچی مقاوم در برابر رطوبت",category:"کناف",unit:"هر برگ",description:"مناسب فضاهای دارای رطوبت"},
{id:"p3",name:"پروفیل سازه F47",category:"کناف",unit:"شاخه",description:"سازه فلزی زیرسازی سقف کاذب"},
{id:"p4",name:"تایل سقفی ۶۰×۶۰",category:"تایل سقفی",unit:"هر عدد",description:"تایل سقفی با ابعاد ۶۰ در ۶۰"},
{id:"p5",name:"تایل PVC",category:"تایل سقفی",unit:"هر عدد",description:"تایل دکوراتیو PVC"},
{id:"p6",name:"عایق پشم سنگ",category:"عایق و متعلقات",unit:"بسته",description:"عایق حرارتی و صوتی"},
{id:"p7",name:"پیچ کناف",category:"عایق و متعلقات",unit:"بسته",description:"پیچ مخصوص نصب پنل گچی"},
{id:"p8",name:"ابزار برش و نصب",category:"ابزار و تجهیزات",unit:"عدد",description:"ابزار موردنیاز اجرای سقف کاذب"}
];
const TABS=[["home","خانه","⌂"],["products","محصولات","▦"],["orders","سفارش‌ها","▤"],["account","حساب من","●"]];
function Button({title,onPress,small=false}){return <TouchableOpacity onPress={onPress} style={[s.button,small&&s.buttonSmall]}><Text style={s.buttonText}>{title}</Text></TouchableOpacity>;}

export default function App(){
const [active,setActive]=useState("home"),[query,setQuery]=useState(""),[category,setCategory]=useState("همه"),[layout,setLayout]=useState("grid"),[cart,setCart]=useState({}),[orders,setOrders]=useState([]),[notice,setNotice]=useState("");
const cartCount=Object.values(cart).reduce((a,b)=>a+b,0);
const filtered=useMemo(()=>PRODUCTS.filter(p=>(category==="همه"||p.category===category)&&(!query.trim()||(p.name+" "+p.description).includes(query.trim()))),[category,query]);
const selected=PRODUCTS.filter(p=>cart[p.id]>0);
function qty(id,delta){setCart(old=>{const n={...old},v=(n[id]||0)+delta;if(v<=0)delete n[id];else n[id]=v;return n;});}
function submit(){if(!cartCount){setNotice("ابتدا کالاهای موردنیاز را انتخاب کنید.");return;}const o={id:"IS-"+String(orders.length+1).padStart(4,"0"),date:new Date().toLocaleDateString("fa-IR"),items:selected.map(p=>({name:p.name,qty:cart[p.id],unit:p.unit})),status:"در انتظار بررسی فروشنده"};setOrders(old=>[o,...old]);setCart({});setNotice("درخواست در نسخه آزمایشی ثبت شد.");setActive("orders");}
return <SafeAreaView style={s.safe}>
<StatusBar barStyle="light-content" backgroundColor={DARK}/>
<View style={s.header}><View style={{alignItems:"flex-end"}}><Text style={s.brand}>ایران سقف</Text><Text style={s.caption}>سامانه سفارش‌گیری و فروش</Text></View><TouchableOpacity style={s.cartTop} onPress={()=>setActive("products")}><Text style={s.cartTopText}>سبد سفارش ({cartCount})</Text></TouchableOpacity></View>
<ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
{active==="home"&&<>
<Text style={s.heading}>به ایران سقف خوش آمدید</Text><Text style={s.sub}>کالاهای موردنیاز پروژه‌تان را انتخاب و درخواست سفارش ثبت کنید.</Text>
<TouchableOpacity style={s.searchBox} onPress={()=>setActive("products")}><Text style={s.searchHint}>⌕  جستجوی کالا و محصولات</Text></TouchableOpacity>
<View style={s.hero}><Text style={s.eyebrow}>ثبت سفارش آسان</Text><Text style={s.heroTitle}>هر آنچه برای سقف کاذب نیاز دارید</Text><Text style={s.heroText}>محصولات را انتخاب کنید؛ فروشگاه پس از بررسی، قیمت و زمان آماده‌سازی را اعلام می‌کند.</Text><Button title="مشاهده محصولات" onPress={()=>setActive("products")}/></View>
<View style={s.section}><Text style={s.sectionTitle}>دسته‌بندی محصولات</Text><TouchableOpacity onPress={()=>setActive("products")}><Text style={s.link}>همه محصولات</Text></TouchableOpacity></View>
<View style={s.categories}>{CATEGORIES.slice(1).map((c,i)=><TouchableOpacity key={c} style={s.categoryCard} onPress={()=>{setCategory(c);setActive("products");}}><Text style={s.categorySymbol}>{["▦","▤","◈","⚒"][i]}</Text><Text style={s.categoryName}>{c}</Text><Text style={s.categoryHint}>مشاهده کالاها ←</Text></TouchableOpacity>)}</View>
<Text style={s.note}>اطلاعات کالاها در این مرحله نمونه‌ای است و هنوز فهرست واقعی فروشگاه وارد نشده است.</Text>
</>}
{active==="products"&&<>
<Text style={s.heading}>محصولات</Text><Text style={s.sub}>کالاهای موردنیاز را به سبد سفارش اضافه کنید.</Text>
<TextInput value={query} onChangeText={setQuery} placeholder="جستجوی نام کالا..." placeholderTextColor="#8A929A" style={s.input} textAlign="right"/>
<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>{CATEGORIES.map(c=><TouchableOpacity key={c} onPress={()=>setCategory(c)} style={[s.chip,category===c&&s.chipOn]}><Text style={[s.chipText,category===c&&s.chipTextOn]}>{c}</Text></TouchableOpacity>)}</ScrollView>
<View style={s.section}><Text style={s.sectionTitle}>{filtered.length} کالا</Text><View style={{flexDirection:"row",gap:12}}><TouchableOpacity onPress={()=>setLayout("grid")}><Text style={[s.layoutText,layout==="grid"&&s.on]}>▦ تصویری</Text></TouchableOpacity><TouchableOpacity onPress={()=>setLayout("list")}><Text style={[s.layoutText,layout==="list"&&s.on]}>☷ فهرستی</Text></TouchableOpacity></View></View>
<View style={layout==="grid"?s.productGrid:s.productList}>{filtered.map(p=><View key={p.id} style={[s.product,layout==="list"&&s.productRow]}><View style={s.visual}><Text style={s.visualIcon}>▧</Text><Text style={s.visualHint}>تصویر نمونه</Text></View><View style={s.productInfo}><Text style={s.productCategory}>{p.category}</Text><Text style={s.productName}>{p.name}</Text><Text style={s.productDesc}>{p.description}</Text><Text style={s.unit}>{p.unit}</Text><View style={s.qtyRow}>{cart[p.id]?<><TouchableOpacity style={s.qtyBtn} onPress={()=>qty(p.id,-1)}><Text style={s.qtyBtnText}>−</Text></TouchableOpacity><Text style={s.qtyValue}>{cart[p.id]}</Text><TouchableOpacity style={s.qtyBtn} onPress={()=>qty(p.id,1)}><Text style={s.qtyBtnText}>+</Text></TouchableOpacity></>:<Button title="افزودن به سفارش" small onPress={()=>qty(p.id,1)}/>}</View></View></View>)}</View>
{!filtered.length&&<Text style={s.empty}>کالایی با این مشخصات پیدا نشد.</Text>}
{cartCount>0&&<View style={s.cartPanel}><Text style={s.sectionTitle}>سبد سفارش ({cartCount})</Text>{selected.map(p=><View key={p.id} style={s.cartLine}><Text style={s.cartName}>{p.name}</Text><Text style={s.cartQty}>{cart[p.id]} {p.unit}</Text></View>)}<Button title="ثبت درخواست سفارش" onPress={submit}/><Text style={s.note}>قیمت نمایش داده نمی‌شود؛ فروشنده پس از بررسی اعلام می‌کند.</Text></View>}
</>}
{active==="orders"&&<><Text style={s.heading}>سفارش‌های من</Text><Text style={s.sub}>وضعیت درخواست‌ها را از این قسمت پیگیری کنید.</Text>{orders.length?orders.map(o=><View key={o.id} style={s.order}><View style={s.section}><Text style={s.orderId}>{o.id}</Text><Text style={s.orderDate}>{o.date}</Text></View><Text style={s.orderStatus}>{o.status}</Text>{o.items.map((it,i)=><Text key={i} style={s.orderItem}>{it.name} — {it.qty} {it.unit}</Text>)}</View>):<View style={s.emptyCard}><Text style={s.emptyTitle}>هنوز سفارشی ثبت نکرده‌اید</Text><Text style={s.productDesc}>بعد از انتخاب کالاها، درخواست شما اینجا نمایش داده می‌شود.</Text><Button title="انتخاب محصولات" onPress={()=>setActive("products")}/></View>}</>}
{active==="account"&&<><Text style={s.heading}>حساب کاربری</Text><Text style={s.sub}>ورود یا ثبت‌نام مشتریان ایران سقف</Text><AuthScreen/></>}
{!!notice&&<TouchableOpacity onPress={()=>setNotice("")} style={s.notice}><Text style={s.noticeText}>{notice}  ×</Text></TouchableOpacity>}
</ScrollView>
<View style={s.nav}>{TABS.map(([key,label,icon])=><TouchableOpacity key={key} style={s.tab} onPress={()=>{setActive(key);setNotice("");}}><Text style={[s.tabIcon,active===key&&s.on]}>{icon}</Text><Text style={[s.tabLabel,active===key&&s.on]}>{label}</Text></TouchableOpacity>)}</View>
</SafeAreaView>;
}

const s=StyleSheet.create({
safe:{flex:1,backgroundColor:"#F4F5F6"},header:{backgroundColor:DARK,paddingHorizontal:18,paddingVertical:14,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},brand:{color:"#fff",fontSize:22,fontWeight:"900",textAlign:"right"},caption:{color:"#C2C7CC",fontSize:11,marginTop:3,textAlign:"right"},cartTop:{backgroundColor:"#343B43",borderRadius:12,paddingHorizontal:13,paddingVertical:10},cartTopText:{color:"#fff",fontSize:11,fontWeight:"700"},
content:{padding:16,paddingBottom:28},heading:{color:DARK,fontSize:24,fontWeight:"900",textAlign:"right"},sub:{color:"#737C85",fontSize:12,marginTop:6,marginBottom:17,textAlign:"right",lineHeight:20},searchBox:{backgroundColor:"#fff",borderRadius:13,borderWidth:1,borderColor:"#E5E8EA",padding:15},searchHint:{color:"#8A929A",textAlign:"right",fontSize:13},
hero:{backgroundColor:DARK,borderRadius:18,padding:19,marginTop:16},eyebrow:{color:ORANGE,textAlign:"right",fontWeight:"800",fontSize:12},heroTitle:{color:"#fff",fontSize:20,fontWeight:"900",textAlign:"right",marginTop:8},heroText:{color:"#D2D6DA",fontSize:12,lineHeight:22,textAlign:"right",marginTop:8},
button:{backgroundColor:ORANGE,minHeight:44,borderRadius:11,alignItems:"center",justifyContent:"center",paddingHorizontal:14,marginTop:13},buttonSmall:{minHeight:36,marginTop:0,paddingHorizontal:11},buttonText:{color:"#fff",fontWeight:"800",fontSize:12},
section:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:22,marginBottom:12},sectionTitle:{color:DARK,fontSize:15,fontWeight:"900"},link:{color:ORANGE,fontSize:12,fontWeight:"800"},
categories:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},categoryCard:{width:"48.5%",backgroundColor:"#fff",borderWidth:1,borderColor:"#E7E9EB",borderRadius:15,padding:13,marginBottom:10,alignItems:"flex-end"},categorySymbol:{color:ORANGE,fontSize:25},categoryName:{color:DARK,fontSize:13,fontWeight:"800",marginTop:8,textAlign:"right"},categoryHint:{color:"#8A929A",fontSize:10,marginTop:6},note:{color:"#89919A",fontSize:10,lineHeight:18,textAlign:"right",marginTop:12},
input:{backgroundColor:"#fff",borderWidth:1,borderColor:"#E2E5E8",borderRadius:12,minHeight:48,paddingHorizontal:13,color:DARK},chips:{gap:8,paddingVertical:14},chip:{borderWidth:1,borderColor:"#E0E3E5",borderRadius:20,paddingHorizontal:13,paddingVertical:8,backgroundColor:"#fff"},chipOn:{backgroundColor:DARK,borderColor:DARK},chipText:{fontSize:11,color:"#68717A"},chipTextOn:{color:"#fff",fontWeight:"800"},layoutText:{fontSize:10,color:"#9299A1"},on:{color:ORANGE,fontWeight:"900"},
productGrid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},productList:{gap:10},product:{width:"48.5%",backgroundColor:"#fff",borderRadius:14,borderWidth:1,borderColor:"#E6E8EA",overflow:"hidden",marginBottom:10},productRow:{width:"100%",flexDirection:"row",marginBottom:0},visual:{height:88,backgroundColor:"#E9ECEF",alignItems:"center",justifyContent:"center"},visualIcon:{fontSize:30,color:"#9BA3AA"},visualHint:{fontSize:9,color:"#7B858E",marginTop:3},productInfo:{padding:10,alignItems:"flex-end"},productCategory:{color:ORANGE,fontSize:9,fontWeight:"800"},productName:{color:DARK,fontSize:12,fontWeight:"900",textAlign:"right",marginTop:4},productDesc:{color:"#7B858E",fontSize:10,lineHeight:17,textAlign:"right",marginTop:4},unit:{color:"#68717A",fontSize:10,marginTop:5},qtyRow:{flexDirection:"row",alignItems:"center",gap:10,marginTop:9},qtyBtn:{width:30,height:30,borderRadius:9,backgroundColor:"#FFF0E5",alignItems:"center",justifyContent:"center"},qtyBtnText:{color:ORANGE,fontSize:19,fontWeight:"900"},qtyValue:{color:DARK,fontSize:13,fontWeight:"900"},empty:{textAlign:"center",color:"#7B858E",padding:24},
cartPanel:{backgroundColor:"#fff",borderRadius:15,padding:14,marginTop:14,borderWidth:1,borderColor:"#E6E8EA"},cartLine:{flexDirection:"row",justifyContent:"space-between",paddingVertical:8,borderBottomWidth:1,borderBottomColor:"#F0F1F2"},cartName:{color:DARK,fontSize:11,flex:1,textAlign:"right"},cartQty:{color:"#68717A",fontSize:10,marginLeft:8},
emptyCard:{backgroundColor:"#fff",borderRadius:16,padding:20,alignItems:"center",marginTop:18},emptyTitle:{color:DARK,fontSize:15,fontWeight:"900",marginBottom:8},order:{backgroundColor:"#fff",borderRadius:15,padding:14,marginBottom:10,borderWidth:1,borderColor:"#E6E8EA"},orderId:{color:DARK,fontWeight:"900",fontSize:12},orderDate:{color:"#89919A",fontSize:10},orderStatus:{color:ORANGE,fontSize:11,fontWeight:"800",textAlign:"right",marginBottom:8},orderItem:{color:"#59636D",fontSize:11,textAlign:"right",lineHeight:21},notice:{backgroundColor:"#FFF1E7",borderRadius:10,padding:12,marginTop:14},noticeText:{color:"#8B4A1D",fontSize:11,textAlign:"right"},
nav:{flexDirection:"row",backgroundColor:"#fff",borderTopWidth:1,borderTopColor:"#E8EAEC",paddingVertical:7},tab:{flex:1,minHeight:48,alignItems:"center",justifyContent:"center"},tabIcon:{color:"#9299A1",fontSize:20,marginBottom:2},tabLabel:{color:"#9299A1",fontSize:10,fontWeight:"600"}
});
