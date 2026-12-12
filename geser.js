/* Galeri foto produk (produk.html dan perangkat.html): geser dengan jari atau tombol sebelumnya/berikutnya.
   PdGeser(wadah, urls, alt, kosong): wadah diisi galeri; "kosong" = HTML bila tidak ada foto yang bisa dimuat. */
(function () {
  var gaya = document.createElement('style');
  gaya.textContent =
    '.geser{position:relative;width:100%;height:100%;}' +
    '.geser-rel{display:flex;width:100%;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;}' +
    '.geser-rel::-webkit-scrollbar{display:none;}' +
    '.geser-rel img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:start;scroll-snap-stop:always;}' +
    '.geser-tbl{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#1B3A6B;box-shadow:0 2px 8px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;cursor:pointer;}' +
    '.geser-tbl[disabled]{opacity:.35;cursor:default;}' +
    '.geser-tbl:focus-visible,.geser-rel:focus-visible{outline:3px solid #E07B20;outline-offset:-3px;}' +
    '.geser-kiri{left:10px;}.geser-kanan{right:10px;}' +
    '.geser-nomor{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);padding:3px 10px;border-radius:99px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;font-weight:700;}';
  document.head.appendChild(gaya);

  function panah(d) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  window.PdGeser = function (wadah, urls, alt, kosong) {
    wadah.innerHTML = '<div class="geser"><div class="geser-rel" tabindex="0" aria-label="Foto produk"></div>' +
      '<button type="button" class="geser-tbl geser-kiri" aria-label="Foto sebelumnya">' + panah('M15 18l-6-6 6-6') + '</button>' +
      '<button type="button" class="geser-tbl geser-kanan" aria-label="Foto berikutnya">' + panah('M9 18l6-6-6-6') + '</button>' +
      '<span class="geser-nomor" aria-live="polite"></span></div>';
    var rel = wadah.querySelector('.geser-rel'), kiri = wadah.querySelector('.geser-kiri'),
        kanan = wadah.querySelector('.geser-kanan'), nomor = wadah.querySelector('.geser-nomor');

    function posisi() { return rel.clientWidth ? Math.round(rel.scrollLeft / rel.clientWidth) : 0; }
    function perbarui() {
      var n = rel.children.length, i = posisi();
      if (!n) { wadah.innerHTML = kosong || ''; return; }
      kiri.hidden = kanan.hidden = nomor.hidden = n < 2;
      kiri.style.display = kanan.style.display = n < 2 ? 'none' : '';
      kiri.disabled = i <= 0;
      kanan.disabled = i >= n - 1;
      var teks = (i + 1) + ' / ' + n;
      if (nomor.textContent !== teks) nomor.textContent = teks;
    }
    function ke(i) { rel.scrollTo({ left: i * rel.clientWidth, behavior: 'smooth' }); }
    kiri.addEventListener('click', function () { ke(posisi() - 1); });
    kanan.addEventListener('click', function () { ke(posisi() + 1); });
    rel.addEventListener('scroll', perbarui, { passive: true });

    urls.forEach(function (u, i) {
      var img = document.createElement('img');
      img.alt = urls.length > 1 ? alt + ' (foto ' + (i + 1) + ')' : alt;
      if (i) img.loading = 'lazy';
      img.onerror = function () { img.remove(); perbarui(); };   // foto rusak dilewati
      img.src = u;
      rel.appendChild(img);
    });
    perbarui();
  };
})();
