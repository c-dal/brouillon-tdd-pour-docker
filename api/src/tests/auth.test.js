const os = require("os");
const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");

describe("Inscription utilisateur", () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI, {
      serverSelectionTimeoutMS: 5000,
      runtimeAdapters: { os: os },
    });
  }, 10000);
  afterAll(async () => {
    await mongoose.disconnect();
  }, 15000);
  test("Refus d'un mot de passe < 12 caractères", async () => {
    const user = {
      email: "test@efrei.net",
      username: "testUser",
      password: "efreipwd",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Password must be at least 12 characters",
    );
  });
  test("Refus d'un mot de passe ne contenant pas au moins 1 chiffre", async () => {
    const user = {
      email: "test@efrei.net",
      username: "testUser",
      password: "efreipwdefreipwd",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Password must contain at least one number",
    );
  });
  test("Refus d'un mot de passe ne contenant pas au moins une majuscule", async () => {
    const user = {
      email: "test@efrei.net",
      username: "testUser",
      password: "efreipwd1234",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Password must contain at least one uppercase letter",
    );
  });
  test("Refus d'un mot de passe ne contenant pas au moins un caractère spécial", async () => {
    const user = {
      email: "test@efrei.net",
      username: "testUser",
      password: "efreiPwd1234",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Password must contain at least one special character",
    );
  });
  test("Acceptation d'un mot de passe respectant toutes les règles sur le format du mot de passe", async () => {
    const user = {
      email: "test@efrei.net",
      username: "testUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Account created successfully");
    expect(response.body.token).toEqual(expect.any(String));
  });
});
