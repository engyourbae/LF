/* UPDATE v5: pengaturan grafik. Resolusi hanya berubah sendiri bila pemain memilih Otomatis. */
(function () {
  const P = window.LFPerf; if (!P) return;
  const dpr = window.devicePixelRatio || 1, start = P.base;
  const MODES = {
    tinggi: ['Tinggi', 'Paling tajam, lebih boros baterai', Math.min(dpr, 2), 2],
    sedang: ['Sedang', 'Seimbang untuk kebanyakan HP', Math.min(dpr, 1.5), 3],
    rendah: ['Rendah', 'Paling ringan, gambar agak lembut', Math.min(dpr, 1), 4],
    auto: ['Otomatis', 'Resolusi turun sendiri saat game berat', start, 2]
  };
  let mode = 'tinggi', autoMin = 0.75;
  try { const s = localStorage.getItem('lf_gfx'); if (MODES[s]) mode = s; } catch (_) { }
  /* selain Otomatis: batas bawah = resolusi pilihan, jadi pengatur lama tidak bisa menurunkannya */
  Object.defineProperty(P, 'minRatio', { get: () => mode === 'auto' ? autoMin : P.ratio, set: v => { if (mode === 'auto') autoMin = v; } });

  const btn = document.createElement('button'), box = document.createElement('div');
  btn.className = 'btn'; btn.id = 'gfxBtn'; btn.textContent = 'Grafik';
  box.id = 'gfxBox'; box.hidden = true;
  $('bgmBtn').before(btn); document.body.appendChild(box);

  function apply(m) {
    mode = m; autoMin = 0.75;
    const r = MODES[m][2];
    P.base = P.ratio = r; P.shadowN = MODES[m][3];
    renderer.setPixelRatio(r); resize(); renderer.shadowMap.needsUpdate = true;
    try { localStorage.setItem('lf_gfx', m); } catch (_) { }
    box.innerHTML = '<b>Grafik</b>' + Object.entries(MODES).map(([k, v]) => `<button data-m="${k}" class="${k === m ? 'on' : ''}" aria-pressed="${k === m}">${v[0]}<small>${v[1]}</small></button>`).join('');
  }
  btn.onclick = () => { box.hidden = !box.hidden; };
  box.onclick = e => { const b = e.target.closest('[data-m]'); if (b) { apply(b.dataset.m); showToast('Grafik: ' + MODES[mode][0], 'sparkle'); box.hidden = true; } };
  document.addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && e.target !== btn) box.hidden = true; });
  apply(mode);
})();
