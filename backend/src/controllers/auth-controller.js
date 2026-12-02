import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user-model.js";

// Hash maliyeti: büyüdükçe hash yavaşlar, parola tahmini zorlaşır. 10 yeterli.
const SALT_ROUNDS = 10;

// Login'de "kullanıcı yok" ve "parola yanlış" aynı mesajı alır;
// yoksa saldırgan hangi e-postanın kayıtlı olduğunu öğrenir.
const GIRIS_HATASI = "Invalid email or password";

// Kullanıcı yokken de bir compare yapılır; böylece yanıt süresi de
// "bu e-posta kayıtlı değil" diye ele vermez.
const SAHTE_HASH = bcrypt.hashSync("zamanlama-icin-sahte-parola", SALT_ROUNDS);

function hata(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// Boş olmayan metin mi? (sayı, dizi, null, "   " geçmez)
function doluMetin(value) {
  return typeof value === "string" && value.trim() !== "";
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!doluMetin(name) || !doluMetin(email) || !doluMetin(password)) {
      return hata(res, 400, "name, email and password are required");
    }
    if (password.length < 6) {
      return hata(res, 400, "Password must be at least 6 characters");
    }

    const temizEmail = normalizeEmail(email);
    // Aynı e-posta ikinci kez: istek bozuk değil, mevcut veriyle çakışıyor → 409.
    if (await User.findOne({ email: temizEmail })) {
      return hata(res, 409, "Email is already registered");
    }

    // hash Promise döner: await olmazsa veritabanına hash değil Promise yazılır.
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email: temizEmail, passwordHash });

    // toJSON passwordHash'i siler: yanıtta sadece _id, name, email (ve zamanlar).
    res.status(201).json(user);
  } catch (err) {
    // İki istek aynı anda gelirse findOne ikisini de kaçırabilir; unique index yakalar.
    if (err.code === 11000) return hata(res, 409, "Email is already registered");
    if (err.name === "ValidationError") return hata(res, 400, err.message);
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (!doluMetin(email) || !doluMetin(password)) {
      return hata(res, 400, "email and password are required");
    }

    const user = await User.findOne({ email: normalizeEmail(email) });
    // Hash'ler === ile karşılaştırılmaz (salt yüzünden her hash farklı); compare yapar.
    const dogru = await bcrypt.compare(password, user ? user.passwordHash : SAHTE_HASH);
    if (!user || !dogru) return hata(res, 401, GIRIS_HATASI);

    // Token'a sadece kullanıcının _id'si girer (sub). Payload herkesçe okunur: parola koyulmaz.
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me — önce requireAuth çalışır, req.user.id doludur.
export async function me(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.user.id)) return hata(res, 401, "User not found");
    const user = await User.findById(req.user.id);
    // Token geçerli ama kullanıcı silinmiş olabilir.
    if (!user) return hata(res, 401, "User not found");
    res.json(user);
  } catch (err) {
    next(err);
  }
}
