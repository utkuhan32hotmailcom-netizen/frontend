const AYLAR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

// API tarihi "15-10-2026" (GG-AA-YYYY) verir ve öyle bekler.
// <input type="date"> ise "2026-10-15" (YYYY-AA-GG) ister.

/** API → tarih kutusu: "15-10-2026" -> "2026-10-15". Düzenleme formunu doldururken. */
export function apiToInputDate(date: string): string {
  const [day, month, year] = date.split("-");
  if (!day || !month || !year) return "";
  return `${year}-${month}-${day}`;
}

/** Tarih kutusu → API: "2026-10-15" -> "15-10-2026". API'ye gönderirken. */
export function inputToApiDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!day || !month || !year) return "";
  return `${day}-${month}-${year}`;
}

/** "15-10-2026" -> "15 Ekim 2026". Saat dilimi sorunu olmasın diye Date kullanılmaz. */
export function formatDate(date: string): string {
  const [day, month, year] = date.split("-").map(Number);
  if (!year || !month || !day || month > 12) return date;
  return `${day} ${AYLAR[month - 1]} ${year}`;
}

/** "15-10-2026", "14:00" -> "15 Ekim 2026, 14:00" */
export function formatDateTime(date: string, time: string): string {
  return time ? `${formatDate(date)}, ${time}` : formatDate(date);
}
