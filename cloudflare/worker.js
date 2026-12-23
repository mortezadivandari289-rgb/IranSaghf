const SESSION_DAYS = 30;
const PBKDF2_ITERATIONS = 100000;
const encoder = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers });
}
function addHeaders(response, extraHeaders) {
  const merged = new Headers(response.headers);
  for (const [key, value] of Object.entries(extraHeaders)) merged.set(key, value);
  return new Response(response.body, { status: response.status, headers: merged });
}
function randomHex(bytes = 32) {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  return [...value].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex) {
  return new Uint8Array((hex.match(/.{2}/g) || []).map((part) => parseInt(part, 16)));
}
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function passwordHash(password, salt = randomHex(16), iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(salt), iterations }, key, 256);
  const digest = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `pbkdf2$${iterations}$${salt}$${digest}`;
}
async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  let scheme, iterationsText, salt, expected;
  if (stored.includes("$")) {
    [scheme, iterationsText, salt, expected] = stored.split("$");
  } else {
    // Backward compatibility with hashes created by the earlier delimiter-free serializer.
    const legacy = stored.match(/^pbkdf2(\d{5,6})([0-9a-f]{32})([0-9a-f]{64})$/i);
    if (!legacy) return false;
    [, iterationsText, salt, expected] = legacy;
    scheme = "pbkdf2";
  }
  const iterations = Number(iterationsText);
  if (scheme !== "pbkdf2" || !Number.isInteger(iterations) || iterations < 10000 || iterations > 500000 || !salt || !expected) return false;
  const actual = await passwordHash(password, salt, iterations);
  return constantTimeEqual(actual.split("$")[3], expected);
}
function normalizePhone(input) {
  const digits = String(input || "").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  let phone = digits.replace(/[\s()-]/g, "");
  if (phone.startsWith("0098")) phone = `+${phone.slice(2)}`;
  if (phone.startsWith("98")) phone = `+${phone}`;
  if (phone.startsWith("09") && phone.length === 11) phone = `+98${phone.slice(1)}`;
  if (phone.startsWith("9") && phone.length === 10) phone = `+98${phone}`;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Error("شماره موبایل معتبر نیست.");
  return phone;
}
function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}
async function readBody(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 8192) throw new Error("حجم درخواست بیش از حد مجاز است.");
  const body = await request.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("درخواست نامعتبر است.");
  return body;
}
async function isRateLimited(env, subject, ip) {
  const row = await env.DB.prepare("SELECT COUNT(*) AS total FROM auth_attempts WHERE subject = ? AND ip = ? AND created_at >= datetime('now', '-15 minutes')").bind(subject, ip).first();
  return Number(row?.total || 0) >= 5;
}
async function recordFailure(env, subject, ip) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM auth_attempts WHERE created_at < datetime('now', '-1 day')"),
    env.DB.prepare("INSERT INTO auth_attempts (id, subject, ip) VALUES (?, ?, ?)").bind(crypto.randomUUID(), subject, ip)
  ]);
}
async function issueSession(env, userId, userType) {
  const token = randomHex(32);
  const tokenHash = await sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await env.DB.prepare("INSERT INTO auth_sessions (id, user_id, user_type, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)")
    .bind(crypto.randomUUID(), userId, userType, tokenHash, expiresAt).run();
  return { token, expiresAt };
}
async function authenticate(request, env) {
  const header = request.headers.get("authorization") || "";
  const match = header.match(/^Bearer ([a-f0-9]{64})$/i);
  if (!match) return null;
  const tokenHash = await sha256(match[1]);
  const session = await env.DB.prepare("SELECT id, user_id, user_type FROM auth_sessions WHERE token_hash = ? AND revoked_at IS NULL AND julianday(expires_at) > julianday('now')").bind(tokenHash).first();
  if (!session) return null;
  const table = session.user_type === "admin" ? "admins" : "customers";
  const user = await env.DB.prepare(`SELECT id, phone, full_name, is_active${session.user_type === "admin" ? ", is_owner" : ""} FROM ${table} WHERE id = ?`).bind(session.user_id).first();
  if (!user || !user.is_active) return null;
  return { sessionId: session.id, user: { id: user.id, phone: user.phone, fullName: user.full_name, role: session.user_type === "admin" ? "admin" : "customer", ...(session.user_type === "admin" ? { isOwner: Boolean(user.is_owner) } : {}) } };
}
async function handleRegister(request, env) {
  const body = await readBody(request);
  let phone;
  try { phone = normalizePhone(body.phone); } catch { return json({ ok: false, error: "invalid_phone", message: "شماره موبایل معتبر نیست." }, 400); }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (fullName.length < 2 || fullName.length > 100) return json({ ok: false, error: "invalid_name", message: "نام و نام خانوادگی را درست وارد کنید." }, 400);
  if (!validPassword(body.password)) return json({ ok: false, error: "invalid_password", message: "رمز عبور باید بین ۸ تا ۱۲۸ کاراکتر باشد." }, 400);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const subject = `register:${phone}`;
  if (await isRateLimited(env, subject, ip)) return json({ ok: false, error: "rate_limited", message: "تلاش‌های ثبت‌نام بیش از حد مجاز است. ۱۵ دقیقه دیگر دوباره تلاش کنید." }, 429);
  const existing = await env.DB.prepare("SELECT id FROM customers WHERE phone = ?").bind(phone).first();
  if (existing) {
    await recordFailure(env, subject, ip);
    return json({ ok: false, error: "account_exists", message: "برای این شماره قبلاً حساب ساخته شده است." }, 409);
  }
  const id = crypto.randomUUID();
  const hash = await passwordHash(body.password);
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO customers (id, phone, password_hash, full_name, email, address, phone_verified) VALUES (?, ?, ?, ?, ?, ?, 0)")
        .bind(id, phone, hash, fullName, typeof body.email === "string" ? body.email.trim().slice(0, 254) || null : null, typeof body.address === "string" ? body.address.trim().slice(0, 1000) || null : null),
      env.DB.prepare("INSERT INTO notifications (id, audience, title, body) VALUES (?, 'admin', ?, ?)")
        .bind(crypto.randomUUID(), "مشتری جدید", `ثبت‌نام مشتری جدید: ${fullName} - ${phone}`),
      env.DB.prepare("INSERT INTO audit_log (id, actor_id, actor_role, action, entity_type, entity_id) VALUES (?, ?, 'customer', 'customer_registered', 'customer', ?)")
        .bind(crypto.randomUUID(), id, id),
    ]);
  } catch (error) {
    if (String(error).includes("UNIQUE")) return json({ ok: false, error: "account_exists", message: "برای این شماره قبلاً حساب ساخته شده است." }, 409);
    throw error;
  }
  const session = await issueSession(env, id, "customer");
  return json({ ok: true, token: session.token, expiresAt: session.expiresAt, user: { id, phone, fullName, role: "customer", phoneVerified: false } }, 201);
}
async function handleLogin(request, env, userType) {
  const body = await readBody(request);
  let phone;
  try { phone = normalizePhone(body.phone); } catch { return json({ ok: false, error: "invalid_phone", message: "شماره موبایل معتبر نیست." }, 400); }
  if (!validPassword(body.password)) return json({ ok: false, error: "invalid_credentials", message: "شماره موبایل یا رمز عبور اشتباه است." }, 401);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const subject = `${userType}:${phone}`;
  if (await isRateLimited(env, subject, ip)) return json({ ok: false, error: "rate_limited", message: "تلاش‌های ورود بیش از حد مجاز است. ۱۵ دقیقه دیگر دوباره تلاش کنید." }, 429);
  const table = userType === "admin" ? "admins" : "customers";
  const selectedFields = userType === "admin" ? "id, phone, password_hash, full_name, is_active, role, is_owner" : "id, phone, password_hash, full_name, is_active";
  const user = await env.DB.prepare(`SELECT ${selectedFields} FROM ${table} WHERE phone = ?`).bind(phone).first();
  const valid = user && user.is_active && await verifyPassword(body.password, user.password_hash);
  if (!valid) {
    await recordFailure(env, subject, ip);
    return json({ ok: false, error: "invalid_credentials", message: "شماره موبایل یا رمز عبور اشتباه است." }, 401);
  }
  const session = await issueSession(env, user.id, userType);
  await env.DB.prepare("INSERT INTO audit_log (id, actor_id, actor_role, action, entity_type, entity_id) VALUES (?, ?, ?, 'login', ?, ?)")
    .bind(crypto.randomUUID(), user.id, userType, userType, user.id).run();
  return json({ ok: true, token: session.token, expiresAt: session.expiresAt, user: { id: user.id, phone: user.phone, fullName: user.full_name, role: userType, ...(userType === "customer" ? { phoneVerified: false } : { adminRole: user.role, isOwner: Boolean(user.is_owner) }) } });
}
async function handleBootstrapStatus(env) {
  const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM admins").first();
  return json({ ok: true, available: Boolean(env.ADMIN_BOOTSTRAP_KEY) && Number(count?.total || 0) === 0 });
}
async function handleBootstrap(request, env) {
  if (!env.ADMIN_BOOTSTRAP_KEY) return json({ ok: false, error: "bootstrap_not_configured", message: "راه‌اندازی اولیه مدیر هنوز توسط مالک سامانه تنظیم نشده است." }, 503);
  const provided = request.headers.get("x-bootstrap-key") || "";
  const suppliedHash = await sha256(provided);
  const expectedHash = await sha256(env.ADMIN_BOOTSTRAP_KEY);
  if (!constantTimeEqual(suppliedHash, expectedHash)) return json({ ok: false, error: "unauthorized", message: "مجوز راه‌اندازی معتبر نیست." }, 401);
  const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM admins").first();
  if (Number(count?.total || 0) > 0) return json({ ok: false, error: "bootstrap_closed", message: "مدیر اولیه قبلاً ایجاد شده است." }, 409);
  const body = await readBody(request);
  let phone;
  try { phone = normalizePhone(body.phone); } catch { return json({ ok: false, error: "invalid_phone", message: "شماره موبایل معتبر نیست." }, 400); }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (fullName.length < 2 || fullName.length > 100 || !validPassword(body.password)) return json({ ok: false, error: "invalid_input", message: "نام یا رمز عبور معتبر نیست." }, 400);
  const id = crypto.randomUUID();
  const hash = await passwordHash(body.password);
  const inserted = await env.DB.prepare("INSERT INTO admins (id, phone, password_hash, full_name, role, is_owner) SELECT ?, ?, ?, ?, 'admin', 1 WHERE NOT EXISTS (SELECT 1 FROM admins)").bind(id, phone, hash, fullName).run();
  if (Number(inserted.meta?.changes || 0) !== 1) return json({ ok: false, error: "bootstrap_closed", message: "مدیر اولیه قبلاً ایجاد شده است." }, 409);
  await env.DB.prepare("INSERT INTO audit_log (id, actor_id, actor_role, action, entity_type, entity_id) VALUES (?, ?, 'system', 'admin_bootstrapped', 'admin', ?)").bind(crypto.randomUUID(), id, id).run();
  const session = await issueSession(env, id, "admin");
  return json({ ok: true, token: session.token, expiresAt: session.expiresAt, user: { id, phone, fullName, role: "admin", adminRole: "admin", isOwner: true } }, 201);
}

async function handleCreateAdmin(request, env) {
  const auth = await authenticate(request, env);
  if (!auth || auth.user.role !== "admin" || !auth.user.isOwner) return json({ ok: false, error: "forbidden", message: "فقط مدیر اصلی اجازه ایجاد مدیر جدید را دارد." }, 403);
  const body = await readBody(request);
  let phone;
  try { phone = normalizePhone(body.phone); } catch { return json({ ok: false, error: "invalid_phone", message: "شماره موبایل معتبر نیست." }, 400); }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (fullName.length < 2 || fullName.length > 100 || !validPassword(body.password)) return json({ ok: false, error: "invalid_input", message: "نام یا رمز عبور معتبر نیست." }, 400);
  const id = crypto.randomUUID();
  try {
    await env.DB.prepare("INSERT INTO admins (id, phone, password_hash, full_name, role, is_owner) VALUES (?, ?, ?, ?, 'manager', 0)").bind(id, phone, await passwordHash(body.password), fullName).run();
  } catch (error) {
    if (String(error).includes("UNIQUE")) return json({ ok: false, error: "account_exists", message: "برای این شماره قبلاً حساب مدیریتی ساخته شده است." }, 409);
    throw error;
  }
  await env.DB.prepare("INSERT INTO audit_log (id, actor_id, actor_role, action, entity_type, entity_id) VALUES (?, ?, 'admin', 'admin_created', 'admin', ?)").bind(crypto.randomUUID(), auth.user.id, id).run();
  return json({ ok: true, admin: { id, phone, fullName, role: "manager", isOwner: false } }, 201);
}
async function handleTransferOwnership(request, env) {
  const auth = await authenticate(request, env);
  if (!auth || auth.user.role !== "admin" || !auth.user.isOwner) return json({ ok: false, error: "forbidden", message: "فقط مدیر اصلی اجازه انتقال مالکیت را دارد." }, 403);
  const body = await readBody(request);
  const current = await env.DB.prepare("SELECT password_hash FROM admins WHERE id = ? AND is_owner = 1 AND is_active = 1").bind(auth.user.id).first();
  if (!current || typeof body.password !== "string" || !(await verifyPassword(body.password, current.password_hash))) return json({ ok: false, error: "invalid_credentials", message: "رمز عبور مدیر اصلی صحیح نیست." }, 401);
  let phone;
  try { phone = normalizePhone(body.targetPhone); } catch { return json({ ok: false, error: "invalid_phone", message: "شماره مدیر جدید معتبر نیست." }, 400); }
  const target = await env.DB.prepare("SELECT id FROM admins WHERE phone = ? AND is_active = 1 AND id <> ?").bind(phone, auth.user.id).first();
  if (!target) return json({ ok: false, error: "target_not_found", message: "حساب مدیر فعال دیگری با این شماره پیدا نشد." }, 404);
  await env.DB.batch([
    env.DB.prepare("UPDATE admins SET is_owner = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND is_owner = 1").bind(auth.user.id),
    env.DB.prepare("UPDATE admins SET is_owner = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(target.id),
    env.DB.prepare("UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE user_type = 'admin' AND user_id = ? AND revoked_at IS NULL").bind(auth.user.id),
    env.DB.prepare("INSERT INTO audit_log (id, actor_id, actor_role, action, entity_type, entity_id, details_json) VALUES (?, ?, 'admin', 'ownership_transferred', 'admin', ?, ?)").bind(crypto.randomUUID(), auth.user.id, target.id, JSON.stringify({from:auth.user.id,to:target.id}))
  ]);
  return json({ ok: true, message: "مالکیت سامانه منتقل شد. مدیر قبلی از حساب خارج شد." });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const headers = {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin || "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type,authorization,x-bootstrap-key",
      "access-control-max-age": "86400",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      vary: "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    try {
      if (url.pathname === "/v1/health" && request.method === "GET") {
        const migration = await env.DB.prepare("SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1").first();
        return json({ ok: true, service: "iran-saghf-api", apiVersion: 1, schemaVersion: migration?.version || null }, 200, headers);
      }
      if (url.pathname === "/v1/auth/customer/register" && request.method === "POST") return addHeaders(await handleRegister(request, env), headers);
      if (url.pathname === "/v1/auth/customer/login" && request.method === "POST") return addHeaders(await handleLogin(request, env, "customer"), headers);
      if (url.pathname === "/v1/auth/admin/login" && request.method === "POST") return addHeaders(await handleLogin(request, env, "admin"), headers);
      if (url.pathname === "/v1/auth/admin/create" && request.method === "POST") return addHeaders(await handleCreateAdmin(request, env), headers);
      if (url.pathname === "/v1/auth/admin/transfer-ownership" && request.method === "POST") return addHeaders(await handleTransferOwnership(request, env), headers);
      if (url.pathname === "/v1/auth/admin/bootstrap-status" && request.method === "GET") return addHeaders(await handleBootstrapStatus(env), headers);
      if (url.pathname === "/v1/auth/admin/bootstrap" && request.method === "POST") return addHeaders(await handleBootstrap(request, env), headers);
      if (url.pathname === "/v1/auth/me" && request.method === "GET") {
        const auth = await authenticate(request, env);
        return auth ? json({ ok: true, user: auth.user }, 200, headers) : json({ ok: false, error: "unauthorized" }, 401, headers);
      }
      if (url.pathname === "/v1/auth/logout" && request.method === "POST") {
        const auth = await authenticate(request, env);
        if (!auth) return json({ ok: false, error: "unauthorized" }, 401, headers);
        await env.DB.prepare("UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE id = ?").bind(auth.sessionId).run();
        return json({ ok: true }, 200, headers);
      }
      return json({ ok: false, error: "not_found", message: "مسیر درخواستی وجود ندارد." }, 404, headers);
    } catch (error) {
      console.error("[iran-saghf-api] request failed", {
        method: request.method,
        path: url.pathname,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      return json({ ok: false, error: "server_error", message: "انجام درخواست ممکن نشد." }, 500, headers);
    }
  },
};

// Authentication hash serialization uses the PBKDF2 delimiter format expected by verification.
