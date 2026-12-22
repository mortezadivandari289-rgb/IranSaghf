function trimEnd(value) {
  let result = value;
  while (result.endsWith("/")) result = result.slice(0, -1);
  return result;
}

function trimStart(value) {
  let result = value;
  while (result.startsWith("/")) result = result.slice(1);
  return result;
}

const joinUrl = (baseUrl, path) => `${trimEnd(baseUrl)}/${trimStart(path)}`;

export const compatibleRestProvider = {
  id: "compatible-rest",
  label: "سرور جایگزین (سازگار با API ایران سقف)",
  async testConnection({ baseUrl }) {
    const response = await fetch(joinUrl(baseUrl, "v1/health"), {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`پاسخ سرور جایگزین نامعتبر است (${response.status}).`);
    const payload = await response.json();
    if (payload?.ok !== true || payload?.apiVersion !== 1) {
      throw new Error("این سرور با قرارداد API ایران سقف سازگار نیست.");
    }
    return { ok: true, provider: "compatible-rest", server: payload };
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
