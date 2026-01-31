const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    userEmail: String,
    role: String,
    action: String,        // e.g. "CREATE_ORDER", "DOWNLOAD_CSV"
    service: String,       // e.g. "ORDER_SERVICE"
    metadata: Object,      // optional extra info
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
