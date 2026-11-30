// Safe integration placeholder: no reverse-engineered credentials or headers are used.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  const storeId = String(req.query.storeId || '').trim().toUpperCase();
  const plu = String(req.query.plu || '').trim();
  if (!storeId || !plu) return res.status(400).json({ ok: false, message: 'Kode toko dan PLU wajib diisi.' });
  if (!/^[0-9A-Z_-]{1,30}$/.test(storeId) || !/^[0-9]{1,40}$/.test(plu)) return res.status(400).json({ ok: false, message: 'Format kode toko atau PLU tidak valid.' });
  return res.status(501).json({ ok: false, message: 'Pencarian API belum dikonfigurasi dengan akses dan dokumentasi resmi.' });
}
