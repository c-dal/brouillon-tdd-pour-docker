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
