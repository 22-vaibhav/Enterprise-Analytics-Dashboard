const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const logAudit = require("../utils/auditLogger");
const { getCache, setCache } = require("../utils/cache");


// total sales api
// router.get("/total-sales", async (req, res) => {
//     try {
//         const user = JSON.parse(req.headers["x-user"]);

//         let matchStage = {};

//         // Analyst logic
//         if (user.role === "ANALYST") {
//             if (req.query.email) {
//                 matchStage.userEmail = req.query.email;
//             }
//         }
//         // Customer logic
//         else {
//             matchStage.userEmail = user.email;
//         }

//         const result = await Order.aggregate([
//             { $match: matchStage },
//             { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
//         ]);

//         res.json({
//             totalRevenue: result[0]?.totalRevenue || 0,
//         });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Failed to calculate total sales" });
//     }
// });

// // daily sales api
// router.get("/daily-sales", async (req, res) => {
//     try {
//         const user = JSON.parse(req.headers["x-user"]);

//         let matchStage = {};

//         if (user.role === "ANALYST") {
//             if (req.query.email) {
//                 matchStage.userEmail = req.query.email;
//             }
//         } else {
//             matchStage.userEmail = user.email;
//         }

//         const result = await Order.aggregate([
//             { $match: matchStage },
//             {
//                 $group: {
//                     _id: {
//                         $dateToString: {
//                             format: "%Y-%m-%d",
//                             date: "$createdAt",
//                         },
//                     },
//                     dailyRevenue: { $sum: "$amount" },
//                 },
//             },
//             { $sort: { _id: 1 } },
//         ]);

//         res.json(result);
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Failed to get daily sales" });
//     }
// });

// // category sales api
// router.get("/category-sales", async (req, res) => {
//     try {
//         const user = JSON.parse(req.headers["x-user"]);

//         let matchStage = {};

//         if (user.role === "ANALYST") {
//             if (req.query.email) {
//                 matchStage.userEmail = req.query.email;
//             }
//         } else {
//             matchStage.userEmail = user.email;
//         }

//         const result = await Order.aggregate([
//             { $match: matchStage },
//             {
//                 $group: {
//                     _id: "$category",
//                     total: { $sum: "$amount" },
//                 },
//             },
//             { $sort: { total: -1 } },
//         ]);

//         res.json(result);
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Failed to get category sales" });
//     }
// });

// // sales status count api
// router.get("/sales-status-count", async (req, res) => {
//     try {
//         const user = JSON.parse(req.headers["x-user"]);

//         let matchStage = {};

//         if (user.role === "ANALYST") {
//             if (req.query.email) {
//                 matchStage.userEmail = req.query.email;
//             }
//         } else {
//             matchStage.userEmail = user.email;
//         }

//         const result = await Order.aggregate([
//             { $match: matchStage },
//             {
//                 $group: {
//                     _id: "$status",
//                     count: { $sum: 1 },
//                 },
//             },
//         ]);

//         res.json(result);
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Failed to get summary" });
//     }
// });

router.get("/summary", async (req, res) => {
    try {
        const user = JSON.parse(req.headers["x-user"]);

        // cache key
        const cacheKey = JSON.stringify({
            role: user.role,
            email: req.query.email || "ALL",
            from: req.query.from || "ALL",
            to: req.query.to || "ALL",
        });

        // get cache
        const cachedData = getCache(cacheKey);
        if (cachedData) {
            return res.json(cachedData);
        }

        let matchStage = {};

        if (user.role === "ANALYST") {
            if (req.query.email) {
                matchStage.userEmail = req.query.email;
            }
        } else {
            matchStage.userEmail = user.email;
        }

        // Date filter

        if (req.query.from || req.query.to) {
            matchStage.createdAt = {};

            if (req.query.from) {
                matchStage.createdAt.$gte = new Date(req.query.from);
            }

            if (req.query.to) {
                const toDate = new Date(req.query.to);
                toDate.setHours(23, 59, 59, 999); // full day include
                matchStage.createdAt.$lte = toDate;
            }
        }

        const [totalRevenue, dailySales, categorySales, statusCount] =
            await Promise.all([
                Order.aggregate([
                    { $match: matchStage },
                    {
                        $group: {
                            _id: null,
                            totalRevenue: { $sum: "$amount" },
                        },
                    },
                ]),

                Order.aggregate([
                    { $match: matchStage },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m-%d",
                                    date: "$createdAt",
                                },
                            },
                            dailyRevenue: { $sum: "$amount" },
                        },
                    },
                    { $sort: { _id: 1 } },
                ]),

                Order.aggregate([
                    { $match: matchStage },
                    {
                        $group: {
                            _id: "$category",
                            total: { $sum: "$amount" },
                        },
                    },
                    { $sort: { total: -1 } },
                ]),

                Order.aggregate([
                    { $match: matchStage },
                    {
                        $group: {
                            _id: "$status",
                            count: { $sum: 1 },
                        },
                    },
                ]),
            ]);

        const response = {
            totalRevenue: totalRevenue[0]?.totalRevenue || 0,
            dailySales,
            categorySales,
            statusCount,
        };

        setCache(cacheKey, response, 30); // set cache

        await logAudit({
            user,
            action: "VIEW_ANALYTICS",
            service: "ORDER_SERVICE",
            metadata: {
                emailFilter: req.query.email || "ALL",
                from: req.query.from || null,
                to: req.query.to || null,
            },
        });

        res.json(response);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch analytics summary" });
    }
});


module.exports = router;