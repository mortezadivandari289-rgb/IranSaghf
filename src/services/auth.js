import * as SecureStore from "expo-secure-store";

const API_BASE_URL = "https://iransaghf-api.mortezadivandari289.workers.dev";
const LEGACY_TOKEN_KEY = "iran-saghf.auth-token.v1";
const CUSTOMER_TOKEN_KEY = "iran-saghf.customer-token.v1";
const ADMIN_TOKEN_KEY = "iran-saghf.admin-token.v1";

function tokenKeyForRole(role) {
  return role === "admin" ? ADMIN_TOKEN_KEY : role === "customer" ? CUSTOMER_TOKEN_KEY : null;
}

export function normalizeIranianDigits(input) {
  return String(input ?? "")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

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
  const startedAt = Date.now();
  const controller = new AbortController();
  let stage = "fetch";
  let timeout = setTimeout(() => controller.abort(), timeoutMs);

  const diagnosticError = (code, message, cause) => {
    const elapsed = Date.now() - startedAt;
    const error = new Error(`خطای فنی [${code}] در ${path}؛ مرحله: ${stage}؛ زمان: ${elapsed}ms؛ ${message}`);
    error.diagnostic = true;
    error.cause = cause;
    return error;
  };

  try {
    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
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
    } catch (cause) {
      if (cause?.name === "AbortError") {
        throw diagnosticError("NET-01", `مهلت دریافت پاسخ اولیه (${timeoutMs}ms) تمام شد؛ اتصال یا دریافت پاسخ از سرور متوقف شده است.`, cause);
      }
      throw diagnosticError("NET-02", `درخواست به مرحله دریافت پاسخ نرسید؛ نوع خطا: ${cause?.name || "نامشخص"}.`, cause);
    }

    clearTimeout(timeout);
    stage = "read-response-body";
    timeout = setTimeout(() => controller.abort(), 10000);

    let raw;
    try {
      raw = await response.text();
    } catch (cause) {
      if (cause?.name === "AbortError") {
        throw diagnosticError("NET-03", "سرور پاسخ اولیه را فرستاد، اما دریافت متن کامل پاسخ بیش از ۱۰۰۰۰ms طول کشید.", cause);
      }
      throw diagnosticError("NET-04", `سرور پاسخ اولیه را فرستاد، اما خواندن بدنه پاسخ شکست خورد؛ نوع خطا: ${cause?.name || "نامشخص"}.`, cause);
    }

    let payload = null;
    if (raw) {
      try {
        payload = JSON.parse(raw);
      } catch (cause) {
        throw diagnosticError("DATA-01", `پاسخ سرور JSON معتبر نبود؛ HTTP ${response.status}؛ نوع محتوا: ${response.headers?.get?.("content-type") || "نامشخص"}.`, cause);
      }
    }

    if (!response.ok) {
      const error = new Error(`خطای سرور [HTTP-${response.status}] در ${path}؛ ${payload?.message || "سرور درخواست را نپذیرفت."}`);
      error.status = response.status;
      error.diagnostic = true;
      throw error;
    }
    if (payload?.ok !== true) {
      throw diagnosticError("API-01", `پاسخ HTTP ${response.status} دریافت شد، اما ساختار یا وضعیت پاسخ مورد انتظار نبود.`);
    }
    return payload;
  } catch (cause) {
    if (cause?.diagnostic || cause?.status) throw cause;
    throw diagnosticError("NET-05", `خطای پیش‌بینی‌نشده در مرحله ${stage}؛ نوع خطا: ${cause?.name || "نامشخص"}.`, cause);
  } finally {
    clearTimeout(timeout);
  }
}
async function persistSession(payload) {
  if (!payload?.token || !payload?.user) throw new Error("پاسخ ورود از سرور معتبر نیست.");
  const key = tokenKeyForRole(payload.user.role);
  if (!key) throw new Error("نوع حساب دریافتی از سرور معتبر نیست.");
  // Keep customer and seller sessions isolated; never let one panel overwrite the other's token.
  await SecureStore.setItemAsync(key, payload.token);
  await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY).catch(() => {});
  return { token: payload.token, expiresAt: payload.expiresAt, user: payload.user };
}

export async function registerWithPhone({ phone, password, fullName, email, address }) {
  const payload = await request("/v1/auth/customer/register", {
    method: "POST",
    body: {
      phone: normalizeIranianPhone(phone),
      password: normalizeIranianDigits(password),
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
    body: { phone: normalizeIranianPhone(phone), password: normalizeIranianDigits(password), fullName: String(fullName || "").trim() },
  });
  return { session: await persistSession(payload), user: payload.user };
}

export async function signInWithPhone({ phone, password, adminOnly = false }) {
  const path = adminOnly ? "/v1/auth/admin/login" : "/v1/auth/customer/login";
  const payload = await request(path, {
    method: "POST",
    body: { phone: normalizeIranianPhone(phone), password: normalizeIranianDigits(password) },
    timeoutMs: 15000,
  });
  return { session: await persistSession(payload), user: payload.user };
}
export async function signOut(role) {
  const roleKey = tokenKeyForRole(role);
  const keys = roleKey ? [roleKey, LEGACY_TOKEN_KEY] : [CUSTOMER_TOKEN_KEY, ADMIN_TOKEN_KEY, LEGACY_TOKEN_KEY];
  const tokens = (await Promise.all(keys.map((key) => SecureStore.getItemAsync(key).catch(() => null))))
    .filter((token, index, all) => token && all.indexOf(token) === index);

  // Remove local credentials before making a best-effort server revocation.
  await Promise.all(keys.map((key) => SecureStore.deleteItemAsync(key).catch(() => {})));
  for (const token of tokens) {
    request("/v1/auth/logout", { method: "POST", token, timeoutMs: 5000 }).catch(() => {});
  }
}

export async function getCurrentSession({ timeoutMs = 7000, role } = {}) {
  const preferredKey = tokenKeyForRole(role);
  const keys = preferredKey ? [preferredKey, LEGACY_TOKEN_KEY] : [CUSTOMER_TOKEN_KEY, ADMIN_TOKEN_KEY, LEGACY_TOKEN_KEY];
  let token = null;
  let sourceKey = null;
  for (const key of keys) {
    token = await SecureStore.getItemAsync(key).catch(() => null);
    if (token) { sourceKey = key; break; }
  }
  if (!token) return null;
  try {
    const payload = await request("/v1/auth/me", { token, timeoutMs });
    const actualKey = tokenKeyForRole(payload.user?.role);
    if (actualKey && sourceKey !== actualKey) {
      await SecureStore.setItemAsync(actualKey, token);
      await SecureStore.deleteItemAsync(sourceKey).catch(() => {});
    }
    return { token, user: payload.user };
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) {
      await SecureStore.deleteItemAsync(sourceKey).catch(() => {});
      return null;
    }
    throw error;
  }
}


async function adminRequest(path, body) {
  const token = await SecureStore.getItemAsync(ADMIN_TOKEN_KEY)
    || await SecureStore.getItemAsync(LEGACY_TOKEN_KEY);
  if (!token) throw new Error("نشست مدیر معتبر نیست؛ دوباره وارد شوید.");
  return request(path, { method: "POST", token, body });
}

export async function createAdminAccount({ phone, fullName, password }) {
  const payload = await adminRequest("/v1/auth/admin/create", {
    phone: normalizeIranianPhone(phone),
    fullName: String(fullName || "").trim(),
    password: normalizeIranianDigits(password),
  });
  return payload.admin;
}

export async function transferAdminOwnership({ targetPhone, password }) {
  return adminRequest("/v1/auth/admin/transfer-ownership", {
    targetPhone: normalizeIranianPhone(targetPhone),
    password: normalizeIranianDigits(password),
  });
}
