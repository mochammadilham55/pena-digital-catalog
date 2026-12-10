/* Bantuan kecil untuk masuk.html / daftar.html / lupa-sandi.html */
function el(id) { return document.getElementById(id); }
function nilai(id) { return el(id).value.trim(); }
function tampilGalat(t) { var g = el('galat'); g.textContent = t || ''; g.hidden = !t; if (t) g.scrollIntoView({ block: 'nearest' }); }
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-lihat]'); if (!b) return;
  var i = el(b.getAttribute('data-lihat')); var lihat = i.type === 'password';
  i.type = lihat ? 'text' : 'password'; b.textContent = lihat ? 'Sembunyikan' : 'Lihat';
});
/** Jalankan aksi async saat formulir dikirim: tombol nonaktif, galat ditampilkan. */
function formAkun(aksi, teksProses) {
  var f = el('form'), t = el('kirim');
  f.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    tampilGalat('');
    var asli = t.textContent; t.disabled = true; t.textContent = teksProses || 'Memproses...';
    try { await aksi(); } catch (err) { tampilGalat(err.message); } finally { t.disabled = false; t.textContent = t.dataset.teks || asli; }
  });
}
/** Hitung mundur tombol kirim ulang kode. */
function hitungMundur(tombol, detik, kirim) {
  var sisa = detik, asli = 'Kirim ulang kode';
  function jalan() {
    if (sisa > 0) { tombol.disabled = true; tombol.textContent = 'Kirim ulang dalam ' + sisa + ' detik'; sisa--; tombol._t = setTimeout(jalan, 1000); }
    else { tombol.disabled = false; tombol.textContent = asli; }
  }
  clearTimeout(tombol._t);
  tombol.onclick = async function () {
    tombol.disabled = true; tombol.textContent = 'Mengirim...';
    try { var d = await kirim(); el('info-ulang').textContent = 'Kode baru sudah dikirim. Kode sebelumnya tidak berlaku lagi.'; sisa = d.jeda_detik || 60; }
    catch (err) { el('info-ulang').textContent = err.message; sisa = 0; }
    jalan();
  };
  jalan();
}

/* Teruskan ?kembali=... ke tautan Masuk / Daftar / Lupa sandi, supaya pembeli yang datang dari checkout
   tetap kembali ke checkout walau berpindah halaman akun. */
(function () {
  var k = PDAkun.tujuanKembali(); if (k === 'index.html') return;
  document.querySelectorAll('a[href="masuk.html"],a[href="daftar.html"],a[href="lupa-sandi.html"]').forEach(function (a) {
    a.setAttribute('href', a.getAttribute('href') + '?kembali=' + encodeURIComponent(k));
  });
  if (!/^checkout\.html/.test(k)) return;
  var sub = document.querySelector('.akun-kartu .sub'), h = document.querySelector('.akun-kartu h1');
  if (!sub && h) { sub = document.createElement('p'); sub.className = 'sub'; h.parentNode.insertBefore(sub, h.nextSibling); }
  if (sub) sub.textContent = (sub.textContent ? sub.textContent + ' ' : '') + 'Setelah ini Anda kembali ke halaman pembayaran; pesanan tidak perlu diulang.';
})();
