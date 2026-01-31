const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const logAudit = require("../utils/auditLogger");

router.get("/csv", async (req, res) => {
    try {
        let user;

        try {
            user = JSON.parse(req.headers["x-user"]);
        } catch {
            return res.status(401).json({ message: "Unauthorized" });
        }

        let filter = {};

        // ROLE BASED FILTER
        if (user.role === "CUSTOMER") {
            filter.userEmail = user.email;
        }
        // ANALYST → no filter (all orders)

        const orders = await Order.find(filter)
            .sort({ createdAt: -1 })
            .lean();

        let csv = "orderId,userEmail,createdAt,amount,category,status\r\n";

        for (const order of orders) {
            csv +=
                order._id + "," +
                order.userEmail + "," +
                new Date(order.createdAt).toISOString().split("T")[0] + "," +
                order.amount + "," +
                order.category + "," +
                order.status + "\r\n";
        }


        res.setHeader(
            "Content-Type",
            "text/csv; charset=utf-8"
        );
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=orders.csv"
        );

        await logAudit({
            user,
            action: "DOWNLOAD_CSV",
            service: "ORDER_SERVICE",
            metadata: {
                totalOrders: orders.length,
            },
        });

        res.status(200).send(csv);
    } catch (err) {
        console.error("CSV export failed:", err);
        res.status(500).json({ message: "Failed to export CSV" });
    }
});

module.exports = router;
