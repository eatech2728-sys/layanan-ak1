// ==============================================================
// Halaman menu (index.html = portal bidang, ak1.html = menu AK-1): menampilkan ubin dari js/layanan-data.js
// Juga: tautan lama (#daftar, #perpanjang, ?cekStatus=) dialihkan ke halaman barunya.
// ==============================================================
(function () {
  'use strict';

  var IKON = {
    tulis:     '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    ulang:     '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 1 2.64 6.36M3 12v6m0-6h6"/></svg>',
    pengguna:  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    grafik:    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    panduan:   '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5.882V19.24a1.76 1.76 0 0 1-3.417.592l-2.147-6.15M18 13a3 3 0 1 0 0-6M5.436 13.683A4.001 4.001 0 0 1 7 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7c-.775 0-1.518.13-2.209.373"/></svg>',
    whatsapp:  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.36 5.07L2 22l5.08-1.32A9.93 9.93 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm5.2 14.14c-.24.68-1.4 1.3-1.94 1.35-.5.05-1.13.07-1.83-.12-.42-.11-.96-.3-1.66-.6-2.92-1.26-4.83-4.2-4.98-4.4-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.6.83 2.06.9 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.65-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.66-.15.27.1 1.7.8 1.99.95.3.15.5.22.57.35.07.13.07.75-.17 1.43z"/></svg>',
    kerja:     '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    cari:      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>',
    dokumen:   '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>',
    pesan:     '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>',
    gedung:    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"/></svg>'
  };

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function ubin(it, gaya) {
    var kelas = 'bd-tile' + (gaya === 'utama' ? ' bd-' + (it.warna === 'teal' ? 'teal' : it.warna === 'ungu' ? 'ungu' : 'biru') : '') + (it.segera ? ' bd-segera' : '');
    var lencana = it.segera ? '<span class="bd-badge">Segera hadir</span>' : (it.baru ? '<span class="bd-badge bd-baru">Baru</span>' : '');
    var isi = '<span class="bd-ic bd-ic-' + esc(it.ikon) + '">' + (IKON[it.ikon] || IKON.dokumen) + '</span>' +
      '<span class="bd-tx"><span class="bd-t">' + esc(it.judul) + lencana + '</span><span class="bd-s">' + esc(it.ket) + '</span></span>';
    if (gaya === 'utama') isi += '<span class="bd-wm" aria-hidden="true">' + (IKON[it.ikon] || IKON.dokumen) + '</span><span class="bd-go" aria-hidden="true">&rarr;</span>';
    if (it.segera) return '<div class="' + kelas + '" aria-disabled="true">' + isi + '</div>';
    return '<a class="' + kelas + '" href="' + esc(it.href) + '"' + (it.luar ? ' target="_blank" rel="noopener"' : '') + '>' + isi + '</a>';
  }

  function render() {
    var all = window.LAYANAN || {}, d = all[document.body.getAttribute('data-halaman') || 'portal'], host = document.getElementById('bdDaftar');
    if (!d || !host) return;
    var t = document.getElementById('bdJudul'), s = document.getElementById('bdSub');
    if (t && d.judul) t.textContent = d.judul;
    if (s && d.sub) s.textContent = d.sub;
    var html = '';
    (d.grup || []).forEach(function (g) {
      var item = (g.item || []).filter(function (x) { return !x.sembunyi; });
      if (!item.length) return;
      if (g.judul) html += '<h2 class="bd-label">' + esc(g.judul) + '</h2>';
      html += '<div class="bd-grup bd-' + (g.gaya === 'utama' ? 'utama' : 'lain') + '" data-grup="' + esc(g.id) + '">' +
        item.map(function (x) { return ubin(x, g.gaya); }).join('') + '</div>';
    });
    host.innerHTML = html;
  }

  function mulai() {
    var y = document.getElementById('footerYear');
    if (y) y.textContent = new Date().getFullYear();
    render();
    if (typeof setupOfflineListener === 'function') setupOfflineListener();
    // hash #menu hanya penanda "datang dari halaman lain" (lewati intro); hapus agar muat ulang menampilkan intro lagi
    if (location.hash === '#menu') {
      setTimeout(function () { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }, 1500);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
