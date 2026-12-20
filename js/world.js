/* ---------- ground & environment ---------- */
const groundMat = M('#ffffff', { map: grassTex, roughness: 1 });
const ground = new T.Mesh(new T.CircleGeometry(46, 64), groundMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const path = new T.Mesh(new T.CircleGeometry(1, 48), M('#ffffff', { map: sandTex, roughness: 1 }));
path.scale.set(9.4, 8.2, 1); path.rotation.x = -Math.PI / 2; path.rotation.z = Math.PI / 4; path.position.y = 0.012; path.receiveShadow = true; scene.add(path);
path.material.map.repeat.set(2, 2);

const FX = 4.6, FZ = 4.5;
const POND = { x: 3.2, z: -8.4, r: 2.2 }, HOUSE = { x: 8.8, z: -2.2 };
const TREES = [[-9.5, 2.5, 1.2], [-8, -7.5, 1.0], [11.5, 5, 1.1], [-2.5, -11.5, 1.1], [-10.5, 6.5, 1.0], [13, 9, 1.1], [13, -7.5, 1.1], [9.5, -8.5, 0.9]];
const swayers = [];

// fence on two back sides + corner posts (like reference)
const fenceM = M('#8b5e34', { map: barkTex, roughness: .9 }), stoneM = M('#8a8d8f', { roughness: .95 });
function buildFence() {
  const g = new T.Group();
  const post = (x, z, h = 1.0, stone = false) => g.add(box(stone ? 0.38 : 0.2, h, stone ? 0.38 : 0.2, stone ? stoneM : fenceM, x, h / 2, z));
  for (let x = -FX; x <= FX + 0.01; x += FX / 3) post(x, -FZ, 0.85);
  for (let z = -FZ; z <= FZ + 0.01; z += FZ / 3) post(-FX, z, 0.85);
  post(-FX, -FZ, 1.25, true); post(FX, -FZ, 1.25, true); post(-FX, FZ, 1.25, true);
  [0.45, 0.75].forEach(y => {
    g.add(box(FX * 2, 0.09, 0.09, fenceM, 0, y, -FZ));
    g.add(box(0.09, 0.09, FZ * 2, fenceM, -FX, y, 0));
  });
  return g;
}
scene.add(buildFence());

function buildTree(s) {
  const g = new T.Group();
  const tr = cyl(0.3 * s, 0.2 * s, 1.5 * s, M('#6b4a2b', { map: barkTex }), 0, 0.75 * s, 0, 9); g.add(tr);
  const cols = ['#3f8a3a', '#4c9a44', '#5aa84d', '#3a7e36'];
  const top = new T.Group(); top.position.y = 1.5 * s;
  [[0, 0.7, 0, 1.2], [0.6, 0.35, 0.2, 0.85], [-0.6, 0.4, -0.1, 0.9], [0.1, 0.45, -0.65, 0.8], [-0.1, 1.35, 0.1, 0.8], [0.15, 0.4, 0.65, 0.8]].forEach(([x, y, z, r], i) => {
    const b = new T.Mesh(new T.IcosahedronGeometry(r * s, 2), M(cols[i % 4], { roughness: 0.85, flatShading: false }));
    b.position.set(x * s, y * s, z * s); b.scale.y = 0.9; b.castShadow = true; b.receiveShadow = true; top.add(b);
  });
  g.add(top); g.userData.top = top; return g;
}
TREES.forEach(([x, z, s], i) => { const t = buildTree(s); t.position.set(x, 0, z); t.rotation.y = i; scene.add(t); swayers.push({ o: t.userData.top, ph: i * 1.3 }); });

// grass tufts + flowers
(function scatter() {
  const bladeGeo = new T.ConeGeometry(0.035, 0.36, 4); bladeGeo.translate(0, 0.18, 0);
  const bm = new T.InstancedMesh(bladeGeo, M('#5f9b3c', { roughness: 1 }), 520), d = new T.Object3D();
  let n = 0;
  while (n < 520) {
    const x = rand(-22, 22), z = rand(-22, 22);
    if (Math.abs(x) < FX + 0.6 && Math.abs(z) < FZ + 0.6) continue;
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 1.2) continue;
    if (Math.hypot(x - HOUSE.x, z - HOUSE.z) < 2.2) continue;
    d.position.set(x, 0, z); d.rotation.set(rand(-.25, .25), rand(0, 6), rand(-.25, .25)); d.scale.setScalar(rand(0.7, 1.7));
    d.updateMatrix(); bm.setMatrixAt(n++, d.matrix);
  }
  bm.receiveShadow = true; scene.add(bm);
  const petal = new T.InstancedMesh(new T.SphereGeometry(0.1, 8, 6), M('#fffdf5', { roughness: 0.6 }), 90);
  const cen = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), M('#f2c230'), 90);
  for (let i = 0; i < 90; i++) {
    let x, z; do { x = rand(-20, 20); z = rand(-20, 20); } while ((Math.abs(x) < FX + 0.8 && Math.abs(z) < FZ + 0.8) || Math.hypot(x - POND.x, z - POND.z) < POND.r + 1);
    d.rotation.set(0, 0, 0); d.scale.set(1, 0.45, 1); d.position.set(x, 0.14, z); d.updateMatrix(); petal.setMatrixAt(i, d.matrix);
    d.scale.setScalar(1); d.position.set(x, 0.2, z); d.updateMatrix(); cen.setMatrixAt(i, d.matrix);
  }
  scene.add(petal, cen);
})();

// pond (koi + lily pads + rocks)
const pond = new T.Group(); pond.position.set(POND.x, 0, POND.z); scene.add(pond);
const waterMat = new T.MeshStandardMaterial({ color: '#2b86b8', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.82 });
{
  const bed = new T.Mesh(new T.CylinderGeometry(POND.r + 0.12, POND.r + 0.12, 0.3, 40), M('#2a4b56', { roughness: 1 })); bed.position.y = 0.0; bed.receiveShadow = true; pond.add(bed);
  const water = new T.Mesh(new T.CircleGeometry(POND.r, 40), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = 0.16; water.receiveShadow = true; pond.add(water);
  const rockM = M('#8a8f90', { roughness: 0.95 });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283 + rand(-.08, .08), r = POND.r + 0.15 + rand(0, 0.15), s = rand(0.22, 0.4);
    const rk = new T.Mesh(new T.DodecahedronGeometry(s, 0), rockM); rk.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r); rk.scale.y = 0.65; rk.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3)); rk.castShadow = true; rk.receiveShadow = true; pond.add(rk);
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.1 + 0.4, r = rand(0.4, 1.5), pad = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.02, 14, 1, false, 0.5, 5.6), M('#3f8a3a')); pad.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r); pad.receiveShadow = true; pond.add(pad);
    if (i % 3 === 0) { const f = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), M('#f7a8c4')); f.scale.y = 0.7; f.position.set(pad.position.x, 0.27, pad.position.z); pond.add(f); }
  }
}
const ripples = [];
for (let i = 0; i < 5; i++) {
  const r = new T.Mesh(new T.RingGeometry(0.9, 1, 32), new T.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: 0, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.y = 0.175; r.userData = { t: -1, s: 0 }; pond.add(r); ripples.push(r);
}
function spawnRipple(x, z) { const r = ripples.find(q => q.userData.t < 0); if (!r) return; r.position.x = x; r.position.z = z; r.userData.t = 0; }
function buildKoi(pal) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const geo = SPH.clone(), p = geo.attributes.position, cols = [], c1 = new T.Color(pal[0]), c2 = new T.Color(pal[1]), c3 = new T.Color(pal[2]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let c = c1; if (Math.sin(x * 5 + 1) * Math.cos(z * 6) > 0.35) c = c2; else if (Math.sin(x * 7 + 3) > 0.7) c = c3; cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const fm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
  const b = new T.Mesh(geo, fm); b.scale.set(0.34, 0.11, 0.12); body.add(b);
  const head = new T.Mesh(SPH, fm); head.scale.set(0.14, 0.09, 0.1); head.position.x = 0.28; body.add(head);
  [-1, 1].forEach(s => { const e = ell(0.015, 0.015, 0.015, M('#111'), 0.35, 0.04, s * 0.06); body.add(e); const f = ell(0.08, 0.008, 0.045, fm, 0.14, -0.02, s * 0.12); f.rotation.y = s * 0.5; body.add(f); });
  const tail = new T.Group(); tail.position.x = -0.32; body.add(tail);
  [-1, 1].forEach(s => { const t = ell(0.15, 0.01, 0.07, fm, -0.12, 0, s * 0.045); t.rotation.y = s * 0.45; tail.add(t); });
  body.add(ell(0.1, 0.05, 0.008, fm, -0.02, 0.1, 0));
  g.scale.setScalar(1.35); g.userData = { tail }; return g;
}
const koi = [['#ff7a1a', '#fff4e6', '#222222'], ['#ffffff', '#ff5a1f', '#ffb36b'], ['#ffb02e', '#fffdf5', '#ff6a1a'], ['#e8e8e8', '#ff8a2a', '#ffffff']].map((pal, i) => {
  const k = buildKoi(pal); k.position.y = 0.1; k.userData.a = i * 1.6; k.userData.r = 0.7 + i * 0.32; k.userData.sp = 0.5 + i * 0.1; k.userData.ph = i; pond.add(k); return k;
});

// doghouse (di luar area kebun)
const house = new T.Group(); house.position.set(HOUSE.x, 0, HOUSE.z);
house.rotation.y = Math.atan2(-HOUSE.x, -HOUSE.z); scene.add(house);
{
  const wood = M('#b88548', { map: plankTex, roughness: 0.85 }), dark = M('#1a120c', { roughness: 1 }), thatch = M('#6f9a3a', { roughness: 0.95 }), thatch2 = M('#85ad45', { roughness: 0.95 });
  house.add(box(1.7, 1.15, 1.6, wood, 0, 0.58, 0));
        const arch = new T.Mesh(new T.CircleGeometry(0.42, 20, 0, Math.PI), dark); arch.position.set(0, 0.45, 0.805);
  house.add(arch, box(0.84, 0.45, 0.01, dark, 0, 0.225, 0.805));
  for (let side = -1; side <= 1; side += 2) {
    const roof = new T.Group(); roof.rotation.z = -side * 0.72; roof.position.set(side * 0.52, 1.5, 0);
    for (let i = 0; i < 7; i++) { const lf = box(1.35, 0.06, 0.3, i % 2 ? thatch : thatch2, 0, i * 0.001, -0.9 + i * 0.3); lf.rotation.x = rand(-0.05, 0.05); roof.add(lf); }
    house.add(roof);
  }
  const gab = new T.Shape(); gab.moveTo(-0.9, 0); gab.lineTo(0.9, 0); gab.lineTo(0, 0.78);
  [0.8, -0.8].forEach((z, k) => { const gm = new T.Mesh(new T.ShapeGeometry(gab), wood); gm.position.set(0, 1.14, z); if (k) gm.rotation.y = Math.PI; gm.castShadow = true; house.add(gm); });
  house.add(box(0.1, 0.1, 1.9, M('#7a5428'), 0, 1.93, 0));
  house.add(box(0.5, 0.05, 0.3, M('#e8e4da'), 0.95, 0.06, 0.6));
  const bone = new T.Group(); bone.add(cyl(0.04, 0.04, 0.3, M('#f4f0e6'), 0, 0, 0, 8)); bone.add(ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, 0.15, 0.03), ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, 0.15, -0.03), ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, -0.15, 0.03), ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, -0.15, -0.03));
  bone.rotation.z = 1.5; bone.position.set(0.95, 0.12, 0.7); house.add(bone);
}
const dogRest = new T.Vector3(HOUSE.x - Math.sin(house.rotation.y + 0) * -1.9, 0, HOUSE.z); // diperbarui di bawah
(function () {
  const fx = Math.sin(house.rotation.y), fz = Math.cos(house.rotation.y);
  dogRest.set(HOUSE.x + fx * 3.3, 0, HOUSE.z + fz * 3.3);
  state.dog.x = dogRest.x; state.dog.z = dogRest.z; state.dog.heading = Math.atan2(fz, -fx);
})();

// crate with vegetables
{
  const c = new T.Group(); c.position.set(-FX + 1.2, 0, -FZ - 0.9); c.rotation.y = 0.5;
  c.add(box(1.0, 0.4, 0.75, M('#9c6c3a', { map: plankTex }), 0, 0.2, 0));
  for (let i = 0; i < 6; i++) c.add(ell(0.13, 0.13, 0.13, M(i % 2 ? '#d93a2f' : '#e8a02c'), -0.35 + (i % 3) * 0.35, 0.48, i < 3 ? -0.15 : 0.18));
  scene.add(c);
}
// glass house frame (Kaca) & lightning rod (Kilat)
const glassGroup = new T.Group(); glassGroup.visible = false; scene.add(glassGroup);
{
  const gm = new T.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, side: T.DoubleSide, depthWrite: false });
  const fr = M('#e9eef0', { roughness: 0.5, metalness: 0.3 });
  const w1 = new T.Mesh(new T.PlaneGeometry(FX * 2, 2.4), gm); w1.position.set(0, 1.2, -FZ - 0.2); glassGroup.add(w1);
  const w2 = new T.Mesh(new T.PlaneGeometry(FZ * 2, 2.4), gm); w2.rotation.y = Math.PI / 2; w2.position.set(-FX - 0.2, 1.2, 0); glassGroup.add(w2);
  for (let x = -FX; x <= FX + 0.1; x += FX / 2) glassGroup.add(box(0.08, 2.4, 0.08, fr, x, 1.2, -FZ - 0.2));
  for (let z = -FZ; z <= FZ + 0.1; z += FZ / 2) glassGroup.add(box(0.08, 2.4, 0.08, fr, -FX - 0.2, 1.2, z));
  glassGroup.add(box(FX * 2, 0.08, 0.08, fr, 0, 2.4, -FZ - 0.2), box(0.08, 0.08, FZ * 2, fr, -FX - 0.2, 2.4, 0));
}
const rodGroup = new T.Group(); rodGroup.visible = false; scene.add(rodGroup);
{ const rm = M('#aab4bb', { metalness: 0.8, roughness: 0.3 }); rodGroup.add(cyl(0.05, 0.03, 3.2, rm, FX + 1.4, 1.6, FZ - 0.8), ell(0.1, 0.1, 0.1, M('#70d6ff', { emissive: '#70d6ff', emissiveIntensity: 1 }), FX + 1.4, 3.25, FZ - 0.8)); }

function applyLocation() {
  const loc = getLoc();
  groundMat.color.set(loc.tint);
  glassGroup.visible = loc.id === 'kaca'; rodGroup.visible = loc.id === 'kilat';
  slots.forEach(s => { s.key = ''; });
}

