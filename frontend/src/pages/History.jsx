import { useEffect, useState } from "react";
import BookingCard from "../components/BookingCard";
import { cancelBooking, getBookingHistory } from "../services/historyService";
import "./History.css";

export default function History() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [error, setError] = useState("");
  const [capaciteChoisie, setCapaciteChoisie] = useState("toutes");
  const [statutChoisi, setStatutChoisi] = useState("tous");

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

  const capacites = [
    ...new Set(
      bookings
        .map((booking) => booking.room_id?.capacity)
        .filter((capacity) => capacity != null),
    ),
  ].sort((a, b) => a - b);
  const statuts = [...new Set(bookings.map((booking) => booking.status))].sort(
    (a, b) => a.localeCompare(b, "fr"),
  );

  const reservationsFiltrees = bookings.filter((booking) => {
    const correspondCapacite =
      capaciteChoisie === "toutes" ||
      booking.room_id?.capacity === Number(capaciteChoisie);
    const correspondStatut =
      statutChoisi === "tous" || booking.status === statutChoisi;

    return correspondCapacite && correspondStatut;
  });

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
          <>
            <div className="history-filters">
              <div className="history-filter">
                <label htmlFor="booking-capacity-filter">Capacité</label>
                <select
                  id="booking-capacity-filter"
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

              <div className="history-filter">
                <label htmlFor="booking-status-filter">Statut de réservation</label>
                <select
                  id="booking-status-filter"
                  value={statutChoisi}
                  onChange={(event) => setStatutChoisi(event.target.value)}
                >
                  <option value="tous">Tous les statuts</option>
                  {statuts.map((statut) => (
                    <option key={statut} value={statut}>
                      {statut}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {reservationsFiltrees.length === 0 ? (
              <p>Aucune réservation ne correspond à ces filtres.</p>
            ) : (
              <div className="history-grid" aria-label="Historique des réservations">
                {reservationsFiltrees.map((booking) => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    onCancel={handleCancel}
                    cancelling={cancellingId === booking._id}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
