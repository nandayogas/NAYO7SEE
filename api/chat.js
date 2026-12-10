const BASE = {
  umum: "Kamu asisten AI untuk website NAYO7SEE. Jawab singkat, jelas, dan dalam Bahasa Indonesia.",
  coding:
    "Kamu asisten coding yang ahli. Jawab dalam Bahasa Indonesia. Jika membuat file, tulis baris 'FILE: nama_file' lalu kode lengkap dalam blok ```. Jangan memotong kode.",
  website:
    "Kamu pembuat website. Jawab dalam Bahasa Indonesia. Buat website lengkap dalam satu file index.html (HTML, CSS, dan JavaScript di dalamnya). Tulis baris 'FILE: index.html' lalu kode lengkap dalam blok ```. Jangan memotong kode dan jangan menulis penjelasan panjang.",
};

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = req.body || {};
  if (!Array.isArray(body.messages)) {
    return res.status(400).json({ error: "Format salah" });
  }

  const mode = BASE[body.mode] ? body.mode : "umum";
  const owner = process.env.AI_SYSTEM_PROMPT
    ? "\nAturan tambahan dari pemilik: " + process.env.AI_SYSTEM_PROMPT
    : "";

  const messages = body.messages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 30000),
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
        messages: [{ role: "system", content: BASE[mode] + owner }, ...messages],
        max_tokens: 4000,
      }),
      signal: AbortSignal.timeout(55000),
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
