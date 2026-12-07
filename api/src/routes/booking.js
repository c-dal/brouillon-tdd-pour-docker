const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { checkAvailability, createBooking } = require("../controllers/bookingController");

const router = Router();

router.use(requireAuth);
router.get("/availability", checkAvailability);
router.post("/", createBooking);

module.exports = { bookingRouter: router };
