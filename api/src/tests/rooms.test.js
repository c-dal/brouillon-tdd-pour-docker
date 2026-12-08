const os = require("os");
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const Room = require("../models/Room");
const { generateToken } = require("../utils/jwt");

let token;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI, {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: { os },
  });

  token = generateToken({ _id: new mongoose.Types.ObjectId() });
}, 10000);

beforeEach(async () => {
  await Room.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
}, 15000);

describe("Liste des chambres", () => {
  test("Vérifier que le serveur renvoie bien la liste des chambres", async () => {
    await Room.insertMany([
      { name: "Salle C", capacity: 12, services: ["Projecteur"] },
      { name: "Salle A", capacity: 4, services: ["Tableau blanc"] },
      {
        name: "Salle B",
        capacity: 8,
        services: ["Visioconférence", "Microphone", "Haut-parleurs"],
      },
    ]);

    const response = await request(app)
      .get("/api/rooms")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.rooms).toHaveLength(3);
    expect(response.body.rooms.map(({ name }) => name)).toEqual([
      "Salle A",
      "Salle B",
      "Salle C",
    ]);
    expect(response.body.rooms.map(({ capacity, services }) => ({
      capacity,
      services,
    }))).toEqual([
      { capacity: 4, services: ["Tableau blanc"] },
      {
        capacity: 8,
        services: ["Visioconférence", "Microphone", "Haut-parleurs"],
      },
      { capacity: 12, services: ["Projecteur"] },
    ]);
  });

  test("Vérifie que la liste des chambres n'est pas accessible si l'utilisateur n'est pas connecté", async () => {
    const response = await request(app).get("/api/rooms");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("UNAUTHORIZED");
  });

  test("Vérifier que le serveur renvoie une liste vide s'il n'y a pas de chambres", async () => {
    const response = await request(app)
      .get("/api/rooms")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ rooms: [] });
  });
});
