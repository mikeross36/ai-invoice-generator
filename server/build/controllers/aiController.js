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
exports.getInvoicesInsights = exports.generateReminderContent = exports.generateInvoice = void 0;
const genai_1 = require("@google/genai");
const logger_1 = __importDefault(require("../utils/logger"));
const mongoose_1 = __importDefault(require("mongoose"));
const invoiceModel_1 = __importDefault(require("../models/invoiceModel"));
const googleApiKey = process.env.GOOGLE_API_KEY;
const llm = process.env.LLM;
const ai = new genai_1.GoogleGenAI({ apiKey: googleApiKey });
const serverErrMsg = "Internal server error";
const generateInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ message: "Text is required" });
        }
        // type 'GenerateContentParameters'.
        const prompt = `You are a financial expert invoice data extraction AI.
        Analyze the following text and extract the relevant information to create an invoice.
        The output MUST be a valid JSON object. The JSON object MUST contain the following properties:
        {
            "clientName": string,
            "email": string (if availabel),
            "address": string (if availabel),
            "items":[
                {
                    "name": string,
                    "quantity": number,
                    "price": number
                }
            ]
        }
        Here is the text to parse:
        -- TEXT START --
        ${JSON.stringify(text)}
        -- TEXT END --
        Extract the relevant information from the text and output only as a valid JSON object.`;
        const response = yield ai.models.generateContent({
            model: llm,
            contents: [prompt],
        });
        if (!response) {
            return res.status(500).json({ message: "AI response error" });
        }
        let responseText = response.text;
        if (typeof responseText !== "string") {
            if (typeof responseText === "function") {
                responseText = response.text;
            }
            else {
                throw new Error("Failed to extract text from AI response");
            }
        }
        const pureJSON = responseText === null || responseText === void 0 ? void 0 : responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        if (!pureJSON) {
            throw new Error("Failed to extract JSON from AI response");
        }
        const parsedData = JSON.parse(pureJSON);
        return res.status(200).json(parsedData);
    }
    catch (err) {
        logger_1.default.error(`Error generating invoice: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.generateInvoice = generateInvoice;
// generateReminderContent func from frontend sends invoiceId to backend
// backend finds invoice in db and generates reminder content using AI
const generateReminderContent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { invoiceId } = req.body;
        if (!invoiceId || !mongoose_1.default.Types.ObjectId.isValid(invoiceId)) {
            return res.status(400).json({ message: "Missing or invalid invoice Id" });
        }
        const invoice = (yield invoiceModel_1.default.findById(invoiceId));
        if (!invoice) {
            return res.status(404).json({ message: "Invoice not found" });
        }
        const prompt = `You are a financial expert and polite invoice reminder AI.
      Write a short and friendly reminder text to a client about an ovedued or upcoming invoice.
      Use the following invoice data to create text:
      - Client Name: ${invoice.billTo.clientName}
      - Invoice Number: ${invoice.invoiceNumber}
      - Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}
      - Total Amount: ${invoice.total.toFixed(2)}
      The tone should be friendly and profsional but clear and concice.
      Start the reminder with "Subject: Invoice Reminder for invoice ${invoice.invoiceNumber}".`;
        const response = yield ai.models.generateContent({
            model: llm,
            contents: [prompt],
        });
        if (!response) {
            return res.status(500).json({ message: "AI response error" });
        }
        return res.status(200).json({ reminderText: response.text });
    }
    catch (err) {
        logger_1.default.error(`Error generating reminder: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.generateReminderContent = generateReminderContent;
const getInvoicesInsights = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const invoices = yield invoiceModel_1.default.find({ user: (_a = req.user) === null || _a === void 0 ? void 0 : _a._id });
        if (invoices.length === 0) {
            return res.status(404).json({
                insights: ["No invoices found. Unable to get insights"],
            });
        }
        const totalInvoices = invoices.length;
        const paidInvoices = invoices.filter((invoice) => invoice.status === "Paid");
        const unpaidInvoices = invoices.filter((invoice) => invoice.status === "Unpaid");
        const paidTotal = paidInvoices.reduce((acc, invoice) => acc + invoice.total, 0);
        const unpaidTotal = unpaidInvoices.reduce((acc, invoice) => acc + invoice.total, 0);
        const dataSummary = {
            insights: [
                `Total invoices: ${totalInvoices}`,
                `Total paid invoices: ${paidInvoices.length}`,
                `Total unpaid invoices ${unpaidInvoices.length}`,
                `Paid total: ${paidTotal.toFixed(2)}`,
                `Unpaid total: ${unpaidTotal.toFixed(2)}`,
                `Recent invoices (last 5): ${invoices
                    .slice(-5)
                    .map((invoice) => {
                    return `${invoice.invoiceNumber} - ${invoice.total.toFixed(2)}`;
                })
                    .join(",")}`,
            ],
        };
        const prompt = `You are a friendly and professional invoice insights AI for a small business owner.
    Based on the following summary of their invoice data, provide 2 or 3 concise and actionable suggestions 
    for the business owner to improve their business. Each insight should be a short string in a JSON array.
    The insights should be encouraging and helpful. Do not just repeat the data provided in the summary.
    For example, if there is a high unpaid total balance, you might suggest that they shoud focus on ther 
    collecton efforts and suggest sending reminders to their customers. If revenue is high, be encouraging.
    Here is the data summary:
    -- SUMMARY START --
    ${JSON.stringify(dataSummary)}
    -- SUMMARY END --

    Return your response as a valid JSON object with a single key named "insights" which is an array of strings.
    Example response: {"insights": [
      "Your revenue is looking strong this month. Keep up the good work!",
      "You have a high unpaid total balance. Consider sending reminders to your clients.",
      "Your collection efforts are looking strong. Keep up the good work!"
    ]}`;
        const response = yield ai.models.generateContent({
            model: llm,
            contents: [prompt],
        });
        if (!response) {
            return res.status(500).json({ message: "AI response error" });
        }
        const responseText = response.text;
        const jsonData = responseText === null || responseText === void 0 ? void 0 : responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        if (!jsonData) {
            throw new Error("Failed to extract JSON data from AI response");
        }
        const insightsData = JSON.parse(jsonData);
        // console.log(insightsData);
        return res.status(200).json(insightsData);
    }
    catch (err) {
        logger_1.default.error(`Error generating insights: ${err}`);
        return res.status(500).json({ message: serverErrMsg });
    }
});
exports.getInvoicesInsights = getInvoicesInsights;
