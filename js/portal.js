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

    $('btnPerpanjang').href = 'daftar.html#perpanjang';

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
    if ($('viewDasbor').hidden) pilihDasbor('status');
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
    $('formPerbaikan').hidden = true; $('formPerbaikan').reset(); renderPilihan();
    pilihDasbor('status'); $('viewDasbor').hidden = true; $('viewMasuk').hidden = false; $('btnKeluar').hidden = true;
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
    ['Status', 'Status hubungan'], ['Agama', 'Agama'],
    ['Domisili (Kecamatan)', 'Domisili (kecamatan)'], ['Kontak WhatsApp', 'Nomor WhatsApp'], ['Email', 'Email'],
    ['Pendidikan SD', 'Pendidikan: SD'], ['Pendidikan SMP', 'Pendidikan: SMP'], ['Pendidikan SMA', 'Pendidikan: SMA/SMK'], ['Pendidikan PT', 'Pendidikan: Perguruan Tinggi'],
    ['NIK', 'NIK (wajib foto KTP)']
  ];
  const OPSI_STATUS = ['Belum Menikah', 'Menikah', 'Cerai/Janda/Duda'];
  const OPSI_AGAMA = ['ISLAM', 'KHATOLIK', 'PROTESTAN', 'HINDU', 'BUDHA', 'KONGHUCHU'];
  const opsiHtml = (arr) => '<option value="" selected disabled>-- Pilih --</option>' + arr.map((o) => '<option>' + esc(o) + '</option>').join('');
  function isianKolom(k, i) {
    if (k === 'Tempat, Tanggal Lahir') {
      return '<label for="pbTempat">Tempat lahir yang benar</label><input id="pbTempat" maxlength="60">' +
             '<label for="pbTanggal">Tanggal lahir yang benar</label><input id="pbTanggal" type="date">';
    }
    if (k === 'Status') return '<label for="pbNilai' + i + '">Status yang benar</label><select id="pbNilai' + i + '">' + opsiHtml(OPSI_STATUS) + '</select>';
    if (k === 'Agama') return '<label for="pbNilai' + i + '">Agama yang benar</label><select id="pbNilai' + i + '">' + opsiHtml(OPSI_AGAMA) + '</select>';
    if (k.indexOf('Pendidikan ') === 0) {
      return '<p class="pt-note">Isi hanya bagian yang ingin diperbaiki atau ditambahkan; yang dikosongkan tidak diubah.</p>' +
        '<label for="pbNama' + i + '">Nama sekolah / kampus</label><input id="pbNama' + i + '" maxlength="100" autocomplete="off">' +
        '<label for="pbJur' + i + '">Jurusan <span class="pt-meta">(opsional)</span></label><input id="pbJur' + i + '" maxlength="80" autocomplete="off">' +
        '<label for="pbTh' + i + '">Tahun lulus</label><input id="pbTh' + i + '" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Contoh: 2018">';
    }
    if (k === 'Jenis Kelamin') {
      return '<label for="pbNilai' + i + '">Jenis kelamin yang benar</label><select id="pbNilai' + i + '"><option>Laki-Laki</option><option>Perempuan</option></select>';
    }
    if (k === 'NIK') {
      return '<label for="pbNilai' + i + '">NIK yang benar (16 digit)</label><input id="pbNilai' + i + '" type="text" inputmode="numeric" maxlength="16" autocomplete="off">' +
             '<label for="pbKtp">Foto KTP (JPG/PNG atau PDF)</label><input id="pbKtp" type="file" accept="image/jpeg,image/png,application/pdf">' +
             '<p class="pt-note">Foto KTP dipakai petugas untuk mencocokkan NIK, hanya disimpan di berkas pendaftaran Anda. Setelah NIK disetujui, masuk ke portal dengan NIK baru.</p>';
    }
    const tipe = k === 'Email' ? 'email' : (k === 'Kontak WhatsApp' ? 'tel' : 'text');
    return '<label for="pbNilai' + i + '">Isian yang benar</label><input id="pbNilai' + i + '" type="' + tipe + '" maxlength="120" autocomplete="off">';
  }
  function renderPilihan() {
    $('pbPilih').innerHTML = KOLOM_PERBAIKAN.map((k, i) =>
      '<div class="pt-pilih"><label class="pt-chk"><input type="checkbox" data-pb="' + i + '"> ' + esc(k[1]) + '</label>' +
      '<div class="pt-isian" id="pbIsian' + i + '" hidden>' + isianKolom(k[0], i) + '</div></div>').join('');
  }
  function pesanPerbaikan(t, sukses) {
    const el = $('pbPesan'); el.textContent = t || ''; el.hidden = !t; el.className = sukses ? 'pt-ok' : 'pt-err';
  }
  async function kirimPerbaikan(e) {
    e.preventDefault();
    const perubahan = [];
    let berkasKtp = null;
    const btn = $('pbKirim');
    pesanPerbaikan('');
    const tercentang = Array.from(document.querySelectorAll('#pbPilih input[data-pb]:checked')).map((c) => +c.getAttribute('data-pb'));
    if (!tercentang.length) { pesanPerbaikan('Centang minimal satu data yang ingin diperbaiki.'); return; }
    for (const i of tercentang) {
      const k = KOLOM_PERBAIKAN[i][0];
      if (k === 'Tempat, Tanggal Lahir') perubahan.push({ kolom: k, tempat: $('pbTempat').value, tanggal: $('pbTanggal').value, nilai_baru: $('pbTempat').value });
      else if (k.indexOf('Pendidikan ') === 0) perubahan.push({ kolom: k, nama: $('pbNama' + i).value, jurusan: $('pbJur' + i).value, tahun: $('pbTh' + i).value });
      else perubahan.push({ kolom: k, nilai_baru: $('pbNilai' + i).value });
    }
    btn.disabled = true; btn.textContent = 'Mengirim…';
    try {
      if (perubahan.some((p) => p.kolom === 'NIK')) {
        const f = $('pbKtp').files[0];
        if (!f) throw new Error('Unggah foto KTP untuk memperbaiki NIK.');
        berkasKtp = await siapkanBerkas(f);
      }
      const payload = { tipe_submit: 'portal_ajukan_perbaikan', no_reg: (dataTerakhir.profil || {}).no_reg_terbaru, perubahan: perubahan, alasan: $('pbAlasan').value };
      if (berkasKtp) payload.ktp = berkasKtp;
      const hasil = await kirim(Object.assign(payload, kred));
      if (hasil.status === 'success') {
        renderPermintaan(hasil.perbaikan || []);
        $('formPerbaikan').reset(); renderPilihan();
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

  renderPilihan();
  $('pbPilih').addEventListener('change', (e) => {
    const c = e.target.closest('input[data-pb]'); if (!c) return;
    $('pbIsian' + c.getAttribute('data-pb')).hidden = !c.checked;
  });
  $('btnBukaPerbaikan').addEventListener('click', () => { const f = $('formPerbaikan'); f.hidden = !f.hidden; });
  $('formPerbaikan').addEventListener('submit', kirimPerbaikan);
  $('daftarPengajuan').addEventListener('click', (e) => { const b = e.target.closest('[data-aksi="unggah"]'); if (b) unggah(b); });



  // ---------- Kartu AK-1 Digital (unduh setelah diterbitkan petugas) ----------
  function bukaKartu(noReg, nikAwal) {
    let dlg = $('dlgKartu'); if (dlg) dlg.remove();
    dlg = document.createElement('div');
    dlg.id = 'dlgKartu'; dlg.className = 'kd-lapis'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Kartu AK-1 Digital');
    dlg.innerHTML = '<div class="kd-kotak"><button type="button" class="kd-tutup" aria-label="Tutup">×</button>' +
      '<h2>Kartu AK-1 Digital</h2><div id="kdIsi"></div></div>';
    document.body.appendChild(dlg);
    const isi = dlg.querySelector('#kdIsi');
    const tutup = () => { dlg.remove(); document.removeEventListener('keydown', esk); };
    const esk = (ev) => { if (ev.key === 'Escape') tutup(); };
    document.addEventListener('keydown', esk);
    dlg.querySelector('.kd-tutup').addEventListener('click', tutup);
    dlg.addEventListener('click', (ev) => { if (ev.target === dlg) tutup(); });

    isi.innerHTML = '<p class="pt-note" style="margin-top:0">Untuk menjaga data Anda, masukkan NIK dan tanggal lahir sesuai pendaftaran.</p>' +
      '<form id="kdForm" novalidate><label for="kdNik">NIK</label><input id="kdNik" inputmode="numeric" maxlength="16" autocomplete="off" value="' + esc(nikAwal || '') + '">' +
      '<label for="kdTgl">Tanggal lahir</label><input id="kdTgl" type="date">' +
      '<p id="kdPesan" class="pt-err" role="alert" hidden></p>' +
      '<button class="pt-btn" id="kdKirim" type="submit">Tampilkan kartu</button></form>';
    (nikAwal ? dlg.querySelector('#kdTgl') : dlg.querySelector('#kdNik')).focus();

    dlg.querySelector('#kdForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const nik = dlg.querySelector('#kdNik').value.replace(/\D/g, '');
      const tgl = dlg.querySelector('#kdTgl').value;
      const pes = dlg.querySelector('#kdPesan'), tb = dlg.querySelector('#kdKirim');
      const salah = (t) => { pes.textContent = t; pes.hidden = false; };
      pes.hidden = true;
      if (nik.length !== 16) return salah('NIK harus 16 digit angka.');
      if (!tgl) return salah('Isi tanggal lahir Anda.');
      tb.disabled = true; tb.textContent = 'Menyiapkan kartu…';
      try {
        const d = await kirim({ tipe_submit: 'kartu_ambil', nik: nik, tgl_lahir: tgl, no_reg: noReg }, 60000);
        if (d.status === 'success' && d.kartu) { await tampilKartu(isi, d); return; }
        if (d.status === 'tidak_cocok') salah('NIK atau tanggal lahir tidak cocok dengan data pendaftaran.');
        else if (d.status === 'terkunci') salah('Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi.');
        else if (d.status === 'belum') salah('Kartu Anda belum diterbitkan petugas.');
        else salah(d.message || 'Data belum bisa diproses. Periksa isian Anda.');
      } catch (err) { salah(err.message || 'Gagal menyiapkan kartu.'); }
      tb.disabled = false; tb.textContent = 'Tampilkan kartu';
    });
  }

  async function tampilKartu(isi, d) {
    if (!window.KartuAK1 || !window.QRCode) throw new Error('Pembuat kartu belum termuat. Muat ulang halaman lalu coba lagi.');
    const k = d.kartu;
    const g = await window.KartuAK1.buat(k);
    const aman = String(k.no_reg || 'kartu').replace(/[^\w-]+/g, '_');
    isi.innerHTML = (d.kedaluwarsa ? '<div class="kd-peringatan" role="alert"><b>Masa berlaku kartu ini telah berakhir.</b> Silakan ajukan perpanjangan AK-1 agar kartu dapat dipakai kembali.</div>' : '') +
      '<div class="kd-pratinjau"><figure><img alt="Kartu AK-1 sisi depan"><figcaption>Depan</figcaption></figure>' +
      '<figure><img alt="Kartu AK-1 sisi belakang dengan kode QR"><figcaption>Belakang</figcaption></figure></div>' +
      '<div class="kd-aksi"><button type="button" class="pt-btn" data-s="depan">Simpan sisi depan (PNG)</button>' +
      '<button type="button" class="pt-btn" data-s="belakang">Simpan sisi belakang (PNG)</button></div>' +
      '<p class="pt-note">Kartu ini sah tanpa tanda tangan basah. Keaslian diperiksa dengan memindai kode QR di sisi belakang.</p>';
    const im = isi.querySelectorAll('img');
    im[0].src = g.depan.toDataURL('image/png'); im[1].src = g.belakang.toDataURL('image/png');
    isi.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => window.KartuAK1.unduh(g[b.dataset.s], 'Kartu-AK1-' + aman + '-' + b.dataset.s + '.png')));
  }

  // ---------- Cek status cepat (tanpa masuk) ----------
  function samarkanNama(n) {
    return String(n || '').trim().split(/\s+/).map((k, i) => i === 0 || k.length < 2 ? k : k.charAt(0) + '***').join(' ') || '-';
  }
  function pilihTab(cepat) {
    $('tabCepat').classList.toggle('on', cepat); $('tabMasuk').classList.toggle('on', !cepat);
    $('tabCepat').setAttribute('aria-selected', cepat ? 'true' : 'false');
    $('tabMasuk').setAttribute('aria-selected', cepat ? 'false' : 'true');
    $('panelCepat').hidden = !cepat; $('panelMasuk').hidden = cepat;
  }
  async function cekCepat(e) {
    e.preventDefault();
    const q = $('inCepat').value.trim();
    const pesan = $('pesanCepat'), area = $('hasilCepat');
    pesan.hidden = true; area.innerHTML = '';
    if (q.length < 6) { pesan.textContent = 'Isi NIK (16 digit) atau Nomor Registrasi Anda.'; pesan.hidden = false; return; }
    const btn = $('btnCepat'); btn.disabled = true; btn.textContent = 'Memeriksa…';
    const kontrol = new AbortController(); const timer = setTimeout(() => kontrol.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(WEB_APP_URL + '?cekStatus=' + encodeURIComponent(q), { signal: kontrol.signal });
      const d = await res.json();
      if (d.status !== 'success') throw new Error('x');
      const daftar = d.hasil || [];
      const nik16 = /^\d{16}$/.test(q);
      area.innerHTML = (daftar.length
        ? daftar.map((x) =>
            '<div class="pt-hasil-item"><div class="pt-row"><div><div class="pt-reg">' + esc(x.no_reg) + '</div>' +
            '<div class="pt-meta">' + esc(samarkanNama(x.nama)) + ' · ' + esc(x.jenis) + ' · ' + esc(x.tanggal_reg) + '</div></div>' +
            '<span class="pt-chip ' + kelasStatus(x.status_proses) + '">' + esc(x.status_proses) + '</span></div>' +
            (x.catatan_admin ? '<p class="pt-catatan">' + esc(x.catatan_admin) + '</p>' : '') +
            (x.kartu_terbit ? '<button type="button" class="pt-btn kd-buka" data-aksi="kartu" data-reg="' + esc(x.no_reg) + '" data-nik="' + (nik16 ? esc(q) : '') + '">Unduh Kartu AK-1 Digital</button>' : '') + '</div>').join('')
        : '<div class="pt-kosong">Data tidak ditemukan. Periksa kembali NIK atau Nomor Registrasi Anda. Pengajuan yang baru dikirim bisa memerlukan beberapa saat.</div>') +
        '<button type="button" class="pt-btn pt-btn-ghost" id="btnKeMasuk" data-nik="' + (nik16 ? esc(q) : '') + '">Ingin memperbaiki data atau unduh bukti? Masuk dengan NIK dan tanggal lahir</button>';
    } catch (err) {
      pesan.textContent = err.name === 'AbortError' ? 'Waktu tunggu habis. Periksa sinyal Anda lalu coba lagi.' : 'Tidak bisa memeriksa status saat ini. Periksa sinyal Anda lalu coba lagi.';
      pesan.hidden = false;
    } finally { clearTimeout(timer); btn.disabled = false; btn.textContent = 'Cek status'; }
  }
  $('tabCepat').addEventListener('click', () => pilihTab(true));
  $('tabMasuk').addEventListener('click', () => pilihTab(false));
  $('formCepat').addEventListener('submit', cekCepat);
  $('hasilCepat').addEventListener('click', (e) => {
    const kb = e.target.closest('[data-aksi="kartu"]');
    if (kb) { bukaKartu(kb.dataset.reg, kb.dataset.nik); return; }
    const b = e.target.closest('#btnKeMasuk'); if (!b) return;
    pilihTab(false);
    if (b.dataset.nik) $('inNik').value = b.dataset.nik;
    ($('inNik').value ? $('inTgl') : $('inNik')).focus();
  });
  if (location.hash === '#masuk') pilihTab(false);
  (function () {
    let q = '';
    try { q = new URLSearchParams(location.search).get('cekStatus') || ''; } catch (e) {}
    if (!q) return;
    $('inCepat').value = q.trim().slice(0, 40);
    pilihTab(true);
    $('formCepat').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  })();


  // ---------- Tab dasbor: Status & riwayat / Data & perbaikan ----------
  function pilihDasbor(kode) {
    const st = kode === 'status';
    $('tabStatus').classList.toggle('on', st); $('tabData').classList.toggle('on', !st);
    $('tabStatus').setAttribute('aria-selected', st ? 'true' : 'false');
    $('tabData').setAttribute('aria-selected', st ? 'false' : 'true');
    $('panelStatus').hidden = !st; $('panelData').hidden = st;
  }
  $('tabStatus').addEventListener('click', () => pilihDasbor('status'));
  $('tabData').addEventListener('click', () => pilihDasbor('data'));

  $('formMasuk').addEventListener('submit', masuk);
  $('btnKeluar').addEventListener('click', keluar);
  $('btnCetak').addEventListener('click', () => window.print());
  $('inNik').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 16); });
})();
