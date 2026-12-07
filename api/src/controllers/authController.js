const bcrypt = require("bcrypt");
const User = require("../models/User");
const { generateToken } = require("../utils/jwt");
const sendError = require("../utils/sendError");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function register(req, res) {
  try {
    const { email: rawEmail, password, username: rawUsername } = req.body;

    // Vérification des champs obligatoires
    if (
      typeof rawEmail !== "string" ||
      typeof password !== "string" ||
      typeof rawUsername !== "string"
    ) {
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Email, username and password are required",
      );
    }

    const email = rawEmail.trim().toLowerCase();
    const username = rawUsername.trim();

    if (!email || !username || !password) {
      return sendError(res, 400, "INVALID_INPUT", "All fields are required");
    }

    if(!email.includes("@")){
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Email must contain an @",
      );
    }

    if(email.split("@").length !==2){
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Email must contain exactly one @",
      );
    }

    const domain = email.split("@")[1];

    if(!domain.includes(".")){
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Email must contain an dot after @",
      )
    }

    if (password.length < 12) {
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Password must be at least 12 characters",
      );
    }

    if (!/\d/.test(password)) {
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Password must contain at least one number",
      );
    }

    if (!/[A-Z]/.test(password)) {
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Password must contain at least one uppercase letter",
      );
    }

    if(!/[^a-zA-Z0-9]/.test(password)){
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Password must contain at least one special character",
      );
    }

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return sendError(
        res,
        409,
        "EMAIL_ALREADY_USED",
        "This email is already in use",
      );
    }

    const existingUsername = await User.findOne({ username });

    if (existingUsername) {
      return sendError(
        res,
        409,
        "USERNAME_ALREADY_USED",
        "This username is already in use",
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      passwordHash,
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: "Account created successfully",
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];

      if (field === "email") {
        return sendError(
          res,
          409,
          "EMAIL_ALREADY_USED",
          "This email is already in use",
        );
      }

      if (field === "username") {
        return sendError(
          res,
          409,
          "USERNAME_ALREADY_USED",
          "This username is already in use",
        );
      }
    }

    console.error("Registration error:", error);

    return sendError(res, 500, "INTERNAL_ERROR", "Registration failed");
  }
}

async function login(req, res) {
  try {
    const notNormalizedemail = req.body.email;
    const pwhash = req.body.password;

    if (!notNormalizedemail || !pwhash) {
      return sendError(
        res,
        400,
        "INVALID_INPUT",
        "Email and password are required",
      );
    }

    const email = notNormalizedemail.trim().toLowerCase();

    const user = await User.findOne({ email: email });

    if (!user) {
      return sendError(
        res,
        401,
        "UNAUTHORIZED",
        "Invalid user email or password",
      );
    }

    const isValid = await bcrypt.compare(pwhash, user.passwordHash);

    if (!isValid) {
      return sendError(res, 401, "UNAUTHORIZED", "Invalid email or password");
    }

    const token = generateToken(user);

    return res.status(200).json({
      user: { id: user._id.toString(), email: user.email },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return sendError(res, 500, "INTERNAL_ERROR", "Login failed");
  }
}

async function getMe(req,res){
  try{
    const user = await User.findById(req.user.id).select("-passwordHash");
    if(!user){
      return sendError(
        res,
        404,
        "USER_NOT_FOUND",
        "User not found"
      );
    }
    return res.status(200).json({
      user:{
        id: user._id.toString(),
        username: user.username,
        email: user.email,
      },
    });
  } catch (error){
    console.error("Get profile error:", error);
    return sendError(
      res,
      500,
      "INTERNAL_ERROR",
      "Unable to retrieve user profile"
    );
  }
}

module.exports = { register, login, getMe };
