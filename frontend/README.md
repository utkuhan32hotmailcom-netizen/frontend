# Kampüs Etkinlikleri — Frontend (Sprint 11)

Utku Erdoğan · 2311012074

React + Vite arayüzü. Sahte veri yok: liste, detay, kayıt, giriş, ekleme, düzenleme ve silme
`backend/` klasöründeki kendi API'mizle (Axios) çalışır.

## Kurulum

Backend ayrı bir terminalde açık olmalı (`backend` klasöründe `npm run dev`).

```bash
cd frontend
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev             # http://localhost:5173
npm run build           # tsc + üretim derlemesi
```

| Değişken | Anlamı |
| --- | --- |
| `VITE_API_BASE_URL` | Backend adresi, örn. `http://localhost:3000` (sonunda `/` yok) |

API adresi yalnızca `.env`'den okunur (`import.meta.env.VITE_API_BASE_URL`); kodda sabit adres
ya da yedek değer yoktur. `.env` değişince Vite'ı durdurup yeniden başlatın.

## Route listesi

| Adres | Sayfa | Giriş gerekir mi? |
| --- | --- | --- |
| `/` | HomePage — yaklaşanlar (`GET /events/upcoming`) | hayır |
| `/events` | EventsPage — liste, arama, kategori (`GET /events?search=&category=`) | hayır |
| `/events/:id` | EventDetailPage (`GET /events/:id`) | hayır |
| `/login` | LoginPage (`POST /auth/login`) | hayır |
| `/register` | RegisterPage (`POST /auth/register`) | hayır |
| `/forgot-password` | ForgotPasswordPage (demo) | hayır |
| `/admin` | AdminPage — yönetim tablosu, sil (`DELETE /events/:id`) | evet |
| `/admin/new` | AddEventPage (`POST /events`) | evet |
| `/admin/:id/edit` | EditEventPage (`PATCH /events/:id`) | evet |
| `*` | NotFoundPage | hayır |

## Nasıl çalışıyor

- **`src/api/client.ts`**: tek Axios istemcisi. `baseURL` `.env`'den gelir; request interceptor
  localStorage'daki token'ı `Authorization: Bearer <token>` olarak ekler. `getErrorMessage` hatayı
  tek cümleye çevirir: yanıt yok → "Sunucuya ulaşılamadı.", 401, 403, 404, diğerlerinde backend'in mesajı.
- **`src/api/event-service.ts`, `auth-service.ts`**: component'ler Axios'u doğrudan çağırmaz.
- **`AuthContext`**: `user`, `loading`, `login`, `logout`. Token localStorage'da durur; sayfa
  yenilenince `GET /auth/me` ile kullanıcı geri yüklenir, 401 gelirse token silinir.
- **`EventsContext`**: liste API'den gelir; ekleme, güncelleme ve silmede önce API, sonra state
  (backend'in yanıtı yazılır). Liste sayfa yenilenmeden güncellenir.
- **Üç durum**: her istekte "Yükleniyor…", hata mesajı (`role="alert"`) ya da veri / "Henüz etkinlik yok.".
- **Korumalı sayfalar**: `ProtectedRoute` token kontrolünü bekler; giriş yoksa `/login`'e gönderir.
- **Sahiplik**: Düzenle, Sil ve "Bu etkinliği güncelle" yalnızca `owner === user._id` ise görünür.
  Asıl kontrol backend'dedir (403).
- **Tarih**: API `GG-AA-YYYY`, tarih kutusu `YYYY-AA-GG` ister; `utils/format-date.ts` çevirir.
- **Çift gönderim**: istek sürerken gönder düğmesi kilitli ("Gönderiliyor…", "Giriş yapılıyor…").
