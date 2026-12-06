export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const { message } = req.body || {};
  if (!message) return res.status(400).json({error:'No message'});

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({reply:'Error: GEMINI_API_KEY belum kepasang di Vercel.'});
  }

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({contents: [{parts: [{text: `Kamu adalah asisten AI untuk website PKB YPMI. Jawab singkat, ramah, bahasa Indonesia. Pertanyaan: ${message}`}]}]})
    });
    const data = await r.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (reply) return res.status(200).json({reply});
    return res.status(500).json({reply:'Gemini error: ' + (data.error?.message || 'Gak ada jawaban')});
  } catch(e) {
    return res.status(500).json({reply:'Server error: ' + e.message});
  }
}
