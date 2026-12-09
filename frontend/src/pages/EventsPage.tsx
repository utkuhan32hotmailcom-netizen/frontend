import { useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";
import { getEvents } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent, Category } from "../types/campus-event";
import { sortByDate } from "../utils/filter-events";

interface SearchResult {
  key: string; // hangi arama için geldi: "atölye|Atölye"
  events: CampusEvent[];
  error: string;
}

export default function EventsPage() {
  const all = useEvents(); // süzme yokken: context'teki tam liste
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [result, setResult] = useState<SearchResult | null>(null);

  const search = searchText.trim();
  const filtering = search !== "" || category !== "";
  const key = `${search}|${category}`;

  // Arama ya da kategori değişince GET /events?search=...&category=... — süzmeyi backend yapar.
  useEffect(() => {
    if (!filtering) return;
    let cancelled = false;
    // Her tuşa basışta değil, yazmayı bırakınca (300 ms) istek atılır.
    const timer = setTimeout(() => {
      getEvents({ search, category })
        .then((events) => {
          if (!cancelled) setResult({ key, events, error: "" });
        })
        .catch((err) => {
          if (!cancelled) setResult({ key, events: [], error: getErrorMessage(err) });
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filtering, search, category, key]);

  const current = result?.key === key ? result : null;
  const loading = filtering ? current === null : all.loading;
  const error = filtering ? (current?.error ?? "") : all.error;
  // Backend sıralı verir; sonradan eklenen etkinlik de yerine otursun diye yine sıralanır.
  const events = sortByDate(filtering ? (current?.events ?? []) : all.events);

  return (
    <>
      <EventFilter
        searchText={searchText}
        category={category}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />

      {/* Sırayla: yükleniyor mu? hata mı? boş mu? değilse kartlar. */}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          <p className="sayac" aria-live="polite">
            {events.length} etkinlik listeleniyor.
          </p>
          <EventList
            events={events}
            emptyText={
              filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."
            }
          />
        </>
      )}
    </>
  );
}
