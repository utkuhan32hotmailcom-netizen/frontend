import axios from "axios";

// Bütün istekler bu tek istemciden geçer: adres ve token burada bir kez ayarlanır.

/** localStorage'da token'ın tutulduğu anahtar. */
export const TOKEN_KEY = "token";

// Adres yalnızca .env'den gelir; kodda sabit adres ya da yedek değer yok.
const baseURL = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({ baseURL });

// Request interceptor: her istekten hemen önce çalışır (backend'deki middleware'in karşılığı).
api.interceptors.request.use((config) => {
  if (!baseURL) {
    // .env unutulursa istek index.html'e gitmesin; ekranda anlaşılır bir mesaj çıksın.
    throw new Error("API adresi ayarlanmamış: frontend/.env içine VITE_API_BASE_URL yazın.");
  }
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Hatanın HTTP durum kodu; yanıt hiç gelmediyse undefined. */
export function getStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

/** Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir. */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    // response yoksa sunucuya hiç ulaşılamamıştır (backend kapalı, CORS, ağ yok).
    if (!err.response) return "Sunucuya ulaşılamadı.";

    const { status, data } = err.response;
    if (status === 401) return "Giriş yapmalısınız.";
    if (status === 403) return "Bu etkinlik size ait değil.";
    if (status === 404) return "Kayıt bulunamadı.";

    // Diğerleri: backend'in { error: { message } } metni.
    const message = (data as { error?: { message?: unknown } } | undefined)?.error?.message;
    if (typeof message === "string" && message) return message;
    return "Beklenmeyen bir hata oluştu.";
  }
  if (err instanceof Error) return err.message;
  return "Beklenmeyen bir hata oluştu.";
}
