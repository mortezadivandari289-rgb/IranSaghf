import { isSupabaseConfigured, supabase } from "../lib/supabase";

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("اتصال سامانه هنوز تنظیم نشده است.");
  }
}

export async function registerWithPhone({ phone, password, fullName, email }) {
  requireSupabase();
  const normalizedPhone = phone.trim().replace(/\s+/g, "");
  const { data, error } = await supabase.auth.signUp({
    phone: normalizedPhone,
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
    phone: phone.trim().replace(/\s+/g, ""),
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
