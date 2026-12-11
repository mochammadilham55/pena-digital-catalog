/* ════════════════════════════════════════════════════════════════════
   NAVBAR TOKO — satu-satunya sumber header + menu samping untuk SEMUA halaman.
   Isi: menu (⋮) di kiri; WhatsApp, Masuk/akun (dipasang akun.js), keranjang di kanan.
   Pasang di tempat header seharusnya berada (awal <body>):  <script src="navbar.js"></script>
   Halaman baru juga wajib memuat akun.js sebelum </body>.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  var WA = 'https://wa.me/6282228225791';
  var HURUF = "'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif";

  var CSS = '' +
    'header.pdn{display:block;position:sticky;top:0;z-index:40;width:100%;margin:0;padding:0;gap:0;background:#fff;' +
      'border:0;border-bottom:1px solid #E4DBC9;border-radius:0;box-shadow:none;text-align:left;line-height:normal;font-family:' + HURUF + ';}' +
    '.pdn-isi{box-sizing:border-box;max-width:1180px;margin:0 auto;padding:0 20px;height:64px;display:flex;align-items:center;justify-content:space-between;}' +
    '.pdn-kanan{display:flex;align-items:center;gap:6px;}' +
    '.pdn-ikon{box-sizing:border-box;position:relative;flex-shrink:0;width:40px;height:40px;margin:0;padding:0;display:flex;align-items:center;' +
      'justify-content:center;border-radius:10px;border:1px solid transparent;background:none;color:#1B3A6B;cursor:pointer;text-decoration:none;}' +
    '.pdn-ikon:hover{background:#E8EDF5;}' +
    '.pdn-ikon.pdn-wa{color:#1DA851;}.pdn-ikon.pdn-wa:hover{background:#E7FAEF;}' +
    '.pdn-ikon:focus-visible,.pdn-menu a:focus-visible{outline:2px solid #1B3A6B;outline-offset:2px;}' +
    '.pdn-angka{position:absolute;top:2px;right:2px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:#E07B2A;color:#fff;' +
      'font-size:10px;font-weight:700;line-height:16px;text-align:center;}' +
    '.pdn-tirai{position:fixed;inset:0;background:rgba(18,41,77,.45);opacity:0;pointer-events:none;transition:opacity .22s ease;z-index:1100;}' +
    '.pdn-tirai.open{opacity:1;pointer-events:auto;}' +
    '.pdn-panel{box-sizing:border-box;position:fixed;top:0;left:0;height:100%;width:280px;max-width:82vw;background:#fff;z-index:1110;' +
      'transform:translateX(-100%);visibility:hidden;transition:transform .25s ease,visibility .25s;display:flex;flex-direction:column;' +
      'overflow-y:auto;text-align:left;font-family:' + HURUF + ';}' +
    '.pdn-panel.open{transform:translateX(0);visibility:visible;box-shadow:8px 0 24px rgba(18,41,77,.18);}' +
    '.pdn-kepala{display:flex;align-items:center;gap:10px;padding:16px 14px;border-bottom:1px solid #E4DBC9;}' +
    '.pdn-logo{width:32px;height:32px;border-radius:9px;background:#1B3A6B;color:#F5EFE6;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex-shrink:0;}' +
    '.pdn-judul{flex:1;font-weight:800;font-size:15px;color:#1B3A6B;letter-spacing:-.01em;}' +
    '.pdn-menu{display:flex;flex-direction:column;padding:8px;}' +
    '.pdn-menu a{display:block;padding:12px;border-radius:9px;font-size:14px;font-weight:600;color:#24211B;text-decoration:none;}' +
    '.pdn-menu a:hover{background:#E8EDF5;color:#1B3A6B;}' +
    '.pdn-garis{height:1px;background:#E4DBC9;margin:8px 4px;flex-shrink:0;}' +
    '@media (prefers-reduced-motion:reduce){.pdn-tirai,.pdn-panel{transition:none;}}';

  var HTML = '' +
    '<header class="pdn"><div class="pdn-isi">' +
      '<button type="button" class="pdn-ikon" id="pdnBuka" aria-label="Buka menu" aria-expanded="false" aria-controls="sidebarPanel">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="12" cy="19" r="2.1"/></svg></button>' +
      '<div class="pdn-kanan">' +
        '<a class="pdn-ikon pdn-wa" href="' + WA + '" target="_blank" rel="noopener" aria-label="Chat dengan Penjual di WhatsApp" title="Chat dengan Penjual">' +
          '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.93 1.38-.49.08-1.11.11-1.79-.11-.41-.13-.94-.3-1.62-.6-2.85-1.23-4.71-4.1-4.85-4.29-.14-.19-1.16-1.54-1.16-2.94s.72-2.09.98-2.37c.25-.28.55-.35.74-.35h.53c.17 0 .4-.02.61.47.24.57.8 1.97.87 2.11.07.14.11.31.02.5-.09.19-.14.31-.27.47-.14.16-.29.36-.41.48-.14.14-.28.29-.12.57.16.28.71 1.18 1.53 1.92 1.05.94 1.94 1.24 2.22 1.38.28.14.44.12.6-.07.17-.19.71-.83.9-1.11.19-.28.37-.23.63-.14.26.09 1.63.77 1.91.91.28.14.47.21.53.33.07.13.07.7-.17 1.38Z"/></svg></a>' +
        '<a class="pdn-ikon" href="cart.html" aria-label="Keranjang">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
          '<span class="pdn-angka" id="headerCartBadge" style="display:none">0</span></a>' +
      '</div></div></header>' +
    '<div class="pdn-tirai" id="sidebarOverlay"></div>' +
    '<aside class="pdn-panel" id="sidebarPanel" aria-hidden="true">' +
      '<div class="pdn-kepala"><span class="pdn-logo">PD</span><span class="pdn-judul">Pena Digital</span>' +
        '<button type="button" class="pdn-ikon" id="pdnTutup" aria-label="Tutup menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
      '<div class="pdn-menu" role="navigation" aria-label="Menu toko">' +
        '<a href="index.html">Beranda</a>' +
        '<a href="index.html#lookupCard" id="pdnAmbil">Ambil Link Pesanan</a>' +
        '<a href="pesanan.html">Pesanan Saya</a>' +
        '<a href="cart.html">Keranjang</a>' +
        '<a href="pending.html">Pembayaran Tertunda</a>' +
        '<a href="contact.html">Kontak</a>' +
        '<a href="tnc.html">Syarat &amp; Ketentuan</a>' +
        '<a href="refund.html">Kebijakan Refund</a>' +
        '<a href="privasi.html">Kebijakan Privasi</a>' +
        '<div class="pdn-garis"></div>' +
        '<a href="' + WA + '" target="_blank" rel="noopener">Hubungi Admin (WhatsApp)</a>' +
        '<a href="https://shopee.co.id/penadigitalstore" target="_blank" rel="noopener">Kunjungi Shopee</a>' +
      '</div></aside>';

  var gaya = document.createElement('style');
  gaya.textContent = CSS;
  document.head.appendChild(gaya);
  document.currentScript.insertAdjacentHTML('beforebegin', HTML);   // langsung di tempatnya: tidak berkedip saat dimuat

  function el(id) { return document.getElementById(id); }
  function atur(buka) {
    el('sidebarPanel').classList.toggle('open', buka);
    el('sidebarOverlay').classList.toggle('open', buka);
    el('sidebarPanel').setAttribute('aria-hidden', String(!buka));
    el('pdnBuka').setAttribute('aria-expanded', String(buka));
  }
  el('pdnBuka').addEventListener('click', function () { atur(true); el('pdnTutup').focus({ preventScroll: true }); });
  function tutup() { atur(false); el('pdnBuka').focus({ preventScroll: true }); }
  el('pdnTutup').addEventListener('click', tutup);
  el('sidebarOverlay').addEventListener('click', tutup);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el('sidebarPanel').classList.contains('open')) tutup(); });
  el('pdnAmbil').addEventListener('click', function (e) {
    // Di beranda kartu cek pesanan ada di halaman ini: buka kartunya tanpa memuat ulang.
    if (!el('lookupCard') || typeof window.expandLookup !== 'function') return;
    e.preventDefault(); atur(false); window.expandLookup(); el('lookupCard').scrollIntoView();
  });

  /* Angka keranjang. localStorage di tab yang sama tidak memberi kabar, jadi diperiksa berkala. */
  window.updateCartBadge = function () {
    var n = 0, b = el('headerCartBadge');
    try { n = JSON.parse(localStorage.getItem('pd_cart') || '[]').reduce(function (s, i) { return s + (i.qty || 1); }, 0); } catch (e) {}
    b.textContent = n; b.style.display = n > 0 ? 'block' : 'none';
  };
  window.updateCartBadge();
  setInterval(window.updateCartBadge, 1000);
  window.addEventListener('pageshow', window.updateCartBadge);
})();
