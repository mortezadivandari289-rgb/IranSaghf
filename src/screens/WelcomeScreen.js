import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BLUE = "#0867CF";
const NAVY = "#102F68";
const SKY = "#75BDF2";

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

function RoomIllustration() {
  return (
    <View style={styles.room}>
      <View style={styles.ceilingOuter}/>
      <View style={styles.ceilingInner}/>
      <View style={styles.ceilingGlow}/>
      <View style={styles.spotOne}/>
      <View style={styles.spotTwo}/>
      <View style={styles.windowWall}>
        <View style={styles.windowPane}/>
        <View style={styles.windowPaneSecond}/>
        <View style={styles.windowDivider}/>
      </View>
      <View style={styles.curtain}/>
      <View style={styles.tvWall}/>
      <View style={styles.tv}/>
      <View style={styles.console}/>
      <View style={styles.plantPot}><View style={styles.plantStem}/><View style={styles.leafOne}/><View style={styles.leafTwo}/><View style={styles.leafThree}/></View>
      <View style={styles.sofaBack}/>
      <View style={styles.sofaSeat}/>
      <View style={styles.sofaCushion}/>
      <View style={styles.floor}/>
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
      <View style={styles.hero}><RoomIllustration/></View>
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
  content:{minHeight:"100%",paddingHorizontal:22,paddingTop:18,paddingBottom:16,alignItems:"stretch",overflow:"hidden"},
  topGlow:{position:"absolute",top:-110,left:-80,width:290,height:290,borderRadius:150,backgroundColor:"#E1F0FF"},
  logoWrap:{alignItems:"center",paddingTop:8,paddingBottom:18},
  roof:{width:118,height:57,position:"relative",alignItems:"center",justifyContent:"center"},
  roofLeft:{position:"absolute",top:15,left:8,width:62,height:18,backgroundColor:BLUE,transform:[{rotate:"-29deg"}],borderRadius:3},
  roofRight:{position:"absolute",top:15,right:8,width:62,height:18,backgroundColor:BLUE,transform:[{rotate:"29deg"}],borderRadius:3},
  roofShadow:{position:"absolute",top:34,width:80,height:5,backgroundColor:"#8D9AA8",borderRadius:4},
  windows:{width:26,height:24,flexDirection:"row",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:-9},
  windows:{width:26,height:24,flexDirection:"row",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:-9},
  windows:{width:26,height:24,flexDirection:"row",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:-9},
  brand:{fontSize:34,color:NAVY,marginTop:5},
  tagline:{fontSize:13,color:"#233D68",marginTop:3},
  hero:{height:250,borderRadius:28,overflow:"hidden",borderWidth:1,borderColor:"#DCEBFA",backgroundColor:"#E8F4FF",elevation:3,shadowColor:"#2C5D91",shadowOpacity:0.13,shadowRadius:13,shadowOffset:{width:0,height:5}},
  room:{flex:1,backgroundColor:"#DDEEFF",overflow:"hidden"},
  ceilingOuter:{position:"absolute",top:-35,left:-20,right:-20,height:115,backgroundColor:"#FFFFFF",borderBottomLeftRadius:90,borderBottomRightRadius:90,borderBottomWidth:9,borderColor:"#D2E8FA"},
  ceilingInner:{position:"absolute",top:8,left:36,right:36,height:70,borderWidth:7,borderColor:"#F5FBFF",borderRadius:22,borderBottomColor:"#B7DDF9"},
  ceilingGlow:{position:"absolute",top:81,left:0,right:0,height:8,backgroundColor:"#FFF8E7",opacity:0.95},
  spotOne:{position:"absolute",top:35,left:28,width:8,height:8,borderRadius:5,backgroundColor:"#FFFFFF",elevation:4},
  spotTwo:{position:"absolute",top:42,right:32,width:8,height:8,borderRadius:5,backgroundColor:"#FFFFFF",elevation:4},
  windowWall:{position:"absolute",left:0,top:102,bottom:42,width:"48%",backgroundColor:"#A7D4F5",flexDirection:"row",borderRightWidth:5,borderColor:"#FFFFFF"},
  windowPane:{flex:1,backgroundColor:"#9CCBF0",borderRightWidth:4,borderColor:"#FFFFFF"},
  windowPaneSecond:{flex:1,backgroundColor:"#BBDCF4"},
  windowDivider:{position:"absolute",top:0,bottom:0,left:"50%",width:4,backgroundColor:"#FFFFFF"},
  curtain:{position:"absolute",left:0,top:95,bottom:37,width:13,backgroundColor:"#DCEAF5",opacity:0.9},
  tvWall:{position:"absolute",right:0,top:99,bottom:40,width:"53%",backgroundColor:"#E7E5E0"},
  tv:{position:"absolute",right:"15%",top:130,width:"29%",height:65,backgroundColor:"#24364A",borderRadius:5,borderWidth:4,borderColor:"#FFFFFF"},
  console:{position:"absolute",right:"9%",top:200,width:"42%",height:15,backgroundColor:"#B89F82",borderRadius:4},
  plantPot:{position:"absolute",left:20,bottom:34,width:32,height:54,alignItems:"center"},
  plantStem:{position:"absolute",bottom:12,width:4,height:43,backgroundColor:"#477D61"},
  leafOne:{position:"absolute",top:2,left:0,width:20,height:11,borderRadius:12,backgroundColor:"#4F9B6C",transform:[{rotate:"-35deg"}]},
  leafTwo:{position:"absolute",top:0,right:0,width:20,height:11,borderRadius:12,backgroundColor:"#75B782",transform:[{rotate:"35deg"}]},
  leafThree:{position:"absolute",top:13,left:7,width:19,height:10,borderRadius:12,backgroundColor:"#3F865E"},
  sofaBack:{position:"absolute",left:"13%",bottom:38,width:"45%",height:61,backgroundColor:"#F3F4F4",borderRadius:18,borderWidth:2,borderColor:"#D6E0E9"},
  sofaSeat:{position:"absolute",left:"10%",bottom:22,width:"50%",height:32,backgroundColor:"#E8EAEC",borderRadius:12},
  sofaCushion:{position:"absolute",left:"24%",bottom:61,width:29,height:24,backgroundColor:"#83B7E5",borderRadius:8},
  floor:{position:"absolute",bottom:0,left:0,right:0,height:24,backgroundColor:"#C6D9E8",borderTopWidth:3,borderColor:"#FFFFFF"},
  welcomeCopy:{alignItems:"flex-end",paddingTop:22,paddingBottom:17},
  welcomeTitle:{fontSize:24,color:NAVY},
  welcomeSubtitle:{fontSize:16,color:"#233D68",marginTop:6},
  buttons:{gap:14},
  roleButton:{minHeight:78,borderRadius:28,backgroundColor:BLUE,flexDirection:"row-reverse",alignItems:"center",paddingHorizontal:14,borderWidth:1,borderColor:"#2585EA",shadowColor:BLUE,shadowOpacity:0.22,shadowRadius:10,shadowOffset:{width:0,height:4},elevation:4},
  sellerButton:{backgroundColor:"#FFFFFF",borderWidth:2,borderColor:"#9CCBFA",shadowOpacity:0.07},
  roleIcon:{width:54,height:54,borderRadius:27,backgroundColor:"rgba(255,255,255,0.16)",alignItems:"center",justifyContent:"center"},
  sellerIcon:{backgroundColor:"#E7F2FF"},
  roleLabel:{flex:1,color:"#FFFFFF",fontSize:20,marginRight:12},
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
  footerTextWrap:{position:"absolute",left:0,top:17,zIndex:2,alignItems:"flex-start"},
  footerText:{fontSize:17,color:NAVY},
  footerLine:{height:3,width:120,backgroundColor:BLUE,marginTop:7,transform:[{rotate:"-5deg"}]},
  skyline:{position:"absolute",right:0,bottom:0,left:"39%",height:94,flexDirection:"row-reverse",alignItems:"flex-end",justifyContent:"space-around",opacity:0.75},
  building:{borderWidth:1,borderColor:"#6FAFE8",backgroundColor:"#D9ECFF",justifyContent:"flex-start",alignItems:"center",paddingTop:5},
  buildingWindows:{width:"70%",height:"85%",flexDirection:"row",flexWrap:"wrap",justifyContent:"space-around",gap:3},
  buildingWindows:{width:"70%",height:"85%",flexDirection:"row",flexWrap:"wrap",justifyContent:"space-around",gap:3},
  bottomWave:{position:"absolute",bottom:-36,left:-30,right:-30,height:55,borderRadius:80,backgroundColor:"#0867CF",opacity:0.95}
});
