const { Router } = require("express");
const { register, login, getMe } = require("../controllers/authController");
const requireAuth = require("../middleware/auth");

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);

module.exports = { authRouter: router };

