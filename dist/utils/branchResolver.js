"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveBranchObjectId = resolveBranchObjectId;
exports.resolveBranchObjectIds = resolveBranchObjectIds;
const mongoose_1 = __importDefault(require("mongoose"));
const Branch_model_1 = require("../models/Branch.model");
/**
 * Resolves a branch reference (ObjectId string or code like 'KTK', 'VND') to a valid Mongoose ObjectId.
 * Returns null if 'ALL' or empty.
 * Returns a non-matching ObjectId if the branch code does not exist in DB, preventing CastErrors.
 */
async function resolveBranchObjectId(branchRef) {
    if (!branchRef || branchRef === 'ALL' || branchRef === 'all')
        return null;
    const str = branchRef.toString().trim();
    if (!str)
        return null;
    if (mongoose_1.default.Types.ObjectId.isValid(str) && /^[0-9a-fA-F]{24}$/.test(str)) {
        return new mongoose_1.default.Types.ObjectId(str);
    }
    const branch = await Branch_model_1.Branch.findOne({ code: str.toUpperCase(), isDeleted: false });
    if (branch) {
        return branch._id;
    }
    // Dummy non-matching ObjectId so query safely yields 0 results instead of crashing with CastError
    return new mongoose_1.default.Types.ObjectId();
}
/**
 * Resolves array of branch references (ObjectIds or codes) to array of valid Mongoose ObjectIds for document save/update.
 */
async function resolveBranchObjectIds(branchRefs) {
    if (!branchRefs)
        return [];
    const list = Array.isArray(branchRefs) ? branchRefs : [branchRefs];
    const result = [];
    for (const item of list) {
        if (!item || item === 'ALL' || item === 'all')
            continue;
        const resolved = await resolveBranchObjectId(item);
        if (resolved) {
            result.push(resolved);
        }
    }
    return result;
}
