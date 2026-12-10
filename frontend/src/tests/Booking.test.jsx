import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { checkAvailability, createBooking, getRooms } from "../services/bookingService";
import Reservation from "../pages/Reservation";

vi.mock("../services/bookingService", () => ({
  getRooms: vi.fn(),
  checkAvailability: vi.fn(),
  createBooking: vi.fn(),
}));

const room = {
  _id: "a",
  name: "Salle TEST-BK",
  capacity: 8,
  services: ["Vidéo-projecteur"],
};

function renderReservation() {
  return render(
    <MemoryRouter initialEntries={[{ pathname: "/rooms/a", state: { room } }]}>
      <Routes>
        <Route path="/rooms/:roomId" element={<Reservation />} />
      </Routes>
    </MemoryRouter>,
  );
}

function setDates(startDate, endDate) {
  fireEvent.change(screen.getByLabelText("Début de la réservation"), {
    target: { value: startDate },
  });
  fireEvent.change(screen.getByLabelText("Fin de la réservation"), {
    target: { value: endDate },
  });
}

describe("Réservation d'une chambre", () => {
  beforeEach(() => {
    getRooms.mockResolvedValue({ rooms: [room] });
    checkAvailability.mockResolvedValue({ available: true });
    createBooking.mockResolvedValue({ booking: { _id: "booking-a" } });
  });

  afterEach(() => {
    cleanup();
  });

  test("TEST-BK-001: Vérifier qu'une réservation ne peut pas avoir une date et une heure de fin antérieures à sa date et son heure de début", async () => {
    renderReservation();

    setDates("2030-06-10T11:00", "2030-06-10T10:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("La date de fin doit être après la date de début.")).toBeTruthy();
    expect(checkAvailability).not.toHaveBeenCalled();
  });

  test("TEST-BK-002: Vérifier qu'une chambre disponible peut être réservée", async () => {
    renderReservation();

    setDates("2030-06-11T10:00", "2030-06-11T11:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Réserver la chambre" }).disabled).toBe(false);
  });

  test("TEST-BK-003: Vérifier qu'une chambre non disponible ne peut pas être réservée", async () => {
    checkAvailability.mockRejectedValueOnce(new Error("La chambre n’est pas disponible."));
    renderReservation();

    setDates("2030-06-12T10:30", "2030-06-12T10:45");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("La chambre n’est pas disponible.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Réserver la chambre" }).disabled).toBe(true);
  });

  test("TEST-BK-004: Vérifier que la confirmation de réservation fonctionne correctement", async () => {
    renderReservation();

    setDates("2030-06-13T10:00", "2030-06-13T11:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));
    
    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Réserver la chambre" }));

    expect(await screen.findByText("La chambre a été réservée avec succès.")).toBeTruthy();
    expect(createBooking).toHaveBeenCalledWith(
      "a",
      expect.any(String),
      expect.any(String),
    );
  });

  test("TEST-BK-005: Vérifier qu'une réservation ne peut pas être confirmée pour une chambre inconnue", async () => {
    render(
      <MemoryRouter initialEntries={["/rooms/chambre-inconnue"]}>
        <Routes>
          <Route path="/rooms/:roomId" element={<Reservation />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Cette chambre est introuvable.")).toBeTruthy();
  });

  test("TEST-BK-006: Vérifier qu'une réservation ne peut pas être confirmée sans sélectionner une date et un créneau d'horaire", async () => {
    renderReservation();

    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("Sélectionnez une date de début et une date de fin.")).toBeTruthy();
    expect(checkAvailability).not.toHaveBeenCalled();
  });

  test("TEST-BK-007: Vérifier le retour de disponibilité dans un délai raisonnable", async () => {
    renderReservation();

    const startedAt = Date.now();
    setDates("2030-06-15T10:00", "2030-06-15T11:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();
    expect(Date.now() - startedAt).toBeLessThan(1000);
  });

  test("TEST-BK-009: Vérifier qu'un utilisateur ne peut pas selectioner une date passée pour la réservation", async () => {
    checkAvailability.mockRejectedValueOnce(new Error("Reservations cannot be created in the past"));
    renderReservation();

    setDates("2020-06-17T10:00", "2020-06-17T11:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("Reservations cannot be created in the past")).toBeTruthy();
  });

  test("TEST-BK-011: Vérifier que la disponibilité d'une chambre est mise à jour après confirmation d'une réservation.", async () => {
    checkAvailability
      .mockResolvedValueOnce({ available: true })
      .mockRejectedValueOnce(new Error("La chambre n’est pas disponible."));

    renderReservation();

    setDates("2030-06-19T10:00", "2030-06-19T11:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));
    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Réserver la chambre" }));
    expect(await screen.findByText("La chambre a été réservée avec succès.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));

    expect(await screen.findByText("La chambre n’est pas disponible.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Réserver la chambre" }).disabled).toBe(true);
  });

  test("TEST-BK-012: Vérifier qu'un utilisateur ne peut pas réserver deux chambres sur des créneaux horaires qui se chevauchent", async () => {
    const roomB = {
      _id: "b",
      name: "Salle TEST-BK 2",
      capacity: 6,
      services: ["Écran"],
    };

    createBooking
      .mockResolvedValueOnce({ booking: { _id: "booking-a" } })
      .mockRejectedValueOnce(new Error("You already have a booking for this time range"));

    renderReservation();

    setDates("2030-06-20T10:00", "2030-06-20T11:00");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));
    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Réserver la chambre" }));
    expect(await screen.findByText("La chambre a été réservée avec succès.")).toBeTruthy();

    cleanup();

    render(
      <MemoryRouter initialEntries={[{ pathname: "/rooms/b", state: { room: roomB } }]}>
        <Routes>
          <Route path="/rooms/:roomId" element={<Reservation />} />
        </Routes>
      </MemoryRouter>,
    );

    setDates("2030-06-20T10:30", "2030-06-20T11:45");
    fireEvent.click(screen.getByRole("button", { name: "Vérifier la disponibilité" }));
    expect(await screen.findByText("La chambre est disponible pour ce créneau.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Réserver la chambre" }));

    expect(await screen.findByText("You already have a booking for this time range")).toBeTruthy();
    expect(createBooking).toHaveBeenCalledTimes(2);
  });

});

