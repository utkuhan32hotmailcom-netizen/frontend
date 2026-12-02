import mongoose from "mongoose";

// Kullanıcı. Düz parola hiçbir zaman yazılmaz; sadece bcrypt hash'i saklanır.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    // unique: aynı e-postayla ikinci hesap yok.
    // lowercase + trim: "Ayse@X.com " ile "ayse@x.com" aynı kişi sayılır.
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true, // createdAt ve updatedAt kendiliğinden
    // res.json(user) burayı çağırır: hash ve __v hiçbir yanıta sızmaz.
    // Böylece register, login, /me tek tek silmeyi unutamaz.
    toJSON: {
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Model adı "User" → MongoDB'de collection adı "users".
export const User = mongoose.model("User", userSchema);
