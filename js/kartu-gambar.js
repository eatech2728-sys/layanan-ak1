/* Kartu AK-1 digital: menggambar sisi depan & belakang ke <canvas> (desain B) dan mengunduhnya.
   Dipakai oleh portal.js (Cek Status Cepat). Membutuhkan js/vendor/qrcode.min.js (untuk QR sisi belakang).
   Ukuran logis 856 x 540 (= 85,6 x 54 mm, ukuran KTP/ATM); kanvas digambar 2x supaya tajam saat dicetak. */
(function () {
  'use strict';
  var W = 856, H = 540, SK = 2;
  var FONT_ISI = 'Inter, "Segoe UI", Roboto, Arial, sans-serif';
  var FONT_JUDUL = '"Space Grotesk", Inter, "Segoe UI", Roboto, Arial, sans-serif';

  function muatGambar(src) {
    return new Promise(function (ok) {
      if (!src) { ok(null); return; }
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { ok(null); };
      im.src = src;
    });
  }

  function kanvas() {
    var c = document.createElement('canvas');
    c.width = W * SK; c.height = H * SK;
    var g = c.getContext('2d');
    g.scale(SK, SK);
    g.textBaseline = 'alphabetic';
    return { c: c, g: g };
  }

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // Teks dengan jarak antarhuruf (letter-spacing) manual supaya sama di semua peramban.
  function teks(g, str, x, y, o) {
    o = o || {};
    g.font = o.font || ('400 14px ' + FONT_ISI);
    g.fillStyle = o.warna || '#fff';
    g.textAlign = 'left';
    str = String(str == null ? '' : str);
    var ls = o.ls || 0;
    var lebar = o.lebar || 0;
    if (lebar) {   // potong dengan "…" bila melebihi lebar
      var s = str;
      while (s.length > 1 && ukur(g, s, ls) > lebar) s = s.slice(0, -1);
      if (s !== str) str = s.replace(/\s+$/, '') + '…';
    }
    var tx = x;
    if (o.rata === 'kanan') tx = x - ukur(g, str, ls);
    else if (o.rata === 'tengah') tx = x - ukur(g, str, ls) / 2;
    if (!ls) { g.fillText(str, tx, y); return; }
    for (var i = 0; i < str.length; i++) {
      g.fillText(str.charAt(i), tx, y);
      tx += g.measureText(str.charAt(i)).width + ls;
    }
  }
  function ukur(g, str, ls) {
    if (!ls) return g.measureText(str).width;
    var w = 0;
    for (var i = 0; i < str.length; i++) w += g.measureText(str.charAt(i)).width + ls;
    return w - ls;
  }

  // Bungkus teks menjadi baris-baris sesuai lebar.
  function bungkus(g, str, lebar) {
    var kata = String(str).split(/\s+/), baris = [], cur = '';
    kata.forEach(function (k) {
      var coba = cur ? cur + ' ' + k : k;
      if (g.measureText(coba).width > lebar && cur) { baris.push(cur); cur = k; } else cur = coba;
    });
    if (cur) baris.push(cur);
    return baris;
  }

  function latar(g) {
    g.save();
    rr(g, 0, 0, W, H, 36); g.clip();
    var gr = g.createLinearGradient(0, 0, W * 0.55, H);
    gr.addColorStop(0, '#0B3D74'); gr.addColorStop(0.55, '#1259A8'); gr.addColorStop(1, '#0E8FA3');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.restore();
  }
  function ombakDanCahaya(g, depan) {
    g.save();
    rr(g, 0, 0, W, H, 36); g.clip();
    if (depan) {
      g.fillStyle = 'rgba(255,233,168,.13)'; g.beginPath(); g.arc(700, 150, 190, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,226,122,.22)'; g.beginPath(); g.arc(700, 150, 70, 0, 7); g.fill();
    }
    function ombak(y, fill) {
      g.fillStyle = fill; g.beginPath(); g.moveTo(0, y);
      g.quadraticCurveTo(107, y - 30, 214, y);
      g.quadraticCurveTo(321, y + 30, 428, y);
      g.quadraticCurveTo(535, y - 30, 642, y);
      g.quadraticCurveTo(749, y + 30, 856, y - 8);
      g.lineTo(856, H); g.lineTo(0, H); g.closePath(); g.fill();
    }
    if (depan) { ombak(430, 'rgba(255,255,255,.12)'); ombak(468, 'rgba(255,255,255,.16)'); ombak(506, 'rgba(6,40,77,.5)'); }
    else { ombak(470, 'rgba(255,255,255,.12)'); ombak(504, 'rgba(6,40,77,.5)'); }
    g.restore();
  }

  function gambarDepan(d, aset) {
    var k = kanvas(), g = k.g;
    latar(g); ombakDanCahaya(g, true);

    // Kepala: logo, instansi, label AK-1
    g.fillStyle = '#fff'; g.beginPath(); g.arc(68, 62, 32, 0, 7); g.fill();
    if (aset.logo) {
      var s = Math.min(52 / aset.logo.width, 52 / aset.logo.height);
      g.drawImage(aset.logo, 68 - aset.logo.width * s / 2, 62 - aset.logo.height * s / 2, aset.logo.width * s, aset.logo.height * s);
    }
    teks(g, 'PEMERINTAH KABUPATEN WAKATOBI', 116, 56, { font: '700 12px ' + FONT_ISI, ls: 1.44 });
    teks(g, 'Dinas Koperasi, Usaha Kecil Menengah dan Tenaga Kerja', 116, 76, { font: '500 11px ' + FONT_ISI, warna: 'rgba(255,255,255,.88)', ls: 0.44 });
    g.font = '700 26px ' + FONT_JUDUL;
    var wChip = ukur(g, 'AK-1', 1) + 32;
    g.fillStyle = '#FFD23F'; rr(g, 820 - wChip, 40, wChip, 44, 14); g.fill();
    teks(g, 'AK-1', 820 - wChip / 2, 71, { font: '700 26px ' + FONT_JUDUL, warna: '#0B3D74', ls: 1, rata: 'tengah' });

    teks(g, 'KARTU TANDA PENCARI KERJA', 36, 132, { font: '700 22px ' + FONT_JUDUL, ls: 1.76 });

    // Pas foto 3x4
    g.save();
    rr(g, 36, 160, 150, 200, 14); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
    g.clip();
    if (aset.foto) {
      var sc = Math.max(150 / aset.foto.width, 200 / aset.foto.height);
      var fw = aset.foto.width * sc, fh = aset.foto.height * sc;
      g.drawImage(aset.foto, 36 + (150 - fw) / 2, 160 + (200 - fh) / 2, fw, fh);
    }
    g.restore();
    rr(g, 37.5, 161.5, 147, 197, 13); g.strokeStyle = '#FFD23F'; g.lineWidth = 3; g.stroke();

    // Data
    function label(t, x, y) { teks(g, t, x, y, { font: '700 10px ' + FONT_ISI, warna: '#FFE27A', ls: 1.2 }); }
    var X = 212, LB = 820 - X;
    label('NAMA LENGKAP', X, 172);
    teks(g, d.nama, X, 198, { font: '800 22px ' + FONT_ISI, lebar: LB });
    label('NIK', X, 222);
    teks(g, d.nik.replace(/(\d{4})(?=\d)/g, '$1 '), X, 243, { font: '700 16px ' + FONT_ISI, ls: 0.64 });
    label('JENIS KELAMIN', 710, 222);
    teks(g, d.jenis_kelamin, 710, 243, { font: '700 16px ' + FONT_ISI, lebar: 110 });
    label('TEMPAT, TANGGAL LAHIR', X, 266);
    teks(g, d.ttl, X, 287, { font: '700 16px ' + FONT_ISI, lebar: LB });
    label('PENDIDIKAN TERAKHIR', X, 310);
    teks(g, d.pendidikan, X, 331, { font: '700 16px ' + FONT_ISI, lebar: LB });
    label('ALAMAT', X, 354);
    teks(g, d.alamat, X, 375, { font: '600 14px ' + FONT_ISI, lebar: LB });

    // Kaki: nomor & masa berlaku
    label('NOMOR PENDAFTARAN', 36, 428);
    teks(g, d.no_reg, 36, 462, { font: '700 28px ' + FONT_JUDUL, ls: 1.4, lebar: 500 });
    label('BERLAKU S/D', 820 - ukur(g, 'BERLAKU S/D', 1.2), 428);
    teks(g, d.berlaku_hingga, 820, 460, { font: '700 24px ' + FONT_JUDUL, ls: 0.72, rata: 'kanan' });
    return k.c;
  }

  function gambarQr(url) {
    return new Promise(function (ok) {
      if (typeof QRCode === 'undefined') { ok(null); return; }
      var wadah = document.createElement('div');
      wadah.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(wadah);
      try {
        new QRCode(wadah, { text: url, width: 320, height: 320, colorDark: '#0A2E52', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
      } catch (e) { wadah.remove(); ok(null); return; }
      setTimeout(function () {
        var c = wadah.querySelector('canvas');
        var hasil = null;
        if (c) { hasil = document.createElement('canvas'); hasil.width = c.width; hasil.height = c.height; hasil.getContext('2d').drawImage(c, 0, 0); }
        wadah.remove(); ok(hasil);
      }, 60);
    });
  }

  function gambarBelakang(d, aset) {
    var k = kanvas(), g = k.g;
    latar(g); ombakDanCahaya(g, false);

    teks(g, 'KETENTUAN PENGGUNAAN', 40, 70, { font: '700 20px ' + FONT_JUDUL, warna: '#FFE27A', ls: 1.2 });
    var butir = [
      'Kartu ini adalah bukti pendaftaran pencari kerja pada Dinas Koperasi, UKM dan Tenaga Kerja Kabupaten Wakatobi.',
      'Pindai kode QR untuk memeriksa keaslian dan masa berlaku kartu.',
      'Wajib diperpanjang sebelum masa berlaku habis.',
      'Segera laporkan kepada Dinas bila bekerja, pindah alamat, atau kartu hilang.'
    ];
    g.font = '500 14px ' + FONT_ISI;
    var y = 104;
    butir.forEach(function (b, i) {
      var baris = bungkus(g, b, 580);
      teks(g, (i + 1) + '.', 40, y, { font: '600 14px ' + FONT_ISI });
      baris.forEach(function (ln, j) { teks(g, ln, 62, y + j * 20, { font: '500 14px ' + FONT_ISI }); });
      y += baris.length * 20 + 8;
    });

    // QR verifikasi
    g.fillStyle = '#fff'; rr(g, 676, 34, 140, 140, 14); g.fill();
    if (aset.qr) g.drawImage(aset.qr, 684, 42, 124, 124);
    teks(g, 'PINDAI UNTUK CEK', 746, 194, { font: '700 10px ' + FONT_ISI, warna: '#FFE27A', ls: 1.2, rata: 'tengah' });

    // Kontak
    teks(g, 'KONTAK DINAS', 40, 372, { font: '700 10px ' + FONT_ISI, warna: '#FFE27A', ls: 1.2 });
    g.font = '500 12px ' + FONT_ISI;
    var alamat = bungkus(g, 'Jl. Poros Liya, Desa Liya One Melangka, Kecamatan Wangi-Wangi Selatan, Kabupaten Wakatobi, Sulawesi Tenggara', 440);
    var yk = 392;
    alamat.forEach(function (ln) { teks(g, ln, 40, yk, { font: '500 12px ' + FONT_ISI }); yk += 17; });
    teks(g, 'dinkopukmnaker@wakatobikab.go.id', 40, yk, { font: '500 12px ' + FONT_ISI }); yk += 17;
    teks(g, 'eatech2728-sys.github.io/layanan-ak1', 40, yk, { font: '500 12px ' + FONT_ISI });

    // Penerbit elektronik
    var px = 536;
    g.fillStyle = '#FFD23F'; g.fillRect(px - 16, 360, 3, 134);
    teks(g, 'DITERBITKAN SECARA ELEKTRONIK OLEH', px, 372, { font: '700 10px ' + FONT_ISI, warna: '#FFE27A', ls: 1.2 });
    g.font = '600 12px ' + FONT_ISI;
    var jab = bungkus(g, d.jabatan, 280), yj = 392;
    jab.forEach(function (ln) { teks(g, ln, px, yj, { font: '600 12px ' + FONT_ISI }); yj += 16; });
    teks(g, d.penandatangan, px, yj + 14, { font: '800 15px ' + FONT_ISI, lebar: 280 });
    teks(g, 'NIP. ' + d.nip, px, yj + 33, { font: '600 12px ' + FONT_ISI, ls: 0.36 });
    g.font = '500 10.5px ' + FONT_ISI;
    bungkus(g, 'Sah tanpa tanda tangan basah. Keaslian dapat dicek melalui kode QR.', 280).forEach(function (ln, i) {
      teks(g, ln, px, yj + 52 + i * 14, { font: '500 10.5px ' + FONT_ISI, warna: 'rgba(255,255,255,.88)' });
    });
    return k.c;
  }

  // d = objek "kartu" dari server. Mengembalikan { depan, belakang } (HTMLCanvasElement).
  function buat(d) {
    var fotoSrc = d.foto_base64 ? ('data:' + (d.foto_mime || 'image/jpeg') + ';base64,' + d.foto_base64) : '';
    var tunggufont = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    return Promise.all([muatGambar('logo-wakatobi.png'), muatGambar(fotoSrc), gambarQr(d.url_verifikasi), tunggufont]).then(function (r) {
      var aset = { logo: r[0], foto: r[1], qr: r[2] };
      return { depan: gambarDepan(d, aset), belakang: gambarBelakang(d, aset) };
    });
  }

  function unduh(canvas, namaBerkas) {
    canvas.toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = namaBerkas;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }, 'image/png');
  }

  window.KartuAK1 = { buat: buat, unduh: unduh, LEBAR: W, TINGGI: H };
})();
