import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middlewares/auth.js";

/**
 * Authentication Routes
 * 
 * Handles user authentication (register, login, profile)
 * Base path: /api/auth
 * 
 * Routes:
 * POST /register - Register a new user
 * POST /login    - Login and get JWT token
 * GET  /me       - Get current logged in user (protected)
 */

const router = express.Router();

// Register a new user
router.post("/register", register);

// Login user
router.post("/login", login);

// Get current logged in user (protected)
router.get("/me", protect, getMe);

export default router;
