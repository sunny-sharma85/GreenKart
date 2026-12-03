// backend/src/controllers/product.controller.js
const Product = require("../models/Product");

const mapCategory = (rawCategory = "") => {
  const c = String(rawCategory).toLowerCase();
  if (
    c.includes("grocer") ||
    c.includes("food") ||
    c.includes("drink") ||
    c.includes("kitchen")
  ) {
    return "Grocery";
  }
  if (
    c.includes("cloth") ||
    c.includes("shirt") ||
    c.includes("dress") ||
    c.includes("shoe") ||
    c.includes("top") ||
    c.includes("men") ||
    c.includes("women")
  ) {
    return "Clothes";
  }
  return "Electronics";
};

// 1. Storefront / ProductsGrid ke liye
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.status(200).json({ products });
  } catch (error) {
    return res.status(500).json({ message: "Products load nahi ho paaye." });
  }
};

// 2. AdminPage se naya product add karne ke liye
const createProduct = async (req, res) => {
  try {
    const { name, category, price, oldPrice, unit, rating, image } = req.body;

    const cleanName = String(name || "").trim();
    const numericPrice = Number(price);

    if (!cleanName || Number.isNaN(numericPrice) || numericPrice <= 0) {
      return res
        .status(400)
        .json({ message: "Valid product name aur price zaroori hain." });
    }

    const numericOldPrice =
      oldPrice !== undefined && oldPrice !== null && oldPrice !== ""
        ? Number(oldPrice)
        : undefined;

    const numericRating =
      rating !== undefined && rating !== null && rating !== ""
        ? Number(rating)
        : 4.5;

    const newProduct = await Product.create({
      name: cleanName,
      category: mapCategory(category),
      price: numericPrice,
      oldPrice:
        numericOldPrice && !Number.isNaN(numericOldPrice)
          ? numericOldPrice
          : undefined,
      unit: String(unit || "1 pc").trim() || "1 pc",
      rating: Number.isNaN(numericRating) ? 4.5 : numericRating,
      image:
        String(image || "").trim() ||
        "https://cdn-icons-png.flaticon.com/512/3081/3081559.png",
    });

    return res.status(201).json({
      message: "Product successfully add ho gaya.",
      product: newProduct,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || "Product save nahi ho paaya." });
  }
};

// 3. DB ko ek baar DummyJSON se bharne ke liye
const seedDummyProducts = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit || 100), 1), 100);
    const response = await fetch(`https://dummyjson.com/products?limit=${limit}`);
    if (!response.ok) {
      return res
        .status(502)
        .json({ message: "DummyJSON se data fetch nahi ho paaya." });
    }

    const data = await response.json();
    const items = Array.isArray(data?.products) ? data.products : [];
    let count = 0;

    for (const item of items) {
      const name = String(item.title || "").trim();
      if (!name) continue;

      const price = Math.max(1, Math.round(Number(item.price || 199)));
      const discount = Number(item.discountPercentage || 0);
      const oldPrice =
        discount > 0 && discount < 90
          ? Math.max(price + 1, Math.round(price / (1 - discount / 100)))
          : Math.round(price * 1.25);

      const doc = {
        name,
        category: mapCategory(item.category),
        price,
        oldPrice,
        rating: Number(Number(item.rating || 4.3).toFixed(1)),
        image: item.thumbnail || item.images?.[0] || "",
      };

      await Product.findOneAndUpdate(
        { name: doc.name },
        { $set: doc },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
      count += 1;
    }

    return res.status(200).json({ message: "Seed complete.", count });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || "Seed karte waqt error aaya." });
  }
};

module.exports = { getProducts, createProduct, seedDummyProducts };