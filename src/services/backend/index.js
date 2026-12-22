import * as SecureStore from "expo-secure-store";
import { cloudflareProvider } from "./providers/cloudflare";
import { compatibleRestProvider } from "./providers/compatibleRest";
import { localProvider } from "./providers/local";

const CONFIG_KEY = "iran-saghf.backend-config.v1";
const providers = {
  local: localProvider,
  cloudflare: cloudflareProvider,
  "compatible-rest": compatibleRestProvider,
};

function normalizeBaseUrl(value) {
  let url = String(value || "").trim();
  while (url.endsWith("/")) url = url.slice(0, -1);
  return url;
}

export function getAvailableBackendProviders() {
  return Object.values(providers).map(({ id, label }) => ({ id, label }));
}

export async function getBackendConfig() {
  const raw = await SecureStore.getItemAsync(CONFIG_KEY);
  if (!raw) return { provider: "local", baseUrl: "" };
  try {
    const saved = JSON.parse(raw);
    if (!providers[saved.provider]) return { provider: "local", baseUrl: "" };
    return { provider: saved.provider, baseUrl: normalizeBaseUrl(saved.baseUrl) };
  } catch {
    return { provider: "local", baseUrl: "" };
  }
}

export async function testBackendConfig(config) {
  const provider = providers[config?.provider];
  if (!provider) throw new Error("سرویس انتخاب‌شده پشتیبانی نمی‌شود.");
  if (config.provider !== "local") {
    const baseUrl = normalizeBaseUrl(config.baseUrl);
    if (baseUrl.slice(0, 8).toLowerCase() !== "https://") {
      throw new Error("آدرس سرور باید با https:// شروع شود.");
    }
    return provider.testConnection({ baseUrl });
  }
  return provider.testConnection();
}

/**
 * Store a previously tested provider configuration.
 * Call only after the authenticated primary-admin flow has authorized the change.
 * This client-side check is not a substitute for server-side administrator authorization.
 */
export async function saveBackendConfig(config) {
  await testBackendConfig(config);
  const provider = providers[config.provider];
  const next = {
    provider: provider.id,
    baseUrl: config.provider === "local" ? "" : normalizeBaseUrl(config.baseUrl),
  };
  await SecureStore.setItemAsync(CONFIG_KEY, JSON.stringify(next));
  return next;
}

export async function backendRequest(path, options = {}) {
  const config = await getBackendConfig();
  const provider = providers[config.provider] || localProvider;
  if (provider.id === "local") {
    throw new Error("همگام‌سازی ابری فعال نیست؛ اطلاعات فعلاً فقط روی این دستگاه ذخیره می‌شوند.");
  }
  return provider.request({ ...options, baseUrl: config.baseUrl, path });
}
