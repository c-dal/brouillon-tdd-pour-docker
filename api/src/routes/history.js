const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { getHistory } = require("../controllers/historyController");

const router = Router();

router.use(requireAuth);
router.get("/", getHistory);

module.exports = { historyRouter: router };
