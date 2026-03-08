"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSchema = void 0;
const zod_1 = require("zod");
const validateSchema = (schema) => (req, res, next) => {
    try {
        schema.parse({ body: req.body, query: req.query, params: req.params });
        next();
    }
    catch (err) {
        if (err instanceof zod_1.ZodError) {
            return res.status(400).json({
                message: "Validation failed",
                //   ZodError exposes validation problems via the "issues" property.
                errors: err.issues.map((error) => ({
                    path: error.path.join("."),
                    message: error.message,
                })),
            });
        }
    }
};
exports.validateSchema = validateSchema;
