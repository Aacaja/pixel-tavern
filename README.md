# Queue · 像素酒馆

本分支基于 Aacaja/pixel-tavern 的 89f67ef，在同一个大厅保留《骗子酒馆》，加入《蓄能对决》。服务端、Windows 客户端和网页端须使用本分支的配套版本。

## 试玩蓄能对决

Windows 试玩包解压后双击 Play.cmd，输入昵称并选择「推门入座 → 蓄能对决」。房间只有一名玩家时可选「单人陪练」。保持服务端窗口开启，结束时按 Ctrl+C。要在同一台电脑测试两名玩家，第二位玩家可打开 Queue.exe，用同一房间号和 127.0.0.1:7777 入座。普通浏览器的同一用户配置下多个标签页会共用身份。

从源代码构建可用 cargo test --workspace --locked 和 cargo build --release --workspace --locked。Windows 下把 Play.cmd 与 target/release 中的两个 exe 放在同一位置即可。仅本机运行也可指定 BIND_ADDR=127.0.0.1:7777 后运行 pixel-tavern-server。独立服务端沿用默认 0.0.0.0:7777。网页由服务端组装并提供，请勿直接打开 web/index.html。

- 双方从剑客、刺客、骑士、时间旅者中盲选，可以同角色。按入座顺序取两位愿意出战的在线玩家，其余观战。可在大厅让出席位。
- 每局独立。全员 6 血、2 攻、初始 2 能。刺客上限 4，其他角色上限 3。按 1 至 4 或点击按钮锁定储能、普攻、防御、重击。两人均提交后由服务端结算。
- 储能 +1，可在满能量时选择，受击仍然生效。普攻耗 1，只对储能造成 2 点。防御免费，格挡普攻。重击耗 3，穿防，对储能或防御造成 4 点，对普攻造成 3 点并压制普攻。普攻对普攻、重击对重击均对消，费用照付。
- 剑客累计命中两次回 1 能，含重击。刺客重击遇防御造成 6 点。骑士格挡普攻回 1 能。时间旅者非储能同招累计两次回 1 能。第 30 回合打完按剩余血量绝对值判胜，同血平局。对决不计入牌局排行榜。

玩法定义在 crates/protocol/src/duel.rs，服务端引擎及测试在 crates/server/src/games/duel.rs 和同名目录。网页与 Windows 端共享 web/duel-art.json。crates/server/src/http_ws.rs 在首次使用时嵌入新增网页模块，支持原有网页另存功能。

## 核心特性
- **双端零门槛、极致低占用**：
  - **可保存本地的精致像素风网页 App（PWA，推荐）**：直接由服务端在 `7777` 端口提供 HTTP + WebSocket，打开即玩、随时更新无需重发安装包；支持浏览器一键「安装应用」固定到桌面/任务栏，或点击右上角「存到本地」保存单文件 `Queue.html` 双击直连。
  - **Windows 原生独立客户端 (`Queue.exe`)**：纯 Rust `winit + softbuffer`，支持空闲休眠，与网页 App 同房无缝互联。
  - **服务端 (`pixel-tavern-server`)**：纯 Rust `tokio` 零外部 HTTP/WS 依赖，单端口 `7777` 自动识别 HTTP/WebSocket 与原生 TCP，可用 Docker 部署。
- **精致 Hi-Bit 像素工艺与微交互动效**：
  - 全套手绘像素塔罗卡牌（`Q / K / A / ★`）、16×16 像素图标、烛火像素氛围背景与 Web Audio 合成拟音音效。
  - 弹簧扇形手牌（悬停上浮、邻牌避让、快捷键 `1-5` / `Space` / `Q`）、3D 翻牌真/假牌盖章、多阶段左轮旋转/击锤/开枪火花烟雾与空枪火花动效。
- **开黑零负担流程**：
  - **无回合倒计时、无需点暂停/开始**：主游戏排到直接 `Alt+Tab` 切走，打完切回继续；全员关闭窗口 10 秒后服务端自动清局。
  - **双左轮规则**：支持 **桌面共枪（一把枪）**（全场共享同一把左轮递增压力，打响才重载）与 **各自持枪（经典）**，自由搭配 6 发 / 4 发弹仓。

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
