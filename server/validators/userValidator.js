import Joi from "joi";

const PRIVILEGES = ["read", "write", "edit", "delete"];

// Register new user
export const registerSchema = Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    user_name: Joi.string().trim().lowercase().min(3).max(30).pattern(/^[a-zA-Z0-9_]+$/).required(),
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required()
        .messages({ "string.pattern.base": "Password must contain uppercase, lowercase, and number" }),
    role: Joi.string().valid("user", "admin").default("user"),
    privileges: Joi.array().items(Joi.string().valid(...PRIVILEGES)).default(["read"]),
});

// Login with username or email
export const loginSchema = Joi.object({
    user_name: Joi.string().trim().lowercase(),
    email: Joi.string().trim().lowercase().email(),
    password: Joi.string().required(),
}).or("user_name", "email");

// Update user (all fields optional)
export const updateUserSchema = Joi.object({
    name: Joi.string().trim().min(2).max(50),
    user_name: Joi.string().trim().lowercase().min(3).max(30).pattern(/^[a-zA-Z0-9_]+$/),
    email: Joi.string().trim().lowercase().email(),
    role: Joi.string().valid("user", "admin"),
    privileges: Joi.array().items(Joi.string().valid(...PRIVILEGES)),
}).min(1);

// Change password
export const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required()
        .invalid(Joi.ref("currentPassword"))
        .messages({ "any.invalid": "New password must be different from current password" }),
});

// Admin create user (same as register)
export const createUserSchema = registerSchema;
