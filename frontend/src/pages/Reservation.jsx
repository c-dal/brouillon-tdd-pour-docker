import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getRooms } from "../services/bookingService";
import "./Reservation.css";

function toInputDate(date) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function Reservation() {
  const { roomId } = useParams();
  const location = useLocation();

  const [room, setRoom] = useState(location.state?.room || null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loadingRoom, setLoadingRoom] = useState(!location.state?.room);
  const [error, setError] = useState("");

  useEffect(() => {
    if (location.state?.room) {
      return;
    }

    let active = true;

    getRooms()
      .then((data) => {
        if (!active) return;

        const foundRoom = (data.rooms || []).find((item) => item._id === roomId);
        setRoom(foundRoom || null);

        if (!foundRoom) {
          setError("Cette chambre est introuvable.");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Impossible de charger la chambre.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingRoom(false);
        }
      });

    return () => {
      active = false;
    };
  }, [location.state, roomId]);

  function checkAvailability(event) {
    event.preventDefault();
    setError("");

    if (!startDate || !endDate) {
      setError("Sélectionnez une date de début et une date de fin.");
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      setError("La date de fin doit être après la date de début.");
      return;
    }

    setError("La vérification de disponibilité sera ajoutée avec l’API.");
  }

  if (loadingRoom) {
    return <main className="reservation-page"><p role="status">Chargement de la chambre...</p></main>;
  }

  if (!room) {
    return (
      <main className="reservation-page">
        <p className="reservation-error" role="alert">{error || "Cette chambre est introuvable."}</p>
        <Link to="/rooms">Retour aux chambres</Link>
      </main>
    );
  }

  return (
    <main className="reservation-page">
      <section className="reservation-panel">
        <Link className="reservation-back" to="/rooms">← Toutes les chambres</Link>

        <h1>Réserver {room.name}</h1>

        <div className="reservation-room-details">
          <p><strong>Capacité :</strong> {room.capacity} personne{room.capacity > 1 ? "s" : ""}</p>
          {room.services?.length > 0 && (
            <p><strong>Équipements :</strong> {room.services.join(" · ")}</p>
          )}
        </div>

        <form className="reservation-form" onSubmit={checkAvailability}>
          <label>
            Début de la réservation
            <input
              type="datetime-local"
              min={toInputDate(new Date())}
              value={startDate}
              onChange={(event) => {
                setStartDate(event.target.value);
                setError("");
              }}
              required
            />
          </label>

          <label>
            Fin de la réservation
            <input
              type="datetime-local"
              min={startDate || toInputDate(new Date())}
              value={endDate}
              onChange={(event) => {
                setEndDate(event.target.value);
                setError("");
              }}
              required
            />
          </label>

          {error && <p className="reservation-error" role="alert">{error}</p>}

          <button type="submit">Vérifier la disponibilité</button>
          <button type="button" disabled>Réserver la chambre</button>
        </form>
      </section>
    </main>
  );
}
