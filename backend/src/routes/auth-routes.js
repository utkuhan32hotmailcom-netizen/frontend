import { Router } from "express";
import { login, me, register } from "../controllers/auth-controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// app.js'te app.use("/auth", ...) dediğimiz için "/register" aslında /auth/register.
router.post("/register", register);
router.post("/login", login);
// Birden fazla fonksiyon sırayla çalışır: önce token kontrolü, sonra me.
router.get("/me", requireAuth, me);

export default router;
