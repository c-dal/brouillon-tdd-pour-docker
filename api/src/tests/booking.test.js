const os = require("os");
const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const User = require("../models/User");

let token;
let user;
let selectedRoom;
let secondRoom;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI, {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: { os: os },
  });

  await Booking.syncIndexes();

  await Booking.deleteMany({});
  await User.deleteMany({ email: /@booking-test\.efrei\.net$/ });
  await Room.deleteMany({ name: /^Salle TEST-BK/ });

  selectedRoom = await Room.create({
    name: "Salle TEST-BK",
    capacity: 8,
    services: ["Vidéo-projecteur"],
  });

  secondRoom = await Room.create({
    name: "Salle TEST-BK-2",
    capacity: 12,
    services: ["Tableau"],
  });

  const registerResponse = await request(app).post("/api/auth/register").send({
    email: "booking-test@efrei.net",
    username: "bookingTestUser",
    password: "EfreiPwdTest2026$",
  });

  token = registerResponse.body.token;
  user = registerResponse.body.user;
}, 10000);

beforeEach(async () => {
  await Booking.deleteMany({});
});

afterAll(async () => {
  await Booking.deleteMany({});
  await Room.deleteMany({ name: /^Salle TEST-BK/ });
  await User.deleteMany({ email: /@booking-test\.efrei\.net$/ });
  await mongoose.disconnect();
}, 15000);

describe("Réservation d'une chambre", () => {
  test("TEST-BK-001: Vérifier qu'une réservation ne peut pas avoir une date et une heure de fin antérieures à sa date et son heure de début", async () => {
    const response = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-10T11:00:00.000Z",
        endDate: "2030-06-10T10:00:00.000Z",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("End date must be after start date");

    const bookings = await Booking.find({ room_id: selectedRoom._id });
    expect(bookings).toHaveLength(0);
  });

  test("TEST-BK-002: Vérifier qu'une chambre disponible peut être réservée", async () => {
    const response = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-11T10:00:00.000Z",
        endDate: "2030-06-11T11:00:00.000Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.available).toBe(true);
  });

  test("TEST-BK-003: Vérifier qu'une chambre non disponible ne peut pas être réservée", async () => {
    await Booking.create({
      room_id: selectedRoom._id,
      user_id: user.id,
      start_date: new Date("2030-06-12T10:00:00.000Z"),
      end_date: new Date("2030-06-12T11:00:00.000Z"),
      status: "Confirmée",
    });

    const availabilityResponse = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-12T10:30:00.000Z",
        endDate: "2030-06-12T10:45:00.000Z",
      });

    expect(availabilityResponse.status).toBe(409);
    expect(availabilityResponse.body.message).toBe("Room is unavailable for this time range");

    const bookingResponse = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-12T10:30:00.000Z",
        endDate: "2030-06-12T10:45:00.000Z",
      });

    expect(bookingResponse.status).toBe(409);
  });

  test("TEST-BK-004: Vérifier que la confirmation de réservation fonctionne correctement", async () => {
    const startDate = "2030-06-13T10:00:00.000Z";
    const endDate = "2030-06-13T11:00:00.000Z";

    const response = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        roomId: selectedRoom._id.toString(),
        startDate,
        endDate,
      });

    expect(response.status).toBe(201);
    expect(response.body.booking.room_id._id.toString()).toBe(selectedRoom._id.toString());
    expect(new Date(response.body.booking.start_date).toISOString()).toBe(startDate);
    expect(new Date(response.body.booking.end_date).toISOString()).toBe(endDate);

    const historyResponse = await request(app)
      .get("/api/history")
      .set("Authorization", `Bearer ${token}`);

    expect(historyResponse.status).toBe(200);
    expect(historyResponse.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          _id: response.body.booking._id,
          start_date: startDate,
          end_date: endDate,
          status: "Confirmée",
          room_id: expect.objectContaining({
            _id: selectedRoom._id.toString(),
          }),
        }),
      ]),
    );
  });

  test("TEST-BK-005: Vérifier qu'une réservation ne peut pas être confirmée sans sélectionner une chambre", async () => {
    const response = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        startDate: "2030-06-14T10:00:00.000Z",
        endDate: "2030-06-14T11:00:00.000Z",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("A valid room, start date and end date are required");

    const bookings = await Booking.find({});
    expect(bookings).toHaveLength(0);
  });

  test("TEST-BK-006: Vérifier qu'une réservation ne peut pas être confirmée sans sélectionner une date et un créneau d'horaire", async () => {
    const response = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({ roomId: selectedRoom._id.toString() });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("A valid room, start date and end date are required");

    const bookings = await Booking.find({});
    expect(bookings).toHaveLength(0);
  });

  test("TEST-BK-007: Vérifier le temps de réponse lors de la vérification de disponibilité d'une chambre.", async () => {
    const startedAt = Date.now();

    const response = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-15T10:00:00.000Z",
        endDate: "2030-06-15T11:00:00.000Z",
      });

    const elapsed = Date.now() - startedAt;

    expect(response.status).toBe(200);
    expect(elapsed).toBeLessThan(1000);
  });

  test("TEST-BK-008: Vérifier que plusieurs utilisateurs peuvent réserver une chambre simultanément.", async () => {
    const users = [];

    for (let index = 1; index <= 20; index += 1) {
      const email = `user-${index}@booking-test.efrei.net`;
      const registerResponse = await request(app).post("/api/auth/register").send({
        email,
        username: `bookingConcurrentUser${index}`,
        password: "EfreiPwdTest2026$",
      });

      users.push(registerResponse.body.token);
    }

    const responses = await Promise.all(
      users.map((currentToken) =>
        request(app)
          .post("/api/booking")
          .set("Authorization", `Bearer ${currentToken}`)
          .send({
            roomId: selectedRoom._id.toString(),
            startDate: "2030-06-16T10:00:00.000Z",
            endDate: "2030-06-16T11:00:00.000Z",
          }),
      ),
    );

    const confirmed = responses.filter((response) => response.status === 201);
    const rejected = responses.filter((response) => response.status === 409);

    expect(confirmed).toHaveLength(1);
    expect(rejected).toHaveLength(19);

    const bookings = await Booking.find({ room_id: selectedRoom._id });
    expect(bookings).toHaveLength(1);
  });

  test("TEST-BK-0010: Vérifier que le serveur refuse une réservation lorsque une date passée est transmise directement à l'API", async () => {
    const response = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        roomId: selectedRoom._id.toString(),
        startDate: "2020-06-18T10:00:00.000Z",
        endDate: "2020-06-18T11:00:00.000Z",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Reservations cannot be created in the past");

    const bookings = await Booking.find({ room_id: selectedRoom._id });
    expect(bookings).toHaveLength(0);
  });

  test("TEST-BK-011: Vérifier que la disponibilité est mise à jour après confirmation", async () => {
    const startDate = "2030-06-19T10:00:00.000Z";
    const endDate = "2030-06-19T11:00:00.000Z";

    const initialResponse = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({ roomId: selectedRoom._id.toString(), startDate, endDate });

    expect(initialResponse.status).toBe(200);
    expect(initialResponse.body.available).toBe(true);

    const bookingResponse = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({ roomId: selectedRoom._id.toString(), startDate, endDate });

    expect(bookingResponse.status).toBe(201);

    const occupiedResponse = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({ roomId: selectedRoom._id.toString(), startDate, endDate });

    expect(occupiedResponse.status).toBe(409);

    const freeResponse = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-19T11:00:00.000Z",
        endDate: "2030-06-19T12:00:00.000Z",
      });

    expect(freeResponse.status).toBe(200);
    expect(freeResponse.body.available).toBe(true);
  });

  test("TEST-BK-012: Vérifier qu'un utilisateur ne peut pas chevaucher ses réservations", async () => {
    const firstBooking = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-20T10:00:00.000Z",
        endDate: "2030-06-20T11:00:00.000Z",
      });

    expect(firstBooking.status).toBe(201);

    const overlappingBooking = await request(app)
      .post("/api/booking")
      .set("Authorization", `Bearer ${token}`)
      .send({
        roomId: secondRoom._id.toString(),
        startDate: "2030-06-20T10:30:00.000Z",
        endDate: "2030-06-20T11:45:00.000Z",
      });

    expect(overlappingBooking.status).toBe(409);

    const bookings = await Booking.find({ user_id: user.id });
    expect(bookings).toHaveLength(1);
    expect(bookings[0].room_id.toString()).toBe(selectedRoom._id.toString());
  });

  test("TEST-BK-013: Vérifier qu'un utilisateur non connecté ne peut pas réserver", async () => {
    const response = await request(app)
      .post("/api/booking")
      .send({
        roomId: selectedRoom._id.toString(),
        startDate: "2030-06-21T10:00:00.000Z",
        endDate: "2030-06-21T11:00:00.000Z",
      });

    expect(response.status).toBe(401);

    const bookings = await Booking.find({ room_id: selectedRoom._id });
    expect(bookings).toHaveLength(0);
  });
});
