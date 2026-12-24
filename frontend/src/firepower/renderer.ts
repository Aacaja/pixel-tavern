import {
  BUILDING_BY_KIND,
  ENEMY_META,
  ENTRANCE_Y,
  MODULE_BY_CODE,
  SEAT_COLORS,
  SEAT_LABELS,
  TURRET_Y,
  evalPathY,
} from './catalog';

export type GraphicsMode = 'standard' | 'lite' | 'comfort';

export interface FpRendererCallbacks {
  onAimChange: (active: boolean, x: number, y: number) => void;
  onSelectSeat?: (seatIdx: number) => void;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FxVisual {
  kind: number;
  seat: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  val: number;
  age: number;
  maxAge: number;
}

interface EnemyInterp {
  id: number;
  kind: string;
  prevX: number;
  prevY: number;
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  shield: number;
  armor: number;
  flags: number;
  carrierMod: number | null;
  hurtUntil: number;
}

interface ProjInterp {
  id: number;
  kind: number;
  seat: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  r: number;
  elem: number;
}

const FRAME_BUDGET_MS = 1000 / 60; // Strict 60 FPS ceiling

export class FirepowerCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgCanvas: HTMLCanvasElement;
  private bgDirty = true;
  private lastWallTier = 3;

  private cb: FpRendererCallbacks;
  private rafId = 0;
  private lastRafMs = 0;
  private nextFrameAt = 0;
  private disposed = false;

  // FPS meter
  private fpsAccum = 0;
  private fpsFrames = 0;
  public currentFps = 60;

  // Layout geometry (logical pixels)
  private width = 960;
  private height = 396;
  private wallW = 128;
  private gateW = 72;
  private fieldX = 128;
  private fieldY = 16;
  private fieldW = 760;
  private fieldH = 368;

  // View toggles matching 战场布局.png
  public showRoutes = true;
  public showAimLines = true;
  public showGrid = true;
  public graphicsMode: GraphicsMode = 'standard';

  // Authoritative view & 20Hz frame state
  private view: any = null;
  private frame: any = null;
  private frameReceivedAt = 0;
  private enemies = new Map<number, EnemyInterp>();
  private projs = new Map<number, ProjInterp>();
  private fxList: FxVisual[] = [];
  private particles: Particle[] = [];
  private shakeTime = 0;
  private shakeAmp = 0;

  // Local 60FPS zero-latency manual aiming
  private manualDown = false;
  private pointerFieldX = 14.0;
  private pointerFieldY = 6.0;
  private lastAimSentAt = 0;
  private mySeatIdx: number | null = null;
  private clockSec = 0;

  constructor(canvas: HTMLCanvasElement, cb: FpRendererCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.bgCanvas = document.createElement('canvas');
    this.cb = cb;

    // Pre-allocate particle pool (zero GC during intense battles!)
    for (let i = 0; i < 600; i++) {
      this.particles.push({
        active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.3, size: 2, color: '#fff',
      });
    }

    this.resize();
    this.bindEvents();
    this.startLoop();
  }

  public resize() {
    // Use clientWidth/clientHeight (untransformed layout px) so 90deg mobile portrait rotation stays crisp!
    const w = Math.max(480, Math.round(this.canvas.clientWidth || 1160));
    const h = Math.max(240, Math.round(this.canvas.clientHeight || 460));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.bgCanvas.width = w;
      this.bgCanvas.height = h;
      this.width = w;
      this.height = h;
      this.wallW = Math.round(Math.max(108, Math.min(138, w * 0.135)));
      this.gateW = Math.round(Math.max(60, Math.min(78, w * 0.075)));
      this.fieldX = this.wallW;
      this.fieldY = 18;
      this.fieldW = w - this.wallW - this.gateW;
      this.fieldH = h - 30;
      this.bgDirty = true;
    }
  }

  public setView(view: any) {
    this.view = view;
    this.mySeatIdx = typeof view?.my_seat_idx === 'number' ? view.my_seat_idx : null;
    if (view?.stage !== 'Battle') {
      this.releaseManualAim();
      if (view?.stage === 'Prep' || view?.stage === 'StarterPick') {
        this.enemies.clear();
        this.projs.clear();
        this.fxList = [];
      }
    }
    const tier = this.wallDamageTier(view?.wall_hp ?? 100);
    if (tier !== this.lastWallTier) {
      this.lastWallTier = tier;
      this.bgDirty = true;
    }
  }

  public onBattleFrame(frame: any) {
    const now = performance.now();
    const prevEnemies = this.enemies;
    const nextEnemies = new Map<number, EnemyInterp>();

    for (const e of frame.enemies || []) {
      const old = prevEnemies.get(e.id);
      const hurtUntil = old
        ? (e.hp < old.hp - 0.01 ? now + 1500 : old.hurtUntil)
        : 0;
      nextEnemies.set(e.id, {
        id: e.id,
        kind: e.kind,
        prevX: old ? old.x : e.x,
        prevY: old ? old.y : e.y,
        x: e.x,
        y: e.y,
        r: e.r,
        hp: e.hp,
        maxHp: e.max_hp,
        shield: e.shield,
        armor: e.armor,
        flags: e.flags,
        carrierMod: e.carrier_mod ?? null,
        hurtUntil,
      });
    }
    this.enemies = nextEnemies;

    const nextProjs = new Map<number, ProjInterp>();
    for (const p of frame.projs || []) {
      nextProjs.set(p.id, {
        id: p.id,
        kind: p.kind,
        seat: p.seat,
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy,
        tx: p.tx || 0,
        ty: p.ty || 0,
        r: p.r || 0.14,
        elem: p.elem || 0,
      });
    }
    this.projs = nextProjs;

    // Push transient FX events
    const maxP = this.graphicsMode === 'lite' ? 160 : 600;
    for (const ev of frame.fx || []) {
      const maxAge = ev.kind === 14 ? 0.12 : ev.kind === 10 || ev.kind === 11 ? 0.9 : ev.kind === 4 || ev.kind === 6 || ev.kind === 8 ? 0.36 : 0.24;
      this.fxList.push({
        kind: ev.kind,
        seat: ev.seat,
        x1: ev.x1,
        y1: ev.y1,
        x2: ev.x2,
        y2: ev.y2,
        val: ev.val,
        age: 0,
        maxAge,
      });
      if (ev.kind === 4 || ev.kind === 6 || ev.kind === 8) {
        this.spawnBurst(ev.x1, ev.y1, ev.kind === 4 ? '#ff7c3b' : '#ffd166', this.graphicsMode === 'lite' ? 6 : 16, maxP);
        if (this.graphicsMode !== 'comfort' && ev.kind !== 5) {
          this.shakeTime = Math.max(this.shakeTime, 0.12);
          this.shakeAmp = Math.max(this.shakeAmp, ev.kind === 4 ? 3.5 : 2.5);
        }
      } else if (ev.kind === 7) {
        this.spawnBurst(ev.x1, ev.y1, '#d99b26', this.graphicsMode === 'lite' ? 5 : 12, maxP);
      } else if (ev.kind === 9) {
        this.spawnBurst(0.3, ev.y1, '#ff4757', 12, maxP);
        if (this.graphicsMode !== 'comfort') {
          this.shakeTime = 0.22;
          this.shakeAmp = 5.0;
        }
      }
    }

    const tier = this.wallDamageTier(frame.wall_hp ?? 100);
    if (tier !== this.lastWallTier) {
      this.lastWallTier = tier;
      this.bgDirty = true;
    }

    this.frame = frame;
    this.frameReceivedAt = now;
  }

  private wallDamageTier(hp: number): number {
    if (hp > 60) return 3;
    if (hp > 30) return 2;
    if (hp > 10) return 1;
    return 0;
  }

  private spawnBurst(fx: number, fy: number, color: string, count: number, maxBudget: number) {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && i < maxBudget && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 4.5;
        p.active = true;
        p.x = fx;
        p.y = fy;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.life = 0;
        p.maxLife = 0.18 + Math.random() * 0.24;
        p.size = 2 + Math.floor(Math.random() * 3);
        p.color = color;
        spawned++;
      }
    }
  }

  private fieldToPxX(fx: number): number {
    return this.fieldX + (fx / 24.0) * this.fieldW;
  }

  private fieldToPxY(fy: number): number {
    return this.fieldY + (fy / 12.0) * this.fieldH;
  }

  private clientToField(clientX: number, clientY: number): { inField: boolean; fx: number; fy: number; seatClicked: number | null } {
    const rect = this.canvas.getBoundingClientRect();
    const isRotated90 = rect.height > rect.width && this.width > this.height;
    let px: number;
    let py: number;
    if (isRotated90) {
      // Stage is rotated 90deg clockwise on portrait phones
      const u = (clientY - rect.top) / Math.max(1, rect.height);
      const v = 1 - (clientX - rect.left) / Math.max(1, rect.width);
      px = u * this.width;
      py = v * this.height;
    } else {
      const scaleX = this.width / Math.max(1, rect.width);
      const scaleY = this.height / Math.max(1, rect.height);
      px = (clientX - rect.left) * scaleX;
      py = (clientY - rect.top) * scaleY;
    }

    if (px < this.wallW && py >= this.fieldY && py <= this.fieldY + this.fieldH) {
      const bayIdx = Math.floor(((py - this.fieldY) / this.fieldH) * 4);
      return { inField: false, fx: 0, fy: 6, seatClicked: Math.max(0, Math.min(3, bayIdx)) };
    }

    const inField = px >= this.fieldX && px <= this.fieldX + this.fieldW && py >= this.fieldY && py <= this.fieldY + this.fieldH;
    const fx = Math.max(0, Math.min(24, ((px - this.fieldX) / this.fieldW) * 24));
    const fy = Math.max(0, Math.min(12, ((py - this.fieldY) / this.fieldH) * 12));
    return { inField, fx, fy, seatClicked: null };
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const hit = this.clientToField(e.clientX, e.clientY);
    if (hit.seatClicked !== null) {
      this.cb.onSelectSeat?.(hit.seatClicked);
      return;
    }
    if (!hit.inField || this.view?.stage !== 'Battle' || this.mySeatIdx === null) return;
    this.manualDown = true;
    this.pointerFieldX = hit.fx;
    this.pointerFieldY = hit.fy;
    this.canvas.setPointerCapture?.(e.pointerId);
    this.cb.onAimChange(true, hit.fx, hit.fy);
    this.lastAimSentAt = performance.now();
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.manualDown) return;
    const hit = this.clientToField(e.clientX, e.clientY);
    if (!hit.inField) {
      this.releaseManualAim();
      return;
    }
    this.pointerFieldX = hit.fx;
    this.pointerFieldY = hit.fy;
  };

  private onPointerUp = () => {
    this.releaseManualAim();
  };

  private onBlur = () => {
    this.releaseManualAim();
  };

  public releaseManualAim() {
    if (!this.manualDown) return;
    this.manualDown = false;
    this.cb.onAimChange(false, this.pointerFieldX, this.pointerFieldY);
  }

  private bindEvents() {
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = () => {
    this.resize();
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.releaseManualAim();
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.handleResize);
  }

  private startLoop() {
    this.lastRafMs = performance.now();
    this.nextFrameAt = this.lastRafMs;
    const tick = (now: number) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      // Phase-locked 60 FPS ceiling: zero dropped frames on 60Hz, clean 60 FPS cap on 120/144/240Hz
      if (now < this.nextFrameAt - 2.5) return;
      const deltaMs = now - this.lastRafMs;
      this.nextFrameAt = Math.max(now, this.nextFrameAt + FRAME_BUDGET_MS);
      const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
      this.lastRafMs = now;
      this.clockSec += dt;

      // FPS counter
      this.fpsAccum += deltaMs;
      this.fpsFrames++;
      if (this.fpsAccum >= 500) {
        this.currentFps = Math.min(60, Math.round((this.fpsFrames * 1000) / this.fpsAccum));
        this.fpsAccum = 0;
        this.fpsFrames = 0;
      }

      // 20Hz keepalive aim reporting while holding LMB (v0.13 Section 07)
      if (this.manualDown && now - this.lastAimSentAt >= 48) {
        this.cb.onAimChange(true, this.pointerFieldX, this.pointerFieldY);
        this.lastAimSentAt = now;
      }

      this.updateFx(dt);
      this.render(now);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private updateFx(dt: number) {
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    for (let i = this.fxList.length - 1; i >= 0; i--) {
      this.fxList[i].age += dt;
      if (this.fxList[i].age >= this.fxList[i].maxAge) {
        this.fxList.splice(i, 1);
      }
    }
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
    }
  }

  private rebuildStaticBackground() {
    this.bgDirty = false;
    const g = this.bgCanvas.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    const W = this.width;
    const H = this.height;

    // Outer frame dark slate
    g.fillStyle = '#0d151d';
    g.fillRect(0, 0, W, H);

    // Top scale ruler strip (4格 / 8格 / 12格 / 16格 / 20格)
    g.fillStyle = '#121c26';
    g.fillRect(0, 0, W, this.fieldY);
    g.fillStyle = '#8fa4b8';
    g.font = '10px "Fusion Pixel", monospace';
    g.textAlign = 'center';
    g.fillText('共享城墙', this.wallW / 2, 12);
    g.fillText('入侵侧', W - this.gateW / 2, 12);
    for (const mark of [4, 8, 12, 16, 20]) {
      const mx = this.fieldToPxX(mark);
      g.fillStyle = '#5c7285';
      g.fillText(`${mark}格`, mx, 12);
    }

    // Muted pixel meadow (24 x 12) matching 战场布局.png
    const cellW = this.fieldW / 24;
    const cellH = this.fieldH / 12;
    for (let gx = 0; gx < 24; gx++) {
      for (let gy = 0; gy < 12; gy++) {
        const checker = (gx + gy) % 2 === 0;
        g.fillStyle = checker ? '#1d3930' : '#1f3d33';
        g.fillRect(
          Math.floor(this.fieldX + gx * cellW),
          Math.floor(this.fieldY + gy * cellH),
          Math.ceil(cellW),
          Math.ceil(cellH),
        );
      }
    }

    // Pixel grass tufts along top & bottom meadow borders
    g.fillStyle = '#3b664f';
    for (let i = 0; i < 42; i++) {
      const gx = this.fieldX + ((i * 53) % Math.max(10, Math.floor(this.fieldW - 8)));
      const gy = i % 2 === 0 ? this.fieldY + 4 + (i % 5) * 2 : this.fieldY + this.fieldH - 12 + (i % 4) * 2;
      g.fillRect(gx, gy, 2, 5);
      g.fillRect(gx + 3, gy + 2, 2, 3);
      g.fillRect(gx - 2, gy + 2, 2, 3);
    }

    // Left steel fortress wall background
    g.fillStyle = '#151e28';
    g.fillRect(0, this.fieldY, this.wallW, this.fieldH);
    // Right border of wall: riveted steel beam with hazard stripes
    g.fillStyle = '#2d3a48';
    g.fillRect(this.wallW - 8, this.fieldY, 8, this.fieldH);
    for (let y = this.fieldY; y < this.fieldY + this.fieldH; y += 12) {
      g.fillStyle = (Math.floor(y / 12) % 2 === 0) ? '#c89b3c' : '#252b34';
      g.fillRect(this.wallW - 4, y, 4, 8);
    }
    // Wall damage cracks based on HP tier
    if (this.lastWallTier < 3) {
      g.strokeStyle = this.lastWallTier === 0 ? '#ff4757' : '#e07a5f';
      g.lineWidth = 2;
      const cracks = 3 - this.lastWallTier;
      for (let c = 0; c < cracks * 3; c++) {
        const cy = this.fieldY + 24 + c * 36;
        g.beginPath();
        g.moveTo(this.wallW - 8, cy);
        g.lineTo(this.wallW - 22, cy + 8);
        g.lineTo(this.wallW - 14, cy + 18);
        g.stroke();
      }
    }

    // Right invasion gate panel (上口 / 中口 / 下口)
    const gx0 = this.fieldX + this.fieldW;
    g.fillStyle = '#141c25';
    g.fillRect(gx0, this.fieldY, this.gateW, this.fieldH);
    const gateLabels = ['上口', '中口', '下口'];
    for (let i = 0; i < 3; i++) {
      const cy = this.fieldToPxY(ENTRANCE_Y[i]);
      const gh = this.fieldH * 0.27;
      g.fillStyle = '#2e201e';
      g.fillRect(gx0 + 6, cy - gh / 2, this.gateW - 10, gh);
      g.strokeStyle = '#75463b';
      g.lineWidth = 2;
      g.strokeRect(gx0 + 6, cy - gh / 2, this.gateW - 10, gh);
      // Rivets
      g.fillStyle = '#8b5e4c';
      g.fillRect(gx0 + 10, cy - gh / 2 + 4, 3, 3);
      g.fillRect(gx0 + this.gateW - 11, cy - gh / 2 + 4, 3, 3);
      g.fillStyle = '#d9b99b';
      g.font = 'bold 12px "Fusion Pixel", monospace';
      g.textAlign = 'center';
      g.fillText(gateLabels[i], gx0 + this.gateW / 2 + 1, cy + 4);
    }

    // Bottom thin status line
    g.fillStyle = '#0f1821';
    g.fillRect(0, this.fieldY + this.fieldH, W, H - (this.fieldY + this.fieldH));
  }

  private render(now: number) {
    if (this.bgDirty) this.rebuildStaticBackground();
    const g = this.ctx;
    g.save();

    if (this.shakeTime > 0 && this.graphicsMode !== 'comfort') {
      const ox = (Math.random() - 0.5) * 2 * this.shakeAmp;
      const oy = (Math.random() - 0.5) * 2 * this.shakeAmp;
      g.translate(Math.round(ox), Math.round(oy));
    }

    // 1. Static cached plains, wall, and gates
    g.drawImage(this.bgCanvas, 0, 0);

    // 2. Optional crisp tactical grid
    if (this.showGrid) {
      g.strokeStyle = 'rgba(130, 190, 165, 0.08)';
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 1; x < 24; x++) {
        const px = Math.round(this.fieldToPxX(x)) + 0.5;
        g.moveTo(px, this.fieldY);
        g.lineTo(px, this.fieldY + this.fieldH);
      }
      for (let y = 1; y < 12; y++) {
        const py = Math.round(this.fieldToPxY(y)) + 0.5;
        g.moveTo(this.fieldX, py);
        g.lineTo(this.fieldX + this.fieldW, py);
      }
      g.stroke();
    }

    // 3. Dashed cubic route preview lines
    if (this.showRoutes && this.view?.current_intel?.path_previews) {
      this.drawRoutePreviews(g, this.view.current_intel.path_previews);
    }

    // 4. Right entrance warning lights
    const warnBits = this.frame?.entrance_warn ?? 0;
    if (warnBits > 0) {
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(this.clockSec * 9));
      const gx0 = this.fieldX + this.fieldW;
      for (let i = 0; i < 3; i++) {
        if ((warnBits & (1 << i)) !== 0) {
          const cy = this.fieldToPxY(ENTRANCE_Y[i]);
          g.fillStyle = `rgba(255, 196, 61, ${pulse.toFixed(2)})`;
          g.fillRect(gx0 - 4, cy - 22, 8, 44);
        }
      }
    }

    // 5. Ground FX (residue zones & wind push bands)
    for (const fx of this.fxList) {
      if (fx.kind === 14) {
        const px = this.fieldToPxX(fx.x1);
        const py = this.fieldToPxY(fx.y1);
        const rx = (fx.x2 / 24) * this.fieldW;
        const ry = (fx.x2 / 12) * this.fieldH;
        g.fillStyle = fx.val < 1.5 ? 'rgba(218, 152, 42, 0.22)' : 'rgba(69, 202, 255, 0.20)';
        g.beginPath();
        g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      } else if (fx.kind === 10) {
        const alpha = (1 - fx.age / fx.maxAge) * 0.35;
        g.fillStyle = `rgba(255, 165, 64, ${alpha.toFixed(2)})`;
        g.fillRect(this.fieldX, this.fieldY, this.fieldW, this.fieldH);
      }
    }

    // 6. Left 4 Turret Bays (matching 战场布局.png!)
    this.drawTurretBays(g);

    // 7. Interpolated 60 FPS Enemies
    const interpAlpha = Math.max(0, Math.min(1, (now - this.frameReceivedAt) / 50));
    const extrapDt = Math.max(0, Math.min(0.06, (now - this.frameReceivedAt) / 1000));
    this.drawEnemies(g, interpAlpha, now);

    // 8. Interpolated 60 FPS Projectiles & Lob target rings
    this.drawProjectiles(g, extrapDt);

    // 9. Beams, Explosions, Lightning Chains & Particles
    this.drawForegroundFx(g);
    this.drawParticles(g);

    // 10. Aiming guidelines & Zero-Latency Manual Crosshair
    this.drawAimOverlays(g);

    // 11. Subtle FPS & Stage tag bottom-right inside canvas
    g.fillStyle = '#6f8599';
    g.font = '10px "Fusion Pixel", monospace';
    g.textAlign = 'right';
    const stageTag = this.view?.stage === 'Battle' ? `${this.currentFps} FPS · 20Hz同步` : `${this.currentFps} FPS · 整备预览`;
    g.fillText(stageTag, this.fieldX + this.fieldW - 6, this.fieldY + this.fieldH + 11);

    g.restore();
  }

  private drawRoutePreviews(g: CanvasRenderingContext2D, previews: [number, number][]) {
    g.save();
    g.strokeStyle = 'rgba(215, 195, 130, 0.32)';
    g.lineWidth = 1.5;
    g.setLineDash([6, 6]);
    for (const [ent, endY] of previews) {
      const sy = ENTRANCE_Y[Math.min(2, ent)];
      g.beginPath();
      for (let step = 0; step <= 24; step++) {
        const fx = 24 - step;
        const fy = evalPathY(fx, sy, endY);
        const px = this.fieldToPxX(fx);
        const py = this.fieldToPxY(fy);
        if (step === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
    }
    g.restore();
  }

  private drawTurretBays(g: CanvasRenderingContext2D) {
    const seats: any[] = this.view?.seats || [];
    const rtList: any[] = this.frame?.turrets || [];
    const bayH = this.fieldH / 4;

    for (let i = 0; i < 4; i++) {
      const s = seats[i];
      const rt = rtList.find((t: any) => t.seat === i);
      const col = SEAT_COLORS[i];
      const y0 = this.fieldY + i * bayH + 3;
      const h = bayH - 6;
      const x0 = 5;
      const w = this.wallW - 16;
      const isMe = this.mySeatIdx === i;

      // Bay plate
      g.fillStyle = isMe ? '#172830' : '#121b24';
      g.fillRect(x0, y0, w, h);
      g.strokeStyle = isMe ? col : '#2f4152';
      g.lineWidth = isMe ? 2 : 1;
      g.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);

      // Header: Seat label + name + primary turret name
      g.fillStyle = col;
      g.font = 'bold 11px "Fusion Pixel", monospace';
      g.textAlign = 'left';
      const label = s ? `${SEAT_LABELS[i]}·${isMe ? '我' : s.name.slice(0, 4)}` : `${SEAT_LABELS[i]}`;
      g.fillText(label, x0 + 5, y0 + 13);

      // Find first visual weapon for main turret art + next 2 mini weapons
      const deck: any[] = s?.deck || [];
      const visWeapons = deck.filter((b: any) => BUILDING_BY_KIND[b.kind]?.isVisualTurret);
      const mainKind = visWeapons[0]?.kind || 'MachineGun';
      const mainMeta = BUILDING_BY_KIND[mainKind];

      g.fillStyle = '#9bb0c2';
      g.font = '10px "Fusion Pixel", monospace';
      g.textAlign = 'right';
      g.fillText(mainMeta ? mainMeta.name.slice(0, 4) : '', x0 + w - 4, y0 + 13);

      // Pixel turret gun sprite at right of bay (rotating toward aimAngle!)
      const tx = x0 + w - 26;
      const ty = y0 + h * 0.54;
      let aimAngle = rt ? rt.aim_angle : 0;
      if (isMe && this.manualDown) {
        aimAngle = Math.atan2(this.pointerFieldY - TURRET_Y[i], Math.max(0.1, this.pointerFieldX));
      }
      // Base mount
      g.fillStyle = '#2d3b49';
      g.fillRect(tx - 14, ty - 11, 22, 22);
      g.strokeStyle = col;
      g.lineWidth = 1;
      g.strokeRect(tx - 14, ty - 11, 22, 22);
      // Rotating barrel
      g.save();
      g.translate(tx, ty);
      g.rotate(aimAngle);
      g.fillStyle = mainMeta?.color || col;
      g.fillRect(0, -4, 19, 8);
      g.fillStyle = '#dce8f2';
      g.fillRect(14, -2, 6, 4);
      g.restore();

      // Side 2 mini weapon badges
      for (let m = 1; m <= 2; m++) {
        const sub = visWeapons[m];
        const mx = x0 + 6;
        const my = y0 + 21 + (m - 1) * 18;
        g.fillStyle = '#1b2733';
        g.fillRect(mx, my, 24, 14);
        if (sub) {
          const sm = BUILDING_BY_KIND[sub.kind];
          g.fillStyle = sm?.color || col;
          g.fillRect(mx + 2, my + 3, 20, 8);
        }
      }

      // 12-slot bottom indicator pips (player color = weapon/element, slate-blue = device)
      const cap = s?.deck_capacity ?? 4;
      const pipW = Math.floor((w - 10) / 12);
      const pipY = y0 + h - 8;
      const slotColors: (string | null)[] = new Array(12).fill(null);
      for (const b of deck) {
        const bm = BUILDING_BY_KIND[b.kind];
        const pos = b.slot_pos ?? 0;
        const sz = bm?.slots ?? 1;
        const c = bm && (bm.cat === 'weapon' || bm.cat === 'element') ? col : '#6a8fbf';
        for (let k = pos; k < pos + sz && k < 12; k++) slotColors[k] = c;
      }
      for (let k = 0; k < 12; k++) {
        const px = x0 + 5 + k * pipW;
        if (slotColors[k]) {
          g.fillStyle = slotColors[k]!;
        } else if (k < cap) {
          g.fillStyle = '#253545';
        } else {
          g.fillStyle = '#141d26';
        }
        g.fillRect(px, pipY, Math.max(2, pipW - 1), 4);
      }
    }
  }

  private drawEnemies(g: CanvasRenderingContext2D, alpha: number, now: number) {
    for (const e of this.enemies.values()) {
      const fx = e.prevX + (e.x - e.prevX) * alpha;
      const fy = e.prevY + (e.y - e.prevY) * alpha;
      const px = Math.round(this.fieldToPxX(fx));
      const py = Math.round(this.fieldToPxY(fy));
      const rad = Math.max(4, Math.round((e.r / 24) * this.fieldW));
      const meta = ENEMY_META[e.kind] || { name: '敌', color: '#e27456', accent: '#fff', shape: 'std' };

      const hasOil = (e.flags & 1) !== 0;
      const hasBurn = (e.flags & 2) !== 0;
      const hasWet = (e.flags & 4) !== 0;
      const isGold = (e.flags & 8) !== 0;
      const isCarrier = (e.flags & 16) !== 0;
      const isTelegraph = (e.flags & 32) !== 0;
      const isRage = (e.flags & 64) !== 0;

      // Ground oil puddle / wet ring under enemy
      if (hasOil) {
        g.fillStyle = 'rgba(229, 164, 59, 0.45)';
        g.fillRect(px - rad - 2, py + rad - 2, (rad + 2) * 2, 4);
      }
      if (hasWet) {
        g.strokeStyle = '#45caff';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(px, py, rad + 3, 0, Math.PI * 2);
        g.stroke();
      }
      if (isTelegraph) {
        g.strokeStyle = '#ff5252';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(px, py, rad + 6 + Math.sin(this.clockSec * 14) * 2, 0, Math.PI * 2);
        g.stroke();
      }

      // Pixel mechanical insect silhouette
      g.fillStyle = isRage ? '#ff3838' : meta.color;
      if (meta.shape === 'heavy' || meta.shape === 'boss') {
        g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
        g.fillStyle = meta.accent;
        g.fillRect(px - rad + 2, py - rad + 2, rad * 2 - 4, Math.max(3, Math.floor(rad * 0.45)));
      } else if (meta.shape === 'fast') {
        g.beginPath();
        g.moveTo(px - rad - 2, py);
        g.lineTo(px + rad, py - rad + 1);
        g.lineTo(px + rad, py + rad - 1);
        g.closePath();
        g.fill();
      } else if (meta.shape === 'elite') {
        g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
        g.strokeStyle = '#ffe066';
        g.lineWidth = 2;
        g.strokeRect(px - rad - 1, py - rad - 1, rad * 2 + 2, rad * 2 + 2);
      } else {
        g.fillRect(px - rad, py - rad + 1, rad * 2, rad * 2 - 2);
        g.fillStyle = meta.accent;
        g.fillRect(px - rad + 2, py - 2, 3, 3);
      }

      // Gold affix rim
      if (isGold) {
        g.strokeStyle = '#ffd859';
        g.lineWidth = 1.5;
        g.strokeRect(px - rad - 1, py - rad - 1, rad * 2 + 2, rad * 2 + 2);
      }
      // Carrier module pendant
      if (isCarrier) {
        g.fillStyle = '#c88cff';
        g.fillRect(px - 4, py - rad - 8, 8, 6);
        if (e.carrierMod) {
          const mm = MODULE_BY_CODE[e.carrierMod];
          if (mm) {
            g.fillStyle = '#f2dcff';
            g.font = '9px monospace';
            g.textAlign = 'center';
            g.fillText(`M${mm.code}`, px, py - rad - 10);
          }
        }
      }
      // Burn spark
      if (hasBurn) {
        g.fillStyle = '#ff6d3b';
        const flicker = Math.sin(this.clockSec * 18 + e.id) * 2;
        g.fillRect(px - 2, py - rad - 4 + flicker, 4, 4);
      }
      // Shield white rim
      if (e.shield > 0.1) {
        g.strokeStyle = '#e0f4ff';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(px, py, rad + 2, 0, Math.PI * 2);
        g.stroke();
      }

      // HP bar (always shown for Elite/Boss, 1.5s on hurt for regular enemies per Section 09)
      const showBar = meta.shape === 'elite' || meta.shape === 'boss' || e.hp < e.maxHp || now < e.hurtUntil;
      if (showBar) {
        const bw = Math.max(16, rad * 2 + 6);
        const bx = px - Math.floor(bw / 2);
        const by = py - rad - 6;
        g.fillStyle = '#0c1117';
        g.fillRect(bx, by, bw, 3);
        const ratio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        g.fillStyle = meta.shape === 'boss' ? '#ff4d6d' : meta.shape === 'elite' ? '#ffbe0b' : '#58e07c';
        g.fillRect(bx, by, Math.ceil(bw * ratio), 3);
        if (e.shield > 0.1) {
          const sr = Math.min(1, e.shield / Math.max(1, e.maxHp * 0.4));
          g.fillStyle = '#bfeaff';
          g.fillRect(bx, by - 2, Math.ceil(bw * sr), 2);
        }
      }
    }
  }

  private drawProjectiles(g: CanvasRenderingContext2D, extrapDt: number) {
    const isLite = this.graphicsMode === 'lite';
    for (const p of this.projs.values()) {
      const fx = p.x + p.vx * extrapDt;
      const fy = p.y + p.vy * extrapDt;
      const px = this.fieldToPxX(fx);
      const py = this.fieldToPxY(fy);
      const seatCol = SEAT_COLORS[p.seat % 4];
      const elemCol = p.elem === 1 ? '#ff6d3b' : p.elem === 2 ? '#8ce8ff' : p.elem === 3 ? '#e5a43b' : seatCol;

      // Lobbed target indicator ring (HeavyCannon / OilCannon)
      if (p.kind === 2 || p.kind === 5) {
        const tx = this.fieldToPxX(p.tx);
        const ty = this.fieldToPxY(p.ty);
        const rx = (p.r / 24) * this.fieldW;
        const ry = (p.r / 12) * this.fieldH;
        g.strokeStyle = p.kind === 5 ? 'rgba(229,164,59,0.55)' : 'rgba(245,185,66,0.55)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();
      }

      // Short velocity trail (reduced in Lite mode for teammates)
      const isTeammate = this.mySeatIdx !== null && p.seat !== this.mySeatIdx;
      if (!isLite || !isTeammate) {
        const tailLen = p.kind === 3 || p.kind === 6 ? 12 : 8;
        const spd = Math.hypot(p.vx, p.vy) || 1;
        g.strokeStyle = seatCol;
        g.lineWidth = p.kind === 2 || p.kind === 5 ? 3 : 2;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px - (p.vx / spd) * tailLen, py - (p.vy / spd) * tailLen);
        g.stroke();
      }

      // Projectile head
      g.fillStyle = elemCol;
      if (p.kind === 4) {
        // Boomerang spinning cross
        g.save();
        g.translate(px, py);
        g.rotate(this.clockSec * 16);
        g.fillRect(-5, -2, 10, 4);
        g.fillRect(-2, -5, 4, 10);
        g.restore();
      } else if (p.kind === 2 || p.kind === 5) {
        g.fillRect(px - 4, py - 4, 8, 8);
      } else if (p.kind === 3 || p.kind === 6) {
        g.fillRect(px - 3, py - 3, 6, 6);
        g.fillStyle = '#fff';
        g.fillRect(px - 1, py - 1, 2, 2);
      } else {
        g.fillRect(px - 2, py - 2, 4, 4);
      }
    }
  }

  private drawForegroundFx(g: CanvasRenderingContext2D) {
    for (const fx of this.fxList) {
      const t = 1 - fx.age / fx.maxAge;
      if (t <= 0) continue;
      const x1 = this.fieldToPxX(fx.x1);
      const y1 = this.fieldToPxY(fx.y1);
      const x2 = this.fieldToPxX(fx.x2);
      const y2 = this.fieldToPxY(fx.y2);

      if (fx.kind === 0) {
        // Railgun piercing beam
        g.strokeStyle = `rgba(110, 220, 255, ${t.toFixed(2)})`;
        g.lineWidth = 4 * t + 1;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      } else if (fx.kind === 1) {
        // Laser cutter beam
        g.strokeStyle = `rgba(255, 82, 119, ${t.toFixed(2)})`;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      } else if (fx.kind === 2) {
        // Sprinkler water jet
        g.strokeStyle = `rgba(69, 202, 255, ${(t * 0.45).toFixed(2)})`;
        g.lineWidth = Math.max(8, (fx.val / 12) * this.fieldH * 2);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      } else if (fx.kind === 3) {
        // Arc lightning jagged polyline
        g.strokeStyle = `rgba(170, 235, 255, ${t.toFixed(2)})`;
        g.lineWidth = 2;
        const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * 14;
        const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * 14;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(mx, my);
        g.lineTo(x2, y2);
        g.stroke();
      } else if (fx.kind === 4 || fx.kind === 5 || fx.kind === 6 || fx.kind === 7 || fx.kind === 8) {
        const rx = (fx.x2 / 24) * this.fieldW * (0.5 + 0.5 * (1 - t));
        const ry = (fx.x2 / 12) * this.fieldH * (0.5 + 0.5 * (1 - t));
        const col = fx.kind === 4 ? `rgba(255, 110, 45, ${t * 0.7})`
          : fx.kind === 5 ? `rgba(255, 165, 65, ${t * 0.55})`
          : fx.kind === 7 ? `rgba(220, 155, 45, ${t * 0.55})`
          : `rgba(255, 210, 90, ${t * 0.65})`;
        g.strokeStyle = col;
        g.lineWidth = fx.kind === 4 ? 3 : 2;
        g.beginPath();
        g.ellipse(x1, y1, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();
      } else if (fx.kind === 11) {
        // Boss door beacon
        g.strokeStyle = `rgba(255, 75, 95, ${t.toFixed(2)})`;
        g.lineWidth = 2;
        g.strokeRect(x1 - 14, y1 - 18, 28, 36);
      } else if (fx.kind === 12) {
        // Carrier module drop pop
        const mm = MODULE_BY_CODE[Math.round(fx.val)];
        g.fillStyle = `rgba(220, 160, 255, ${t.toFixed(2)})`;
        g.font = 'bold 11px "Fusion Pixel", monospace';
        g.textAlign = 'center';
        g.fillText(`+${mm ? mm.name : '模块'}`, x1, y1 - (1 - t) * 22);
      }
    }
  }

  private drawParticles(g: CanvasRenderingContext2D) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      g.globalAlpha = alpha;
      g.fillStyle = p.color;
      g.fillRect(Math.round(this.fieldToPxX(p.x)), Math.round(this.fieldToPxY(p.y)), p.size, p.size);
    }
    g.globalAlpha = 1;
  }

  private drawAimOverlays(g: CanvasRenderingContext2D) {
    // Teammate manual aim hints
    if (this.showAimLines && this.frame?.turrets) {
      for (const rt of this.frame.turrets) {
        if (!rt.manual || rt.seat === this.mySeatIdx) continue;
        const ox = this.fieldToPxX(0.2);
        const oy = this.fieldToPxY(TURRET_Y[rt.seat % 4]);
        const ax = this.fieldToPxX(rt.aim_x);
        const ay = this.fieldToPxY(rt.aim_y);
        g.save();
        g.strokeStyle = `${SEAT_COLORS[rt.seat % 4]}55`;
        g.setLineDash([4, 4]);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(ox, oy);
        g.lineTo(ax, ay);
        g.stroke();
        g.restore();
      }
    }

    // Local zero-latency manual crosshair + AoE radius preview
    if (this.manualDown && this.mySeatIdx !== null) {
      const col = SEAT_COLORS[this.mySeatIdx % 4];
      const ox = this.fieldToPxX(0.2);
      const oy = this.fieldToPxY(TURRET_Y[this.mySeatIdx % 4]);
      const ax = this.fieldToPxX(this.pointerFieldX);
      const ay = this.fieldToPxY(this.pointerFieldY);

      g.save();
      if (this.showAimLines) {
        g.strokeStyle = col;
        g.globalAlpha = 0.55;
        g.setLineDash([5, 4]);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(ox, oy);
        g.lineTo(ax, ay);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      }

      // If player owns HeavyCannon or OilCannon, show actual AoE radius ring
      const mySeat = this.view?.seats?.[this.mySeatIdx];
      const hasCannon = (mySeat?.deck || []).some((b: any) => b.kind === 'HeavyCannon');
      const hasOil = (mySeat?.deck || []).some((b: any) => b.kind === 'OilCannon');
      if (hasCannon) {
        g.strokeStyle = 'rgba(245, 185, 66, 0.55)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(ax, ay, (1.8 / 24) * this.fieldW, (1.8 / 12) * this.fieldH, 0, 0, Math.PI * 2);
        g.stroke();
      }
      if (hasOil) {
        g.strokeStyle = 'rgba(229, 164, 59, 0.45)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(ax, ay, (2.5 / 24) * this.fieldW, (2.5 / 12) * this.fieldH, 0, 0, Math.PI * 2);
        g.stroke();
      }

      // Crisp pixel crosshair
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(ax, ay, 10, 0, Math.PI * 2);
      g.moveTo(ax - 15, ay);
      g.lineTo(ax - 6, ay);
      g.moveTo(ax + 6, ay);
      g.lineTo(ax + 15, ay);
      g.moveTo(ax, ay - 15);
      g.lineTo(ax, ay - 6);
      g.moveTo(ax, ay + 6);
      g.lineTo(ax, ay + 15);
      g.stroke();
      g.restore();
    }
  }
}
