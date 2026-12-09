// Panduan & Syarat AK-1: tab layanan, langkah aktif saat terlihat (memulai animasi)
(function () {
  'use strict';
  var tabs = [].slice.call(document.querySelectorAll('.tabbtn'));
  function pilih(kode, dariHash) {
    tabs.forEach(function (b) {
      var on = b.id === 'tab-' + kode;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      var p = document.getElementById('panel-' + b.id.slice(4)); if (p) p.hidden = !on;
    });
    if (!dariHash) { try { history.replaceState(null, '', '#' + kode); } catch (e) {} }
    amati();
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { pilih(b.id.slice(4)); }); });

  var io = null;
  function amati() {
    var langkah = [].slice.call(document.querySelectorAll('.panel:not([hidden]) .langkah'));
    if (!('IntersectionObserver' in window)) { langkah.forEach(function (l) { l.classList.add('aktif'); }); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('aktif', e.isIntersecting); });
    }, { rootMargin: '-15% 0px -15% 0px', threshold: 0.05 });
    langkah.forEach(function (l) { io.observe(l); });
  }
  var h = (location.hash || '').replace('#', '');
  if (h === 'perpanjang' || h === 'baru') pilih(h, true); else amati();
})();
