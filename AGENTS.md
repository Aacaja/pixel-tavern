# Queue (`pixel-tavern`) — Agent & Collaborator Onboarding Guide

> **Start here if you are an AI agent or a collaborator (`WarLordYong`, `CousakoMICO`, `Aacaja`).**
> Read this file + `docs/PROGRESS.md` first — you will know the exact goals, current status, and next step in under 60 seconds.

---

## 1. Quick Orientation

- **What is Queue?** A lightweight, high-craft pixel-art multiplayer party hub designed for friends queuing in competitive games (2–6 players on Windows & mobile browsers).
- **Current Architecture (`v1.x`, live on `main`)**:
  - `crates/protocol/` — Shared wire protocol (`ClientMsg`, `ServerMsg`, `RoomSnapshot`, `GameView`, `ChatMessage`, `StickerKind`, `VfxKind`) and pure game rule engines (`doudizhu`, `duel`).
  - `crates/server/` — Authoritative Rust Tokio server listening on port `7777` (auto-detects raw TCP JSON + HTTP + WebSocket on the same port), persistent JSON stats in `/data`, bundles `web/` into `/` and `/download/Queue.html`.
  - `crates/client/` — Native Windows desktop client (`Queue.exe`, ~1.1 MB software pixel renderer via `winit` + `softbuffer`).
  - `web/` — Unified 16:9 locked-viewport Web/Mobile PWA (auto-rotates 90° on portrait phones, bundles `index.html`, `doudizhu.{css,js}`, `duel.{css,js}`, `hall.{css,js}`, `vfx.js`, `sw.js`).
- **Next Major Evolution (`Queue 2.0`)**:
  - See [docs/ROADMAP.md](./docs/ROADMAP.md) for the full design of the **HD-2D Walkable Interactive Tavern Hall** (Octopath Traveler HD-2D aesthetic + Soul Knight free-roaming lobby + walk-up interactive game tables + 60 FPS GPU-accelerated WebGL2 engine ready for future bullet-hell/danmaku games).
  - See [docs/PROGRESS.md](./docs/PROGRESS.md) for the **live checklist** of what is done and what to execute next.

---

## 2. Hard Project Rules & Constraints

1. **Always keep `docs/PROGRESS.md` up to date**:
   - At the start and end of every milestone or PR, update `docs/PROGRESS.md` with exact commit SHA, what changed, what was visually verified, and the immediate next step.
2. **Keep local macOS clean**:
   - Do **NOT** install local Rust/MinGW toolchains on the host Mac.
   - **Server builds & live deployment**: Use OrbStack Docker:
     ```bash
     docker compose build --build-arg RUST_IMAGE=docker.m.daocloud.io/library/rust:1.85-alpine pixel-tavern-server
     docker compose up -d --no-build --force-recreate pixel-tavern-server
     ```
   - **Windows client builds & full `cargo test`**: Always built and verified on GitHub Actions (`windows-latest`), which automatically updates the rolling `latest` GitHub Release with `Queue.exe` ONLY.
3. **Security & Privacy**:
   - **NEVER** commit `.env`, API tokens, or private home DDNS domain names into git or docs. Use `PIXEL_TAVERN_SERVER` GitHub Secret / env vars.
4. **License**:
   - `MIT + NO CLAUDE License (MITNC-1.0)` — preserve `LICENSE` as-is.
5. **Visual & Gameplay Standards**:
   - **Strict 60 FPS ceiling** (never waste GPU/CPU at 144/240 FPS on high-refresh monitors; sleep cleanly when idle/backgrounded).
   - **Locked 16:9 viewport** on mobile phones (zero vertical scrolling; auto-90° landscape lock on portrait phones).
   - **Backwards-compatible protocol**: Always annotate newly added fields in `crates/protocol` with `#[serde(default)]`.
   - **Visual QA before pushing**: Capture screenshots (Desktop `1280×720`, iPhone Landscape `844×390`, iPhone Portrait `390×844`, plus CI Windows headless previews) and inspect every screen for clipping, overlap, or visual defects.

---

## 3. Repository Map

| Path | Responsibility |
| :--- | :--- |
| `crates/protocol/src/` | Wire messages (`wire.rs`), shared models (`model.rs`), cartridge trait (`game.rs`), rule engines (`doudizhu.rs`, `duel.rs`) |
| `crates/server/src/` | TCP/HTTP/WS server (`main.rs`, `http_ws.rs`), room/chat/VFX hub (`room.rs`), JSON persistence (`storage.rs`), game engines (`games/`) |
| `crates/client/src/` | Windows native client (`main.rs`, `net.rs`, `audio.rs`, `ui/vfx.rs`, `ui/render/{hall,liars_deck,doudizhu,duel}.rs`) |
| `web/` | Modular Web/Mobile frontend + procedural pixel VFX (`vfx.js`) + Game Hall (`hall.{css,js}`) + cartridges |
| `docs/ROADMAP.md` | Queue 2.0 Master Architecture & HD-2D Engine Design Spec |
| `docs/PROGRESS.md` | Live Task Ledger (Goals → Completed → Next Steps) |
| `docker-compose.yml` | OrbStack production stack (`pixel-tavern-server` on `:7777` + `pixel-tavern-ddns`) |
