import React, { useState } from "react";
import { Image, I18nManager, Platform, Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { RTLText as Text } from "../components/RTL";

const ceilingRenderDataUri = "data:image/jpeg;base64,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";

const BLUE = "#0867CF";
const NAVY = "#102F68";

function PersianText({ children, style, ...props }) {
  return <Text {...props} style={[{fontFamily:"Vazirmatn_700Bold", textAlign:"right", writingDirection:"rtl"}, style]}>{children}</Text>;
}

function RoofLogo() {
  return (
    <View style={styles.logoWrap}>
      <View style={styles.roof}>
        <View style={styles.roofLeft}/>
        <View style={styles.roofRight}/>
        <View style={styles.roofShadow}/>
      </View>
      <View style={styles.windows}><View/><View/><View/><View/></View>
      <PersianText style={styles.brand}>ایران سقف</PersianText>
      <PersianText style={styles.tagline}>تخصصی‌ترین مرجع کناف و سقف کاذب</PersianText>
    </View>
  );
}

function Skyline() {
  const buildings = [28,44,35,62,47,78,53,38,70,48,88,57,40,67,50,76,43,59];
  return <View style={styles.skyline} pointerEvents="none">
    {buildings.map((height,index)=><View key={index} style={[styles.building,{height,width:index%4===0?17:13}]}>
      <View style={styles.buildingWindows}><View/><View/><View/><View/></View>
    </View>)}
  </View>;
}

function RoleButton({seller=false,onPress}) {
  return (
    <TouchableOpacity accessibilityRole="button" activeOpacity={0.88} onPress={onPress} style={[styles.roleButton,seller&&styles.sellerButton]}>
      <View style={[styles.roleIcon,seller&&styles.sellerIcon]}>
        {seller ? <View style={styles.storeIcon}><View style={styles.storeRoof}/><View style={styles.storeBody}><View style={styles.storeDoor}/></View></View> : <View style={styles.userIcon}><View style={styles.userHead}/><View style={styles.userBody}/></View>}
      </View>
      <PersianText style={[styles.roleLabel,seller&&styles.sellerLabel]}>{seller?"ورود فروشنده":"ورود مشتری"}</PersianText>
      <View style={[styles.arrowCircle,seller&&styles.sellerArrowCircle]}><PersianText style={[styles.arrow,seller&&styles.sellerArrow]}>‹</PersianText></View>
    </TouchableOpacity>
  );
}


export default function WelcomeScreen({onCustomerPress,onSellerPress}) {
  const [showRTLDiagnostics, setShowRTLDiagnostics] = useState(false);
  const windowWidth = Dimensions.get("window").width;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <PersianText style={styles.rtlFixBanner}>RTL-FIX-3 | isRTL: {String(I18nManager.isRTL)}</PersianText>
      <View style={styles.topGlow}/>
      <RoofLogo/>
      <View style={styles.hero}>
        <Image source={{uri: ceilingRenderDataUri}} style={styles.heroImage} resizeMode="cover" accessibilityLabel="رندر سه‌بعدی سقف کناف چندلایه با نور مخفی"/>
      </View>
      <View style={styles.welcomeCopy}>
        <PersianText style={styles.welcomeTitle}>به ایران سقف خوش آمدید</PersianText>
        <PersianText style={styles.welcomeSubtitle}>لطفاً نقش خود را انتخاب کنید</PersianText>
      </View>
      <View style={styles.buttons}>
        <RoleButton onPress={onCustomerPress}/>
        <RoleButton seller onPress={onSellerPress}/>
      </View>
      <View style={styles.footer}>
        <View style={styles.footerTextWrap}>
          <PersianText style={styles.footerText}>کیفیت، زیبایی، ماندگاری</PersianText>
          <View style={styles.footerLine}/>
        </View>
        <Skyline/>
      </View>
      <View style={styles.diagnosticWrap}>
        <TouchableOpacity accessibilityRole="button" onPress={() => setShowRTLDiagnostics(value => !value)} style={styles.diagnosticButton}>
          <PersianText style={styles.diagnosticButtonText}>بررسی وضعیت راست‌چین</PersianText>
        </TouchableOpacity>
        {showRTLDiagnostics ? <View style={styles.diagnosticPanel}>
          <PersianText style={styles.diagnosticTitle}>RTL-FIX-3 | گزارش وضعیت گوشی</PersianText>
          <PersianText style={styles.diagnosticLine}>وضعیت RTL سیستم: {String(I18nManager.isRTL)}</PersianText>
          <PersianText style={styles.diagnosticLine}>پلتفرم: {Platform.OS}</PersianText>
          <PersianText style={styles.diagnosticLine}>عرض صفحه: {Math.round(windowWidth)} پیکسل</PersianText>
          <PersianText style={styles.diagnosticLine}>جهت متن نمونه: راست‌چین (RTL)</PersianText>
          <View style={styles.diagnosticSample}><PersianText style={styles.diagnosticSampleText}>این متن آزمایشی باید از سمت راست شروع شود.</PersianText></View>
          <PersianText style={styles.diagnosticHint}>از این صفحه عکس بگیر و بفرست. مقدار RTL سیستم به‌تنهایی چیدمان همهٔ کادرها را ثابت نمی‌کند؛ کادر نمونه هم برای مقایسه است.</PersianText>
        </View> : null}
      </View>
      <View style={styles.bottomWave}/>
    </ScrollView>
  );
}

const styles=StyleSheet.create({
  screen:{flex:1,backgroundColor:"#F5F9FF",direction:"rtl"},
  rtlFixBanner:{alignSelf:"stretch",marginTop:4,marginBottom:8,paddingVertical:7,textAlign:"center",color:"#C62828",fontSize:13,fontWeight:"900",backgroundColor:"#FFF1F0",borderRadius:8},
  content:{minHeight:"100%",width:"100%",paddingHorizontal:22,paddingTop:18,paddingBottom:16,alignItems:"stretch",overflow:"hidden",direction:"rtl"},
  topGlow:{position:"absolute",top:-110,start:-80,width:290,height:290,borderRadius:150,backgroundColor:"#E1F0FF"},
  logoWrap:{alignItems:"center",paddingTop:8,paddingBottom:18},
  roof:{width:118,height:57,position:"relative",alignItems:"center",justifyContent:"center"},
  roofLeft:{position:"absolute",top:15,left:8,width:62,height:18,backgroundColor:BLUE,transform:[{rotate:"-29deg"}],borderRadius:3},
  roofRight:{position:"absolute",top:15,right:8,width:62,height:18,backgroundColor:BLUE,transform:[{rotate:"29deg"}],borderRadius:3},
  roofShadow:{position:"absolute",top:34,width:80,height:5,backgroundColor:"#8D9AA8",borderRadius:4},
  windows:{width:26,height:24,flexDirection:"row",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:-9},
  brand:{fontSize:34,color:NAVY,marginTop:5},
  tagline:{fontSize:13,color:"#233D68",marginTop:3},
  hero:{height:260,borderRadius:28,overflow:"hidden",borderWidth:1,borderColor:"#DCEBFA",backgroundColor:"#E8F4FF",elevation:3,shadowColor:"#2C5D91",shadowOpacity:0.13,shadowRadius:13,shadowOffset:{width:0,height:5}},
  heroImage:{width:"100%",height:"100%"},
  welcomeCopy:{width:"100%",alignItems:"stretch",paddingTop:22,paddingBottom:17,direction:"rtl"},
  welcomeTitle:{width:"100%",fontSize:24,color:NAVY,textAlign:"right",writingDirection:"rtl",alignSelf:"stretch"},
  welcomeSubtitle:{width:"100%",fontSize:16,color:"#233D68",marginTop:6,textAlign:"right",writingDirection:"rtl",alignSelf:"stretch"},
  buttons:{gap:14},
  roleButton:{minHeight:78,borderRadius:28,backgroundColor:BLUE,flexDirection:"row",direction:"rtl",alignItems:"center",paddingHorizontal:14,borderWidth:1,borderColor:"#2585EA",shadowColor:BLUE,shadowOpacity:0.22,shadowRadius:10,shadowOffset:{width:0,height:4},elevation:4},
  sellerButton:{backgroundColor:"#FFFFFF",borderWidth:2,borderColor:"#9CCBFA",shadowOpacity:0.07},
  roleIcon:{width:54,height:54,borderRadius:27,backgroundColor:"rgba(255,255,255,0.16)",alignItems:"center",justifyContent:"center"},
  sellerIcon:{backgroundColor:"#E7F2FF"},
  roleLabel:{flex:1,color:"#FFFFFF",fontSize:20,marginHorizontal:12,textAlign:"right",writingDirection:"rtl"},
  sellerLabel:{color:NAVY},
  userIcon:{width:35,height:39,alignItems:"center",justifyContent:"flex-end"},
  userHead:{width:17,height:17,borderRadius:10,backgroundColor:"#FFFFFF",marginBottom:3},
  userBody:{width:33,height:17,borderTopLeftRadius:17,borderTopRightRadius:17,backgroundColor:"#FFFFFF"},
  storeIcon:{width:36,height:32,alignItems:"center",justifyContent:"flex-end"},
  storeRoof:{position:"absolute",top:0,width:36,height:10,backgroundColor:BLUE,borderTopLeftRadius:4,borderTopRightRadius:4},
  storeBody:{width:31,height:22,backgroundColor:BLUE,alignItems:"center",justifyContent:"flex-end"},
  storeDoor:{width:9,height:13,backgroundColor:"#FFFFFF"},
  arrowCircle:{width:50,height:50,borderRadius:25,backgroundColor:"rgba(255,255,255,0.16)",alignItems:"center",justifyContent:"center"},
  sellerArrowCircle:{backgroundColor:"#EAF4FF"},
  arrow:{fontSize:38,color:"#FFFFFF",lineHeight:42,marginTop:-5},
  sellerArrow:{color:BLUE},
  footer:{height:100,marginTop:20,justifyContent:"center",overflow:"hidden"},
  footerTextWrap:{position:"absolute",start:0,top:17,zIndex:2,alignItems:"flex-start",direction:"rtl"},
  footerText:{fontSize:17,color:NAVY,textAlign:"right",writingDirection:"rtl"},
  footerLine:{height:3,width:120,backgroundColor:BLUE,marginTop:7,transform:[{rotate:"-5deg"}]},
  skyline:{position:"absolute",start:0,bottom:0,end:"39%",height:94,flexDirection:"row",alignItems:"flex-end",justifyContent:"space-around",opacity:0.75},
  building:{borderWidth:1,borderColor:"#6FAFE8",backgroundColor:"#D9ECFF",justifyContent:"flex-start",alignItems:"center",paddingTop:5},
  buildingWindows:{width:"70%",height:"85%",flexDirection:"row",flexWrap:"wrap",justifyContent:"space-around",gap:3},
  diagnosticWrap:{width:"100%",marginTop:8,marginBottom:12,zIndex:3},
  diagnosticButton:{alignSelf:"center",paddingHorizontal:18,paddingVertical:10,borderRadius:18,backgroundColor:"#E5F1FC",borderWidth:1,borderColor:"#9CCBFA"},
  diagnosticButtonText:{fontSize:13,color:NAVY},
  diagnosticPanel:{marginTop:10,padding:14,borderRadius:16,backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#9CCBFA",gap:6},
  diagnosticTitle:{fontSize:15,color:NAVY,marginBottom:4},
  diagnosticLine:{fontSize:12,color:"#233D68"},
  diagnosticSample:{marginTop:6,padding:12,borderRadius:10,backgroundColor:"#EAF4FB",alignItems:"stretch",direction:"rtl"},
  diagnosticSampleText:{fontSize:14,color:NAVY,textAlign:"right",writingDirection:"rtl"},
  diagnosticHint:{fontSize:11,color:"#536879",lineHeight:19,marginTop:5},
  bottomWave:{position:"absolute",bottom:-36,left:-30,right:-30,height:55,borderRadius:80,backgroundColor:"#0867CF",opacity:0.95}
});
