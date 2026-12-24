import * as THREE from 'three';

/** Create a razor-sharp nearest-neighbor pixel-art CanvasTexture with zero blur. */
export function makePixelTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Warm honey-oak indoor arcade tavern floorboard pixel tile. */
export function createWoodFloorTex(): THREE.CanvasTexture {
  return makePixelTex(
    32,
    32,
    (ctx) => {
      const planks = ['#7d563c', '#744e36', '#865e43', '#6e4932'];
      for (let row = 0; row < 4; row++) {
        const y = row * 8;
        ctx.fillStyle = planks[row];
        ctx.fillRect(0, y, 32, 8);
        // Bright warm wood grain highlights
        ctx.fillStyle = 'rgba(255, 234, 196, 0.16)';
        ctx.fillRect(2, y + 1, 26, 1);
        ctx.fillStyle = 'rgba(28, 16, 10, 0.34)';
        ctx.fillRect(0, y + 7, 32, 1);
        // Staggered vertical plank joint + brass nail dots
        const jx = (row % 2) * 16 + 6;
        ctx.fillStyle = '#4a2e1d';
        ctx.fillRect(jx, y, 1, 8);
        ctx.fillStyle = '#362014';
        ctx.fillRect((jx + 2) % 32, y + 2, 1, 1);
        ctx.fillRect((jx + 2) % 32, y + 5, 1, 1);
      }
    },
    11,
    6,
  );
}

/** Cozy bright indoor arcade stone brick + warm cedar wainscoting wall texture. */
export function createStoneWallTex(): THREE.CanvasTexture {
  return makePixelTex(
    64,
    32,
    (ctx) => {
      // Upper warm slate stone bricks
      ctx.fillStyle = '#40364c';
      ctx.fillRect(0, 0, 64, 20);
      const stones = ['#574a66', '#4e425c', '#615372', '#493e56'];
      for (let r = 0; r < 4; r++) {
        const y = r * 5;
        const off = (r % 2) * 8;
        for (let c = 0; c < 5; c++) {
          const x = (c * 16 + off) % 64;
          ctx.fillStyle = stones[(r * 3 + c) % stones.length];
          ctx.fillRect(x, y, 15, 4);
          ctx.fillStyle = 'rgba(255,240,215,0.12)';
          ctx.fillRect(x, y, 15, 1);
        }
      }
      // Lower warm cedar wood wainscoting
      ctx.fillStyle = '#8c5e3c';
      ctx.fillRect(0, 20, 64, 2);
      ctx.fillStyle = '#69442b';
      ctx.fillRect(0, 22, 64, 10);
      for (let x = 0; x < 64; x += 8) {
        ctx.fillStyle = '#4a2d1b';
        ctx.fillRect(x, 22, 1, 10);
        ctx.fillStyle = 'rgba(255,224,180,0.14)';
        ctx.fillRect(x + 1, 22, 1, 10);
      }
    },
    6,
    1,
  );
}

/** Vibrant crimson & gold woven centerpiece tavern rug. */
export function createTavernRugTex(): THREE.CanvasTexture {
  return makePixelTex(64, 40, (ctx, w, h) => {
    ctx.fillStyle = '#9c2c3f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5cb62';
    ctx.lineWidth = 2;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.strokeStyle = '#c43e52';
    ctx.strokeRect(6, 6, w - 12, h - 12);
    // Pixel diamond centerpiece
    ctx.fillStyle = '#f7d576';
    for (let dy = -7; dy <= 7; dy++) {
      const sp = 7 - Math.abs(dy);
      ctx.fillRect(w / 2 - sp, h / 2 + dy, sp * 2, 1);
    }
    ctx.fillStyle = '#b53449';
    for (let dy = -4; dy <= 4; dy++) {
      const sp = 4 - Math.abs(dy);
      ctx.fillRect(w / 2 - sp, h / 2 + dy, sp * 2, 1);
    }
    // Corner tassels
    ctx.fillStyle = '#ffe28e';
    for (let x = 2; x < w - 2; x += 4) {
      ctx.fillRect(x, 0, 2, 2);
      ctx.fillRect(x, h - 2, 2, 2);
    }
  });
}

/** Crisp pixel felt surface for Liar's Deck / Doudizhu tables. */
export function createTableFeltTex(base: string, rim: string, gold: string): THREE.CanvasTexture {
  return makePixelTex(48, 48, (ctx, w, h) => {
    ctx.fillStyle = '#7a5034';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9c6a48';
    ctx.fillRect(1, 1, w - 2, 2);
    ctx.fillStyle = base;
    ctx.fillRect(4, 4, w - 8, h - 8);
    // Subtle dither grain
    ctx.fillStyle = rim;
    for (let y = 5; y < h - 5; y += 2) {
      for (let x = 5 + (y % 4 === 1 ? 0 : 1); x < w - 5; x += 3) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(6.5, 6.5, w - 13, h - 13);
  });
}

/** Glowing retro pixel arcade cabinet front texture. */
export function createArcadeTex(accent: string, mode: 'duel' | 'danmaku'): THREE.CanvasTexture {
  return makePixelTex(32, 48, (ctx) => {
    // Cabinet dark wood/metal body
    ctx.fillStyle = '#1b1524';
    ctx.fillRect(0, 0, 32, 48);
    ctx.fillStyle = accent;
    ctx.fillRect(2, 2, 28, 6); // Marquee header
    ctx.fillStyle = '#fff5d6';
    ctx.fillRect(5, 4, 22, 2);
    // CRT Screen bezel
    ctx.fillStyle = '#0c0910';
    ctx.fillRect(3, 10, 26, 18);
    ctx.fillStyle = mode === 'duel' ? '#241838' : '#102430';
    ctx.fillRect(4, 11, 24, 16);
    if (mode === 'duel') {
      // Mini fighting pixel figures + clash spark
      ctx.fillStyle = '#ff6d59';
      ctx.fillRect(7, 17, 5, 7);
      ctx.fillStyle = '#85d6ff';
      ctx.fillRect(20, 17, 5, 7);
      ctx.fillStyle = '#ffe585';
      ctx.fillRect(14, 18, 4, 3);
    } else {
      // Spiral danmaku bullets preview
      const cols = ['#7ef4ff', '#ff74a4', '#ffe578'];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rx = 16 + Math.round(Math.cos(a) * 6);
        const ry = 19 + Math.round(Math.sin(a) * 5);
        ctx.fillStyle = cols[i % 3];
        ctx.fillRect(rx, ry, 2, 2);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(15, 18, 2, 2);
    }
    // Control deck & joystick
    ctx.fillStyle = '#332842';
    ctx.fillRect(2, 30, 28, 5);
    ctx.fillStyle = '#ff5757';
    ctx.fillRect(7, 31, 3, 3);
    ctx.fillStyle = '#ffd562';
    ctx.fillRect(18, 32, 2, 2);
    ctx.fillStyle = '#5ee6a0';
    ctx.fillRect(22, 32, 2, 2);
    // Coin slot
    ctx.fillStyle = '#2a2136';
    ctx.fillRect(10, 38, 12, 7);
    ctx.fillStyle = accent;
    ctx.fillRect(13, 40, 2, 3);
    ctx.fillRect(17, 40, 2, 3);
  });
}

/** Cozy stone hearth fireplace texture (animated via frame 0/1). */
export function createFireplaceTex(frame: number): THREE.CanvasTexture {
  return makePixelTex(48, 36, (ctx) => {
    // Stone mantle
    ctx.fillStyle = '#3c3442';
    ctx.fillRect(0, 0, 48, 36);
    ctx.fillStyle = '#5c402c';
    ctx.fillRect(0, 2, 48, 5); // Timber shelf
    ctx.fillStyle = '#2a2330';
    for (let y = 8; y < 36; y += 6) {
      ctx.fillRect(0, y, 48, 1);
    }
    // Firebox cavity
    ctx.fillStyle = '#120b10';
    ctx.fillRect(10, 12, 28, 24);
    // Logs
    ctx.fillStyle = '#5a321e';
    ctx.fillRect(14, 30, 20, 4);
    // Roaring pixel flames
    const shift = frame === 0 ? 0 : 1;
    ctx.fillStyle = '#d93829';
    ctx.fillRect(14, 20 - shift, 20, 11 + shift);
    ctx.fillStyle = '#ff8c2c';
    ctx.fillRect(16 + shift, 17, 16 - shift, 13);
    ctx.fillStyle = '#ffd85c';
    ctx.fillRect(19, 21 - shift, 10, 9);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(22 - shift, 25, 4, 5);
  });
}

/** Floating crisp pixel emblem sprite (revolver, joker cards, trophy board, mirror). */
export function createFloatingPropTex(kind: 'revolver' | 'jokers' | 'board' | 'mirror'): THREE.CanvasTexture {
  return makePixelTex(32, 32, (ctx) => {
    if (kind === 'revolver') {
      ctx.fillStyle = '#140f17';
      ctx.fillRect(7, 7, 18, 18);
      ctx.fillStyle = '#5a6375';
      ctx.fillRect(8, 8, 16, 16);
      ctx.fillStyle = '#9aa6ba';
      ctx.fillRect(9, 9, 14, 2);
      // 6 brass chambers
      const pts = [[16,11],[20,13],[20,18],[16,20],[12,18],[12,13]];
      pts.forEach(([x, y], i) => {
        ctx.fillStyle = i === 0 ? '#ff5e4d' : '#f2c15a';
        ctx.fillRect(x - 1, y - 1, 3, 3);
      });
      ctx.fillStyle = '#140f17';
      ctx.fillRect(15, 15, 2, 2);
    } else if (kind === 'jokers') {
      // Big Joker card
      ctx.fillStyle = '#140f17';
      ctx.fillRect(4, 5, 13, 19);
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(5, 6, 11, 17);
      ctx.fillStyle = '#d12438';
      ctx.fillRect(7, 8, 2, 4);
      ctx.fillRect(8, 13, 5, 5);
      // Small Joker card
      ctx.fillStyle = '#140f17';
      ctx.fillRect(15, 8, 13, 19);
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(16, 9, 11, 17);
      ctx.fillStyle = '#1e7a56';
      ctx.fillRect(18, 11, 2, 4);
      ctx.fillRect(19, 16, 5, 5);
    } else if (kind === 'board') {
      ctx.fillStyle = '#5c3c28';
      ctx.fillRect(2, 4, 28, 24);
      ctx.fillStyle = '#2d2018';
      ctx.fillRect(4, 6, 24, 20);
      ctx.fillStyle = '#f2d9a0';
      ctx.fillRect(6, 8, 9, 11);
      ctx.fillStyle = '#ffd25a';
      ctx.fillRect(17, 9, 9, 7);
      ctx.fillStyle = '#d94848';
      ctx.fillRect(10, 8, 2, 2);
      ctx.fillRect(21, 9, 2, 2);
    } else {
      // Mirror
      ctx.fillStyle = '#c89b3c';
      ctx.fillRect(6, 2, 20, 28);
      ctx.fillStyle = '#6eb8d6';
      ctx.fillRect(9, 5, 14, 22);
      ctx.fillStyle = '#c9f3ff';
      ctx.fillRect(11, 7, 3, 10);
      ctx.fillRect(15, 10, 2, 6);
    }
  });
}

/** Soft dark pixel contact shadow circle underneath characters & props. */
export function createShadowTex(): THREE.CanvasTexture {
  return makePixelTex(16, 16, (ctx) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dx = (x - 7.5) / 7;
        const dy = (y - 7.5) / 5.5;
        const d = dx * dx + dy * dy;
        if (d < 0.6) {
          ctx.fillStyle = 'rgba(8, 5, 12, 0.52)';
          ctx.fillRect(x, y, 1, 1);
        } else if (d < 1.0) {
          ctx.fillStyle = 'rgba(8, 5, 12, 0.25)';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });
}

/* ============================================================================
   8 FULL-BODY ANIMATED CHIBI PIXEL ADVENTURERS (4 frames: idle0, idle1, walk0, walk1)
   ============================================================================ */
interface HeroPalette {
  head: string;
  face: string;
  ear: string;
  cloak: string;
  trim: string;
  eye: string;
}

const HERO_PALETTES: HeroPalette[] = [
  { head: '#d98236', face: '#fae6c3', ear: '#b86220', cloak: '#a82c38', trim: '#f2c15a', eye: '#140f17' }, // 0: Shiba
  { head: '#2b2638', face: '#3e364f', ear: '#574a70', cloak: '#2c5c4a', trim: '#66f0b0', eye: '#ffd954' }, // 1: Black Cat
  { head: '#f0e8da', face: '#ffffff', ear: '#d1c4b2', cloak: '#352a45', trim: '#c592ff', eye: '#ff5c5c' }, // 2: Skull/Ghost
  { head: '#50c482', face: '#7aeaa8', ear: '#349660', cloak: '#29486b', trim: '#82d8ff', eye: '#140f17' }, // 3: Slime
  { head: '#e35d3b', face: '#ffd9b8', ear: '#b33c22', cloak: '#3b2e2a', trim: '#ff9a3c', eye: '#140f17' }, // 4: Fox
  { head: '#e8c49a', face: '#f7dec0', ear: '#3a3240', cloak: '#2e3c5e', trim: '#6ad8ff', eye: '#140f17' }, // 5: Cool Shades
  { head: '#62b856', face: '#92e07c', ear: '#418a3a', cloak: '#6b3e26', trim: '#f4c752', eye: '#140f17' }, // 6: Frog
  { head: '#a87ce6', face: '#d8c2ff', ear: '#7848b8', cloak: '#21192e', trim: '#ff75a8', eye: '#ffe878' }, // 7: Arcane Mage
];

const heroCache = new Map<string, THREE.CanvasTexture>();

export function getHeroFrameTex(avatarId: number, frame: number): THREE.CanvasTexture {
  const idx = ((avatarId % HERO_PALETTES.length) + HERO_PALETTES.length) % HERO_PALETTES.length;
  const f = frame % 4;
  const key = `${idx}_${f}`;
  const hit = heroCache.get(key);
  if (hit) return hit;

  const p = HERO_PALETTES[idx];
  const tex = makePixelTex(20, 24, (ctx) => {
    const bob = f === 1 ? 1 : 0;
    const stepL = f === 2 ? -1 : f === 3 ? 1 : 0;
    const stepR = -stepL;
    const px = (x: number, y: number, w: number, h: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };

    // Ears / Hat silhouette
    px(4, 2 + bob, 3, 3, '#140f17');
    px(13, 2 + bob, 3, 3, '#140f17');
    px(5, 3 + bob, 2, 2, p.ear);
    px(13, 3 + bob, 2, 2, p.ear);

    // Head outline + fill
    px(4, 4 + bob, 12, 9, '#140f17');
    px(5, 5 + bob, 10, 7, p.head);
    px(6, 7 + bob, 8, 5, p.face);

    // Eyes / Shades
    if (idx === 5) {
      px(5, 7 + bob, 10, 3, '#140f17');
      px(6, 8 + bob, 3, 1, '#78e6ff');
      px(11, 8 + bob, 3, 1, '#78e6ff');
    } else {
      px(6, 8 + bob, 2, 2, p.eye);
      px(12, 8 + bob, 2, 2, p.eye);
      px(6, 8 + bob, 1, 1, '#ffffff');
      px(12, 8 + bob, 1, 1, '#ffffff');
    }

    // Body cloak + trim
    px(4, 13 + bob, 12, 7, '#140f17');
    px(5, 14 + bob, 10, 5, p.cloak);
    px(5, 14 + bob, 10, 1, p.trim);
    px(9, 15 + bob, 2, 4, p.trim);

    // Swinging arms
    px(3, 14 + bob + (stepL > 0 ? 1 : 0), 2, 4, '#140f17');
    px(15, 14 + bob + (stepR > 0 ? 1 : 0), 2, 4, '#140f17');

    // Boots (walk cycle)
    px(5, 20 + Math.min(0, stepL), 4, 3, '#140f17');
    px(6, 20 + Math.min(0, stepL), 2, 2, '#5c3c28');
    px(11, 20 + Math.min(0, stepR), 4, 3, '#140f17');
    px(12, 20 + Math.min(0, stepR), 2, 2, '#5c3c28');
  });

  heroCache.set(key, tex);
  return tex;
}
