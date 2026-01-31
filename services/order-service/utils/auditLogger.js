const AuditLog = require("../models/AuditLogs");

const logAudit = async ({
    user,
    action,
    service,
    metadata = {},
}) => {
    try {
        await AuditLog.create({
            userEmail: user.email,
            role: user.role,
            action,
            service,
            metadata,
        });
    } catch (err) {
        console.error("Audit log failed", err.message);
    }
};

module.exports = logAudit;
