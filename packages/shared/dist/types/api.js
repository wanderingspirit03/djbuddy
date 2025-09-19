"use strict";
/**
 * API Types for DJ Buddy Server
 * Common interfaces for HTTP requests and responses
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorCode = void 0;
// Error Types
var ErrorCode;
(function (ErrorCode) {
    // Client Errors (4xx)
    ErrorCode["BAD_REQUEST"] = "BAD_REQUEST";
    ErrorCode["UNAUTHORIZED"] = "UNAUTHORIZED";
    ErrorCode["FORBIDDEN"] = "FORBIDDEN";
    ErrorCode["NOT_FOUND"] = "NOT_FOUND";
    ErrorCode["RATE_LIMITED"] = "RATE_LIMITED";
    ErrorCode["VALIDATION_ERROR"] = "VALIDATION_ERROR";
    // Server Errors (5xx)
    ErrorCode["INTERNAL_ERROR"] = "INTERNAL_ERROR";
    ErrorCode["SERVICE_UNAVAILABLE"] = "SERVICE_UNAVAILABLE";
    ErrorCode["EXTERNAL_API_ERROR"] = "EXTERNAL_API_ERROR";
    // Business Logic Errors
    ErrorCode["INVALID_TOOL_CALL"] = "INVALID_TOOL_CALL";
    ErrorCode["GENERATION_FAILED"] = "GENERATION_FAILED";
    ErrorCode["SESSION_EXPIRED"] = "SESSION_EXPIRED";
})(ErrorCode || (exports.ErrorCode = ErrorCode = {}));
