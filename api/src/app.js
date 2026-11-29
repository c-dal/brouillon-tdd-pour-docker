const express = require("express");
const dotenv = require("dotenv");
dotenv.config();

const { authRouter } = require("./routes/auth");

const app = express();

const cors = require("cors");

const allowedOrigins = [process.env.CORS_ORIGIN].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);

module.exports = app;
