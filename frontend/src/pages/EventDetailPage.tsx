import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventDetail from "../components/events/EventDetail";
import { useAuth } from "../context/AuthContext";
import type { CampusEvent } from "../types/campus-event";

interface DetailState {
  id: string; // bu sonuç hangi id'ye ait (adres değişince eski sonuç gösterilmesin)
  event: CampusEvent | null;
  error: string;
}

export default function EventDetailPage() {
  const { id = "" } = useParams(); // 1. adresten id'yi oku
  const { user } = useAuth();
  const [state, setState] = useState<DetailState | null>(null);

  // 2. Detay listeden bulunmaz; adres doğrudan açılabilir ya da sayfa yenilenebilir.
  useEffect(() => {
    let cancelled = false;
    getEventById(id)
      .then((event) => {
        if (!cancelled) setState({ id, event, error: "" });
      })
      .catch((err) => {
        // 404 → "Kayıt bulunamadı."
        if (!cancelled) setState({ id, event: null, error: getErrorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [id]); // id değişince yeniden iste

  if (!state || state.id !== id) return <Loading />;

  if (!state.event) {
    return (
      <section>
        <ErrorMessage message={state.error} />
        <Link className="buton" to="/events">
          ← Listeye dön
        </Link>
      </section>
    );
  }

  return <EventDetail event={state.event} canEdit={user?._id === state.event.owner} />;
}
