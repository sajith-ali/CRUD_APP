// Standardized API Response - { success, message, data/errors, statusCode }

class ApiResponse {
    static success(res, statusCode, message, data = null) {
        return res.status(statusCode).json({ success: true, message, data, statusCode });
    }

    static error(res, statusCode, message, errors = null) {
        return res.status(statusCode).json({ success: false, message, errors, statusCode });
    }
}

export default ApiResponse;
