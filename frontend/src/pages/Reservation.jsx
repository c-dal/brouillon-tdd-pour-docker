import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { checkAvailability, createBooking, getRooms } from "../services/bookingService";
import RoomServices from "../components/RoomServices";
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
  const [loadingAction, setLoadingAction] = useState(false);
  const [available, setAvailable] = useState(false);
  const [success, setSuccess] = useState("");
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

  async function checkSelectedAvailability(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setAvailable(false);

    if (!startDate || !endDate) {
      setError("Sélectionnez une date de début et une date de fin.");
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      setError("La date de fin doit être après la date de début.");
      return;
    }

    setLoadingAction(true);

    try {
      const data = await checkAvailability(
        roomId,
        new Date(startDate).toISOString(),
        new Date(endDate).toISOString(),
      );

      setAvailable(Boolean(data.available));
      setSuccess("La chambre est disponible pour ce créneau.");
    } catch (err) {
      setAvailable(false);
      setError(err.message || "La chambre n’est pas disponible.");
    } finally {
      setLoadingAction(false);
    }
  }

  async function confirmBooking() {
    setError("");
    setSuccess("");
    setLoadingAction(true);

    try {
      await createBooking(
        roomId,
        new Date(startDate).toISOString(),
        new Date(endDate).toISOString(),
      );

      setAvailable(false);
      setSuccess("La chambre a été réservée avec succès.");
    } catch (err) {
      setError(err.message || "Impossible de réserver la chambre.");
    } finally {
      setLoadingAction(false);
    }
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
          {room.services?.length > 0 && <RoomServices services={room.services} />}
        </div>

        <form className="reservation-form" onSubmit={checkSelectedAvailability} noValidate>
          <label>
            Début de la réservation
            <input
              type="datetime-local"
              min={toInputDate(new Date())}
              value={startDate}
              onChange={(event) => {
                setStartDate(event.target.value);
                setAvailable(false);
                setSuccess("");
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
                setAvailable(false);
                setSuccess("");
                setError("");
              }}
              required
            />
          </label>

          {error && <p className="reservation-error" role="alert">{error}</p>}
          {success && <p className="reservation-success" role="alert">{success}</p>}

          <button type="submit" disabled={loadingAction}>
            {loadingAction ? "Vérification..." : "Vérifier la disponibilité"}
          </button>
          <button type="button" onClick={confirmBooking} disabled={!available || loadingAction}>
            {loadingAction ? "Réservation..." : "Réserver la chambre"}
          </button>
        </form>
      </section>
    </main>
  );
}
