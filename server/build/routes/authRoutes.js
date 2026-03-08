"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validateSchema_1 = require("../middlewares/validateSchema");
const authSchema_1 = require("../schemas/authSchema");
const authController_1 = require("../controllers/authController");
const authenticateUser_1 = require("../middlewares/authenticateUser");
const authRouter = express_1.default.Router();
authRouter.post("/register", (0, validateSchema_1.validateSchema)(authSchema_1.registerUserSchema), authController_1.registerUser);
authRouter.post("/login", (0, validateSchema_1.validateSchema)(authSchema_1.loginUserSchema), authController_1.loginUser);
authRouter.use(authenticateUser_1.authenticateUser);
authRouter.get("/me", authController_1.getAuthUser);
authRouter.post("/logout", authController_1.logoutUser);
authRouter.patch("/update-profile", (0, validateSchema_1.validateSchema)(authSchema_1.updateUserProfileSchema), authController_1.updateUserProfile);
authRouter.patch("/update-password", (0, validateSchema_1.validateSchema)(authSchema_1.updateUserPasswordSchema), authController_1.updateUserPassword);
exports.default = authRouter;
