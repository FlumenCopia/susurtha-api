"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAudit = logAudit;
const AuditLog_model_1 = __importDefault(require("../models/AuditLog.model"));
const logger_1 = require("./logger");
async function logAudit(options) {
    try {
        await AuditLog_model_1.default.create({
            user: options.userId ? options.userId : undefined,
            userName: options.userName || 'Super Admin',
            userEmail: options.userEmail || 'admin@susruthaayurveda.com',
            action: options.action,
            module: options.module,
            entityId: options.entityId || '',
            ipAddress: options.ipAddress || '127.0.0.1',
            userAgent: options.userAgent || 'Hospital Admin CMS',
            details: options.details || {},
            timestamp: new Date(),
        });
    }
    catch (error) {
        logger_1.logger.error(`Failed to record audit log: ${error.message}`);
    }
}
