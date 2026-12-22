import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getCurrentSession, registerWithPhone, signInWithPhone, signOut } from "../services/auth";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

const ORANGE = "#F07824";
const DARK = "#20252B";

export default function AuthScreen({ adminOnly = false, onAuthorized, onCancel }) {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    getCurrentSession().then(current => { if (!current) return; if (adminOnly && current.user?.app_metadata?.iran_saghf_role !== "admin") { setMessage("این حساب دسترسی مدیر اصلی ندارد."); return; } setSession(current); if (adminOnly) onAuthorized?.(current); }).catch(() => setMessage("دریافت وضعیت حساب انجام نشد."));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, [adminOnly]);

  async function submit() {
    setMessage("");
    if (!phone.trim() || !password) {
      setMessage("شماره موبایل و رمز عبور را وارد کنید.");
      return;
    }
    if (mode === "register" && !fullName.trim()) {
      setMessage("نام و نام خانوادگی را وارد کنید.");
      return;
    }
    if (password.length < 8) {
      setMessage("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "register" && !adminOnly) {
        const result = await registerWithPhone({ phone, password, fullName });
        if (result.session) {
          setMessage("ثبت‌نام با موفقیت انجام شد.");
        } else {
          setMessage("ثبت‌نام انجام شد. برای ادامه، شماره موبایل باید تأیید شود.");
        }
      } else {
        const result = await signInWithPhone({ phone, password });
        if (adminOnly && result.user?.app_metadata?.iran_saghf_role !== "admin") {
          await signOut();
          setMessage("این حساب مجوز مدیر اصلی ندارد. فقط مدیر تعیین‌شده می‌تواند وارد شود.");
          return;
        }
        setMessage("ورود موفق بود.");
        if (adminOnly) onAuthorized?.(result.session);
      }
    } catch (error) {
      setMessage(error?.message || "عملیات انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.notice}>
        <Text style={styles.title}>اتصال حساب کاربری</Text>
        <Text style={styles.description}>
          زیرساخت ورود آماده شده است؛ برای فعال‌شدن آن، ابتدا پروژه Supabase و تنظیمات اتصال طبق راهنمای مخزن انجام شود.
        </Text>
        {!!adminOnly && <TouchableOpacity style={styles.switchButton} onPress={onCancel}><Text style={styles.switchText}>بازگشت</Text></TouchableOpacity>}
      </View>
    );
  }

  if (session && (!adminOnly || session.user?.app_metadata?.iran_saghf_role === "admin")) {
    const name = session.user?.user_metadata?.full_name || "کاربر ایران سقف";
    return (
      <View style={styles.notice}>
        <Text style={styles.title}>خوش آمدید، {name}</Text>
        <Text style={styles.description}>حساب شما با شماره {session.user?.phone || ""} وارد شده است.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={async () => {
          setBusy(true);
          try { await signOut(); setMessage("از حساب خارج شدید."); }
          catch (error) { setMessage(error?.message || "خروج انجام نشد."); }
          finally { setBusy(false); }
        }} disabled={busy}>
          <Text style={styles.primaryButtonText}>{busy ? "لطفاً صبر کنید..." : "خروج از حساب"}</Text>
        </TouchableOpacity>
        {!!message && <Text style={styles.message}>{message}</Text>}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.card}>
      <Text style={styles.title}>{adminOnly ? "ورود امن مدیر فروشگاه" : mode === "login" ? "ورود به حساب" : "ثبت‌نام مشتری"}</Text>
      {!adminOnly && mode === "register" && (
        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="نام و نام خانوادگی"
          placeholderTextColor="#8A929A"
          textAlign="right"
          accessibilityLabel="نام و نام خانوادگی"
        />
      )}
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="شماره موبایل با کد کشور"
        placeholderTextColor="#8A929A"
        keyboardType="phone-pad"
        textAlign="right"
        autoCapitalize="none"
        accessibilityLabel="شماره موبایل"
      />
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="رمز عبور (حداقل ۸ کاراکتر)"
        placeholderTextColor="#8A929A"
        secureTextEntry
        textAlign="right"
        accessibilityLabel="رمز عبور"
      />
      <TouchableOpacity style={styles.primaryButton} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>{mode === "login" ? "ورود" : "ایجاد حساب"}</Text>}
      </TouchableOpacity>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!adminOnly && <TouchableOpacity style={styles.switchButton} onPress={() => { setMode(mode === "login" ? "register" : "login"); setMessage(""); }}>
        <Text style={styles.switchText}>{mode === "login" ? "حساب ندارید؟ ثبت‌نام مشتری" : "قبلاً ثبت‌نام کرده‌اید؟ ورود"}</Text>
      </TouchableOpacity>}
      {adminOnly && <TouchableOpacity style={styles.switchButton} onPress={onCancel}><Text style={styles.switchText}>بازگشت</Text></TouchableOpacity>}
      <Text style={styles.hint}>ایمیل اختیاری است. اطلاعات ورود خود را در اختیار دیگران قرار ندهید.</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 18, marginTop: 16 },
  notice: { backgroundColor: "#fff", borderRadius: 18, padding: 22, marginTop: 18, alignItems: "stretch" },
  title: { color: DARK, fontSize: 19, fontWeight: "800", textAlign: "right", marginBottom: 14 },
  description: { color: "#68717A", fontSize: 13, lineHeight: 23, textAlign: "right" },
  input: { minHeight: 50, borderWidth: 1, borderColor: "#E2E5E8", borderRadius: 12, paddingHorizontal: 13, marginBottom: 12, color: DARK, backgroundColor: "#FAFAFA" },
  primaryButton: { minHeight: 48, borderRadius: 12, backgroundColor: ORANGE, alignItems: "center", justifyContent: "center", marginTop: 4 },
  primaryButtonText: { color: "#fff", fontSize: 14, fontWeight: "800" },
  switchButton: { alignItems: "center", paddingVertical: 15 },
  switchText: { color: ORANGE, fontSize: 13, fontWeight: "700" },
  message: { color: "#56616B", fontSize: 12, textAlign: "right", marginTop: 12, lineHeight: 20 },
  hint: { color: "#89919A", fontSize: 11, textAlign: "right", lineHeight: 18 },
});
