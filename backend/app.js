const express = require("express");
const cors = require("cors");
const morgan= require("morgan")
const paymentRoutes = require("./src/routes/payment.route.js");
const authroutes = require("./src/routes/auth.route.js");
const orderroute=require("./src/routes/order.route.js")
const productroute=require("./src/routes/product.route.js")

const app = express();

app.use(cors());
app.use(morgan("dev"))
app.use(express.json());

app.use("/api/products",productroute)
app.use("/api/orders",orderroute);
app.use("/api/auth", authroutes);
app.use("/api/payment", paymentRoutes);


module.exports = app;