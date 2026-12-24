#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

mod audio;
mod config;
mod net;
mod ui;

use std::num::NonZeroU32;
use std::rc::Rc;
use std::time::{Duration, Instant};

use protocol::{GameView, ServerMsg};
use softbuffer::{Context, Surface};
use winit::application::ApplicationHandler;
use winit::dpi::PhysicalSize;
use winit::event::{ElementState, Ime, MouseButton, MouseScrollDelta, WindowEvent};
use winit::event_loop::{ActiveEventLoop, ControlFlow, EventLoop, EventLoopProxy};
use winit::keyboard::{Key, NamedKey};
use winit::window::{Window, WindowId};

use crate::audio::SoundBank;
use crate::config::LocalConfig;
use crate::net::{AppEvent, NetClient};
use crate::ui::canvas::{Canvas, LOGICAL_H, LOGICAL_W};
use crate::ui::font::UiFont;
use crate::ui::render::render_frame;
use crate::ui::sprites::CardAtlas;
use crate::ui::{AppState, ClientActionRequest, InputField, Screen, UiAction};

struct QueueApp {
    state: AppState,
    sound: SoundBank,
    canvas: Canvas,
    font: UiFont,
    atlas: CardAtlas,
    net: NetClient,
    window: Option<Rc<Window>>,
    _context: Option<Context<Rc<Window>>>,
    surface: Option<Surface<Rc<Window>, Rc<Window>>>,
    viewport: (usize, usize, usize, usize),
    focused: bool,
    last_title: String,
    dirty: bool,
    next_anim_frame: Option<Instant>,
}

impl QueueApp {
    fn new(proxy: EventLoopProxy<AppEvent>) -> Self {
        let cfg = LocalConfig::load();
        let sound = SoundBank::new(cfg.muted);
        let net = NetClient::spawn(proxy);
        let state = AppState::new(cfg);

        if state.config.configured && !state.config.name.trim().is_empty() {
            net.connect(state.config.server_addr.clone(), state.hello_msg());
        }

        let font = UiFont::load();
        let atlas = CardAtlas::build(&font);

        Self {
            state,
            sound,
            canvas: Canvas::new(LOGICAL_W, LOGICAL_H),
            font,
            atlas,
            net,
            window: None,
            _context: None,
            surface: None,
            viewport: (0, 0, LOGICAL_W, LOGICAL_H),
            focused: true,
            last_title: String::new(),
            dirty: true,
            next_anim_frame: None,
        }
    }

    fn sync_window_title(&mut self) {
        let title = self.state.desired_window_title();
        if title != self.last_title {
            self.last_title = title.clone();
            if let Some(win) = &self.window {
                win.set_title(&title);
            }
        }
    }

    fn mark_dirty(&mut self) {
        self.dirty = true;
    }

    fn map_cursor_to_logical(&self, px: f64, py: f64) -> (i32, i32) {
        let (ox, oy, dw, dh) = self.viewport;
        if dw == 0 || dh == 0 {
            return (-100, -100);
        }
        let lx = ((px - ox as f64) * LOGICAL_W as f64 / dw as f64).floor() as i32;
        let ly = ((py - oy as f64) * LOGICAL_H as f64 / dh as f64).floor() as i32;
        (lx, ly)
    }

    fn dispatch_client_req(&mut self, req: ClientActionRequest) {
        match req {
            ClientActionRequest::Reconnect => {
                self.net
                    .connect(self.state.config.server_addr.clone(), self.state.hello_msg());
            }
            ClientActionRequest::Send(msg) => {
                self.net.send(msg);
            }
            ClientActionRequest::SyncMute(muted) => {
                self.sound.muted = muted;
            }
        }
    }

    fn trigger_ui_action(&mut self, action: UiAction) {
        if let Some(req) = self.state.handle_ui_action(action, &self.sound) {
            self.dispatch_client_req(req);
        }
        self.sync_window_title();
        self.mark_dirty();
    }

    /// Strict 0.0% idle CPU scheduler.
    fn schedule_next_frame(&mut self, event_loop: &ActiveEventLoop) {
        if !self.focused {
            self.next_anim_frame = None;
            event_loop.set_control_flow(ControlFlow::Wait);
            return;
        }
        if self.state.has_fast_animation() {
            // Strict 60 FPS ceiling during active animations (0% CPU when idle/unfocused).
            let next = Instant::now() + Duration::from_micros(16_667);
            self.next_anim_frame = Some(next);
            event_loop.set_control_flow(ControlFlow::WaitUntil(next));
        } else if let Some(wake) = self.state.next_idle_wakeup() {
            self.next_anim_frame = Some(wake);
            event_loop.set_control_flow(ControlFlow::WaitUntil(wake));
        } else {
            self.next_anim_frame = None;
            event_loop.set_control_flow(ControlFlow::Wait);
        }
    }
}

impl ApplicationHandler<AppEvent> for QueueApp {
    fn resumed(&mut self, event_loop: &ActiveEventLoop) {
        if self.window.is_some() {
            return;
        }
        let attrs = Window::default_attributes()
            .with_title("Queue")
            .with_inner_size(PhysicalSize::new(LOGICAL_W as u32, LOGICAL_H as u32))
            .with_min_inner_size(PhysicalSize::new(640, 360));
        let window = Rc::new(event_loop.create_window(attrs).expect("create window"));
        window.set_ime_allowed(true);

        let context = Context::new(Rc::clone(&window)).expect("create softbuffer context");
        let surface = Surface::new(&context, Rc::clone(&window)).expect("create surface");

        self.window = Some(window);
        self._context = Some(context);
        self.surface = Some(surface);
        self.sync_window_title();
        self.mark_dirty();
    }

    fn user_event(&mut self, _event_loop: &ActiveEventLoop, event: AppEvent) {
        match event {
            AppEvent::NetStatus(st) => {
                if let crate::net::NetStatus::Error(reason) = &st {
                    self.state.push_toast(reason);
                }
                self.state.net_status = st;
            }
            AppEvent::ServerMsg(msg) => match msg {
                ServerMsg::Snapshot(snap) => {
                    self.state.apply_snapshot(snap, &self.sound);
                    self.sync_window_title();
                }
                ServerMsg::EmoteBurst {
                    device_id, emote, ..
                } => {
                    self.state.push_emote(device_id, emote);
                }
                ServerMsg::StickerBurst {
                    device_id,
                    name,
                    sticker,
                    ..
                } => {
                    self.state
                        .push_sticker_burst(device_id, name, sticker, &self.sound);
                }
                ServerMsg::VfxBurst { kind, .. } => {
                    self.state.push_vfx_burst(kind, &self.sound);
                }
                ServerMsg::HallSync { .. }
                | ServerMsg::HallActionBurst { .. }
                | ServerMsg::FirepowerFrame(_) => return,
                ServerMsg::Error { message } => {
                    self.state.push_toast(message);
                }
                ServerMsg::Pong => return,
            },
        }
        self.state.last_frame = Instant::now();
        self.mark_dirty();
    }

    fn window_event(
        &mut self,
        event_loop: &ActiveEventLoop,
        _window_id: WindowId,
        event: WindowEvent,
    ) {
        match event {
            WindowEvent::CloseRequested => {
                event_loop.exit();
            }
            WindowEvent::Focused(f) => {
                self.focused = f;
                if f {
                    self.state.last_frame = Instant::now();
                    self.mark_dirty();
                }
            }
            WindowEvent::CursorMoved { position, .. } => {
                let (lx, ly) = self.map_cursor_to_logical(position.x, position.y);
                if lx != self.state.mouse_x || ly != self.state.mouse_y {
                    self.state.mouse_x = lx;
                    self.state.mouse_y = ly;
                    self.state.last_frame = Instant::now();
                    self.mark_dirty();
                }
            }
            WindowEvent::MouseWheel { delta, .. } => {
                let dy = match delta {
                    MouseScrollDelta::LineDelta(_, y) => y,
                    MouseScrollDelta::PixelDelta(p) => (p.y / 24.0) as f32,
                };
                if dy.abs() > 0.05 {
                    self.state.scroll_log_by(if dy > 0.0 { 2 } else { -2 });
                    self.mark_dirty();
                }
            }
            WindowEvent::MouseInput {
                state: ElementState::Pressed,
                button: MouseButton::Left,
                ..
            } => {
                if let Some(req) =
                    self.state
                        .handle_click(self.state.mouse_x, self.state.mouse_y, &self.sound)
                {
                    self.dispatch_client_req(req);
                }
                self.sync_window_title();
                self.state.last_frame = Instant::now();
                self.mark_dirty();
            }
            WindowEvent::Ime(ime) => {
                match ime {
                    Ime::Preedit(s, _) => {
                        self.state.ime_preedit = s;
                    }
                    Ime::Commit(s) => {
                        self.state.ime_preedit.clear();
                        self.state.append_text(&s);
                    }
                    _ => {}
                }
                self.mark_dirty();
            }
            WindowEvent::KeyboardInput { event, .. } if event.state == ElementState::Pressed => {
                if self.state.screen == Screen::Onboarding {
                    match &event.logical_key {
                        Key::Named(NamedKey::Backspace) => self.state.backspace(),
                        Key::Named(NamedKey::Tab) => {
                            self.state.active_field = match self.state.active_field {
                                InputField::Name => InputField::Room,
                                InputField::Room => InputField::Server,
                                InputField::Server => InputField::Name,
                                InputField::HallChat => InputField::Name,
                            };
                        }
                        Key::Named(NamedKey::Enter) => {
                            self.trigger_ui_action(UiAction::ConfirmOnboarding);
                            return;
                        }
                        _ => {
                            if let Some(txt) = &event.text {
                                self.state.append_text(txt.as_str());
                            }
                        }
                    }
                    self.mark_dirty();
                    return;
                }

                // Hall / floating chat input handling
                if self.state.is_text_input_active() {
                    match &event.logical_key {
                        Key::Named(NamedKey::Backspace) => self.state.backspace(),
                        Key::Named(NamedKey::Enter) => {
                            self.trigger_ui_action(UiAction::SendChat);
                            return;
                        }
                        Key::Named(NamedKey::Escape) => {
                            self.state.show_chat_modal = false;
                            self.state.active_field = InputField::Name;
                        }
                        _ => {
                            if let Some(txt) = &event.text {
                                self.state.append_text(txt.as_str());
                            }
                        }
                    }
                    self.mark_dirty();
                    return;
                }

                // Global modal shortcuts
                match &event.logical_key {
                    Key::Named(NamedKey::Escape) => {
                        if self.state.show_leaderboard
                            || self.state.show_rules
                            || self.state.show_chat_modal
                        {
                            self.state.show_leaderboard = false;
                            self.state.show_rules = false;
                            self.state.show_chat_modal = false;
                            self.mark_dirty();
                        }
                        return;
                    }
                    Key::Character(s) if s.as_str() == "?" => {
                        self.state.show_rules = !self.state.show_rules;
                        if self.state.show_rules {
                            self.state.show_leaderboard = false;
                        }
                        self.mark_dirty();
                        return;
                    }
                    _ => {}
                }

                if self.state.screen != Screen::Game
                    || self.state.show_rules
                    || self.state.show_leaderboard
                {
                    return;
                }

                // Cartridge-specific keyboard routing
                let active_view = self
                    .state
                    .snapshot
                    .as_ref()
                    .and_then(|s| s.game_view.clone());

                match active_view {
                    Some(GameView::Duel(_)) => {
                        if let Key::Character(s) = &event.logical_key {
                            if !event.repeat && matches!(s.as_str(), "1" | "2" | "3" | "4") {
                                let choice = protocol::Move::ALL[s.as_bytes()[0] as usize - 49];
                                let found = self.state.hitboxes.iter().find_map(|h| match &h.action {
                                    UiAction::DuelAction(protocol::GameAction::DuelMove {
                                        choice: c,
                                        ..
                                    }) if *c == choice => Some(h.action.clone()),
                                    _ => None,
                                });
                                if let Some(act) = found {
                                    self.trigger_ui_action(act);
                                }
                            }
                        }
                    }
                    Some(GameView::Doudizhu(view)) => match &event.logical_key {
                        Key::Character(s) if s.len() == 1 && matches!(s.as_bytes()[0], b'1'..=b'9') => {
                            let idx = (s.as_bytes()[0] - b'1') as usize;
                            if let Some(card) = view.your_hand.get(idx) {
                                self.trigger_ui_action(UiAction::DzToggleCard(card.id));
                            }
                        }
                        Key::Named(NamedKey::Space) | Key::Named(NamedKey::Enter) => {
                            if view.stage == protocol::DoudizhuStage::Playing && view.turn_idx == 0 && !view.is_spectator {
                                self.trigger_ui_action(UiAction::DzPlay);
                            }
                        }
                        Key::Character(s) if s.eq_ignore_ascii_case("q") => {
                            if view.stage == protocol::DoudizhuStage::Playing
                                && view.turn_idx == 0
                                && !view.is_spectator
                                && view.last_play.as_ref().is_some_and(|lp| lp.player_idx != 0)
                            {
                                self.trigger_ui_action(UiAction::DzPass);
                            }
                        }
                        Key::Character(s) if s.eq_ignore_ascii_case("h") => {
                            if view.stage == protocol::DoudizhuStage::Playing && view.turn_idx == 0 && !view.is_spectator {
                                self.trigger_ui_action(UiAction::DzHint);
                            }
                        }
                        _ => {}
                    },
                    Some(GameView::LiarsDeck(view)) => match &event.logical_key {
                        Key::Named(NamedKey::Space) | Key::Named(NamedKey::Enter) => {
                            if let Some(req) = self.state.handle_click(815, 435, &self.sound) {
                                self.dispatch_client_req(req);
                            }
                            self.mark_dirty();
                        }
                        Key::Character(s) if matches!(s.as_str(), "1" | "2" | "3" | "4" | "5") => {
                            if let Ok(n) = s.as_str().parse::<usize>() {
                                let idx = n - 1;
                                if idx < view.your_hand.len() {
                                    self.trigger_ui_action(UiAction::ToggleCard(idx));
                                }
                            }
                        }
                        Key::Character(s) if s.eq_ignore_ascii_case("q") => {
                            if let Some(req) = self.state.handle_click(815, 492, &self.sound) {
                                self.dispatch_client_req(req);
                            }
                            self.mark_dirty();
                        }
                        _ => {}
                    },
                    Some(GameView::Firepower(_)) => {}
                    None => {}
                }
            }
            WindowEvent::Resized(_) => {
                self.mark_dirty();
            }
            WindowEvent::RedrawRequested => {
                self.dirty = false;
                self.state.step_animations();
                render_frame(&mut self.state, &mut self.canvas, &self.font, &self.atlas);

                if let (Some(win), Some(surface)) = (&self.window, &mut self.surface) {
                    let size = win.inner_size();
                    if let (Some(w), Some(h)) =
                        (NonZeroU32::new(size.width), NonZeroU32::new(size.height))
                    {
                        if surface.resize(w, h).is_ok() {
                            if let Ok(mut buffer) = surface.buffer_mut() {
                                self.viewport = self.canvas.blit_to_window(
                                    &mut buffer,
                                    w.get() as usize,
                                    h.get() as usize,
                                );
                                let _ = buffer.present();
                            }
                        }
                    }
                }
                self.schedule_next_frame(event_loop);
            }
            _ => {}
        }
    }

    fn about_to_wait(&mut self, event_loop: &ActiveEventLoop) {
        let now = Instant::now();
        let timer_due = self.next_anim_frame.is_some_and(|t| now >= t);
        if self.dirty || (self.focused && timer_due) {
            if let Some(win) = &self.window {
                win.request_redraw();
            }
        }
        if !self.dirty && !(self.focused && timer_due) {
            self.schedule_next_frame(event_loop);
        }
    }
}

fn main() {
    let event_loop = EventLoop::<AppEvent>::with_user_event()
        .build()
        .expect("create event loop");
    let proxy = event_loop.create_proxy();
    let mut app = QueueApp::new(proxy);
    event_loop.run_app(&mut app).expect("run event loop");
}

#[cfg(test)]
mod visual_tests {
    use super::*;
    use protocol::{
        CardRank, ComboType, DoudizhuCard, DoudizhuCombo, DoudizhuEventKind, DoudizhuPlayerView,
        DoudizhuStage, DoudizhuView, GameMode, GameView, GunRule, LastPlayView, LeaderboardEntry,
        LiarsDeckView, LiarsEventKind, LiarsPlayerView, LiarsStage, LogEntry, LogKind, PlayerStats,
        RevolverMode, RoomPhase, RoomSnapshot, SeatInfo,
    };

    #[test]
    fn render_headless_preview_frames() {
        let out_dir = std::env::temp_dir().join("pixel_tavern_previews");
        let _ = std::fs::create_dir_all(&out_dir);
        let mut canvas = Canvas::new(LOGICAL_W, LOGICAL_H);
        let font = UiFont::load();
        let atlas = CardAtlas::build(&font);

        // 1. Title & Profile
        let mut cfg = LocalConfig {
            device_id: "dev-me".into(),
            name: "老王".into(),
            avatar: 0,
            server_addr: "queue.example.com:7777".into(),
            room_id: "tavern".into(),
            muted: false,
            configured: false,
        };
        let mut app = AppState::new(cfg.clone());
        app.draft_name = "老王".into();
        render_frame(&mut app, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("01_profile.ppm"), &canvas);

        // 2. Liar's Deck Lobby (with Unified 3-Cartridge Switcher!)
        cfg.configured = true;
        let mut app2 = AppState::new(cfg.clone());
        app2.net_status = crate::net::NetStatus::Connected;
        let sample_lb = vec![
            LeaderboardEntry {
                device_id: "dev-me".into(),
                name: "老王".into(),
                avatar: 0,
                title: "老影帝".into(),
                stats: PlayerStats {
                    score: 36,
                    games_played: 10,
                    wins: 6,
                    win_streak: 2,
                    best_streak: 3,
                    bluffs_survived: 9,
                    liars_caught: 4,
                    false_challenges: 1,
                    shots_survived: 5,
                    ..Default::default()
                },
            },
            LeaderboardEntry {
                device_id: "dev-2".into(),
                name: "阿强".into(),
                avatar: 5,
                title: "大冤种".into(),
                stats: PlayerStats {
                    score: -18,
                    games_played: 10,
                    wins: 3,
                    false_challenges: 7,
                    shots_survived: 3,
                    ..Default::default()
                },
            },
        ];
        let base_lobby = RoomSnapshot {
            room_id: "tavern".into(),
            phase: RoomPhase::Lobby,
            game_mode: GameMode::LiarsDeck,
            revolver_mode: RevolverMode::Classic6,
            gun_rule: GunRule::SharedTable,
            seats: vec![
                SeatInfo {
                    device_id: "dev-me".into(),
                    name: "老王".into(),
                    avatar: 0,
                    title: "老影帝".into(),
                    online: true,
                    is_spectator: false,
                    join_next_round: true,
                },
                SeatInfo {
                    device_id: "dev-2".into(),
                    name: "阿强".into(),
                    avatar: 5,
                    title: "大冤种".into(),
                    online: true,
                    is_spectator: false,
                    join_next_round: true,
                },
                SeatInfo {
                    device_id: "dev-3".into(),
                    name: "小白".into(),
                    avatar: 1,
                    title: "防弹衣".into(),
                    online: true,
                    is_spectator: false,
                    join_next_round: true,
                },
            ],
            game_view: None,
            leaderboard: sample_lb.clone(),
            notice: None,
            room_log: vec![
                LogEntry { seq: 1, kind: LogKind::System, text: "老王 进入房间".into() },
                LogEntry { seq: 2, kind: LogKind::System, text: "阿强 进入房间".into() },
                LogEntry { seq: 3, kind: LogKind::System, text: "骗子酒馆 · 桌面共枪 / 6发弹仓".into() },
            ],
            chat_log: vec![
                protocol::ChatMessage {
                    seq: 1,
                    device_id: "dev-2".into(),
                    name: "阿强".into(),
                    avatar: 5,
                    text: Some("排位还要等 5 分钟，来把斗地主！".into()),
                    sticker: None,
                    vfx: None,
                    target_name: None,
                },
                protocol::ChatMessage {
                    seq: 2,
                    device_id: "dev-3".into(),
                    name: "小白".into(),
                    avatar: 1,
                    text: None,
                    sticker: Some(protocol::StickerKind::Laugh),
                    vfx: None,
                    target_name: None,
                },
                protocol::ChatMessage {
                    seq: 3,
                    device_id: "dev-me".into(),
                    name: "老王".into(),
                    avatar: 0,
                    text: None,
                    sticker: None,
                    vfx: Some(protocol::VfxKind::Lightning),
                    target_name: Some("阿强".into()),
                },
            ],
            hall_actors: vec![],
            tables: vec![],
            my_table_id: None,
            my_seat_idx: None,
        };

        // 1b. Game Hall (Frontpage Lounge + Chat + Pixel Stickers + VFX!)
        let mut hall_app = AppState::new(cfg.clone());
        hall_app.net_status = crate::net::NetStatus::Connected;
        hall_app.screen = Screen::Hall;
        hall_app.hall_tray = crate::ui::HallTray::Stickers;
        hall_app.snapshot = Some(base_lobby.clone());
        hall_app.vfx.lightning(240.0, 260.0);
        hall_app.vfx.confetti(420.0, 220.0);
        render_frame(&mut hall_app, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("00_game_hall.ppm"), &canvas);

        app2.screen = Screen::Lobby;
        app2.snapshot = Some(base_lobby.clone());
        render_frame(&mut app2, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("02_lobby_liars.ppm"), &canvas);

        // 3. Doudizhu Lobby & Active Game
        let mut dz_app = AppState::new(cfg.clone());
        dz_app.net_status = crate::net::NetStatus::Connected;
        dz_app.screen = Screen::Lobby;
        let mut dz_snap = base_lobby.clone();
        dz_snap.game_mode = GameMode::Doudizhu;
        dz_app.snapshot = Some(dz_snap.clone());
        render_frame(&mut dz_app, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("09_lobby_doudizhu.ppm"), &canvas);

        dz_app.screen = Screen::Game;
        dz_snap.phase = RoomPhase::InGame;
        let sample_hand: Vec<DoudizhuCard> = [
            17u8, 16, 15, 15, 14, 14, 13, 12, 11, 10, 10, 9, 8, 7, 6, 5, 5, 4, 3, 3,
        ]
        .into_iter()
        .enumerate()
        .map(|(i, r)| DoudizhuCard {
            id: i as u8,
            rank: r,
            suit: if r >= 16 { -1 } else { (i % 4) as i8 },
        })
        .collect();
        dz_app.dz_selected = vec![2, 3];
        dz_snap.game_view = Some(GameView::Doudizhu(DoudizhuView {
            stage: DoudizhuStage::Playing,
            players: vec![
                DoudizhuPlayerView {
                    device_id: "dev-me".into(),
                    name: "老王".into(),
                    avatar: 0,
                    title: "老影帝".into(),
                    online: true,
                    card_count: 20,
                    is_landlord: true,
                    bid: 2,
                    is_turn: true,
                    is_auto: false,
                    last_action: None,
                    last_cards: vec![],
                },
                DoudizhuPlayerView {
                    device_id: "dev-2".into(),
                    name: "阿强".into(),
                    avatar: 5,
                    title: "大冤种".into(),
                    online: true,
                    card_count: 15,
                    is_landlord: false,
                    bid: 1,
                    is_turn: false,
                    is_auto: false,
                    last_action: None,
                    last_cards: vec![
                        DoudizhuCard { id: 40, rank: 13, suit: 0 },
                        DoudizhuCard { id: 41, rank: 13, suit: 1 },
                    ],
                },
                DoudizhuPlayerView {
                    device_id: "dev-3".into(),
                    name: "小白".into(),
                    avatar: 1,
                    title: "防弹衣".into(),
                    online: true,
                    card_count: 2,
                    is_landlord: false,
                    bid: 0,
                    is_turn: false,
                    is_auto: false,
                    last_action: Some("不出".into()),
                    last_cards: vec![],
                },
            ],
            your_hand: sample_hand,
            bottom: vec![
                DoudizhuCard { id: 51, rank: 17, suit: -1 },
                DoudizhuCard { id: 52, rank: 14, suit: 1 },
                DoudizhuCard { id: 53, rank: 14, suit: 0 },
            ],
            bottom_revealed: true,
            bottom_bonus: Some("大王底牌 ×2".into()),
            landlord_idx: 0,
            bid_turn: 0,
            has_caller: true,
            highest_bid: 1,
            turn_idx: 0,
            last_play: Some(LastPlayView {
                player_idx: 1,
                player_name: "阿强".into(),
                combo: DoudizhuCombo {
                    combo_type: ComboType::Pair,
                    main: 13,
                    len: 2,
                    cards: vec![
                        DoudizhuCard { id: 40, rank: 13, suit: 0 },
                        DoudizhuCard { id: 41, rank: 13, suit: 1 },
                    ],
                },
            }),
            base: 1,
            mult: 4,
            result: None,
            banner_text: "轮到 老王 应牌".into(),
            event_log: vec![
                LogEntry { seq: 1, kind: LogKind::Bid, text: "老王 叫地主 · 阿强 抢地主 ×2".into() },
                LogEntry { seq: 2, kind: LogKind::Play, text: "阿强 出 对子 [K♠ K♥]".into() },
            ],
            event_seq: 3,
            last_event: Some(DoudizhuEventKind::Play),
            is_spectator: false,
            remaining_counts: [0, 0, 2, 2, 1, 3, 3, 2, 3, 3, 3, 3, 2, 3, 2],
        }));
        dz_app.snapshot = Some(dz_snap);
        render_frame(&mut dz_app, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("10_doudizhu_playing.ppm"), &canvas);

        // 4. Energy Duel Lobby, Blind Draft & Battle
        let mut duel_app = AppState::new(cfg.clone());
        duel_app.net_status = crate::net::NetStatus::Connected;
        duel_app.screen = Screen::Lobby;
        let mut ds = base_lobby.clone();
        ds.game_mode = GameMode::Duel;
        duel_app.snapshot = Some(ds.clone());
        render_frame(&mut duel_app, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("11_lobby_duel.ppm"), &canvas);

        duel_app.screen = Screen::Game;
        ds.phase = RoomPhase::InGame;
        let mut dv = protocol::DuelView {
            match_id: 1,
            practice: false,
            round: 0,
            own_move: None,
            last: None,
            result: None,
            log: vec![],
            players: std::array::from_fn(|i| protocol::Fighter {
                device_id: ds.seats[i].device_id.clone(),
                name: ds.seats[i].name.clone(),
                hp: 6,
                energy: 2,
                hero: None,
                locked: false,
                online: true,
                progress: 0,
            }),
        };
        ds.game_view = Some(GameView::Duel(dv.clone()));
        duel_app.snapshot = Some(ds.clone());
        render_frame(&mut duel_app, &mut canvas, &font, &atlas);
        assert_eq!(
            duel_app
                .hitboxes
                .iter()
                .filter(|h| matches!(h.action, UiAction::DuelAction(_)))
                .count(),
            4
        );
        write_ppm_1x(&out_dir.join("12_duel_draft.ppm"), &canvas);

        dv.round = 2;
        dv.players[0].hero = Some(protocol::Hero::Assassin);
        dv.players[1].hero = Some(protocol::Hero::Knight);
        dv.players[0].energy = 3;
        dv.players[1].energy = 3;
        dv.last = Some(protocol::Clash {
            round: 1,
            moves: [protocol::Move::Charge; 2],
            damage: [0; 2],
            passive: [false; 2],
        });
        dv.log.push(LogEntry {
            seq: 1,
            kind: LogKind::Play,
            text: "01  储能 / 储能 · 无伤".into(),
        });
        ds.game_view = Some(GameView::Duel(dv));
        duel_app.snapshot = Some(ds);
        render_frame(&mut duel_app, &mut canvas, &font, &atlas);
        assert_eq!(
            duel_app
                .hitboxes
                .iter()
                .filter(|h| matches!(h.action, UiAction::DuelAction(_)))
                .count(),
            4
        );
        write_ppm_1x(&out_dir.join("13_duel_battle.ppm"), &canvas);

        // 5. Liar's Deck Active Game + Modals
        app2.screen = Screen::Game;
        app2.selected_cards = vec![0, 2];
        app2.card_lift = [24.0, 0.0, 24.0, 0.0, 0.0];
        app2.push_emote("dev-2".into(), protocol::EmoteKind::Sus);
        app2.snapshot = Some(RoomSnapshot {
            room_id: "tavern".into(),
            phase: RoomPhase::InGame,
            game_mode: GameMode::LiarsDeck,
            revolver_mode: RevolverMode::Classic6,
            gun_rule: GunRule::SharedTable,
            seats: vec![],
            leaderboard: sample_lb,
            notice: None,
            room_log: vec![],
            chat_log: vec![],
            hall_actors: vec![],
            tables: vec![],
            my_table_id: None,
            my_seat_idx: None,
            game_view: Some(GameView::LiarsDeck(LiarsDeckView {
                hand_number: 2,
                deck_size: 20,
                target_rank: CardRank::Queen,
                stage: LiarsStage::Playing,
                gun_rule: GunRule::SharedTable,
                table_shots_fired: 3,
                table_max_chambers: 6,
                players: vec![
                    LiarsPlayerView {
                        device_id: "dev-me".into(),
                        name: "老王".into(),
                        avatar: 0,
                        title: "老影帝".into(),
                        online: true,
                        alive: true,
                        card_count: 5,
                        shots_fired: 1,
                        max_chambers: 6,
                    },
                    LiarsPlayerView {
                        device_id: "dev-2".into(),
                        name: "阿强".into(),
                        avatar: 5,
                        title: "大冤种".into(),
                        online: true,
                        alive: true,
                        card_count: 3,
                        shots_fired: 2,
                        max_chambers: 6,
                    },
                    LiarsPlayerView {
                        device_id: "dev-3".into(),
                        name: "小白".into(),
                        avatar: 1,
                        title: "防弹衣".into(),
                        online: true,
                        alive: true,
                        card_count: 4,
                        shots_fired: 0,
                        max_chambers: 6,
                    },
                ],
                turn_player_id: Some("dev-me".into()),
                must_challenge: false,
                your_hand: vec![
                    CardRank::Queen,
                    CardRank::Joker,
                    CardRank::King,
                    CardRank::Ace,
                    CardRank::King,
                ],
                table_pile_count: 4,
                last_claim: Some(protocol::LastClaimView {
                    player_id: "dev-2".into(),
                    player_name: "阿强".into(),
                    count: 2,
                }),
                reveal: None,
                shot_outcome: None,
                summary: None,
                banner_text: "阿强 宣称 2张[Q]，轮到 老王".into(),
                event_log: vec![
                    LogEntry { seq: 1, kind: LogKind::System, text: "第2轮发牌(20张)，本轮真牌为 [Q]，小白 先手".into() },
                    LogEntry { seq: 2, kind: LogKind::Play, text: "小白 扣出 2 张牌声称全为 [Q] (桌共2张)，轮到 阿强".into() },
                    LogEntry { seq: 3, kind: LogKind::Play, text: "阿强 扣出 2 张牌声称全为 [Q] (桌共4张)，轮到 老王".into() },
                ],
                event_seq: 5,
                last_event: Some(LiarsEventKind::CardsPlayed),
            })),
        });
        render_frame(&mut app2, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("03_ingame_liars.ppm"), &canvas);

        app2.show_rules = true;
        render_frame(&mut app2, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("04_rules.ppm"), &canvas);
        app2.show_rules = false;

        app2.show_leaderboard = true;
        render_frame(&mut app2, &mut canvas, &font, &atlas);
        write_ppm_1x(&out_dir.join("08_leaderboard.ppm"), &canvas);
    }

    fn write_ppm_1x(path: &std::path::Path, canvas: &Canvas) {
        let mut buf = format!("P6\n{} {}\n255\n", canvas.w, canvas.h).into_bytes();
        for &px in &canvas.pixels {
            buf.push(((px >> 16) & 0xFF) as u8);
            buf.push(((px >> 8) & 0xFF) as u8);
            buf.push((px & 0xFF) as u8);
        }
        std::fs::write(path, buf).expect("write ppm");
    }
}
