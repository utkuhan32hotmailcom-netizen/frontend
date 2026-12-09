import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getErrorMessage } from "../api/client";
import * as eventService from "../api/event-service";
import type { CampusEvent, Category, EventFormData, EventPayload } from "../types/campus-event";
import { inputToApiDate } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<CampusEvent>;
  updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

/** Form verisini API'nin beklediği gövdeye çevirir: kontenjan sayı, tarih GG-AA-YYYY. owner yok. */
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    date: inputToApiDate(data.date),
    time: data.time,
    location: data.location.trim(),
    capacity: Number(data.capacity),
    description: data.description.trim(),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]); // sahte liste değil, boş dizi
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında bir kez: [] bağımlılık dizisi olmazsa istek sonsuz döngüde tekrar eder.
  useEffect(() => {
    let cancelled = false;
    eventService
      .getEvents()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sıra: önce API, sonra state. İstek başarısız olursa ekran yalan söylemez.
  // State'e form verisi değil, backend'in yanıtı yazılır (_id ve owner yalnızca yanıtta var).

  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toPayload(data));
    setEvents((current) => [...current, created]);
    return created;
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((current) => current.map((e) => (e._id === id ? updated : e)));
    return updated;
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((current) => current.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider
      value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}
    >
      {children}
    </EventsContext.Provider>
  );
}

// Kendi hook'umuz: useContext'in kısaltması + Provider unutulursa net hata.
// eslint-disable-next-line react-refresh/only-export-components
export function useEvents(): EventsContextValue {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("useEvents, EventsProvider içinde kullanılmalı.");
  return value;
}
