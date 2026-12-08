import { useEffect, useState } from "react";
import { getRooms } from "../services/bookingService";
import RoomCard from "../components/RoomCard";
import "./Rooms.css";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [capaciteChoisie, setCapaciteChoisie] = useState("toutes");
  const [equipementChoisi, setEquipementChoisi] = useState("tous");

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

  const capacites = [...new Set(rooms.map((room) => room.capacity))].sort(
    (a, b) => a - b,
  );
  const equipements = [
    ...new Set(rooms.flatMap((room) => room.services || [])),
  ].sort((a, b) => a.localeCompare(b, "fr"));

  const sallesFiltrees = rooms.filter((room) => {
    const correspondCapacite =
      capaciteChoisie === "toutes" ||
      room.capacity === Number(capaciteChoisie);
    const correspondEquipement =
      equipementChoisi === "tous" ||
      (room.services || []).includes(equipementChoisi);

    return correspondCapacite && correspondEquipement;
  });

  return (
    <main className="rooms-page">
      <section className="rooms-panel">
        <h1>Chambres disponibles</h1>

        {loading && <p role="status">Chargement des chambres...</p>}

        {error && <p className="rooms-error" role="alert">{error}</p>}

        {!loading && !error && rooms.length === 0 && (
          <p>Aucune salle disponible.</p>
        )}

        {!loading && !error && rooms.length > 0 && (
          <>
            <div className="rooms-filters">
              <div className="rooms-filter">
                <label htmlFor="room-capacity-filter">Capacité</label>
                <select
                  id="room-capacity-filter"
                  value={capaciteChoisie}
                  onChange={(event) => setCapaciteChoisie(event.target.value)}
                >
                  <option value="toutes">Toutes les capacités</option>
                  {capacites.map((capacity) => (
                    <option key={capacity} value={capacity}>
                      {capacity} personne{capacity > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rooms-filter">
                <label htmlFor="room-equipment-filter">Équipements</label>
                <select
                  id="room-equipment-filter"
                  value={equipementChoisi}
                  onChange={(event) => setEquipementChoisi(event.target.value)}
                >
                  <option value="tous">Tous les équipements</option>
                  {equipements.map((equipement) => (
                    <option key={equipement} value={equipement}>
                      {equipement}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {sallesFiltrees.length === 0 ? (
              <p>Aucune salle ne correspond à ces filtres.</p>
            ) : (
              <div className="rooms-grid" aria-label="Liste des salles">
                {sallesFiltrees.map((room) => (
                  <RoomCard key={room._id} room={room} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
