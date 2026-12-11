// ==============================================================
// Animasi pembuka Portal Bidang Ketenagakerjaan (index.html)
// Gaya: css/intro-bidang.css.  Lama animasi: ubah DURASI_MS.
// Suara: disintesis langsung (tanpa file audio): deru ombak sangat pelan,
// bantalan nada lembut, dan denting kecil saat tiap pulau muncul.
// Volume: ubah VOLUME (0.0 - 1.0). Peramban baru mengizinkan suara setelah
// pengunjung mengetuk layar, jadi suara mulai pada ketukan pertama.
// ==============================================================
(function () {
  var DURASI_MS = 8000;
  var VOLUME = 2.2;                  // volume keseluruhan (lembut; turunkan bila terasa keras, naikkan bila kurang jelas)
  var el = document.getElementById('introBidang');
  if (!el) return;

  var selesai = false, mulaiMs = Date.now();
  var ctx = null, master = null, bisu = false, audioJalan = false;
  var tombolSuara = document.getElementById('ibMute'), petunjuk = document.getElementById('ibHint');

  el.style.setProperty('--ib-dur', (DURASI_MS / 1000) + 's');
  try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}

  // ---------- Penyusun suara (dipakai juga untuk uji offline) ----------
  // t0 = detik pada garis waktu animasi saat suara mulai dirangkai (0 bila dari awal)
  function susun(c, tujuan, t0, panjang) {
    var now = c.currentTime;
    function di(detik) { return now + Math.max(0, detik - t0); }

    // 1) Deru ombak: derau cokelat -> lowpass -> gain naik-turun pelan
    var n = Math.floor(c.sampleRate * 3), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    var sumber = c.createBufferSource(); sumber.buffer = buf; sumber.loop = true;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
    var ombak = c.createGain(); ombak.gain.value = 0.09;
    var lfo = c.createOscillator(); lfo.frequency.value = 0.13;
    var lfoG = c.createGain(); lfoG.gain.value = 0.05;
    lfo.connect(lfoG); lfoG.connect(ombak.gain);
    sumber.connect(lp); lp.connect(ombak); ombak.connect(tujuan);
    ombak.gain.setValueAtTime(0.0001, now);
    ombak.gain.linearRampToValueAtTime(0.09, now + 1.6);
    sumber.start(now); lfo.start(now);

    // 2) Bantalan nada fajar: dua sinus rendah, masuk perlahan
    [[220, 0.028], [329.63, 0.018], [440, 0.010]].forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = p[0];
      g.gain.setValueAtTime(0.0001, now); g.gain.setValueAtTime(0.0001, di(0.3)); g.gain.linearRampToValueAtTime(p[1], di(2.6));
      g.gain.linearRampToValueAtTime(0.0001, di(panjang));
      o.connect(g); g.connect(tujuan); o.start(now); o.stop(di(panjang + 0.2));
    });

    // 3) Denting lembut saat empat pulau muncul + satu nada penutup
    function denting(waktu, hz, kuat) {
      if (waktu < t0) return;
      var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = hz; o2.type = 'sine'; o2.frequency.value = hz * 2.01;
      var g2 = c.createGain(); g2.gain.value = 0.25;
      g.gain.setValueAtTime(0.0001, di(waktu));
      g.gain.exponentialRampToValueAtTime(kuat, di(waktu) + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, di(waktu) + 1.5);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(tujuan);
      o.start(di(waktu)); o2.start(di(waktu)); o.stop(di(waktu) + 1.6); o2.stop(di(waktu) + 1.6);
    }
    denting(1.5, 523.25, 0.055); denting(1.8, 659.25, 0.050); denting(2.1, 783.99, 0.046); denting(2.4, 880.00, 0.042);
    denting(2.9, 1046.5, 0.034);
    return { sumber: sumber, lfo: lfo };
  }
  function sambut(c, tujuan) {
    var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), n = c.currentTime;
    o.type = 'sine'; o.frequency.value = 659.25; o2.type = 'sine'; o2.frequency.value = 1325; g2.gain.value = 0.25;
    g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(0.05, n + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, n + 1.6);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(tujuan); o.start(n); o2.start(n); o.stop(n + 1.7); o2.stop(n + 1.7);
  }
  window.IntroBidangAudio = { susun: susun, sambut: sambut, status: function () { return { jalan: audioJalan, state: ctx && ctx.state }; } };

  // ---------- Pemutaran ----------
  function ikonSuara(hidup) {
    if (!tombolSuara) return;
    tombolSuara.setAttribute('aria-label', hidup ? 'Matikan suara' : 'Nyalakan suara');
    tombolSuara.setAttribute('aria-pressed', hidup ? 'false' : 'true');
    var t = tombolSuara.querySelector('span'); if (t) t.textContent = hidup ? 'Suara' : 'Bisu';
    tombolSuara.classList.toggle('mati', !hidup);
  }
  var memulai = false;
  function jalankan() {
    if (audioJalan || selesai || bisu) return;
    try {
      master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 1.0);
      master.connect(ctx.destination);
      var t0 = (Date.now() - mulaiMs) / 1000;
      susun(ctx, master, t0, DURASI_MS / 1000);
      // bila baru diketuk saat denting pulau sudah lewat, beri satu denting sambutan agar suara langsung terdengar
      if (t0 > 3.0 && window.IntroBidangAudio) window.IntroBidangAudio.sambut(ctx, master);
      audioJalan = true; if (petunjuk) petunjuk.classList.remove('show'); ikonSuara(true);
    } catch (e) {}
  }
  function mulaiAudio(dariKetukan) {
    if (audioJalan || selesai || bisu || memulai) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      ctx = ctx || new AC();
      if (ctx.state === 'running') { jalankan(); return; }
      if (!dariKetukan) return;                      // tanpa ketukan peramban menolak; tunggu ketukan
      memulai = true;
      setTimeout(function () { memulai = false; }, 900);
      var pr = ctx.resume && ctx.resume();           // harus dipanggil di dalam ketukan pengunjung
      if (pr && pr.then) pr.then(function () { memulai = false; if (ctx.state === 'running') jalankan(); }, function () { memulai = false; });
      else memulai = false;
    } catch (e) { memulai = false; }
  }
  function pelanKan(ms) {
    try { if (master && ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000); } } catch (e) {}
  }
  function tutup() {
    if (selesai) return; selesai = true;
    pelanKan(500);
    el.classList.add('leaving');
    setTimeout(function () {
      try { if (ctx && ctx.close) ctx.close(); } catch (e) {}
      if (el.parentNode) el.parentNode.removeChild(el);
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    }, 650);
  }

  var skip = document.getElementById('ibSkip');
  if (skip) skip.addEventListener('click', function (e) { e.stopPropagation(); tutup(); });
  if (tombolSuara) tombolSuara.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!audioJalan && !bisu) { mulaiAudio(true); return; }
    bisu = !bisu;
    if (master && ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(bisu ? 0.0001 : VOLUME, ctx.currentTime, 0.08); }
    if (!bisu && !audioJalan) mulaiAudio(true);
    ikonSuara(!bisu);
  });
  // ketukan pertama di mana saja = menyalakan suara (tidak menutup animasi)
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function onPertama(e) {
      if (e.type === 'keydown' && e.key === 'Escape') return;
      mulaiAudio(true); if (audioJalan) window.removeEventListener(ev, onPertama);
    }, { passive: true });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });

  // coba langsung (berhasil bila peramban mengizinkan); bila tidak, tampilkan petunjuk
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (!reduce) {
    mulaiAudio();
    if (!audioJalan && petunjuk) setTimeout(function () { if (!audioJalan && !selesai) petunjuk.classList.add('show'); }, 600);
  } else if (tombolSuara) { tombolSuara.hidden = true; }
  setTimeout(tutup, reduce ? 1500 : DURASI_MS);
})();
