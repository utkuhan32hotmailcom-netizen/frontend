export const CATEGORIES = ["Seminer", "Atölye", "Söyleşi", "Yarışma"] as const;

export type Category = (typeof CATEGORIES)[number];

/** API'den gelen etkinlik (GET /events, /events/:id ...). */
export interface CampusEvent {
  _id: string; // MongoDB kimliği: id değil _id
  title: string;
  category: Category;
  date: string; // API biçimi: "15-10-2026" (GG-AA-YYYY)
  time: string; // "14:00"
  location: string;
  capacity: number;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  createdAt?: string;
  updatedAt?: string;
}

/** POST /events ve PATCH /events/:id gövdesi. owner yok: backend token'dan belirler. */
export interface EventPayload {
  title: string;
  category: Category;
  date: string; // "15-10-2026"
  time: string;
  location: string;
  capacity: number;
  description: string;
}

/** Formun tuttuğu değerler: kontenjan ve kategori metin, tarih input'un biçiminde ("2026-10-15"). */
export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

/** Her alan için en fazla bir hata mesajı. */
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
