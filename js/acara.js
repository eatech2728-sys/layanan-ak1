// acara.js — banner acara + hitung mundur + teks berjalan (kiri → kanan) + pengumuman layanan.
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
    let angka, satuan, utama;
    if (sisa > 1) { angka = sisa; satuan = 'hari lagi'; utama = 'Menuju ' + nama + ' — ' + sisa + ' hari lagi.'; }
    else if (sisa === 1) { angka = 'Besok'; satuan = 'hari-H'; utama = 'Besok ' + nama + '!'; }
    else if (sisa === 0) { angka = 'Hari ini'; satuan = 'hari-H'; utama = a.hariH || ('Selamat memperingati ' + nama + '!'); }
    else { angka = '🎉'; satuan = 'terima kasih'; utama = a.sesudah || ('Terima kasih telah memperingati ' + nama + ' bersama.'); }
    const potong = [utama];
    if (a.ajakan && sisa >= -1) potong.push(a.ajakan);
    potong.push(DINAS);
    return { ke: ke, nama: nama, angka: angka, satuan: satuan, potong: potong };
  }

  // ---- teks berjalan: dua salinan sama; bergeser dari kiri ke kanan tanpa putus ----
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
      '<div class="acr-atas">' + (logo ? '<img class="acr-logo" src="' + esc(logo) + '" alt="" width="46" height="46">' : '') +
      '<div class="acr-isi"><p class="acr-judul">' + (sisaJudul(k, p)) + '</p><p class="acr-sr">' + p.potong.map(esc).join('. ') + '</p></div>' +
      '<div class="acr-hitung"><b>' + esc(p.angka) + '</b><small>' + esc(p.satuan) + '</small></div></div>' +
      '<div class="acr-jalan"><button class="acr-jeda" type="button" aria-label="Hentikan teks berjalan">❚❚</button></div>' +
      '<button class="acr-tutup" type="button" aria-label="Tutup banner">×</button>';
    const j = buatJalan(p.potong);
    el.querySelector('.acr-jalan').appendChild(j.lajur);
    pasangJeda(el.querySelector('.acr-jeda'), j.trek);
    el.querySelector('.acr-tutup').addEventListener('click', () => { el.remove(); simpanTutup(kunci); });
    bungkus.appendChild(el);
    return j;
  }
  function sisaJudul(k, p) {
    const a = k.a;
    const awal = k.sisa > 0 ? 'Menuju ' : (k.sisa === 0 ? 'Selamat memperingati ' : 'Terima kasih · ');
    return esc(a.judul || (awal + a.nama)) + (p.ke ? ' <span>ke-' + p.ke + '</span>' : '');
  }

  function pasangPengumuman(kini, bungkus) {
    const daftar = (D.pengumuman || []).filter((x) => kini >= x.mulai && kini <= x.selesai && !sudahTutup('info_' + x.id));
    return daftar.map((x) => {
      const el = document.createElement('div');
      el.className = 'acr-banner acr-info';
      el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Pengumuman layanan');
      el.innerHTML = '<div class="acr-jalan"><span class="acr-label">PENGUMUMAN</span><button class="acr-jeda" type="button" aria-label="Hentikan teks berjalan">❚❚</button></div><p class="acr-sr">' + esc(x.teks) + '</p>';
      const j = buatJalan([x.teks]);
      const baris = el.querySelector('.acr-jalan');
      baris.appendChild(j.lajur);
      const tutup = document.createElement('button'); tutup.className = 'acr-tutup'; tutup.type = 'button'; tutup.setAttribute('aria-label', 'Tutup pengumuman'); tutup.textContent = '×';
      baris.appendChild(tutup);
      pasangJeda(el.querySelector('.acr-jeda'), j.trek);
      tutup.addEventListener('click', () => { el.remove(); simpanTutup('info_' + x.id); });
      bungkus.appendChild(el);
      return j;
    });
  }

  function mulai() {
    const kini = tanggalWita();
    const bungkus = document.createElement('div');
    bungkus.className = 'acr-wrap';
    const semua = [];
    pasangPengumuman(kini, bungkus).forEach((j) => semua.push(j));
    const jA = pasangAcara(kini, bungkus); if (jA) semua.push(jA);
    if (!bungkus.children.length) return;
    document.body.insertBefore(bungkus, document.body.firstChild);
    const isiSemua = () => semua.forEach((j) => j.isi());
    isiSemua();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(isiSemua);
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(isiSemua, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
