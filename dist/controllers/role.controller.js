"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleController = void 0;
const Role_model_1 = require("../models/Role.model");
const ApiResponse_1 = require("../utils/ApiResponse");
const ApiError_1 = require("../utils/ApiError");
const auditLogger_1 = require("../utils/auditLogger");
class RoleController {
    static async getAllRoles(req, res) {
        const roles = await Role_model_1.Role.find({ isDeleted: { $ne: true } });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(roles, 'Roles fetched successfully'));
    }
    static async createRole(req, res) {
        const role = await Role_model_1.Role.create(req.body);
        await (0, auditLogger_1.logAudit)({
            action: 'ROLE_CREATED',
            module: 'RBAC',
            entityId: role._id.toString(),
            details: {
                summary: `Created new custom RBAC role "${role.displayName}" (${role.name})`,
                name: role.name,
                displayName: role.displayName,
                permissionsCount: role.permissions?.length || 0,
            },
        });
        return res.status(201).json(ApiResponse_1.ApiResponse.success(role, 'Role created successfully'));
    }
    static async updateRole(req, res) {
        const existing = await Role_model_1.Role.findById(req.params.id);
        if (!existing)
            throw new ApiError_1.ApiError(404, 'Role not found');
        if (existing.name === 'SUPER_ADMIN' || existing.isSystem) {
            req.body.permissions = ['*'];
            req.body.name = 'SUPER_ADMIN';
        }
        const updated = await Role_model_1.Role.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, req.body, { new: true, runValidators: true });
        await (0, auditLogger_1.logAudit)({
            action: 'ROLE_UPDATED',
            module: 'RBAC',
            entityId: req.params.id,
            details: {
                summary: `Configured permission matrix for role "${updated?.displayName || req.params.id}" (${updated?.permissions?.length || 0} permissions)`,
                name: updated?.name,
                displayName: updated?.displayName,
                permissions: updated?.permissions,
            },
        });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(updated, 'Role updated successfully'));
    }
    static async deleteRole(req, res) {
        const existing = await Role_model_1.Role.findById(req.params.id);
        if (existing && (existing.isSystem || existing.name === 'SUPER_ADMIN')) {
            throw new ApiError_1.ApiError(400, 'Immutable system role (SUPER_ADMIN) cannot be deleted.');
        }
        await Role_model_1.Role.findOneAndUpdate({ _id: req.params.id }, { isDeleted: true }, { new: true });
        await (0, auditLogger_1.logAudit)({
            action: 'ROLE_DELETED',
            module: 'RBAC',
            entityId: req.params.id,
            details: {
                summary: `Deleted RBAC system role (ID: ${req.params.id})`,
            },
        });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(null, 'Role deleted successfully'));
    }
}
exports.RoleController = RoleController;
