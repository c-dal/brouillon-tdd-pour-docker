const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const Room = require("../models/Room");

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const rooms = await Room.find({}).sort({ name: 1 });
    res.json({ rooms });
  } catch (error) {
    next(error);
  }
});

module.exports = { roomsRouter: router };
