# Queue — 实时项目进度追踪 (Live Progress Tracker)

> **最后更新**　2026-12-25（现代大厅与十二夜联机版合并）
> **维护约定**：每完成一个阶段或关键改动，Agent 与协作者必须同步更新本文件，确保任何人随时接手都能 10 秒明确：**目标是什么 → 做到哪一步了 → 下一步干什么**。

---

## 现代大厅与火力过载合并（2026-12-25）

合并基线为火力分支 `4bc3a27c5dc5cea0ed3208785cb9aea36c9cc898` 和现代大厅 `1ad02f1c7689c1e23e7c541f15ce629f0eaf9605`。保留两套客户端和各自的服务端入口。下一步验证背包结算、后期换阵及客户端展示。

## 火力分支 · 难度曲线与进阶（2026-12-25）

基线 `b1c54a0e0e09b8b0ec9f9bb2d42a237426de487e`，实现 `87313d5efc7190eb3a3d94a8e88a416d7f25b5a9`。首日开局者可切换普通或进阶。前 3 夜相同，进阶蜂后与巨像携带护卫。服务端统一计算战前预览和实际生命。调整弹链、热机、炽焰和礼炮，降低简单堆叠的收益。[难度参数、对照和复测方法](firepower-overload/README.md)

- 协议与服务端独立工作区通过 53 项常规测试，另单独跑完 1,200 局模拟。四人固定购物每组 100 局，纯武器两档均未通关，加速不调位各胜 1 局，交错摆放分别胜 14 局与 3 局。种子 95 进阶终战原阵容胜，改为同类集中或只替换一项黄金技能均败。
- TypeScript、Vite、Windows x64 服务端构建通过。Edge 四会话实测第 2 位玩家开局切换，队友就绪锁定，同步战前情报和次日状态。四端首夜均为 14.6 秒、城墙 92、伤害 80 / 70 / 80 / 70。单人复查购买、仓库拖放、出售和试射。检查 1280×720、844×390 和 390×844，另以种子 95 的模拟帧回放巨像战，检查四人六位数伤害显示。
- 下一步安排真人试玩，比较第 9、11 夜漏怪、不同流派的终战表现和单人难度。未执行线上部署或 Windows 客户端发布。

## 火力分支 · 多人十二夜（2026-12-25）

基线 `a9ccdd50b04d95937a0c142a645ba3df9c15fbb3`，实现 `86bce02658d9b6f3aae327bf0e6e4aedf9aa059e`。沿用酒馆多人桌和设备重连，支持 1–4 名真人分头整备、共同守墙、私有试射和观战。独立商店、拖放炮架与仓库、技能品质图标、动态炮台与虫群已接入。服务端每秒结算 20 次，按人同步 3 秒滚动 DPS 和当夜累计有效伤害。[运行说明与参数](firepower-overload/README.md)

- 协议和服务端独立工作区 48 项测试通过，涵盖四人正常购物通关、伤害归属、重连和商店事务。TypeScript 检查、Vite 构建和 Windows x64 服务端 release 构建通过。
- 本地 Edge 端到端验证单人、四个独立浏览器会话同桌，实测购买、仓库换位、出售、空场试射、入夜、战报和第二天。最后一轮四端结果均为 12.35 秒、城墙 92、伤害 75 / 65 / 75 / 65。检查了 1280×720、844×390 与 390×844 下的界面和顶栏，另用测试数据检查四人高伤害首领战显示。
- 下一步安排异地真人试玩，重点观察第 5、6 夜平衡、整局耗时和设备帧率。未执行线上部署或 Windows 客户端发布。

## 零、v3.0 现代写实 HD-2D 10 人大厅大重构进度（分支 `v3/modern-tavern`，独立 `v3.0.x` 发版）

> **隔离约定**：`main` 与现有 `v2.0.x` Release 保持完全不动；v3.0 在独立分支 `v3/modern-tavern` 推进，采用 **Godot 4.4（Forward+/Mobile · GDScript 原生桌面客户端）+ Rust Tokio 独立无头专服重构**，先完善大厅与专服框架，再统一整合小游戏。

- [x] **Phase 0 — 仓库深度审计与技术路线对齐**
  - 完成全量源码审计与性能诊断（定位 v2.0 13 盏实时 PointLight + 壁炉 6 面体阴影、ACES 未生效、3.6 倍 Mixels、`HallMove` 10 人广播风暴等瓶颈），与负责人敲定 **Godot 4.4 原生客户端 + Rust 无头专服重构 + 独立 `v3.0.x` 发版**路线。
- [x] **Phase 1 — 现代写实 HD-2D 60 帧性能灰盒验证（Godot 4.4.1 无头校验全通过）**
  - **资产与 Blender 管线**：新增 `tools/blender/{prepare_assets.py,bake_lightmap.py}` 与零依赖生成器 `tools/assets/generate_greybox_assets.py`，产出严格锁定 **`32 px/m`**（零 Mixels）的现代 6 大 PBR 像素贴图组（水磨石地板/红砖/胡桃木/拉丝不锈钢/哑光皮革/霓虹与雨夜窗景）、3 组静态合批真二进制 `.glb` 模型（11 个表面 100% 校验具备 `UV1` + 无重叠 `UV2`）、解析预烘焙冷暖 `tavern_lightmap.png`，以及 `36×56 px`（2.8 头身，选择性描边 + RGB 调色板遮罩）共享角色图集；全部像素贴图锁定无损导入（`compress/mode=0`, `detect_3d/compress_to=0`）。
  - **三层解耦内核与渲染管线 (`client-godot/`)**：
    - 常驻核心层：`AppConstants`、`ObjectPool`、`LightPool`（硬上限 ≤ 4/6 槽动态点光，超限优雅退化为自发光粒子）、`QualityManager`（高/均衡/流畅三档自适应，流畅档切 Blob 影并关景深）、`PlayerRegistry`（10 人色盲友好高辨识专属色标）、`GlobalPresentationBus`（顿帧、创伤震动、F4 灰度可读性检视、0.8s 现代几何快切）、`NetworkTransport` 抽象接口与 `NetworkManager`。
    - 渲染与角色：`modern_hd2d_surface.gdshader`（UV1 Nearest PBR + UV2 线性 Lightmap + ReflectionProbe）、`hd2d_lit_sprite.gdshader`（全实时受光 + 42% 法线抬升防面部发黑 + Alpha Scissor 轮廓影 + 实例级 10 色调色板 + 1/cos(28°) 俯视压扁补偿 + 8–12 FPS 像素步进对比 60 FPS 位移）、`ModernVfxManager`（窗外雨丝 + 漂浮微尘 + 对象池化高清彩纸/火花）。
    - 现代派对 UI：`ModernTheme`（现代无衬线字体链 + `tnum` 等宽数字、深色磨砂毛玻璃、8–12px 圆角）、`PillBubblePool`（对象池化现代胶囊气泡 + 108%→100% 弹簧动效）、`LobbyHud`、`PerfHud`（实时 FPS/帧耗时/Draw Call/光源池/UV2 红线监控）。
  - **CI 与自动化验证**：新增隔离工作流 `.github/workflows/v3-godot.yml`（仅监听 `v3/**`，支持人工触发独立 `v3.0.x` 预发布且脚本强拒覆盖任何现有或 `v2.*` Release）；已在 OrbStack Docker 官方 **Godot 4.4.1** 容器中实测 `--import` 与 `Phase1SmokeTest.tscn` **13/13 项检查 100% PASS**。
- [x] **Phase 2 — 家用独立无头专服 (`crates/server_core` + `crates/dedicated_v3`) 与 10 人联机骨架打通**
  - **纯无头 `crates/server_core`**（零渲染/零 IO/零异步运行时依赖）：抽象 `NetworkTransport` trait（含内存 `LoopbackTransport`，天然支持 Stage 2 进程内房主托管）；实装小端定点数二进制协议（10 人 20Hz 快照仅 **124 字节/帧** ≈ 2.48 KB/s 单客户端）；实现房间邀请码 + `SERVER_AUTH_KEY` 鉴权、单房硬上限 10 人、全局房间/连接上限、防洪限流、15s 心跳超时、断线重连槽位恢复，以及真正从 `HashMap` 删除空房间的 60s 僵尸房 Room GC。
  - **超轻量家用专服 (`crates/dedicated_v3` + `Dockerfile.v3` + `docker-compose.v3.yml`)**：零外部 HTTP/WS 依赖的 RFC 6455 文本+二进制 WebSocket 专服（开启 `TCP_NODELAY` 与 `/health` 探针），静态 musl 编译进 `FROM scratch` 容器仅 **657 KB**（内存限制 32 MB）。
  - **Godot 4.4 联机接入与真机 E2E 验收**：实装 `BinaryCodec.gd`、`WebSocketDedicatedTransport.gd`（内置可调模拟延迟队列用于弱网压测）、`NetworkManager.gd`、`ConnectOverlay.gd`（`F2` 现代毛玻璃连接弹窗 + `Enter` 气泡聊天条）及 60 FPS 弹簧插值；已在 OrbStack Docker 中实测 657 KB Rust 专服与多 Godot 4.4.1 客户端在 **150ms 模拟外网延迟**下跑通鉴权拒绝、20Hz 二进制同步、跨端气泡与断线重连（`Phase2NetSmokeTest.tscn` **7/7 PASS**）。
- [x] **Phase 3 — 三层大整合 + 现代大厅微玩具 + 首个 60 秒高频玩法闭环（《高压霓虹炸弹》）**
  - **权威服务端玩法卡带 (`crates/server_core/src/games/neon_bomb.rs`)**：实现 `MiniGameEngine` 生命周期契约并挂载进 `dedicated_v3`（60 秒对局、1–2 颗定时霓虹炸弹、0.65s 免疫防抖贴脸冲刺甩锅、最后 15 秒 FEVER 断电缩圈、极限甩锅加分与 `MVP · 拆弹王 / 极限甩锅手 / 首爆倒霉蛋` 颁奖；静态 scratch 镜像依然仅 **657 KB**）。
  - **大厅零等待微玩具与空间化开局**：实装 2 只可抛掷精酿酒杯（弧线飞行 + 搞笑命中闪白）、1 只可踢动滚动大酒桶、DJ 台 4 套现代曲风与全场冷暖/霓虹灯光联动，以及中央发光集结投票区与 `[F7]` 一键开局。
  - **完整 60 秒三层闭环 (`Main.gd` + `Scene_MiniGame_NeonBomb.gd` + `PartyOverlays.gd`)**：跑通 `现代酒馆大厅 → 0.8s 现代几何快切 → 3 秒视觉规则卡 → 60 秒高压霓虹炸弹（最后 15s 全场断电仅留缩圈与炸弹强光） → 8 秒等宽数字战绩颁奖台 → 返回大厅展示胜者 MVP 光环`；全套 Rust 单测 + Godot 4.4.1 `Phase1/2/3` 端到端测试 **35/35 项 100% PASS**。
- [x] **Phase 4 — 正式现代写实 PBR 美术精修 + Blender Cycles 烘焙管线 + 潮流换装与轻兵法玩法扩充**
  - **容器化真实 Blender 3.4.1 Cycles 烘焙与倒角建模 (`tools/blender/build_modern_tavern.py`)**：在 OrbStack Docker 隔离环境中运行真实 Blender Cycles 多反弹光线追踪烘焙，产出 `1024×1024` 含真实吧台/高脚凳/卡座光追接触阴影与冷暖霓虹溢色的 `tavern_lightmap.png`，并导出 3 组倒角工业风 `.glb` 合批（共 11 个表面，100% 通过 `UV1 32 px/m` + 无重叠 `UV2` 双通道校验），宿主机 macOS 零污染。
  - **聚光灯潮流换装展台 (`WardrobeOverlay.gd` · `[F8]`)**：支持实时切换 4 套现代街头穿搭（共享图集不打断合批）、10 色盲友好高辨识调色板（Palette Swap Shader）与昵称修改，在线模式下同步广播至专服全房。
  - **第二款 60 秒轻兵法玩法热插拔验证 (`tactical_zones.rs` + `Scene_MiniGame_TacticalZones.gd` · `[F9]`)**：实装 **《10 秒极速博弈站位》**（5 回合×10 秒、末轮 Fever 双倍积分、金库 `≤2人分900 / ≥3人警报0分` vs 稳健保底 `+120` vs 劫掠偷金库 `+260`），严格走 `IMiniGameLifecycle` / `MiniGameEngine` 契约零耦合热插拔接入；全套 Rust 4/4 单测 + Godot 4.4.1 `Phase 1/2/3/4` **40/40 项端到端校验 100% PASS**。
- [x] **Phase 4.2 — 精致 3D 像素风（KayKit 精雕 3D 英雄 + 76 套动作 + 像素着色器/描边/SubViewport）+ 暖木夜晚酒馆光影**
  - **真 3D 精雕英雄 × 精致像素渲染管线 (`pixel3d_hero.gdshader` + `pixel3d_outline.gdshader` + `SubViewport 480×270 Nearest`)**：引入 CC0 1.0 开源精雕 **KayKit Adventurers 1.0** 五大奇幻冒险者 3D 骨骼模型（`Knight` 圣殿骑士、`Mage` 奥术魔导、`Rogue_Hooded` 暗影刺客、`Rogue` 森林游侠、`Barbarian` 狂战酒豪 + 实体木质啤酒杯 `mug_full.gltf`），并为其编写**4 阶像素明暗分层 + 4×4 Bayer 有序抖动 + 1px 选择性彩色像素描边 + 12 FPS 像素步进骨骼帧率**，配合 `480×270` 统一像素网格 `SubViewport`（`[F3]` 支持 `精致 480×270 / 经典 384×216 / 细腻 640×360` 实时切换）与原生高清现代派对 UI 分层合成，彻底兼具“真 3D 立体模型与 76 套流畅动作”和“精致统一的像素艺术质感”。
  - **76 套完整骨骼动画与互动**：每位英雄原生内置 76 套手K骨骼动作（`Idle / Walking / Running / Cheer / Interact / Spellcast_Raise / 1H_Melee_Attack_Slice_Diagonal / Dualwield_Melee_Attack_Slice / 1H_Ranged_Shoot / Use_Item / Jump_Full_Short / Sit_Floor_Idle / Throw / Hit_A` 等）；大厅支持 `1–6` 快捷键一键触发、`[F8]` 换装台实时点击试演，以及 9 名 AI 伙伴差异化酒馆生活演出。
  - **暖木地板与夜晚酒馆氛围升级**：将冷暗反光水磨石地板重制为**哑光暖色蜂蜜橡木宽木板（roughness 0.72–0.84）+ 中央与卡座红金编织酒馆挂毯地毯 + 温暖干邑皮革卡座**；重新烘焙暖金火光 Cycles `1024×1024` Lightmap，新增 **3 盏钟摆摇曳黄铜吊灯 + 吧台跳动炉火盆 + 双侧冷蓝月光窗束 + 64 颗漂浮火星**（实时动态点光仍严格受控 `≤ 6` 红线内）。
  - **同画风 3D 像素酒馆陈设 + 实时 3D 排行榜电视墙**：接入 11 款 CC0 **KayKit Dungeon** 精雕酒馆道具（铁箍可踢大木桶、桌台三头黄铜烛台、铁艺壁挂火把、红底盾徽战旗、标签精酿酒瓶、带沫木酒杯、角落酒窖木桶堆/木箱与黄金宝箱），统一套用像素抖动与 1px 选择性描边着色器；右侧壁挂大屏升级为实时响应 `PlayerRegistry` 的 **Top 5 酒馆风云榜**。
- [x] **Phase 5 — 三连自主迭代精修（音频总线 + 空间化互动 + 第三款玩法《激光派对》+ 点地/手柄操控 + `v3.0.0-alpha.2`）**
  - **迭代 1（无依赖程序化酒馆音频总线 + 空间互动站）**：新增 `TavernAudioBus`（开机零外置音轨预烘焙 4 首匹配 DJ 曲风的酒馆 BGM 循环 + 11 套脚步/冲刺/砸酒杯/干杯/激光/倒计时/胜利音效，支持 `[M]` 键与底栏一键静音）；大厅新增**吧台倒酒干杯、烛光卡座入座歇息、DJ 台切歌换灯**动态悬浮提示条，以及红金地毯前缘 **3 块空间化踩点选图光圈**（站稳 2.5s 带音效倒计时自动快切开局）。
  - **迭代 2（第 3 款 60 秒高频热插拔玩法《断电危机 · 激光派对》）**：双端实现 `crates/server_core/src/games/laser_party.rs` + `Scene_MiniGame_LaserParty.{gd,tscn}`（`[F10]` / 空间光圈一键启动，含断电压暗酒馆、旋转霓虹激光扫射、落雷预警圈、冲刺推人互坑与末 15 秒 FEVER 双光束加速），仍严守 `LightPool ≤ 6` 红线。
  - **迭代 3（点地移动 + 手柄操控 + Stage 2 回环验证 + Phase 5 自动化校验）**：新增鼠标左键点地行走与发光像素目的地光圈、手柄摇杆与按键映射、Rust `LoopbackTransport` 零 IO 三游戏轮换单测（证明 Stage 2 房主托管零耦合就绪），以及覆盖全套特性的 `Phase5IterationSmokeTest.tscn` 并接入 CI。

---

---

## 一、项目总目标 (Goals)

打造一款供好友排位/开黑间隙游玩的 **HD-2D 像素风多人互动酒馆派对平台（Queue 2.0）**：
1. **可自由操控的《元气骑士》式互动游戏大厅**：控制像素小人在酒馆中自由走动、冲刺、跳跃、踢木桶、吹牛聊天、发像素表情包、互相砸 3D 光照像素特效，**走到具体游戏桌/街机前互动开局**（取代干巴巴的列表）。
2. **《八方旅人》式 HD-2D 视觉质感**：Three.js WebGL2 2.5D 透视景深（Tilt-Shift DoF）、实时动态点光源与暖色壁炉/吊灯阴影、像素辉光（Bloom）、顿帧（Hit-Stop）、挤压拉伸与连贯动作手感。
3. **60 FPS 统一帧率上限 + 可承载大量弹幕的游戏引擎底座**：面向未来接入万级弹幕射击/实时动作类派对小游戏，同时兼顾低占用与手机端 16:9 锁定视角零滚动。
4. **双端一致 & 极简分发**：手机/网页端 + 未来 Tauri v2 统一 Windows `Queue.exe` 共享同一套 HD-2D 引擎；服务端运行在本地 macOS OrbStack Docker + Cloudflare DDNS（端口 `7777`）。

---

## 二、目前已做到哪一步 (Current Completed State)

### 基础盘 (`v1.x` · 稳定运行)
- [x] **服务端与公网联机基础设施**：Rust Tokio 单端口 `7777`（TCP JSON / HTTP / WebSocket 自动识别）、OrbStack 双容器（`pixel-tavern-server` + `pixel-tavern-ddns`）、有线单网卡、三端防假死心跳重连、GitHub Actions 自动测试与 Windows `Queue.exe` 打包发布。
- [x] **四款完整联机小游戏卡带**：**骗子酒馆**（桌面共枪/各自持枪）、**欢乐斗地主**（叫抢反抢/底牌翻倍/记牌器/托管/划牌选牌）、**蓄能对决**（1V1 + 已优化人机 AI）、**火力过载 v0.13**（1-4 人合作 60 FPS 实时塔防，含 27 建筑×20 模块邻接构筑与按住接管炮台）。
- [x] **吹牛聊天室 + 12 款像素表情包 + 8 种全房像素特效**：支持 40 条历史消息、像素棋盘格转场、三款游戏关键事件像素特效联动。

### Queue 2.0 已完成里程碑 (`M0` → `M2`)
- [x] **M0 — 60 FPS 统一封顶 & 引擎脚手架**
  - Windows `Queue.exe` 动画帧率已由 `30 FPS (33ms)` 升级为 **`60 FPS (16.67ms)`**（静止与切后台依然保持 `0% CPU`）。
  - Web 端 `PixelVFX` 与 Three.js HD-2D 渲染循环统一锁定 **60 FPS 上限**（144Hz/240Hz 屏不空跑）。
  - 已建立 `AGENTS.md`、`docs/ROADMAP.md`、`docs/PROGRESS.md` 与 `frontend/`（Vite + TypeScript + Three.js，构建产物 `web/hd2d-hall.js` gzip 仅 `132 KB`）。
- [x] **M1 — 服务端可走动大厅同步协议 (`HallWorld`)**
  - `crates/protocol` 新增向后兼容的 `HallActor`、`HallAnimKind`、`HallActionKind`、`ClientMsg::{HallMove, HallAction}` 与 `ServerMsg::{HallSync, HallActionBurst}`。
  - `crates/server/src/room.rs` 实装 20Hz 轻量大厅空间同步（无人移动时 `0 bytes/s` 带宽）、NaN/越界安全钳位、掉线清理与单元测试。
- [x] **M2 — Three.js WebGL2 HD-2D 可自由行走的酒馆大厅**
  - **《八方旅人》HD-2D 渲染管线**：暖色吊灯 + 摇曳壁炉火光 + 街机霓虹点光源 + `PCFSoftShadowMap` 实时软阴影 + 自定义单 Pass **Tilt-Shift 景深（DoF）与 Warm Pixel Bloom** 着色器。
  - **《元气骑士》式自由漫游与动作手感**：8 位全身体态多帧像素小人（待机呼吸 + 4 向行走 + 冲刺残影 + 跳跃落地挤压拉伸 + 脚步尘土 + 受击闪白 + Hit-Stop 顿帧 + 镜头创伤震动）；支持 PC `WASD / 方向键 / 点击地板行走 / Space 冲刺 / J 跳跃 / E 互动` 与手机端 **虚拟摇杆 + 跳跃/冲刺/互动触控键**（兼容 90° 竖屏自动旋转）。
  - **6 大物理走近互动站点 + 可踢动酒馆木桶**：
    - 🔫 **骗子酒馆赌桌**（悬浮左轮 + 4 把木凳，走近按 `E` 坐下开局）
    - 🃏 **欢乐斗地主方桌**（悬浮大王小王 + 3 把木凳，走近按 `E` 坐下开局）
    - ⚔ **蓄能对决格斗街机**（紫金霓虹街机，走近按 `E` 挑战）
    - ✨ **弹幕试炼街机**（青色发光街机，按 `E` 现场释放 64 发 GPU 实例化螺旋弹幕预览）
    - 🏆 **壁炉 · 车队处刑榜公告牌**（走近按 `E` 看战绩榜）
    - 🪞 **换装穿衣镜**（走近按 `E` 改昵称与像素角色形象）
  - **持久化 WebGL2 视口**：聊天/发表情时 WebGL 场景不重建、零卡顿，气泡与 3D 光照特效直接砸在走动小人身上（并保留右上角一键「卡片视图」兼容切换）。
- [x] **M2.1 — 室内游戏厅亮色灯光 + 弹窗层级修复 + LOL 风格回车聊天**
  - **明亮温暖室内游戏厅光影**：重构地板/石墙/木护墙板/红金地毯为暖亮木质与温馨街机配色，接入 `ACESFilmicToneMapping`、强室内环境光与半球光、3 盏低衰减顶置吊灯与 4 盏壁灯，调轻雾气与暗角，彻底告别偏暗观感。
  - **修复处刑榜/规则/档案弹窗被大厅遮挡**：调整 `#hd2d-persistent-host`（`z-index: 5`）与 `#app-shell`（`z-index: 30`）层叠上下文关系，并对大厅模式启用点击穿透，确保所有弹窗永远清晰置顶、键盘不误触角色行走。
  - **去掉右侧文字栏 → 英雄联盟风格回车呼出聊天**：HD-2D 大厅扩展为全宽 `1160×584` 视野；默认仅在左下角半透明悬浮显示最近消息并在 8 秒无新消息后自动淡出，按 `Enter`（或点右下角 `聊天`）呼出输入框、12 款像素表情包与 8 种全房特效，回车发送后自动收起，`Esc` 随时关闭。
- [x] **M2.2 — 多桌独立并发游戏厅 + HD-2D 无缝入座等待体验**
  - **多桌完全独立并发（不再拉全员进同一桌）**：重构 `crates/server/src/room.rs` 为多桌架构（`liars` / `doudizhu` / `duel` / `firepower` 各拥有独立 `seats`、`engine`、`generation` 与定时节拍），支持 A/B 玩骗子酒馆的同时 C/D/E 打欢乐斗地主或合作游玩《火力过载》，其余人继续在 HD-2D 大厅自由漫游聊天。
  - **HD-2D 大厅即等待室（彻底告别平面等待页割裂感）**：走近任意桌子按 `E` 或点击即可让小人跳上对应木凳入座，镜头平滑拉近呈现 HD-2D 桌边特写与虚化游戏厅背景；任意就座玩家或走近桌边的朋友均可一键开局（无房主锁），支持点击空位自由换座、按 `Esc`/移动摇杆随时离座，以及 **招手呼人 / 拍桌催促 / 举杯干杯 / 表情聊天** 等实时全房同步 3D 动作与粒子特效。
- [x] **M2.3 — 第 4 款联机玩法卡带：`《火力过载》v0.13` 四人合作实时塔防已整合上线 `main`**（源自 `docs/firepower-overload-v0.10`）
  - **双通道 20Hz 权威服务端 + 60 FPS 像素前端**：新增 `GameMode::Firepower`、`crates/protocol/src/firepower.rs` 与 `crates/server/src/games/firepower/`；战斗阶段服务端以独立 20Hz 逻辑步模拟并定向向本桌推送轻量 `ServerMsg::FirepowerFrame`，客户端 `frontend/src/firepower/` 采用离屏缓存 + 帧间插值 + 严格 60 FPS 相位锁渲染，并补齐网页端《火力过载》规则弹窗与 Service Worker `v10` 缓存刷新。
  - **完整落地 v0.13 规则**：27 座建筑、20 件模块、火/雷附魔、油火爆燃（含 3 目标次级连锁）与水雷导电、12 常规 + 6 特殊 + 3 精英 + 3 机制首领（铆钉母车 / 风箱巨兽 / 双轨熔炉）、10 金边词条、10 组携带者与掉落、4 现货商店（偏好/锁1/换1/扩格/撤销栈）与加工台（3 零件替代专材）、按住左键接管炮台/松手自动瞄准、支持 1~4 人开局（不足 4 人 AI 炮台协同补位）与 HD-2D 大厅中央 4 席独立战台；全部 23 项 Rust 单元测试通过。

---

## 三、下一步应该怎么做 (Next Steps: M3 → M6)

### Milestone M3 — 派对互动深度升级 & 更丰富的角色动作/道具
- [ ] 为 8 位像素小人增加「坐到桌子木凳上」的专属入座姿态、挥手/欢呼循环表情动作、与好友靠近时的互动动作（击掌/撞击弹飞）。
- [ ] 增加更多酒馆可交互派对道具（留声机切换酒馆像素 BGM、壁炉投柴火/浇冰霜变色、吧台干杯动作）。
- [ ] 在大屏与移动端进一步打磨受击闪白、多段连招特效与 3D 火焰/闪电粒子细节。

### Milestone M4 — 无缝进出牌桌转场 & 三款现有游戏 HD-2D 特效联动
- [ ] 优化从 HD-2D 大厅走近桌子 → 像素虹膜转场进入牌桌 → 打完退回大厅原站位（并保留酒馆记忆位置）的完整体验。
- [ ] 为骗子酒馆、欢乐斗地主、蓄能对决补齐统一 Hit-Stop 顿帧与高潮粒子连招反馈。

### Milestone M5 — 万级弹幕引擎底座 (`DanmakuEngine`) & 首个弹幕派对小游戏
- [ ] 基于 `THREE.InstancedMesh` 实装可复用的 `DanmakuEngine`（10,000 发弹幕池、螺旋/环形/自机狙/激光发射器、空间网格碰撞、擦弹火花与顿帧），确保 2,000+ 发光像素弹幕稳跑 60 FPS。
- [ ] 将大厅左上角的「弹幕试炼机」升级为完整可玩、可多人联机比拼生存时间的 **《酒馆弹幕生存试炼》** 卡带，作为后续协作者扩展弹幕类游戏的标准模板。

- [x] **M6 — Windows `Queue.exe` 统一 HD-2D 引擎壳（`tao` + `wry` 原生 WebView2）**
  - 彻底淘汰旧版纯软件渲染客户端，Windows `Queue.exe` 现已升级为极轻量（约 2–3 MB 单文件）的 `tao` + `wry` 原生 WebView2 桌面壳，复用系统硬件加速 WebGL2，**打开即进入完整的 3D HD-2D 漫游游戏大厅、多桌无缝入座等待室以及包含《火力过载》v0.13 在内的全部 4 款联机游戏**。
  - 启动时自动迁移旧版 `Queue.exe` 的 `device_id` / 昵称 / 头像档案（历史战绩与称号零丢失），并配合 GitHub Actions 每次推送自动新开独立版本号 Release（`v2.0.<构建号>`）。
