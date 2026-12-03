// Portal Pemohon AK-1 — masuk dengan NIK + tanggal lahir.
// Alamat WEB_APP_URL HARUS sama dengan yang di js/api.js (tidak memakai api.js
// karena file itu juga memuat nomor registrasi dan elemen form yang tidak ada di sini).
(function () {
  'use strict';
  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyXmh0laoRlJx1GkeyWUGp6HF4pQTqIggUzSQ6u-ye2WletvIsFLQFLukH_5VBBiR0C/exec";
  const TIMEOUT_MS = 30000;
  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  function tglIndo(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? (+m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : (iso || '-');
  }
  function kelasStatus(s) {
    s = String(s || '').toLowerCase();
    if (/selesai|siap|diverifikasi|disetujui|terbit/.test(s)) return 'ok';
    if (/tolak|perbaik|kurang|gagal/.test(s)) return 'bad';
    return '';
  }

  let dataTerakhir = null;
  let kred = null;   // NIK + tanggal lahir, hanya di memori selama sesi (dihapus saat keluar)

  function tampilkanPesan(teks) {
    const el = $('pesanMasuk');
    el.textContent = teks || '';
    el.hidden = !teks;
  }

  // Kirim satu permintaan ke server. Kembalikan objek hasil, atau lempar Error berpesan ramah.
  async function kirim(payload, timeoutMs) {
    const kontrol = new AbortController();
    const timer = setTimeout(() => kontrol.abort(), timeoutMs || TIMEOUT_MS);
    try {
      const res = await fetch(WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // hindari preflight CORS di Apps Script
        body: JSON.stringify(payload),
        signal: kontrol.signal
      });
      return await res.json();
    } catch (err) {
      throw new Error(err.name === 'AbortError'
        ? 'Waktu tunggu habis. Periksa sinyal Anda lalu coba lagi.'
        : 'Tidak bisa terhubung ke server. Periksa sinyal Anda lalu coba lagi.');
    } finally { clearTimeout(timer); }
  }

  async function masuk(e) {
    e.preventDefault();
    const nik = $('inNik').value.replace(/\D/g, '');
    const tgl = $('inTgl').value;
    if (nik.length !== 16) return tampilkanPesan('NIK harus 16 digit angka.');
    if (!tgl) return tampilkanPesan('Isi tanggal lahir Anda.');
    tampilkanPesan('');
    const btn = $('btnMasuk');
    btn.disabled = true; btn.textContent = 'Memeriksa…';
    try {
      const hasil = await kirim({ tipe_submit: 'portal_masuk', nik: nik, tgl_lahir: tgl });
      if (hasil.status === 'success') {
        kred = { nik: nik, tgl_lahir: tgl };
        dataTerakhir = hasil;
        $('inNik').value = ''; $('inTgl').value = '';
        tampilkanDasbor(hasil);
      } else {
        tampilkanPesan(hasil.message || 'Gagal masuk. Coba lagi.');
      }
    } catch (err) {
      tampilkanPesan(err.message);
    } finally {
      btn.disabled = false; btn.textContent = 'Masuk';
    }
  }

  async function muatUlang() {
    if (!kred) return;
    try {
      const hasil = await kirim(Object.assign({ tipe_submit: 'portal_masuk' }, kred));
      if (hasil.status === 'success') { dataTerakhir = hasil; tampilkanDasbor(hasil, true); }
    } catch (err) { /* biarkan tampilan lama */ }
  }

  function tampilkanDasbor(d, tanpaGulung) {
    const p = d.profil || {};
    $('hNama').textContent = p.nama || '-';
    $('hMeta').textContent = 'NIK ' + (p.nik_samar || '-');

    // Masa berlaku
    const m = d.masa_berlaku;
    $('kartuMasa').hidden = !m;
    if (m) {
      const totalHari = 365 * 2; // hanya untuk tampilan bar
      const sisa = m.sisa_hari;
      $('masaBig').textContent = sisa > 0 ? sisa + ' hari lagi' : 'Masa berlaku berakhir';
      $('masaKet').textContent = (sisa > 0 ? 'Berlaku sampai ' : 'Berakhir pada ') + m.berlaku_sampai + '.';
      const bar = $('masaBar');
      const persen = Math.max(0, Math.min(100, (sisa / totalHari) * 100));
      bar.parentElement.className = 'pt-bar' + (sisa <= 0 ? ' bad' : sisa < 60 ? ' warn' : '');
      requestAnimationFrame(() => { bar.style.width = persen + '%'; });
      $('btnPerpanjang').hidden = !m.boleh_perpanjang;
    }

    $('btnPerpanjang').href = 'index.html#perpanjang';

    // Riwayat
    $('daftarPengajuan').innerHTML = (d.pengajuan || []).map((x) =>
      '<li><div class="pt-row"><div><div class="pt-reg">' + esc(x.no_reg) + '</div>' +
      '<div class="pt-meta">' + esc(x.jenis) + ' · ' + esc(x.tanggal_reg) +
      (x.no_reg_lama ? ' · No. lama ' + esc(x.no_reg_lama) : '') + '</div></div>' +
      '<span class="pt-chip ' + kelasStatus(x.status_proses) + '">' + esc(x.status_proses) + '</span></div>' +
      (x.catatan_admin ? '<p class="pt-catatan">' + esc(x.catatan_admin) + '</p>' : '') +
      (x.bisa_unggah ? blokUnggah(x.no_reg) : '') + '</li>'
    ).join('') || '<li class="pt-meta">Belum ada pengajuan.</li>';

    // Data saya
    const baris = [
      ['Nama', p.nama], ['Tempat, tanggal lahir', (p.tempat_lahir || '-') + ', ' + tglIndo(p.tanggal_lahir)],
      ['Jenis kelamin', p.jenis_kelamin], ['Domisili', p.domisili], ['WhatsApp', p.kontak], ['Email', p.email]
    ];
    $('dataSaya').innerHTML = baris.map((r) => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1] || '-') + '</dd>').join('');

    renderPermintaan(d.perbaikan || []);
    siapkanBukti(d);
    $('viewMasuk').hidden = true;
    $('viewDasbor').hidden = false;
    $('btnKeluar').hidden = false;
    if (!tanpaGulung) window.scrollTo(0, 0);
  }

  function siapkanBukti(d) {
    const p = d.profil || {}; const x = (d.pengajuan || [])[0] || {};
    const baris = [
      ['No. Registrasi', x.no_reg], ['Jenis pengajuan', x.jenis], ['Tanggal registrasi', x.tanggal_reg],
      ['Status saat dicetak', x.status_proses], ['Nama', p.nama], ['NIK', p.nik_samar],
      ['Tempat, tanggal lahir', (p.tempat_lahir || '-') + ', ' + tglIndo(p.tanggal_lahir)],
      ['Domisili', p.domisili], ['Kontak', p.kontak]
    ];
    $('bukti').innerHTML = '<h1>BUKTI PENDAFTARAN KARTU AK-1</h1>' +
      '<p class="sub">Dinas Koperasi, Usaha Menengah dan Tenaga Kerja Kabupaten Wakatobi</p>' +
      '<table>' + baris.map((r) => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1] || '-') + '</td></tr>').join('') + '</table>' +
      '<p class="cat">Dicetak pada ' + esc(new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })) +
      '. Dokumen ini bukan kartu AK-1; kartu diambil setelah verifikasi berkas selesai.</p>';
  }

  function keluar() {
    dataTerakhir = null; kred = null;
    $('formPerbaikan').hidden = true; $('formPerbaikan').reset();
    $('viewDasbor').hidden = true; $('viewMasuk').hidden = false; $('btnKeluar').hidden = true;
    $('bukti').innerHTML = ''; $('daftarPengajuan').innerHTML = ''; $('dataSaya').innerHTML = '';
    tampilkanPesan('');
  }


  // ---------- Unggah berkas perbaikan ----------
  function blokUnggah(noReg) {
    return '<div class="pt-up" data-noreg="' + esc(noReg) + '"><p><b>Unggah berkas pengganti</b> (foto JPG/PNG atau PDF, maks. 5 berkas, 3 MB per berkas).</p>' +
      '<input type="file" accept="image/jpeg,image/png,application/pdf" multiple>' +
      '<p class="pt-err" role="alert" hidden></p>' +
      '<button class="pt-btn" type="button" data-aksi="unggah">Kirim berkas</button></div>';
  }
  const MAKS_BYTE = 3 * 1024 * 1024;

  function bacaSebagaiBase64(blob) {
    return new Promise((ok, no) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result).split(',')[1] || '');
      fr.onerror = () => no(new Error('Berkas tidak bisa dibaca.'));
      fr.readAsDataURL(blob);
    });
  }
  // Foto diperkecil (sisi terpanjang 1600 px, JPEG 0,85) supaya cepat terkirim dan lolos batas ukuran.
  async function siapkanBerkas(file) {
    if (file.type === 'application/pdf') {
      if (file.size > MAKS_BYTE) throw new Error('"' + file.name + '" lebih dari 3 MB.');
      return { nama: file.name, type: file.type, base64: await bacaSebagaiBase64(file) };
    }
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') throw new Error('"' + file.name + '" bukan JPG, PNG, atau PDF.');
    const bmp = await createImageBitmap(file);
    const skala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * skala); cv.height = Math.round(bmp.height * skala);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.85));
    if (!blob || blob.size > MAKS_BYTE) throw new Error('"' + file.name + '" masih terlalu besar setelah dikecilkan.');
    return { nama: file.name, type: 'image/jpeg', base64: await bacaSebagaiBase64(blob) };
  }

  async function unggah(btn) {
    const kotak = btn.closest('.pt-up');
    const pesan = kotak.querySelector('.pt-err');
    const files = Array.from(kotak.querySelector('input[type=file]').files);
    pesan.hidden = true;
    if (!files.length) { pesan.textContent = 'Pilih berkas dulu.'; pesan.hidden = false; return; }
    if (files.length > 5) { pesan.textContent = 'Maksimal 5 berkas.'; pesan.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Mengirim…';
    try {
      const berkas = [];
      for (const f of files) berkas.push(await siapkanBerkas(f));
      const hasil = await kirim(Object.assign({ tipe_submit: 'portal_unggah_berkas', no_reg: kotak.getAttribute('data-noreg'), berkas: berkas }, kred), 90000);
      if (hasil.status === 'success') { await muatUlang(); }
      else { pesan.textContent = hasil.message || 'Gagal mengirim berkas.'; pesan.hidden = false; }
    } catch (err) {
      pesan.textContent = err.message; pesan.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'Kirim berkas'; }
  }

  // ---------- Permintaan perbaikan data ----------
  const KOLOM_PERBAIKAN = [
    ['Nama Lengkap', 'Nama lengkap'], ['Tempat, Tanggal Lahir', 'Tempat & tanggal lahir'], ['Jenis Kelamin', 'Jenis kelamin'],
    ['Domisili (Kecamatan)', 'Domisili (kecamatan)'], ['Kontak WhatsApp', 'Nomor WhatsApp'], ['Email', 'Email']
  ];
  function renderIsian() {
    const k = $('pbKolom').value;
    let h;
    if (k === 'Tempat, Tanggal Lahir') {
      h = '<label for="pbTempat">Tempat lahir yang benar</label><input id="pbTempat" maxlength="60">' +
          '<label for="pbTanggal">Tanggal lahir yang benar</label><input id="pbTanggal" type="date">';
    } else if (k === 'Jenis Kelamin') {
      h = '<label for="pbNilai">Jenis kelamin yang benar</label><select id="pbNilai"><option>Laki-Laki</option><option>Perempuan</option></select>';
    } else {
      const tipe = k === 'Email' ? 'email' : (k === 'Kontak WhatsApp' ? 'tel' : 'text');
      h = '<label for="pbNilai">Isian yang benar</label><input id="pbNilai" type="' + tipe + '" maxlength="120" autocomplete="off">';
    }
    $('pbIsian').innerHTML = h;
  }
  function pesanPerbaikan(t, sukses) {
    const el = $('pbPesan'); el.textContent = t || ''; el.hidden = !t; el.className = sukses ? 'pt-ok' : 'pt-err';
  }
  async function kirimPerbaikan(e) {
    e.preventDefault();
    const k = $('pbKolom').value;
    const payload = { tipe_submit: 'portal_ajukan_perbaikan', no_reg: (dataTerakhir.profil || {}).no_reg_terbaru, kolom: k, alasan: $('pbAlasan').value };
    if (k === 'Tempat, Tanggal Lahir') { payload.tempat = $('pbTempat').value; payload.tanggal = $('pbTanggal').value; payload.nilai_baru = payload.tempat; }
    else payload.nilai_baru = $('pbNilai').value;
    const btn = $('pbKirim'); btn.disabled = true; btn.textContent = 'Mengirim…'; pesanPerbaikan('');
    try {
      const hasil = await kirim(Object.assign(payload, kred));
      if (hasil.status === 'success') {
        renderPermintaan(hasil.perbaikan || []);
        $('formPerbaikan').reset(); renderIsian();
        pesanPerbaikan(hasil.message, true);
      } else pesanPerbaikan(hasil.message || 'Gagal mengirim permintaan.');
    } catch (err) { pesanPerbaikan(err.message); }
    finally { btn.disabled = false; btn.textContent = 'Kirim permintaan'; }
  }
  function renderPermintaan(daftar) {
    $('kartuPermintaan').hidden = !daftar.length;
    $('daftarPermintaan').innerHTML = daftar.map((x) =>
      '<li><div class="pt-row"><div><div class="pt-reg">' + esc(x.kolom) + '</div>' +
      '<div class="pt-meta">→ ' + esc(x.nilai_baru) + ' · ' + esc(x.waktu) + '</div></div>' +
      '<span class="pt-chip ' + (x.status === 'Disetujui' ? 'ok' : x.status === 'Ditolak' ? 'bad' : '') + '">' + esc(x.status) + '</span></div>' +
      (x.catatan ? '<p class="pt-catatan">' + esc(x.catatan) + '</p>' : '') + '</li>').join('');
  }

  $('pbKolom').innerHTML = KOLOM_PERBAIKAN.map((k) => '<option value="' + esc(k[0]) + '">' + esc(k[1]) + '</option>').join('');
  $('pbKolom').addEventListener('change', renderIsian); renderIsian();
  $('btnBukaPerbaikan').addEventListener('click', () => { const f = $('formPerbaikan'); f.hidden = !f.hidden; });
  $('formPerbaikan').addEventListener('submit', kirimPerbaikan);
  $('daftarPengajuan').addEventListener('click', (e) => { const b = e.target.closest('[data-aksi="unggah"]'); if (b) unggah(b); });

  $('formMasuk').addEventListener('submit', masuk);
  $('btnKeluar').addEventListener('click', keluar);
  $('btnCetak').addEventListener('click', () => window.print());
  $('inNik').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 16); });
})();
