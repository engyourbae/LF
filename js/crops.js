/* ---------- leaf geometry ---------- */
const leafCache = {};
function leafGeo(base, tip, w = 0.3, bend = 0.35) {
  const key = base + tip + w + bend; if (leafCache[key]) return leafCache[key];
  const sh = new T.Shape();
  sh.moveTo(0, 0); sh.bezierCurveTo(w, 0.12, w * 1.1, 0.62, 0, 1); sh.bezierCurveTo(-w * 1.1, 0.62, -w, 0.12, 0, 0);
  const g = new T.ShapeGeometry(sh, 8), pos = g.attributes.position, cols = [];
  const cb = new T.Color(base), ct = new T.Color(tip);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, bend * y * y + Math.abs(x) * 0.35 * y);
    const c = cb.clone().lerp(ct, Math.pow(y, 1.2)); cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  return (leafCache[key] = g);
}
function leafMat(tint) { return new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.6, color: tint || '#ffffff' }); }
function rosette(grp, n, len, tilt, base, tip, w, bend, mat, y0 = 0, jitter = 0.25, wscale = 1) {
  for (let i = 0; i < n; i++) {
    const holder = new T.Group(); holder.position.y = y0; holder.rotation.y = (i / n) * Math.PI * 2 + rand(-jitter, jitter);
    const l = new T.Mesh(leafGeo(base, tip, w, bend), mat); l.castShadow = true; l.receiveShadow = true;
    const s = len * rand(0.88, 1.1); l.scale.set(s * wscale, s, s); l.rotation.x = tilt + rand(-0.1, 0.1);
    holder.add(l); grp.add(holder);
  }
}

/* ---------- crop builders ---------- */
function fruitMat(color, mut) {
  if (mut) {
    const m = M(mut.color, { roughness: mut.id === 'petir' ? 0.2 : 0.28, metalness: 0.5, emissive: mut.color, emissiveIntensity: mut.id === 'petir' ? 0.75 : 0.3 });
    return m;
  }
  return M(color, { roughness: 0.42 });
}
function tintFor(mut, normal) { return mut ? new T.Color(mut.color).lerp(new T.Color('#ffffff'), 0.45) : normal; }
let eggGeo = null;
function eggplantGeo() {
  if (eggGeo) return eggGeo;
  const pts = []; const N = 18;
  for (let i = 0; i <= N; i++) {
    const u = i / N; // 0 bottom -> 1 top (calyx)
    const r = Math.sin(Math.PI * Math.pow(u, 0.72)) * (0.2 - 0.07 * u) + 0.003;
    pts.push(new T.Vector2(r, u * 0.58 - 0.29));
  }
  return (eggGeo = new T.LatheGeometry(pts, 20));
}
let pumpGeo = null;
function pumpkinGeo() {
  if (pumpGeo) return pumpGeo;
  const g = new T.SphereGeometry(1, 36, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, x), k = 1 + 0.07 * Math.cos(th * 10) * (1 - Math.abs(y) * 0.3);
    p.setXYZ(i, x * k, y * (1 - 0.03 * Math.cos(th * 10)), z * k);
  }
  g.computeVertexNormals(); return (pumpGeo = g);
}
const BUILDERS = {
  sawi(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    const outer = leafMat(); rosette(leaves, 5, 0.8, 1.05, '#7fae4a', '#4e8a35', 0.42, 0.45, outer, 0.02);
    const head = leafMat(tintFor(mut, '#ffffff'));
    rosette(fruit, 9, 1.05, 0.14, mut ? '#ffffff' : '#eef3c2', mut ? '#ffffff' : '#8fc156', 0.46, 0.16, head, 0.02, 0.2, 1);
    fruit.children.forEach(h => h.children[0].castShadow = true);
    return { leaves, fruit };
  },
  lobak(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 8, 0.7, 0.95, '#4f9a3c', '#74b64d', 0.3, 0.3, leafMat(), 0.34, 0.3);
    const g = SPH.clone(), p = g.attributes.position, cols = [];
    const top = new T.Color(mut ? mut.color : '#d9264a'), bot = new T.Color(mut ? '#ffffff' : '#fdf1ee');
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); const c = top.clone().lerp(bot, smooth(-0.1, -0.8, y)); cols.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const bulb = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: mut ? 0.35 : 0, emissive: mut ? mut.color : '#000', emissiveIntensity: mut ? 0.2 : 0 }));
    bulb.scale.set(0.3, 0.29, 0.3); bulb.position.y = 0.22; bulb.castShadow = true; fruit.add(bulb);
    fruit.add(cyl(0.025, 0.003, 0.2, M('#f4eadf'), 0, -0.04, 0));
    return { leaves, fruit };
  },
  terong(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.05, 0.035, 0.85, M('#5c8b3a'), 0, 0.42, 0));
    rosette(leaves, 6, 0.62, 0.9, '#2f6a2c', '#4f9440', 0.42, 0.38, leafMat(), 0.35, 0.4, 1.1);
    rosette(leaves, 4, 0.5, 0.65, '#33722f', '#55a047', 0.4, 0.3, leafMat(), 0.65, 0.5, 1.1);
    const em = fruitMat('#4b1f7a', mut), cal = M('#4f9a3c');
    [[0.18, 0.5, 0.0, 0.35], [-0.12, 0.45, 0.14, -0.3], [-0.05, 0.4, -0.18, 0.2]].forEach(([x, y, z, rz], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = Math.PI + rz * 0.6; g.rotation.y = i * 1.8;
      const e = new T.Mesh(eggplantGeo(), em); e.castShadow = true; e.receiveShadow = true; e.scale.set(1, 1.15, 1); g.add(e);
      const c = cyl(0.12, 0.05, 0.06, cal, 0, 0.3, 0, 8); g.add(c);
      g.add(cyl(0.03, 0.025, 0.14, cal, 0, 0.37, 0)); fruit.add(g);
    });
    return { leaves, fruit };
  },
  wortel(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    for (let i = 0; i < 9; i++) {
      const g = new T.Group(); g.rotation.y = (i / 9) * 6.28 + rand(-.2, .2); g.position.y = 0.3;
      const st = cyl(0.012, 0.008, 0.6, M('#4f9a3c'), 0, 0.3, 0.12); st.rotation.x = 0.35; g.add(st);
      [0.2, 0.4, 0.58].forEach((h, k) => { const lf = new T.Mesh(leafGeo('#3f8a35', '#7cc14e', 0.55, 0.15), leafMat()); lf.scale.set(0.26, 0.26, 0.26); lf.position.set(0.04, h, 0.12 + h * 0.2); lf.rotation.x = 0.5 + k * 0.1; lf.rotation.z = (k % 2 ? 1 : -1) * 0.5; g.add(lf); });
      leaves.add(g);
    }
    const cm = fruitMat('#f08a2c', mut);
    const cone = new T.Mesh(new T.CylinderGeometry(0.17, 0.015, 0.82, 14, 6), cm); cone.position.y = 0.0; cone.castShadow = true; fruit.add(cone);
    for (let i = 0; i < 6; i++) { const r = new T.Mesh(new T.TorusGeometry(0.15 - i * 0.02, 0.008, 5, 14), M('#d96e18')); r.rotation.x = Math.PI / 2; r.position.y = 0.3 - i * 0.12; fruit.add(r); }
    fruit.position.y = 0.0; fruit.children.forEach(c => { if (c !== cone) c.position.x += 0; });
    return { leaves, fruit, fruitY: 0.0 };
  },
  tomat(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.025, 0.02, 1.25, M('#7a5a36'), 0.22, 0.62, 0));
    leaves.add(cyl(0.035, 0.025, 1.0, M('#5f9a3a'), 0, 0.5, 0));
    rosette(leaves, 5, 0.5, 0.95, '#2f6a2c', '#58a046', 0.34, 0.3, leafMat(), 0.35, 0.5);
    rosette(leaves, 4, 0.45, 0.8, '#2f6a2c', '#58a046', 0.34, 0.3, leafMat(), 0.75, 0.6);
    const tm = fruitMat('#e0372c', mut), cal = M('#3f8a3a');
    [[0.2, 0.28, 0.1], [-0.16, 0.5, 0.12], [0.14, 0.62, -0.16], [-0.1, 0.82, -0.08]].forEach(([x, y, z], i) => {
      const g = new T.Group(); g.position.set(x, y, z); const r = 0.14 - i * 0.008;
      g.add(ell(r, r * 0.88, r, tm)); const c = ell(r * 0.6, 0.02, r * 0.6, cal, 0, r * 0.82, 0); g.add(c);
      g.add(cyl(0.012, 0.012, 0.07, cal, 0, r * 0.95, 0)); fruit.add(g);
    });
    return { leaves, fruit };
  },
  jagung(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    const st = cyl(0.07, 0.04, 1.7, M('#7aa545'), 0, 0.85, 0, 8); leaves.add(st);
    rosette(leaves, 6, 0.95, 1.05, '#3f7f33', '#79b653', 0.2, 0.55, leafMat(), 0.35, 0.3, 1);
    rosette(leaves, 5, 0.8, 0.85, '#3f7f33', '#79b653', 0.2, 0.5, leafMat(), 0.85, 0.5, 1);
    rosette(leaves, 4, 0.6, 0.6, '#3f7f33', '#79b653', 0.18, 0.4, leafMat(), 1.3, 0.6, 1);
    const cm = fruitMat('#f2c230', mut), husk = M('#79b653', { roughness: 0.7 });
    [[0.12, 0.78, 0.0, 0.5], [-0.1, 1.0, 0.04, -0.5]].forEach(([x, y, z, rz], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = -rz; g.rotation.y = i * 2.2;
      g.add(ell(0.1, 0.3, 0.1, cm, 0, 0.3, 0));
      for (let k = 0; k < 4; k++) { const h = new T.Mesh(new T.ConeGeometry(0.11, 0.44, 8), husk); h.position.set(Math.cos(k * 1.57) * 0.07, 0.2, Math.sin(k * 1.57) * 0.07); h.rotation.set(Math.sin(k * 1.57) * 0.18, 0, -Math.cos(k * 1.57) * 0.18); h.castShadow = true; g.add(h); }
      g.add(cyl(0.01, 0.02, 0.1, M('#c9a14a'), 0, 0.58, 0)); fruit.add(g);
    });
    for (let i = 0; i < 6; i++) { const t = cyl(0.004, 0.008, 0.32, M('#d9c277'), 0, 1.78, 0); t.rotation.z = (i - 2.5) * 0.28; t.rotation.y = i; leaves.add(t); }
    return { leaves, fruit };
  },
  labu(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 6, 0.65, 1.2, '#2f6a2c', '#5aa046', 0.62, 0.3, leafMat(), 0.12, 0.4, 1.2);
    const vine = new T.Mesh(new T.TorusGeometry(0.55, 0.018, 6, 30, 4.4), M('#4f8a35')); vine.rotation.x = Math.PI / 2; vine.position.y = 0.06; leaves.add(vine);
    const pm = fruitMat('#e8761f', mut);
    const p = new T.Mesh(pumpkinGeo(), pm); p.scale.set(0.5, 0.38, 0.5); p.position.y = 0.34; p.castShadow = true; p.receiveShadow = true; fruit.add(p);
    const stem = cyl(0.06, 0.04, 0.16, M('#6f7a2e'), 0, 0.74, 0, 6); stem.rotation.z = 0.2; fruit.add(stem);
    return { leaves, fruit };
  }
};
function buildPlant(cropId, mutId) {
  const mut = MUTATIONS.find(m => m.id === mutId) || null;
  const b = BUILDERS[cropId](mut), g = new T.Group();
  g.add(b.leaves); g.add(b.fruit);
  let glow = null;
  if (mut) {
    glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: mut.color, transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending }));
    glow.scale.set(1.5, 1.5, 1); glow.position.y = 0.55; g.add(glow);
  }
  return { g, leaves: b.leaves, fruit: b.fruit, glow, mut, fruitY: b.fruitY || 0 };
}

