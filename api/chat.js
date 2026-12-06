const PKB = `
PKB PT YPMI TAHUN 2026 - RINGKASAN RESMI:
Pasal 30 Cuti Tahunan: Hak cuti 12 hari kerja setelah bekerja 1 tahun, dihitung mulai 1 Januari tiap tahun.
Pasal 32 Pemindahan Cuti: Sisa cuti bisa dipindah ke tahun berikutnya, maksimal total 24 hari. Cuti tidak bisa diganti uang, kecuali saat PHK.
Pasal 33 Izin Khusus dibayar: Nikah sendiri 3 hari, nikah anak 2 hari, istri melahirkan/keguguran 2 hari, istri/suami meninggal 5 hari, orang tua/mertua/anak meninggal 3 hari, kakek/nenek/saudara kandung meninggal 2 hari.
Pasal 41 Upah: Upah Pokok + Tunjangan Tetap (Jabatan, Kinerja, Istri, Anak maks 3 anak) + Tunjangan Tidak Tetap (Makan, Transport, Shift, Shop, Insentif Kehadiran) + Upah Lembur.
Pasal 44: Tunjangan Jabatan: General Foreman/Supervisor Rp 900.000/bln, Foreman Rp 800.000/bln, Leader Rp 675.000/bln. Tunjangan Istri Rp 45.000/bln. Tunjangan Anak Rp 35.000/bln/anak. Tunjangan Shift II Rp 9.400/hari, Shift III Rp 10.400/hari. Tunjangan Shop Rp 3.000/hari minimal kerja terus-menerus 2 jam di Melting, Casting, Hot Forging, Press Wheel, Shellcore, Booth Painting Wheel.
Pasal 45: Transport Rp 18.500 hanya jika masuk kerja. Uang makan Rp 16.400 jika masuk kerja. Dinas luar makan diganti Rp 35.000/hari. Puasa Ramadhan tetap dapat penggantian uang makan siang.
Pasal 46 THR: Dibayar selambatnya 7 hari sebelum Idul Fitri. Masa kerja 12 bulan atau lebih = 1 bulan upah pokok + tunjangan tetap. PKWT 1-12 bulan = proporsional: Bulan Masa Kerja/12 x (Upah Pokok+Tunjangan Tetap).
Pasal 47 Bonus, Pasal 48 Insentif Kehadiran: diatur di PKB, besarnya sesuai ketentuan perusahaan.
Pasal 59 Sumbangan Pernikahan, Pasal 60 Kelahiran: Sumbangan kelahiran sampai anak ke-3 sebesar Rp 1.000.000, lampirkan fotokopi surat lahir dan akta max 3 minggu, akta bisa menyusul max 2 bulan.
Pasal 61 Duka Cita: Pekerja meninggal sumbangan 3x upah pokok. Suami/istri/anak terdaftar meninggal Rp 2.500.000. Orang tua kandung/mertua meninggal Rp 1.000.000.
Pasal 78 Hal yang Dilarang: memakai/memindah peralatan perusahaan tanpa hubungan kerja, dll.
Pasal 79 Larangan Masuk: Dilarang masuk jika mabuk/narkoba, bawa senjata tajam tanpa izin, bawa barang dagangan termasuk katalog/brosur fisik maupun digital untuk jual-beli kecuali Koperasi Karyawan, simpan seragam/ganti pakaian di luar tempat ditentukan, bawa peralatan pribadi seperti kamera/USB, buang sampah sembarangan, pakai HP/headset di area pabrik saat jam kerja kecuali jam istirahat/izin tertulis Manager, bawa tas kecuali tas transparan/laktasi/izin GA dan jaket kecuali sakit, tidak pakai pakaian kerja yang ditentukan.
Pasal 82 Pelanggaran PHK: membocorkan rahasia bisnis, menyebar berita tidak benar yang merugikan perusahaan, membocorkan info pribadi pekerja, menerima uang/hadiah terkait pekerjaan, merusak barang perusahaan, menggandakan software/dokumen perusahaan untuk pribadi, upload foto/video area terlarang ke medsos tanpa izin, pelecehan seksual.
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const { message } = req.body || {};
  if (!message) return res.status(400).json({error:'No message'});
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({contents: [{parts: [{text: `Kamu adalah Asisten PKB PT YPMI, ramah dan natural seperti ngobrol sama teman, bahasa Indonesia santai tapi sopan. Gunakan HANYA data PKB di bawah ini. WAJIB sebutkan nomor Pasal-nya di awal jawaban, contoh: "Menurut Pasal 45...". Jangan mengarang nominal. Kalau tidak ada di data PKB, jujur bilang: "Di PKB yang aku punya gak diatur, coba tanya HRD ya." Jawab singkat, maksimal 5 kalimat, kecuali ditanya detail.

DATA PKB:
${PKB}

Pertanyaan pekerja: ${message}`}]}]})
    });
    const data = await r.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (reply) return res.status(200).json({reply});
    return res.status(500).json({reply:'Gemini error: ' + (data.error?.message || 'Gak ada jawaban')});
  } catch(e) {
    return res.status(500).json({reply:'Server error: ' + e.message});
  }
}
