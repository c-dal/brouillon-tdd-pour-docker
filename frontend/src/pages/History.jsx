import { useEffect, useState } from "react";
import BookingCard from "../components/BookingCard";
import { cancelBooking, getBookingHistory } from "../services/historyService";
import "./History.css";

export default function History() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getBookingHistory()
      .then((data) => {
        if (active) {
          if (!Array.isArray(data)) {
            throw new Error("Le format de l’historique des réservations est invalide.");
          }
          setBookings(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Impossible de charger l’historique des réservations.");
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

  async function handleCancel(bookingId) {
    setError("");
    setCancellingId(bookingId);

    try {
      const booking = await cancelBooking(bookingId);
      setBookings((currentBookings) =>
        currentBookings.map((item) => item._id === booking._id ? booking : item),
      );
    } catch (err) {
      setError(err.message || "Impossible d’annuler la réservation.");
    } finally {
      setCancellingId("");
    }
  }

  return (
    <main className="history-page">
      <section className="history-panel">
        <h1>Historique des réservations</h1>

        {loading && <p role="status">Chargement de l’historique...</p>}
        {error && <p className="history-error" role="alert">{error}</p>}

        {!loading && !error && bookings.length === 0 && (
          <p>Aucune réservation dans votre historique.</p>
        )}

        {!loading && bookings.length > 0 && (
          <div className="history-grid" aria-label="Historique des réservations">
            {bookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={handleCancel}
                cancelling={cancellingId === booking._id}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
