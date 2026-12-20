/* ---------- Bobi ---------- */
function buildDog() {
  const g = new T.Group();
  const brown = M('#a5552a', { roughness: 0.9 }), white = M('#f6f0e4', { roughness: 0.95 }), dark = M('#15100c', { roughness: 0.35 }), collar = M('#6a3fb0', { roughness: 0.5 });
  const body = new T.Group(); g.add(body);
  body.add(ell(0.52, 0.27, 0.27, brown, 0, 0, 0));
  body.add(ell(0.3, 0.255, 0.255, white, 0.3, -0.03, 0));
  body.add(ell(0.4, 0.14, 0.2, white, 0.0, -0.15, 0));
  const head = new T.Group(); head.position.set(0.62, 0.2, 0); body.add(head);
  head.add(ell(0.2, 0.19, 0.19, white), ell(0.17, 0.1, 0.18, brown, -0.02, 0.07, 0), ell(0.15, 0.1, 0.1, white, 0.17, -0.05, 0), ell(0.05, 0.04, 0.055, dark, 0.31, -0.01, 0));
  head.add(ell(0.035, 0.04, 0.03, dark, 0.15, 0.06, 0.1), ell(0.035, 0.04, 0.03, dark, 0.15, 0.06, -0.1));
  head.add(ell(0.012, 0.012, 0.012, white, 0.17, 0.075, 0.105), ell(0.012, 0.012, 0.012, white, 0.17, 0.075, -0.095));
  const ears = [1, -1].map(s => { const p = new T.Group(); p.position.set(-0.02, 0.1, s * 0.17); const e = ell(0.1, 0.2, 0.065, brown, 0, -0.14, 0); p.add(e); p.rotation.x = s * 0.35; head.add(p); return p; });
  const neck = new T.Mesh(new T.TorusGeometry(0.17, 0.03, 8, 18), collar); neck.rotation.y = Math.PI / 2; neck.position.set(0.47, 0.12, 0); neck.castShadow = true; body.add(neck);
  body.add(ell(0.028, 0.028, 0.028, M('#f2c230', { metalness: .8, roughness: .3 }), 0.5, -0.04, 0));
  const legs = [];
  [[0.36, 0.15, 0], [0.36, -0.15, 1], [-0.34, 0.15, 1], [-0.34, -0.15, 0]].forEach(([x, z, ph], i) => {
    const piv = new T.Group(); piv.position.set(x, -0.12, z); body.add(piv);
    piv.add(cyl(0.065, 0.055, 0.34, i < 2 ? white : brown, 0, -0.17, 0, 8), ell(0.09, 0.05, 0.075, i < 2 ? white : brown, 0.025, -0.34, 0));
    legs.push({ piv, ph, front: i < 2 });
  });
  const tail = new T.Group(); tail.position.set(-0.5, 0.08, 0); body.add(tail);
  tail.add(ell(0.2, 0.05, 0.06, brown, -0.14, 0.06, 0)); tail.rotation.z = 0.9;
  g.scale.setScalar(1.6);
  return { g, body, head, ears, legs, tail };
}
const dogM = buildDog(); scene.add(dogM.g);
const zz = makeSprite(TEX.zz, 0.9); zz.visible = false; scene.add(zz);

/* ---------- hama (kumbang, kupu-kupu, belalang) ---------- */
function buildBeetle() {
  const g = new T.Group(), shell = M('#2f7a46', { metalness: 0.55, roughness: 0.28 }), dk = M('#16120e', { roughness: 0.5 });
  g.add(ell(0.13, 0.1, 0.19, shell, 0, 0, 0), ell(0.075, 0.06, 0.07, dk, 0, 0, 0.2), ell(0.012, 0.012, 0.19, dk, 0, 0.098, 0));
  [-1, 1].forEach(s => { g.add(ell(0.015, 0.015, 0.06, dk, s * 0.03, 0.02, 0.28)); });
  const legs = [];
  for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, l = cyl(0.01, 0.01, 0.17, dk, s * 0.15, -0.06, -0.1 + Math.floor(k / 2) * 0.1, 5); l.rotation.z = s * 0.9; g.add(l); legs.push(l); }
  const wings = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.06, 0.1, 0); const w = ell(0.06, 0.006, 0.17, new T.MeshStandardMaterial({ color: '#dfe9f3', transparent: true, opacity: 0.5, roughness: 0.2, side: T.DoubleSide }), s * 0.06, 0, -0.08); p.add(w); g.add(p); return { p, s }; });
  g.scale.setScalar(1.7); return { g, wings, legs, kind: 'kumbang' };
}
function buildButterfly() {
  const g = new T.Group(), palettes = [['#ff8a2a', '#2a1a10'], ['#6ec6ff', '#1a2a50'], ['#ff7ab6', '#4a1a38'], ['#ffe14a', '#4a3a10']], pal = palettes[Math.floor(Math.random() * 4)];
  const bm = M('#2a1a10'); g.add(ell(0.025, 0.025, 0.14, bm, 0, 0, 0), ell(0.035, 0.035, 0.035, bm, 0, 0, 0.14));
  [-1, 1].forEach(s => { const a = cyl(0.004, 0.004, 0.14, bm, s * 0.03, 0.06, 0.2, 4); a.rotation.z = -s * 0.4; a.rotation.x = 0.7; g.add(a); });
  const fw = new T.Shape(); fw.moveTo(0, 0); fw.bezierCurveTo(0.18, 0.1, 0.34, 0.2, 0.3, 0.06); fw.bezierCurveTo(0.3, -0.05, 0.2, -0.06, 0.1, -0.02); fw.lineTo(0, 0);
  const hw = new T.Shape(); hw.moveTo(0, 0); hw.bezierCurveTo(0.14, -0.04, 0.22, -0.12, 0.18, -0.2); hw.bezierCurveTo(0.1, -0.24, 0.02, -0.14, 0, 0);
  const wm = new T.MeshStandardMaterial({ color: pal[0], side: T.DoubleSide, roughness: 0.6, emissive: pal[0], emissiveIntensity: 0.15 }), wm2 = new T.MeshStandardMaterial({ color: pal[1], side: T.DoubleSide, roughness: 0.7 });
  const wings = [];
  [-1, 1].forEach(s => {
    const p = new T.Group(); p.position.set(0, 0.015, 0.03);
    const f = new T.Mesh(new T.ShapeGeometry(fw, 8), wm), h = new T.Mesh(new T.ShapeGeometry(hw, 8), wm), e = new T.Mesh(new T.ShapeGeometry(fw, 8), wm2);
    [f, h].forEach(m => { m.rotation.x = Math.PI / 2; m.scale.x = s; m.castShadow = true; });
    e.rotation.x = Math.PI / 2; e.scale.set(s * 0.5, 0.5, 1); e.position.set(s * 0.15, 0.003, 0.05);
    p.add(f, h, e); g.add(p); wings.push({ p, s });
  });
  g.scale.setScalar(2.2); return { g, wings, kind: 'kupu' };
}
function buildHopper() {
  const g = new T.Group(), gm = M('#6fae32', { roughness: 0.55 }), gd = M('#4a7a22'), dk = M('#111');
  g.add(ell(0.07, 0.07, 0.24, gm, 0, 0.08, -0.05), ell(0.075, 0.08, 0.09, gm, 0, 0.1, 0.17), ell(0.02, 0.02, 0.02, dk, 0.05, 0.14, 0.22), ell(0.02, 0.02, 0.02, dk, -0.05, 0.14, 0.22));
  g.add(ell(0.045, 0.03, 0.26, gd, 0.05, 0.14, -0.1), ell(0.045, 0.03, 0.26, gd, -0.05, 0.14, -0.1));
  [-1, 1].forEach(s => { const a = cyl(0.004, 0.004, 0.25, dk, s * 0.03, 0.24, 0.3, 4); a.rotation.x = 1.0; a.rotation.z = -s * 0.3; g.add(a); });
  const legs = [];
  [-1, 1].forEach(s => { const th = cyl(0.025, 0.02, 0.26, gm, s * 0.08, 0.14, -0.12, 6); th.rotation.x = -0.9; g.add(th); const sh = cyl(0.015, 0.01, 0.3, gd, s * 0.08, 0.1, -0.36, 5); sh.rotation.x = 1.1; g.add(sh); legs.push(th); });
  for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1, l = cyl(0.01, 0.008, 0.13, gd, s * 0.07, 0.03, 0.08 - (k >> 1) * 0.1, 4); l.rotation.z = s * 0.6; g.add(l); }
  g.scale.setScalar(2.2); return { g, legs, kind: 'belalang' };
}
function spawnPest() {
  const kinds = [buildBeetle, buildButterfly, buildHopper], b = kinds[Math.floor(Math.random() * 3)]();
  const a = rand(0, 6.28), R = 15;
  const hitm = new T.Mesh(new T.SphereGeometry(0.55, 6, 5), new T.MeshBasicMaterial({ visible: false })); hitm.userData.pest = true; hitm.position.y = 0.2; b.g.add(hitm);
  b.g.position.set(Math.cos(a) * R, 1.5, Math.sin(a) * R); scene.add(b.g);
  const n = getLoc().plots, targets = plotsOfLoc().map((p, i) => i).filter(i => i < n && plotsOfLoc()[i].unlocked);
  const ti = targets.length ? targets[Math.floor(Math.random() * targets.length)] : 0, tp = plotPos(ti, n);
  const pest = Object.assign(b, { tx: tp.x, tz: tp.z, hover: 0, ph: rand(0, 6), hit: hitm, jump: 0, jv: 0, state: 'come', id: Math.random() });
  hitm.userData.ref = pest; state.pests.push(pest);
}
function removePest(pest) {
  const i = state.pests.indexOf(pest); if (i >= 0) state.pests.splice(i, 1); scene.remove(pest.g);
}
function catchPest(pest, byDog) {
  const p = pest.g.position.clone(); p.y = Math.max(p.y, 0.5);
  burst(p, '#ffe9a0', 12, 2.6, 1.2, 6); removePest(pest);
  const gain = byDog ? 30 : 25; state.coins += gain; sfxCoin();
  showToast(byDog ? `Bobi menangkap hama! +${gain} koin` : `Hama tertangkap! +${gain} koin`); updateHud();
}

