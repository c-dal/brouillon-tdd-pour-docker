const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { checkAvailability, createBook } = require("../controllers/bookController");

const router = Router();

router.use(requireAuth);
router.get("/availability", checkAvailability);
router.post("/", createBook);

module.exports = { bookRouter: router };
