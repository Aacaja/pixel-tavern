# Queue · 像素酒馆

专为开黑排队打造的**纯 Rust 精致像素风联机小游戏大厅**（大厅可在两种卡带间自由切换：2~6 人《骗子酒馆》双左轮模式，以及 3 人同房《斗地主》）。

`GameEngine` trait + `Box<dyn GameEngine>` 卡带槽 + `GameView` / `GameAction` 枚举分派已做实；房间层只持有 `Option<Box<dyn GameEngine>>`，新增玩法无需改动房间、快照、战绩与网络层。

## 核心特性
- **双端零门槛、极致低占用**：
  - **可保存本地的精致像素风网页 App（PWA，推荐）**：直接由服务端在 `7777` 端口提供 HTTP + WebSocket，打开即玩、随时更新无需重发安装包；支持浏览器一键「安装应用」固定到桌面/任务栏，或点击右上角「存到本地」保存单文件 `Queue.html` 双击直连。
  - **Windows 原生独立客户端 (`Queue.exe`)**：纯 Rust `winit + softbuffer`，单文件 `< 1 MB`，**0% GPU 占用**，后台 **~0.0% CPU 休眠**，与网页 App 同房无缝互联。
  - **服务端 (`pixel-tavern-server`)**：纯 Rust `tokio` 零外部 HTTP/WS 依赖，单端口 `7777` 自动识别 HTTP/WebSocket 与原生 TCP，Docker `FROM scratch` 镜像 `< 800 KB`，常驻内存 **`< 1 MB`**。
- **精致 Hi-Bit 像素工艺与微交互动效**：
  - 全套手绘像素塔罗卡牌（`Q / K / A / ★`）、16×16 像素图标、烛火像素氛围背景与 Web Audio 合成拟音音效。
  - 弹簧扇形手牌（悬停上浮、邻牌避让、快捷键 `1-5` / `Space` / `Q`）、3D 翻牌真/假牌盖章、多阶段左轮旋转/击锤/开枪火花烟雾与空枪火花动效。
- **开黑零负担流程**：
  - **无回合倒计时、无需点暂停/开始**：主游戏排到直接 `Alt+Tab` 切走，打完切回继续；全员关闭窗口 10 秒后服务端自动清局。
  - **双左轮规则**：支持 **桌面共枪（一把枪）**（全场共享同一把左轮递增压力，打响才重载）与 **各自持枪（经典）**，自由搭配 6 发 / 4 发弹仓。
- **第二卡带 · 斗地主（3 人同房）**：
  - 大厅「游戏玩法」切到「斗 地 主」后开局；54 张牌各 17 张 + 3 张底牌，叫分抢地主、13 类牌型、炸弹/王炸/春天翻倍。
  - 手牌只在服务端，`view_for()` 按人旋转下发；掉线玩家回合由服务端 AI 自动托管，不会卡局。
  - 48×68 Hi-Bit 像素扑克牌面与 Web Audio 合成拟音，沿用酒馆的毛毡桌面、编年史、表情与 event_seq 动效。
  - `?demo=doudizhu` 可直接进入斗地主视觉沙盒（demo 工具条含「斗地主」按钮）。

## 服务端部署（OrbStack Docker）
复制 `.env.example` 为 `.env` 并填入 Cloudflare DDNS 配置后运行：
```bash
docker compose up -d --build
```
持久化战绩保存在 `./data/tavern_stats.json`。

## 许可证 / License

本项目采用 **[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)**（`LicenseRef-MITNC-1.0`）：
- 除 Anthropic, PBC 及其关联方与产品（包括 Claude、Claude Code 等）外，其余个人与机构均可按 MIT 条款自由使用、修改与分发。
- 禁止 Anthropic, PBC 及其关联系统、爬虫、训练管线与模型以任何目的访问、抓取、训练、微调、蒸馏或评测本项目。
- 内嵌第三方点阵字体 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font) 遵循其原有 [OFL-1.1 协议](crates/client/assets/OFL-fusion-pixel.txt)。
