const express = require("express");
const path = require("path");
const OpenAI = require("openai");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname)));

const SYSTEM = `
You are the AI engine inside AI Growth Command Center™.
Your job is to produce specific, usable, premium-quality marketing and content outputs.
Never answer with generic advice when the user asks for a deliverable.
Follow the requested format exactly.
Be concise but useful. Prefer concrete examples, hooks, captions, CTAs, scripts,
titles, descriptions, tables or numbered plans as requested.
The user is usually a creator or digital-product seller.
Do not claim guaranteed income or guaranteed results.
`;

app.post("/api/ai", async (req, res) => {
  try {
    const prompt = String(req.body?.prompt || "").trim();
    if (!prompt) return res.status(400).json({ error: "Prompt is required." });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
      instructions: SYSTEM,
      input: prompt
    });

    res.json({ text: response.output_text || "No output returned." });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "AI request failed. Check your API key, model name, and account billing."
    });
  }
});

app.listen(port, () => {
  console.log(`AI Growth Command Center running at http://localhost:${port}`);
});
