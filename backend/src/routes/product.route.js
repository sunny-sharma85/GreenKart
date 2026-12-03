const express = require("express");
const router = express.Router();
const {
  getProducts,
  createProduct,
  seedDummyProducts,
} = require("../controllers/productcontroller");

router.get("/", getProducts);
router.post("/", createProduct);
router.post("/seed", seedDummyProducts);

module.exports = router;