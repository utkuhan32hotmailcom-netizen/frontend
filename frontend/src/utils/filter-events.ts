import type { CampusEvent } from "../types/campus-event";
import { apiToInputDate } from "./format-date";

// Arama ve kategori süzmesi artık backend'de (GET /events?search=&category=).

export function findEventById(events: CampusEvent[], id: string): CampusEvent | undefined {
  return events.find((event) => event._id === id);
}

/** Tarihe (sonra saate) göre artan sıralı yeni dizi döndürür. */
export function sortByDate(events: CampusEvent[]): CampusEvent[] {
  // "15-10-2026" metin olarak sıralanmaz; önce "2026-10-15" biçimine çevrilir.
  const key = (e: CampusEvent) => `${apiToInputDate(e.date)} ${e.time}`;
  return [...events].sort((a, b) => key(a).localeCompare(key(b)));
}
