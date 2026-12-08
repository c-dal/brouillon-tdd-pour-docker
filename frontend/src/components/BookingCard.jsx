import RoomServices from "./RoomServices";

function formatDate(date) {
  return new Date(date).toLocaleString("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

export default function BookingCard({ booking, onCancel, cancelling }) {
  const room = booking.room_id;
  const canCancel = booking.status === "Confirmée";

  return (
    <article className="booking-card">
      <div className="booking-card-heading">
        <h2>{room?.name || "Salle indisponible"}</h2>
        <span className={`booking-status${booking.status === "Annulée" ? " booking-status-cancelled" : ""}`}>
          {booking.status}
        </span>
      </div>

      <p><strong>Début :</strong> {formatDate(booking.start_date)}</p>
      <p><strong>Fin :</strong> {formatDate(booking.end_date)}</p>
      {room && (
        <>
          <p>Capacité : {room.capacity} personne{room.capacity > 1 ? "s" : ""}</p>
          {room.services?.length > 0 && <RoomServices services={room.services} />}
        </>
      )}
      {canCancel && (
        <button
          className="booking-cancel-button"
          type="button"
          onClick={() => onCancel(booking._id)}
          disabled={cancelling}
        >
          {cancelling ? "Annulation..." : "Annuler la réservation"}
        </button>
      )}
    </article>
  );
}
