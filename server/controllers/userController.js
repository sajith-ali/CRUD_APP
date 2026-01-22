import User from "../models/User.js";
import ApiResponse from "../utils/ApiResponse.js";
import { createUserSchema, updateUserSchema, changePasswordSchema } from "../validators/userValidator.js";

// GET /api/users - Get all users (admin only)
export const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        return ApiResponse.success(res, 200, "Users retrieved", { count: users.length, users });
    } catch (error) {
        next(error);
    }
};

// GET /api/users/:id - Get user by ID (admin or self)
export const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.user.role !== "admin" && req.user._id.toString() !== id) {
            return ApiResponse.error(res, 403, "Can only view your own profile");
        }

        const user = await User.findById(id);
        if (!user) return ApiResponse.error(res, 404, "User not found");

        return ApiResponse.success(res, 200, "User retrieved", { user });
    } catch (error) {
        next(error);
    }
};

// POST /api/users - Create user (admin only)
export const createUser = async (req, res, next) => {
    try {
        const { error, value } = createUserSchema.validate(req.body, { abortEarly: false });
        if (error) { error.isJoi = true; return next(error); }

        const { name, user_name, email, password, role, privileges } = value;

        const existingUser = await User.findOne({ $or: [{ email }, { user_name }] });
        if (existingUser) {
            const field = existingUser.email === email ? "Email" : "Username";
            return ApiResponse.error(res, 400, `${field} already exists`);
        }

        const user = await User.create({ name, user_name, email, password, role, privileges });
        return ApiResponse.success(res, 201, "User created", { user });
    } catch (error) {
        next(error);
    }
};

// PUT /api/users/:id - Update user (admin or self)
export const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const isSelf = req.user._id.toString() === id;
        const isAdmin = req.user.role === "admin";

        if (!isAdmin && !isSelf) {
            return ApiResponse.error(res, 403, "Can only update your own profile");
        }

        const { error, value } = updateUserSchema.validate(req.body, { abortEarly: false });
        if (error) { error.isJoi = true; return next(error); }

        // Regular users cannot change role or privileges
        if (!isAdmin) {
            delete value.role;
            delete value.privileges;
        }

        // Check for duplicate username/email
        if (value.user_name || value.email) {
            const existingUser = await User.findOne({
                _id: { $ne: id },
                $or: [{ user_name: value.user_name || "" }, { email: value.email || "" }],
            });
            if (existingUser) {
                const field = existingUser.email === value.email ? "Email" : "Username";
                return ApiResponse.error(res, 400, `${field} already exists`);
            }
        }

        const user = await User.findByIdAndUpdate(id, value, { new: true, runValidators: true });
        if (!user) return ApiResponse.error(res, 404, "User not found");

        return ApiResponse.success(res, 200, "User updated", { user });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/users/:id - Delete user (admin only)
export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.user._id.toString() === id) {
            return ApiResponse.error(res, 400, "Cannot delete your own account");
        }

        const user = await User.findByIdAndDelete(id);
        if (!user) return ApiResponse.error(res, 404, "User not found");

        return ApiResponse.success(res, 200, "User deleted", null);
    } catch (error) {
        next(error);
    }
};

// PUT /api/users/:id/password - Change password (self only)
export const changePassword = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.user._id.toString() !== id) {
            return ApiResponse.error(res, 403, "Can only change your own password");
        }

        const { error, value } = changePasswordSchema.validate(req.body, { abortEarly: false });
        if (error) { error.isJoi = true; return next(error); }

        const user = await User.findById(id).select("+password");
        if (!user) return ApiResponse.error(res, 404, "User not found");

        if (!(await user.comparePassword(value.currentPassword))) {
            return ApiResponse.error(res, 401, "Current password is incorrect");
        }

        user.password = value.newPassword;
        await user.save();

        return ApiResponse.success(res, 200, "Password changed", null);
    } catch (error) {
        next(error);
    }
};
