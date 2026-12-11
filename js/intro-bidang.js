// ==============================================================
// Animasi pembuka Portal Bidang Ketenagakerjaan (index.html)
// Gaya: css/intro-bidang.css. Lama animasi: ubah DURASI_MS.
// Dilewati lewat tombol "Lewati" atau ketuk layar.
// ==============================================================
(function () {
  var DURASI_MS = 6200;
  var el = document.getElementById('introBidang');
  if (!el) return;
  var selesai = false;
  el.style.setProperty('--ib-dur', (DURASI_MS / 1000) + 's');
  try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
  function tutup() {
    if (selesai) return; selesai = true;
    el.classList.add('leaving');
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    }, 650);
  }
  var skip = document.getElementById('ibSkip');
  if (skip) skip.addEventListener('click', function (e) { e.stopPropagation(); tutup(); });
  el.addEventListener('click', tutup);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  setTimeout(tutup, reduce ? 1500 : DURASI_MS);
})();
