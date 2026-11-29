export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  const storeId = String(req.query.storeId || '').trim();
  const plu = String(req.query.plu || '').trim();
  if (!storeId || !plu) return res.status(400).json({ ok: false, message: 'storeId dan plu wajib diisi.' });
  if (!/^[0-9A-Za-z_-]{1,30}$/.test(storeId) || !/^[0-9A-Za-z_-]{1,40}$/.test(plu)) return res.status(400).json({ ok: false, message: 'Kode toko atau PLU tidak valid.' });

  // Endpoint ini ditemukan di dalam APK CHECK EXPIRED PRO yang diberikan pengguna.
  const url = `https://app.alfastore.co.id/prd/api/cex/get_product_detail/?storeId=${encodeURIComponent(storeId)}&plu=${encodeURIComponent(plu)}`;
  try {
    const upstream = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' } });
    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { raw: body.slice(0, 1200) }; }
    if (!upstream.ok) return res.status(upstream.status).json({ ok: false, message: `Server sumber mengembalikan HTTP ${upstream.status}.`, detail: data });
    return res.status(200).json({ ok: true, data });
  } catch (error) {
    return res.status(502).json({ ok: false, message: 'Tidak dapat terhubung ke server CHECK EXPIRED PRO.', detail: error.message });
  }
}
