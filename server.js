const express = require("express");
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JUMA_SYSTEM_PROMPT = "أنت مساعد ذكاء اصطناعي باسم جمعة.";

app.get("/", (req, res) => {
  res.json({ status: "ok", assistant: "Juma", provider: "gemini" });
});

app.post("/chat", async (req, res) => {
  try {
    const message = req.body?.message;
    if (!message) return res.status(400).json({ error: "message is required" });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: JUMA_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: message }] }]
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || "Gemini error" });

    const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    res.json({ reply });
  } catch {
    res.status(500).json({ error: "Failed to process request" });
  }
});

app.listen(PORT, () => console.log(`Running on ${PORT}`));
