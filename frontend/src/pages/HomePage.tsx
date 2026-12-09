import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getUpcomingEvents } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventList from "../components/events/EventList";
import type { CampusEvent } from "../types/campus-event";

const GOSTERILECEK = 3;

export default function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşanlar backend'den: GET /events/upcoming (bugün ve sonrası, en yakın önce).
  useEffect(() => {
    let cancelled = false;
    getUpcomingEvents()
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

  return (
    <>
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <EventList events={events.slice(0, GOSTERILECEK)} emptyText="Yaklaşan etkinlik yok." />
      )}
      <Link className="buton" to="/events">
        Tüm etkinlikleri gör
      </Link>
    </>
  );
}
