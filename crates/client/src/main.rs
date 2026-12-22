#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

mod audio;
mod config;
mod net;
mod ui;

use std::num::NonZeroU32;
use std::rc::Rc;
use std::time::{Duration, Instant};

use protocol::ServerMsg;
use softbuffer::{Context, Surface};
use winit::application::ApplicationHandler;
use winit::dpi::PhysicalSize;
use winit::event::{ElementState, Ime, MouseButton, WindowEvent};
use winit::event_loop::{ActiveEventLoop, ControlFlow, EventLoop, EventLoopProxy};
use winit::keyboard::{Key, NamedKey};
use winit::window::{Window, WindowId};

use crate::audio::SoundBank;
use crate::config::LocalConfig;
use crate::net::{AppEvent, NetClient};
use crate::ui::canvas::{Canvas, LOGICAL_H, LOGICAL_W};
use crate::ui::font::PixelFont;
use crate::ui::render::render_frame;
use crate::ui::{AppState, ClientActionRequest, InputField, Screen};

struct PixelTavernApp {
    state: AppState,
    sound: SoundBank,
    canvas: Canvas,
    font: PixelFont,
    net: NetClient,
    window: Option<Rc<Window>>,
    _context: Option<Context<Rc<Window>>>,
    surface: Option<Surface<Rc<Window>, Rc<Window>>>,
    viewport: (usize, usize, usize, usize), // (ox, oy, draw_w, draw_h)
    focused: bool,
    last_title: String,
}

impl PixelTavernApp {
    fn new(proxy: EventLoopProxy<AppEvent>) -> Self {
        let cfg = LocalConfig::load();
        let sound = SoundBank::new(cfg.muted);
        let net = NetClient::spawn(proxy);
        let state = AppState::new(cfg);

        if state.config.configured && !state.config.name.trim().is_empty() {
            net.connect(state.config.server_addr.clone(), state.hello_msg());
        }

        Self {
            state,
            sound,
            canvas: Canvas::new(LOGICAL_W, LOGICAL_H),
            font: PixelFont::load(),
            net,
            window: None,
            _context: None,
            surface: None,
            viewport: (0, 0, LOGICAL_W, LOGICAL_H),
            focused: true,
            last_title: String::new(),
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

    fn request_redraw(&self) {
        if let Some(win) = &self.window {
            win.request_redraw();
        }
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

    fn update_control_flow(&self, event_loop: &ActiveEventLoop) {
        // Ultra-low CPU discipline:
        // - Unfocused (player is tabbed into main game): Wait indefinitely (0% CPU!) until OS or network wakes us.
        // - Focused + active animation: smooth 30 FPS.
        // - Focused + idle: gentle 4 FPS candle flicker / cursor blink (<0.1% CPU).
        if !self.focused {
            event_loop.set_control_flow(ControlFlow::Wait);
        } else if self.state.has_active_animation() {
            event_loop.set_control_flow(ControlFlow::WaitUntil(
                Instant::now() + Duration::from_millis(33),
            ));
        } else {
            event_loop.set_control_flow(ControlFlow::WaitUntil(
                Instant::now() + Duration::from_millis(250),
            ));
        }
    }
}

impl ApplicationHandler<AppEvent> for PixelTavernApp {
    fn resumed(&mut self, event_loop: &ActiveEventLoop) {
        if self.window.is_some() {
            return;
        }
        // Exact 2x integer physical size (680x840) so every single pixel is a razor-sharp 2x2 square!
        let attrs = Window::default_attributes()
            .with_title("像素小酒馆 · 排队开黑")
            .with_inner_size(PhysicalSize::new(
                (LOGICAL_W * 2) as u32,
                (LOGICAL_H * 2) as u32,
            ))
            .with_min_inner_size(PhysicalSize::new(LOGICAL_W as u32, LOGICAL_H as u32));
        let window = Rc::new(event_loop.create_window(attrs).expect("create window"));
        window.set_ime_allowed(true);

        let context = Context::new(Rc::clone(&window)).expect("create softbuffer context");
        let surface = Surface::new(&context, Rc::clone(&window)).expect("create surface");

        self.window = Some(window);
        self._context = Some(context);
        self.surface = Some(surface);
        self.sync_window_title();
        self.request_redraw();
        self.update_control_flow(event_loop);
    }

    fn user_event(&mut self, event_loop: &ActiveEventLoop, event: AppEvent) {
        match event {
            AppEvent::NetStatus(st) => {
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
                ServerMsg::Error { message } => {
                    self.state.push_toast(message);
                }
                ServerMsg::Pong => {}
            },
        }
        self.request_redraw();
        self.update_control_flow(event_loop);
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
                    self.request_redraw();
                }
                self.update_control_flow(event_loop);
            }
            WindowEvent::CursorMoved { position, .. } => {
                let (lx, ly) = self.map_cursor_to_logical(position.x, position.y);
                if lx != self.state.mouse_x || ly != self.state.mouse_y {
                    self.state.mouse_x = lx;
                    self.state.mouse_y = ly;
                    self.request_redraw();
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
                self.request_redraw();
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
                self.request_redraw();
            }
            WindowEvent::KeyboardInput { event, .. } if event.state == ElementState::Pressed => {
                if self.state.screen == Screen::Onboarding {
                    match &event.logical_key {
                        Key::Named(NamedKey::Backspace) => self.state.backspace(),
                        Key::Named(NamedKey::Tab) => {
                            self.state.active_field = match self.state.active_field {
                                InputField::Name => InputField::Server,
                                InputField::Server => InputField::Room,
                                InputField::Room => InputField::Name,
                            };
                        }
                        Key::Named(NamedKey::Enter) => {
                            if let Some(req) = self.state.handle_click(170, 350, &self.sound) {
                                self.dispatch_client_req(req);
                            }
                        }
                        _ => {
                            if let Some(txt) = &event.text {
                                self.state.append_text(txt.as_str());
                            }
                        }
                    }
                    self.request_redraw();
                } else if matches!(event.logical_key, Key::Named(NamedKey::Escape)) {
                    if self.state.show_leaderboard {
                        self.state.show_leaderboard = false;
                        self.request_redraw();
                    }
                }
            }
            WindowEvent::Resized(_) => {
                self.request_redraw();
            }
            WindowEvent::RedrawRequested => {
                self.state.step_animations();
                render_frame(&mut self.state, &mut self.canvas, &self.font);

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
                self.update_control_flow(event_loop);
            }
            _ => {}
        }
    }

    fn about_to_wait(&mut self, event_loop: &ActiveEventLoop) {
        if self.focused {
            self.request_redraw();
        }
        self.update_control_flow(event_loop);
    }
}

fn main() {
    let event_loop = EventLoop::<AppEvent>::with_user_event()
        .build()
        .expect("create event loop");
    let proxy = event_loop.create_proxy();
    let mut app = PixelTavernApp::new(proxy);
    event_loop.run_app(&mut app).expect("run event loop");
}

#[cfg(test)]
mod visual_tests {
    use super::*;
    use protocol::{
        CardRank, GameMode, GameView, LeaderboardEntry, LiarsDeckView, LiarsEventKind,
        LiarsPlayerView, LiarsStage, PlayerStats, RevolverMode, RoomPhase, RoomSnapshot, SeatInfo,
    };

    /// Renders sample screens headlessly to PPM files so we can visually inspect every pixel!
    #[test]
    fn render_headless_preview_frames() {
        let out_dir = std::env::temp_dir().join("pixel_tavern_previews");
        let _ = std::fs::create_dir_all(&out_dir);
        let mut canvas = Canvas::new(LOGICAL_W, LOGICAL_H);
        let font = PixelFont::load();

        // 1. Onboarding screen
        let mut cfg = LocalConfig {
            device_id: "dev-me".into(),
            name: "老王".into(),
            avatar: 0,
            server_addr: "tavern.example.com:7777".into(),
            room_id: "tavern".into(),
            muted: false,
            configured: false,
        };
        let mut app = AppState::new(cfg.clone());
        app.draft_name = "老王".into();
        render_frame(&mut app, &mut canvas, &font);
        write_ppm_2x(&out_dir.join("01_onboarding.ppm"), &canvas);

        // 2. Lobby screen (3 friends seated)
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
                    games_played: 10,
                    wins: 3,
                    false_challenges: 7,
                    shots_survived: 3,
                    ..Default::default()
                },
            },
        ];
        app2.snapshot = Some(RoomSnapshot {
            room_id: "tavern".into(),
            phase: RoomPhase::Lobby,
            game_mode: GameMode::LiarsDeck,
            revolver_mode: RevolverMode::Fast4,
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
        });
        render_frame(&mut app2, &mut canvas, &font);
        write_ppm_2x(&out_dir.join("02_lobby.ppm"), &canvas);

        // 3. In-game playing screen
        app2.screen = Screen::Game;
        app2.selected_cards = vec![0, 2];
        app2.push_emote("dev-2".into(), protocol::EmoteKind::Sus);
        app2.snapshot = Some(RoomSnapshot {
            room_id: "tavern".into(),
            phase: RoomPhase::InGame,
            game_mode: GameMode::LiarsDeck,
            revolver_mode: RevolverMode::Fast4,
            seats: vec![],
            leaderboard: sample_lb,
            notice: None,
            game_view: Some(GameView::LiarsDeck(LiarsDeckView {
                hand_number: 2,
                deck_size: 20,
                target_rank: CardRank::Queen,
                stage: LiarsStage::Playing,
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
                        max_chambers: 4,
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
                        max_chambers: 4,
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
                        max_chambers: 4,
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
                banner_text: "阿强 宣称出了 2 张「Q」 · 轮到 老王".into(),
                event_seq: 5,
                last_event: Some(LiarsEventKind::CardsPlayed),
            })),
        });
        render_frame(&mut app2, &mut canvas, &font);
        write_ppm_2x(&out_dir.join("03_ingame.ppm"), &canvas);

        // 4. Reveal stage preview
        if let Some(snap) = &mut app2.snapshot {
            if let Some(GameView::LiarsDeck(v)) = &mut snap.game_view {
                v.stage = LiarsStage::Reveal;
                v.reveal = Some(protocol::RevealView {
                    challenger_id: "dev-me".into(),
                    challenger_name: "老王".into(),
                    accused_id: "dev-2".into(),
                    accused_name: "阿强".into(),
                    revealed_cards: vec![CardRank::Queen, CardRank::King],
                    was_liar: true,
                    victim_id: "dev-2".into(),
                    victim_name: "阿强".into(),
                });
                v.banner_text = "抓到骗子！阿强 在瞎演，上左轮！".into();
            }
        }
        app2.reveal_t = 1.0;
        render_frame(&mut app2, &mut canvas, &font);
        write_ppm_2x(&out_dir.join("04_reveal.ppm"), &canvas);

        // 5. Revolver stage preview
        if let Some(snap) = &mut app2.snapshot {
            if let Some(GameView::LiarsDeck(v)) = &mut snap.game_view {
                v.stage = LiarsStage::Revolver;
                v.reveal = Some(protocol::RevealView {
                    challenger_id: "dev-me".into(),
                    challenger_name: "老王".into(),
                    accused_id: "dev-2".into(),
                    accused_name: "阿强".into(),
                    revealed_cards: vec![CardRank::Queen, CardRank::King],
                    was_liar: true,
                    victim_id: "dev-me".into(),
                    victim_name: "老王".into(),
                });
                v.banner_text = "老王 接受命运制裁！(2/4)".into();
            }
        }
        render_frame(&mut app2, &mut canvas, &font);
        write_ppm_2x(&out_dir.join("05_revolver.ppm"), &canvas);
    }

    fn write_ppm_2x(path: &std::path::Path, canvas: &Canvas) {
        let w2 = canvas.w * 2;
        let h2 = canvas.h * 2;
        let mut buf = format!("P6\n{} {}\n255\n", w2, h2).into_bytes();
        for y in 0..canvas.h {
            for _ in 0..2 {
                for x in 0..canvas.w {
                    let px = canvas.pixels[y * canvas.w + x];
                    let r = ((px >> 16) & 0xFF) as u8;
                    let g = ((px >> 8) & 0xFF) as u8;
                    let b = (px & 0xFF) as u8;
                    buf.extend_from_slice(&[r, g, b, r, g, b]);
                }
            }
        }
        std::fs::write(path, buf).expect("write ppm");
    }
}
