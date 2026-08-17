import mongoose from 'mongoose';
/**
 * Resolves a branch reference (ObjectId string or code like 'KTK', 'VND') to a valid Mongoose ObjectId.
 * Returns null if 'ALL' or empty.
 * Returns a non-matching ObjectId if the branch code does not exist in DB, preventing CastErrors.
 */
export declare function resolveBranchObjectId(branchRef?: any): Promise<mongoose.Types.ObjectId | null>;
/**
 * Resolves array of branch references (ObjectIds or codes) to array of valid Mongoose ObjectIds for document save/update.
 */
export declare function resolveBranchObjectIds(branchRefs?: any): Promise<mongoose.Types.ObjectId[]>;
