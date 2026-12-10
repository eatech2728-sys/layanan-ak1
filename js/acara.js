// acara.js — banner acara + hitung mundur + teks berjalan (kanan → kiri) + pengumuman layanan.
// Data ada di js/acara-data.js (muat SEBELUM file ini). Pratinjau tanggal lain: tambahkan ?acara=2026-12-15 pada alamat halaman.
(function () {
  'use strict';
  const D = window.ACARA_DATA || { tetap: [], tahunan: [], pengumuman: [] };
  const DINAS = 'Dinas Koperasi, UKM dan Tenaga Kerja Kabupaten Wakatobi';
  const KECEPATAN = 55;                                                   // piksel per detik

  function tanggalWita() {
    const q = /[?&](?:acara|hut)=(\d{4}-\d{2}-\d{2})/.exec(location.search);
    if (q) return q[1];
    const w = new Date(Date.now() + 8 * 3600 * 1000);                    // WITA = UTC+8, tidak bergantung zona waktu perangkat
    return w.getUTCFullYear() + '-' + String(w.getUTCMonth() + 1).padStart(2, '0') + '-' + String(w.getUTCDate()).padStart(2, '0');
  }
  const hari = (iso) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const simpanTutup = (k) => { try { sessionStorage.setItem('acr_' + k, '1'); } catch (e) { /* abaikan */ } };
  const sudahTutup = (k) => { try { return sessionStorage.getItem('acr_' + k) === '1'; } catch (e) { return false; } };

  // ---- pilih acara yang aktif (yang paling dekat dengan hari-H) ----
  function pilihAcara(kini) {
    const tahunKini = +kini.slice(0, 4), nKini = hari(kini), kandidat = [];
    (D.tetap || []).forEach((a) => {
      [tahunKini - 1, tahunKini, tahunKini + 1].forEach((t) => {
        const iso = t + '-' + a.hari, sisa = hari(iso) - nKini;
        if (sisa <= a.mulai && sisa >= -(a.selesai || 0)) kandidat.push({ a: a, tahun: t, sisa: sisa });
      });
    });
    (D.tahunan || []).forEach((a) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(a.hari)) return;
      const sisa = hari(a.hari) - nKini;
      if (sisa <= a.mulai && sisa >= -(a.selesai || 0)) kandidat.push({ a: a, tahun: +a.hari.slice(0, 4), sisa: sisa });
    });
    kandidat.sort((x, y) => Math.abs(x.sisa) - Math.abs(y.sisa) || y.sisa - x.sisa);
    return kandidat[0] || null;
  }

  function pesanAcara(k) {
    const a = k.a, ke = typeof a.ke === 'function' ? a.ke(k.tahun) : null;
    const nama = a.nama + (ke ? ' ke-' + ke : '');
    const sisa = k.sisa;
    let chip, utama;
    if (sisa > 1) { chip = sisa + ' hari lagi'; utama = 'Menuju ' + nama + ' — ' + sisa + ' hari lagi'; }
    else if (sisa === 1) { chip = 'Besok'; utama = 'Besok ' + nama + '!'; }
    else if (sisa === 0) { chip = 'Hari ini'; utama = (a.judul || 'Selamat memperingati ' + nama) + '!'; }
    else { chip = '🎉'; utama = 'Terima kasih · ' + nama; }
    const potong = [utama];
    if (sisa === 0 && a.hariH) potong.push(a.hariH);
    if (sisa < 0) potong.push(a.sesudah || ('Terima kasih telah memperingati ' + nama + ' bersama.'));
    if (a.ajakan && sisa >= -1) potong.push(a.ajakan);
    potong.push(DINAS);
    return { ke: ke, nama: nama, chip: chip, potong: potong };
  }

  // ---- teks berjalan: dua salinan sama; bergeser dari kanan ke kiri tanpa putus ----
  function buatJalan(potong, jedaBtn) {
    const lajur = document.createElement('div');
    lajur.className = 'acr-lajur';
    lajur.setAttribute('aria-hidden', 'true');                             // teks yang sama sudah ada untuk pembaca layar
    const trek = document.createElement('div');
    trek.className = 'acr-trek';
    lajur.appendChild(trek);
    const satuHtml = '<span>' + potong.map(esc).join('</span><span>') + '</span>';
    function isi() {
      const lebarLajur = lajur.clientWidth || 360;
      trek.innerHTML = '';
      const satu = document.createElement('div'); satu.className = 'acr-satu'; satu.innerHTML = satuHtml;
      trek.appendChild(satu);
      let w = satu.getBoundingClientRect().width || 300, k = 1;
      while (w * k < lebarLajur + 40 && k < 12) k++;
      if (k > 1) { satu.innerHTML = new Array(k + 1).join(satuHtml); w *= k; }
      const salin = satu.cloneNode(true); trek.appendChild(salin);
      trek.style.setProperty('--dur', Math.max(12, w / KECEPATAN).toFixed(1) + 's');
    }
    return { lajur: lajur, trek: trek, isi: isi };
  }
  function pasangJeda(tombol, trek) {
    tombol.addEventListener('click', () => {
      const jeda = trek.classList.toggle('jeda');
      tombol.textContent = jeda ? '▶' : '❚❚';
      tombol.setAttribute('aria-label', jeda ? 'Jalankan teks berjalan' : 'Hentikan teks berjalan');
    });
  }

  function pasangAcara(kini, bungkus) {
    const k = pilihAcara(kini);
    if (!k) return null;
    const kunci = k.a.id + '_' + k.tahun;
    if (sudahTutup(kunci)) return null;
    const p = pesanAcara(k), a = k.a;
    const logo = typeof a.logo === 'function' ? a.logo(p.ke) : a.logo;
    const w = a.warna || [];
    const el = document.createElement('div');
    el.className = 'acr-banner';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Peringatan ' + p.nama);
    if (w[0]) el.style.setProperty('--g1', w[0]);
    if (w[1]) el.style.setProperty('--g2', w[1]);
    if (w[2]) el.style.setProperty('--g3', w[2]);
    el.innerHTML =
      (logo ? '<img class="acr-logo" src="' + esc(logo) + '" alt="" width="54" height="54">' : '') +
      '<div class="acr-jalan"><button class="acr-jeda" type="button" aria-label="Hentikan teks berjalan">❚❚</button></div>' +
      '<span class="acr-chip">' + esc(p.chip) + '</span>' +
      '<p class="acr-sr">' + p.potong.map(esc).join('. ') + '</p>' +
      '<button class="acr-tutup" type="button" aria-label="Tutup banner">×</button>';
    const j = buatJalan(p.potong);
    el.querySelector('.acr-jalan').appendChild(j.lajur);
    pasangJeda(el.querySelector('.acr-jeda'), j.trek);
    el.querySelector('.acr-tutup').addEventListener('click', () => { el.remove(); simpanTutup(kunci); });
    bungkus.appendChild(el);
    j.sambutan = { k: k, p: p, logo: logo, kunci: kunci };
    return j;
  }
  function pasangPengumuman(kini, bungkus) {
    const daftar = (D.pengumuman || []).filter((x) => kini >= x.mulai && kini <= x.selesai && !sudahTutup('info_' + x.id));
    return daftar.map((x) => {
      const el = document.createElement('div');
      el.className = 'acr-banner acr-info';
      el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Pengumuman layanan');
      el.innerHTML = '<span class="acr-label">PENGUMUMAN</span><div class="acr-jalan"><button class="acr-jeda" type="button" aria-label="Hentikan teks berjalan">❚❚</button></div><p class="acr-sr">' + esc(x.teks) + '</p>';
      const j = buatJalan([x.teks]);
      const baris = el.querySelector('.acr-jalan');
      baris.appendChild(j.lajur);
      const tutup = document.createElement('button'); tutup.className = 'acr-tutup'; tutup.type = 'button'; tutup.setAttribute('aria-label', 'Tutup pengumuman'); tutup.textContent = '×';
      el.appendChild(tutup);
      pasangJeda(el.querySelector('.acr-jeda'), j.trek);
      tutup.addEventListener('click', () => { el.remove(); simpanTutup('info_' + x.id); });
      bungkus.appendChild(el);
      return j;
    });
  }

  // ---- pop-up sambutan singkat saat halaman dibuka: sekali per perangkat untuk tiap acara & fase (menjelang / hari-H) ----
  function sambutan(info) {
    const k = info.k, p = info.p, a = k.a;
    if (a.sambutan === false || k.sisa < 0) return;
    const preview = /[?&](?:acara|hut)=/.test(location.search);
    const kunci = 'acr_sambut_' + info.kunci + '_' + (k.sisa === 0 ? 'h' : 's');
    try { if (!preview && localStorage.getItem(kunci)) return; } catch (e) { /* tanpa penyimpanan: tampil tiap kali */ }
    const w = a.warna || [];
    const o = document.createElement('div');
    o.className = 'acr-sambut';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', p.nama);
    const kartu = document.createElement('div');
    kartu.className = 'acr-kartu';
    if (w[0]) kartu.style.setProperty('--g1', w[0]);
    if (w[1]) kartu.style.setProperty('--g2', w[1]);
    if (w[2]) kartu.style.setProperty('--g3', w[2]);
    const pesan = k.sisa === 0 ? (a.hariH || 'Selamat memperingati ' + p.nama + '!') : ('Menuju ' + p.nama);
    kartu.innerHTML =
      (info.logo ? '<img class="acr-kartu-logo" src="' + esc(info.logo) + '" alt="" width="120" height="120">' : '') +
      '<p class="acr-kartu-judul">' + esc(pesan) + '</p>' +
      '<p class="acr-kartu-chip">' + esc(p.chip) + '</p>' +
      (a.ajakan ? '<p class="acr-kartu-teks">' + esc(a.ajakan) + '</p>' : '') +
      '<p class="acr-kartu-dinas">' + esc(DINAS) + '</p>' +
      '<button type="button" class="acr-kartu-btn">Lanjutkan</button><span class="acr-kartu-bar"></span>';
    o.appendChild(kartu);
    const sebelum = document.activeElement;
    let timer;
    function tutup() {
      clearTimeout(timer); o.remove(); document.removeEventListener('keydown', tombol);
      try { if (!preview) localStorage.setItem(kunci, '1'); } catch (e) { /* abaikan */ }
      if (sebelum && sebelum.focus) try { sebelum.focus(); } catch (e) { /* abaikan */ }
    }
    function tombol(e) { if (e.key === 'Escape') tutup(); }
    o.addEventListener('click', (e) => { if (e.target === o) tutup(); });
    kartu.querySelector('.acr-kartu-btn').addEventListener('click', tutup);
    document.addEventListener('keydown', tombol);
    setTimeout(() => {
      document.body.appendChild(o);
      kartu.querySelector('.acr-kartu-btn').focus();
      timer = setTimeout(tutup, 8000);                                    // menutup sendiri setelah 8 detik
      o.addEventListener('mouseenter', () => clearTimeout(timer));
    }, 900);
  }

  // true = warna latar Menu berganti mengikuti acara (varian D). false = selalu biru-cyan (varian B).
  const LATAR_MUSIMAN = false;

  // Latar halaman Beranda mengikuti acara yang sedang berlangsung (cahaya + gelombang, lihat css/beranda.css)
  function latarMusim(kini) {
    const k = pilihAcara(kini);
    const o = document.body.classList.contains('beranda') ? document.body : document.getElementById('entryOverlay');
    if (!k || !o) return;
    const a = k.a, w = a.warna || [], l = a.latar || [w[2] || w[1], w[1]];
    if (l[0]) o.style.setProperty('--lt1', l[0]);
    if (l[1]) o.style.setProperty('--lt2', l[1]);
    if (l[1]) o.style.setProperty('--lt3', l[1]);
    o.setAttribute('data-musim', a.id);
  }

  function mulai() {
    const kini = tanggalWita();
    if (LATAR_MUSIMAN) { try { latarMusim(kini); } catch (e) { console.error(e); } }
    const bungkus = document.createElement('div');
    bungkus.className = 'acr-wrap';
    const semua = [];
    pasangPengumuman(kini, bungkus).forEach((j) => semua.push(j));
    const jA = pasangAcara(kini, bungkus); if (jA) semua.push(jA);
    if (!bungkus.children.length) return;
    document.body.insertBefore(bungkus, document.body.firstChild);
    const isiSemua = () => semua.forEach((j) => j.isi());
    if (jA && jA.sambutan) sambutan(jA.sambutan);
    // elemen milik halaman yang menempel di atas (header/topbar sticky atau fixed) digeser sebesar tinggi bilah, supaya tidak tertimpa
    const geser = () => {
      const h = bungkus.offsetHeight;
      document.querySelectorAll('header, .topbar, nav').forEach((e) => {
        if (bungkus.contains(e)) return;
        const c = getComputedStyle(e);
        if ((c.position === 'sticky' || c.position === 'fixed') && parseFloat(c.top) === 0) e.style.top = h + 'px';
      });
    };
    setTimeout(geser, 300);
    isiSemua();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(isiSemua);
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(isiSemua, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
