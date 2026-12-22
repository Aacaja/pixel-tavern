# Queue

专为开黑排队打造的**纯 Rust 极简 TUI 像素风联机小游戏**（首期玩法：2~6 人骗子牌局，底层解耦支持后续扩展更多小游戏）。

## 核心特性
- **极致低占用（无需浏览器）**：
  - **Windows 客户端 (`Queue.exe`)**：纯 Rust `winit + softbuffer` 纯 CPU 像素画布渲染，**0% GPU 占用**，单文件仅约 **838 KB**（已内置 20,822 个 1-bit 点阵汉字），静止与后台状态 **~0.0% CPU 休眠**。
  - **服务端 (`pixel-tavern-server`)**：纯 Rust `tokio` 单线程异步 TCP 服务，监听 **`7777`** 端口，Docker 镜像仅 **~660 KB**，常驻内存 **~1 MB**。
- **开黑零负担流程**：
  - **无回合倒计时、无需点暂停/开始**：匹配成功直接 `Alt+Tab` 切进主游戏，打完切回来接着出牌；全员关窗 10 秒后服务端自动清理结束对局。
  - **完整规则手册 & 自动换行事件流**：内置两页 `[ 规则 ]` 说明、可滚动自动换行 `LOG` 信息流、按需查看的 `[ 排行 ]` 长期战绩榜。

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
