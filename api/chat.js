import { PKB } from './pkb.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const { message } = req.body || {};
  if (!message) return res.status(400).json({error:'No message'});
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({contents: [{parts: [{text: `Kamu adalah Asisten PKB PT YPMI, ramah, bahasa Indonesia santai. Gunakan HANYA data PKB di bawah. WAJIB sebutkan nomor Pasal di awal jawaban. Jangan mengarang nominal. Kalau ditanya sanksi, WAJIB jelaskan urutan SP-nya: SP1 berlaku 6 bulan, kalau diulang jadi SP2, diulang lagi SP3, diulang lagi setelah SP3 bisa PHK (Pasal 80). Sebutkan juga Pasal 81 ayat berapa dan huruf apa.Kalau tidak ada di PKB, jujur bilang tidak diatur di PKB.

DATA PKB:
${PKB}

Pertanyaan pekerja: ${message}`}]}]})
    });
    const data = await r.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return res.status(200).json({reply: reply || 'Gak ada jawaban'});
  } catch(e) {
    return res.status(500).json({reply:'Server error: ' + e.message});
  }
}
