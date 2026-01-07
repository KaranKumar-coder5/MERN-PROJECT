const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

/**
 * ==========================
 * CREATE ORDER (USER)
 * ==========================
 */
router.post("/", verifyToken, async (req, res) => {
  try {
    const { product, amount } = req.body;

    const order = new Order({
      userId: req.user.id,
      product,
      amount,
      status: "completed",
    });

    await order.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * ==========================
 * ANALYTICS (ADMIN ONLY)
 * ==========================
 */
router.get("/analytics", verifyToken, isAdmin, async (req, res) => {
  try {
    // Total revenue
    const totalRevenueAgg = await Order.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // Product-wise sales
    const productSales = await Order.aggregate([
      {
        $group: {
          _id: "$product",
          count: { $sum: 1 },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Week-wise sales
    const weeklySales = await Order.aggregate([
      {
        $group: {
          _id: { $week: "$createdAt" },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalRevenue: totalRevenueAgg[0]?.total || 0,
      productSales,
      mostSoldProduct: productSales.length ? productSales[0] : null,
      leastSoldProduct: productSales.length
        ? productSales[productSales.length - 1]
        : null,
      weeklySales,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
