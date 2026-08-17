export interface AuditLogOptions {
    userId?: string;
    userName?: string;
    userEmail?: string;
    action: string;
    module: string;
    entityId?: string;
    ipAddress?: string;
    userAgent?: string;
    details?: any;
}
export declare function logAudit(options: AuditLogOptions): Promise<void>;
