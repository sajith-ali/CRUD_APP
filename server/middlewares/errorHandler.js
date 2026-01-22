import ApiResponse from "../utils/ApiResponse.js";

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let errors = null;

    // Mongoose Validation Error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation Error";
        errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    }

    // Mongoose CastError (Invalid ObjectId)
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // Mongoose Duplicate Key Error
    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyPattern)[0];
        message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
        errors = [{ field, message }];
    }

    // JWT Errors
    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token";
    }
    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token expired";
    }

    // Joi Validation Error
    if (err.isJoi) {
        statusCode = 400;
        message = "Validation Error";
        errors = err.details.map((d) => ({ field: d.path.join("."), message: d.message }));
    }

    return ApiResponse.error(res, statusCode, message, errors);
};

export const notFoundHandler = (req, res) => {
    return ApiResponse.error(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
};

export default errorHandler;
