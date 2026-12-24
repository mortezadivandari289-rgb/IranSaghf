import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { RTLText as Text } from "../components/RTL";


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

function CeilingPreview() {
  return (
    <View style={styles.ceilingScene} accessibilityLabel="نمای گرافیکی سقف کناف چندلایه با نور مخفی">
      <View style={styles.ceilingHalo}/>
      <View style={styles.ceilingOuter}>
        <View style={styles.ceilingInner}>
          <View style={styles.ceilingCore}>
            <View style={styles.ceilingLight}/>
          </View>
        </View>
      </View>
      <View style={[styles.spotlight,styles.spotlightLeft]}/>
      <View style={[styles.spotlight,styles.spotlightRight]}/>
      <View style={styles.ceilingCaption}><PersianText style={styles.ceilingCaptionText}>طراحی مدرن سقف کاذب</PersianText></View>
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
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topGlow}/>
      <RoofLogo/>
      <View style={styles.hero}>
        <CeilingPreview/>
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
      <View style={styles.bottomWave}/>
    </ScrollView>
  );
}

const styles=StyleSheet.create({
  screen:{flex:1,backgroundColor:"#F5F9FF"},
  content:{minHeight:"100%",width:"100%",paddingHorizontal:22,paddingTop:18,paddingBottom:16,alignItems:"stretch",overflow:"hidden"},
  topGlow:{position:"absolute",top:-110,start:-80,width:290,height:290,borderRadius:150,backgroundColor:"#E1F0FF"},
  logoWrap:{alignItems:"center",paddingTop:8,paddingBottom:18},
  roof:{width:118,height:57,position:"relative",alignItems:"center",justifyContent:"center"},
  roofLeft:{position:"absolute",top:15,left:8,width:62,height:18,backgroundColor:BLUE,transform:[{rotate:"-29deg"}],borderRadius:3},
  roofRight:{position:"absolute",top:15,right:8,width:62,height:18,backgroundColor:BLUE,transform:[{rotate:"29deg"}],borderRadius:3},
  roofShadow:{position:"absolute",top:34,width:80,height:5,backgroundColor:"#8D9AA8",borderRadius:4},
  windows:{width:26,height:24,direction: "rtl", flexDirection: "row",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:-9},
  brand:{fontSize:34,color:NAVY,marginTop:5},
  tagline:{fontSize:13,color:"#233D68",marginTop:3},
  hero:{height:260,borderRadius:28,overflow:"hidden",borderWidth:1,borderColor:"#DCEBFA",backgroundColor:"#E8F4FF",elevation:3,shadowColor:"#2C5D91",shadowOpacity:0.13,shadowRadius:13,shadowOffset:{width:0,height:5}},
  ceilingScene:{flex:1,alignItems:"center",justifyContent:"center",overflow:"hidden",backgroundColor:"#E8F4FF"},
  ceilingHalo:{position:"absolute",width:310,height:210,borderRadius:160,backgroundColor:"#D9EBFF",top:-85,right:-70},
  ceilingOuter:{width:"82%",height:150,backgroundColor:"#FFFFFF",borderRadius:18,padding:12,elevation:7,shadowColor:"#4778A6",shadowOpacity:0.18,shadowRadius:14,shadowOffset:{width:0,height:7},transform:[{perspective:700},{rotateX:"12deg"}]},
  ceilingInner:{flex:1,borderRadius:13,borderWidth:7,borderColor:"#C5DDF4",backgroundColor:"#EAF5FF",padding:10},
  ceilingCore:{flex:1,borderRadius:9,backgroundColor:"#D5E9FB",borderWidth:2,borderColor:"#FFFFFF",alignItems:"center",justifyContent:"center"},
  ceilingLight:{width:"64%",height:5,borderRadius:5,backgroundColor:"#FFF2C7",shadowColor:"#F6C85F",shadowOpacity:0.9,shadowRadius:12,elevation:5},
  spotlight:{position:"absolute",top:"37%",width:11,height:11,borderRadius:6,backgroundColor:"#FFF7D9",borderWidth:2,borderColor:"#FFFFFF",elevation:4},
  spotlightLeft:{left:"19%"},
  spotlightRight:{right:"19%"},
  ceilingCaption:{position:"absolute",bottom:16,alignSelf:"center",paddingHorizontal:15,paddingVertical:7,borderRadius:16,backgroundColor:"rgba(255,255,255,0.82)"},
  ceilingCaptionText:{fontSize:12,color:NAVY},
  welcomeCopy:{width:"100%",alignItems:"stretch",paddingTop:22,paddingBottom:17},
  welcomeTitle:{width:"100%",fontSize:24,color:NAVY,textAlign:"right",writingDirection:"rtl",alignSelf:"stretch"},
  welcomeSubtitle:{width:"100%",fontSize:16,color:"#233D68",marginTop:6,textAlign:"right",writingDirection:"rtl",alignSelf:"stretch"},
  buttons:{gap:14},
  roleButton:{minHeight:78,borderRadius:28,backgroundColor:BLUE,direction: "rtl", flexDirection: "row",alignItems:"center",paddingHorizontal:14,borderWidth:1,borderColor:"#2585EA",shadowColor:BLUE,shadowOpacity:0.22,shadowRadius:10,shadowOffset:{width:0,height:4},elevation:4},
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
  footerTextWrap:{position:"absolute",start:0,top:17,zIndex:2,alignItems:"flex-start"},
  footerText:{fontSize:17,color:NAVY,textAlign:"right",writingDirection:"rtl"},
  footerLine:{height:3,width:120,backgroundColor:BLUE,marginTop:7,transform:[{rotate:"-5deg"}]},
  skyline:{position:"absolute",start:0,bottom:0,end:"39%",height:94,direction: "rtl", flexDirection: "row",alignItems:"flex-end",justifyContent:"space-around",opacity:0.75},
  building:{borderWidth:1,borderColor:"#6FAFE8",backgroundColor:"#D9ECFF",justifyContent:"flex-start",alignItems:"center",paddingTop:5},
  buildingWindows:{width:"70%",height:"85%",direction: "rtl", flexDirection: "row",flexWrap:"wrap",justifyContent:"space-around",gap:3},
  bottomWave:{position:"absolute",bottom:-36,left:-30,right:-30,height:55,borderRadius:80,backgroundColor:"#0867CF",opacity:0.95}
});
