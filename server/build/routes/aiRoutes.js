"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authenticateUser_1 = require("../middlewares/authenticateUser");
const aiController_1 = require("../controllers/aiController");
const aiRouter = express_1.default.Router();
aiRouter.use(authenticateUser_1.authenticateUser);
aiRouter.post("/generate-invoice", aiController_1.generateInvoice);
aiRouter.post("/generate-reminder", aiController_1.generateReminderContent);
aiRouter.get("/insights", aiController_1.getInvoicesInsights);
exports.default = aiRouter;
