/* ════════════════════════════════════════════════════════════════════
   AKUN PEMBELI — dipakai bersama halaman toko (2026-12-10).
   - Menaruh tombol "Masuk" / menu akun di kanan atas header, tepat
     sebelum ikon keranjang. Cukup satu baris sebelum </body>:
         <script src="akun.js"></script>
   - window.PDAkun dipakai halaman masuk/daftar/lupa-sandi.
   Token disimpan di localStorage bila "Ingat saya", selain itu di
   sessionStorage (hilang saat browser ditutup).
   ════════════════════════════════════════════════════════════════════ */
(function () {
  var API = 'https://pena-digital-backend.vercel.app/api/pembeli';
  var K_TOKEN = 'pd_akun_token', K_INFO = 'pd_akun_info';

  function baca(k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch (e) { return null; } }
  function hapus() { try { [localStorage, sessionStorage].forEach(function (s) { s.removeItem(K_TOKEN); s.removeItem(K_INFO); }); } catch (e) {} }
  function simpan(token, akun, ingat) {
    hapus();
    try { var s = ingat ? localStorage : sessionStorage; s.setItem(K_TOKEN, token); s.setItem(K_INFO, JSON.stringify(akun)); } catch (e) {}
  }
  function info() { try { return JSON.parse(baca(K_INFO) || 'null'); } catch (e) { return null; } }
  function diingat() { try { return !!localStorage.getItem(K_TOKEN); } catch (e) { return false; } }
  /* Perbarui data akun (dan token bila ada yang baru) tanpa mengubah pilihan "Ingat saya". */
  function perbarui(token, akun) { var t = token || baca(K_TOKEN); if (t) simpan(t, akun || info(), diingat()); }

  function api(jalur, body, metode) {
    var opsi = { method: metode || (body ? 'POST' : 'GET'), headers: {} };
    if (body) { opsi.headers['Content-Type'] = 'application/json'; opsi.body = JSON.stringify(body); }
    var t = baca(K_TOKEN);
    if (t) opsi.headers.Authorization = 'Bearer ' + t;
    return fetch(API + jalur, opsi).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) { var g = new Error(d.message || 'Terjadi kesalahan. Coba lagi.'); g.status = r.status; throw g; }
        return d;
      });
    }, function () { throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'); });
  }

  function keluar() {
    // Keranjang sudah tersimpan di akun: kirim perubahan terakhir yang belum terkirim, lalu kosongkan keranjang browser ini.
    var sk = bacaSink(), t = baca(K_TOKEN), lokal = bacaCart();
    if (t && sk && teks(lokal) !== sk.h) {
      try { fetch(API + '/keranjang', { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t },
        body: JSON.stringify({ items: lokal }) }).catch(function () {}); } catch (e) {}
    }
    if (sk) { try { localStorage.removeItem(K_CART); } catch (e) {} }
    lupakan(); location.href = 'index.html';
  }
  function lupakan() { hapus(); try { localStorage.removeItem(K_SINK); } catch (e) {} }

  /* ── Keranjang di akun (tahap 5) ──────────────────────────────────
     pd_cart tetap sumber tampilan di semua halaman. Saat masuk, keranjang browser digabung dengan keranjang akun
     (item dengan key sama tidak dobel). Selama masuk, perubahan di browser dikirim ke akun dan perubahan dari
     perangkat lain diambil saat halaman dibuka / tab kembali aktif. checkout.html tidak disinkronkan (daftar
     pesanannya dihitung sekali saat dibuka). pd_cart_sinkron = { akun, t: updated_at server, h: isi pd_cart saat sinkron }. */
  var K_CART = 'pd_cart', K_SINK = 'pd_cart_sinkron', sedangSinkron = false;
  function bacaCart() { try { var c = JSON.parse(localStorage.getItem(K_CART) || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function teks(c) { return JSON.stringify(c || []); }
  function bacaSink() { try { return JSON.parse(localStorage.getItem(K_SINK) || 'null'); } catch (e) { return null; } }
  function tulisSink(akunId, t, c) { try { localStorage.setItem(K_SINK, JSON.stringify({ akun: akunId, t: t, h: teks(c) })); } catch (e) {} }
  function gabungCart(utama, lain) {
    var ada = {}, hasil = [];
    utama.concat(lain).forEach(function (i) {
      if (!i || typeof i !== 'object') return;
      var k = i.key || JSON.stringify(i);
      if (ada[k]) return;
      ada[k] = 1; hasil.push(i);
    });
    // Pesanan custom (jenis khusus) dibeli sendirian: bila gabungan mencampurnya, pakai keranjang browser apa adanya.
    if (hasil.length > 1 && hasil.some(function (i) { return i.jenis === 'khusus'; })) return utama.length ? utama : lain;
    return hasil;
  }
  function terapkanCart(c) {
    if (teks(c) === teks(bacaCart())) return;
    try { if (c.length) localStorage.setItem(K_CART, teks(c)); else localStorage.removeItem(K_CART); } catch (e) {}
    if (typeof window.renderCart === 'function') window.renderCart();
    if (typeof window.updateCartBadge === 'function') window.updateCartBadge();
  }
  function bolehSinkron() { return !/checkout\.html$/.test(location.pathname); }
  function sinkronCart(ulang) {
    if ((sedangSinkron && !ulang) || !bolehSinkron()) return;
    var a = info();
    if (!baca(K_TOKEN) || !a || !a.id) return;
    sedangSinkron = true;
    return api('/keranjang').then(function (d) {
      var sk = bacaSink(), lokal = bacaCart(), server = Array.isArray(d.items) ? d.items : [];
      var baru = !sk || sk.akun !== a.id;
      var lokalUbah = baru || teks(lokal) !== sk.h, serverUbah = baru || d.updated_at !== sk.t;
      var hasil = lokalUbah && serverUbah ? gabungCart(lokal, server) : (serverUbah ? server : lokal);
      terapkanCart(hasil);
      if (teks(hasil) === teks(server) && d.updated_at) { tulisSink(a.id, d.updated_at, hasil); return; }
      return api('/keranjang', { items: hasil, dasar: d.updated_at }, 'PUT').then(function (w) { tulisSink(a.id, w.updated_at, hasil); });
    }).catch(function (e) {
      if (e.status === 409 && !ulang) return sinkronCart(true);   // diubah perangkat lain di sela-sela: ambil lagi, gabung, kirim ulang
    }).then(function () { if (!ulang) sedangSinkron = false; });
  }
  /* Perubahan keranjang di halaman ini (tambah/hapus/ubah jumlah) dikirim ke akun. */
  setInterval(function () {
    var sk = bacaSink(), a = info();
    if (sedangSinkron || !baca(K_TOKEN) || !sk || !a || sk.akun !== a.id) return;
    if (teks(bacaCart()) !== sk.h) sinkronCart();
  }, 2000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') sinkronCart(); });

  /* Tujuan setelah masuk/daftar: ?kembali=<halaman toko>. Hanya nama berkas .html di situs ini
     (bukan alamat luar, bukan //host) supaya tidak bisa dipakai mengalihkan pembeli ke situs lain. */
  function tujuanKembali() {
    var k = '';
    try { k = new URLSearchParams(location.search).get('kembali') || ''; } catch (e) {}
    return /^[a-z0-9-]+\.html(#[a-z0-9-]*)?$/i.test(k) ? k : 'index.html';
  }

  window.PDAkun = { api: api, simpan: simpan, keluar: keluar, info: info, masuk: function () { return !!baca(K_TOKEN); },
    token: function () { return baca(K_TOKEN); }, lupakan: lupakan, sinkronKeranjang: function () { return sinkronCart(); }, tujuanKembali: tujuanKembali, perbarui: perbarui, diingat: diingat };

  /* ── Widget header ─────────────────────────────────────────────── */
  var CSS = '' +
    '.pd-akun{position:relative;display:flex;align-items:center;font-family:inherit;}' +
    '.pd-akun-masuk{display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:8px;background:#E07B2A;color:#fff!important;' +
      'font-weight:700;font-size:13.5px;text-decoration:none;white-space:nowrap;}' +
    '.pd-akun-masuk:hover{background:#B9631E;}' +
    '.pd-akun-tombol{display:flex;align-items:center;gap:8px;height:38px;padding:0 10px 0 4px;border-radius:999px;border:1px solid transparent;' +
      'background:transparent;color:#1B3A6B;font:inherit;font-weight:700;font-size:13.5px;cursor:pointer;}' +
    '.pd-akun-tombol:hover,.pd-akun-tombol[aria-expanded="true"]{background:#E8EDF5;}' +
    '.pd-akun.gelap .pd-akun-tombol{color:#fff;}' +
    '.pd-akun.gelap .pd-akun-tombol:hover,.pd-akun.gelap .pd-akun-tombol[aria-expanded="true"]{background:rgba(255,255,255,.15);}' +
    '.pd-avatar{width:30px;height:30px;border-radius:50%;background:#1B3A6B;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;}' +
    '.pd-akun.gelap .pd-avatar{background:#E07B2A;}' +
    '.pd-akun-nama{max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
    '.pd-akun-menu{position:absolute;right:0;top:calc(100% + 8px);min-width:230px;background:#fff;border:1px solid #E4DBC9;border-radius:12px;' +
      'box-shadow:0 12px 32px rgba(27,58,107,.18);padding:6px;z-index:300;color:#24211b;}' +
    '.pd-akun-kepala{padding:10px 12px;border-bottom:1px solid #E4DBC9;margin-bottom:6px;}' +
    '.pd-akun-kepala b{display:block;font-size:14px;}' +
    '.pd-akun-kepala span{display:block;font-size:12.5px;color:#6b6459;word-break:break-all;}' +
    '.pd-akun-menu a,.pd-akun-menu button{display:block;width:100%;text-align:left;padding:9px 12px;border:0;border-radius:8px;background:none;' +
      'font:inherit;font-size:13.5px;font-weight:600;color:#24211b;text-decoration:none;cursor:pointer;}' +
    '.pd-akun-menu a:hover,.pd-akun-menu button:hover{background:#F5EFE6;}' +
    '.pd-akun-menu .pd-keluar{color:#B3392C;}' +
    '.pd-akun-menu .pd-keluar:hover{background:#FAEBE8;}' +
    '@media (max-width:560px){.pd-akun-nama{display:none}.pd-akun-tombol{padding:0 4px}.pd-akun-masuk{padding:0 11px}}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function inisial(n) { return (String(n || '').trim().split(/\s+/).slice(0, 2).map(function (k) { return k.charAt(0).toUpperCase(); }).join('')) || '?'; }

  function gelap(el) {
    var m = (getComputedStyle(el).backgroundColor || '').match(/\d+/g);
    if (!m || (m.length > 3 && +m[3] === 0)) return false;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128;
  }

  function gambar(wadah) {
    var a = info();
    if (!baca(K_TOKEN) || !a) {
      wadah.innerHTML = '<a class="pd-akun-masuk" href="masuk.html">Masuk</a>';
      return;
    }
    wadah.innerHTML =
      '<button type="button" class="pd-akun-tombol" aria-haspopup="menu" aria-expanded="false">' +
        '<span class="pd-avatar" aria-hidden="true">' + esc(inisial(a.nama)) + '</span>' +
        '<span class="pd-akun-nama">' + esc(a.nama) + '</span><span aria-hidden="true">▾</span></button>' +
      '<div class="pd-akun-menu" role="menu" hidden>' +
        '<div class="pd-akun-kepala"><b>' + esc(a.nama) + '</b><span>' + esc(a.email) + '</span></div>' +
        '<a role="menuitem" href="pesanan.html">Pesanan saya</a>' +
        '<a role="menuitem" href="akun.html#profil">Profil</a>' +
        '<a role="menuitem" href="akun.html#keamanan">Keamanan &amp; akun</a>' +
        '<button type="button" role="menuitem" class="pd-keluar">Keluar</button></div>';
    var tombol = wadah.querySelector('.pd-akun-tombol'), menu = wadah.querySelector('.pd-akun-menu');
    function atur(buka) { menu.hidden = !buka; tombol.setAttribute('aria-expanded', String(buka)); }
    tombol.addEventListener('click', function (e) { e.stopPropagation(); atur(menu.hidden); });
    document.addEventListener('click', function (e) { if (!wadah.contains(e.target)) atur(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') atur(false); });
    wadah.querySelector('.pd-keluar').addEventListener('click', keluar);
  }

  /* Beri tahu halaman (mis. checkout) bahwa data/sesi akun baru saja diperbarui atau berakhir. */
  function kabari() { aturTautanTertunda(); try { document.dispatchEvent(new Event('pdakun')); } catch (e) {} }

  /* "Pembayaran Tertunda": pembeli yang masuk diarahkan ke daftar tertunda di akunnya (tercatat di database),
     tamu tetap ke pending.html (cari dengan nomor pesanan / pesanan terakhir di perangkat ini). */
  function aturTautanTertunda() {
    var masuk = !!baca(K_TOKEN);
    // Hanya menu "Pembayaran Tertunda" (menu samping & footer). Tombol "Lanjutkan" pada banner pesanan terakhir
    // tetap ke pending.html karena pesanan itu bisa saja pesanan tamu yang tidak ada di akun.
    document.querySelectorAll('a[href="pending.html"], a[data-tertunda]').forEach(function (a) {
      if (!a.hasAttribute('data-tertunda') && a.textContent.trim() !== 'Pembayaran Tertunda') return;
      a.setAttribute('data-tertunda', '1');
      a.setAttribute('href', masuk ? 'pesanan.html#tertunda' : 'pending.html');
    });
  }

  function pasang() {
    aturTautanTertunda();
    sinkronCart();
    if (document.body.hasAttribute('data-tanpa-akun')) return;
    var header = document.querySelector('header');
    var keranjang = header && header.querySelector('a[href="cart.html"]');
    if (!keranjang) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var w = document.createElement('div');
    w.className = 'pd-akun' + (gelap(header) ? ' gelap' : '');
    keranjang.parentNode.insertBefore(w, keranjang);
    gambar(w);
    if (baca(K_TOKEN)) {                       // pastikan sesi masih berlaku (sandi diganti di perangkat lain, dll.)
      api('/saya').then(function (d) {
        perbarui(null, d.akun); gambar(w); kabari();
      }).catch(function (e) { if (e.status === 401) { lupakan(); gambar(w); kabari(); } });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pasang); else pasang();
})();
