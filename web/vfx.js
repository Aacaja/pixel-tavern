/* ============================================================================
   QUEUE PROCEDURAL PIXEL VFX ENGINE & 12 PIXEL STICKERS
   Inspired by the 244-effect procedural PixelFX catalog (Godot/low-res grid):
   Renders onto a crisp 290x163 logical pixel canvas (4x nearest-neighbor scale
   over the 1160x652 stage) with ZERO anti-aliasing blur and smart idle sleep.
   ============================================================================ */

const STICKER_META = [
  { id: 'Laugh', label: '笑死', vfx: 'Confetti', color: '#f3d082' },
  { id: 'Sus',   label: '在演!', vfx: 'MagicCircle', color: '#c48bff' },
  { id: 'Fire',  label: '燃起来', vfx: 'FireBurst', color: '#ff7840' },
  { id: 'Skull', label: '寄了', vfx: 'PixelNuke', color: '#e66a6a' },
  { id: 'Crown', label: '带飞', vfx: 'CoinRain', color: '#f5d27a' },
  { id: 'Clown', label: '小丑', vfx: 'Confetti', color: '#ff6b8b' },
  { id: 'Rage',  label: '红温', vfx: 'FireBurst', color: '#ff4848' },
  { id: 'Cry',   label: '破防', vfx: 'FrostNova', color: '#6ad8ff' },
  { id: 'Gg',    label: '稳了', vfx: 'MagicCircle', color: '#5be6a0' },
  { id: 'Hurry', label: '搞快点', vfx: 'Lightning', color: '#ffe169' },
  { id: 'Rich',  label: '发财', vfx: 'CoinRain', color: '#ffcf54' },
  { id: 'Heart', label: '贴贴', vfx: 'Confetti', color: '#ff74a4' },
];

const VFX_SPELLS = [
  { id: 'FireBurst',   label: '烈焰', color: '#ff7034' },
  { id: 'Lightning',   label: '闪电', color: '#78e6ff' },
  { id: 'FrostNova',   label: '冰霜', color: '#6fd4ff' },
  { id: 'SwordSlash',  label: '斩击', color: '#ffe082' },
  { id: 'MagicCircle', label: '法阵', color: '#c88cff' },
  { id: 'CoinRain',    label: '金币', color: '#f4c752' },
  { id: 'Confetti',    label: '彩带', color: '#ff79b0' },
  { id: 'PixelNuke',   label: '核爆', color: '#ff4d4d' },
];

const PixelStickers = (() => {
  const PAL = {
    '.': null,
    'k': '#140f17',
    'w': '#fff8ea',
    'y': '#f6d265',
    'o': '#e88b2a',
    'r': '#e64545',
    'd': '#8e212b',
    'b': '#5ad0ff',
    'c': '#b8f4ff',
    'p': '#ff75a8',
    'v': '#b578ff',
    'g': '#55df92',
    's': '#b9b4c4',
    'n': '#6e657a',
    't': '#f2c79a',
  };

  // 12 hand-crafted 14x14 crisp pixel stickers
  const GRIDS = {
    Laugh: [
      '....kkkkkk....',
      '..kkyyyyyykk..',
      '.kyyyyyyyyyyk.',
      '.kyykkyykkyyk.',
      'kyykkyyyykkyyk',
      'kybkyyyyyykbkk',
      'kbbkyyyyyykbbk',
      'kyykwwwwwwkyyk',
      'kyykwrrrrwkyyk',
      '.kyykrrrrkyyk.',
      '.kyyykkkkyyyk.',
      '..kkyyyyyykk..',
      '....kkkkkk....',
      '..............',
    ],
    Sus: [
      '....kkkkkk....',
      '..kkyyyyyykk..',
      '.kyyyyyyyyyyk.',
      '.kykkkkkkkkky.',
      'kyywwkkyywwkky',
      'kyywwkkyywwkky',
      'kyyyyyyyyyyyyk',
      'kyyyyyyyyyyyyk',
      'kyyyykkkkkkyyk',
      '.kyyyyyyyyyyk.',
      '.kyyyyyyyyyyk.',
      '..kkyyyyyykk..',
      '....kkkkkk....',
      '..............',
    ],
    Fire: [
      '......kk......',
      '.....krrk.....',
      '....krorkk....',
      '...krrorrrk...',
      '..krroyyrrrk..',
      '..krooyyorrk..',
      '.krrrooyyorrk.',
      '.krrrowwworrk.',
      '.krroowwwoork.',
      '.krrooyyyoork.',
      '..krrooooork..',
      '...krrrrrrk...',
      '....kkkkkk....',
      '..............',
    ],
    Skull: [
      '...kkkkkkkk...',
      '..kwwwwwwwwk..',
      '.kwwwwwwwwwwk.',
      '.kwwwwwwwwwwk.',
      'kwwkkwwwwkkwwk',
      'kwwkkwwwwkkwwk',
      'kwwwwwwwwwwwwk',
      '.kwwwwkkwwwwk.',
      '.kwwwwwwwwwwk.',
      '..kkwkwkwkwk..',
      '...kwkwkwkw...',
      '...kkkkkkkk...',
      '..............',
      '..............',
    ],
    Crown: [
      '..............',
      '.kk...kk...kk.',
      'kyyk.kyyk.kyyk',
      'kyyk.kyyk.kyyk',
      'kyyykkyykkyyyk',
      'kyyyyyyyyyyyyk',
      'kyryyybyyyryyk',
      'kyyyyyyyyyyyyk',
      'kooooooooooook',
      'kkyyyyyyyyyykk',
      '.kkkkkkkkkkkk.',
      '..............',
      '..............',
      '..............',
    ],
    Clown: [
      '..kk......kk..',
      '.krrk.kk.krrk.',
      'krrkwwwwwwkrrk',
      'krrkwwwwwwkrrk',
      '.kkwkwkkwkwkk.',
      '..kwkwwwwkwk..',
      '..kwwwrrwwwk..',
      '..kwwwrrwwwk..',
      '..kwrwwwwrwk..',
      '..kwrrrrrrwk..',
      '...kwwwwwwk...',
      '....kkkkkk....',
      '..............',
      '..............',
    ],
    Rage: [
      '..kk......kk..',
      '.krrk.kk.krrk.',
      '.krrrrrrrrrrk.',
      'krrkrrrrrrkrrk',
      'krrrkrrrrkrrrk',
      'krrywkrrkwyrrk',
      'krrrrrrrrrrrrk',
      'krrrkkkkkkrrrk',
      'krrkwwwwwwkrrk',
      '.krrkkkkkkrrk.',
      '.krrrrrrrrrrk.',
      '..kkrrrrrrkk..',
      '....kkkkkk....',
      '..............',
    ],
    Cry: [
      '....kkkkkk....',
      '..kkyyyyyykk..',
      '.kyyyyyyyyyyk.',
      '.kyykkkykkkyk.',
      'kyykyykyykyyyk',
      'kyykbkyykbkyyk',
      'kyykbkyykbkyyk',
      'kyykbkkkkbkyyk',
      'kyykbbwwbbkyyk',
      '.kykbbwwbbkyk.',
      '.kbbkkkkkkbbk.',
      '..kbbkkkkbbk..',
      '...kk....kk...',
      '..............',
    ],
    Gg: [
      '....kkkkkk....',
      '..kkyyyyyykk..',
      '.kyyyyyyyyyyk.',
      'kkkkkkkkkkkkkk',
      'kknnnkkyknnnkk',
      'kknwwkkyknwwkk',
      '.kkkkkkkkkkkk.',
      'kyyyyyyyyyyyyk',
      'kyyykyyyykyyyk',
      '.kyyykkkkyyyk.',
      '.kyyyyyyyyyyk.',
      '..kkyyyyyykk..',
      '....kkkkkk....',
      '..............',
    ],
    Hurry: [
      '......kk......',
      '.....kyyk.....',
      '....kyyyyk....',
      '...kyywwyk....',
      '..kyywwyk.....',
      '.kyyywwykkkk..',
      '.kkkkkkkkwwyk.',
      '.....kyywwyk..',
      '....kyywwyk...',
      '...kyywwyk....',
      '...kyyyyk.....',
      '....kyyk......',
      '.....kk.......',
      '..............',
    ],
    Rich: [
      '....kkkkkk....',
      '..kkyyyyyykk..',
      '.kyywwyyyyyyk.',
      '.kywyyyyooyyk.',
      'kywyykkkkyyoyk',
      'kyyykyyyykoyyk',
      'kyyykywwykoyyk',
      'kyyykyyyykoyyk',
      'kyyyykkyyyooyk',
      '.kyyyyoooyyyk.',
      '.kyyoooooooyk.',
      '..kkooooookk..',
      '....kkkkkk....',
      '..............',
    ],
    Heart: [
      '..............',
      '..kkk....kkk..',
      '.kpppk..kpppk.',
      'kpwwppkkpppppk',
      'kpwppppppppppk',
      'kppppppppppppk',
      'kppppppppppppk',
      '.kppppppppppk.',
      '..kppppppppk..',
      '...kppppppk...',
      '....kppppk....',
      '.....kppk.....',
      '......kk......',
      '..............',
    ],
  };

  const cache = {};
  function dataUrl(id) {
    if (cache[id]) return cache[id];
    const grid = GRIDS[id] || GRIDS.Laugh;
    const h = grid.length, w = grid[0].length;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const col = PAL[row[x]];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return cache[id] = c.toDataURL();
  }

  function imgHtml(id, size = 32, cls = '') {
    const meta = STICKER_META.find((m) => m.id === id) || STICKER_META[0];
    return `<img class="px sticker-img ${cls}" src="${dataUrl(id)}" width="${size}" height="${size}" alt="${meta.label}">`;
  }

  return { dataUrl, imgHtml, meta: (id) => STICKER_META.find((m) => m.id === id) || STICKER_META[0] };
})();

/* ============================================================================
   LOW-RES PROCEDURAL PIXEL VFX ENGINE (290x163 -> 4x crisp over 1160x652)
   ============================================================================ */
const PixelVFX = (() => {
  const W = 290;
  const H = 163;
  const SCALE = 4; // 1160 / 290 = 4

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastT = 0;
  let idleAccum = 0;

  const particles = [];
  const rings = [];
  const bolts = [];
  const slashes = [];
  const circles = [];
  const popups = [];
  let flash = null;
  let wipe = null;

  // Ambient world particles (warm dust motes & candle embers)
  const ambient = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 19 + 11) % W,
    y: (i * 27 + 7) % H,
    vx: (Math.random() - 0.5) * 4,
    vy: -3 - Math.random() * 5,
    phase: Math.random() * 6.28,
    ember: i < 6,
  }));

  function ensureCanvas() {
    if (canvas && canvas.isConnected) return true;
    canvas = document.getElementById('pixel-vfx-canvas');
    if (!canvas) return false;
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (!rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(loop);
    }
    return true;
  }

  function toGrid(stageX, stageY) {
    return [
      Math.max(8, Math.min(W - 8, (stageX / SCALE) | 0)),
      Math.max(8, Math.min(H - 8, (stageY / SCALE) | 0)),
    ];
  }

  function elementCenter(selector) {
    const scaler = document.getElementById('stage-scaler');
    const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!scaler || !el) return [W >> 1, H >> 1];
    const sr = scaler.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    if (!sr.width || !sr.height) return [W >> 1, H >> 1];
    // Handle both normal and 90-degree rotated mobile stage automatically!
    const rotated = scaler.classList.contains('is-rotated');
    let nx, ny;
    if (rotated) {
      // Visual top-to-bottom maps to logical left-to-right; visual right-to-left maps to logical top-to-bottom
      nx = (er.top + er.height / 2 - sr.top) / sr.height;
      ny = 1 - (er.left + er.width / 2 - sr.left) / sr.width;
    } else {
      nx = (er.left + er.width / 2 - sr.left) / sr.width;
      ny = (er.top + er.height / 2 - sr.top) / sr.height;
    }
    return [
      Math.max(12, Math.min(W - 12, (nx * W) | 0)),
      Math.max(12, Math.min(H - 12, (ny * H) | 0)),
    ];
  }

  function clientToGrid(clientX, clientY) {
    const scaler = document.getElementById('stage-scaler');
    if (!scaler) return [W >> 1, H >> 1];
    const sr = scaler.getBoundingClientRect();
    if (!sr.width || !sr.height) return [W >> 1, H >> 1];
    const rotated = scaler.classList.contains('is-rotated');
    let nx, ny;
    if (rotated) {
      nx = (clientY - sr.top) / sr.height;
      ny = 1 - (clientX - sr.left) / sr.width;
    } else {
      nx = (clientX - sr.left) / sr.width;
      ny = (clientY - sr.top) / sr.height;
    }
    return [
      Math.max(4, Math.min(W - 4, (nx * W) | 0)),
      Math.max(4, Math.min(H - 4, (ny * H) | 0)),
    ];
  }

  function addPart(p) {
    if (particles.length > 320) particles.splice(0, 40);
    particles.push(p);
  }

  /* ---- 1. FIRE BURST (Elemental) ---- */
  function fireBurst(gx = W >> 1, gy = H >> 1, intensity = 1) {
    ensureCanvas();
    const fireCols = ['#fff7d1', '#ffd65c', '#ff8c2e', '#e83f2f', '#781d25'];
    const count = Math.round(28 * intensity);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (12 + Math.random() * 44) * intensity;
      addPart({
        x: gx + (Math.random() - 0.5) * 8,
        y: gy + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22 * intensity,
        g: -36, // buoyant rising flame
        drag: 0.94,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.4,
        size: Math.random() < 0.45 ? 3 : 2,
        palette: fireCols,
        kind: 'flame',
      });
    }
    rings.push({ x: gx, y: gy, r: 3, maxR: 22 * intensity, life: 0, maxLife: 0.32, color: '#ff9a3c', oct: false, thick: 2 });
    flash = { color: '#ff8a34', alpha: 0.16 * intensity, life: 0, maxLife: 0.18 };
  }

  /* ---- 2. CHAIN LIGHTNING (Elemental) ---- */
  function lightning(gx = W >> 1, gy = H >> 1) {
    ensureCanvas();
    const pts = [];
    const startX = gx + ((Math.random() - 0.5) * 34) | 0;
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const jitter = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 18;
      pts.push([startX + (gx - startX) * t + jitter, 2 + (gy - 2) * t]);
    }
    const branch = [];
    const bi = 4 + ((Math.random() * 3) | 0);
    let bx = pts[bi][0], by = pts[bi][1];
    const bdir = Math.random() < 0.5 ? -1 : 1;
    for (let k = 0; k < 5; k++) {
      branch.push([bx, by]);
      bx += bdir * (4 + Math.random() * 6);
      by += 5 + Math.random() * 5;
    }
    bolts.push({ pts, branch, life: 0, maxLife: 0.34 });
    rings.push({ x: gx, y: gy, r: 2, maxR: 20, life: 0, maxLife: 0.28, color: '#8ef0ff', oct: true, thick: 1 });
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 55;
      addPart({
        x: gx, y: gy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 10,
        g: 110, drag: 0.94, life: 0, maxLife: 0.28 + Math.random() * 0.22,
        size: 1 + (i % 2), palette: ['#ffffff', '#9af4ff', '#3bb2ff'], kind: 'spark',
      });
    }
    flash = { color: '#9cf6ff', alpha: 0.24, life: 0, maxLife: 0.16 };
  }

  /* ---- 3. FROST NOVA (Elemental) ---- */
  function frostNova(gx = W >> 1, gy = H >> 1, scale = 1) {
    ensureCanvas();
    rings.push({ x: gx, y: gy, r: 3, maxR: 32 * scale, life: 0, maxLife: 0.45, color: '#8ceeff', oct: true, thick: 2 });
    rings.push({ x: gx, y: gy, r: 1, maxR: 20 * scale, life: 0, maxLife: 0.35, color: '#ffffff', oct: true, thick: 1 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      addPart({
        x: gx, y: gy,
        vx: Math.cos(ang) * 46 * scale, vy: Math.sin(ang) * 46 * scale,
        g: 0, drag: 0.92, life: 0, maxLife: 0.45,
        size: 2, palette: ['#ffffff', '#a4f4ff', '#48b8f0'], kind: 'ice',
      });
    }
    for (let i = 0; i < 18; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 10 + Math.random() * 34 * scale;
      addPart({
        x: gx, y: gy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        g: 22, drag: 0.96, life: 0, maxLife: 0.45 + Math.random() * 0.35,
        size: 1, palette: ['#ffffff', '#94ecff', '#47a4e6'], kind: 'spark',
      });
    }
    flash = { color: '#78e2ff', alpha: 0.15, life: 0, maxLife: 0.2 };
  }

  /* ---- 4. SWORD CROSS-SLASH (Combat) ---- */
  function swordSlash(gx = W >> 1, gy = H >> 1, heavy = false) {
    ensureCanvas();
    slashes.push({ x: gx, y: gy, angle: -0.65, len: heavy ? 34 : 24, life: 0, maxLife: 0.26, color: heavy ? '#ff6454' : '#ffe394' });
    slashes.push({ x: gx, y: gy, angle: 0.65, len: heavy ? 32 : 22, life: -0.05, maxLife: 0.26, color: '#ffffff' });
    const count = heavy ? 28 : 16;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * (heavy ? 70 : 48);
      addPart({
        x: gx, y: gy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        g: 80, drag: 0.92, life: 0, maxLife: 0.25 + Math.random() * 0.22,
        size: heavy && i % 3 === 0 ? 2 : 1,
        palette: heavy ? ['#ffffff', '#ffdf78', '#ff574d'] : ['#ffffff', '#ffe999', '#f2a944'],
        kind: 'spark',
      });
    }
    if (heavy) {
      rings.push({ x: gx, y: gy, r: 4, maxR: 28, life: 0, maxLife: 0.3, color: '#ff6d59', oct: false, thick: 2 });
      flash = { color: '#ff7052', alpha: 0.22, life: 0, maxLife: 0.16 };
    }
  }

  /* ---- 5. MAGIC CIRCLE (Spell / Status) ---- */
  function magicCircle(gx = W >> 1, gy = H >> 1, color = '#c98aff') {
    ensureCanvas();
    circles.push({ x: gx, y: gy, r: 24, color, life: 0, maxLife: 0.95 });
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const rad = 18 + Math.random() * 8;
      addPart({
        x: gx + Math.cos(ang) * rad,
        y: gy + Math.sin(ang) * rad * 0.65,
        vx: 0,
        vy: -18 - Math.random() * 26,
        g: -12, drag: 0.98, life: 0, maxLife: 0.55 + Math.random() * 0.35,
        size: i % 3 === 0 ? 2 : 1,
        palette: ['#ffffff', color, '#7848b8'],
        kind: 'spark',
      });
    }
  }

  /* ---- 6. SHIELD RING (Status / Guard) ---- */
  function shieldRing(gx = W >> 1, gy = H >> 1) {
    ensureCanvas();
    rings.push({ x: gx, y: gy, r: 6, maxR: 22, life: 0, maxLife: 0.42, color: '#64d0ff', oct: true, thick: 2 });
    rings.push({ x: gx, y: gy, r: 4, maxR: 15, life: 0, maxLife: 0.32, color: '#d8f6ff', oct: true, thick: 1 });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      addPart({
        x: gx + Math.cos(ang) * 14, y: gy + Math.sin(ang) * 14,
        vx: Math.cos(ang) * 16, vy: Math.sin(ang) * 16,
        g: 0, drag: 0.9, life: 0, maxLife: 0.34,
        size: 1, palette: ['#ffffff', '#7ee4ff'], kind: 'spark',
      });
    }
  }

  /* ---- 7. CHARGE AURA (Status / Powerup) ---- */
  function chargeAura(gx = W >> 1, gy = H >> 1, color = '#66f0b0') {
    ensureCanvas();
    for (let i = 0; i < 18; i++) {
      addPart({
        x: gx + (Math.random() - 0.5) * 24,
        y: gy + 10 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 8,
        vy: -26 - Math.random() * 34,
        g: -10, drag: 0.97, life: 0, maxLife: 0.45 + Math.random() * 0.25,
        size: i % 4 === 0 ? 2 : 1,
        palette: ['#ffffff', color, '#289e76'],
        kind: 'spark',
      });
    }
    rings.push({ x: gx, y: gy, r: 16, maxR: 4, life: 0, maxLife: 0.3, color, oct: true, thick: 1 });
  }

  /* ---- 8. COIN RAIN (Items & Pickups) ---- */
  function coinRain(gx = W >> 1, gy = H >> 1) {
    ensureCanvas();
    for (let i = 0; i < 24; i++) {
      addPart({
        x: gx + (Math.random() - 0.5) * 56,
        y: Math.max(8, gy - 26 + (Math.random() - 0.5) * 18),
        vx: (Math.random() - 0.5) * 44,
        vy: -28 - Math.random() * 36,
        g: 135, drag: 0.99, life: 0, maxLife: 0.85 + Math.random() * 0.45,
        size: 3, palette: ['#fff6c2', '#f7cf54', '#c98a22'], kind: 'coin',
        phase: Math.random() * 6,
      });
    }
  }

  /* ---- 9. CONFETTI BURST (Celebration / Sticker) ---- */
  function confetti(gx = W >> 1, gy = H >> 1) {
    ensureCanvas();
    const cols = ['#ff6b8b', '#ffd166', '#66f0b0', '#6ad8ff', '#c98aff', '#fff5de'];
    for (let i = 0; i < 32; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const spd = 28 + Math.random() * 58;
      const col = cols[i % cols.length];
      addPart({
        x: gx + (Math.random() - 0.5) * 10,
        y: gy + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        g: 75, drag: 0.97, life: 0, maxLife: 0.8 + Math.random() * 0.5,
        size: 2, palette: [col, col, col], kind: 'confetti', phase: Math.random() * 6,
      });
    }
  }

  /* ---- 10. PIXEL NUKE / BOMB EXPLOSION (Combat / Combo) ---- */
  function pixelNuke(gx = W >> 1, gy = H >> 1) {
    ensureCanvas();
    const fireCols = ['#ffffff', '#ffe578', '#ff8c2c', '#e63c2e', '#4c1a24'];
    rings.push({ x: gx, y: gy, r: 4, maxR: 54, life: 0, maxLife: 0.5, color: '#ffae42', oct: false, thick: 3 });
    rings.push({ x: gx, y: gy, r: 2, maxR: 38, life: 0, maxLife: 0.38, color: '#fff3be', oct: true, thick: 2 });
    for (let i = 0; i < 54; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 16 + Math.random() * 88;
      addPart({
        x: gx + (Math.random() - 0.5) * 8,
        y: gy + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        g: i < 18 ? -20 : 65,
        drag: 0.93, life: 0, maxLife: 0.45 + Math.random() * 0.5,
        size: i < 20 ? 4 : (i < 40 ? 2 : 1),
        palette: fireCols, kind: 'flame',
      });
    }
    flash = { color: '#ffcf70', alpha: 0.34, life: 0, maxLife: 0.26 };
    if (typeof screenRecoil === 'function') screenRecoil(12, 380);
  }

  /* ---- 11. REVOLVER BLAST (Liar's Deck) ---- */
  function revolverBlast(gx = W >> 1, gy = H >> 1, lethal = true) {
    ensureCanvas();
    if (!lethal) {
      shieldRing(gx, gy);
      for (let i = 0; i < 12; i++) {
        const ang = Math.random() * Math.PI * 2;
        addPart({
          x: gx, y: gy, vx: Math.cos(ang) * 36, vy: Math.sin(ang) * 36,
          g: 60, drag: 0.92, life: 0, maxLife: 0.25,
          size: 1, palette: ['#ffffff', '#ffe494', '#7ed4ff'], kind: 'spark',
        });
      }
      return;
    }
    pixelNuke(gx, gy);
    // Spinning brass casing arc
    addPart({
      x: gx, y: gy, vx: 38, vy: -46, g: 150, drag: 0.99,
      life: 0, maxLife: 0.9, size: 2, palette: ['#ffe99c', '#d8a23c', '#8c5f18'], kind: 'coin', phase: 0,
    });
  }

  /* ---- 12. UX CLICK MICRO-GLINT ---- */
  function clickSpark(clientX, clientY) {
    ensureCanvas();
    const [gx, gy] = clientToGrid(clientX, clientY);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      addPart({
        x: gx, y: gy,
        vx: Math.cos(ang) * (16 + Math.random() * 14),
        vy: Math.sin(ang) * (16 + Math.random() * 14),
        g: 0, drag: 0.86, life: 0, maxLife: 0.2,
        size: 1, palette: ['#fff6d2', '#e8be6b'], kind: 'spark',
      });
    }
  }

  /* ---- 13. FLOATING PIXEL POPUP TEXT ---- */
  function floatText(gx, gy, text, color = '#ffe082') {
    ensureCanvas();
    popups.push({ x: gx, y: gy, text, color, life: 0, maxLife: 1.05 });
  }

  /* ---- 14. PIXEL CHECKERBOARD WIPE TRANSITION ---- */
  function pixelWipe(onMidpoint) {
    if (!ensureCanvas()) {
      if (onMidpoint) onMidpoint();
      return;
    }
    if (wipe && !wipe.swapped && wipe.onMidpoint) {
      wipe.onMidpoint();
    }
    wipe = { t: 0, dur: 0.28, swapped: false, onMidpoint };
  }

  /* ---- DISPATCH BY PROTOCOL VfxKind ---- */
  function cast(kind, gx = W >> 1, gy = H >> 1) {
    switch (kind) {
      case 'FireBurst':   fireBurst(gx, gy, 1.15); break;
      case 'Lightning':   lightning(gx, gy); break;
      case 'FrostNova':   frostNova(gx, gy, 1.1); break;
      case 'SwordSlash':  swordSlash(gx, gy, true); break;
      case 'MagicCircle': magicCircle(gx, gy); break;
      case 'CoinRain':    coinRain(gx, gy); break;
      case 'Confetti':    confetti(gx, gy); break;
      case 'PixelNuke':   pixelNuke(gx, gy); break;
      default:            confetti(gx, gy); break;
    }
  }

  function hasActiveFx() {
    return particles.length > 0 || rings.length > 0 || bolts.length > 0 ||
           slashes.length > 0 || circles.length > 0 || popups.length > 0 ||
           !!flash || !!wipe;
  }

  /* ---- INTEGER PIXEL DRAWING HELPERS ---- */
  function drawPixelCircle(cx, cy, r, color, oct, thick) {
    ctx.fillStyle = color;
    const steps = oct ? 8 : Math.max(12, Math.round(r * 3.2));
    if (oct) {
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        pts.push([(cx + Math.cos(a) * r) | 0, (cy + Math.sin(a) * r) | 0]);
      }
      for (let i = 0; i < 8; i++) {
        drawPixelLine(pts[i][0], pts[i][1], pts[(i + 1) % 8][0], pts[(i + 1) % 8][1], color, thick);
      }
    } else {
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const px = (cx + Math.cos(a) * r) | 0;
        const py = (cy + Math.sin(a) * r) | 0;
        ctx.fillRect(px, py, thick, thick);
      }
    }
  }

  function drawPixelLine(x0, y0, x1, y1, color, size = 1) {
    ctx.fillStyle = color;
    let x = x0 | 0, y = y0 | 0;
    const ex = x1 | 0, ey = y1 | 0;
    let dx = Math.abs(ex - x), dy = Math.abs(ey - y);
    const sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx - dy;
    let guard = 0;
    while (guard++ < 400) {
      ctx.fillRect(x, y, size, size);
      if (x === ex && y === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx)  { err += dx; y += sy; }
    }
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (!canvas || !ctx) return;
    // Strict 60 FPS ceiling (caps 120Hz/144Hz/240Hz monitors cleanly at 60 FPS).
    if (now - lastT < 15.8) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    const active = hasActiveFx();
    if (!active) {
      idleAccum += dt;
      if (idleAccum < 0.09) return; // ~11 FPS ambient dust when idle -> ultra low CPU!
      const idt = idleAccum;
      idleAccum = 0;
      ctx.clearRect(0, 0, W, H);
      renderAmbient(idt, now / 1000);
      return;
    }

    ctx.clearRect(0, 0, W, H);
    renderAmbient(dt, now / 1000);

    // 1. Magic Circles
    for (let i = circles.length - 1; i >= 0; i--) {
      const c = circles[i];
      c.life += dt;
      if (c.life >= c.maxLife) { circles.splice(i, 1); continue; }
      const p = c.life / c.maxLife;
      const alpha = p < 0.2 ? p / 0.2 : (1 - p) / 0.8;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const rot = c.life * 2.8;
      const rad = c.r * (0.65 + 0.35 * Math.min(1, p * 4));
      const pts1 = [], pts2 = [];
      for (let k = 0; k < 6; k++) {
        const a1 = rot + (k / 6) * Math.PI * 2;
        const a2 = -rot * 1.4 + (k / 6) * Math.PI * 2;
        pts1.push([(c.x + Math.cos(a1) * rad) | 0, (c.y + Math.sin(a1) * rad * 0.65) | 0]);
        pts2.push([(c.x + Math.cos(a2) * rad * 0.62) | 0, (c.y + Math.sin(a2) * rad * 0.42) | 0]);
      }
      for (let k = 0; k < 6; k++) {
        drawPixelLine(pts1[k][0], pts1[k][1], pts1[(k + 1) % 6][0], pts1[(k + 1) % 6][1], c.color, 1);
        drawPixelLine(pts2[k][0], pts2[k][1], pts2[(k + 2) % 6][0], pts2[(k + 2) % 6][1], '#ffffff', 1);
      }
      ctx.globalAlpha = 1;
    }

    // 2. Rings / Shockwaves
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.life += dt;
      if (rg.life >= rg.maxLife) { rings.splice(i, 1); continue; }
      const p = rg.life / rg.maxLife;
      const ease = 1 - Math.pow(1 - p, 2);
      const rad = rg.r + (rg.maxR - rg.r) * ease;
      ctx.globalAlpha = Math.max(0, 1 - p);
      drawPixelCircle(rg.x, rg.y, rad, rg.color, rg.oct, rg.thick);
      ctx.globalAlpha = 1;
    }

    // 3. Lightning Bolts
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.life += dt;
      if (b.life >= b.maxLife) { bolts.splice(i, 1); continue; }
      const p = b.life / b.maxLife;
      ctx.globalAlpha = 1 - p;
      for (let k = 0; k < b.pts.length - 1; k++) {
        drawPixelLine(b.pts[k][0], b.pts[k][1], b.pts[k + 1][0], b.pts[k + 1][1], '#42ccff', 3);
        drawPixelLine(b.pts[k][0], b.pts[k][1], b.pts[k + 1][0], b.pts[k + 1][1], '#ffffff', 1);
      }
      for (let k = 0; k < b.branch.length - 1; k++) {
        drawPixelLine(b.branch[k][0], b.branch[k][1], b.branch[k + 1][0], b.branch[k + 1][1], '#8ef0ff', 1);
      }
      ctx.globalAlpha = 1;
    }

    // 4. Sword Slashes
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.life += dt;
      if (s.life < 0) continue;
      if (s.life >= s.maxLife) { slashes.splice(i, 1); continue; }
      const p = s.life / s.maxLife;
      const half = s.len * (0.4 + 0.6 * Math.min(1, p * 3));
      const x0 = (s.x - Math.cos(s.angle) * half) | 0;
      const y0 = (s.y - Math.sin(s.angle) * half) | 0;
      const x1 = (s.x + Math.cos(s.angle) * half) | 0;
      const y1 = (s.y + Math.sin(s.angle) * half) | 0;
      ctx.globalAlpha = 1 - p;
      drawPixelLine(x0, y0, x1, y1, s.color, p < 0.35 ? 3 : 2);
      drawPixelLine(x0, y0, x1, y1, '#ffffff', 1);
      ctx.globalAlpha = 1;
    }

    // 5. Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) { particles.splice(i, 1); continue; }
      const p = pt.life / pt.maxLife;
      pt.vx *= pt.drag;
      pt.vy = pt.vy * pt.drag + pt.g * dt;
      if (pt.kind === 'confetti') {
        pt.x += (pt.vx + Math.sin(pt.life * 9 + pt.phase) * 14) * dt;
      } else {
        pt.x += pt.vx * dt;
      }
      pt.y += pt.vy * dt;
      if (pt.kind === 'coin' && pt.y > H - 6) {
        pt.y = H - 6;
        pt.vy = -Math.abs(pt.vy) * 0.45;
      }
      const cIdx = Math.min(pt.palette.length - 1, Math.floor(p * pt.palette.length));
      ctx.fillStyle = pt.palette[cIdx];
      ctx.globalAlpha = p > 0.72 ? (1 - p) / 0.28 : 1;
      const px = pt.x | 0, py = pt.y | 0;
      if (pt.kind === 'coin') {
        const spinW = Math.max(1, Math.round(Math.abs(Math.cos(pt.life * 14 + pt.phase)) * 3));
        ctx.fillRect(px, py, spinW, 3);
      } else if (pt.kind === 'ice') {
        ctx.fillRect(px, py - 1, 1, 3);
        ctx.fillRect(px - 1, py, 3, 1);
      } else {
        const sz = pt.kind === 'flame' ? Math.max(1, Math.round(pt.size * (1 - p * 0.65))) : pt.size;
        ctx.fillRect(px, py, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    // 6. Floating Pixel Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life += dt;
      if (pp.life >= pp.maxLife) { popups.splice(i, 1); continue; }
      const p = pp.life / pp.maxLife;
      const py = (pp.y - p * 22) | 0;
      const px = pp.x | 0;
      ctx.globalAlpha = p > 0.65 ? (1 - p) / 0.35 : 1;
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#120d15';
      ctx.fillText(pp.text, px + 1, py + 1);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, px, py);
      ctx.globalAlpha = 1;
    }

    // 7. Screen Flash
    if (flash) {
      flash.life += dt;
      if (flash.life >= flash.maxLife) {
        flash = null;
      } else {
        ctx.globalAlpha = flash.alpha * (1 - flash.life / flash.maxLife);
        ctx.fillStyle = flash.color;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    }

    // 8. Pixel Checkerboard / Diagonal Wipe Transition
    if (wipe) {
      wipe.t += dt;
      const half = wipe.dur * 0.5;
      if (!wipe.swapped && wipe.t >= half) {
        wipe.swapped = true;
        if (wipe.onMidpoint) wipe.onMidpoint();
      }
      if (wipe.t >= wipe.dur) {
        wipe = null;
      } else {
        const cell = 14;
        const cols = Math.ceil(W / cell);
        const rows = Math.ceil(H / cell);
        const phase = wipe.t < half ? (wipe.t / half) : (1 - (wipe.t - half) / half);
        ctx.fillStyle = '#110d14';
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const diag = (c / cols + r / rows) * 0.5;
            const local = Math.max(0, Math.min(1, (phase * 1.55) - diag * 0.55));
            const sz = Math.ceil(local * cell);
            if (sz > 0) {
              const off = (cell - sz) >> 1;
              ctx.fillRect(c * cell + off, r * cell + off, sz, sz);
            }
          }
        }
      }
    }
  }

  function renderAmbient(dt, t) {
    for (const a of ambient) {
      a.x += (a.vx + Math.sin(t * 1.4 + a.phase) * 2.2) * dt;
      a.y += a.vy * dt;
      if (a.y < -2) { a.y = H + 1; a.x = Math.random() * W; }
      if (a.x < 0) a.x = W - 1;
      if (a.x >= W) a.x = 0;
      const flicker = 0.25 + 0.35 * Math.abs(Math.sin(t * 2.2 + a.phase));
      ctx.globalAlpha = a.ember ? flicker * 0.85 : flicker * 0.42;
      ctx.fillStyle = a.ember ? '#f5a94a' : '#ecd9b5';
      ctx.fillRect(a.x | 0, a.y | 0, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  return {
    W, H, SCALE,
    ensureCanvas, toGrid, elementCenter, clientToGrid,
    fireBurst, lightning, frostNova, swordSlash, magicCircle,
    shieldRing, chargeAura, coinRain, confetti, pixelNuke,
    revolverBlast, clickSpark, floatText, pixelWipe, cast,
  };
})();
