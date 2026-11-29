export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });

  const storeId = String(req.query.storeId || '').trim().toUpperCase();
  const plu = String(req.query.plu || '').trim();
  const region = String(req.query.region || 'IDN').trim().toUpperCase();
  if (!storeId || !plu) return res.status(400).json({ ok: false, message: 'Kode toko dan PLU wajib diisi.' });
  if (!/^[0-9A-Z_-]{1,30}$/.test(storeId) || !/^[0-9]{1,40}$/.test(plu)) {
    return res.status(400).json({ ok: false, message: 'Format kode toko atau PLU tidak valid.' });
  }
  if (!['IDN', 'OTHER'].includes(region)) return res.status(400).json({ ok: false, message: 'Region harus IDN atau OTHER.' });

  // Pola endpoint dan parameter getPlu ditemukan pada APK sumber.
  const url = `https://app.alfastore.co.id/prd/api/cex/getPlu/?storeId=${encodeURIComponent(storeId)}&plu=${encodeURIComponent(plu)}&region=${encodeURIComponent(region)}`;
  const headers = { 'Accept': 'application/json', 'User-Agent': 'CEK-STOK-BARANG/0.5.0' };
  // Nilai header autentikasi tidak ditebak. Isi melalui Environment Variables Vercel bila memang tersedia/diizinkan.
  for (const [env, header] of [
    ['CEX_API_KEY', 'Api-Key'],
    ['CEX_APP_NAME', 'App-Name'],
    ['CEX_APP_UID', 'App-Uid'],
    ['CEX_COMPANY_ID', 'Company-Id'],
    ['CEX_COMPANY_EXT', 'Company-Ext']
  ]) {
    if (process.env[env]) headers[header] = process.env[env];
  }

  try {
    const upstream = await fetch(url, { method: 'GET', headers });
    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { raw: body.slice(0, 2000) }; }
    if (!upstream.ok) {
      return res.status(502).json({
        ok: false,
        upstreamStatus: upstream.status,
        message: `Endpoint getPlu menolak permintaan (HTTP ${upstream.status}).`,
        detail: data,
        endpoint: 'getPlu',
        request: { storeId, plu, region }
      });
    }
    return res.status(200).json({ ok: true, endpoint: 'getPlu', request: { storeId, plu, region }, data });
  } catch (error) {
    return res.status(502).json({ ok: false, message: 'Tidak dapat terhubung ke server CHECK EXPIRED PRO.', detail: error.message });
  }
}
