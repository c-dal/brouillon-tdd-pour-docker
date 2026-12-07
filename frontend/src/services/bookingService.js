import { authenticatedFetch } from "./authService";

const API_URL = import.meta.env.VITE_API_URL;

async function parseResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data;
}

export async function getRooms() {
  const response = await authenticatedFetch(`${API_URL}/rooms`);
  return parseResponse(response, "Impossible de charger les chambres");
}

export async function checkAvailability(roomId, startDate, endDate) {
  const params = new URLSearchParams({ roomId, startDate, endDate });
  const response = await authenticatedFetch(`${API_URL}/booking/availability?${params}`);
  return parseResponse(response, "Impossible de vérifier la disponibilité");
}

export async function createBooking(roomId, startDate, endDate) {
  const response = await authenticatedFetch(`${API_URL}/booking`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, startDate, endDate }),
  });
  return parseResponse(response, "Impossible de réserver la chambre");
}
