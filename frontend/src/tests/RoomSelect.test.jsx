import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { checkAvailability, getRooms } from "../services/bookingService";
import Reservation from "../pages/Reservation";
import Rooms from "../pages/Rooms";

vi.mock("../services/bookingService", () => ({
  getRooms: vi.fn(),
  checkAvailability: vi.fn(),
  createBooking: vi.fn(),
}));

const room = {
  _id: "a",
  name: "Salle TEST-SLCT",
  capacity: 8,
  services: ["Vidéo-projecteur"],
};

function renderRoomSelection() {
  return render(
    <MemoryRouter initialEntries={["/rooms"]}>
      <Routes>
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/rooms/:roomId" element={<Reservation />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Sélection des chambres", () => {
  beforeEach(() => {
    getRooms.mockResolvedValue({ rooms: [room] });
    checkAvailability.mockResolvedValue({ available: true });
  });

  afterEach(() => {
    cleanup();
  });

  test("TEST-SLCT-001: Vérifier qu'un utilisateur peut sélectionner une chambre de la liste", async () => {
    renderRoomSelection();

    fireEvent.click(await screen.findByRole("link", { name: "Réserver Salle TEST-SLCT" }));

    expect(await screen.findByRole("heading", { name: "Réserver Salle TEST-SLCT" })).toBeTruthy();
  });

  test("TEST-SLCT-002: Vérifier que les informations d'une chambre s'affichent quand on la sélectionne", async () => {
    renderRoomSelection();

    fireEvent.click(await screen.findByRole("link", { name: "Réserver Salle TEST-SLCT" }));

    expect(await screen.findByText("Capacité :")).toBeTruthy();
    expect(screen.getByText(/8 personnes/)).toBeTruthy();
    expect(screen.getByText("Vidéo-projecteur")).toBeTruthy();
  });

  test("TEST-SLCT-003: Vérifier qu'un utilisateur peut sélectionner une date et un créneau d'horaire", async () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/rooms/a", state: { room } }]}>
        <Routes>
          <Route path="/rooms/:roomId" element={<Reservation />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText("Début de la réservation"), {
      target: { value: "2030-12-15T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Fin de la réservation"), {
      target: { value: "2030-12-15T11:00" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();
    expect(checkAvailability).toHaveBeenCalledWith(
      "a",
      expect.any(String),
      expect.any(String),
    );
  });
});
