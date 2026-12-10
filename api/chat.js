const SYSTEM_PROMPT =
  "Kamu adalah asisten website NAYO7SEE, sebuah website 3D sci-fi satu halaman. " +
  "Jawab singkat, jelas, dan dalam Bahasa Indonesia. " +
  "Jika tidak yakin, katakan dengan jujur.";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = req.body || {};
  if (!Array.isArray(body.messages)) {
    return res.status(400).json({ error: "Format salah" });
  }

  const messages = body.messages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 1000),
  }));

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "NAYO7SEE",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "nvidia/nemotron-3-ultra-550b-a55b:free",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 1000,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!r.ok) {
      const detail = await r.text();
      console.error("OpenRouter error:", r.status, detail);
      return res.status(502).json({ error: "AI tidak merespons" });
    }

    const data = await r.json();
    const reply = data.choices?.[0]?.message?.content ?? "";
    return res.status(200).json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "AI tidak merespons" });
  }
};
