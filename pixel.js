/* ════════════════════════════════════════════════════════════════════
   META PIXEL toko (2026-12-11). Dimuat di <head> halaman belanja.
   - Kode Meta (fbevents.js) HANYA dimuat setelah pengunjung menekan
     "Setuju" pada pemberitahuan; pilihan disimpan di pd_pixel_izin.
   - Pencocokan/konfigurasi otomatis dimatikan: Pixel tidak membaca isi
     formulir atau tombol; tidak ada nama, email, atau nomor yang dikirim.
   - Tidak dipasang di halaman akun/masuk/daftar/pesanan/pending.
   Cara pakai:
     <script src="pixel.js"></script>                    PageView + kejadian
     <script src="pixel.js" data-hanya="beli"></script>  success.html (Purchase saja)
     <script src="pixel.js" data-hanya="pilihan"></script>  privasi.html (tanpa pelacakan)
   ════════════════════════════════════════════════════════════════════ */
(function () {
  if (window.__alihLp) return; // dialihkan ke lp.html: PageView dikirim di sana
  var ID = '1006075458792296';
  var K_IZIN = 'pd_pixel_izin', K_PESANAN = 'pd_pixel_pesanan';
  var tag = document.currentScript;
  var hanya = (tag && tag.getAttribute('data-hanya')) || '';
  var antre = [], aktif = false;

  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function tulis(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* Akun uji coba pengembang: Pixel tidak dimuat. */
  function akunUji() {
    try { return !!(JSON.parse(localStorage.getItem('pd_akun_info') || sessionStorage.getItem('pd_akun_info') || 'null') || {}).uji; } catch (e) { return false; }
  }

  function nyalakan() {
    if (aktif || akunUji()) return;
    aktif = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq.disablePushState = true;
    window.fbq('set', 'autoConfig', false, ID);
    window.fbq('init', ID);
    if (!hanya) window.fbq('track', 'PageView');
    antre.splice(0).forEach(function (k) { window.fbq('track', k[0], k[1]); });
  }

  function kejadian(nama, data) {
    if (baca(K_IZIN) === 'tidak') return;
    if (aktif) window.fbq('track', nama, data);
    else antre.push([nama, data]);          // terkirim bila pengunjung menekan Setuju di halaman ini
  }

  /* Pembelian: checkout menandai nomor pesanan di browser ini; success.html melaporkannya SEKALI setelah lunas. */
  function daftarPesanan() { try { return JSON.parse(baca(K_PESANAN) || '[]'); } catch (e) { return []; } }
  function tandaiPesanan(id) {
    var d = daftarPesanan().filter(function (x) { return x !== id; });
    d.push(id); tulis(K_PESANAN, JSON.stringify(d.slice(-10)));
  }
  function beli(id, total) {
    var d = daftarPesanan();
    if (d.indexOf(id) < 0 || baca(K_IZIN) !== 'ya') return;
    tulis(K_PESANAN, JSON.stringify(d.filter(function (x) { return x !== id; })));
    // Nomor pesanan di alamat tidak boleh terbaca Pixel; disimpan di history.state supaya muat ulang tetap jalan.
    try { history.replaceState({ pd_q: location.search }, '', location.pathname); } catch (e) { return; }
    nyalakan();
    window.fbq('track', 'Purchase', { value: Number(total) || 0, currency: 'IDR' });
  }

  function pilih(v) {
    tulis(K_IZIN, v);
    var b = document.getElementById('pd-izin'); if (b) b.remove();
    if (v === 'ya' && hanya !== 'pilihan' && hanya !== 'beli') nyalakan();
    if (v === 'tidak') antre.length = 0;
  }

  function tanya() {
    if (document.getElementById('pd-izin')) return;
    var b = document.createElement('div');
    b.id = 'pd-izin';
    b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Persetujuan cookie iklan');
    b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:86px;margin:0 auto;max-width:620px;z-index:2147483000;background:#fff;color:#24211b;border:1.5px solid #e4dbc9;border-radius:14px;box-shadow:0 10px 30px rgba(18,41,77,.22);padding:14px 16px;font:500 13px/1.5 inherit;display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
    b.innerHTML = '<span style="flex:1 1 260px;">Kami ingin memakai cookie Meta (Facebook/Instagram) untuk mengukur iklan toko. <a href="privasi.html" style="color:#1b3a6b;font-weight:700;">Selengkapnya</a></span>' +
      '<span style="display:flex;gap:8px;flex:1 0 auto;justify-content:flex-end;">' +
      '<button type="button" data-v="tidak" style="min-height:40px;padding:0 18px;border-radius:999px;border:1.5px solid #1b3a6b;background:#fff;color:#1b3a6b;font:700 13px inherit;cursor:pointer;">Tolak</button>' +
      '<button type="button" data-v="ya" style="min-height:40px;padding:0 22px;border-radius:999px;border:1.5px solid #1b3a6b;background:#1b3a6b;color:#fff;font:700 13px inherit;cursor:pointer;">Setuju</button></span>';
    b.addEventListener('click', function (e) { var v = e.target.getAttribute && e.target.getAttribute('data-v'); if (v) pilih(v); });
    document.body.appendChild(b);
  }

  window.PdPixel = { kejadian: kejadian, tandaiPesanan: tandaiPesanan, beli: beli, tanya: tanya, izin: function () { return baca(K_IZIN); } };

  if (hanya) return;
  if (baca(K_IZIN) === 'ya') nyalakan();
  else if (baca(K_IZIN) !== 'tidak') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tanya); else tanya();
  }
})();
