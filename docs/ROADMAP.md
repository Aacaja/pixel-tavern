# Queue 2.0 Master Roadmap — HD-2D Interactive Pixel Tavern & 60 FPS Game Engine

## 1. Core Vision

Transform **Queue** from a menu-based mini-game launcher into a **living, atmospheric HD-2D Pixel Tavern Party Hub** inspired by:
- **《八方旅人 (Octopath Traveler)》HD-2D Aesthetic**: Crisp nearest-neighbor pixel-art characters & furniture standing upright in a 2.5D tilted perspective tavern room, illuminated by flickering dynamic point lights (fireplace, brass wall sconces, neon arcade screens), soft directional shadows, subtle **tilt-shift Depth-of-Field (景深)**, and warm pixel-art bloom.
- **《元气骑士 (Soul Knight)》Walkable Interactive Lobby**: Instead of clicking a dry game list, players **control their own pixel character** walking/dashing around the tavern (WASD / Arrow keys on PC, virtual joystick + Dash/Interact buttons on mobile), bumping into friends, popping chat/sticker bubbles above their heads, casting procedural pixel spells, and **physically walking up to game tables & arcade cabinets** to sit down and play!
- **Party Game Juice & Feel (动作连贯性 + 顿挫感)**:
  - Locked **60 FPS** simulation & render loop (smooth on 60Hz, capped cleanly on 144Hz/240Hz monitors).
  - Multi-frame pixel walk/idle/dash/hop/sit animations with **squash & stretch**, footstep dust puffs, dash afterimages, and **Hit-Stop (顿帧 40–65ms)** + pure-white impact flashes on heavy hits, bombs, shots, and spells.
- **Future Bullet-Hell / Danmaku Scalability (面向大量弹幕的引擎底座)**:
  - GPU-instanced sprite/bullet batch renderer capable of **5,000–20,000 simultaneous pixel bullets & particles** at steady 60 FPS with spatial hash collision and pooled zero-GC memory.

---

## 2. Engine Architecture Decision

### Candidate Comparison

| Dimension | **Recommended: Three.js (WebGL2 HD-2D Engine) + Tauri v2 (`Queue.exe`)** | Godot 4 (GDScript / C#) | Bevy (Rust ECS) |
| :--- | :--- | :--- | :--- |
| **Authentic HD-2D (2.5D + Lights + Real DoF + Bloom)** | **Native 10/10** (real 3D camera, `NearestFilter` pixel billboards, `EffectComposer` tilt-shift DoF + UnrealBloom + dynamic point lights & shadow maps) | 10/10 (`Sprite3D` + `WorldEnvironment`) | 8/10 (custom shaders required) |
| **Danmaku / Bullet-Hell (10,000+ bullets @ 60 FPS)** | **Native 10/10** (`THREE.InstancedMesh` single draw call!) | 9/10 (`MultiMeshInstance2D`) | 10/10 |
| **Windows `Queue.exe` Size** | **~5–8 MB** (Tauri v2 uses Windows built-in WebView2) | 50–80 MB | 35–60 MB |
| **Mobile Web / Plain HTTP Compatibility** | **~500 KB gzip, works on plain HTTP `:7777` & iPhone Safari** | 30–40 MB WASM, threads **blocked** on plain HTTP (requires HTTPS COOP/COEP) | 15–30 MB WASM, slow mobile load |
| **Single Codebase (PC + Mobile)** | **100% unified** (zero duplicate UI/game code!) | Separate editor project, heavy web export | Separate from current HTML/JS |
| **Existing 3 Games Reuse** | **Zero rewrite** (existing Liar's Deck / Happy Doudizhu / Energy Duel mount seamlessly as overlays/scenes!) | Full rewrite of all 3 games & UI | Full rewrite |
| **Git & AI Agent Collaboration** | **10/10** (pure modular TypeScript/JS + Rust server, Playwright visual QA, zero `.tscn` merge conflicts) | Binary/scene editor conflicts | Long 10-min CI compiles |

### Recommended Architecture (`Option A`)
1. **Engine Layer (`engine/` or modular WebGL2 runtime bundled with Vite)**:
   - **Three.js WebGL2 HD-2D Renderer** strictly locked to **60 FPS** (fixed-timestep `1/60s` simulation + capped render loop, auto-sleeps when tab/window is hidden).
   - **HD-2D Pipeline**:
     - Tilted 2.5D Perspective Camera (`FOV ~32°`, gentle damped follow + smooth zoom-in when approaching a game table or interacting).
     - `THREE.NearestFilter` + `generateMipmaps = false` on ALL pixel-art textures (wood planks, stone hearth, felt tables, arcade cabinets, 8-hero animated spritesheets, 12 pixel stickers).
     - Real dynamic flickering **PointLights** (hearth fire, brass sconces, table pendant lamps, arcade screen glow) + soft shadow map + subtle **tilt-shift Depth-of-Field** (top & bottom soft blur, razor-sharp mid-plane!) + selective **Bloom** on embers, spells, and danmaku bullets.
   - **GPU-Instanced VFX & Danmaku Engine**:
     - Instanced particle pool (4,096 slots) + instanced bullet pool (16,384 slots) supporting fire plumes, chain lightning, frost novas, sword cross-slashes, magic circles, bouncing Noita-style ember sparks, coin rain, confetti, and future bullet-hell patterns.
   - **Juice & Game-Feel Controller**:
     - Global **Hit-Stop timer** (`freezeMs`), directional **Camera Trauma Shake** (quadratic decay), **Sprite Squash & Stretch**, **White Hit-Flash Shader**, **Pixel Checkerboard Wipe** scene transitions.
2. **Walkable Tavern World (`HallWorld`)**:
   - **Authoritative Lightweight Multiplayer Sync in Rust Server (`crates/server/src/hall.rs`)**:
     - Players send compact position/velocity/facing/action updates (`ClientMsg::HallMove`, `ClientMsg::HallAction`), server broadcasts delta/tick snapshots at `20 Hz` (only when players are moving — `0 bytes/s` when idle!).
     - Client applies local prediction + smooth spring interpolation for remote players so movement feels instant and butter-smooth even on 5G/Wi-Fi.
   - **Interactive Tavern Stations (Walk up + `E` / Tap to interact)**:
     1. **骗子酒馆赌桌 (Liar's Deck Table)** — Left-center round green-felt poker table with warm pendant lamp & glinting revolver; shows live seated players around the table!
     2. **欢乐斗地主方桌 (Happy Doudizhu Table)** — Center-right emerald card table with glowing Joker cards; 3 chairs around it!
     3. **蓄能对决格斗街机 (Energy Duel Arcade)** — Top-right glowing purple/gold pixel arcade cabinet with animated attract screen & sparks!
     4. **火力过载防线战台 (Firepower Overload v0.13 War Table)** — Center 4-seat tactical co-op tower defense station (`1-4人`, 20Hz authoritative sim + 60 FPS pixel battlefield, hold-to-aim turret takeover, 27 buildings × 20 modules!).
     5. **未来弹幕试炼街机 (Danmaku Sandbox Cabinet)** — Top-left glowing cyan arcade cabinet (powers Milestone M5 bullet-hell showcase & future action games!).
     6. **酒馆壁炉 & 互动道具** — Flickering fireplace (cast fire/frost onto it!), **车队处刑榜公告牌** (walk up to view leaderboard!), **换装穿衣镜** (change nickname/avatar/character!), **可踢动的酒馆木桶/板凳** (local physics bounce!).
3. **Unified Packaging (`Windows Queue.exe` + Mobile/Web)**:
   - **Web / Mobile**: Served directly by `pixel-tavern-server` on `:7777` (locked 16:9 viewport + mobile virtual thumbstick & Dash/Interact/Emote buttons on touch devices).
   - **Windows `Queue.exe`**: Packaged via **Tauri v2** (small ~5–8 MB native EXE using system WebView2, built on GitHub Actions `windows-latest`, connecting directly to built-in `PIXEL_TAVERN_SERVER`), replacing duplicate software-rendered UI while keeping zero-install simplicity!

---

## 3. Milestone Breakdown (M0 → M6)

| Milestone | Scope | Key Deliverable & Acceptance Criteria |
| :--- | :--- | :--- |
| **M0: Governance & 60 FPS Cap** | Docs setup (`AGENTS.md`, `ROADMAP.md`, `PROGRESS.md`) + immediate 60 FPS cap on current Web & `Queue.exe` | Progress docs live; both clients strictly capped at 60 FPS (`Queue.exe` upgraded from 30→60 FPS; Web capped from 144/240→60 FPS). |
| **M1: Multiplayer Hall Protocol & Server World** | Add `HallMove`, `HallAction`, `HallEmote`, `HallState` (20Hz movement/facing/anim/seat proximity sync) to `crates/protocol` & `crates/server` | 2+ clients sync smooth positions, dashes, hops, and table proximity in `#tavern` with unit tests & zero idle bandwidth. |
| **M2: HD-2D WebGL2 Engine Core & Walkable Tavern** | Three.js 2.5D HD-2D engine (nearest-neighbor pixel billboards, tiled tavern floor/walls/fireplace, dynamic point lights, soft shadows, tilt-shift DoF, bloom) + controllable animated pixel character (WASD + mobile virtual joystick) + 5 interactive stations | Walk freely around the HD-2D tavern at locked 60 FPS, see friends walking/dashing in real time, walk up to any game table to see glowing prompt & enter that game! |
| **M3: Party Feel, Action Polish & GPU Pixel VFX** | Multi-frame walk/idle/dash/sit/wave animations, squash & stretch, dash afterimages, footstep dust, hit-stop, white hit-flash, GPU-instanced 244-style VFX spells (fire, lightning, frost, slash, magic circle, coin rain, nuke) + floating chat & 12 pixel sticker bubbles above walking characters | Casting spells/stickers fires 3D-lit HD-2D VFX at target character's world position with crisp hit-stop & bounce physics; chat works seamlessly in-world. |
| **M4: Seamless Game Transitions & In-Game HD-2D Polish** | Pixel checkerboard/iris wipe from walking up to a table → entering Liar's Deck / Happy Doudizhu / Energy Duel → returning straight to your standing spot in the tavern; upgrade all 3 games with hit-stop & GPU VFX | Full loop tested end-to-end across all 3 games on Desktop + iPhone Landscape + iPhone Portrait 90°. |
| **M5: Bullet-Hell / Danmaku Engine Core (60 FPS 10k Bullets)** | Add reusable `DanmakuEngine` (GPU `InstancedMesh` bullet pools, spiral/ring/aimed/laser emitters, spatial hash hitbox, graze spark + hit-stop) + playable "酒馆弹幕生存试炼" mini-game at the Danmaku Arcade Cabinet | Stable 60 FPS with 2,000+ live glowing pixel bullets & bloom; clean cartridge API for friends (`WarLordYong`, `CousakoMICO`) to build new bullet-hell games! |
| **M6: Unified Windows `Queue.exe` Packaging (Tauri v2)** | Package the exact unified HD-2D engine as a slim Windows `Queue.exe` via GitHub Actions `windows-latest` & publish to `latest` Release | Single codebase powers both Windows `Queue.exe` and Mobile/Web with 100% HD-2D parity & automated CI release. |
