import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// Bu alanları istemci değiştiremez: MongoDB/Mongoose yönetir, owner ise token'dan gelir.
const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

// Geçersiz ya da olmayan id her yerde aynı 404'ü döner.
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// Schema kuralına uymayan (ValidationError) ya da tipe çevrilemeyen (CastError,
// örn. yanlış biçimli tarih) veri istemci hatasıdır → 400.
function isClientError(err) {
  return err.name === "ValidationError" || err.name === "CastError";
}

// GET /events  (?category=Atölye ve/veya ?search=atölye ile süzülür)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    // typeof kontrolü: ?category=a&category=b dizi gelir; o durumda yok sayılır.
    if (typeof category === "string" && category) filter.category = category;
    if (typeof search === "string" && search) {
      // ( * ? gibi işaretler regex'i bozmasın: önlerine \ koyup harf olarak aranır.
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" }; // büyük/küçük harf fark etmez
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming — bugün ve sonrası, en yakın önce.
// date veritabanında Date olduğu için $gte ve sort tarihi tarih olarak karşılaştırır.
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    // Biçimi yanlış id ("yok") CastError'a gitmeden 404 döner.
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// Sahiplik: owner bir ObjectId nesnesi, req.user.id bir metin.
// === ile doğrudan karşılaştırılırsa her zaman "farklı" çıkar; önce metne çevrilir.
function isOwner(event, userId) {
  return event.owner?.toString() === userId;
}

function forbidden(res) {
  return res.status(403).json({ error: { message: "You are not the owner of this event" } });
}

// POST /events — doğrulamayı schema yapar, burada 400'e çevrilir.
export async function createEvent(req, res, next) {
  try {
    // Önce body, sonra owner: body'de sahte bir "owner" olsa bile token'daki kazanır.
    const event = await Event.create({ ...(req.body ?? {}), owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (isClientError(err)) {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH /events/:id — sadece gönderilen alanlar değişir, sadece sahibi değiştirebilir.
// Sıra: bul → yoksa 404 → sahibi değilse 403 → gövdeyi kontrol et → güncelle.
export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    // Önce bul, sonra değiştir: değiştirmeden önce "bu kimin?" sorusu sorulur.
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res); // olmayan şey için "yetkin yok" denmez
    if (!isOwner(event, req.user.id)) return forbidden(res);

    const body = req.body ?? {};
    // Dizi ya da "$set" gibi işleçler gövde olarak kabul edilmez: sadece alan: değer.
    if (Array.isArray(body) || Object.keys(body).some((k) => k.startsWith("$"))) {
      return res.status(400).json({ error: { message: "Invalid body" } });
    }
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }

    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res
        .status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    // save() schema kurallarının hepsini (enum, minlength, tarih...) yeniden çalıştırır.
    event.set(body);
    await event.save();
    res.json(event);
  } catch (err) {
    if (isClientError(err)) {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id — silindi: 204, gövde yok. Sadece sahibi silebilir.
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res); // aynı id'yi ikinci kez silmek de buraya düşer
    if (!isOwner(event, req.user.id)) return forbidden(res);
    await event.deleteOne();
    res.status(204).end(); // 204 yanıtının gövdesi olmaz; res.json yazılmaz
  } catch (err) {
    next(err);
  }
}
