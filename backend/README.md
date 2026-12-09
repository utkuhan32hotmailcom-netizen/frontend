# Kampüs Etkinlikleri — Backend (Sprint 11)

Utku Erdoğan · 2311012074

Etkinlikleri JSON olarak veren Node + Express REST API. Veri MongoDB'de (Mongoose) tutulur; sunucu kapanıp açılınca kayıtlar kaybolmaz. Etkinlikler oluşturulur, okunur, güncellenir, silinir ve aranır (tam CRUD).

Sprint 10: kullanıcı kaydolur, giriş yapar ve JWT token alır. Etkinlik okumak serbesttir; oluşturmak, güncellemek ve silmek token ister. Bir etkinliği yalnızca sahibi (`owner`) değiştirebilir.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env     # sonra .env içindeki STUDENT_NO, MONGODB_URI ve JWT_SECRET'ı doldur (Windows: copy .env.example .env)
npm run seed             # 1 seed kullanıcısı + 6 örnek etkinlik (her çalıştırmada yine aynı; 3'ü geçmiş tarihli)
npm run dev              # http://localhost:3000
```

`.env` GitHub'a gönderilmez; gerçek bağlantı adresi (şifre) ve `JWT_SECRET` sadece orada durur. `JWT_SECRET`, `JWT_EXPIRES_IN` ya da `CORS_ORIGIN` yoksa sunucu açılmaz; kodda yedek değer yoktur.

**CORS (Sprint 11):** `app.js` içinde `cors({ origin: process.env.CORS_ORIGIN })`. Tarayıcı yalnızca bu adresten gelen isteklere izin verir; başka bir siteden gelen istek konsolda "blocked by CORS policy" hatası alır. Adres harfi harfine eşleşmeli: `http://localhost:5173` ile `http://127.0.0.1:5173` farklıdır. Postman ve Newman tarayıcı olmadığı için CORS'tan etkilenmez.

Rastgele bir secret üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
 Port `.env` içindeki `PORT` değişkeninden okunur (yoksa 3000).

| Değişken | Anlamı |
| --- | --- |
| `PORT` | Sunucunun dinleyeceği port (varsayılan 3000) |
| `STUDENT_NO` | `/health` yanıtındaki öğrenci numarası |
| `MONGODB_URI` | MongoDB bağlantı adresi (Atlas: `mongodb+srv://...mongodb.net/kampus`) |
| `JWT_SECRET` | Token'ları imzalayan gizli anahtar (uzun, rastgele) |
| `JWT_EXPIRES_IN` | Token'ın geçerlilik süresi (`1h` = 1 saat) |
| `CORS_ORIGIN` | Tarayıcıdan istek atmasına izin verilen tek adres: frontend (`http://localhost:5173`, sonunda `/` yok) |

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarı | Hata | Durum |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| POST | `/auth/register` | Kayıt ol | 201 | 400, 409 | çalışıyor |
| POST | `/auth/login` | Giriş yap, token al | 200 | 400, 401 | çalışıyor |
| GET | `/auth/me` 🔒 | Token sahibini döndür | 200 | 401 | çalışıyor |
| GET | `/events` | Listeyi getir, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events?search=&category=` | Başlıkta ara (büyük/küçük harf fark etmez) ve/veya kategoriye göre süz | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, en yakın önce | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik | 200 | 404 | çalışıyor |
| POST | `/events` 🔒 | Yeni etkinlik (owner = token sahibi) | 201 | 400, 401 | çalışıyor |
| PATCH | `/events/:id` 🔒 | Sadece gönderilen alanları güncelle, güncel kaydı döndür (sadece sahibi) | 200 | 400, 401, 403, 404 | çalışıyor |
| DELETE | `/events/:id` 🔒 | Sil (sadece sahibi) | 204 (gövde yok) | 401, 403, 404 | çalışıyor |

🔒 = `Authorization: Bearer <token>` başlığı ister.

Status code'lar: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 401 kimlik yok/geçersiz · 403 sahibi değilsin · 404 bulunamadı · 409 e-posta zaten kayıtlı.

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

### Kimlik ve yetki (Sprint 10)

**Kayıt** `POST /auth/register`

```json
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
```

→ `201` `{ "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com", ... }`. Üç alan zorunlu, parola en az 6 karakter (yoksa `400`).
Aynı e-posta ikinci kez → `409` (büyük/küçük harf fark etmez). Parola bcrypt hash olarak (`passwordHash`) saklanır; hiçbir yanıtta görünmez.

**Giriş** `POST /auth/login`

```json
{ "email": "ayse@ornek.com", "password": "gizli123" }
```

→ `200` `{ "token": "eyJhbGciOi…", "user": { "_id": "…", "name": "Ayşe", "email": "…" } }`.
Yanlış parola ve olmayan e-posta aynı yanıtı alır: `401` `Invalid email or password`.
Token'ın payload'ında sadece kullanıcının `_id`'si (`sub`) ve süresi vardır.

**Token'ın gönderilmesi:** `Authorization: Bearer eyJhbGciOi...`
Token yok, `Bearer ` öneki yok, bozuk, başka secret'la imzalanmış ya da süresi dolmuşsa `401`.

**Sahiplik:** Her etkinliğin bir `owner`'ı vardır (kullanıcının `_id`'si). `owner` body'den değil token'dan gelir;
body'de gönderilen `owner` yok sayılır. PATCH'te `owner` değiştirilemez (`400`). Başkasının etkinliğini
güncellemek ya da silmek `403` döner. Sıra: önce `404` (etkinlik yoksa), sonra `403`.

### POST /events örnek gövde

```json
{
  "title": "Docker Atölyesi",
  "category": "Atölye",
  "date": "15-12-2026",
  "capacity": 30,
  "time": "14:00",
  "location": "Bilgisayar Laboratuvarı 1",
  "description": "Konteyner mantığı ve ilk imajını hazırlama."
}
```

Kurallar `src/models/event-model.js` içindeki schema'dadır: `title` (3–100 karakter), `category` (Seminer, Atölye, Söyleşi, Yarışma) ve `date` zorunludur. Kurala uymayan gövde `400` döner. Başarılı yanıtta MongoDB'nin verdiği `_id` ve `createdAt` bulunur.

### Tarih: GG-AA-YYYY

Tarih API'ye her yerde `"15-12-2026"` biçiminde gelir ve öyle döner. Veritabanında gerçek `Date` olarak durur (`src/utils/date.js`): metin olsaydı `"05-11-2026"` `"15-10-2026"`'dan küçük sayılır, Kasım Ekim'den önce sıralanırdı. `"2026-12-20"` gibi başka biçim ya da `"31-02-2026"` gibi olmayan gün `400` döner.

### PATCH /events/:id

Token gerekir ve yalnızca etkinliğin sahibi güncelleyebilir. Sadece gövdede gönderilen alanlar değişir; schema kuralları güncellemede de çalışır.

| Gövde | Sonuç |
| --- | --- |
| `{ "capacity": 55 }` | 200, sadece capacity değişti |
| `{}` | 400 `Body is empty` |
| `{ "category": "Parti" }` | 400 (kategori listede yok) |
| `{ "_id": "abc" }` | 400 `_id cannot be changed` (`createdAt`, `updatedAt`, `__v`, `owner` de) |
| olmayan ya da silinmiş id | 404 `Event not found` |

Geçersiz biçimdeki (`/events/yok`) ya da bulunamayan id'ler her endpoint'te `404` döner.

## Postman

`requests/kampus-api.json` dosyasını Postman'de **Import** ile içe aktar ve sırayla çalıştır (Runner). 41 istek içerir:

- Okuma: health, liste, tek etkinlik, 404'ler, arama, arama + kategori, yaklaşan etkinlikler (token'sız).
- Kayıt: A ve B kullanıcıları (201), aynı e-posta (409, büyük harfle de), eksik alan ve kısa parola (400).
- Giriş: A ve B (200), yanlış parola ve olmayan e-posta (401, aynı mesaj).
- `/auth/me`: token'la 200; token'sız, bozuk, `Bearer`'sız, başka secret'la imzalı, `alg: none` → 401.
- Etkinlik: token'sız POST/PATCH/DELETE 401; A oluşturur (body'deki sahte `owner` yok sayılır);
  B'nin PATCH ve DELETE'i 403; A'nın PATCH'leri 200/400/404, `owner` değiştirme 400; A siler 204, tekrar 404.

Kayıt isteği her çalıştırmada yeni e-postalar üretir; koleksiyon tekrar tekrar çalışabilir.
Giriş istekleri token'ı `tokenA` / `tokenB` collection değişkenlerine yazar; korumalı istekler
Authorization sekmesinde **Bearer Token** = `{{tokenA}}` (ya da `{{tokenB}}`) kullanır.
Oluştur isteği yeni kaydın `_id`'sini `newId`'ye yazar; seed verisi bozulmaz.

Ders collection'ı: `newman run https://webdersi.vercel.app/test.json` (backend açıkken).
Runner sonucu `requests/run-results.json` olarak dışa aktarılır.

## Klasör yapısı

```
backend/
  src/
    app.js  server.js  seed.js
    config/database.js
    utils/date.js
    middleware/auth.js
    models/event-model.js  user-model.js
    data/seed-events.js
    routes/event-routes.js  auth-routes.js
    controllers/event-controller.js  auth-controller.js
  requests/kampus-api.json  run-results.json
  .env.example  .gitignore  package.json  README.md
```
