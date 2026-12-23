import React, { useEffect, useRef, useState } from "react";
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
import { bootstrapAdmin, getAdminBootstrapStatus, getCurrentSession, registerWithPhone, signInWithPhone, signOut } from "../services/auth";

function fontFamilyForWeight(weight) { const value = Number(weight || 400); return value >= 700 ? "Vazirmatn_700Bold" : value >= 500 ? "Vazirmatn_500Medium" : value <= 300 ? "Vazirmatn_300Light" : "Vazirmatn_400Regular"; }\nfunction Text({ style, ...props }) { const flat = StyleSheet.flatten(style) || {}; return <NativeText {...props} style={[{ fontFamily: fontFamilyForWeight(flat.fontWeight), textAlign:"right", writingDirection:"rtl" }, style]} />; }\nfunction TextInput({ style, ...props }) { return <NativeTextInput {...props} style={[{ fontFamily:"Vazirmatn_400Regular", textAlign:"right", writingDirection:"rtl" }, style]} />; }\n\nconst ORANGE = "#258CCB";
const DARK = "#15344B";

export default function AuthScreen({ adminOnly = false, onAuthorized, onCancel }) {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [bootstrapKey, setBootstrapKey] = useState("");
  const [bootstrapAvailable, setBootstrapAvailable] = useState(false);
  const [bootstrapMode, setBootstrapMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const authAttemptRef = useRef(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    // Bootstrap availability is only a secondary hint for first-time setup.
    // Never let this request block the normal login screen.
    if (adminOnly) {
      getAdminBootstrapStatus()
        .then((available) => { if (active) setBootstrapAvailable(available); })
        .catch(() => {});
    }

    const checkAttempt = authAttemptRef.current;
    getCurrentSession({ timeoutMs: 7000, role: adminOnly ? "admin" : "customer" })
      .then((current) => {
        if (!active || authAttemptRef.current !== checkAttempt || !current) return;
        const expected = adminOnly ? "admin" : "customer";
        if (current.user?.role === expected) {
          setSession(current);
          onAuthorized?.(current);
        } else {
          setMessage(adminOnly ? "این حساب دسترسی مدیر فروشگاه ندارد." : "برای ورود مشتری، از حساب مشتری استفاده کنید.");
        }
      })
      .catch(() => {
        if (active && authAttemptRef.current === checkAttempt) {
          setMessage("بررسی نشست قبلی انجام نشد؛ می‌توانید با شماره موبایل و رمز عبور وارد شوید.");
        }
      })
      .finally(() => { if (active) setCheckingSession(false); });

    return () => { active = false; };
  }, [adminOnly]);

  async function submit() {
    authAttemptRef.current += 1;
    setCheckingSession(false);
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
      let result;
      if (adminOnly && bootstrapMode) {
        if (!bootstrapKey.trim()) throw new Error("کلید راه‌اندازی مدیر را وارد کنید.");
        result = await bootstrapAdmin({ bootstrapKey: bootstrapKey.trim(), phone, password, fullName });
      } else if (mode === "register" && !adminOnly) {
        result = await registerWithPhone({ phone, password, fullName });
      } else {
        result = await signInWithPhone({ phone, password, adminOnly });
      }
      const next = result.session;
      if (next?.user?.role !== (adminOnly ? "admin" : "customer")) {
        await signOut(next.user?.role);
        throw new Error("نوع حساب کاربری برای این بخش مجاز نیست.");
      }
      setSession(next);
      setMessage(mode === "register" ? "ثبت‌نام با موفقیت انجام شد." : "ورود موفق بود.");
      onAuthorized?.(next);
    } catch (error) {
      setMessage(error?.message || "عملیات انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  if (busy && !session && !message) {
    return <View style={styles.notice}><ActivityIndicator color={ORANGE} /><Text style={styles.description}>در حال بررسی وضعیت حساب...</Text></View>;
  }

  if (session) {
    const name = session.user?.fullName || "کاربر ایران سقف";
    return (
      <View style={styles.notice}>
        <Text style={styles.title}>خوش آمدید، {name}</Text>
        <Text style={styles.description}>حساب شما با شماره {session.user?.phone || ""} وارد شده است.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={async () => {
          setBusy(true);
          try { await signOut(session.user?.role); setSession(null); setMessage("از حساب خارج شدید."); }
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
      <Text style={styles.title}>{adminOnly ? (bootstrapMode ? "راه‌اندازی اولین مدیر" : "ورود امن مدیر فروشگاه") : mode === "login" ? "ورود به حساب مشتری" : "ثبت‌نام مشتری"}</Text>
      {checkingSession && <Text style={styles.hint}>در حال بررسی نشست قبلی؛ صفحه ورود آماده استفاده است.</Text>}
      {((!adminOnly && mode === "register") || (adminOnly && bootstrapMode)) && (
        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="نام و نام خانوادگی" placeholderTextColor="#8A929A" textAlign="right" accessibilityLabel="نام و نام خانوادگی" />
      )}
      {adminOnly && bootstrapMode && <TextInput style={styles.input} value={bootstrapKey} onChangeText={setBootstrapKey} placeholder="کلید محرمانه راه‌اندازی" placeholderTextColor="#8A929A" secureTextEntry textAlign="right" autoCapitalize="none" />}
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="شماره موبایل" placeholderTextColor="#8A929A" keyboardType="phone-pad" textAlign="right" autoCapitalize="none" accessibilityLabel="شماره موبایل" />
      <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="رمز عبور (حداقل ۸ کاراکتر)" placeholderTextColor="#8A929A" secureTextEntry textAlign="right" accessibilityLabel="رمز عبور" />
      <TouchableOpacity style={styles.primaryButton} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>{adminOnly && bootstrapMode ? "ایجاد مدیر اصلی" : mode === "login" ? "ورود" : "ایجاد حساب"}</Text>}
      </TouchableOpacity>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!adminOnly && <TouchableOpacity style={styles.switchButton} onPress={() => { setMode(mode === "login" ? "register" : "login"); setMessage(""); }}>
        <Text style={styles.switchText}>{mode === "login" ? "حساب ندارید؟ ثبت‌نام مشتری" : "قبلاً ثبت‌نام کرده‌اید؟ ورود"}</Text>
      </TouchableOpacity>}
      {adminOnly && bootstrapAvailable && <TouchableOpacity style={styles.switchButton} onPress={() => { setBootstrapMode(!bootstrapMode); setMessage(""); }}><Text style={styles.switchText}>{bootstrapMode ? "بازگشت به ورود مدیر" : "راه‌اندازی اولین مدیر سامانه"}</Text></TouchableOpacity>}
      {adminOnly && <TouchableOpacity style={styles.switchButton} onPress={onCancel}><Text style={styles.switchText}>بازگشت</Text></TouchableOpacity>}
      {!adminOnly && <Text style={styles.hint}>توجه: تا زمان راه‌اندازی تأیید پیامکی، مالکیت شماره موبایل تأیید نمی‌شود.</Text>}
      {adminOnly && <Text style={styles.hint}>{bootstrapMode ? "این راه‌اندازی فقط یک بار انجام می‌شود. کلید محرمانه را از تنظیمات Cloudflare دریافت کنید و در اختیار دیگران نگذارید." : "ورود مدیر فقط برای حسابی امکان‌پذیر است که قبلاً توسط مالک سامانه ایجاد شده باشد."}</Text>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "rgba(255,255,255,0.78)", borderRadius: 22, padding: 20, marginTop: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.96)", shadowColor: "#15344B", shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
  notice: { backgroundColor: "rgba(255,255,255,0.78)", borderRadius: 22, padding: 22, marginTop: 18, alignItems: "stretch", borderWidth: 1, borderColor: "rgba(255,255,255,0.96)", shadowColor: "#15344B", shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
  title: { color: DARK, fontSize: 19, fontWeight: "800", textAlign: "right", marginBottom: 14 },
  description: { color: "#68717A", fontSize: 13, lineHeight: 23, textAlign: "right", marginTop: 10 },
  input: { minHeight: 50, borderWidth: 1, borderColor: "rgba(255,255,255,0.96)", borderRadius: 15, paddingHorizontal: 14, marginBottom: 12, color: DARK, backgroundColor: "rgba(235,246,252,0.72)", textAlign: "right", writingDirection: "rtl" },
  primaryButton: { minHeight: 48, borderRadius: 12, backgroundColor: ORANGE, alignItems: "center", justifyContent: "center", marginTop: 4 },
  primaryButtonText: { color: "#fff", fontSize: 14, fontWeight: "800" },
  switchButton: { alignItems: "center", paddingVertical: 15 },
  switchText: { color: ORANGE, fontSize: 13, fontWeight: "700" },
  message: { color: "#56616B", fontSize: 12, textAlign: "right", marginTop: 12, lineHeight: 20 },
  hint: { color: "#89919A", fontSize: 11, textAlign: "right", lineHeight: 18, marginTop: 8 },
});
