import User from "../models/User.js";
import ApiResponse from "../utils/ApiResponse.js";
import { generateToken } from "../utils/jwt.js";
import { registerSchema, loginSchema } from "../validators/userValidator.js";

// POST /api/auth/register - Register new user
export const register = async (req, res, next) => {
    try {
        const { error, value } = registerSchema.validate(req.body, { abortEarly: false });
        if (error) { error.isJoi = true; return next(error); }

        const { name, user_name, email, password, role, privileges } = value;

        const existingUser = await User.findOne({ $or: [{ email }, { user_name }] });
        if (existingUser) {
            const field = existingUser.email === email ? "Email" : "Username";
            return ApiResponse.error(res, 400, `${field} already exists`);
        }

        const user = await User.create({ name, user_name, email, password, role, privileges });
        const token = generateToken({ id: user._id, role: user.role });

        return ApiResponse.success(res, 201, "User registered successfully", { user, token });
    } catch (error) {
        next(error);
    }
};

// POST /api/auth/login - Login user
export const login = async (req, res, next) => {
    try {
        const { error, value } = loginSchema.validate(req.body, { abortEarly: false });
        if (error) { error.isJoi = true; return next(error); }

        const { user_name, email, password } = value;

        const user = await User.findOne({
            $or: [{ user_name: user_name || "" }, { email: email || "" }],
        }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return ApiResponse.error(res, 401, "Invalid credentials");
        }

        const token = generateToken({ id: user._id, role: user.role });
        return ApiResponse.success(res, 200, "Login successful", { user: user.toJSON(), token });
    } catch (error) {
        next(error);
    }
};

// GET /api/auth/me - Get current user profile
export const getMe = async (req, res, next) => {
    try {
        return ApiResponse.success(res, 200, "User profile retrieved", { user: req.user });
    } catch (error) {
        next(error);
    }
};
