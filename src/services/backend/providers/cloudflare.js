const joinUrl = (baseUrl, path) => `${baseUrl.replace(/\\/+$/, "")}/${path.replace(/^\\/+/, "")}`;

export const cloudflareProvider = {
  id: "cloudflare",
  label: "Cloudflare",
  async testConnection({ baseUrl }) {
    const response = await fetch(joinUrl(baseUrl, "v1/health"), {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`پاسخ سرور Cloudflare نامعتبر است (${response.status}).`);
    const payload = await response.json();
    if (payload?.ok !== true) throw new Error("سرور پاسخ سلامت معتبر برنگرداند.");
    return { ok: true, provider: "cloudflare", server: payload };
  },
  async request({ baseUrl, path, method = "GET", body, token }) {
    const response = await fetch(joinUrl(baseUrl, path), {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) throw new Error(payload?.message || `خطای سرور (${response.status}).`);
    return payload;
  },
};
