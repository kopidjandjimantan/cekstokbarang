export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });

  const storeId = String(req.query.storeId || '').trim().toUpperCase();
  const plu = String(req.query.plu || '').trim();
  if (!storeId || !plu) return res.status(400).json({ ok: false, message: 'Kode toko dan PLU wajib diisi.' });
  if (!/^[0-9A-Z_-]{1,30}$/.test(storeId) || !/^[0-9]{1,40}$/.test(plu)) {
    return res.status(400).json({ ok: false, message: 'Format kode toko atau PLU tidak valid.' });
  }

  // APK CHECK EXPIRED PRO memakai endpoint getPlu dengan storeId dan parameter plu.
  const url = `https://app.alfastore.co.id/prd/api/cex/getPlu/?storeId=${encodeURIComponent(storeId)}&plu=${encodeURIComponent(plu)}`;
  const headers = { 'Accept': 'application/json', 'User-Agent': 'CEK-STOK-BARANG/0.4.0' };
  // Header aplikasi yang memang ditemukan di APK. Nilai yang tidak diketahui tidak ditebak.
  headers['App-Name'] = 'CEXP-CLOUD';
  const apiKey = process.env.CEX_API_KEY;
  if (apiKey) headers['Api-Key'] = apiKey;
  if (process.env.CEX_APP_UID) headers['App-Uid'] = process.env.CEX_APP_UID;
  if (process.env.CEX_COMPANY_ID) headers['Company-Id'] = process.env.CEX_COMPANY_ID;
  if (process.env.CEX_COMPANY_EXT) headers['Company-Ext'] = process.env.CEX_COMPANY_EXT;

  try {
    const upstream = await fetch(url, { method: 'GET', headers });
    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { raw: body.slice(0, 2000) }; }
    if (!upstream.ok) {
      return res.status(502).json({ ok: false, upstreamStatus: upstream.status, message: `Endpoint getPlu menolak permintaan (HTTP ${upstream.status}).`, detail: data, endpoint: 'getPlu' });
    }
    return res.status(200).json({ ok: true, endpoint: 'getPlu', data });
  } catch (error) {
    return res.status(502).json({ ok: false, message: 'Tidak dapat terhubung ke server CHECK EXPIRED PRO.', detail: error.message });
  }
}
