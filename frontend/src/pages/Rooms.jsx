import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRooms } from "../services/bookingService";
import "./Rooms.css";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getRooms()
      .then((data) => {
        if (active) {
          setRooms(data.rooms || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Impossible de charger les chambres.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="rooms-page">
      <section className="rooms-panel">
        <h1>Chambres disponibles</h1>

        {loading && <p role="status">Chargement des chambres...</p>}

        {error && <p className="rooms-error" role="alert">{error}</p>}

        {!loading && !error && rooms.length === 0 && (
          <p>Aucune chambre disponible.</p>
        )}

        {!loading && !error && rooms.length > 0 && (
          <div className="rooms-grid" aria-label="Liste des chambres">
            {rooms.map((room) => (
              <article className="room-card" key={room._id}>
                <Link
                  className="room-card-link"
                  to={`/rooms/${room._id}`}
                  state={{ room }}
                  aria-label={`Réserver ${room.name}`}
                >
                  <h2>{room.name}</h2>
                  <p>Capacité : {room.capacity} personne{room.capacity > 1 ? "s" : ""}</p>
                  {room.services?.length > 0 && (
                    <p>Équipements : {room.services.join(" · ")}</p>
                  )}
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
