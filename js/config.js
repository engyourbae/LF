if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
const T = THREE;
const STORAGE_KEY = 'lutio_farmstead_save_v1';
const LOCATIONS = [
  { id: 'utama', name: 'Utama', sub: '12 Petak', unlockCost: 0, speedMult: 1, coinMult: 1, plots: 12, tint: '#ffffff' },
  { id: 'kilat', name: 'Kilat', sub: 'Grinding', unlockCost: 220, speedMult: 3.0, coinMult: 1.45, plots: 12, tint: '#f2e3b0' },
  { id: 'kaca', name: 'Kaca', sub: 'Mutasi', unlockCost: 1400, speedMult: 1.3, coinMult: 1.25, plots: 8, tint: '#c9f0d3' },
  { id: 'bukit', name: 'Bukit', sub: 'Buah', unlockCost: 4800, speedMult: 1.2, coinMult: 1.8, plots: 12, tint: '#d6f5a8' }
];
const CROPS = [
  { id: 'sawi', name: 'Sawi Putih', dur: 12, coin: 22, exp: 8, color: '#8ac964' },
  { id: 'lobak', name: 'Lobak', dur: 16, coin: 32, exp: 11, color: '#e65b73' },
  { id: 'terong', name: 'Terong', dur: 20, coin: 44, exp: 14, color: '#7b49b5' },
  { id: 'wortel', name: 'Wortel', dur: 26, coin: 62, exp: 18, color: '#f08232' },
  { id: 'tomat', name: 'Tomat', dur: 34, coin: 90, exp: 24, color: '#e04238' },
  { id: 'jagung', name: 'Jagung', dur: 45, coin: 135, exp: 32, color: '#f1c232' },
  { id: 'labu', name: 'Labu Raja', dur: 60, coin: 210, exp: 45, color: '#e67c22' }
];
const MUTATIONS = [
  { id: 'emas', name: 'Emas', mult: 2, color: '#f5be3d' },
  { id: 'safir', name: 'Safir', mult: 3, color: '#3b9ae1' },
  { id: 'zamrud', name: 'Zamrud', mult: 5, color: '#2ea86f' },
  { id: 'rubi', name: 'Rubi', mult: 8, color: '#e04166' },
  { id: 'petir', name: 'Petir', mult: 12, color: '#70d6ff' }
];
const SIZE_VIS = [1, 1.34, 1.62];

const state = {
  coins: 250, diamonds: 2, essence: 5, level: 1, exp: 0,
  locId: 'utama', selectedCrop: 'terong',
  unlockedLocs: ['utama'], plotsByLoc: {},
  dog: { x: 6.6, z: -1.6, heading: 2.6, patrol: 0, awake: 0, phase: 0, jump: 0 },
  pests: [], bag: {}, display: [null, null, null, null], bgmOn: true,
  weather: 'Cerah', weatherTimer: 40,
  dayT: 0.42, toast: null
};
LOCATIONS.forEach(l => {
  state.plotsByLoc[l.id] = Array.from({ length: l.plots }, (_, i) => ({
    unlocked: i < 4, cropId: null, growth: 0, watered: false, mutation: null, sizeTier: 0
  }));
});
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({
    coins: state.coins, diamonds: state.diamonds, essence: state.essence,
    level: state.level, exp: state.exp, selectedCrop: state.selectedCrop,
    unlockedLocs: state.unlockedLocs, plotsByLoc: state.plotsByLoc, bag: state.bag, display: state.display
  })); } catch (_) {}
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.coins === 'number') state.coins = d.coins;
    if (typeof d.diamonds === 'number') state.diamonds = d.diamonds;
    if (typeof d.essence === 'number') state.essence = d.essence;
    if (typeof d.level === 'number') state.level = d.level;
    if (typeof d.exp === 'number') state.exp = d.exp;
    if (d.selectedCrop) state.selectedCrop = d.selectedCrop;
    if (Array.isArray(d.unlockedLocs)) state.unlockedLocs = d.unlockedLocs;
    if (d.plotsByLoc) state.plotsByLoc = d.plotsByLoc;
    if (d.bag) state.bag = d.bag;
    if (Array.isArray(d.display) && d.display.length === 4) state.display = d.display;
  } catch (_) {}
}
load();

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const getCrop = id => CROPS.find(c => c.id === id) || CROPS[0];
const getLoc = () => LOCATIONS.find(l => l.id === state.locId) || LOCATIONS[0];

