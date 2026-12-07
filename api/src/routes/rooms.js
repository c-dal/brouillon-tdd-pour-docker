const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { listRooms } = require("../controllers/roomController");

const router = Router();

router.use(requireAuth);
router.get("/", listRooms);

module.exports = { roomsRouter: router };
