pub mod canvas;
pub mod font;
pub mod render;
pub mod sprites;
pub mod vfx;

use std::time::{Duration, Instant};

use protocol::{
    combo_beats, gen_candidates, AVATAR_COUNT, ClientMsg, DoudizhuEventKind, DoudizhuStage,
    EmoteKind, GameAction, GameMode, GameView, GunRule, LiarsEventKind, LiarsStage, RevolverMode,
    RoomPhase, RoomSnapshot, StickerKind, VfxKind,
};

use crate::audio::{Sfx, SoundBank};
use crate::config::LocalConfig;
use crate::net::NetStatus;
use crate::ui::canvas::{pal, Rect};
use crate::ui::vfx::VfxEngine;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Screen {
    Onboarding,
    Hall,
    Lobby,
    Game,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum InputField {
    Name,
    Server,
    Room,
    HallChat,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HallTray {
    None,
    Stickers,
    Vfx,
}

#[derive(Debug, Clone)]
pub enum UiAction {
    FocusField(InputField),
    PickAvatar(u8),
    ConfirmOnboarding,
    OpenProfileEdit,
    ToggleLeaderboard,
    ToggleRules,
    ScrollLog(i32),
    ToggleMute,
    // Game Hall, Chat, Stickers & VFX
    EnterGameRoom(GameMode),
    BackToHall,
    ToggleChatModal,
    SetHallTray(HallTray),
    SendChat,
    SendSticker(StickerKind),
    CastVfx(VfxKind),
    PokeHallSeat(String, i32, i32),
    // Unified cartridge & lobby controls
    SetGameMode(GameMode),
    SetRevolverMode(RevolverMode),
    SetGunRule(GunRule),
    StartGame,
    PracticeDuel,
    RestartToLobby,
    ToggleJoinNext,
    SendEmote(EmoteKind),
    // Liar's Deck
    ToggleCard(usize),
    PlaySelectedCards,
    Challenge,
    PullTrigger,
    // Doudizhu (Happy Doudizhu)
    DzBid(u8),
    DzToggleCard(u8),
    DzClear,
    DzPlay,
    DzPass,
    DzHint,
    DzToggleAuto,
    DzNextGame,
    // Energy Duel
    DuelAction(GameAction),
}

pub struct HitBox {
    pub rect: Rect,
    pub action: UiAction,
}

pub struct Particle {
    pub x: f32,
    pub y: f32,
    pub vx: f32,
    pub vy: f32,
    pub life: f32,
    pub max_life: f32,
    pub color: u32,
    pub size: f32,
}

pub struct Shockwave {
    pub cx: f32,
    pub cy: f32,
    pub radius: f32,
    pub max_radius: f32,
    pub color: u32,
}

pub struct FloatingEmote {
    pub device_id: String,
    pub text: String,
    pub expires_at: Instant,
}

pub struct AppState {
    pub config: LocalConfig,
    pub screen: Screen,
    pub net_status: NetStatus,
    pub snapshot: Option<RoomSnapshot>,
    pub show_leaderboard: bool,
    pub show_rules: bool,
    pub show_chat_modal: bool,
    pub unread_chat: usize,
    pub last_chat_seq: u64,
    pub hall_tray: HallTray,
    pub hall_target: Option<String>,
    pub draft_chat: String,
    pub log_scroll: usize,
    pub exit_duel_until: Option<(u32, Instant)>,

    // Profile form
    pub active_field: InputField,
    pub draft_name: String,
    pub draft_server: String,
    pub draft_room: String,
    pub draft_avatar: u8,
    pub ime_preedit: String,

    // Liar's Deck gameplay & spring-physics card fan state
    pub selected_cards: Vec<usize>,
    pub last_seen_event_seq: u64,
    pub card_lift: [f32; 5],
    pub card_lift_vel: [f32; 5],
    pub card_spread: [f32; 5],
    pub glint_t: f32,

    // Doudizhu client selection & hint cycle state
    pub dz_selected: Vec<u8>,
    pub dz_last_seq: u64,
    pub dz_hint_idx: usize,

    // Mouse & hitboxes
    pub mouse_x: i32,
    pub mouse_y: i32,
    pub hovered_card: Option<usize>,
    pub hitboxes: Vec<HitBox>,

    // Animations (strictly 0% CPU when settled / unfocused!)
    pub tick: u32,
    pub ambient_phase: u32,
    pub last_ambient_at: Instant,
    pub last_frame: Instant,
    pub shake_time: f32,
    pub shake_amp: f32,
    pub red_flash: f32,
    pub card_flight_t: f32,
    pub reveal_t: f32,
    pub revolver_angle: f32,
    pub revolver_spin_vel: f32,
    pub hammer_cock: f32,
    pub muzzle_flash: f32,
    pub dry_spark: f32,
    pub particles: Vec<Particle>,
    pub shockwaves: Vec<Shockwave>,
    pub vfx: VfxEngine,
    pub emotes: Vec<FloatingEmote>,
    pub toast: Option<(String, Instant)>,
    pub rng_state: u32,
}

impl AppState {
    pub fn new(config: LocalConfig) -> Self {
        let screen = if config.configured && !config.name.trim().is_empty() {
            Screen::Hall
        } else {
            Screen::Onboarding
        };
        let draft_name = config.name.clone();
        let draft_server = config.server_addr.clone();
        let draft_room = config.room_id.clone();
        let draft_avatar = config.avatar % AVATAR_COUNT;
        let now = Instant::now();
        Self {
            config,
            screen,
            net_status: NetStatus::Disconnected,
            snapshot: None,
            show_leaderboard: false,
            show_rules: false,
            show_chat_modal: false,
            unread_chat: 0,
            last_chat_seq: 0,
            hall_tray: HallTray::None,
            hall_target: None,
            draft_chat: String::new(),
            log_scroll: 0,
            exit_duel_until: None,
            active_field: InputField::Name,
            draft_name,
            draft_server,
            draft_room,
            draft_avatar,
            ime_preedit: String::new(),
            selected_cards: Vec::new(),
            last_seen_event_seq: 0,
            card_lift: [0.0; 5],
            card_lift_vel: [0.0; 5],
            card_spread: [0.0; 5],
            glint_t: 0.0,
            dz_selected: Vec::new(),
            dz_last_seq: 0,
            dz_hint_idx: 0,
            mouse_x: -100,
            mouse_y: -100,
            hovered_card: None,
            hitboxes: Vec::new(),
            tick: 0,
            ambient_phase: 0,
            last_ambient_at: now,
            last_frame: now,
            shake_time: 0.0,
            shake_amp: 0.0,
            red_flash: 0.0,
            card_flight_t: 0.0,
            reveal_t: 1.0,
            revolver_angle: 0.0,
            revolver_spin_vel: 0.0,
            hammer_cock: 0.0,
            muzzle_flash: 0.0,
            dry_spark: 0.0,
            particles: Vec::new(),
            shockwaves: Vec::new(),
            vfx: VfxEngine::new(),
            emotes: Vec::new(),
            toast: None,
            rng_state: 0x1234_5678,
        }
    }

    pub fn hello_msg(&self) -> ClientMsg {
        ClientMsg::Hello {
            device_id: self.config.device_id.clone(),
            name: self.config.name.clone(),
            avatar: self.config.avatar,
            room_id: self.config.room_id.clone(),
        }
    }

    pub fn is_my_turn(&self) -> bool {
        let Some(snap) = &self.snapshot else {
            return false;
        };
        match &snap.game_view {
            Some(GameView::LiarsDeck(v)) => {
                v.turn_player_id.as_deref() == Some(self.config.device_id.as_str())
            }
            Some(GameView::Doudizhu(v)) => {
                !v.is_spectator
                    && ((v.stage == DoudizhuStage::Bidding && v.bid_turn == 0)
                        || (v.stage == DoudizhuStage::Playing && v.turn_idx == 0))
            }
            Some(GameView::Duel(v)) => {
                v.result.is_none()
                    && v.players
                        .iter()
                        .any(|p| p.device_id == self.config.device_id && !p.locked)
            }
            Some(GameView::Firepower(_)) => false,
            None => false,
        }
    }

    pub fn desired_window_title(&self) -> String {
        if self.is_my_turn() {
            "【轮到你了】Queue".to_string()
        } else {
            "Queue".to_string()
        }
    }

    pub fn push_toast(&mut self, msg: impl Into<String>) {
        self.toast = Some((msg.into(), Instant::now() + Duration::from_secs(3)));
    }

    pub fn push_emote(&mut self, device_id: String, emote: EmoteKind) {
        self.emotes.retain(|e| e.device_id != device_id);
        self.emotes.push(FloatingEmote {
            device_id,
            text: emote.label().to_string(),
            expires_at: Instant::now() + Duration::from_millis(2600),
        });
    }

    pub fn push_sticker_burst(
        &mut self,
        device_id: String,
        name: String,
        sticker: StickerKind,
        sound: &SoundBank,
    ) {
        self.emotes.retain(|e| e.device_id != device_id);
        self.emotes.push(FloatingEmote {
            device_id,
            text: sticker.label().to_string(),
            expires_at: Instant::now() + Duration::from_millis(3200),
        });
        self.vfx.cast(sticker.paired_vfx(), 320.0, 260.0);
        self.vfx
            .float_text(320.0, 220.0, sticker.label(), pal::GOLD_HI);
        sound.play(Sfx::Play);
        if self.screen != Screen::Hall && !self.show_chat_modal {
            self.push_toast(format!("{name} 发送表情「{}」", sticker.label()));
        }
    }

    pub fn push_vfx_burst(&mut self, kind: VfxKind, sound: &SoundBank) {
        self.vfx.cast(kind, 320.0, 270.0);
        self.vfx.float_text(320.0, 224.0, kind.label(), 0xD8A8FF);
        match kind {
            VfxKind::PixelNuke | VfxKind::Lightning => {
                self.shake_time = 0.32;
                self.shake_amp = 8.0;
                sound.play(Sfx::Bang);
            }
            VfxKind::SwordSlash | VfxKind::FireBurst => sound.play(Sfx::Challenge),
            _ => sound.play(Sfx::Victory),
        }
    }

    pub fn apply_snapshot(&mut self, snap: RoomSnapshot, sound: &SoundBank) {
        if let Some(last) = snap.chat_log.last() {
            if last.seq > self.last_chat_seq {
                if let Some(txt) = &last.text {
                    self.emotes.retain(|e| e.device_id != last.device_id);
                    self.emotes.push(FloatingEmote {
                        device_id: last.device_id.clone(),
                        text: txt.clone(),
                        expires_at: Instant::now() + Duration::from_millis(3200),
                    });
                }
                if self.screen != Screen::Hall
                    && !self.show_chat_modal
                    && last.device_id != self.config.device_id
                {
                    self.unread_chat = self.unread_chat.saturating_add(1);
                }
                if self.screen == Screen::Hall || self.show_chat_modal {
                    self.unread_chat = 0;
                }
                self.last_chat_seq = last.seq;
            }
        }

        if self.screen != Screen::Onboarding {
            match snap.phase {
                RoomPhase::InGame => {
                    if self.screen != Screen::Hall {
                        self.screen = Screen::Game;
                    }
                }
                RoomPhase::Lobby => {
                    if self.screen == Screen::Game {
                        self.screen = Screen::Lobby;
                    }
                }
            }
        }

        match &snap.game_view {
            Some(GameView::LiarsDeck(v)) => {
                self.dz_selected.clear();
                self.dz_last_seq = 0;
                self.selected_cards.retain(|&idx| idx < v.your_hand.len());

                if v.event_seq != self.last_seen_event_seq {
                    self.last_seen_event_seq = v.event_seq;
                    self.selected_cards.clear();
                    self.log_scroll = 0;
                    if let Some(ev) = v.last_event {
                        match ev {
                            LiarsEventKind::HandDealt => {
                                sound.play(Sfx::Deal);
                                self.card_flight_t = 1.0;
                                self.reveal_t = 0.0;
                                self.card_lift = [-18.0; 5];
                                self.card_lift_vel = [0.0; 5];
                            }
                            LiarsEventKind::CardsPlayed => {
                                sound.play(Sfx::Play);
                                self.card_flight_t = 1.0;
                                self.shake_time = 0.14;
                                self.shake_amp = 3.0;
                                self.shockwaves.push(Shockwave {
                                    cx: 356.0,
                                    cy: 256.0,
                                    radius: 18.0,
                                    max_radius: 90.0,
                                    color: pal::GOLD,
                                });
                            }
                            LiarsEventKind::ChallengeReveal => {
                                sound.play(Sfx::Challenge);
                                self.reveal_t = 0.0;
                                self.shake_time = 0.28;
                                self.shake_amp = 5.0;
                                self.vfx.lightning(356.0, 240.0);
                                self.vfx.float_text(356.0, 196.0, "质疑翻牌!", 0x8EF0FF);
                                self.shockwaves.push(Shockwave {
                                    cx: 356.0,
                                    cy: 256.0,
                                    radius: 22.0,
                                    max_radius: 135.0,
                                    color: pal::CRIMSON_HI,
                                });
                            }
                            LiarsEventKind::TriggerReady => {
                                self.revolver_spin_vel = 17.0;
                                self.hammer_cock = 1.0;
                                self.muzzle_flash = 0.0;
                                self.dry_spark = 0.0;
                            }
                            LiarsEventKind::ShotClick => {
                                sound.play(Sfx::Click);
                                self.revolver_spin_vel = 9.0;
                                self.hammer_cock = 0.0;
                                self.muzzle_flash = 0.0;
                                self.dry_spark = 1.0;
                                self.shake_time = 0.16;
                                self.shake_amp = 3.5;
                                self.spawn_smoke(352.0, 232.0);
                                self.vfx.shield_ring(352.0, 232.0);
                                self.vfx.float_text(352.0, 188.0, "空枪逃生!", pal::JADE_HI);
                                self.shockwaves.push(Shockwave {
                                    cx: 352.0,
                                    cy: 232.0,
                                    radius: 28.0,
                                    max_radius: 112.0,
                                    color: pal::JADE_HI,
                                });
                            }
                            LiarsEventKind::ShotBang => {
                                sound.play(Sfx::Bang);
                                self.revolver_spin_vel = 21.0;
                                self.hammer_cock = 0.0;
                                self.muzzle_flash = 1.0;
                                self.dry_spark = 0.0;
                                self.shake_time = 0.55;
                                self.shake_amp = 13.0;
                                self.red_flash = 0.85;
                                self.spawn_explosion(352.0, 224.0);
                                self.vfx.pixel_nuke(352.0, 228.0);
                                self.vfx.float_text(352.0, 182.0, "BANG!!", pal::CRIMSON_HI);
                                self.shockwaves.push(Shockwave {
                                    cx: 352.0,
                                    cy: 232.0,
                                    radius: 22.0,
                                    max_radius: 175.0,
                                    color: pal::CRIMSON_HI,
                                });
                            }
                            LiarsEventKind::MatchWon => {
                                sound.play(Sfx::Victory);
                                self.shake_time = 0.35;
                                self.shake_amp = 6.5;
                                self.red_flash = 0.45;
                                self.spawn_confetti(356.0, 236.0);
                                self.vfx.magic_circle(356.0, 240.0, pal::GOLD_HI);
                                self.vfx.coin_rain(356.0, 210.0);
                            }
                        }
                    }
                }
            }
            Some(GameView::Doudizhu(v)) => {
                self.selected_cards.clear();
                self.last_seen_event_seq = 0;
                self.dz_selected
                    .retain(|id| v.your_hand.iter().any(|c| c.id == *id));
                if v.stage != DoudizhuStage::Playing || v.turn_idx != 0 || v.is_spectator {
                    self.dz_selected.clear();
                }
                if v.event_seq != self.dz_last_seq {
                    self.dz_last_seq = v.event_seq;
                    self.log_scroll = 0;
                    if let Some(ev) = v.last_event {
                        match ev {
                            DoudizhuEventKind::Dealt => sound.play(Sfx::Deal),
                            DoudizhuEventKind::Bid | DoudizhuEventKind::Pass => {
                                sound.play(Sfx::Select)
                            }
                            DoudizhuEventKind::Landlord => {
                                sound.play(Sfx::Challenge);
                                self.vfx.magic_circle(480.0, 232.0, pal::GOLD_HI);
                                self.vfx.float_text(480.0, 186.0, "地主诞生!", pal::GOLD_HI);
                                self.shockwaves.push(Shockwave {
                                    cx: 480.0,
                                    cy: 232.0,
                                    radius: 20.0,
                                    max_radius: 120.0,
                                    color: pal::GOLD_HI,
                                });
                            }
                            DoudizhuEventKind::Play => {
                                sound.play(Sfx::Play);
                                self.shake_time = 0.12;
                                self.shake_amp = 2.5;
                            }
                            DoudizhuEventKind::Bomb | DoudizhuEventKind::Rocket => {
                                sound.play(Sfx::Bang);
                                self.shake_time = 0.42;
                                self.shake_amp = 10.0;
                                self.red_flash = 0.65;
                                self.spawn_explosion(480.0, 236.0);
                                if ev == DoudizhuEventKind::Rocket {
                                    self.vfx.lightning(480.0, 236.0);
                                    self.vfx.float_text(480.0, 180.0, "王炸 ×2!!", pal::GOLD_HI);
                                } else {
                                    self.vfx.float_text(480.0, 180.0, "炸弹 ×2!", 0xFF9248);
                                }
                                self.vfx.pixel_nuke(480.0, 236.0);
                                self.shockwaves.push(Shockwave {
                                    cx: 480.0,
                                    cy: 236.0,
                                    radius: 22.0,
                                    max_radius: 170.0,
                                    color: if ev == DoudizhuEventKind::Rocket {
                                        pal::GOLD_HI
                                    } else {
                                        pal::CRIMSON_HI
                                    },
                                });
                            }
                            DoudizhuEventKind::Redeal => {
                                self.push_toast("无人叫地主，重新发牌");
                                sound.play(Sfx::Deal);
                            }
                            DoudizhuEventKind::MatchWon => {
                                sound.play(Sfx::Victory);
                                self.spawn_confetti(480.0, 236.0);
                                self.vfx.coin_rain(480.0, 220.0);
                                self.vfx.magic_circle(480.0, 236.0, pal::GOLD_HI);
                            }
                        }
                    }
                }
            }
            Some(GameView::Duel(v)) => {
                self.selected_cards.clear();
                self.dz_selected.clear();
                self.last_seen_event_seq = 0;
                self.dz_last_seq = 0;
                if let Some(GameView::Duel(old)) =
                    self.snapshot.as_ref().and_then(|s| s.game_view.as_ref())
                {
                    if old.match_id == v.match_id
                        && old.last.as_ref().map(|x| x.round) != v.last.as_ref().map(|x| x.round)
                    {
                        sound.play(if v.result.is_some() {
                            Sfx::Victory
                        } else {
                            Sfx::Play
                        });
                        if let Some(cl) = &v.last {
                            for i in 0..2 {
                                let sx = if i == 0 { 220.0 } else { 490.0 };
                                let tx = if i == 0 { 490.0 } else { 220.0 };
                                match cl.moves[i] {
                                    protocol::Move::Charge => self.vfx.charge_aura(sx, 270.0),
                                    protocol::Move::Guard => self.vfx.shield_ring(sx, 270.0),
                                    protocol::Move::Strike => self.vfx.sword_slash(tx, 270.0, false),
                                    protocol::Move::Heavy => {
                                        self.vfx.sword_slash(tx, 270.0, true);
                                        self.vfx.fire_burst(tx, 270.0, 1.0);
                                    }
                                }
                                let hit = cl.damage[1 - i];
                                if hit > 0 {
                                    self.vfx.float_text(
                                        sx,
                                        215.0,
                                        format!("-{hit}!"),
                                        if hit >= 4 { pal::CRIMSON_HI } else { pal::GOLD_HI },
                                    );
                                }
                            }
                            if cl.damage != [0, 0] {
                                self.shake_time = 0.20;
                                self.shake_amp = 5.5;
                            }
                        }
                        if v.result.is_some() {
                            self.vfx.magic_circle(355.0, 260.0, pal::GOLD_HI);
                            self.vfx.confetti(355.0, 230.0);
                        }
                    }
                }
            }
            Some(GameView::Firepower(_)) => {
                self.selected_cards.clear();
                self.dz_selected.clear();
            }
            None => {
                self.selected_cards.clear();
                self.dz_selected.clear();
                self.last_seen_event_seq = 0;
                self.dz_last_seq = 0;
                self.log_scroll = 0;
            }
        }

        self.snapshot = Some(snap);
    }

    fn target_card_lift(&self, idx: usize) -> f32 {
        if self.selected_cards.contains(&idx) {
            24.0
        } else if self.hovered_card == Some(idx) {
            16.0
        } else {
            0.0
        }
    }

    fn target_card_spread(&self, idx: usize) -> f32 {
        if let Some(hov) = self.hovered_card {
            if idx < hov {
                -10.0
            } else if idx > hov {
                10.0
            } else {
                0.0
            }
        } else {
            0.0
        }
    }

    fn cards_animating(&self) -> bool {
        (0..5).any(|i| {
            (self.card_lift[i] - self.target_card_lift(i)).abs() > 0.25
                || self.card_lift_vel[i].abs() > 1.5
                || (self.card_spread[i] - self.target_card_spread(i)).abs() > 0.25
        })
    }

    pub fn has_fast_animation(&self) -> bool {
        self.shake_time > 0.0
            || self.red_flash > 0.0
            || self.muzzle_flash > 0.0
            || self.dry_spark > 0.0
            || self.card_flight_t > 0.0
            || self.glint_t > 0.0
            || self.revolver_spin_vel > 0.12
            || !self.particles.is_empty()
            || !self.shockwaves.is_empty()
            || self.vfx.is_active()
            || self.cards_animating()
            || self.snapshot.as_ref().is_some_and(|s| {
                matches!(
                    s.game_view,
                    Some(GameView::LiarsDeck(ref v)) if v.stage == LiarsStage::Reveal && self.reveal_t < 1.0
                )
            })
    }

    pub fn next_idle_wakeup(&self) -> Option<Instant> {
        let now = Instant::now();
        let mut earliest: Option<Instant> = None;
        let mut consider = |t: Instant| {
            earliest = Some(match earliest {
                Some(prev) => prev.min(t),
                None => t,
            });
        };
        if self.screen == Screen::Onboarding {
            consider(now + Duration::from_millis(500));
        }
        for e in &self.emotes {
            consider(e.expires_at);
        }
        if let Some((_, exp)) = &self.toast {
            consider(*exp);
        }
        earliest
    }

    pub fn step_animations(&mut self) {
        let now = Instant::now();
        let dt = (now - self.last_frame).as_secs_f32().min(0.05);
        self.last_frame = now;
        self.tick = self.tick.wrapping_add(1);

        if now.duration_since(self.last_ambient_at) >= Duration::from_millis(450) {
            self.last_ambient_at = now;
            self.ambient_phase = self.ambient_phase.wrapping_add(1);
        }

        let stiffness = 260.0;
        let damping = 22.0;
        let spread_k = (dt * 16.0).min(1.0);
        for i in 0..5 {
            let target = self.target_card_lift(i);
            let force = (target - self.card_lift[i]) * stiffness - self.card_lift_vel[i] * damping;
            self.card_lift_vel[i] += force * dt;
            self.card_lift[i] += self.card_lift_vel[i] * dt;
            if (target - self.card_lift[i]).abs() < 0.2 && self.card_lift_vel[i].abs() < 1.0 {
                self.card_lift[i] = target;
                self.card_lift_vel[i] = 0.0;
            }
            let starget = self.target_card_spread(i);
            let sdiff = starget - self.card_spread[i];
            if sdiff.abs() < 0.2 {
                self.card_spread[i] = starget;
            } else {
                self.card_spread[i] += sdiff * spread_k;
            }
        }

        if self.glint_t > 0.0 {
            self.glint_t = (self.glint_t - dt * 2.2).max(0.0);
        }
        if self.shake_time > 0.0 {
            self.shake_time = (self.shake_time - dt).max(0.0);
        }
        if self.red_flash > 0.0 {
            self.red_flash = (self.red_flash - dt * 1.7).max(0.0);
        }
        if self.muzzle_flash > 0.0 {
            self.muzzle_flash = (self.muzzle_flash - dt * 2.4).max(0.0);
        }
        if self.dry_spark > 0.0 {
            self.dry_spark = (self.dry_spark - dt * 2.1).max(0.0);
        }
        if self.card_flight_t > 0.0 {
            self.card_flight_t = (self.card_flight_t - dt * 3.2).max(0.0);
        }
        if self.reveal_t < 1.0 {
            self.reveal_t = (self.reveal_t + dt * 1.4).min(1.0);
        }
        if self.revolver_spin_vel > 0.05 {
            self.revolver_angle += self.revolver_spin_vel * dt;
            self.revolver_spin_vel *= (1.0 - dt * 2.3).max(0.0);
            if self.revolver_spin_vel < 0.10 {
                self.revolver_spin_vel = 0.0;
            }
        }

        for sw in &mut self.shockwaves {
            sw.radius += (sw.max_radius - sw.radius) * (dt * 8.0).min(1.0) + dt * 45.0;
        }
        self.shockwaves.retain(|sw| sw.radius < sw.max_radius);

        for p in &mut self.particles {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 65.0 * dt;
            p.life -= dt;
        }
        self.particles.retain(|p| p.life > 0.0);
        self.vfx.step(dt);
        self.emotes.retain(|e| e.expires_at > now);
        if let Some((_, exp)) = &self.toast {
            if *exp <= now {
                self.toast = None;
            }
        }
    }

    pub fn active_input_mut(&mut self) -> &mut String {
        match self.active_field {
            InputField::Name => &mut self.draft_name,
            InputField::Server => &mut self.draft_server,
            InputField::Room => &mut self.draft_room,
            InputField::HallChat => &mut self.draft_chat,
        }
    }

    pub fn is_text_input_active(&self) -> bool {
        self.screen == Screen::Onboarding
            || ((self.screen == Screen::Hall || self.show_chat_modal)
                && self.active_field == InputField::HallChat)
    }

    pub fn append_text(&mut self, text: &str) {
        if !self.is_text_input_active() {
            return;
        }
        let max_len = match self.active_field {
            InputField::Name => 12,
            InputField::Server => 48,
            InputField::Room => 20,
            InputField::HallChat => 80,
        };
        let field = self.active_input_mut();
        for ch in text.chars() {
            if ch.is_control() {
                continue;
            }
            if field.chars().count() < max_len {
                field.push(ch);
            }
        }
    }

    pub fn backspace(&mut self) {
        if !self.is_text_input_active() {
            return;
        }
        self.active_input_mut().pop();
    }

    pub fn scroll_log_by(&mut self, delta: i32) {
        if delta > 0 {
            self.log_scroll = self.log_scroll.saturating_add(delta as usize).min(60);
        } else if delta < 0 {
            self.log_scroll = self.log_scroll.saturating_sub((-delta) as usize);
        }
    }

    pub fn handle_ui_action(
        &mut self,
        action: UiAction,
        sound: &SoundBank,
    ) -> Option<ClientActionRequest> {
        let cur_rev = self
            .snapshot
            .as_ref()
            .map(|s| s.revolver_mode)
            .unwrap_or(RevolverMode::Classic6);
        let cur_gun = self
            .snapshot
            .as_ref()
            .map(|s| s.gun_rule)
            .unwrap_or(GunRule::SharedTable);

        match action {
            UiAction::FocusField(f) => {
                self.active_field = f;
                sound.play(Sfx::Select);
                None
            }
            UiAction::PickAvatar(a) => {
                self.draft_avatar = a % AVATAR_COUNT;
                sound.play(Sfx::Select);
                None
            }
            UiAction::ConfirmOnboarding => {
                let name = self.draft_name.trim().to_string();
                if name.is_empty() {
                    self.push_toast("请输入昵称");
                    return None;
                }
                let server = self.draft_server.trim().to_string();
                let room = self.draft_room.trim().to_string();
                let reconnect = server != self.config.server_addr
                    || room != self.config.room_id
                    || !self.config.configured;

                self.config.name = name;
                self.config.avatar = self.draft_avatar;
                self.config.server_addr = if server.is_empty() {
                    crate::config::DEFAULT_SERVER.to_string()
                } else {
                    server
                };
                self.config.room_id = if room.is_empty() {
                    "tavern".to_string()
                } else {
                    room
                };
                self.config.configured = true;
                self.config.save();

                self.screen = match self.snapshot.as_ref().map(|s| s.phase) {
                    Some(RoomPhase::InGame) if !reconnect => Screen::Game,
                    _ => Screen::Hall,
                };
                self.vfx.trigger_wipe();
                sound.play(Sfx::Deal);

                if reconnect {
                    Some(ClientActionRequest::Reconnect)
                } else {
                    Some(ClientActionRequest::Send(ClientMsg::UpdateProfile {
                        name: self.config.name.clone(),
                        avatar: self.config.avatar,
                    }))
                }
            }
            UiAction::OpenProfileEdit => {
                self.draft_name = self.config.name.clone();
                self.draft_avatar = self.config.avatar;
                self.draft_server = self.config.server_addr.clone();
                self.draft_room = self.config.room_id.clone();
                self.active_field = InputField::Name;
                self.show_leaderboard = false;
                self.show_rules = false;
                self.screen = Screen::Onboarding;
                sound.play(Sfx::Select);
                None
            }
            UiAction::ToggleLeaderboard => {
                self.show_leaderboard = !self.show_leaderboard;
                if self.show_leaderboard {
                    self.show_rules = false;
                }
                sound.play(Sfx::Select);
                None
            }
            UiAction::ToggleRules => {
                self.show_rules = !self.show_rules;
                if self.show_rules {
                    self.show_leaderboard = false;
                }
                sound.play(Sfx::Select);
                None
            }
            UiAction::ScrollLog(delta) => {
                self.scroll_log_by(delta);
                sound.play(Sfx::Select);
                None
            }
            UiAction::ToggleMute => {
                self.config.muted = !self.config.muted;
                self.config.save();
                Some(ClientActionRequest::SyncMute(self.config.muted))
            }
            UiAction::EnterGameRoom(mode) => {
                self.show_chat_modal = false;
                self.vfx.trigger_wipe();
                sound.play(Sfx::Play);
                let in_game = self
                    .snapshot
                    .as_ref()
                    .is_some_and(|s| s.game_view.is_some());
                if in_game {
                    self.screen = Screen::Game;
                    None
                } else {
                    self.screen = Screen::Lobby;
                    let cur_mode = self.snapshot.as_ref().map(|s| s.game_mode);
                    if cur_mode != Some(mode) {
                        Some(ClientActionRequest::Send(ClientMsg::ConfigureLobby {
                            game_mode: mode,
                            revolver_mode: cur_rev,
                            gun_rule: cur_gun,
                        }))
                    } else {
                        None
                    }
                }
            }
            UiAction::BackToHall => {
                self.show_chat_modal = false;
                self.unread_chat = 0;
                self.vfx.trigger_wipe();
                self.screen = Screen::Hall;
                sound.play(Sfx::Select);
                None
            }
            UiAction::ToggleChatModal => {
                self.show_chat_modal = !self.show_chat_modal;
                if self.show_chat_modal {
                    self.show_rules = false;
                    self.show_leaderboard = false;
                    self.unread_chat = 0;
                    self.active_field = InputField::HallChat;
                }
                sound.play(Sfx::Select);
                None
            }
            UiAction::SetHallTray(tray) => {
                self.hall_tray = if self.hall_tray == tray {
                    HallTray::None
                } else {
                    tray
                };
                sound.play(Sfx::Select);
                None
            }
            UiAction::SendChat => {
                let text = self.draft_chat.trim().to_string();
                self.draft_chat.clear();
                self.ime_preedit.clear();
                if text.is_empty() {
                    return None;
                }
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::SendChat { text }))
            }
            UiAction::SendSticker(st) => {
                self.hall_tray = HallTray::None;
                sound.play(Sfx::Play);
                Some(ClientActionRequest::Send(ClientMsg::SendSticker(st)))
            }
            UiAction::CastVfx(kind) => {
                sound.play(Sfx::Challenge);
                Some(ClientActionRequest::Send(ClientMsg::CastVfx {
                    kind,
                    target_device_id: self.hall_target.clone(),
                }))
            }
            UiAction::PokeHallSeat(target_id, sx, sy) => {
                self.hall_target = if self.hall_target.as_deref() == Some(target_id.as_str()) {
                    None
                } else {
                    Some(target_id.clone())
                };
                let idx = (self.next_rand() * VfxKind::ALL.len() as f32) as usize
                    % VfxKind::ALL.len();
                let kind = VfxKind::ALL[idx];
                self.vfx.cast(kind, sx as f32, sy as f32);
                sound.play(Sfx::Challenge);
                Some(ClientActionRequest::Send(ClientMsg::CastVfx {
                    kind,
                    target_device_id: Some(target_id),
                }))
            }
            UiAction::SetGameMode(mode) => {
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::ConfigureLobby {
                    game_mode: mode,
                    revolver_mode: cur_rev,
                    gun_rule: cur_gun,
                }))
            }
            UiAction::SetRevolverMode(mode) => {
                sound.play(Sfx::Select);
                self.revolver_spin_vel = 10.0;
                Some(ClientActionRequest::Send(ClientMsg::ConfigureLobby {
                    game_mode: GameMode::LiarsDeck,
                    revolver_mode: mode,
                    gun_rule: cur_gun,
                }))
            }
            UiAction::SetGunRule(rule) => {
                sound.play(Sfx::Select);
                self.revolver_spin_vel = 12.0;
                Some(ClientActionRequest::Send(ClientMsg::ConfigureLobby {
                    game_mode: GameMode::LiarsDeck,
                    revolver_mode: cur_rev,
                    gun_rule: rule,
                }))
            }
            UiAction::StartGame => {
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::StartGame))
            }
            UiAction::PracticeDuel => {
                sound.play(Sfx::Play);
                Some(ClientActionRequest::Send(ClientMsg::PracticeDuel))
            }
            UiAction::RestartToLobby => {
                if let Some(GameView::Duel(v)) =
                    self.snapshot.as_ref().and_then(|s| s.game_view.as_ref())
                {
                    if v.result.is_none()
                        && !self
                            .exit_duel_until
                            .is_some_and(|(id, t)| id == v.match_id && t > Instant::now())
                    {
                        self.exit_duel_until =
                            Some((v.match_id, Instant::now() + Duration::from_secs(3)));
                        self.push_toast("再次点击退出，将结束本局并让全房返回大厅");
                        return None;
                    }
                    self.exit_duel_until = None;
                    self.toast = None;
                }
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::RestartToLobby))
            }
            UiAction::ToggleJoinNext => {
                let current = self
                    .snapshot
                    .as_ref()
                    .and_then(|s| {
                        s.seats
                            .iter()
                            .find(|m| m.device_id == self.config.device_id)
                    })
                    .map(|m| m.join_next_round)
                    .unwrap_or(true);
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::SetJoinNext {
                    join: !current,
                }))
            }
            UiAction::SendEmote(e) => {
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::Emote(e)))
            }
            UiAction::ToggleCard(idx) => {
                if let Some(pos) = self.selected_cards.iter().position(|&c| c == idx) {
                    self.selected_cards.remove(pos);
                    sound.play(Sfx::Select);
                } else if self.selected_cards.len() < 3 {
                    self.selected_cards.push(idx);
                    self.glint_t = 1.0;
                    sound.play(Sfx::Select);
                } else {
                    self.push_toast("每次最多选择 3 张牌");
                }
                None
            }
            UiAction::PlaySelectedCards => {
                if self.selected_cards.is_empty() {
                    self.push_toast("请先选择 1~3 张牌");
                    return None;
                }
                let cards = self.selected_cards.clone();
                self.selected_cards.clear();
                Some(ClientActionRequest::Send(ClientMsg::Action(
                    GameAction::LiarsPlayCards {
                        card_indices: cards,
                    },
                )))
            }
            UiAction::Challenge => Some(ClientActionRequest::Send(ClientMsg::Action(
                GameAction::LiarsChallenge,
            ))),
            UiAction::PullTrigger => Some(ClientActionRequest::Send(ClientMsg::Action(
                GameAction::LiarsPullTrigger,
            ))),
            UiAction::DzBid(score) => {
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::Action(
                    GameAction::DoudizhuBid { score },
                )))
            }
            UiAction::DzToggleCard(id) => {
                if let Some(pos) = self.dz_selected.iter().position(|&x| x == id) {
                    self.dz_selected.remove(pos);
                } else {
                    self.dz_selected.push(id);
                }
                sound.play(Sfx::Select);
                None
            }
            UiAction::DzClear => {
                self.dz_selected.clear();
                sound.play(Sfx::Select);
                None
            }
            UiAction::DzToggleAuto => {
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::Action(
                    GameAction::DoudizhuToggleAuto,
                )))
            }
            UiAction::DzPlay => {
                if self.dz_selected.is_empty() {
                    self.push_toast("先点选要出的牌");
                    return None;
                }
                let ids = self.dz_selected.clone();
                self.dz_selected.clear();
                sound.play(Sfx::Play);
                Some(ClientActionRequest::Send(ClientMsg::Action(
                    GameAction::DoudizhuPlay { card_ids: ids },
                )))
            }
            UiAction::DzPass => {
                sound.play(Sfx::Select);
                self.dz_selected.clear();
                Some(ClientActionRequest::Send(ClientMsg::Action(
                    GameAction::DoudizhuPass,
                )))
            }
            UiAction::DzHint => {
                let Some(GameView::Doudizhu(view)) =
                    self.snapshot.as_ref().and_then(|s| s.game_view.as_ref())
                else {
                    return None;
                };
                let mut cands = gen_candidates(&view.your_hand);
                if let Some(lp) = &view.last_play {
                    cands.retain(|c| combo_beats(c, Some(&lp.combo)));
                }
                cands.sort_by(|a, b| a.cards.len().cmp(&b.cards.len()).then_with(|| a.main.cmp(&b.main)));
                if cands.is_empty() {
                    self.push_toast("没有能压过的牌，点「不出」");
                    return None;
                }
                let pick = &cands[self.dz_hint_idx % cands.len()];
                self.dz_hint_idx = self.dz_hint_idx.wrapping_add(1);
                self.dz_selected = pick.cards.iter().map(|c| c.id).collect();
                sound.play(Sfx::Select);
                None
            }
            UiAction::DzNextGame => {
                sound.play(Sfx::Play);
                Some(ClientActionRequest::Send(ClientMsg::Action(
                    GameAction::DoudizhuNextGame,
                )))
            }
            UiAction::DuelAction(act) => {
                sound.play(Sfx::Select);
                Some(ClientActionRequest::Send(ClientMsg::Action(act)))
            }
        }
    }

    pub fn handle_click(
        &mut self,
        x: i32,
        y: i32,
        sound: &SoundBank,
    ) -> Option<ClientActionRequest> {
        let found = self
            .hitboxes
            .iter()
            .rev()
            .find(|h| h.rect.contains(x, y))
            .map(|h| h.action.clone())?;
        self.vfx.click_spark(x as f32, y as f32);
        self.handle_ui_action(found, sound)
    }

    fn next_rand(&mut self) -> f32 {
        let mut x = self.rng_state;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.rng_state = x;
        (x & 0xFFFF) as f32 / 65536.0
    }

    fn spawn_smoke(&mut self, cx: f32, cy: f32) {
        for _ in 0..20 {
            let ang = self.next_rand() * std::f32::consts::TAU;
            let spd = 18.0 + self.next_rand() * 44.0;
            let vy = -38.0 - self.next_rand() * 38.0;
            let life = 0.7 + self.next_rand() * 0.5;
            let color = if self.next_rand() > 0.5 {
                0xCCC5B8
            } else {
                0x8A837A
            };
            let size = 3.0 + self.next_rand() * 3.5;
            self.particles.push(Particle {
                x: cx,
                y: cy - 26.0,
                vx: ang.cos() * spd,
                vy,
                life,
                max_life: 1.2,
                color,
                size,
            });
        }
    }

    fn spawn_explosion(&mut self, cx: f32, cy: f32) {
        let cols = [
            pal::CRIMSON_HI,
            pal::GOLD_HI,
            0xFF8C3B,
            pal::WHITE,
            0x857B87,
            0x59505C,
        ];
        for i in 0..38 {
            let ang = self.next_rand() * std::f32::consts::TAU;
            let spd = 48.0 + self.next_rand() * 140.0;
            let life = 0.5 + self.next_rand() * 0.55;
            let size = if i % 3 == 0 { 6.0 } else { 4.0 };
            self.particles.push(Particle {
                x: cx,
                y: cy,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd - 26.0,
                life,
                max_life: 1.05,
                color: cols[i % cols.len()],
                size,
            });
        }
    }

    fn spawn_confetti(&mut self, cx: f32, cy: f32) {
        let cols = [
            pal::GOLD_HI,
            pal::GOLD,
            pal::JADE_HI,
            pal::CRIMSON_HI,
            pal::PLUM,
        ];
        for i in 0..42 {
            let ang = self.next_rand() * std::f32::consts::TAU;
            let spd = 40.0 + self.next_rand() * 120.0;
            let life = 0.95 + self.next_rand() * 0.7;
            let size = 4.0;
            self.particles.push(Particle {
                x: cx,
                y: cy,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd - 65.0,
                life,
                max_life: 1.65,
                color: cols[i % cols.len()],
                size,
            });
        }
    }
}

pub enum ClientActionRequest {
    Reconnect,
    Send(ClientMsg),
    SyncMute(bool),
}
