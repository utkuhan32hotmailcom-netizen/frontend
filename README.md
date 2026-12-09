# Kampüs Etkinlikleri

Utku Erdoğan · 2311012074

Aynı repoda iki ayrı program:

| Klasör | Ne | Adres |
| --- | --- | --- |
| [`backend/`](backend/README.md) | Node + Express + MongoDB REST API (JWT ile giriş) | http://localhost:3000 |
| [`frontend/`](frontend/README.md) | React + Vite arayüzü (Axios ile API'ye bağlı) | http://localhost:5173 |

## Temiz klonda çalıştırma

İki terminal gerekir; biri kapalıysa hiçbir şey çalışmaz.

```bash
# Terminal 1 — backend
cd backend
npm install
cp .env.example .env     # MONGODB_URI, JWT_SECRET, STUDENT_NO, CORS_ORIGIN'i doldur
npm run seed
npm run dev

# Terminal 2 — frontend
cd frontend
npm install
cp .env.example .env     # VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

Windows'ta `cp` yerine `copy` kullanın.

`.env` dosyaları repoya girmez; her klasörde değişken adlarını gösteren `.env.example` vardır.

| Dosya | Değişken | Örnek |
| --- | --- | --- |
| `frontend/.env` | `VITE_API_BASE_URL` | `http://localhost:3000` |
| `backend/.env` | `CORS_ORIGIN` | `http://localhost:5173` |
