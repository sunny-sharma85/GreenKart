const express = require("express");
const router = express.Router();

// Apne config.js aur Product model ka exact path match kar lena
const config = require("../config/config");
const Product = require("../models/Product"); // <-- apne model file ke hisaab se check kar lena

const GEMINI_API_KEY =
  config?.GEMINI_API_KEY ||
  config?.geminiApiKey ||
  config?.GEMINI_KEY ||
  process.env.GEMINI_API_KEY;

const SYSTEM_PROMPT = `
You are GreenKart Assistant, a helpful shopping and customer support helper for GreenKart (a quick-commerce web app with Grocery, Electronics, and Clothes).
Keep answers short, clear, and polite (2 to 4 lines max).
Rules:
- Use the provided LIVE STORE CATALOG to tell whether a product is available or out of stock, along with its price/unit if listed.
- If a product is not in the catalog or is out of stock, clearly say it is currently unavailable/out of stock and suggest similar available items from the catalog if any.
- Never invent products, stock counts, order IDs, or account details.
`;

let aiClient = null;
async function getAI() {
  if (!aiClient) {
    const { GoogleGenAI } = await import("@google/genai");
    aiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }
  return aiClient;
}

async function getCatalogSummary() {
  if (!Product) return "Catalog data unavailable.";

  const products = await Product.find({})
    .select("name category price unit stock countInStock isAvailable status")
    .lean()
    .limit(120);

  if (!Array.isArray(products) || products.length === 0) {
    return "No products found in store catalog.";
  }

  return products
    .map((p) => {
      const stockNum =
        typeof p.stock === "number"
          ? p.stock
          : typeof p.countInStock === "number"
          ? p.countInStock
          : null;

      const available =
        stockNum !== null
          ? stockNum > 0
          : p.isAvailable !== false && p.status !== "Out of Stock";

      const statusLabel = available
        ? stockNum !== null
          ? `Available (${stockNum} left)`
          : "Available"
        : "Out of Stock";

      const pricePart = p.price != null ? `₹${p.price}` : "";
      const unitPart = p.unit ? ` (${p.unit})` : "";
      const catPart = p.category ? ` [${p.category}]` : "";

      return `- ${p.name}${catPart}${unitPart}${pricePart ? ` - ${pricePart}` : ""}: ${statusLabel}`;
    })
    .join("\n");
}

function buildContents(history, currentMessage, catalogText) {
  const mapped = Array.isArray(history)
    ? history
        .slice(-6)
        .map((item) => ({
          role: item?.sender === "user" ? "user" : "model",
          parts: [{ text: String(item?.text || "").trim() }],
        }))
        .filter((item) => item.parts[0].text.length > 0)
    : [];

  while (mapped.length > 0 && mapped[0].role !== "user") {
    mapped.shift();
  }

  const enrichedMessage = `${currentMessage.trim()}\n\n[LIVE STORE CATALOG]\n${catalogText}`;

  mapped.push({
    role: "user",
    parts: [{ text: enrichedMessage }],
  });

  return mapped;
}

router.post("/", async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ error: "GEMINI_API_KEY missing in config.js" });
    }

    const { message, history = [] } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    const [ai, catalogText] = await Promise.all([
      getAI(),
      getCatalogSummary(),
    ]);

    const contents = buildContents(history, String(message), catalogText);

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 600,
      },
    });

    const replyText =
      typeof response?.text === "string" ? response.text.trim() : "";

    if (!replyText) {
      return res.status(502).json({ error: "Empty response from Gemini" });
    }

    return res.json({ reply: replyText });
  } catch (err) {
    console.error("CHAT_ROUTE_ERROR:", err);
    return res.status(500).json({
      error: err?.message || "Internal Server Error",
    });
  }
});

module.exports = router;