import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

// Önce sil, sonra ekle: kaç kez çalışırsa çalışsın 1 kullanıcı + 6 etkinlik kalır.
// Kullanıcılar da silinir; yoksa ikinci çalıştırmada aynı e-posta unique hatası verir.
try {
  await connectDatabase();
  await Event.deleteMany({});
  await User.deleteMany({});

  // owner zorunlu: örnek etkinliklerin de bir sahibi olmalı.
  // Parolasını kimsenin bilmesi gerekmiyor; rastgele, ama veritabanında yine hash.
  const parola = crypto.randomBytes(16).toString("hex");
  const seedUser = await User.create({
    name: "Seed Kullanıcısı",
    email: "seed@kampus.local",
    passwordHash: await bcrypt.hash(parola, 10),
  });

  const created = await Event.insertMany(
    seedEvents.map((event) => ({ ...event, owner: seedUser._id }))
  );
  console.log(`1 kullanıcı ve ${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed başarısız: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
