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
exports.deleteInvoice = exports.updateInvoice = exports.getInvoice = exports.getAllInvoices = exports.createInvoice = void 0;
const invoiceModel_1 = __importDefault(require("../models/invoiceModel"));
const logger_1 = __importDefault(require("../utils/logger"));
const serverErrMsg = "Internal server error";
const createInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const existingInvoice = yield invoiceModel_1.default.findOne({
            invoiceNumber: req.body.invoiceNumber,
        }).exec();
        if (existingInvoice) {
            return res
                .status(409)
                .json({ message: "Conflict: Invoice already exists!" });
        }
        const invoice = (yield invoiceModel_1.default.create(Object.assign({ user: user._id }, req.body)));
        return res.status(201).json({ invoice, message: "Invoice created" });
    }
    catch (err) {
        logger_1.default.error(`Error creating invoice: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.createInvoice = createInvoice;
// export const createInvoice = async (req: Request, res: Response) => {
//   try {
//     const user = req.user as UserType;
//     const {
//       invoiceNumber,
//       issueDate,
//       dueDate,
//       billFrom,
//       billTo,
//       items,
//       notes,
//       paymentTerms,
//     } = req.body;
//     if (
//       !invoiceNumber ||
//       !issueDate ||
//       !dueDate ||
//       !billFrom ||
//       !billTo ||
//       !items ||
//       !notes ||
//       !paymentTerms
//     ) {
//       return res
//         .status(400)
//         .json({ message: "Invalid invoice data. All fields are required" });
//     }
//     let subTotal = 0;
//     let taxTotal = 0;
//     let total = 0;
//     items.forEach((item: InvoiceItemType) => {
//       subTotal += item.price * item.quantity;
//       taxTotal += (item.taxPercentage / 100) * item.price * item.quantity;
//       total += (1 + item.taxPercentage / 100) * item.price * item.quantity;
//     });
//     const invoice = (await Invoice.create({
//       user: user._id,
//       invoiceNumber,
//       issueDate,
//       dueDate,
//       billFrom,
//       billTo,
//       items,
//       notes,
//       paymentTerms,
//       subTotal,
//       taxTotal,
//       total,
//     })) as unknown as InvoiceType;
//     return res.status(201).json({ data: invoice, message: "Invoice created" });
//   } catch (err) {
//     logger.error(`Error creating invoice: ${err as string}`);
//     return res.status(500).json({ message:serverErrMsg });
//   }
// };
const getAllInvoices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const invoices = yield invoiceModel_1.default.find({ user: user._id })
            .populate("user", "username email")
            .exec();
        if (!invoices) {
            return res.status(404).json({ message: "Invoices not found" });
        }
        const totalInvoices = yield invoiceModel_1.default.countDocuments({ user: user._id });
        return res.status(200).json({ totalInvoices, invoices });
    }
    catch (err) {
        logger_1.default.error(`Error getting all invoices: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.getAllInvoices = getAllInvoices;
const getInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const invoiceId = req.params.id;
        if (!invoiceId || typeof invoiceId !== "string") {
            return res.status(400).json({ message: "Invalid invoice id" });
        }
        const invoice = yield invoiceModel_1.default.findById(req.params.id)
            .populate("user", "username email")
            .exec();
        if (!invoice) {
            throw new Error(`Invoice with id ${invoiceId} not found`);
        }
        return res.status(200).json(invoice);
    }
    catch (err) {
        logger_1.default.error(`Error getting invoice: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.getInvoice = getInvoice;
const updateInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const invoiceId = req.params.id;
        if (!invoiceId || typeof invoiceId !== "string") {
            return res.status(400).json({ message: "Invalid invoice id" });
        }
        const invoice = yield invoiceModel_1.default.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).exec();
        if (!invoice) {
            throw new Error(`Invoice with id ${invoiceId} not found`);
        }
        return res.status(200).json({ invoice, message: "Invoice updated" });
    }
    catch (err) {
        logger_1.default.error(`Error updating invoice: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.updateInvoice = updateInvoice;
const deleteInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const invoiceId = req.params.id;
        if (!invoiceId || typeof invoiceId !== "string") {
            return res.status(400).json({ message: "Invalid invoice id" });
        }
        const invoice = yield invoiceModel_1.default.findById(req.params.id).exec();
        if (!invoice) {
            throw new Error(`Invoice with id ${invoiceId} not found`);
        }
        yield invoiceModel_1.default.findByIdAndDelete(req.params.id).exec();
        return res.status(200).json({ message: "Invoice deleted" });
    }
    catch (err) {
        logger_1.default.error(`Error deleting invoice: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.deleteInvoice = deleteInvoice;
