import { authenticatedFetch } from "./authService";

const API_URL = import.meta.env.VITE_API_URL;

async function parseResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data;
}

export async function getBookingHistory() {
  const response = await authenticatedFetch(`${API_URL}/history`);
  return parseResponse(response, "Impossible de charger l’historique des réservations.");
}

export async function cancelBooking(bookingId) {
  const response = await authenticatedFetch(`${API_URL}/history/${bookingId}`, {
    method: "DELETE",
  });
  return parseResponse(response, "Impossible d’annuler la réservation.");
}
