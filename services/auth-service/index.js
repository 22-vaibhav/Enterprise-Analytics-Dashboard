require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 4001;

const authRoutes = require("./routes/auth");

app.use(express.json());

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("Auth DB connected"))
  .catch((err) => {
    console.error("Mongo connection error:", err);
    process.exit(1);
  });

app.get("/health", (req, res) => {
  res.json({
    status: "Auth Service is running",
  });
});

app.use("/", authRoutes);

app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});
