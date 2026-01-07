const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    product: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: "completed",
    },
  },
  {
    timestamps: true, // ✅ REQUIRED FOR WEEKLY GRAPH
  }
);

module.exports = mongoose.model("Order", orderSchema);
