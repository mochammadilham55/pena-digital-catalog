/* Promosi katalog: pengunjung yang datang lewat tautan iklan (?promo=kode) ditandai 7 hari,
   klik terakhir yang menang. Yang dikirim hanya kode promosi, id acak browser, jenis kejadian,
   dan id produk. Tanpa nama, email, atau IP. Semua kegagalan diam: tidak boleh mengganggu belanja.

   <script src="promosi.js"></script> lalu PdPromo.catat('keranjang', produkId) / PdPromo.kode() */
(function () {
  var API = 'https://pena-digital-backend.vercel.app/api/public';
  var KUNCI = 'pd_promo';
  var MASA = 7 * 24 * 60 * 60 * 1000;

  function akunUji() {
    try {
      return !!(JSON.parse(localStorage.getItem('pd_akun_info') || sessionStorage.getItem('pd_akun_info') || 'null') || {}).uji;
    } catch (e) { return false; }
  }

  // Id pengunjung yang sama dengan lacak.js.
  function idPengunjung() {
    var id = localStorage.getItem('pd_visitor_id');
    if (!id) {
      id = ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '' + Math.random().toString(36).slice(2, 12))
        .replace(/[^A-Za-z0-9_]/g, '').slice(0, 40);
      localStorage.setItem('pd_visitor_id', id);
    }
    return id;
  }

  function kode() {
    try {
      var t = JSON.parse(localStorage.getItem(KUNCI) || 'null');
      return t && t.sampai > Date.now() ? t.kode : undefined;
    } catch (e) { return undefined; }
  }

  function catat(jenis, produkId) {
    try {
      var k = kode();
      if (!k || akunUji()) return;
      var pid = parseInt(produkId, 10);
      fetch(API + '/promosi/catat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, credentials: 'omit',
        body: JSON.stringify({ kode: k, jenis: jenis, visitor_id: idPengunjung(), produk_id: isNaN(pid) ? undefined : pid })
      }).catch(function () {});
    } catch (e) { /* diabaikan */ }
  }

  window.PdPromo = { catat: catat, kode: function () { return akunUji() ? undefined : kode(); } };

  try {
    var q = new URLSearchParams(location.search);
    var baru = q.get('promo');
    if (baru && /^[a-z0-9]{4,12}$/.test(baru)) {
      localStorage.setItem(KUNCI, JSON.stringify({ kode: baru, sampai: Date.now() + MASA }));
      // Muat ulang halaman di tab yang sama bukan klik baru.
      if (!sessionStorage.getItem('pd_promo_klik_' + baru)) {
        sessionStorage.setItem('pd_promo_klik_' + baru, '1');
        catat('klik', q.get('id'));
      }
    }
  } catch (e) { /* penyimpanan diblokir: tidak dicatat */ }
})();
