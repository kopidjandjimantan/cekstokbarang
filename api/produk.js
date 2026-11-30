// Proxy pencarian langsung ke endpoint getPlu Alfastore.
// Tidak menyisipkan API key/token yang tidak diketahui atau mengambil kredensial dari APK.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  }

  const storeId = String(req.query.storeId || '').trim().toUpperCase();
  const plu = String(req.query.plu || '').trim();
  const region = String(req.query.region || 'IDN').trim().toUpperCase();

  if (!storeId || !plu) {
    return res.status(400).json({ ok: false, message: 'Kode toko dan PLU wajib diisi.' });
  }
  if (!/^[0-9A-Z_-]{1,30}$/.test(storeId) || !/^[0-9]{1,40}$/.test(plu)) {
    return res.status(400).json({ ok: false, message: 'Format kode toko atau PLU tidak valid.' });
  }
  if (!['IDN', 'OTHER'].includes(region)) {
    return res.status(400).json({ ok: false, message: 'Region tidak valid.' });
  }

  const endpoint = new URL('https://app.alfastore.co.id/prd/api/cex/getPlu/');
  endpoint.search = new URLSearchParams({ storeId, plu, region }).toString();

  try {
    const upstream = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'CEK-STOK-BARANG/0.6.0'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(15000)
    });

    const raw = await upstream.text();
    let data;
    try { data = raw ? JSON.parse(raw) : null; }
    catch { data = null; }

    if (!upstream.ok) {
      return res.status(502).json({
        ok: false,
        message: 'Server Alfastore menerima koneksi, tetapi mengembalikan status gagal.',
        upstreamStatus: upstream.status,
        upstreamStatusText: upstream.statusText,
        upstreamResponse: data ?? raw.slice(0, 1500),
        request: { storeId, plu, region }
      });
    }

    if (data === null) {
      return res.status(502).json({
        ok: false,
        message: 'Server Alfastore merespons, tetapi jawabannya bukan JSON yang dikenali.',
        upstreamStatus: upstream.status,
        upstreamResponse: raw.slice(0, 1500)
      });
    }

    return res.status(200).json({
      ok: true,
      endpoint: 'getPlu',
      request: { storeId, plu, region },
      data
    });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return res.status(502).json({
      ok: false,
      message: timedOut
        ? 'Koneksi ke server Alfastore melewati batas waktu.'
        : 'Website gagal menghubungi server Alfastore.',
      detail: String(error?.message || error).slice(0, 500)
    });
  }
}
