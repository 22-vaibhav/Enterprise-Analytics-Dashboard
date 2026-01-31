const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        userEmail: {
            type: String,
            required: true,
        },
        amount: {
            type: Number,
            required: true,
        },
        category: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ["CREATED", "COMPLETED"],
            default: "CREATED",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
