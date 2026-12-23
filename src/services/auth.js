import * as SecureStore from "expo-secure-store";

const API_BASE_URL = "https://iransaghf-api.mortezadivandari289.workers.dev";
const TOKEN_KEY = "iran-saghf.auth-token.v1";

export function normalizeIranianPhone(input) {
  const latinDigits = String(input || "")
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

async function request(path, { method = "GET", body, token, headers: extraHeaders = {}, timeoutMs = 12000 } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
      method,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extraHeaders,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const payload = await response.json().catch((cause) => {
      if (cause?.name === "AbortError") throw cause;
      return null;
    });
    if (!response.ok || payload?.ok !== true) {
      const error = new Error(payload?.message || "ارتباط با سامانه انجام نشد. دوباره تلاش کنید.");
      error.status = response.status;
      throw error;
    }
    return payload;
  } catch (cause) {
    if (cause?.status) throw cause;
    const error = new Error(cause?.name === "AbortError"
      ? "پاسخ سرور بیش از حد طول کشید. اتصال اینترنت را بررسی و دوباره تلاش کنید."
      : "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.");
    error.cause = cause;
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
async function persistSession(payload) {
  if (!payload?.token || !payload?.user) throw new Error("پاسخ ورود از سرور معتبر نیست.");
  await SecureStore.setItemAsync(TOKEN_KEY, payload.token);
  return { token: payload.token, expiresAt: payload.expiresAt, user: payload.user };
}

export async function registerWithPhone({ phone, password, fullName, email, address }) {
  const payload = await request("/v1/auth/customer/register", {
    method: "POST",
    body: {
      phone: normalizeIranianPhone(phone),
      password,
      fullName: String(fullName || "").trim(),
      ...(email?.trim() ? { email: email.trim() } : {}),
      ...(address?.trim() ? { address: address.trim() } : {}),
    },
  });
  return { session: await persistSession(payload), user: payload.user };
}

export async function getAdminBootstrapStatus() {
  const payload = await request("/v1/auth/admin/bootstrap-status");
  return payload.available === true;
}

export async function bootstrapAdmin({ bootstrapKey, phone, password, fullName }) {
  const payload = await request("/v1/auth/admin/bootstrap", {
    method: "POST",
    headers: { "x-bootstrap-key": bootstrapKey },
    body: { phone: normalizeIranianPhone(phone), password, fullName: String(fullName || "").trim() },
  });
  return { session: await persistSession(payload), user: payload.user };
}

export async function signInWithPhone({ phone, password, adminOnly = false }) {
  const path = adminOnly ? "/v1/auth/admin/login" : "/v1/auth/customer/login";
  const payload = await request(path, {
    method: "POST",
    body: { phone: normalizeIranianPhone(phone), password },
  });
  return { session: await persistSession(payload), user: payload.user };
}

export async function signOut() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  // Clear the local session first so the user can leave immediately, even offline.
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  if (token) {
    request("/v1/auth/logout", { method: "POST", token }).catch(() => {});
  }
}

export async function getCurrentSession({ timeoutMs = 7000 } = {}) {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return null;
  try {
    const payload = await request("/v1/auth/me", { token, timeoutMs });
    return { token, user: payload.user };
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      return null;
    }
    throw error;
  }
}


async function adminRequest(path, body) {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) throw new Error("نشست مدیر معتبر نیست؛ دوباره وارد شوید.");
  return request(path, { method: "POST", token, body });
}

export async function createAdminAccount({ phone, fullName, password }) {
  const payload = await adminRequest("/v1/auth/admin/create", {
    phone: normalizeIranianPhone(phone),
    fullName: String(fullName || "").trim(),
    password,
  });
  return payload.admin;
}

export async function transferAdminOwnership({ targetPhone, password }) {
  return adminRequest("/v1/auth/admin/transfer-ownership", {
    targetPhone: normalizeIranianPhone(targetPhone),
    password,
  });
}
