// Satu spanduk pada satu waktu: spanduk ajakan "Pasang Aplikasi" disembunyikan sementara
// selama spanduk jam layanan atau spanduk koneksi terputus sedang tampil (keduanya lebih penting).
// Tidak mengubah logika masing-masing spanduk; hanya menahan tampilan spanduk pasang aplikasi.
(function () {
  'use strict';
  var KELAS = 'sp-tunda';
  var st = document.createElement('style');
  st.textContent = '.' + KELAS + '{display:none!important}';
  document.head.appendChild(st);

  function ada(id) { return document.getElementById(id); }
  function tampil(e) {
    if (!e) return false;
    var c = getComputedStyle(e);
    if (c.display === 'none' || c.visibility === 'hidden' || parseFloat(c.opacity) === 0) return false;
    var r = e.getBoundingClientRect();
    // spanduk yang disembunyikan dengan menggeser keluar layar dianggap tidak tampil
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  }
  var pengamat = null;
  function atur() {
    var ins = ada('installBanner');
    if (!ins) return;
    ins.classList.remove(KELAS);                       // ukur dulu tanpa penahanan kami
    var pasangMuncul = tampil(ins);
    var pentingMuncul = tampil(ada('workdayBanner')) || tampil(ada('offlineBanner'));
    if (pasangMuncul && pentingMuncul) ins.classList.add(KELAS);
    if (pengamat) pengamat.takeRecords();              // abaikan perubahan kelas yang kami buat sendiri
  }
  function mulai() {
    atur();
    if (!('MutationObserver' in window)) return;
    pengamat = new MutationObserver(atur);
    ['installBanner', 'workdayBanner', 'offlineBanner'].forEach(function (id) {
      var e = ada(id);
      if (e) pengamat.observe(e, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    });
  }
  if (document.readyState === 'complete') mulai(); else window.addEventListener('load', mulai);
})();
