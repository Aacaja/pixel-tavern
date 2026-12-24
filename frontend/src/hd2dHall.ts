import * as THREE from 'three';
import {
  createArcadeTex,
  createFireplaceTex,
  createFloatingPropTex,
  createShadowTex,
  createStoneWallTex,
  createTableFeltTex,
  createTavernRugTex,
  createWoodFloorTex,
  getHeroFrameTex,
} from './pixelTex';
import { Vfx3D } from './vfx3d';

export interface HallActorData {
  device_id: string;
  name: string;
  avatar: number;
  title: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  anim: string;
  station?: string | null;
}

export interface TableSeatData {
  seat_idx: number;
  device_id: string;
  name: string;
  avatar: number;
  title: string;
  online: boolean;
}

export interface TableSummaryData {
  table_id: string;
  game_mode: string;
  phase: string;
  max_seats: number;
  min_players: number;
  revolver_mode: string;
  gun_rule: string;
  seats: TableSeatData[];
  spectators: string[];
}

export type HallActionType =
  | 'Dash'
  | 'Hop'
  | 'Wave'
  | 'KickProp'
  | 'TableSlam'
  | 'Toast'
  | 'SitDown'
  | 'StandUp';

export interface HallCallbacks {
  onMove: (payload: {
    x: number;
    z: number;
    vx: number;
    vz: number;
    facing: number;
    anim: string;
    station: string | null;
  }) => void;
  onAction: (kind: HallActionType, x: number, z: number) => void;
  onSitTable: (tableId: string, seatIdx?: number) => void;
  onLeaveTable: () => void;
  onEnterGame: (gameMode: 'LiarsDeck' | 'Doudizhu' | 'Duel') => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
  onPokePlayer: (targetDeviceId: string) => void;
  onToast: (msg: string) => void;
  onSound: (kind: 'step' | 'dash' | 'hop' | 'interact' | 'spell' | 'slam') => void;
  getStickerHtml?: (stickerId: string) => string;
}

interface StationDef {
  id: string;
  label: string;
  sub: string;
  x: number;
  z: number;
  radius: number;
  colHalfW: number;
  colHalfD: number;
  color: number;
  ringMesh?: THREE.Mesh;
  emblemMesh?: THREE.Mesh;
  labelEl?: HTMLDivElement;
}

interface ActorEntity {
  id: string;
  name: string;
  avatar: number;
  title: string;
  isMe: boolean;
  x: number;
  z: number;
  y: number;
  vy: number;
  tx: number;
  tz: number;
  vx: number;
  vz: number;
  facing: number;
  anim: string;
  animClock: number;
  dashTimer: number;
  dashCd: number;
  squashX: number;
  squashY: number;
  flashTimer: number;
  stepAccum: number;
  group: THREE.Group;
  spriteMesh: THREE.Mesh;
  spriteMat: THREE.MeshStandardMaterial;
  labelEl: HTMLDivElement;
  bubbleText: string | null;
  bubbleSticker: string | null;
  bubbleUntil: number;
  seatedTable: string | null;
  seatIdx: number | null;
}

function stoolWorldPos(tableId: string, seatIdx: number): [number, number, number] {
  if (tableId === 'liars') {
    const slots: [number, number, number][] = [
      [-6.4, -0.25, 3],
      [-3.2, -0.25, 2],
      [-4.8, 1.05, 1],
      [-4.8, -1.55, 0],
      [-6.05, 0.9, 3],
      [-3.55, 0.9, 2],
    ];
    return slots[seatIdx % slots.length];
  }
  if (tableId === 'doudizhu') {
    const slots: [number, number, number][] = [
      [3.25, 0.0, 3],
      [6.35, 0.0, 2],
      [4.8, -1.5, 0],
    ];
    return slots[seatIdx % slots.length];
  }
  if (tableId === 'duel') {
    const slots: [number, number, number][] = [
      [6.3, -2.95, 1],
      [7.3, -2.95, 1],
    ];
    return slots[seatIdx % slots.length];
  }
  if (tableId === 'firepower') {
    const slots: [number, number, number][] = [
      [-1.45, -0.35, 3],
      [1.45, -0.35, 2],
      [-0.65, 0.9, 1],
      [0.65, 0.9, 1],
    ];
    return slots[seatIdx % slots.length];
  }
  return [0, 1.8, 1];
}

interface BarrelProp {
  mesh: THREE.Group;
  x: number;
  z: number;
  vx: number;
  vz: number;
}

/* ============================================================================
   HD-2D SINGLE-PASS POST-PROCESSING SHADER (Tilt-Shift DoF + Warm Bloom + Vignette)
   ============================================================================ */
const HD2D_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const HD2D_FRAG = `
uniform sampler2D tDiffuse;
uniform vec2 uTexel;
uniform float uTime;
uniform float uTrauma;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;

  // Tilt-Shift Depth-of-Field: razor sharp across mid-plane (y ~ 0.48), dreamy HD-2D blur on far wall & near edge
  float distFromFocus = abs(uv.y - 0.49);
  float dofAmount = smoothstep(0.18, 0.50, distFromFocus) * 2.4;

  // Subtle chromatic kick during heavy hit-stop trauma
  float ca = uTrauma * 0.0045;
  vec3 centerCol = vec3(
    texture2D(tDiffuse, uv + vec2(ca, 0.0)).r,
    texture2D(tDiffuse, uv).g,
    texture2D(tDiffuse, uv - vec2(ca, 0.0)).b
  );

  // 8-tap lightweight DoF + selective bright-pass warm Bloom
  vec3 blurCol = centerCol;
  vec3 bloom = vec3(0.0);
  if (dofAmount > 0.02) {
    vec2 o1 = uTexel * dofAmount;
    vec2 o2 = uTexel * dofAmount * 1.7;
    vec3 s0 = texture2D(tDiffuse, uv + vec2( o1.x,  o1.y)).rgb;
    vec3 s1 = texture2D(tDiffuse, uv + vec2(-o1.x,  o1.y)).rgb;
    vec3 s2 = texture2D(tDiffuse, uv + vec2( o1.x, -o1.y)).rgb;
    vec3 s3 = texture2D(tDiffuse, uv + vec2(-o1.x, -o1.y)).rgb;
    vec3 s4 = texture2D(tDiffuse, uv + vec2( o2.x,  0.0 )).rgb;
    vec3 s5 = texture2D(tDiffuse, uv + vec2(-o2.x,  0.0 )).rgb;
    vec3 s6 = texture2D(tDiffuse, uv + vec2( 0.0,   o2.y)).rgb;
    vec3 s7 = texture2D(tDiffuse, uv + vec2( 0.0,  -o2.y)).rgb;
    blurCol = (centerCol * 2.0 + s0 + s1 + s2 + s3 + (s4 + s5 + s6 + s7) * 0.65) / 8.6;
  }

  // Warm pixel-art bloom on bright lights / fire / arcade screens / spells
  vec2 bOff = uTexel * 3.0;
  vec3 b0 = texture2D(tDiffuse, uv + vec2( bOff.x, 0.0)).rgb;
  vec3 b1 = texture2D(tDiffuse, uv + vec2(-bOff.x, 0.0)).rgb;
  vec3 b2 = texture2D(tDiffuse, uv + vec2(0.0,  bOff.y)).rgb;
  vec3 b3 = texture2D(tDiffuse, uv + vec2(0.0, -bOff.y)).rgb;
  vec3 avgB = (centerCol + b0 + b1 + b2 + b3) * 0.2;
  float luma = dot(avgB, vec3(0.299, 0.587, 0.114));
  bloom = avgB * smoothstep(0.68, 1.12, luma) * 0.34;

  vec3 col = mix(centerCol, blurCol, clamp(dofAmount * 0.45, 0.0, 0.72)) + bloom;

  // Bright, lively indoor arcade hall color grading + gentle edge vignette
  vec2 vigUv = (uv - 0.5) * vec2(1.05, 1.12);
  float vig = 1.0 - smoothstep(0.58, 1.08, dot(vigUv, vigUv)) * 0.18;
  col *= vig;
  col = pow(max(col, vec3(0.0)), vec3(0.92)); // crisp warm indoor lift

  gl_FragColor = vec4(col, 1.0);
}
`;

export class HD2DHallEngine {
  private container: HTMLElement;
  private labelsLayer: HTMLDivElement;
  private cb: HallCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rt: THREE.WebGLRenderTarget;
  private postScene: THREE.Scene;
  private postCam: THREE.OrthographicCamera;
  private postMat: THREE.ShaderMaterial;
  private vfx: Vfx3D;

  // Dynamic lights
  private hearthLight!: THREE.PointLight;
  private hearthMesh!: THREE.Mesh;
  private hearthTex0!: THREE.CanvasTexture;
  private hearthTex1!: THREE.CanvasTexture;
  private shadowTex!: THREE.CanvasTexture;

  private stations: StationDef[] = [];
  private barrels: BarrelProp[] = [];
  private actors = new Map<string, ActorEntity>();
  private myId = '';
  private currentRoomMode = 'LiarsDeck';
  private isRoomPlaying = false;
  private onlineCount = 1;
  private tables: TableSummaryData[] = [];
  private myTableId: string | null = null;
  private mySeatIdx: number | null = null;
  private seatGraceTimer = 0;
  private moveOutAccum = 0;

  // Controls & Movement
  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;
  private waypoint: { x: number; z: number } | null = null;
  private waypointMesh!: THREE.Mesh;
  private nearestStation: StationDef | null = null;
  private nearestFriend: ActorEntity | null = null;

  // Game-feel / Juice (strict 60 FPS cap!)
  private rafId = 0;
  private lastNow = 0;
  private elapsed = 0;
  private hitStopTimer = 0;
  private cameraTrauma = 0;
  private lastNetSend = 0;
  private lastSentMoving = false;
  private disposed = false;

  private readonly BOUND_X = 9.2;
  private readonly BOUND_Z_MIN = -4.5;
  private readonly BOUND_Z_MAX = 4.5;

  private keyDownHandler: (e: KeyboardEvent) => void;
  private keyUpHandler: (e: KeyboardEvent) => void;
  private pointerDownHandler: (e: PointerEvent) => void;

  constructor(container: HTMLElement, callbacks: HallCallbacks) {
    this.container = container;
    this.cb = callbacks;

    const W = 1160;
    const H = 584;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(W, H, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.32;
    this.renderer.domElement.className = 'hd2d-canvas';

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.labelsLayer = document.createElement('div');
    this.labelsLayer.className = 'hd2d-labels-layer';
    this.container.appendChild(this.labelsLayer);

    // Main 2.5D HD-2D Scene (bright cozy indoor arcade hall!)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x231b2b);
    this.scene.fog = new THREE.FogExp2(0x261d2f, 0.008);

    this.camera = new THREE.PerspectiveCamera(35, W / H, 0.2, 65);
    this.camera.position.set(0, 9.6, 12.2);
    this.camera.lookAt(0, 0.4, -0.5);

    // Offscreen render target + single-pass HD-2D Tilt-Shift DoF & Bloom
    const rtW = Math.round(W * Math.min(window.devicePixelRatio || 1, 1.5));
    const rtH = Math.round(H * Math.min(window.devicePixelRatio || 1, 1.5));
    this.rt = new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    this.postScene = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMat = new THREE.ShaderMaterial({
      vertexShader: HD2D_VERT,
      fragmentShader: HD2D_FRAG,
      uniforms: {
        tDiffuse: { value: this.rt.texture },
        uTexel: { value: new THREE.Vector2(1 / rtW, 1 / rtH) },
        uTime: { value: 0 },
        uTrauma: { value: 0 },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat);
    this.postScene.add(quad);

    this.shadowTex = createShadowTex();
    this.vfx = new Vfx3D(this.scene);

    this.buildTavernWorld();
    this.buildWaypointRing();

    // Bind controls
    this.keyDownHandler = (e) => this.onKeyDown(e);
    this.keyUpHandler = (e) => this.onKeyUp(e);
    this.pointerDownHandler = (e) => this.onCanvasClick(e);
    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    this.renderer.domElement.addEventListener('pointerdown', this.pointerDownHandler);

    this.lastNow = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private buildTavernWorld() {
    // 1. Bright Cozy Indoor Arcade Tavern Lighting (well-lit floor, tables, characters & vibrant neon accents!)
    const amb = new THREE.AmbientLight(0xfff1dc, 1.25);
    this.scene.add(amb);

    const hemi = new THREE.HemisphereLight(0xfff6e5, 0x6b527a, 1.35);
    this.scene.add(hemi);

    // 3 warm indoor ceiling pendant lamps illuminating left, center, and right of the arcade hall
    for (const cx of [-5.2, 0.0, 5.2]) {
      const lamp = new THREE.PointLight(0xffe0ad, 9.5, 22, 0.85);
      lamp.position.set(cx, 5.4, 0.8);
      this.scene.add(lamp);
    }

    const keyDir = new THREE.DirectionalLight(0xfff5e2, 1.25);
    keyDir.position.set(-5, 14, 9);
    keyDir.castShadow = true;
    keyDir.shadow.mapSize.set(1024, 1024);
    keyDir.shadow.camera.near = 2;
    keyDir.shadow.camera.far = 34;
    keyDir.shadow.camera.left = -13;
    keyDir.shadow.camera.right = 13;
    keyDir.shadow.camera.top = 9;
    keyDir.shadow.camera.bottom = -9;
    keyDir.shadow.bias = -0.001;
    this.scene.add(keyDir);

    // 2. Honey-Oak Indoor Floor & Vibrant Centerpiece Woven Rug
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(23, 12.5),
      new THREE.MeshStandardMaterial({
        map: createWoodFloorTex(),
        roughness: 0.82,
        metalness: 0.04,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 3.8),
      new THREE.MeshStandardMaterial({
        map: createTavernRugTex(),
        roughness: 0.9,
      }),
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, 0.85);
    rug.receiveShadow = true;
    this.scene.add(rug);

    // 3. Back & Side Stone/Timber Walls
    const wallTex = createStoneWallTex();
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(23, 4.6, 0.5),
      new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.86 }),
    );
    backWall.position.set(0, 2.3, -5.8);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const sideMat = new THREE.MeshStandardMaterial({ color: 0x453548, roughness: 0.88 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, 12.5), sideMat);
    leftWall.position.set(-10.8, 2.3, 0);
    this.scene.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, 12.5), sideMat);
    rightWall.position.set(10.8, 2.3, 0);
    this.scene.add(rightWall);

    // Warm glowing wall lanterns + stained-glass arcade mood lights on back wall
    for (const lx of [-3.4, 3.4, -8.8, 8.8]) {
      const lantern = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.48, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xffe28a }),
      );
      lantern.position.set(lx, 2.85, -5.42);
      this.scene.add(lantern);
      const pl = new THREE.PointLight(0xffc970, 5.5, 11, 1.0);
      pl.position.set(lx, 2.75, -4.9);
      this.scene.add(pl);
    }

    // 4. Roaring Animated Stone Fireplace (Back Center)
    this.hearthTex0 = createFireplaceTex(0);
    this.hearthTex1 = createFireplaceTex(1);
    this.hearthMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 2.3, 0.95),
      new THREE.MeshStandardMaterial({ map: this.hearthTex0, roughness: 0.82 }),
    );
    this.hearthMesh.position.set(0, 1.15, -5.15);
    this.hearthMesh.castShadow = true;
    this.hearthMesh.receiveShadow = true;
    this.scene.add(this.hearthMesh);

    this.hearthLight = new THREE.PointLight(0xff9a44, 11.5, 15, 1.1);
    this.hearthLight.position.set(0, 1.4, -4.35);
    this.hearthLight.castShadow = true;
    this.scene.add(this.hearthLight);

    // 5. Interactive Walk-Up Stations spread cleanly across the widescreen indoor arcade hall!
    this.stations = [
      {
        id: 'liars',
        label: '骗子酒馆',
        sub: '2-6人 · 左轮赌桌',
        x: -4.8,
        z: -0.25,
        radius: 2.35,
        colHalfW: 1.35,
        colHalfD: 1.1,
        color: 0xf6cf74,
      },
      {
        id: 'doudizhu',
        label: '欢乐斗地主',
        sub: '3人 · 抢地主方桌',
        x: 4.8,
        z: -0.25,
        radius: 2.35,
        colHalfW: 1.35,
        colHalfD: 1.1,
        color: 0x64ebaa,
      },
      {
        id: 'duel',
        label: '蓄能对决',
        sub: '1V1 · 格斗街机',
        x: 6.8,
        z: -4.1,
        radius: 1.95,
        colHalfW: 0.9,
        colHalfD: 0.75,
        color: 0xd0a2ff,
      },
      {
        id: 'firepower',
        label: '火力过载',
        sub: '1-4人 · 合作防线战台',
        x: 0.0,
        z: -0.35,
        radius: 2.25,
        colHalfW: 1.15,
        colHalfD: 0.8,
        color: 0xff9f43,
      },
      {
        id: 'danmaku',
        label: '弹幕试炼机',
        sub: '万级弹幕预览 · 按E体验',
        x: -6.8,
        z: -4.1,
        radius: 1.95,
        colHalfW: 0.9,
        colHalfD: 0.75,
        color: 0x76efff,
      },
      {
        id: 'board',
        label: '车队处刑榜',
        sub: '战绩排行公告牌',
        x: 0.0,
        z: -4.3,
        radius: 1.85,
        colHalfW: 1.4,
        colHalfD: 0.5,
        color: 0xffd875,
      },
      {
        id: 'mirror',
        label: '换装穿衣镜',
        sub: '修改昵称与像素头像',
        x: -7.0,
        z: 1.85,
        radius: 1.85,
        colHalfW: 0.75,
        colHalfD: 0.55,
        color: 0x8ef0ff,
      },
    ];

    for (const st of this.stations) {
      this.buildStationProp(st);
    }

    // 6. Kickable Wooden Barrels (party physics props!)
    this.addBarrel(-1.7, 2.35);
    this.addBarrel(1.9, 2.25);
  }

  private buildStationProp(st: StationDef) {
    // Glowing floor interaction ring
    const ringGeo = new THREE.RingGeometry(st.radius - 0.16, st.radius, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: st.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.x, 0.04, st.z);
    this.scene.add(ring);
    st.ringMesh = ring;

    const legMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1f, roughness: 0.9 });
    const stoolMat = new THREE.MeshStandardMaterial({ color: 0x6b432b, roughness: 0.85 });

    if (st.id === 'liars' || st.id === 'doudizhu') {
      // Tavern Card Table
      const feltTex =
        st.id === 'liars'
          ? createTableFeltTex('#2d5945', '#234736', '#f2c766')
          : createTableFeltTex('#1f6e50', '#17573e', '#76f5b8');
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.22, 1.9),
        new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.82 }),
      );
      top.position.set(st.x, 0.86, st.z);
      top.castShadow = true;
      top.receiveShadow = true;
      this.scene.add(top);

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), legMat);
      base.position.set(st.x, 0.4, st.z);
      base.castShadow = true;
      this.scene.add(base);

      // Wooden stools around the table (matches server stool_world_pos 1:1!)
      const offsets =
        st.id === 'liars'
          ? [[-1.6, 0], [1.6, 0], [0, 1.3], [0, -1.3], [-1.25, 1.15], [1.25, 1.15]]
          : [[-1.55, 0.25], [1.55, 0.25], [0, -1.25]];
      for (const [ox, oz] of offsets) {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.48, 8), stoolMat);
        stool.position.set(st.x + ox, 0.24, st.z + oz);
        stool.castShadow = true;
        this.scene.add(stool);
      }

      // Floating pixel centerpiece emblem
      const emblem = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({
          map: createFloatingPropTex(st.id === 'liars' ? 'revolver' : 'jokers'),
          transparent: true,
          alphaTest: 0.2,
          side: THREE.DoubleSide,
        }),
      );
      emblem.position.set(st.x, 1.85, st.z);
      this.scene.add(emblem);
      st.emblemMesh = emblem;

      // Overhead warm table lamp light
      const lamp = new THREE.PointLight(st.color, 5.5, 7.5, 1.8);
      lamp.position.set(st.x, 3.0, st.z + 0.2);
      this.scene.add(lamp);
    } else if (st.id === 'firepower') {
      // Dedicated 4-Seat Tactical Defense War Table (火力过载战台)
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.65, metalness: 0.35 });
      const screenTex = createTableFeltTex('#17382e', '#112922', '#ff9f43');
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.24, 1.5),
        new THREE.MeshStandardMaterial({
          map: screenTex,
          emissive: new THREE.Color(0x224438),
          emissiveIntensity: 0.55,
          roughness: 0.55,
        }),
      );
      top.position.set(st.x, 0.88, st.z);
      top.castShadow = true;
      top.receiveShadow = true;
      this.scene.add(top);

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.85), steelMat);
      base.position.set(st.x, 0.4, st.z);
      base.castShadow = true;
      this.scene.add(base);

      // 4 tactical stools matching server stool_world_pos("firepower") 1:1!
      const fpStools = [[-1.45, 0], [1.45, 0], [-0.65, 1.25], [0.65, 1.25]];
      for (const [ox, oz] of fpStools) {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.48, 8), steelMat);
        stool.position.set(st.x + ox, 0.24, st.z + oz);
        stool.castShadow = true;
        this.scene.add(stool);
      }

      // Holographic turret beacon above war table
      const beacon = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.35, 0.35),
        new THREE.MeshStandardMaterial({
          color: 0xff9f43,
          emissive: new THREE.Color(0xff7b29),
          emissiveIntensity: 0.85,
          roughness: 0.3,
        }),
      );
      beacon.position.set(st.x, 1.75, st.z);
      this.scene.add(beacon);
      st.emblemMesh = beacon;

      const lamp = new THREE.PointLight(0xff9f43, 6.2, 7.5, 1.6);
      lamp.position.set(st.x, 2.8, st.z + 0.1);
      this.scene.add(lamp);
    } else if (st.id === 'duel' || st.id === 'danmaku') {
      // Glowing Retro Pixel Arcade Cabinet
      const tex = createArcadeTex(
        st.id === 'duel' ? '#c592ff' : '#6ce8ff',
        st.id === 'duel' ? 'duel' : 'danmaku',
      );
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x20182d, roughness: 0.8 });
      const frontMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color(st.color),
        emissiveIntensity: 0.42,
        roughness: 0.55,
      });
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.35, 1.15), [
        sideMat, sideMat, sideMat, sideMat, frontMat, sideMat,
      ]);
      cab.position.set(st.x, 1.18, st.z - 0.15);
      cab.castShadow = true;
      cab.receiveShadow = true;
      this.scene.add(cab);

      const glow = new THREE.PointLight(st.color, 8.5, 8.5, 1.0);
      glow.position.set(st.x, 1.7, st.z + 0.9);
      this.scene.add(glow);
    } else if (st.id === 'board') {
      // Hanging Trophy Noticeboard above fireplace
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 1.25),
        new THREE.MeshBasicMaterial({
          map: createFloatingPropTex('board'),
          transparent: true,
          alphaTest: 0.2,
        }),
      );
      board.position.set(st.x, 3.05, -5.25);
      this.scene.add(board);
      st.emblemMesh = board;
    } else if (st.id === 'mirror') {
      const mirror = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.65),
        new THREE.MeshBasicMaterial({
          map: createFloatingPropTex('mirror'),
          transparent: true,
          alphaTest: 0.2,
          side: THREE.DoubleSide,
        }),
      );
      mirror.position.set(st.x, 1.0, st.z);
      mirror.rotation.y = 0.4;
      this.scene.add(mirror);
      st.emblemMesh = mirror;
    }

    // Floating 2D projected station nameplate
    const el = document.createElement('div');
    el.className = 'hd2d-station-tag';
    el.innerHTML = `<span class="st-title">${st.label}</span><span class="st-sub">${st.sub}</span>`;
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.activateStation(st);
    });
    this.labelsLayer.appendChild(el);
    st.labelEl = el;
  }

  private addBarrel(x: number, z: number) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.34, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: 0x6e4326, roughness: 0.88 }),
    );
    body.position.y = 0.36;
    body.castShadow = true;
    const band1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.375, 0.375, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0x2c2832, metalness: 0.5, roughness: 0.5 }),
    );
    band1.position.y = 0.2;
    const band2 = band1.clone();
    band2.position.y = 0.54;
    g.add(body, band1, band2);
    g.position.set(x, 0, z);
    this.scene.add(g);
    this.barrels.push({ mesh: g, x, z, vx: 0, vz: 0 });
  }

  private buildWaypointRing() {
    this.waypointMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.38, 8),
      new THREE.MeshBasicMaterial({
        color: 0xffe282,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    );
    this.waypointMesh.rotation.x = -Math.PI / 2;
    this.waypointMesh.visible = false;
    this.scene.add(this.waypointMesh);
  }

  private createActorEntity(data: HallActorData, isMe: boolean): ActorEntity {
    const group = new THREE.Group();
    group.position.set(data.x, 0, data.z);

    // Contact shadow
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.75),
      new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    group.add(sh);

    // Upright 2.5D HD-2D pixel sprite billboard (receives real dynamic lights!)
    const tex = getHeroFrameTex(data.avatar, 0);
    const spriteMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.25,
      roughness: 0.75,
      metalness: 0.04,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(0x3a2c22),
      emissiveIntensity: 0.35,
    });
    const spriteMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.42), spriteMat);
    spriteMesh.position.y = 0.74;
    spriteMesh.castShadow = true;
    group.add(spriteMesh);

    this.scene.add(group);

    // 2D projected crisp pixel nameplate + live chat/sticker bubble container
    const labelEl = document.createElement('div');
    labelEl.className = `hd2d-actor-hud ${isMe ? 'is-me' : ''}`;
    labelEl.innerHTML = `<div class="actor-bubble"></div><div class="actor-name">${this.esc(data.name)}</div>`;
    if (!isMe) {
      labelEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.cb.onPokePlayer(data.device_id);
      });
    }
    this.labelsLayer.appendChild(labelEl);

    return {
      id: data.device_id,
      name: data.name,
      avatar: data.avatar,
      title: data.title,
      isMe,
      x: data.x,
      z: data.z,
      y: 0,
      vy: 0,
      tx: data.x,
      tz: data.z,
      vx: data.vx,
      vz: data.vz,
      facing: data.facing,
      anim: data.anim || 'Idle',
      animClock: Math.random() * 4,
      dashTimer: 0,
      dashCd: 0,
      squashX: 1,
      squashY: 1,
      flashTimer: 0,
      stepAccum: 0,
      group,
      spriteMesh,
      spriteMat,
      labelEl,
      bubbleText: null,
      bubbleSticker: null,
      bubbleUntil: 0,
      seatedTable: null,
      seatIdx: null,
    };
  }

  public syncSnapshot(snap: any, myDeviceId: string) {
    this.myId = myDeviceId;
    this.currentRoomMode = snap.game_mode || 'LiarsDeck';
    this.isRoomPlaying = !!snap.game_view;
    const onlineSeats = (snap.seats || []).filter((s: any) => s.online);
    this.onlineCount = Math.max(1, onlineSeats.length);
    this.tables = Array.isArray(snap.tables) ? snap.tables : [];

    const prevTable = this.myTableId;
    const prevSeat = this.mySeatIdx;
    this.myTableId = snap.my_table_id || null;
    this.mySeatIdx = typeof snap.my_seat_idx === 'number' ? snap.my_seat_idx : null;

    let list: HallActorData[] = snap.hall_actors || [];
    if (!list.length && onlineSeats.length) {
      list = onlineSeats.map((s: any, i: number) => ({
        device_id: s.device_id,
        name: s.name,
        avatar: s.avatar,
        title: s.title || '',
        x: ((i % 5) - Math.min(2, (onlineSeats.length - 1) / 2)) * 1.45,
        z: 2.8,
        vx: 0,
        vz: 0,
        facing: 1,
        anim: 'Idle',
        station: null,
      }));
    }
    this.syncActors(list);

    // Map authoritative per-table seats onto every 3D actor so players physically sit on stools!
    const seatByDevice = new Map<string, { tableId: string; seatIdx: number }>();
    for (const t of this.tables) {
      for (const s of t.seats || []) {
        seatByDevice.set(s.device_id, { tableId: t.table_id, seatIdx: s.seat_idx });
      }
    }
    for (const [id, ent] of this.actors.entries()) {
      const seat = seatByDevice.get(id);
      if (seat) {
        const [sx, sz, facing] = stoolWorldPos(seat.tableId, seat.seatIdx);
        const justChanged = ent.seatedTable !== seat.tableId || ent.seatIdx !== seat.seatIdx;
        ent.seatedTable = seat.tableId;
        ent.seatIdx = seat.seatIdx;
        ent.tx = sx;
        ent.tz = sz;
        ent.facing = facing;
        ent.anim = 'Sit';
        if (justChanged) {
          ent.vy = Math.max(ent.vy, 4.1);
          ent.squashX = 0.84;
          ent.squashY = 1.24;
          if (ent.isMe) {
            this.seatGraceTimer = 0.48;
            this.moveOutAccum = 0;
            this.waypoint = null;
            this.waypointMesh.visible = false;
            this.vfx.spawnFootstepDust(sx, sz);
          }
        }
      } else {
        const wasSeated = ent.seatedTable !== null;
        ent.seatedTable = null;
        ent.seatIdx = null;
        if (wasSeated) {
          ent.anim = 'Idle';
          ent.vy = Math.max(ent.vy, 3.6);
          if (ent.isMe) {
            const d = list.find((a) => a.device_id === id);
            if (d) {
              ent.x = d.x;
              ent.z = d.z;
            }
          }
        }
      }
    }

    if (prevTable !== this.myTableId || prevSeat !== this.mySeatIdx) {
      this.moveOutAccum = 0;
    }

    this.updateStationBadges();
  }

  public syncActors(list: HallActorData[]) {
    const alive = new Set<string>();
    for (const d of list) {
      alive.add(d.device_id);
      const isMe = d.device_id === this.myId;
      let ent = this.actors.get(d.device_id);
      if (!ent) {
        ent = this.createActorEntity(d, isMe);
        this.actors.set(d.device_id, ent);
      } else {
        ent.name = d.name;
        ent.avatar = d.avatar;
        ent.title = d.title;
        if (!isMe) {
          ent.tx = d.x;
          ent.tz = d.z;
          ent.vx = d.vx;
          ent.vz = d.vz;
          ent.facing = d.facing;
          ent.anim = d.anim || 'Idle';
        }
        const nmEl = ent.labelEl.querySelector('.actor-name');
        if (nmEl) nmEl.textContent = d.name;
      }
    }
    for (const [id, ent] of this.actors.entries()) {
      if (!alive.has(id)) {
        this.scene.remove(ent.group);
        ent.labelEl.remove();
        this.actors.delete(id);
      }
    }
  }

  private updateStationBadges() {
    const byId = new Map<string, TableSummaryData>();
    for (const t of this.tables) byId.set(t.table_id, t);

    for (const st of this.stations) {
      const subEl = st.labelEl?.querySelector('.st-sub');
      if (!subEl) continue;
      const t = byId.get(st.id);
      if (!t) continue;
      const count = (t.seats || []).length;
      st.labelEl?.classList.remove('is-live', 'is-playing');
      if (t.phase === 'InGame') {
        subEl.textContent = `对局中 (${count}/${t.max_seats}) · 按 E 观战`;
        st.labelEl?.classList.add('is-playing');
      } else if (count > 0) {
        const names = (t.seats || [])
          .slice(0, 2)
          .map((s) => s.name)
          .join('、');
        const extra = count > 2 ? `等${count}人` : '';
        subEl.textContent = `等待中 (${count}/${t.max_seats}) · ${names}${extra}`;
        st.labelEl?.classList.add('is-live');
      } else {
        subEl.textContent = `${st.sub} · 按 E 坐下`;
      }
    }
  }

  public onChatBubble(deviceId: string, text: string | null, sticker: string | null) {
    const ent = this.actors.get(deviceId);
    if (!ent) return;
    ent.bubbleText = text;
    ent.bubbleSticker = sticker;
    ent.bubbleUntil = performance.now() + 3600;
    ent.squashX = 1.24;
    ent.squashY = 0.82;
    this.refreshBubbleDom(ent);
  }

  public onStickerBurst(ev: { device_id: string; sticker: string; vfxKind?: string; label?: string }) {
    this.onChatBubble(ev.device_id, ev.label || null, ev.sticker);
    const ent = this.actors.get(ev.device_id);
    const x = ent ? ent.x : 0;
    const z = ent ? ent.z : 0;
    this.vfx.castSpell(ev.vfxKind || 'Confetti', x, z);
    if (ent) {
      ent.vy = 4.6;
      ent.flashTimer = 0.14;
    }
  }

  public onVfxBurst(ev: { from_id: string; target_id?: string | null; kind: string }) {
    const tgt = (ev.target_id && this.actors.get(ev.target_id)) || this.actors.get(ev.from_id);
    const x = tgt ? tgt.x : 0;
    const z = tgt ? tgt.z : 0;
    this.vfx.castSpell(ev.kind, x, z);
    if (ev.kind === 'PixelNuke' || ev.kind === 'Lightning' || ev.kind === 'SwordSlash') {
      this.hitStopTimer = ev.kind === 'PixelNuke' ? 0.065 : 0.042;
      this.cameraTrauma = Math.min(1, this.cameraTrauma + (ev.kind === 'PixelNuke' ? 0.85 : 0.45));
    }
    if (tgt) {
      tgt.flashTimer = 0.18;
      tgt.squashX = 1.32;
      tgt.squashY = 0.74;
      tgt.vy = Math.max(tgt.vy, 3.6);
    }
  }

  public onActionBurst(ev: { device_id: string; kind: string; x: number; z: number }) {
    const ent = this.actors.get(ev.device_id);
    if (ev.kind === 'Dash') {
      this.vfx.spawnDashBurst(ev.x, ev.z);
      if (ent) { ent.squashX = 1.35; ent.squashY = 0.78; }
    } else if (ev.kind === 'Hop') {
      this.vfx.castSpell('Confetti', ev.x, ev.z);
      if (ent) { ent.vy = 5.4; ent.squashX = 0.82; ent.squashY = 1.28; }
    } else if (ev.kind === 'KickProp') {
      this.vfx.spawnFootstepDust(ev.x, ev.z);
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.22);
    } else if (ev.kind === 'Wave') {
      this.vfx.castSpell('MagicCircle', ev.x, ev.z);
      if (ent) {
        ent.vy = 4.6;
        ent.squashX = 0.85;
        ent.squashY = 1.25;
        this.onChatBubble(ev.device_id, '招手！快来坐！', null);
      }
    } else if (ev.kind === 'TableSlam') {
      this.vfx.castSpell('FireBurst', ev.x, ev.z);
      this.hitStopTimer = 0.032;
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.42);
      if (ent) {
        ent.vy = 3.8;
        ent.squashX = 1.42;
        ent.squashY = 0.68;
        ent.flashTimer = 0.12;
        this.onChatBubble(ev.device_id, '拍桌！搞快点！', null);
      }
    } else if (ev.kind === 'Toast') {
      this.vfx.castSpell('CoinRain', ev.x, ev.z);
      this.vfx.castSpell('Confetti', ev.x, ev.z);
      if (ent) {
        ent.vy = 5.0;
        ent.squashX = 0.86;
        ent.squashY = 1.24;
        this.onChatBubble(ev.device_id, '干杯！这把必赢！', null);
      }
    } else if (ev.kind === 'SitDown') {
      this.vfx.spawnFootstepDust(ev.x, ev.z);
      if (ent) {
        ent.vy = Math.max(ent.vy, 3.8);
        ent.squashX = 1.24;
        ent.squashY = 0.8;
        this.onChatBubble(ev.device_id, '入座！', null);
      }
    } else if (ev.kind === 'StandUp') {
      this.vfx.spawnFootstepDust(ev.x, ev.z);
      if (ent) {
        ent.vy = Math.max(ent.vy, 3.6);
        ent.squashX = 0.86;
        ent.squashY = 1.22;
      }
    }
  }

  public triggerTableAction(kind: 'Wave' | 'TableSlam' | 'Toast') {
    const me = this.actors.get(this.myId);
    const st = this.myTableId ? this.stations.find((s) => s.id === this.myTableId) : null;
    const fxX = kind === 'Wave' ? (me?.x ?? 0) : (st?.x ?? me?.x ?? 0);
    const fxZ = kind === 'Wave' ? (me?.z ?? 0) : (st?.z ?? me?.z ?? 0);
    this.onActionBurst({ device_id: this.myId, kind, x: fxX, z: fxZ });
    this.cb.onSound(kind === 'TableSlam' ? 'slam' : kind === 'Toast' ? 'spell' : 'hop');
    this.cb.onAction(kind, fxX, fxZ);
  }

  private refreshBubbleDom(ent: ActorEntity) {
    const el = ent.labelEl.querySelector('.actor-bubble') as HTMLElement | null;
    if (!el) return;
    if (!ent.bubbleText && !ent.bubbleSticker) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    el.style.display = 'inline-flex';
    const stHtml =
      ent.bubbleSticker && this.cb.getStickerHtml
        ? this.cb.getStickerHtml(ent.bubbleSticker)
        : '';
    const txtHtml = ent.bubbleText ? `<span>${this.esc(ent.bubbleText)}</span>` : '';
    el.innerHTML = stHtml + txtHtml;
  }

  /* ---- INPUT CONTROLS ---- */
  public setJoystick(dx: number, dy: number) {
    this.joyX = Math.max(-1, Math.min(1, dx));
    this.joyY = Math.max(-1, Math.min(1, dy));
    if (Math.hypot(this.joyX, this.joyY) > 0.15) this.waypoint = null;
  }

  public triggerDash() {
    const me = this.actors.get(this.myId);
    if (!me || me.dashCd > 0) return;
    if (me.seatedTable) {
      this.triggerHop();
      return;
    }
    me.dashTimer = 0.18;
    me.dashCd = 0.55;
    me.squashX = 1.36;
    me.squashY = 0.76;
    this.vfx.spawnDashBurst(me.x, me.z);
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.18);
    this.cb.onSound('dash');
    this.cb.onAction('Dash', me.x, me.z);
  }

  public triggerHop() {
    const me = this.actors.get(this.myId);
    if (!me || me.y > 0.05) return;
    me.vy = 5.6;
    me.squashX = 0.8;
    me.squashY = 1.3;
    this.vfx.castSpell('Confetti', me.x, me.z);
    this.cb.onSound('hop');
    this.cb.onAction('Hop', me.x, me.z);
  }

  public triggerInteract() {
    if (this.nearestStation) {
      this.activateStation(this.nearestStation);
      return;
    }
    if (this.nearestFriend) {
      this.cb.onPokePlayer(this.nearestFriend.id);
      return;
    }
    this.triggerHop();
  }

  private activateStation(st: StationDef) {
    this.cb.onSound('interact');
    if (st.id === 'liars' || st.id === 'doudizhu' || st.id === 'duel' || st.id === 'firepower') {
      this.cb.onSitTable(st.id);
    } else if (st.id === 'board') this.cb.onOpenLeaderboard();
    else if (st.id === 'mirror') this.cb.onOpenProfile();
    else if (st.id === 'danmaku') {
      this.vfx.spawnDanmakuPreview(st.x, st.z + 1.0);
      this.hitStopTimer = 0.04;
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.3);
      this.cb.onToast('万级弹幕引擎已就绪 · M5 即将开放弹幕生存街机！');
    }
  }

  private onKeyDown(e: KeyboardEvent) {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (document.querySelector('.modal-backdrop')) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      this.keys.add(k);
      this.waypoint = null;
    } else if (k === ' ' || k === 'shift') {
      if (!e.repeat) {
        e.preventDefault();
        this.triggerDash();
      }
    } else if (k === 'j' || k === 'f') {
      if (!e.repeat) this.triggerHop();
    } else if (k === 'e') {
      if (!e.repeat) this.triggerInteract();
    }
  }

  private onKeyUp(e: KeyboardEvent) {
    this.keys.delete(e.key.toLowerCase());
  }

  private onCanvasClick(e: PointerEvent) {
    // When seated at a table, ignore floor waypoints so camera & character stay comfortably perched.
    if (this.myTableId) return;
    // Raycast click onto floor plane (handles 0deg & 90deg rotated mobile viewports!)
    const rect = this.renderer.domElement.getBoundingClientRect();
    const scaler = document.getElementById('stage-scaler');
    const rotated = scaler?.classList.contains('is-rotated');
    let nx: number, ny: number;
    if (rotated) {
      nx = (e.clientY - rect.top) / rect.height;
      ny = 1 - (e.clientX - rect.left) / rect.width;
    } else {
      nx = (e.clientX - rect.left) / rect.width;
      ny = (e.clientY - rect.top) / rect.height;
    }
    const ndc = new THREE.Vector2(nx * 2 - 1, -(ny * 2 - 1));
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(plane, hit)) {
      const tx = Math.max(-this.BOUND_X, Math.min(this.BOUND_X, hit.x));
      const tz = Math.max(this.BOUND_Z_MIN, Math.min(this.BOUND_Z_MAX, hit.z));
      this.waypoint = { x: tx, z: tz };
      this.waypointMesh.position.set(tx, 0.06, tz);
      this.waypointMesh.visible = true;
      this.vfx.spawnFootstepDust(tx, tz);
    }
  }

  /* ---- MAIN 60 FPS SIMULATION & RENDER LOOP ---- */
  private loop(now: number) {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame((t) => this.loop(t));

    // Strict 60 FPS frame cap (prevents 144Hz/240Hz GPU waste!)
    if (now - this.lastNow < 15.8) return;
    const rawDt = Math.min(0.05, (now - this.lastNow) / 1000);
    this.lastNow = now;
    if (document.hidden) return;

    // Hit-Stop (顿帧) freezes simulation briefly while keeping camera shake crisp!
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      this.renderFrame();
      return;
    }

    const dt = rawDt;
    this.elapsed += dt;

    this.stepLocalPlayer(dt, now);
    this.stepActors(dt, now);
    this.stepBarrels(dt);
    this.stepEnvironment(dt);
    this.vfx.step(dt, this.elapsed);
    this.stepCamera(dt);
    this.renderFrame();
    this.projectHudLabels();
  }

  private stepLocalPlayer(dt: number, now: number) {
    const me = this.actors.get(this.myId);
    if (!me) return;

    let ix = this.joyX;
    let iz = this.joyY;
    if (this.keys.has('w') || this.keys.has('arrowup')) iz -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iz += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;

    // When seated at a table, stay perched smoothly on our stool!
    // Holding movement keys/joystick for 0.28s smoothly stands up and leaves the table.
    if (me.seatedTable) {
      if (this.seatGraceTimer > 0) {
        this.seatGraceTimer = Math.max(0, this.seatGraceTimer - dt);
      } else if (Math.hypot(ix, iz) > 0.35) {
        this.moveOutAccum += dt;
        if (this.moveOutAccum > 0.28) {
          this.moveOutAccum = 0;
          this.cb.onLeaveTable();
        }
      } else {
        this.moveOutAccum = 0;
      }
      const k = 1 - Math.exp(-15 * dt);
      me.x += (me.tx - me.x) * k;
      me.z += (me.tz - me.z) * k;
      me.vx = 0;
      me.vz = 0;
      me.anim = 'Sit';
      this.nearestStation = this.stations.find((s) => s.id === me.seatedTable) || null;
      return;
    }

    if (Math.hypot(ix, iz) < 0.08 && this.waypoint) {
      const dx = this.waypoint.x - me.x;
      const dz = this.waypoint.z - me.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.35) {
        this.waypoint = null;
        this.waypointMesh.visible = false;
      } else {
        ix = dx / d;
        iz = dz / d;
      }
    }

    const mag = Math.hypot(ix, iz);
    if (mag > 1) {
      ix /= mag;
      iz /= mag;
    }

    if (me.dashCd > 0) me.dashCd = Math.max(0, me.dashCd - dt);
    const isDashing = me.dashTimer > 0;
    if (isDashing) me.dashTimer = Math.max(0, me.dashTimer - dt);

    const speed = isDashing ? 12.6 : 5.4;
    if (mag > 0.08) {
      me.vx = ix * speed;
      me.vz = iz * speed;
      if (Math.abs(ix) > Math.abs(iz)) me.facing = ix < 0 ? 2 : 3;
      else me.facing = iz < 0 ? 1 : 0;
      me.anim = isDashing ? 'Dash' : 'Walk';
    } else if (isDashing) {
      const dirX = me.facing === 2 ? -1 : me.facing === 3 ? 1 : 0;
      const dirZ = me.facing === 1 ? -1 : me.facing === 0 ? 1 : 0;
      me.vx = dirX * speed;
      me.vz = dirZ * speed;
      me.anim = 'Dash';
    } else {
      me.vx *= Math.pow(0.001, dt);
      me.vz *= Math.pow(0.001, dt);
      me.anim = me.y > 0.05 ? 'Hop' : 'Idle';
    }

    let nx = Math.max(-this.BOUND_X, Math.min(this.BOUND_X, me.x + me.vx * dt));
    let nz = Math.max(this.BOUND_Z_MIN, Math.min(this.BOUND_Z_MAX, me.z + me.vz * dt));

    // Solid furniture AABB collision (smooth slide around tables & arcades)
    for (const st of this.stations) {
      const hw = st.colHalfW + 0.36;
      const hd = st.colHalfD + 0.32;
      const dx = nx - st.x;
      const dz = nz - st.z;
      if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
        const penX = hw - Math.abs(dx);
        const penZ = hd - Math.abs(dz);
        if (penX < penZ) nx = st.x + (dx >= 0 ? hw : -hw);
        else nz = st.z + (dz >= 0 ? hd : -hd);
      }
    }

    me.x = nx;
    me.z = nz;

    // Proximity check to stations & friends
    let bestSt: StationDef | null = null;
    let bestStDist = 99;
    for (const st of this.stations) {
      const d = Math.hypot(me.x - st.x, me.z - st.z);
      if (d <= st.radius + 0.35 && d < bestStDist) {
        bestStDist = d;
        bestSt = st;
      }
    }
    this.nearestStation = bestSt;

    let bestFr: ActorEntity | null = null;
    let bestFrDist = 2.0;
    for (const other of this.actors.values()) {
      if (other.isMe) continue;
      const d = Math.hypot(me.x - other.x, me.z - other.z);
      if (d < bestFrDist) {
        bestFrDist = d;
        bestFr = other;
      }
    }
    this.nearestFriend = bestFr;

    // 20 Hz lightweight network sync (0 bytes/s while idle!)
    const moving = Math.hypot(me.vx, me.vz) > 0.15 || me.y > 0.05;
    if ((moving || this.lastSentMoving) && now - this.lastNetSend >= 50) {
      this.lastNetSend = now;
      this.lastSentMoving = moving;
      this.cb.onMove({
        x: Math.round(me.x * 100) / 100,
        z: Math.round(me.z * 100) / 100,
        vx: Math.round(me.vx * 100) / 100,
        vz: Math.round(me.vz * 100) / 100,
        facing: me.facing,
        anim: me.anim,
        station: bestSt ? bestSt.id : null,
      });
    }
  }

  private stepActors(dt: number, now: number) {
    for (const a of this.actors.values()) {
      if (!a.isMe) {
        // Butter-smooth spring interpolation for remote friends
        const k = 1 - Math.exp(-14 * dt);
        a.x += (a.tx - a.x) * k;
        a.z += (a.tz - a.z) * k;
      }

      // Vertical hop physics
      if (a.y > 0 || a.vy !== 0) {
        a.vy -= 17.5 * dt;
        a.y += a.vy * dt;
        if (a.y <= 0) {
          a.y = 0;
          a.vy = 0;
          a.squashX = 1.24;
          a.squashY = 0.78;
          this.vfx.spawnFootstepDust(a.x, a.z);
        }
      }

      // Recover squash & stretch smoothly
      const sk = 1 - Math.exp(-12 * dt);
      a.squashX += (1 - a.squashX) * sk;
      a.squashY += (1 - a.squashY) * sk;

      // Hit-flash pure white glow decay (returns cleanly to warm ambient self-lit baseline)
      if (a.flashTimer > 0) {
        a.flashTimer = Math.max(0, a.flashTimer - dt);
        if (a.flashTimer > 0) {
          a.spriteMat.emissive.setHex(0xffffff);
          a.spriteMat.emissiveIntensity = 1.6;
        } else {
          a.spriteMat.emissive.setHex(0x3a2c22);
          a.spriteMat.emissiveIntensity = 0.35;
        }
      }

      // Multi-frame walk / idle animation
      const speed = Math.hypot(a.vx, a.vz);
      a.animClock += dt * (speed > 0.35 ? 9.5 : 2.6);
      const frame =
        speed > 0.35
          ? 2 + (Math.floor(a.animClock) % 2)
          : Math.floor(a.animClock) % 2;
      const nextTex = getHeroFrameTex(a.avatar, frame);
      if (a.spriteMat.map !== nextTex) {
        a.spriteMat.map = nextTex;
        a.spriteMat.needsUpdate = true;
      }

      // Footstep dust puffs while walking
      if (speed > 1.2 && a.y < 0.05) {
        a.stepAccum += dt * speed;
        if (a.stepAccum > 1.85) {
          a.stepAccum = 0;
          this.vfx.spawnFootstepDust(a.x, a.z);
        }
      }

      // Flip horizontally when facing left; perched smoothly on stool when seated!
      const isSeated = a.seatedTable !== null;
      const sitBoost = isSeated ? (a.seatedTable === 'duel' ? 0.04 : 0.26) : 0;
      const sitBob = isSeated && a.y < 0.02 ? Math.sin(this.elapsed * 3.4 + (a.seatIdx || 0) * 1.4) * 0.035 : 0;
      const flip = a.facing === 2 ? -1 : 1;
      a.group.position.set(a.x, 0, a.z);
      a.spriteMesh.position.y = 0.72 * a.squashY + a.y + sitBoost + sitBob;
      a.spriteMesh.scale.set(a.squashX * flip, a.squashY, 1);

      // Expire chat/sticker bubble
      if (a.bubbleUntil > 0 && now >= a.bubbleUntil) {
        a.bubbleUntil = 0;
        a.bubbleText = null;
        a.bubbleSticker = null;
        this.refreshBubbleDom(a);
      }
    }
  }

  private stepBarrels(dt: number) {
    const me = this.actors.get(this.myId);
    for (const b of this.barrels) {
      if (me) {
        const dx = b.x - me.x;
        const dz = b.z - me.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.78 && d > 0.01) {
          const kick = Math.max(4.5, Math.hypot(me.vx, me.vz) * 1.15);
          b.vx = (dx / d) * kick;
          b.vz = (dz / d) * kick;
          this.vfx.spawnFootstepDust(b.x, b.z);
          this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.12);
          this.cb.onAction('KickProp', b.x, b.z);
        }
      }
      b.vx *= Math.pow(0.06, dt);
      b.vz *= Math.pow(0.06, dt);
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      if (Math.abs(b.x) > this.BOUND_X - 0.5) { b.x = Math.sign(b.x) * (this.BOUND_X - 0.5); b.vx *= -0.6; }
      if (b.z < this.BOUND_Z_MIN + 0.5 || b.z > this.BOUND_Z_MAX - 0.3) {
        b.z = Math.max(this.BOUND_Z_MIN + 0.5, Math.min(this.BOUND_Z_MAX - 0.3, b.z));
        b.vz *= -0.6;
      }
      b.mesh.position.set(b.x, 0, b.z);
      b.mesh.rotation.z -= b.vx * dt * 0.4;
    }
  }

  private stepEnvironment(dt: number) {
    // Flickering fireplace glow & animated pixel flame texture
    const flick = 9.5 + Math.sin(this.elapsed * 13) * 1.1 + Math.cos(this.elapsed * 21) * 0.8;
    this.hearthLight.intensity = flick;
    const hTex = Math.floor(this.elapsed * 6) % 2 === 0 ? this.hearthTex0 : this.hearthTex1;
    const hMat = this.hearthMesh.material as THREE.MeshStandardMaterial;
    if (hMat.map !== hTex) {
      hMat.map = hTex;
      hMat.needsUpdate = true;
    }

    // Float station emblems & highlight active proximity station ring!
    for (const st of this.stations) {
      const isNear = this.nearestStation?.id === st.id;
      if (st.ringMesh) {
        const mat = st.ringMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = isNear ? 0.65 + 0.25 * Math.sin(this.elapsed * 8) : 0.22;
        st.ringMesh.rotation.z += dt * (isNear ? 1.2 : 0.25);
      }
      if (st.emblemMesh) {
        const baseY = st.id === 'board' ? 3.05 : st.id === 'mirror' ? 1.0 : 1.85;
        st.emblemMesh.position.y = baseY + Math.sin(this.elapsed * 3.0 + st.x) * 0.1;
      }
      if (st.labelEl) {
        st.labelEl.classList.toggle('is-near', isNear && this.myTableId !== st.id);
      }
    }

    if (this.waypointMesh.visible) {
      this.waypointMesh.rotation.z += dt * 3.5;
    }
  }

  private stepCamera(dt: number) {
    const me = this.actors.get(this.myId);
    let targetPos: THREE.Vector3;
    let lookTarget: THREE.Vector3;

    const seatedSt = this.myTableId
      ? this.stations.find((s) => s.id === this.myTableId) || null
      : null;

    if (seatedSt) {
      // Cinematic HD-2D close-up table framing! Keeps the lively game hall in soft bokeh behind.
      if (seatedSt.id === 'duel') {
        targetPos = new THREE.Vector3(seatedSt.x - 0.15, 5.2, seatedSt.z + 6.4);
        lookTarget = new THREE.Vector3(seatedSt.x - 0.15, 0.85, seatedSt.z + 0.55);
      } else {
        targetPos = new THREE.Vector3(seatedSt.x, 6.1, seatedSt.z + 7.2);
        lookTarget = new THREE.Vector3(seatedSt.x, 0.35, seatedSt.z + 0.55);
      }
    } else {
      const focusX = me ? me.x * 0.42 : 0;
      const focusZ = me ? me.z * 0.34 : 0;
      const zoom = this.nearestStation ? -0.9 : 0;
      targetPos = new THREE.Vector3(focusX, 9.8 + zoom * 0.45, 12.5 + focusZ + zoom * 0.75);
      lookTarget = new THREE.Vector3(focusX, 0.35, focusZ - 0.65);
    }

    const k = 1 - Math.exp(-5.5 * dt);
    this.camera.position.lerp(targetPos, k);

    // Quadratic trauma shake
    this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.9);
    const shake = this.cameraTrauma * this.cameraTrauma;
    const sx = (Math.random() - 0.5) * shake * 0.55;
    const sy = (Math.random() - 0.5) * shake * 0.45;
    this.camera.lookAt(lookTarget.x + sx, lookTarget.y + sy, lookTarget.z);

    this.postMat.uniforms.uTime.value = this.elapsed;
    this.postMat.uniforms.uTrauma.value = shake;
  }

  private renderFrame() {
    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCam);
  }

  private projectHudLabels() {
    const v = new THREE.Vector3();
    for (const st of this.stations) {
      if (!st.labelEl) continue;
      // When zoomed in seated at a table, hide other stations' nameplates so focus stays crystal-clear on our table!
      if (this.myTableId && st.id !== this.myTableId) {
        st.labelEl.style.display = 'none';
        continue;
      }
      const yOff = st.id === 'board' ? 2.55 : st.id === 'duel' || st.id === 'danmaku' ? 2.15 : 2.25;
      v.set(st.x, yOff, st.z).project(this.camera);
      if (v.z > 1) {
        st.labelEl.style.display = 'none';
        continue;
      }
      st.labelEl.style.display = '';
      const px = Math.max(7, Math.min(93, (v.x * 0.5 + 0.5) * 100));
      const py = Math.max(8.5, Math.min(92, (-v.y * 0.5 + 0.5) * 100));
      st.labelEl.style.left = `${px.toFixed(2)}%`;
      st.labelEl.style.top = `${py.toFixed(2)}%`;
    }
    for (const a of this.actors.values()) {
      const sitBoost = a.seatedTable ? (a.seatedTable === 'duel' ? 0.04 : 0.26) : 0;
      v.set(a.x, 1.65 + a.y + sitBoost, a.z).project(this.camera);
      if (v.z > 1 || v.x < -1.15 || v.x > 1.15 || v.y < -1.15 || v.y > 1.15) {
        a.labelEl.style.display = 'none';
        continue;
      }
      a.labelEl.style.display = '';
      const px = (v.x * 0.5 + 0.5) * 100;
      const py = (-v.y * 0.5 + 0.5) * 100;
      a.labelEl.style.left = `${px.toFixed(2)}%`;
      a.labelEl.style.top = `${py.toFixed(2)}%`;
    }
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    this.renderer.domElement.removeEventListener('pointerdown', this.pointerDownHandler);
    this.rt.dispose();
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}
