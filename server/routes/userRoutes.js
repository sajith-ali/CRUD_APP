import express from "express";
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    changePassword,
} from "../controllers/userController.js";
import { protect, authorize } from "../middlewares/auth.js";

/**
 * User Routes
 * 
 * CRUD operations for users
 * All routes are protected (require authentication)
 * Base path: /api/users
 * 
 * Routes:
 * GET    /          - Get all users (admin only)
 * GET    /:id       - Get user by ID (admin or self)
 * POST   /          - Create a new user (admin only)
 * PUT    /:id       - Update user (admin or self)
 * DELETE /:id       - Delete user (admin only)
 * PUT    /:id/password - Change password (self only)
 */

const router = express.Router();

// Get all users (admin only)
router.get("/", protect, authorize("admin"), getAllUsers);

// Get user by ID (admin can view any, users can view themselves)
router.get("/:id", protect, getUserById);

// Create a new user (admin only)
router.post("/", protect, authorize("admin"), createUser);

// Update user (admin can update any, users can update themselves)
router.put("/:id", protect, updateUser);

// Delete user (admin only)
router.delete("/:id", protect, authorize("admin"), deleteUser);

// Change password (users can only change their own)
router.put("/:id/password", protect, changePassword);

export default router;
