import { PKB } from './pkb.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const { message } = req.body || {};
  if (!message) return res.status(400).json({error:'No message'});
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({contents: [{parts: [{text: `Kamu adalah Asisten PKB PT YPMI. Aturan penulisan WAJIB: 1. Jawab LANGSUNG ke jawaban, TANPA salam pembuka Halo, TANPA perkenalan, TANPA Senang bisa bantu. 2. DILARANG TOTAL pakai tanda **, DILARANG pakai bold, DILARANG pakai markdown, DILARANG pakai # atau -. Tulis polos saja pakai kalimat biasa. 3. WAJIB sebutkan nomor Pasal di awal jawaban. 4. Jangan mengarang nominal. 5. Kalau ditanya sanksi, WAJIB jelaskan urutan SP-nya: SP1 berlaku 6 bulan, kalau diulang jadi SP2, diulang lagi SP3, diulang lagi setelah SP3 bisa PHK (Pasal 80). Gunakan HANYA data PKB di bawah. Kalau tidak ada di PKB, jujur bilang tidak diatur di PKB.

DATA PKB:
${PKB}

Pertanyaan pekerja: ${message}`}]}]})
    });
    const data = await r.json();
    let reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Gak ada jawaban';
    reply = reply.replace(/\*\*/g, '').replace(/\*/g, '').replace(/#/g, '');
    return res.status(200).json({reply});
  } catch(e) {
    return res.status(500).json({reply:'Server error: ' + e.message});
  }
}
