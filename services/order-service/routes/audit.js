const express = require("express");
const AuditLog = require("../models/AuditLogs");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const user = JSON.parse(req.headers["x-user"]);

    if (user.role !== "ANALYST") {
      return res.status(403).json({ message: "Access denied" });
    }

    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(100); // latest 100 logs

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch audit logs" });
  }
});

module.exports = router;
