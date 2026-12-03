const Razorpay = require("razorpay");
const crypto = require("crypto");
const config = require("../config/config");

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: config.RAZORPAY_ID_KEY,
    key_secret: config.RAZORPAY_SECRET_KEY,
  });
};

// POST /api/payment/create-order
const createOrder = async (req, res) => {
  try {
    const amount = Number(req.body?.amount);

    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount (in INR) is required",
      });
    }

    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // INR -> paise
      currency: "INR",
      receipt: `gk_rcpt_${Date.now()}`,
    });

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Razorpay order",
    });
  }
};

// POST /api/payment/verify
const verifyPayment = (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderDetails,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification fields",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", config.RAZORPAY_SECRET_KEY)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      orderDetails,
    });
  } catch (error) {
    console.error("Verify error:", error);
    return res.status(500).json({
      success: false,
      message: "Error verifying payment",
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};