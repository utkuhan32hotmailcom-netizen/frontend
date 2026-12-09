import type { CampusEvent, Category, EventPayload } from "../types/campus-event";
import { api } from "./client";

// Component'ler Axios'u doğrudan çağırmaz; bu fonksiyonları kullanır.
// Her biri yanıtın yalnızca data kısmını döndürür.

export interface EventQuery {
  search?: string;
  category?: Category | "";
}

/** GET /events  (?search=atölye&category=Seminer) — süzmeyi backend yapar. */
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  // Boş değerler parametre olarak gönderilmez (undefined olan parametreyi axios atlar).
  const params = {
    search: query.search || undefined,
    category: query.category || undefined,
  };
  const { data } = await api.get<CampusEvent[]>("/events", { params });
  return data;
}

/** GET /events/upcoming — bugün ve sonrası, en yakın önce. */
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const { data } = await api.get<CampusEvent[]>("/events/upcoming");
  return data;
}

/** GET /events/:id */
export async function getEventById(id: string): Promise<CampusEvent> {
  const { data } = await api.get<CampusEvent>(`/events/${encodeURIComponent(id)}`);
  return data;
}

/** POST /events — token gerekir; owner'ı backend token'dan koyar. */
export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const { data } = await api.post<CampusEvent>("/events", payload);
  return data;
}

/** PATCH /events/:id — yalnızca sahibi (yoksa 403). */
export async function updateEvent(id: string, payload: EventPayload): Promise<CampusEvent> {
  const { data } = await api.patch<CampusEvent>(`/events/${encodeURIComponent(id)}`, payload);
  return data;
}

/** DELETE /events/:id — 204, gövde yok. */
export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${encodeURIComponent(id)}`);
}
