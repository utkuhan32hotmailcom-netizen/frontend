import type { CampusEvent } from "../../types/campus-event";
import EventCard from "./EventCard";

interface Props {
  events: CampusEvent[];
  emptyText?: string;
}

export default function EventList({ events, emptyText = "Henüz etkinlik yok." }: Props) {
  if (events.length === 0) {
    return <p className="bos-mesaj">{emptyText}</p>;
  }
  return (
    <div className="kart-izgara">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  );
}
