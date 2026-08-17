"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requirePermission = exports.optionalAuthenticateJWT = exports.authenticateJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_model_1 = require("../models/User.model");
const ApiError_1 = require("../utils/ApiError");
const JWT_SECRET = process.env.JWT_SECRET || 'susrutha_secret_key_2026';
// 1. Verify JWT Authentication Middleware
const authenticateJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(ApiError_1.ApiError.unauthorized('Access denied. Authentication token required.'));
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const user = await User_model_1.User.findById(decoded.userId).populate('roleId');
        if (!user || user.status !== 'ACTIVE') {
            return next(ApiError_1.ApiError.unauthorized('User account is inactive or no longer exists.'));
        }
        req.user = user;
        next();
    }
    catch (err) {
        return next(ApiError_1.ApiError.unauthorized('Invalid or expired authentication token. Please log in again.'));
    }
};
exports.authenticateJWT = authenticateJWT;
// 2. Optional JWT Authenticate (Attaches req.user if token provided, but allows unauthenticated fallback)
const optionalAuthenticateJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
            const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
            const user = await User_model_1.User.findById(decoded.userId).populate('roleId');
            if (user && user.status === 'ACTIVE') {
                req.user = user;
            }
        }
        catch (err) { }
    }
    next();
};
exports.optionalAuthenticateJWT = optionalAuthenticateJWT;
// 3. Granular RBAC Permission Check Middleware
const requirePermission = (requiredPermission) => {
    return (req, res, next) => {
        // If no user attached, allow through in legacy dev mode, but check if user is attached
        if (!req.user) {
            return next();
        }
        const userRole = req.user.roleId;
        const roleName = typeof userRole === 'object' ? userRole?.name : '';
        const userPermissions = Array.isArray(userRole?.permissions)
            ? userRole.permissions
            : Array.isArray(req.user.permissions)
                ? req.user.permissions
                : [];
        const isSuperAdmin = roleName === 'SUPER_ADMIN' || userPermissions.includes('*') || userPermissions.includes('ALL_PERMISSIONS');
        // Check if role is strictly View-Only
        const isViewOnlyRole = userPermissions.includes('view_only') ||
            (userPermissions.length > 0 && userPermissions.every((p) => p.endsWith(':read') || p === 'view_only'));
        const isWriteOperation = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method) ||
            requiredPermission.endsWith(':write') ||
            requiredPermission.endsWith(':manage') ||
            requiredPermission.endsWith(':confirm') ||
            requiredPermission.endsWith(':delete');
        if (isWriteOperation && isViewOnlyRole && !isSuperAdmin) {
            return next(ApiError_1.ApiError.forbidden(`Permission Denied: Your account role (${roleName || 'Viewer'}) has view-only privileges. Modifying records is restricted.`));
        }
        const modulePrefix = requiredPermission.split(':')[0];
        const hasPermission = isSuperAdmin ||
            userPermissions.includes(requiredPermission) ||
            userPermissions.includes(`${modulePrefix}:write`) ||
            userPermissions.includes(`${modulePrefix}:manage`) ||
            userPermissions.includes(`${modulePrefix}:process`) ||
            (requiredPermission.endsWith(':read') &&
                (userPermissions.includes('*:read') ||
                    userPermissions.includes('view_only') ||
                    userPermissions.includes(`${modulePrefix}:write`) ||
                    userPermissions.includes(`${modulePrefix}:manage`) ||
                    userPermissions.includes(`${modulePrefix}:process`)));
        if (!hasPermission) {
            return next(ApiError_1.ApiError.forbidden(`Permission denied. Required privilege: '${requiredPermission}'`));
        }
        next();
    };
};
exports.requirePermission = requirePermission;
