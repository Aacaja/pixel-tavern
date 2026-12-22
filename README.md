# 像素小酒馆 · Pixel Tavern

专为开黑排队打造的**纯 Rust 极轻量像素风联机小游戏**（首期玩法：**《骗子牌局》2~6 人动态适配**，底层解耦支持后续扩展更多小游戏）。

## 核心特性
- **极致低占用（无需浏览器）**：
  - **Windows 客户端 (`pixel-tavern.exe`)**：纯 Rust `winit + softbuffer` 纯 CPU 像素画布渲染，**0% GPU 占用**（绝不抢主游戏显卡与 FPS），单文件仅约 **2~3 MB**，运行内存 **~10~15 MB**，切回主游戏后自动 **0% CPU 休眠**。
  - **服务端 (`pixel-tavern-server`)**：纯 Rust `tokio` 单线程异步 TCP 服务，监听 **`7777`** 端口，常驻内存 **< 10 MB**，空闲 CPU **0%**。
- **开黑零负担流程**：
  - **无回合倒计时、无需点暂停/开始**：排位匹配上直接 `Alt+Tab` 切进主游戏，打完切回来接着出牌；轮到你行动时窗口标题栏自动提示 `【轮到你了!】`。
  - **全员关窗自动结束**：只要还有至少 1 人开着页面，对局永久存活；所有人都关闭窗口 10 秒后自动清理结束对局（防止最后一人误关/重连丢局）。
- **2~6 人动态局 + 长期战绩**：
  - 2~4 人自动发 20 张牌（6Q/6K/6A/2小丑），5~6 人自动扩容至 30 张牌（9Q/9K/9A/3小丑）；支持 **极速 4 发** / **经典 6 发** 左轮。
  - 每台设备首次打开弹出像素登记卡（选外号 + 8 款手绘像素头像），服务端按 `device_id` 长期保存战绩、胜率、影帝/抓鬼王/大冤种/防弹衣称号与处刑榜。
- **精致像素风 & 零体积 8-bit 音效**：
  - 手绘像素扑克牌、8 款像素头像、摇曳烛光、翻牌动画、旋转左轮弹仓、烟雾/火花/彩带粒子与震屏特效。
  - 纯代码实时合成复古 8-bit 音效（零音频文件体积），支持一键静音。

---

## GitHub Actions 云端自动编译（保持本地干净）

每次推送代码到 `main`，GitHub Actions 会自动：
1. 在 `windows-latest` 编译内置你公网地址的 **`pixel-tavern.exe`**；
2. 在 `macos-latest` 编译 macOS Apple Silicon 原生 **`pixel-tavern-server-macos-arm64`**（以及可选测试版 macOS 客户端）；
3. 自动上传到仓库的 **`latest` Release**，直接下载使用即可。

内置公网地址通过 GitHub Repository Secret `PIXEL_TAVERN_SERVER` 注入（格式如 `你的域名或IP:7777`），不会把家庭公网 IP 暴露在代码仓库里。

## 在 macOS 上运行服务端（端口 7777）

### 方式一：直接运行 GitHub 编译好的原生 macOS 服务端（最轻量）
```bash
chmod +x pixel-tavern-server-macos-arm64
BIND_ADDR=0.0.0.0:7777 DATA_DIR=./data ./pixel-tavern-server-macos-arm64
```

### 方式二：通过 OrbStack Docker 运行
```bash
docker compose up -d --build
```
战绩文件持久化保存在 `./data/tavern_stats.json`。

---

## 目录结构（可扩展框架）
- `crates/protocol`：通用通信协议、长期战绩模型、`GameEngine` 抽象接口（后续新增《大话骰》《政变》只需实现该 trait）。
- `crates/server`：轻量房间管理、2~6 人座位与观战队列、原子 JSON 持久化、`games/liars_deck.rs`。
- `crates/client`：纯 CPU 像素渲染引擎、系统字体像素化加载、手绘像素精灵、动画/粒子系统与 8-bit 合成音效。
