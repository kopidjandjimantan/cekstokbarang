// Safe integration placeholder: enable only with an approved API contract.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  return res.status(501).json({ ok: false, message: 'Login API belum dikonfigurasi. Gunakan dokumentasi dan akses integrasi resmi.' });
}
