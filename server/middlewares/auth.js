import { verifyToken } from "../utils/jwt.js";
import User from "../models/User.js";
import ApiResponse from "../utils/ApiResponse.js";

// Verify JWT token and attach user to request
export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer")) {
            return ApiResponse.error(res, 401, "No token provided");
        }

        const token = authHeader.split(" ")[1];
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.id);

        if (!user) {
            return ApiResponse.error(res, 401, "User not found");
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError") {
            return ApiResponse.error(res, 401, "Invalid token");
        }
        if (error.name === "TokenExpiredError") {
            return ApiResponse.error(res, 401, "Token expired");
        }
        next(error);
    }
};

// Role-based access control
export const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return ApiResponse.error(res, 403, `Role '${req.user.role}' not authorized`);
    }
    next();
};

// Privilege-based access control
export const hasPrivilege = (privilege) => (req, res, next) => {
    if (req.user.role === "admin" || req.user.privileges.includes(privilege)) {
        return next();
    }
    return ApiResponse.error(res, 403, `Missing '${privilege}' privilege`);
};
