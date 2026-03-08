"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserPasswordSchema = exports.updateUserProfileSchema = exports.loginUserSchema = exports.registerUserSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.registerUserSchema = zod_1.default.object({
    body: zod_1.default
        .object({
        username: zod_1.default.string().min(3).max(50).nonempty("User name is required"),
        email: zod_1.default
            .string()
            .email({ pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })
            .nonempty("Email is required"),
        password: zod_1.default.string().min(8).max(50).nonempty("Password is required"),
        confirmPassword: zod_1.default
            .string()
            .min(8)
            .max(50)
            .nonempty("Confirm Password is required"),
    })
        .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    }),
});
exports.loginUserSchema = zod_1.default.object({
    body: zod_1.default.object({
        email: zod_1.default
            .string()
            .email({ pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })
            .nonempty("Email is required"),
        password: zod_1.default.string().min(8).max(50).nonempty("Password is required"),
    }),
});
exports.updateUserProfileSchema = zod_1.default.object({
    body: zod_1.default.object({
        username: zod_1.default.string().min(3).max(50).optional(),
        email: zod_1.default
            .string()
            .email({ pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })
            .optional(),
        businessName: zod_1.default.string().max(50).optional(),
        address: zod_1.default.string().max(200).optional(),
        phoneNumber: zod_1.default.string().max(20).optional(),
    }),
});
exports.updateUserPasswordSchema = zod_1.default.object({
    body: zod_1.default
        .object({
        oldPassword: zod_1.default
            .string()
            .min(8)
            .max(50)
            .nonempty("Old Password is required"),
        newPassword: zod_1.default.string().min(8).max(50).nonempty("Password is required"),
        confirmPassword: zod_1.default
            .string()
            .min(8)
            .max(50)
            .nonempty("Confirm Password is required"),
    })
        .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    }),
});
