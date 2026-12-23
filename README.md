# Queue · 像素酒馆（多游戏卡带大厅框架）

专为开黑排队打造的**纯 Rust 精致像素风联机小游戏平台**，采用统一的 **Queue 卡带框架（`GameEngine` trait + `Box<dyn GameEngine>` 卡带槽 + 模块化双端渲染）**，大厅一键切换多种轻量化小游戏，全员同房无缝互联。

## 已内置游戏卡带

1. **《骗子酒馆》LiarsDeck（2~6 人）**
   - 支持 **桌面共枪（一把枪）** 与 **各自持枪（经典）**，自由搭配 6 发 / 4 发弹仓。
   - 2~4 人自动 20 张牌，5~6 人自动扩容 30 张牌；支持数字 `1-5` 选牌、`Space` 出牌、`Q` 质疑开牌。
2. **《斗地主》Doudizhu（3 人同房）**
   - 54 张牌各 17 张 + 3 张底牌，叫分抢地主、14 类完整牌型、炸弹 / 王炸 / 春天 / 反春天翻倍。
   - 手牌仅存服务端并按视角旋转下发；在线零倒计时，掉线回合 6 秒后由服务端 AI 自动托管不卡局。
   - 支持 `1-9` 选牌、`Space` 出牌、`Q` 不出、`H` 智能提示。
3. **《蓄能对决》Energy Duel（1V1 + 单人陪练）**
   - 四位像素英雄（剑客 / 刺客 / 骑士 / 时间旅者）盲选登场，同回合同时出招揭晓。
   - 6 血、2 攻、初始 2 能量，按 `1-4` 锁定储能 / 普攻 / 防御 / 重击，第 30 回合血量裁决。
   - 房间仅 1 人时可直接开启「单人陪练」与酒馆 AI 切磋；多人房按入座顺序对战、其余自动观战。

## 框架扩展架构

- **协议层 (`crates/protocol`)**：
  - `GameMode` 集中声明每张卡带的元信息（名称、人数范围、陪练支持、席位权限、排行榜策略）。
  - `GameEngine` trait 统一动作处理、在线状态、视角裁剪、事件序号与可选 `auto_beat` 调度。
  - 各游戏协议与纯规则引擎独立分模块（`model.rs` / `doudizhu.rs` / `duel.rs`）。
- **服务端 (`crates/server`)**：
  - `games::create_engine(...)` 卡带工厂统一装配，`room.rs` 仅持有 `Option<Box<dyn GameEngine>>` 与防过期 `generation`。
  - 零外部 HTTP/WS 依赖，单端口 `7777` 自动识别 HTTP / RFC 6455 WebSocket / 原生 TCP JSON；自动将模块化前端组装为单文件页面及 `/download/Queue.html`。
- **双端客户端**：
  - **Windows 原生独立客户端 (`Queue.exe`)**：纯 Rust `winit + softbuffer`，`0% GPU` 占用，后台 `~0.0% CPU` 休眠；`crates/client/src/ui/render/` 采用统一框架壳 + 各游戏独立渲染模块（`liars_deck.rs` / `doudizhu.rs` / `duel.rs`）。
  - **移动端 / 网页端 PWA (`web/`)**：统一大厅框架 (`web/index.html`) + 模块化卡带 (`doudizhu.{css,js}`、`duel.{css,js}`、`duel-art.json`)，支持一键安装或保存单文件 `Queue.html`。

## 服务端部署（OrbStack Docker）

复制 `.env.example` 为 `.env` 并填入 Cloudflare DDNS 配置后运行：

```bash
docker compose up -d --build
```

- 服务端默认监听 `7777/TCP`，持久化战绩保存在 `./data/tavern_stats.json`。
- 浏览器访问 `http://<你的域名或IP>:7777/` 即可直连游戏，或点击右上角保存本地单文件 `Queue.html`。

## 客户端构建（GitHub Actions）

- 每次推送到 `main`（或手动触发 Actions），自动运行全套协议、服务端、客户端无头视觉渲染测试，编译 Windows 独立 `Queue.exe` 并发布到 `latest` Release。
- 协作者通过分支 + Pull Request 合入 `main`，PR 自动运行完整 CI 检查且不会覆盖正式 Release。

## License

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)
