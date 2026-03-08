"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createInvoiceSchema = void 0;
const zod_1 = require("zod");
const invoiceItemSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Item description is required"),
    quantity: zod_1.z.number().min(1, "Quantity must be at least 1"),
    price: zod_1.z.number().min(0, "Price must be non-negative"),
    taxPercentage: zod_1.z.number().min(0).max(100, "Tax must be between 0 and 100"),
    total: zod_1.z.number().min(0, "Total must be non-negative"),
});
const invoiceSchema = zod_1.z.object({
    user: zod_1.z.string().optional(),
    invoiceNumber: zod_1.z.string().min(1, "Invoice number is required"),
    issueDate: zod_1.z.date().refine((date) => date instanceof Date, {
        message: "Invalid date",
    }),
    dueDate: zod_1.z.date().refine((date) => date instanceof Date, {
        message: "Invalid date",
    }),
    billFrom: zod_1.z.object({
        businessName: zod_1.z.string().min(1, "Business name is required"),
        email: zod_1.z.string().email({ message: "Invalid email" }),
        address: zod_1.z.string().min(1, "Address is required"),
        phoneNumber: zod_1.z.string().min(1, "Phone number is required"),
    }),
    billTo: zod_1.z.object({
        clientName: zod_1.z.string().min(1, "Client name is required"),
        email: zod_1.z.string().email({ message: "Invalid email" }),
        address: zod_1.z.string().min(1, "Address is required"),
        phoneNumber: zod_1.z.string().min(1, "Phone number is required"),
    }),
    items: zod_1.z.array(invoiceItemSchema).min(1, "At least one item is required"),
    notes: zod_1.z.string().min(1, "Notes are required"),
    paymentTerms: zod_1.z.string().min(1, "Payment terms are required"),
    subTotal: zod_1.z.number().min(0, "Sub total must be non-negative"),
    taxTotal: zod_1.z.number().min(0, "Tax total must be non-negative"),
    total: zod_1.z.number().min(0, "Total must be non-negative"),
});
exports.createInvoiceSchema = invoiceSchema;
