import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { getBackendConfig, getAvailableBackendProviders, testBackendConfig, saveBackendConfig } from "../services/backend";

const DARK = "#20252B";
const ORANGE = "#F07824";

export default function BackendSettings({ onBack }) {
  const [config, setConfig] = useState({ provider: "local", baseUrl: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  useEffect(() => {
    let active = true;
    getBackendConfig()
      .then(value => { if (active) setConfig(value); })
      .catch(() => { if (active) setMessage("خواندن تنظیمات فعلی ممکن نشد."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function testConnection() {
    setBusy(true);
    setMessage("");
    try {
      await testBackendConfig(config);
      setMessageType("success");
      setMessage(config.provider === "local" ? "حالت ذخیره‌سازی محلی آماده است." : "اتصال و سازگاری API با موفقیت بررسی شد.");
    } catch (error) {
      setMessageType("error");
      setMessage(error?.message || "اتصال برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      await saveBackendConfig(config);
      setMessageType("success");
      setMessage("تنظیمات اتصال ذخیره شد. توجه: ذخیره تنظیمات به‌تنهایی داده‌های قبلی را منتقل یا همگام نمی‌کند.");
    } catch (error) {
      setMessageType("error");
      setMessage(error?.message || "ذخیره تنظیمات انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <View style={s.card}><ActivityIndicator color={ORANGE}/><Text style={s.note}>در حال خواندن تنظیمات…</Text></View>;

  return <View style={s.card}>
    <Text style={s.title}>تنظیمات اتصال سرور</Text>
    <Text style={s.note}>سرویس مقصد را انتخاب کنید. پیش از ذخیره، اتصال و پاسخ سلامت API آزمایش می‌شود.</Text>
    <Text style={s.label}>سرویس ذخیره‌سازی</Text>
    {getAvailableBackendProviders().map(provider => <TouchableOpacity key={provider.id} onPress={() => { setConfig(old => ({ ...old, provider: provider.id })); setMessage(""); }} style={[s.choice, config.provider === provider.id && s.choiceOn]}>
      <Text style={[s.choiceText, config.provider === provider.id && s.choiceTextOn]}>{provider.label}</Text>
      <Text style={[s.radio, config.provider === provider.id && s.choiceTextOn]}>{config.provider === provider.id ? "●" : "○"}</Text>
    </TouchableOpacity>)}
    {config.provider !== "local" && <>
      <Text style={s.label}>آدرس API سرور</Text>
      <TextInput value={config.baseUrl} onChangeText={value => { setConfig(old => ({ ...old, baseUrl: value })); setMessage(""); }} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://api.example.com" placeholderTextColor="#8A929A" style={s.input}/>
      <Text style={s.note}>سرور باید API نسخه ۱ ایران سقف و مسیر v1/health را ارائه کند. برای Cloudflare نیز Worker باید همین قرارداد را پیاده‌سازی کند.</Text>
    </>}
    {config.provider === "local" && <View style={s.warning}><Text style={s.warningText}>حالت محلی فقط اطلاعات همین دستگاه را نگه می‌دارد و همگام‌سازی بین گوشی‌ها انجام نمی‌دهد.</Text></View>}
    {!!message && <View style={[s.message, messageType === "success" ? s.success : messageType === "error" ? s.error : null]}><Text style={s.messageText}>{message}</Text></View>}
    <TouchableOpacity disabled={busy} onPress={testConnection} style={[s.button, s.secondary, busy && s.disabled]}><Text style={[s.buttonText, s.secondaryText]}>{busy ? "لطفاً صبر کنید…" : "آزمایش اتصال"}</Text></TouchableOpacity>
    <TouchableOpacity disabled={busy} onPress={save} style={[s.button, busy && s.disabled]}><Text style={s.buttonText}>آزمایش و ذخیره سرویس</Text></TouchableOpacity>
    <TouchableOpacity onPress={onBack} style={s.back}><Text style={s.backText}>بازگشت به بخش‌های مدیریت</Text></TouchableOpacity>
  </View>;
}

const s = StyleSheet.create({
  card:{backgroundColor:"#fff",borderRadius:14,borderWidth:1,borderColor:"#E7E9EB",padding:14,marginTop:8},
  title:{fontSize:17,fontWeight:"900",color:DARK,textAlign:"right"},
  note:{fontSize:10,color:"#78828B",textAlign:"right",lineHeight:18,marginTop:7},
  label:{fontSize:11,color:DARK,fontWeight:"800",textAlign:"right",marginTop:16,marginBottom:7},
  choice:{minHeight:43,borderWidth:1,borderColor:"#E2E5E8",borderRadius:10,paddingHorizontal:12,marginTop:7,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  choiceOn:{borderColor:ORANGE,backgroundColor:"#FFF8F3"},
  choiceText:{fontSize:11,color:"#59636D",textAlign:"right"},
  choiceTextOn:{color:DARK,fontWeight:"900"},
  radio:{fontSize:16,color:"#89919A"},
  input:{height:45,borderWidth:1,borderColor:"#E0E4E7",borderRadius:9,paddingHorizontal:10,color:DARK,textAlign:"left",writingDirection:"ltr",backgroundColor:"#FAFBFC"},
  warning:{backgroundColor:"#FFF1E7",borderRadius:10,padding:10,marginTop:12},
  warningText:{fontSize:10,color:"#8B4A1D",textAlign:"right",lineHeight:18},
  message:{backgroundColor:"#EEF0F2",borderRadius:10,padding:10,marginTop:12},
  success:{backgroundColor:"#EAF6EF"},
  error:{backgroundColor:"#FCEDEC"},
  messageText:{fontSize:10,color:DARK,textAlign:"right",lineHeight:18},
  button:{minHeight:43,backgroundColor:ORANGE,borderRadius:10,alignItems:"center",justifyContent:"center",marginTop:10,paddingHorizontal:12},
  secondary:{backgroundColor:"#EEF0F2"},
  buttonText:{fontSize:11,color:"#fff",fontWeight:"800"},
  secondaryText:{color:DARK},
  disabled:{opacity:.5},
  back:{paddingVertical:12,alignItems:"center"},
  backText:{fontSize:11,color:ORANGE,fontWeight:"800"}
});
