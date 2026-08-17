"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_model_1 = require("../models/User.model");
const Role_model_1 = require("../models/Role.model");
const Branch_model_1 = require("../models/Branch.model");
const ApiResponse_1 = require("../utils/ApiResponse");
const ApiError_1 = require("../utils/ApiError");
const auditLogger_1 = require("../utils/auditLogger");
class UserController {
    static async getAllUsers(req, res) {
        const users = await User_model_1.User.find({ isDeleted: { $ne: true } })
            .populate('roleId', 'name displayName')
            .populate('assignedBranchIds', 'name code')
            .select('-passwordHash');
        return res.status(200).json(ApiResponse_1.ApiResponse.success(users, 'Users fetched successfully'));
    }
    static async createUser(req, res) {
        const payload = { ...req.body };
        // Hash password
        const rawPassword = payload.password || 'SusruthaUser2026!';
        delete payload.password;
        payload.passwordHash = await bcryptjs_1.default.hash(rawPassword, 10);
        // Resolve roleId from roleCode or roleName if not provided
        if (!payload.roleId) {
            const roleCode = payload.roleCode || payload.roleName;
            let role = null;
            if (roleCode) {
                role = await Role_model_1.Role.findOne({
                    $or: [
                        { name: roleCode.toUpperCase() },
                        { displayName: { $regex: roleCode, $options: 'i' } },
                    ],
                    isDeleted: { $ne: true },
                });
            }
            // Fallback: use any active role
            if (!role)
                role = await Role_model_1.Role.findOne({ isDeleted: { $ne: true }, status: 'ACTIVE' });
            if (role)
                payload.roleId = role._id;
        }
        delete payload.roleCode;
        delete payload.roleName;
        // Resolve branchScope -> assignedBranchIds
        if (!payload.assignedBranchIds) {
            const branchScope = payload.branchScope || 'GLOBAL';
            delete payload.branchScope;
            if (branchScope !== 'GLOBAL') {
                const branch = await Branch_model_1.Branch.findOne({ code: branchScope, isDeleted: { $ne: true } });
                if (branch)
                    payload.assignedBranchIds = [branch._id];
            }
            else {
                // GLOBAL = access to all branches
                const allBranches = await Branch_model_1.Branch.find({ isDeleted: { $ne: true } }).select('_id');
                payload.assignedBranchIds = allBranches.map((b) => b._id);
            }
        }
        if (!payload.roleId) {
            return res.status(400).json({ success: false, message: 'No roles found in database. Please create a role first.' });
        }
        const user = await User_model_1.User.create(payload);
        const populatedUser = await User_model_1.User.findById(user._id)
            .populate('roleId', 'name displayName')
            .populate('assignedBranchIds', 'name code')
            .select('-passwordHash');
        await (0, auditLogger_1.logAudit)({
            action: 'USER_CREATED',
            module: 'USERS',
            entityId: user._id.toString(),
            details: {
                summary: `Created new staff user account "${user.name}" (${user.email})`,
                name: user.name,
                email: user.email,
                roleId: user.roleId,
            },
        });
        return res.status(201).json(ApiResponse_1.ApiResponse.success(populatedUser, 'User created successfully'));
    }
    static async updateUser(req, res) {
        const existing = await User_model_1.User.findById(req.params.id).populate('roleId');
        if (!existing)
            throw new ApiError_1.ApiError(404, 'User account not found');
        const payload = { ...req.body };
        if (payload.password) {
            payload.passwordHash = await bcryptjs_1.default.hash(payload.password, 10);
            delete payload.password;
        }
        if (payload.roleCode && !payload.roleId) {
            const role = await Role_model_1.Role.findOne({ name: payload.roleCode.toUpperCase(), isDeleted: { $ne: true } });
            if (role)
                payload.roleId = role._id;
            delete payload.roleCode;
        }
        // Protect root Super Admin user from demotion
        if (existing.email === 'admin@susruthaayurveda.com') {
            const superRole = await Role_model_1.Role.findOne({ name: 'SUPER_ADMIN' });
            if (superRole)
                payload.roleId = superRole._id;
        }
        const updated = await User_model_1.User.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, payload, { new: true, runValidators: true }).populate('roleId', 'name displayName').select('-passwordHash');
        await (0, auditLogger_1.logAudit)({
            action: 'USER_UPDATED',
            module: 'USERS',
            entityId: req.params.id,
            details: {
                summary: `Updated user account details for "${updated?.name || req.params.id}"`,
                modifiedKeys: Object.keys(payload),
                name: updated?.name,
                email: updated?.email,
            },
        });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(updated, 'User updated successfully'));
    }
    static async deleteUser(req, res) {
        const existing = await User_model_1.User.findById(req.params.id).populate('roleId');
        if (existing && (existing.email === 'admin@susruthaayurveda.com' || existing.roleId?.name === 'SUPER_ADMIN')) {
            throw new ApiError_1.ApiError(400, 'Immutable Super Admin user account cannot be deleted.');
        }
        await User_model_1.User.findOneAndUpdate({ _id: req.params.id }, { isDeleted: true }, { new: true });
        await (0, auditLogger_1.logAudit)({
            action: 'USER_DELETED',
            module: 'USERS',
            entityId: req.params.id,
            details: {
                summary: `Soft-deleted user account (ID: ${req.params.id})`,
            },
        });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(null, 'User deleted successfully'));
    }
}
exports.UserController = UserController;
