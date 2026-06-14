import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.post("/order", async (req, res) => {
  try {
    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(500).json({
        ok: false,
        error: "TELEGRAM_BOT_TOKEN oder TELEGRAM_CHAT_ID fehlt in .env"
      });
    }

    const { customerName, customerContact, deliveryTime, items, total, time } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ ok: false, error: "Korb ist leer" });
    }

    const productLines = items
      .map((item, index) => `${index + 1}. ${item.icon || ""} ${item.name} — ${Number(item.price).toFixed(2)} €`)
      .join("\n");

    const text = `
🛵 Neue Bestellung für Kurier

👤 Name: ${customerName || "Nicht angegeben"}
📲 Telegram / Telefon: ${customerContact || "Nicht angegeben"}
⏰ Lieferzeit: ${deliveryTime || "Nicht angegeben"}

📦 Was bestellt wurde:
${productLines}

💰 Summe: ${Number(total).toFixed(2)} €
🕒 Bestellt um: ${time || new Date().toLocaleString("de-DE")}
`.trim();

    const tgResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text
      })
    });

    const tgData = await tgResponse.json();

    if (!tgData.ok) {
      return res.status(500).json({
        ok: false,
        error: tgData.description || "Telegram API Fehler"
      });
    }

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.listen(3000, () => {
  console.log("PuffMan server läuft auf http://localhost:3000");
});
