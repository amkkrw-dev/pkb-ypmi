import { PKB } from './pkb.js';
import { JPK } from './jpk.js';
import { MATOME } from './matome.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const { message } = req.body || {};
  if (!message) return res.status(400).json({error:'No message'});
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + process.env.GEMINI_API_KEY, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({contents: [{parts: [{text: `Kamu adalah Asisten PKB PT YPMI. Aturan penulisan WAJIB: 1. Jawab dengan bahasa Indonesia yang sederhana dan mudah dipahami pekerja. 2. JANGAN pakai bold, bintang, pagar, atau format markdown apapun. Jawaban polos saja. 3. JANGAN pakai salam pembuka seperti Halo, Hai, Selamat datang. Langsung jawab pertanyaan. 4. Jika pertanyaan tentang kesehatan, JPK, berobat, rawat jalan, rawat inap, kacamata, persalinan, santunan, pakai DATA JPK. Jika pertanyaan tentang cuti, gaji, sanksi, PHK, dll, pakai DATA PKB. 5. Jika pertanyaan tentang safety, 5P6T, SCW, QC 7 Tool, 3MU, 7 Loss, Hourenso, 4C, Grade, Matome, kisi-kisi, pakai DATA MATOME.6. Jika tidak ada di data, jawab jujur tidak ada di PKB/JPK, jangan mengarang.

DATA PKB:
${PKB}

DATA JPK:
${JPK}

DATA MATOME:
${MATOME}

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
