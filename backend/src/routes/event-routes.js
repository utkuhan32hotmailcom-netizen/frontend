import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from "../controllers/event-controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Okuma serbest (token istemez); yazma (POST, PATCH, DELETE) önce requireAuth'tan geçer.

// app.js'te app.use("/events", ...) dediğimiz için burada "/" aslında /events demek.
router.get("/", getEvents);
// Sabit adres /:id'den ÖNCE: Express yukarıdan aşağı dener, yoksa "upcoming" id sanılır → 404.
router.get("/upcoming", getUpcomingEvents);
router.get("/:id", getEventById);
router.post("/", requireAuth, createEvent);
router.patch("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);

export default router;
