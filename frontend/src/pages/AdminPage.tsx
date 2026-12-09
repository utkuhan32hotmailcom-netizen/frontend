import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { ErrorMessage, Loading } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { formatDate } from "../utils/format-date";
import { sortByDate } from "../utils/filter-events";

export default function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [deletingId, setDeletingId] = useState("");
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete(event: CampusEvent) {
    if (!window.confirm(`"${event.title}" silinsin mi?`)) return;
    setDeletingId(event._id);
    setDeleteError("");
    try {
      await deleteEvent(event._id); // önce API, başarılıysa state'ten çıkar
    } catch (err) {
      // Düğme gizli olsa da son söz backend'in: 403 → "Bu etkinlik size ait değil."
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section>
      <h2 className="bolum-baslik">Etkinlik Yönetimi</h2>
      <Link className="buton" to="/admin/new">
        + Yeni etkinlik
      </Link>

      {deleteError && <ErrorMessage message={deleteError} />}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="bos-mesaj">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {sortByDate(events).map((event) => (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">{event.title}</td>
                <td data-baslik="Tarih">{formatDate(event.date)}</td>
                <td data-baslik="Kategori">{event.category}</td>
                <td className="islemler">
                  {/* Düzenle ve Sil yalnızca sahibine görünür. */}
                  {event.owner === user?._id ? (
                    <>
                      <Link className="buton" to={`/admin/${event._id}/edit`}>
                        Düzenle
                      </Link>
                      <button
                        type="button"
                        className="buton buton-sil"
                        disabled={deletingId === event._id}
                        onClick={() => handleDelete(event)}
                      >
                        {deletingId === event._id ? "Siliniyor…" : "Sil"}
                      </button>
                    </>
                  ) : (
                    <span className="baskasina-ait">Başkasına ait</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
