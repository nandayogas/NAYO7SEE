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

  let upstream;
  try {
    upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "NAYO7SEE",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "nvidia/nemotron-3-ultra-550b-a55b:free",
        stream: true,
        stream_options: { include_usage: true },
        messages: [{ role: "system", content: BASE[mode] + owner }, ...messages],
        ...(process.env.AI_MAX_TOKENS ? { max_tokens: Number(process.env.AI_MAX_TOKENS) } : {}),
      }),
      signal: AbortSignal.timeout(55000),
    });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "AI tidak merespons" });
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    console.error("OpenRouter error:", upstream.status, detail);
    return res.status(502).json({ error: "AI tidak merespons" });
  }

  res.status(200);
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");

  let usage = null;
  const reader = upstream.body.getReader();
  const dec = new TextDecoder();
  let buf = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const line of lines) {
        const t = line.trim();
        if (!t.startsWith("data:")) continue;
        const data = t.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const obj = JSON.parse(data);
          if (obj.usage) usage = obj.usage;
          const piece = obj.choices?.[0]?.delta?.content;
          if (piece) res.write(piece);
        } catch (e) {
          // potongan JSON belum lengkap, dilewati
        }
      }
    }
  } catch (err) {
    console.error("stream error:", err);
  }
  if (usage) res.write("\u0001USAGE:" + JSON.stringify(usage) + "\u0001");
  res.end();
};
