/* ---------- particles ---------- */
const parts = [];
const partGeo = new T.SphereGeometry(0.07, 6, 5);
function burst(pos, color, n, up = 3.2, spread = 1.6, grav = 8) {
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(partGeo, new T.MeshBasicMaterial({ color, transparent: true }));
    m.position.copy(pos); scene.add(m);
    const a = rand(0, 6.28), s = rand(0.3, 1) * spread;
    parts.push({ m, v: new T.Vector3(Math.cos(a) * s, rand(0.5, 1) * up, Math.sin(a) * s), life: rand(0.5, 0.9), grav });
  }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; p.v.y -= p.grav * dt; p.m.position.addScaledVector(p.v, dt);
    p.m.material.opacity = clamp(p.life * 2, 0, 1);
    if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); parts.splice(i, 1); }
  }
}

/* ---------- clouds ---------- */
const cloudMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: '#ffffff', emissive: '#6f86ff', emissiveIntensity: 0 });
function cloudPuffGeo(r) {
  const g = new T.SphereGeometry(r, 18, 14), p = g.attributes.position, cols = [];
  const top = new T.Color('#ffffff'), bot = new T.Color('#c9d0d8');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / r, n = 1 + 0.06 * Math.sin(p.getX(i) * 7 + p.getZ(i) * 5);
    p.setXYZ(i, p.getX(i) * n, y < -0.35 ? p.getY(i) * 0.55 - 0.15 * r : p.getY(i), p.getZ(i) * n);
    const c = bot.clone().lerp(top, smooth(-0.55, 0.7, y)); cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
}
const puffGeos = [1, 1.3, 1.7].map(cloudPuffGeo);
const clouds = [];
for (let i = 0; i < 8; i++) {
  const g = new T.Group(), n = 8 + Math.floor(Math.random() * 4), len = rand(3.2, 5.2);
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), mid = 1 - Math.abs(t - 0.5) * 2;
    const m = new T.Mesh(puffGeos[Math.floor(Math.random() * 3)], cloudMat);
    const s = 0.55 + mid * 0.8 + rand(0, 0.25);
    m.scale.setScalar(s); m.position.set((t - 0.5) * len, mid * 0.45 + (k % 2) * 0.2, rand(-0.7, 0.7) * (0.4 + mid)); m.castShadow = false; g.add(m);
  }
  const cr = Math.random() * 6.28, rr = rand(2, 9);
  g.position.set(rand(-14, 14), 4.9 + rand(-0.3, 0.5), 0); g.userData = { u: rand(-14, 14), v: rand(-4, 1), cover: i / 8, sp: rand(0.12, 0.28) };
  g.scale.setScalar(0.001); scene.add(g); clouds.push(g);
}
function placeCloud(c) { // posisi di bidang: u searah layar-kanan, v kedalaman (x+z kecil = tampak di atas)
  const u = c.userData.u, v = c.userData.v;
  c.position.x = (u + v) / 2 * 1.0; c.position.z = (v - u) / 2 * 1.0;
}

/* ---------- lightning ---------- */
const bolts = [];
function makeBolt(from, to) {
  const pts = [from.clone()], seg = 9;
  for (let i = 1; i < seg; i++) {
    const t = i / seg, p = from.clone().lerp(to, t), j = (1 - t) * 0.9 + 0.2;
    p.x += rand(-j, j) * 0.7; p.z += rand(-j, j) * 0.7; pts.push(p);
  }
  pts.push(to.clone());
  const grp = new T.Group();
  const addTube = (arr, r, color, op) => {
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(arr, false, 'catmullrom', 0.1), arr.length * 3, r, 5, false);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.renderOrder = 8; grp.add(m);
  };
  addTube(pts, 0.05, '#ffffff', 1); addTube(pts, 0.2, '#79a8ff', 0.5); addTube(pts, 0.45, '#5a6cff', 0.18);
  for (let b = 0; b < 3; b++) {
    const si = 2 + Math.floor(Math.random() * 5), st = pts[si], br = [st.clone()];
    for (let k = 1; k <= 3; k++) { const q = br[k - 1].clone(); q.x += rand(-0.8, 0.8); q.y -= rand(0.4, 0.9); q.z += rand(-0.8, 0.8); br.push(q); }
    addTube(br, 0.025, '#ffffff', 0.9); addTube(br, 0.1, '#79a8ff', 0.4);
  }
  return grp;
}
const strikeGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }));
strikeGlow.scale.set(7, 7, 1); strikeGlow.renderOrder = 9; scene.add(strikeGlow);
const flashEl = document.getElementById('flash');
const LIGHT = { f: 0, timeline: [], lastStrike: null };
function doLightning() {
  const cs = clouds.filter(c => c.scale.x > 0.2);
  if (!cs.length) return;
  const cl = cs[Math.floor(Math.random() * cs.length)];
  // target: di sekitar kebun / kolam / pohon / padang
  let tx, tz; const r = Math.random();
  if (r < 0.35) { tx = rand(-6, 6); tz = rand(-5, 5); }
  else if (r < 0.5) { tx = POND.x + rand(-1, 1); tz = POND.z + rand(-1, 1); }
  else if (r < 0.7) { const t = TREES[Math.floor(Math.random() * TREES.length)]; tx = t[0]; tz = t[1]; }
  else { tx = rand(-12, 12); tz = rand(-8, 10); }
  const from = new T.Vector3(tx + rand(-1.5, 1.5), cl.position.y + 0.2, tz + rand(-1.5, 1.5)), to = new T.Vector3(tx, 0.05, tz);
  const grp = makeBolt(from, to); scene.add(grp);
  bolts.push({ grp, t: 0, life: 0.55 });
  strikeGlow.position.set(tx, 0.4, tz); LIGHT.lastStrike = new T.Vector3(tx, 1.2, tz);
  LIGHT.timeline = [[0, 1], [0.07, 0.25], [0.13, 1.0], [0.2, 0.3], [0.28, 0.65]]; LIGHT.t = 0;
  const dist = clamp(Math.hypot(tx, tz) / 16, 0, 1);
  sfxZap(1 - dist * 0.6); sfxThunder(dist, 0.12 + dist * 1.5);
  burst(new T.Vector3(tx, 0.3, tz), '#bfe0ff', 12, 3, 1.5, 9);
  if (Math.abs(tx) < FX && Math.abs(tz) < FZ && Math.random() < 0.18) { // petir menyambar kebun: dorongan pertumbuhan
    plotsOfLoc().forEach(p => { if (p.unlocked && p.cropId) p.growth += 1.5; });
  }
}

/* ---------- rain ---------- */
const RAIN_N = 1100, rainPos = new Float32Array(RAIN_N * 6), rainSeed = [];
for (let i = 0; i < RAIN_N; i++) rainSeed.push({ x: rand(-17, 17), z: rand(-17, 17), y: rand(0, 11), sp: rand(16, 24) });
const rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3)); rainGeo.setDrawRange(0, 0);
const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.55, depthWrite: false }));
rain.frustumCulled = false; scene.add(rain);

/* ---------- fireflies (malam) ---------- */
const FF_N = 26, ffGeo = new T.BufferGeometry(), ffPos = new Float32Array(FF_N * 3), ffSeed = [];
for (let i = 0; i < FF_N; i++) ffSeed.push({ x: rand(-10, 10), z: rand(-9, 9), y: rand(0.4, 1.8), ph: rand(0, 6) });
ffGeo.setAttribute('position', new T.BufferAttribute(ffPos, 3));
const ffMat = new T.PointsMaterial({ color: '#e9ff8a', size: 14, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: glowTex });
const fireflies = new T.Points(ffGeo, ffMat); fireflies.frustumCulled = false; scene.add(fireflies);

