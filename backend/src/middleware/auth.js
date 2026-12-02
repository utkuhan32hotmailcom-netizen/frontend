import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// İstemci başlığı şöyle gönderir:  Authorization: Bearer eyJhbGciOi...
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Authentication required");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) return unauthorized(res, "Authentication required");

  let payload;
  try {
    // decode değil verify: imzayı ve süreyi kontrol eder.
    // Bozuk, başka secret'la imzalanmış ya da süresi dolmuş token burada hata fırlatır.
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return unauthorized(res, "Invalid or expired token");
  }

  if (typeof payload.sub !== "string") return unauthorized(res, "Invalid or expired token");

  req.user = { id: payload.sub };
  // next() try'ın dışında: rotadaki bir hata yanlışlıkla 401'e dönüşmesin.
  next();
}
