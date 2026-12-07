const os = require("os");
const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const User = require("../models/User");

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI, {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: { os: os },
  });
  await User.deleteMany({});
}, 10000);

afterAll(async () => {
  await mongoose.disconnect();
}, 15000);

describe("Test mot de passe valide inscription", () => {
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
      email: "password-test@efrei.net",
      username: "testUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Account created successfully");
    expect(response.body.token).toEqual(expect.any(String));
  });
});

describe("Test email valide inscription", () => {
  test("Vérifier que l'email contient un @", async () => {
    const user = {
      email: "testefreinet",
      username: "testUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Email must contain an @");
  });
  test("Vérifier que l'email ne contienne qu'un seul @", async () => {
    const user = {
      email: "test@@efreinet",
      username: "testUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Email must contain exactly one @");
  });
  test("Vérifier que l'email contient un point", async () => {
    const user = {
      email: "test@efreinet",
      username: "testUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Email must contain an dot after @");
  });
  test("Vérifier que l'email respecte les règles sur le format imposé", async () => {
    const user = {
      email: "email.test@efrei.net",
      username: "EmailtestUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Account created successfully");
    expect(response.body.token).toEqual(expect.any(String));
  });
  test("Vérifier qu'un utilisateur ne peut pas créer un compte avec un email déjà existant", async () => {
    const user = {
      email: "email.test@efrei.net",
      username: "Email2TestUser",
      password: "EfreiPwdTest2026$",
    };
    const response = await request(app).post("/api/auth/register").send(user);
    expect(response.status).toBe(409);
    expect(response.body.message).toBe("This email is already in use");
  });
});

describe("Test de sécurité sur l'authentification", () => {
  test("Vérifier que l'utilisateur est authentifié pour accéder aux pages sécurisées", async () => {
    const response = await request(app).get("/api/auth/me");
    console.log("Réponse du serveur :", response.body);
    expect(response.status).toBe(401);
    expect(response.body.code).toBe("UNAUTHORIZED");
  });
  test("Vérifier que l'utilisateur connecté n'a pas accès a la session d'un autre utilisateur", async () => {
    const user1 = {
      username: "userSecurity1",
      email: "security1@efrei.net",
      password: "EfreiPwdTest2026$",
    };
    const user2 = {
      username: "userSecurity2",
      email: "security2@efrei.net",
      password: "EfreiPwdTest2026$",
    };
    const register1 = await request(app).post("/api/auth/register").send(user1);
    const register2 = await request(app).post("/api/auth/register").send(user2);
    expect(register1.status).toBe(201);
    expect(register2.status).toBe(201);
    const login1 = await request(app)
      .post("/api/auth/login")
      .send({ email: user1.email, password: user2.password });
    expect(login1.status).toBe(200);
    const token1 = login1.body.token;
    const profile1 = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token1}`);
    expect(profile1.status).toBe(200);
    expect(profile1.body.user.email).toBe(user1.email);
    expect(profile1.body.user.email).not.toBe(user2.email);
  });
});
