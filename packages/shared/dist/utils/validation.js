"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBarNumber = exports.validateBpm = exports.validateApiKey = exports.isValidUrl = exports.safeValidateData = exports.validateData = void 0;
const zod_1 = require("zod");
const validateData = (schema, data) => {
    try {
        return schema.parse(data);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            const issues = error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
            throw new Error(`Validation failed: ${issues.join(', ')}`);
        }
        throw error;
    }
};
exports.validateData = validateData;
const safeValidateData = (schema, data) => {
    try {
        const result = schema.parse(data);
        return { success: true, data: result };
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            const issues = error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
            return { success: false, error: `Validation failed: ${issues.join(', ')}` };
        }
        return { success: false, error: error instanceof Error ? error.message : 'Unknown validation error' };
    }
};
exports.safeValidateData = safeValidateData;
const isValidUrl = (url) => {
    try {
        new URL(url);
        return true;
    }
    catch {
        return false;
    }
};
exports.isValidUrl = isValidUrl;
const validateApiKey = (apiKey) => {
    return typeof apiKey === 'string' && apiKey.length > 10 && apiKey.startsWith('sk-');
};
exports.validateApiKey = validateApiKey;
const validateBpm = (bpm) => {
    return typeof bpm === 'number' && bpm >= 60 && bpm <= 200;
};
exports.validateBpm = validateBpm;
const validateBarNumber = (bar) => {
    return typeof bar === 'number' && bar >= 0 && Number.isInteger(bar);
};
exports.validateBarNumber = validateBarNumber;
