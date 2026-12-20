/* ============================ UI ============================ */
function showToast(msg) {
  state.toast = { t: 2.4 };
  document.getElementById('toastBox').innerHTML = `<div class="toast">${msg}</div>`;
}
function openModal(id) { ensureAudio(); document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function feedDog(secs, cost) {
  ensureAudio();
  if (state.coins < cost) return showToast('Koin belum cukup untuk pakan Bobi!');
  state.coins -= cost; state.dog.patrol += secs;
  playTone(392, 0.12, 'triangle', 0.09); setTimeout(() => playTone(523, 0.14, 'triangle', 0.09), 110);
  sfxBark();
  showToast(`Bobi makan & berpatroli ${secs} detik!`);
  closeModal('dogModal'); save(); updateHud();
}
function renderLocRail() {
  const rail = document.getElementById('locRail'); rail.innerHTML = '';
  LOCATIONS.forEach(loc => {
    const unlocked = state.unlockedLocs.includes(loc.id);
    const btn = document.createElement('button');
    btn.className = 'loc-btn' + (state.locId === loc.id ? ' active' : '');
    btn.innerHTML = unlocked ? `${loc.name}<small>${loc.sub}</small>` : `🔒 ${loc.name}<small>${loc.unlockCost}</small>`;
    btn.onclick = () => {
      ensureAudio();
      if (!unlocked) {
        if (state.coins < loc.unlockCost) return showToast(`Butuh ${loc.unlockCost} koin untuk membuka ${loc.name}`);
        state.coins -= loc.unlockCost; state.unlockedLocs.push(loc.id);
        showToast(`Lokasi ${loc.name} berhasil dibuka!`); sfxCoin(); save();
      }
      state.locId = loc.id; applyLocation(); renderLocRail(); updateHud();
    };
    rail.appendChild(btn);
  });
}
function renderSeedGrid() {
  const grid = document.getElementById('seedGrid'); grid.innerHTML = '';
  CROPS.forEach(c => {
    const card = document.createElement('div');
    card.className = 'seed-card' + (state.selectedCrop === c.id ? ' selected' : '');
    card.innerHTML = `<div style="width:26px;height:26px;border-radius:50%;background:${c.color};margin:0 auto 5px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.15);"></div>${c.name}<div class="mono" style="font-size:10.5px;color:#5c5042;">${c.dur} dtk • +${c.coin}</div>`;
    card.onclick = () => { state.selectedCrop = c.id; updateHud(); renderSeedGrid(); closeModal('seedModal'); };
    grid.appendChild(card);
  });
}
const TIME_NAMES = ['Malam', 'Pagi', 'Siang', 'Sore'];
function timeName() { const p = state.dayT; return p < 0.2 || p >= 0.82 ? 'Malam' : p < 0.32 ? 'Pagi' : p < 0.66 ? 'Siang' : 'Sore'; }
function updateHud() {
  const $ = id => document.getElementById(id);
  $('lvlBadge').textContent = `Lv. ${state.level}`;
  $('envBadge').textContent = `Semi • ${timeName()} • ${state.weather}`;
  $('coinBadge').textContent = Math.floor(state.coins).toLocaleString('id-ID');
  $('diaBadge').textContent = `${state.diamonds} ♦`;
  $('essBadge').textContent = `${state.essence} ⚗`;
  $('btnSeed').textContent = `Benih: ${getCrop(state.selectedCrop).name}`;
  $('btnDog').textContent = state.dog.patrol > 0 ? `Bobi (${Math.ceil(state.dog.patrol)}d)` : 'Bobi (Tidur)';
  $('bgmBtn').textContent = state.bgmOn ? 'Suara' : 'Mati';
}
function parseKey(k) {
  const crop = CROPS.find(c => k.startsWith(c.name)), mut = MUTATIONS.find(m => k.includes(' ' + m.name));
  return { crop, mut, sz: k.includes('Raksasa') ? 2 : k.includes('Besar') ? 1 : 0 };
}
function itemBuff(k) { const { crop, mut, sz } = parseKey(k); return crop ? 0.02 + (mut ? mut.mult * 0.01 : 0) + sz * 0.03 : 0; }
function slotBuff(i) { const k = state.display[i]; return k && state.bag[k] > 0 ? itemBuff(k) : 0; }
function stageBuff() { return [0, 1, 2, 3].reduce((a, i) => a + slotBuff(i), 0); }
function renderStage() {
  const keys = Object.keys(state.bag).filter(k => state.bag[k] > 0);
  let h = `<div style="font-size:13px;margin-bottom:8px;">Total buff koin panen: <b>+${Math.round(stageBuff() * 100)}%</b></div>`;
  for (let i = 0; i < 4; i++) {
    const cur = state.display[i];
    h += `<div style="display:flex;gap:8px;align-items:center;margin:6px 0;"><b style="min-width:62px;">Pilar ${i + 1}</b><select class="btn" style="flex:1;min-width:0;" onchange="setDisplay(${i}, this.value)"><option value="">— kosong —</option>${keys.map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${k} (x${state.bag[k]}) +${Math.round(itemBuff(k) * 100)}%</option>`).join('')}</select></div>`;
  }
  if (!keys.length) h += '<div style="font-size:12.5px;color:var(--ink-soft);">Belum ada hasil panen. Panen dulu untuk dipajang.</div>';
  document.getElementById('stageBody').innerHTML = h;
}
function setDisplay(i, v) { state.display[i] = v || null; save(); renderStage(); sfxCoin(); }
function harvestPlot(p, idx) {
  const crop = getCrop(p.cropId), loc = getLoc();
  const mutObj = MUTATIONS.find(m => m.id === p.mutation);
  const sizeMult = p.sizeTier === 2 ? 2.2 : p.sizeTier === 1 ? 1.45 : 1;
  const reward = Math.round(crop.coin * loc.coinMult * (mutObj ? mutObj.mult : 1) * sizeMult * (1 + stageBuff()));
  state.coins += reward; state.exp += crop.exp;
  if (state.exp >= state.level * 100) {
    state.exp -= state.level * 100; state.level += 1; state.diamonds += 1;
    showToast(`Naik ke Level ${state.level}! +1 Berlian`);
  }
  if (mutObj) state.essence += 1;
  const key = `${crop.name}${mutObj ? ' ' + mutObj.name : ''}${p.sizeTier === 2 ? ' Raksasa' : p.sizeTier === 1 ? ' Besar' : ''}`;
  state.bag[key] = (state.bag[key] || 0) + 1;
  if (idx != null && slots[idx] && state.plotsByLoc[state.locId] === plotsOfLoc()) {
    const sp = plotPos(idx, getLoc().plots);
    burst(new T.Vector3(sp.x, 1.0, sp.z), mutObj ? mutObj.color : crop.color, 16);
  }
  p.cropId = null; p.growth = 0; p.watered = false; p.mutation = null; p.sizeTier = 0;
  sfxHarvest(); save(); updateHud();
}
const plotsOfLoc = () => state.plotsByLoc[state.locId];

