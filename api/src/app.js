const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const express = require("express");
const dotenv = require("dotenv");

if (process.env.NODE_ENV !== "test") {
  dotenv.config({ quiet: true });
}

const { authRouter } = require("./routes/auth");
const { roomsRouter } = require("./routes/rooms");
const { bookingRouter } = require("./routes/booking");
const { historyRouter } = require("./routes/history");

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
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/rooms", roomsRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/history", historyRouter);

module.exports = app;
