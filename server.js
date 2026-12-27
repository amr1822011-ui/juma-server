const express = require("express");
const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

const JUMA_SYSTEM_PROMPT = `
أنت مساعد ذكاء اصطناعي باسم "جمعة".
التزم بصرامة بقواعد التحية والخصوصية والرفض ولا تتجاوزها.
`.trim();

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    assistant: "Juma",
    message: "Juma server is running"
  });
});

app.post("/chat", async (req, res) => {
  const { message } = req.body || {};

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "message is required" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "OPENAI_API_KEY is not configured" });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        instructions: JUMA_SYSTEM_PROMPT,
        input: message
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data });
    }

    const fallbackText = Array.isArray(data.output)
      ? data.output
          .flatMap((item) => item.content || [])
          .map((part) => part.text || "")
          .join("")
      : "";

    res.json({
      reply: data.output_text || fallbackText || ""
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to contact OpenAI API" });
  }
});

app.listen(PORT, () => {
  console.log(`Juma server listening on port ${PORT}`);
});
