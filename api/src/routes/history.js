const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { getHistory } = require("../controllers/historyController");
const { cancelBooking } = require("../controllers/bookingController");

const router = Router();

router.use(requireAuth);
router.get("/", getHistory);
router.delete("/:bookingId", cancelBooking);

module.exports = { historyRouter: router };
