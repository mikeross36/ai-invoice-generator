"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearAuthCookie = exports.sendAuthCookie = exports.generateAuthToken = exports.jwtSecret = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
exports.jwtSecret = process.env.JWT_SECRET_KEY;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN;
const generateAuthToken = (user) => {
    if (!exports.jwtSecret || !jwtExpiresIn) {
        throw new Error("Jwt secret or expiration time is not defined!");
    }
    const token = jsonwebtoken_1.default.sign({ userId: user._id, email: user.email, iat: Math.floor(Date.now()) / 1000 }, exports.jwtSecret, { expiresIn: `${Number(jwtExpiresIn)}m`, algorithm: "HS256" });
    return token;
};
exports.generateAuthToken = generateAuthToken;
const sendAuthCookie = (res, token) => {
    res.cookie("authToken", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: Number(jwtExpiresIn) * 60 * 1000, // Convert minutes to milliseconds
    });
};
exports.sendAuthCookie = sendAuthCookie;
const clearAuthCookie = (res) => {
    res.clearCookie("authToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });
};
exports.clearAuthCookie = clearAuthCookie;
