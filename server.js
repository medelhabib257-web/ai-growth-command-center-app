  const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname)));

const SYSTEM = `
You are the AI engine inside AI Growth Command Center™.

Your job is to produce specific, usable, premium-quality marketing and content outputs.

Never answer with generic advice when the user asks for a deliverable.
Follow the requested format exactly.

Be concise but useful.
Prefer concrete examples, hooks, captions, CTAs, scripts,
titles, descriptions, tables or numbered plans as requested.

The user is usually a creator or digital-product seller.

Do not claim guaranteed income or guaranteed results.
`;

app.post("/api/ai", async (req, res) => {
  try {
    const prompt = String(req.body?.prompt || "").trim();

    if (!prompt) {
      return res.status(400).json({
        error: "Prompt is required."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured."
      });
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: SYSTEM
              }
            ]
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);

      return res.status(500).json({
        error: "Gemini request failed."
      });
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!text) {
      return res.status(500).json({
        error: "Gemini returned an empty response."
      });
    }

    return res.json({
      text: text
    });

  } catch (error) {
    console.error("Server error:", error);

    return res.status(500).json({
      error: "AI request failed."
    });
  }
});

app.listen(port, () => {
  console.log(
    `AI Growth Command Center running on port ${port}`
  );
});
