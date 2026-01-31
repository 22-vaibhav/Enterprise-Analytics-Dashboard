require("dotenv").config();
const config = require("./config");

const express = require("express");
const axios = require("axios");
const cors = require("cors");

const verifyToken = require("./middleware/auth");
const rateLimiter = require("./middleware/rateLimiter");
const logger = require("./middleware/logger");


const app = express();
app.use(express.json());

app.use(
    cors({
        origin: "http://localhost:5173", // frontend
        credentials: true,
    })
);

app.use(rateLimiter); // rate limiter

app.use(logger); // logger


app.get("/health", (req, res) => {
    res.json({
        status: "API Gateway is running",
        data: "Vaibhav"
    });
});

// Forward to Auth Service
app.use("/auth", async (req, res) => {
    try {
        const path = req.originalUrl.replace("/auth", "");

        const response = await axios({
            method: req.method,
            url: `${config.authServiceUrl}${path}`,
            data: req.body,
            headers: {
                "Content-Type": "application/json",
            },
        });

        res.status(response.status).json(response.data);
    } catch (err) {
        console.error("Auth service error:", err.response?.data || err.message);
        res.status(err.response?.status || 500).json({
            message: err.response?.data?.message || "Auth service error",
        });
    }
});


// Forward to Order Service
app.use("/orders", verifyToken, async (req, res) => {
    try {
        const path = req.originalUrl.replace("/orders", "");

        const response = await axios({
            method: req.method,
            url: `${config.orderServiceUrl}${path || "/orders"}`,
            data: req.body,
            headers: {
                "x-user": JSON.stringify(req.user),
                "Content-Type": "application/json",
            },
            responseType: path.startsWith("/export")
                ? "stream"
                : "json",
        });

        if (path.startsWith("/export")) {
            res.set(response.headers);
            response.data.pipe(res);
            return;
        }

        res.status(response.status).json(response.data);
    } catch (err) {
        console.error(
            "Order service error:",
            err.response?.data || err.message
        );

        res.status(err.response?.status || 500).json({
            message:
                err.response?.data?.message || "Order service error",
        });
    }
});


app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Internal Gateway Error" });
});

app.listen(config.port, () => {
    console.log("API Gateway running on port 4000");
});
