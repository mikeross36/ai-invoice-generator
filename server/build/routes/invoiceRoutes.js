"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authenticateUser_1 = require("../middlewares/authenticateUser");
// import { validateSchema } from "../middlewares/validateSchema";
// import { createInvoiceSchema } from "../schemas/invoiceSchema";
const invoiceController_1 = require("../controllers/invoiceController");
const invoiceRouter = express_1.default.Router();
invoiceRouter.use(authenticateUser_1.authenticateUser);
invoiceRouter.post("/create", invoiceController_1.createInvoice);
invoiceRouter.get("/", invoiceController_1.getAllInvoices);
invoiceRouter.get("/:id", invoiceController_1.getInvoice);
invoiceRouter.patch("/update/:id", invoiceController_1.updateInvoice);
invoiceRouter.delete("/delete/:id", invoiceController_1.deleteInvoice);
exports.default = invoiceRouter;
