import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

// Token ve CORS ayarları yoksa sunucu hiç açılmaz: unutulursa hemen fark edilir.
// Koda yedek değer yazılmaz. (CORS_ORIGIN boş kalsaydı cors her siteye izin verirdi.)
for (const ad of ["JWT_SECRET", "JWT_EXPIRES_IN", "CORS_ORIGIN"]) {
  if (!process.env[ad]) {
    console.error(`${ad} tanımlı değil (.env dosyasına ekleyin)`);
    process.exit(1);
  }
}

// Önce veritabanı, sonra sunucu.
try {
  await connectDatabase();
  app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
