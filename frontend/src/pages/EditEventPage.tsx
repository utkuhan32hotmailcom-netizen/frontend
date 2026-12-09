import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventForm from "../components/forms/EventForm";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { findEventById } from "../utils/filter-events";
import { apiToInputDate } from "../utils/format-date";

export default function EditEventPage() {
  const { id = "" } = useParams();
  const { events, loading, error, updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  const event = findEventById(events, id);
  const geriDon = (
    <Link className="buton" to="/admin">
      ← Yönetime dön
    </Link>
  );

  if (!event) {
    return (
      <section>
        <ErrorMessage message="Kayıt bulunamadı." />
        {geriDon}
      </section>
    );
  }

  // Adres elle yazılarak da açılabilir: sahibi değilse form yerine mesaj.
  // (Asıl kontrol backend'de; isteği atsa bile 403 döner.)
  if (event.owner !== user?._id) {
    return (
      <section>
        <ErrorMessage message="Bu etkinlik size ait değil." />
        {geriDon}
      </section>
    );
  }

  return (
    <section>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        initialData={{
          title: event.title,
          category: event.category,
          date: apiToInputDate(event.date), // "15-10-2026" -> "2026-10-15"; yoksa kutu boş görünür
          time: event.time,
          location: event.location,
          capacity: String(event.capacity), // formda kontenjan metindir
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </section>
  );
}
