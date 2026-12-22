export const localProvider = {
  id: "local",
  label: "ذخیره‌سازی محلی دستگاه",
  async testConnection() {
    return { ok: true, provider: "local", localOnly: true };
  },
  async request() {
    throw new Error("در حالت محلی، داده‌ها فقط روی همین دستگاه نگهداری می‌شوند.");
  },
};
