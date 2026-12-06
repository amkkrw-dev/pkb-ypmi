export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const { message } = req.body || {};
  if (!message) return res.status(400).json({error:'No message'});
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({reply:'Error: GEMINI_API_KEY belum kepasang di Vercel.'});

  const models = ['gemini-3.8-flash','gemini-3-flash','gemini-2.5-flash','gemini-2.5-flash-lite'];
  let lastErr = '';
  for (const model of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({contents: [{parts: [{text: `Kamu adalah asisten AI untuk website PKB YPMI. Jawab singkat, ramah, bahasa Indonesia. Pertanyaan: ${message}`}]}]})
      });
      const data = await r.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return res.status(200).json({reply});
      lastErr = data.error?.message || 'Gak ada jawaban';
      if (r.status !== 503 && r.status !== 429) break;
    } catch(e) { lastErr = e.message; }
  }
  return res.status(500).json({reply:'Maaf, Gemini lagi penuh semua. Coba lagi 1 menit ya. (' + lastErr.slice(0,80) + ')'});
}
