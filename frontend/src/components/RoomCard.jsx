import { Link } from "react-router-dom";
import RoomServices from "./RoomServices";

export default function RoomCard({ room }) {
  return (
    <article className="room-card">
      <Link
        className="room-card-link"
        to={`/rooms/${room._id}`}
        state={{ room }}
        aria-label={`Réserver ${room.name}`}
      >
        <h2>{room.name}</h2>
        <p>Capacité : {room.capacity} personne{room.capacity > 1 ? "s" : ""}</p>
        {room.services?.length > 0 && <RoomServices services={room.services} />}
      </Link>
    </article>
  );
}
