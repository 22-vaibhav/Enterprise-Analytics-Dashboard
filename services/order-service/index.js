require("dotenv").config();

const express = require("express");
const app = express();

const PORT = process.env.PORT;

const mongoose = require("mongoose");

const Order = require("./models/Order");
const analyticsRoutes = require("./routes/analytics");
const exportRoutes = require("./routes/export");
const logAudit = require("./utils/auditLogger");
const auditRoutes = require("./routes/audit");


mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("Order DB connected"))
  .catch(err => console.error(err));

app.use(express.json());

app.use((req, res, next) => {
  const userHeader = req.headers["x-user"];

  if (userHeader) {
    try {
      req.user = JSON.parse(userHeader);
    } catch (err) {
      return res.status(400).json({ message: "Invalid user header" });
    }
  }

  next();
});

app.get("/health", (req, res) => {
  res.json({
    status: "Order Service is running",
    data: "Vaibhav"
  });
});

app.post("/orders", async (req, res) => {
  try {
    let user;

    try {
      user = JSON.parse(req.headers["x-user"]);
    } catch {
      return res.status(401).json({
        message: "Unauthorized: user info missing",
      });
    }

    const { amount, category } = req.body;

    if (!amount || !category) {
      return res.status(400).json({
        message: "Amount and category required",
      });
    }

    const order = await Order.create({
      userEmail: user.email,
      amount,
      category,
    });

    await logAudit({
      user,
      action: "CREATE_ORDER",
      service: "ORDER_SERVICE",
      metadata: { orderId: order._id },
    });

    res.status(201).json(order);
  } catch (err) {
    console.error("Create order failed:", err);
    res.status(500).json({ message: "Failed to create order" });
  }
});



app.get("/orders", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const orders = await Order.find({
      userEmail: req.user.email,
    });

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});


app.use("/analytics", analyticsRoutes); // for analytics
app.use("/export", exportRoutes); // for csv
app.use("/audit-logs", auditRoutes); // for logs

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});
