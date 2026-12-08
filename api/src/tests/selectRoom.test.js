const os = require("os");
const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const Room = require("../models/Room");
const User = require("../models/User");

let token;
let selectedRoom;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI, {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: { os: os },
  });

  await User.deleteMany({ email: "rooms-test@efrei.net" });
  await Room.deleteMany({ name: /^Salle TEST-SLCT/ });

    selectedRoom = await Room.create({
        name: "Salle TEST-SLCT",
        capacity: 8,
        services: ["Vidéo-projecteur"],
    });

    const registerResponse = await request(app).post("/api/auth/register").send({
        email: "rooms-test@efrei.net",
        username: "roomsTestUser",
        password: "EfreiPwdTest2026$",
    });

    token = registerResponse.body.token;
}, 10000);

afterAll(async () => {
    await Room.deleteMany({ name: /^Salle TEST-SLCT/ });
    await User.deleteMany({ email: "rooms-test@efrei.net" });
    await mongoose.disconnect();
}, 15000);

describe("Sélection des chambres", () => {
    test("TEST-SLCT-001: Vérifier qu'un utilisateur peut sélectionner une chambre de la liste", async () => {
        const response = await request(app)
        .get("/api/rooms")
        .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        const room = response.body.rooms.find(
        (item) => item._id === selectedRoom._id.toString(),
        );

        expect(room).toBeDefined();
        expect(room.name).toBe(selectedRoom.name);
    });
});

describe("Sélection des chambres", () => {
    test("TEST-SLCT-002: Vérifier que les informations d'une chambre s'affichent quand on la sélectionne", async () => {
        const response = await request(app)
        .get("/api/rooms")
        .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        const room = response.body.rooms.find(
        (item) => item._id === selectedRoom._id.toString(),
        );

    expect(room).toBeDefined();
    expect(room.name).toBe("Salle TEST-SLCT");
    expect(room.capacity).toBe(8);
    expect(room.services).toEqual(["Vidéo-projecteur"]);
  });

  test("TEST-SLCT-003: Vérifier qu'un utilisateur peut sélectionner une date et un créneau d'horaire", async () => {
    const response = await request(app)
      .get("/api/booking/availability")
      .set("Authorization", `Bearer ${token}`)
      .query({
        roomId: selectedRoom._id.toString(),
        startDate: "2026-12-15T10:00:00.000Z",
        endDate: "2026-12-15T11:00:00.000Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.available).toBe(true);
  });
});
