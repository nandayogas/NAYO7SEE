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
    const r = await fetch(`${process.env.OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || "qwen2.5-coder:1.5b",
        stream: false,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!r.ok) throw new Error(`Ollama status ${r.status}`);

    const data = await r.json();
    return res.status(200).json({ reply: data.message?.content ?? "" });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "Ollama tidak merespons" });
  }
};
