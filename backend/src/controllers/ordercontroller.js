const Order = require("../models/Order");

const ALLOWED_STATUSES = ["Confirmed", "Out for Delivery", "Delivered"];

// POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { items, totalAmount, eta } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items are required." });
    }

    const calculatedTotal =
      typeof totalAmount === "number" && totalAmount > 0
        ? totalAmount
        : items.reduce(
            (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
            0
          );

    const order = await Order.create({
      user: req.user._id || req.user.id,
      customerName:
        req.user.fullName || req.user.name || req.body.customerName || "Customer",
      customerEmail:
        req.user.email || req.body.customerEmail || "user@greenkart.app",
      items,
      totalAmount: calculatedTotal,
      eta: eta || "10 MINS",
      status: "Confirmed",
    });

    return res.status(201).json({ order });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Order save karne mein error aayi." });
  }
};

// GET /api/orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    if (req.user?.role && req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required." });
    }

    const orders = await Order.find().sort({ createdAt: -1 });
    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: "Orders fetch nahi ho paaye." });
  }
};

// PATCH /api/orders/:id/status (Admin)
const updateOrderStatus = async (req, res) => {
  try {
    if (req.user?.role && req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required." });
    }

    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Order nahi mila." });
    }

    return res.status(200).json({ order: updated });
  } catch (error) {
    return res.status(500).json({ message: "Status update nahi ho paaya." });
  }
};
// GET /api/orders/my -> Logged-in user ke apne orders
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: "Aapke orders load nahi ho paaye." });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
};