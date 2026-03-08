"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserProfile = exports.getAuthUser = exports.logoutUser = exports.loginUser = exports.registerUser = void 0;
exports.updateUserPassword = updateUserPassword;
const userModel_1 = __importDefault(require("../models/userModel"));
const logger_1 = __importDefault(require("../utils/logger"));
const auth_1 = require("../utils/auth");
const serverErrMsg = "Internal server error";
const registerUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    try {
        const existingUser = yield userModel_1.default.findOne({ email }).exec();
        if (existingUser) {
            return res
                .status(409)
                .json({ message: "Conflict: User already exists!" });
        }
        const newUser = yield userModel_1.default.create({ username, email, password });
        const token = (0, auth_1.generateAuthToken)(newUser);
        (0, auth_1.sendAuthCookie)(res, token);
        const userResponse = {
            _id: newUser._id,
            username: newUser.username,
            email: newUser.email,
        };
        return res
            .status(201)
            .json({ user: userResponse, message: "User registered successfully" });
    }
    catch (err) {
        logger_1.default.error(`Error registering user: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.registerUser = registerUser;
const loginUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, password } = req.body;
    const errMsg = "Invalid email or password";
    if (!email || !password) {
        return res.status(400).json({ message: errMsg });
    }
    try {
        const user = (yield userModel_1.default.findOne({ email })
            .select("+password")
            .exec());
        if (!user || !(yield user.comparePassword(password))) {
            return res.status(401).json({ message: errMsg });
        }
        const token = (0, auth_1.generateAuthToken)(user);
        (0, auth_1.sendAuthCookie)(res, token);
        return res.status(200).json({ message: "Logged in successfully", user });
    }
    catch (err) {
        logger_1.default.error(`Error logging in user: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.loginUser = loginUser;
const logoutUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        (0, auth_1.clearAuthCookie)(res);
        return res.status(200).json({ message: "Logged out successfully" });
    }
    catch (err) {
        logger_1.default.error(`Error logging out user: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.logoutUser = logoutUser;
const getAuthUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Unauthorized!" });
        }
        return res.status(200).json({ user });
    }
    catch (err) {
        logger_1.default.error(`Error getting auth user: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.getAuthUser = getAuthUser;
const updateUserProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    if (!userId) {
        return res.status(401).json({ message: " Unauthorized!" });
    }
    try {
        const updatedUser = yield userModel_1.default.findByIdAndUpdate(userId, req.body, {
            new: true,
            runValidators: true,
        }).exec();
        return res
            .status(200)
            .json({ message: "Profile updated successfully", user: updatedUser });
    }
    catch (err) {
        logger_1.default.error(`Error updating user profile: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.updateUserProfile = updateUserProfile;
function updateUserPassword(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const user = req.user;
            if (!user || !(yield user.comparePassword(req.body.oldPassword))) {
                return res
                    .status(400)
                    .json({ message: "Unauthorized. Invalid old password" });
            }
            try {
                user.password = req.body.newPassword;
                yield user.save();
                (0, auth_1.clearAuthCookie)(res);
                return res.status(200).json({
                    message: "Password updated successfully. Please login with new password",
                });
            }
            catch (err) {
                logger_1.default.error(`Error updating password: ${err}`);
                return res.status(400).json({ message: "Error updating password" });
            }
        }
        catch (err) {
            logger_1.default.error(`Error in update password: ${err}`);
            return res.status(500).json({ message: serverErrMsg });
        }
    });
}
