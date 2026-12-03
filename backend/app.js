const express = require("express");
const cors = require("cors");
const morgan= require("morgan")
const paymentRoutes = require("./src/routes/payment.route.js");
const authroutes = require("./src/routes/auth.route.js");
const orderroute=require("./src/routes/order.route.js")
const productroute=require("./src/routes/product.route.js")

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://green-kart-tawny.vercel.app/"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
app.use(morgan("dev")) 
app.use(express.json());

app.use("/api/products",productroute)
app.use("/api/orders",orderroute);
app.use("/api/auth", authroutes);
app.use("/api/payment", paymentRoutes);


module.exports = app;