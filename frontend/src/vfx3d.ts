import * as THREE from 'three';

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  g: number;
  drag: number;
  life: number;
  maxLife: number;
  size: number;
  bounce: number;
  spin: boolean;
  r: number;
  gr: number;
  b: number;
}

interface FloorRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
  rotSpeed: number;
}

interface BoltFX {
  line: THREE.Line;
  life: number;
  maxLife: number;
}

const MAX_PARTICLES = 2048;

/**
 * GPU-Instanced 3D-Lit Pixel VFX & Danmaku-Ready Particle System.
 * Single InstancedMesh draw call handles up to 2,048 active bouncing/glowing
 * pixel particles + dynamic 3D spell PointLight illumination!
 */
export class Vfx3D {
  private inst: THREE.InstancedMesh;
  private slots: ParticleSlot[];
  private cursor = 0;
  private dummy = new THREE.Object3D();
  private tmpColor = new THREE.Color();
  private rings: FloorRing[] = [];
  private bolts: BoltFX[] = [];
  private scene: THREE.Scene;

  // Dynamic spell light that genuinely illuminates the 3D tavern floor & characters!
  public spellLight: THREE.PointLight;
  private lightLife = 0;
  private lightMax = 0.4;
  private lightPeak = 0;

  // Ambient floating tavern dust / fireflies
  private ambientIndices: number[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });
    this.inst = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
    this.inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.inst.frustumCulled = false;

    this.slots = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0, y: -99, z: 0,
      vx: 0, vy: 0, vz: 0,
      g: 0, drag: 0.96, life: 0, maxLife: 1,
      size: 1, bounce: 0, spin: false,
      r: 1, gr: 1, b: 1,
    }));

    this.dummy.position.set(0, -99, 0);
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.inst.setMatrixAt(i, this.dummy.matrix);
      this.inst.setColorAt(i, this.tmpColor.setHex(0xffffff));
    }
    scene.add(this.inst);

    this.spellLight = new THREE.PointLight(0xffb85c, 0, 12, 1.6);
    this.spellLight.position.set(0, 2.2, 0);
    scene.add(this.spellLight);

    // Seed 36 warm floating tavern dust motes & hearth embers
    for (let i = 0; i < 36; i++) {
      const idx = this.alloc();
      this.ambientIndices.push(idx);
      const s = this.slots[idx];
      s.active = true;
      s.x = (Math.random() - 0.5) * 16;
      s.y = 0.3 + Math.random() * 4.2;
      s.z = (Math.random() - 0.5) * 9.5;
      s.vx = (Math.random() - 0.5) * 0.25;
      s.vy = 0.18 + Math.random() * 0.28;
      s.vz = (Math.random() - 0.5) * 0.2;
      s.maxLife = 9999;
      s.size = i < 12 ? 0.65 : 0.42;
      const col = i < 12 ? 0xffa84c : 0xffe4b0;
      this.tmpColor.setHex(col);
      s.r = this.tmpColor.r; s.gr = this.tmpColor.g; s.b = this.tmpColor.b;
    }
  }

  private alloc(): number {
    for (let tries = 0; tries < 64; tries++) {
      const idx = this.cursor;
      this.cursor = (this.cursor + 1) % MAX_PARTICLES;
      if (this.slots[idx].maxLife < 9000 && !this.slots[idx].active) return idx;
    }
    // Recycle oldest non-ambient slot
    while (this.slots[this.cursor].maxLife >= 9000) {
      this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    }
    const idx = this.cursor;
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    return idx;
  }

  private emit(opts: {
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    g?: number; drag?: number; maxLife: number;
    size?: number; bounce?: number; spin?: boolean; color: number;
  }) {
    const idx = this.alloc();
    const s = this.slots[idx];
    s.active = true;
    s.x = opts.x; s.y = opts.y; s.z = opts.z;
    s.vx = opts.vx; s.vy = opts.vy; s.vz = opts.vz;
    s.g = opts.g ?? -9.5;
    s.drag = opts.drag ?? 0.96;
    s.life = 0;
    s.maxLife = opts.maxLife;
    s.size = opts.size ?? 1.0;
    s.bounce = opts.bounce ?? 0.0;
    s.spin = opts.spin ?? false;
    this.tmpColor.setHex(opts.color);
    s.r = this.tmpColor.r; s.gr = this.tmpColor.g; s.b = this.tmpColor.b;
  }

  private flashLight(x: number, y: number, z: number, color: number, peak: number, dur: number) {
    this.spellLight.color.setHex(color);
    this.spellLight.position.set(x, y, z);
    this.lightPeak = peak;
    this.lightMax = dur;
    this.lightLife = dur;
  }

  private addFloorRing(x: number, z: number, color: number, maxScale: number, maxLife: number, oct = true, rotSpeed = 0) {
    const geo = new THREE.RingGeometry(0.76, 1.0, oct ? 8 : 20);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.06, z);
    mesh.scale.set(0.25, 0.25, 1);
    this.scene.add(mesh);
    this.rings.push({ mesh, life: 0, maxLife, maxScale, rotSpeed });
  }

  public spawnFootstepDust(x: number, z: number) {
    for (let i = 0; i < 3; i++) {
      this.emit({
        x: x + (Math.random() - 0.5) * 0.28,
        y: 0.08,
        z: z + (Math.random() - 0.5) * 0.2,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 0.6 + Math.random() * 0.7,
        vz: (Math.random() - 0.5) * 0.8,
        g: -1.5,
        drag: 0.9,
        maxLife: 0.32 + Math.random() * 0.16,
        size: 0.65,
        color: 0xd9c2a0,
      });
    }
  }

  public spawnDashBurst(x: number, z: number) {
    this.addFloorRing(x, z, 0x8ef0ff, 1.15, 0.28, true, 2.5);
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      this.emit({
        x, y: 0.35 + Math.random() * 0.5, z,
        vx: Math.cos(a) * (1.2 + Math.random() * 2.2),
        vy: 0.8 + Math.random() * 1.6,
        vz: Math.sin(a) * (1.2 + Math.random() * 2.2),
        g: -4.0, drag: 0.92,
        maxLife: 0.3 + Math.random() * 0.2,
        size: 0.85,
        color: i % 2 === 0 ? 0xffffff : 0x78e6ff,
      });
    }
  }

  public spawnDanmakuPreview(x: number, z: number) {
    // 60-bullet glowing spiral preview demonstrating GPU InstancedMesh danmaku readiness!
    this.flashLight(x, 1.6, z, 0x6ae8ff, 9, 0.55);
    this.addFloorRing(x, z, 0x6ae8ff, 3.2, 0.6, false, 4.0);
    const cols = [0x78f0ff, 0xff70a6, 0xffe46b, 0xb882ff];
    for (let i = 0; i < 64; i++) {
      const a = (i / 16) * Math.PI * 2 + (i * 0.14);
      const spd = 2.4 + (i % 4) * 1.15;
      this.emit({
        x, y: 0.75, z,
        vx: Math.cos(a) * spd,
        vy: 0.2,
        vz: Math.sin(a) * spd,
        g: 0, drag: 0.992,
        maxLife: 1.15,
        size: 1.1,
        color: cols[i % cols.length],
      });
    }
  }

  public castSpell(kind: string, x: number, z: number) {
    switch (kind) {
      case 'FireBurst': {
        this.flashLight(x, 1.6, z, 0xff7a2e, 14, 0.55);
        this.addFloorRing(x, z, 0xff8c2e, 2.2, 0.42, false);
        const cols = [0xfff6c2, 0xffc84a, 0xff6e26, 0xd92e24];
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 1.0 + Math.random() * 3.8;
          this.emit({
            x: x + (Math.random() - 0.5) * 0.4,
            y: 0.25 + Math.random() * 0.4,
            z: z + (Math.random() - 0.5) * 0.4,
            vx: Math.cos(a) * spd,
            vy: 2.4 + Math.random() * 4.4,
            vz: Math.sin(a) * spd,
            g: i < 16 ? 1.5 : -9.0,
            drag: 0.94,
            maxLife: 0.45 + Math.random() * 0.45,
            size: i < 14 ? 1.5 : 0.9,
            bounce: 0.4,
            color: cols[i % cols.length],
          });
        }
        break;
      }
      case 'Lightning': {
        this.flashLight(x, 2.8, z, 0x8ef2ff, 18, 0.36);
        this.addFloorRing(x, z, 0x8ef2ff, 2.1, 0.36, true);
        // 3D jagged lightning bolt from sky to (x, 0.2, z)
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 9; i++) {
          const t = i / 9;
          const jit = i === 0 || i === 9 ? 0 : 0.7;
          pts.push(new THREE.Vector3(
            x + (Math.random() - 0.5) * jit,
            7.5 * (1 - t) + 0.15,
            z + (Math.random() - 0.5) * jit,
          ));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({ color: 0xb8f8ff, transparent: true, opacity: 1 });
        const line = new THREE.Line(geo, mat);
        this.scene.add(line);
        this.bolts.push({ line, life: 0, maxLife: 0.35 });
        for (let i = 0; i < 28; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 2.0 + Math.random() * 4.2;
          this.emit({
            x, y: 0.4, z,
            vx: Math.cos(a) * spd,
            vy: 2.0 + Math.random() * 3.8,
            vz: Math.sin(a) * spd,
            g: -13.0, drag: 0.94,
            maxLife: 0.35 + Math.random() * 0.28,
            size: 0.85, bounce: 0.55,
            color: i % 2 === 0 ? 0xffffff : 0x6ce8ff,
          });
        }
        break;
      }
      case 'FrostNova': {
        this.flashLight(x, 1.4, z, 0x6cd8ff, 11, 0.55);
        this.addFloorRing(x, z, 0x92f0ff, 3.0, 0.55, true, 1.4);
        this.addFloorRing(x, z, 0xffffff, 1.9, 0.4, true, -2.0);
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * Math.PI * 2;
          const spd = 2.6 + Math.random() * 2.4;
          this.emit({
            x, y: 0.35, z,
            vx: Math.cos(a) * spd,
            vy: 1.0 + Math.random() * 2.2,
            vz: Math.sin(a) * spd,
            g: -5.5, drag: 0.93,
            maxLife: 0.55 + Math.random() * 0.3,
            size: 1.15, bounce: 0.3,
            color: i % 3 === 0 ? 0xffffff : 0x72e2ff,
          });
        }
        break;
      }
      case 'SwordSlash': {
        this.flashLight(x, 1.4, z, 0xffe082, 12, 0.32);
        this.addFloorRing(x, z, 0xffe082, 2.0, 0.3, false);
        for (let i = 0; i < 34; i++) {
          const t = (i / 34) * 2 - 1;
          const cross = i % 2 === 0 ? 1 : -1;
          this.emit({
            x: x + t * 1.4,
            y: 0.9 + t * cross * 0.7,
            z: z + (Math.random() - 0.5) * 0.3,
            vx: t * 3.2,
            vy: 1.6 + Math.random() * 2.0,
            vz: (Math.random() - 0.5) * 2.4,
            g: -10, drag: 0.92,
            maxLife: 0.3 + Math.random() * 0.25,
            size: i % 3 === 0 ? 1.3 : 0.85,
            bounce: 0.45,
            color: i % 3 === 0 ? 0xffffff : 0xffbe52,
          });
        }
        break;
      }
      case 'MagicCircle': {
        this.flashLight(x, 1.5, z, 0xc98aff, 12, 0.85);
        this.addFloorRing(x, z, 0xc98aff, 2.4, 0.95, true, 3.2);
        this.addFloorRing(x, z, 0xffffff, 1.6, 0.8, true, -4.0);
        for (let i = 0; i < 30; i++) {
          const a = (i / 30) * Math.PI * 2;
          this.emit({
            x: x + Math.cos(a) * 1.4,
            y: 0.12,
            z: z + Math.sin(a) * 1.4,
            vx: 0,
            vy: 2.2 + Math.random() * 2.6,
            vz: 0,
            g: 0.5, drag: 0.97,
            maxLife: 0.65 + Math.random() * 0.35,
            size: 0.95,
            color: i % 2 === 0 ? 0xd9a8ff : 0xffffff,
          });
        }
        break;
      }
      case 'CoinRain': {
        this.flashLight(x, 2.0, z, 0xffd25a, 9, 0.6);
        for (let i = 0; i < 36; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 1.0 + Math.random() * 3.0;
          this.emit({
            x: x + (Math.random() - 0.5) * 1.2,
            y: 1.6 + Math.random() * 1.5,
            z: z + (Math.random() - 0.5) * 1.2,
            vx: Math.cos(a) * spd,
            vy: 2.5 + Math.random() * 3.2,
            vz: Math.sin(a) * spd,
            g: -13.5, drag: 0.99,
            maxLife: 1.15 + Math.random() * 0.45,
            size: 1.15, bounce: 0.58, spin: true,
            color: i % 3 === 0 ? 0xfff5b8 : 0xf5c542,
          });
        }
        break;
      }
      case 'PixelNuke': {
        this.flashLight(x, 2.2, z, 0xff9438, 22, 0.72);
        this.addFloorRing(x, z, 0xff6e36, 4.2, 0.62, false);
        this.addFloorRing(x, z, 0xfff0b2, 2.8, 0.45, true, 3.0);
        const cols = [0xffffff, 0xffe472, 0xff8c2c, 0xe8382c, 0x5c202a];
        for (let i = 0; i < 80; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 1.4 + Math.random() * 6.4;
          this.emit({
            x, y: 0.35, z,
            vx: Math.cos(a) * spd,
            vy: 2.8 + Math.random() * 6.5,
            vz: Math.sin(a) * spd,
            g: i < 24 ? -3.0 : -12.5,
            drag: 0.94,
            maxLife: 0.55 + Math.random() * 0.6,
            size: i < 24 ? 1.8 : 1.0,
            bounce: 0.5,
            color: cols[i % cols.length],
          });
        }
        break;
      }
      default: {
        // Confetti party burst
        this.flashLight(x, 1.8, z, 0xff9ec8, 8, 0.45);
        const cols = [0xff6b8b, 0xffd166, 0x66f0b0, 0x6ad8ff, 0xc98aff, 0xfff5de];
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 1.2 + Math.random() * 3.4;
          this.emit({
            x, y: 0.9, z,
            vx: Math.cos(a) * spd,
            vy: 3.0 + Math.random() * 3.8,
            vz: Math.sin(a) * spd,
            g: -7.5, drag: 0.96,
            maxLife: 0.95 + Math.random() * 0.5,
            size: 1.0, bounce: 0.35, spin: true,
            color: cols[i % cols.length],
          });
        }
        break;
      }
    }
  }

  public step(dt: number, elapsed: number) {
    // Dynamic spell light decay
    if (this.lightLife > 0) {
      this.lightLife = Math.max(0, this.lightLife - dt);
      const t = this.lightLife / this.lightMax;
      this.spellLight.intensity = this.lightPeak * t * t;
    } else {
      this.spellLight.intensity = 0;
    }

    // Update GPU-instanced particles
    let dirty = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const s = this.slots[i];
      if (!s.active) continue;
      dirty = true;
      if (s.maxLife >= 9000) {
        // Ambient drifting dust / fireflies
        s.x += (s.vx + Math.sin(elapsed * 0.9 + i) * 0.16) * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        if (s.y > 4.6) {
          s.y = 0.25;
          s.x = (Math.random() - 0.5) * 16;
          s.z = (Math.random() - 0.5) * 9.5;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 2.5 + i * 1.7);
        this.dummy.position.set(s.x, s.y, s.z);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.setScalar(s.size * twinkle);
        this.dummy.updateMatrix();
        this.inst.setMatrixAt(i, this.dummy.matrix);
        this.inst.setColorAt(i, this.tmpColor.setRGB(s.r, s.gr, s.b));
        continue;
      }

      s.life += dt;
      if (s.life >= s.maxLife) {
        s.active = false;
        this.dummy.position.set(0, -99, 0);
        this.dummy.scale.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.inst.setMatrixAt(i, this.dummy.matrix);
        continue;
      }
      const p = s.life / s.maxLife;
      s.vx *= s.drag;
      s.vz *= s.drag;
      s.vy = s.vy * s.drag + s.g * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      if (s.y < 0.07) {
        s.y = 0.07;
        if (s.bounce > 0 && Math.abs(s.vy) > 0.6) {
          s.vy = Math.abs(s.vy) * s.bounce;
          s.vx *= 0.8;
          s.vz *= 0.8;
        } else {
          s.vy = 0;
        }
      }
      const sc = s.size * (p > 0.65 ? (1 - p) / 0.35 : 1.0);
      this.dummy.position.set(s.x, s.y, s.z);
      if (s.spin) {
        this.dummy.rotation.set(elapsed * 8 + i, elapsed * 12 + i, 0);
      } else {
        this.dummy.rotation.set(0, 0, 0);
      }
      this.dummy.scale.setScalar(Math.max(0.01, sc));
      this.dummy.updateMatrix();
      this.inst.setMatrixAt(i, this.dummy.matrix);
      this.inst.setColorAt(i, this.tmpColor.setRGB(s.r, s.gr, s.b));
    }

    if (dirty) {
      this.inst.instanceMatrix.needsUpdate = true;
      if (this.inst.instanceColor) this.inst.instanceColor.needsUpdate = true;
    }

    // Update floor rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const p = r.life / r.maxLife;
      const ease = 1 - (1 - p) * (1 - p);
      const sc = 0.25 + (r.maxScale - 0.25) * ease;
      r.mesh.scale.set(sc, sc, 1);
      r.mesh.rotation.z += r.rotSpeed * dt;
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.92);
    }

    // Update 3D lightning bolts
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.scene.remove(b.line);
        b.line.geometry.dispose();
        (b.line.material as THREE.Material).dispose();
        this.bolts.splice(i, 1);
        continue;
      }
      (b.line.material as THREE.LineBasicMaterial).opacity = 1 - b.life / b.maxLife;
    }
  }
}
