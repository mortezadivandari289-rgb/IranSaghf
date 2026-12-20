import { isSupabaseConfigured, supabase } from "../lib/supabase";

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("اتصال سامانه هنوز تنظیم نشده است.");
  }
}

export function normalizeIranianPhone(input) {
  const latinDigits = input
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  let phone = latinDigits.replace(/[\s()-]/g, "");
  if (phone.startsWith("0098")) phone = `+${phone.slice(2)}`;
  if (phone.startsWith("98")) phone = `+${phone}`;
  if (phone.startsWith("09") && phone.length === 11) phone = `+98${phone.slice(1)}`;
  if (phone.startsWith("9") && phone.length === 10) phone = `+98${phone}`;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new Error("شماره موبایل را با قالب معتبر وارد کنید؛ برای ایران مانند ۰۹۱۲۱۲۳۴۵۶۷.");
  }
  return phone;
}

export async function registerWithPhone({ phone, password, fullName, email }) {
  requireSupabase();
  const { data, error } = await supabase.auth.signUp({
    phone: normalizeIranianPhone(phone),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        ...(email?.trim() ? { email: email.trim() } : {}),
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function signInWithPhone({ phone, password }) {
  requireSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    phone: normalizeIranianPhone(phone),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  requireSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentSession() {
  requireSupabase();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}
