//! Authoritative Headless ServerCore (Spec Section 6 & QA Redline #5).
//! Strictly zero rendering, zero socket IO, zero async runtime dependencies.
//! Supports Stage 1 Dedicated Server AND Stage 2 In-Process Listen Server via `NetworkTransport`.

use std::collections::HashMap;

use crate::binary::{
    decode_c2s_input, decode_ping_pong, encode_ping_pong, encode_s2c_snapshot, from_fixed_pos,
    to_fixed_pos, PlayerStatePacket, FLAG_HIT_FLASH, FLAG_MVP, FLAG_ONLINE, MSG_C2S_INPUT,
    MSG_PING, MSG_PONG,
};
use crate::minigame::{MiniGameEngine, MiniGamePlayerInit};
use crate::protocol::{
    ControlClientMsg, ControlServerMsg, DjBoothState, FullRoomSnapshot, LobbyToyState,
    MatchVoteState, PlayerProfileView, MAX_PLAYERS_PER_ROOM,
};
use crate::transport::{ConnId, NetworkTransport, Packet};

pub type MiniGameFactory = Box<dyn Fn(&str) -> Option<Box<dyn MiniGameEngine>> + Send + Sync>;

const WORLD_MIN_X: f32 = -8.4;
const WORLD_MAX_X: f32 = 8.4;
const WORLD_MIN_Z: f32 = -2.3;
const WORLD_MAX_Z: f32 = 4.0;
const GATHER_CENTER_X: f32 = 0.0;
const GATHER_CENTER_Z: f32 = 0.75;
const GATHER_RADIUS: f32 = 2.45;

const DJ_TRACKS: [(&str, &str); 4] = [
    ("Neon Craft Lo-Fi", "#2EC4B6"),
    ("Midnight Synth Drive", "#B565FF"),
    ("Amber Taproom Groove", "#FF9F1C"),
    ("Hyper Fever Electro", "#FF595E"),
];

#[derive(Debug, Clone)]
pub struct ServerConfig {
    pub max_rooms: usize,
    pub max_connections: usize,
    pub room_gc_secs: u64,
    pub heartbeat_timeout_secs: u64,
    pub auth_key: Option<String>,
    pub tick_hz: u32,
}

impl Default for ServerConfig {
    fn default() -> Self {
        Self {
            max_rooms: 32,
            max_connections: 128,
            room_gc_secs: 60,
            heartbeat_timeout_secs: 15,
            auth_key: None,
            tick_hz: 20,
        }
    }
}

struct PlayerSlotState {
    slot: u8,
    player_id: String,
    display_name: String,
    outfit_style: u8,
    score: i32,
    is_mvp: bool,
    online: bool,
    conn_id: Option<ConnId>,
    last_seen_ms: u64,
    x: f32,
    y: f32,
    z: f32,
    facing_dir: u8,
    anim_state: u8,
    held_item_id: u8,
    hit_flash_ticks: u8,
    msg_count_window: u32,
    window_start_ms: u64,
}

impl PlayerSlotState {
    fn to_view(&self) -> PlayerProfileView {
        PlayerProfileView {
            slot: self.slot,
            player_id: self.player_id.clone(),
            display_name: self.display_name.clone(),
            outfit_style: self.outfit_style,
            score: self.score,
            is_mvp: self.is_mvp,
            online: self.online,
            x: self.x,
            y: self.y,
            z: self.z,
            facing_dir: self.facing_dir,
            anim_state: self.anim_state,
            held_item_id: self.held_item_id,
        }
    }

    fn to_binary_state(&self) -> PlayerStatePacket {
        let mut flags = 0u16;
        if self.online {
            flags |= FLAG_ONLINE;
        }
        if self.is_mvp {
            flags |= FLAG_MVP;
        }
        if self.hit_flash_ticks > 0 {
            flags |= FLAG_HIT_FLASH;
        }
        PlayerStatePacket {
            slot: self.slot,
            pos_x_fp: to_fixed_pos(self.x),
            pos_y_fp: to_fixed_pos(self.y),
            pos_z_fp: to_fixed_pos(self.z),
            facing_dir: self.facing_dir,
            anim_state: self.anim_state,
            held_item_id: self.held_item_id,
            flags,
        }
    }
}

struct RoomState {
    room_code: String,
    scene_id: String,
    players: Vec<PlayerSlotState>,
    toys: Vec<LobbyToyState>,
    dj: DjBoothState,
    vote: MatchVoteState,
    active_minigame: Option<Box<dyn MiniGameEngine>>,
    rule_preview_timer: f32,
    result_return_timer: f32,
    dirty_positions: bool,
    dirty_toys: bool,
    ticks_since_sync: u16,
    empty_since_ms: Option<u64>,
    seq_tick: u16,
}

impl RoomState {
    fn new(room_code: String) -> Self {
        Self {
            room_code,
            scene_id: "scene_tavern_lobby".to_string(),
            players: Vec::with_capacity(MAX_PLAYERS_PER_ROOM),
            toys: vec![
                LobbyToyState {
                    toy_id: 1,
                    kind: "craft_mug".into(),
                    x: -1.4,
                    y: 0.0,
                    z: -1.5,
                    vx: 0.0,
                    vy: 0.0,
                    vz: 0.0,
                    holder_slot: None,
                },
                LobbyToyState {
                    toy_id: 2,
                    kind: "craft_mug".into(),
                    x: 1.4,
                    y: 0.0,
                    z: -1.5,
                    vx: 0.0,
                    vy: 0.0,
                    vz: 0.0,
                    holder_slot: None,
                },
                LobbyToyState {
                    toy_id: 3,
                    kind: "keg_barrel".into(),
                    x: -3.2,
                    y: 0.0,
                    z: 2.2,
                    vx: 0.0,
                    vy: 0.0,
                    vz: 0.0,
                    holder_slot: None,
                },
            ],
            dj: DjBoothState {
                track_idx: 0,
                track_name: DJ_TRACKS[0].0.to_string(),
                mood_color: DJ_TRACKS[0].1.to_string(),
            },
            vote: MatchVoteState {
                countdown_secs: 0.0,
                target_game_id: "neon_bomb".to_string(),
                ready_slots: Vec::new(),
            },
            active_minigame: None,
            rule_preview_timer: 0.0,
            result_return_timer: 0.0,
            dirty_positions: true,
            dirty_toys: false,
            ticks_since_sync: 0,
            empty_since_ms: None,
            seq_tick: 0,
        }
    }

    fn online_conns(&self) -> Vec<ConnId> {
        self.players
            .iter()
            .filter(|p| p.online)
            .filter_map(|p| p.conn_id)
            .collect()
    }

    fn online_count(&self) -> usize {
        self.players.iter().filter(|p| p.online).count()
    }

    fn snapshot_for(&self, your_slot: u8) -> FullRoomSnapshot {
        FullRoomSnapshot {
            room_code: self.room_code.clone(),
            your_slot,
            scene_id: self.scene_id.clone(),
            server_tick: self.seq_tick,
            players: self.players.iter().map(PlayerSlotState::to_view).collect(),
            toys: self.toys.clone(),
            dj: self.dj.clone(),
            vote: self.vote.clone(),
            minigame_state: self.active_minigame.as_ref().map(|m| m.state_json()),
        }
    }

    fn allocate_free_slot(&self) -> Option<u8> {
        for s in 0..(MAX_PLAYERS_PER_ROOM as u8) {
            if !self.players.iter().any(|p| p.slot == s) {
                return Some(s);
            }
        }
        None
    }
}

struct ConnSession {
    room_code: Option<String>,
    slot: Option<u8>,
    last_seen_ms: u64,
}

pub struct ServerCore {
    config: ServerConfig,
    rooms: HashMap<String, RoomState>,
    sessions: HashMap<ConnId, ConnSession>,
    minigame_factory: Option<MiniGameFactory>,
}

impl ServerCore {
    pub fn new(config: ServerConfig) -> Self {
        Self {
            config,
            rooms: HashMap::new(),
            sessions: HashMap::new(),
            minigame_factory: None,
        }
    }

    pub fn set_minigame_factory(&mut self, factory: MiniGameFactory) {
        self.minigame_factory = Some(factory);
    }

    pub fn active_connection_count(&self) -> usize {
        self.sessions.len()
    }

    pub fn active_room_count(&self) -> usize {
        self.rooms.len()
    }

    pub fn on_connect<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        now_ms: u64,
        transport: &mut T,
    ) -> bool {
        if self.sessions.len() >= self.config.max_connections {
            Self::send_json(
                transport,
                conn_id,
                &ControlServerMsg::Error {
                    code: "SERVER_FULL".into(),
                    message: "服务器连接已达上限".into(),
                },
            );
            transport.close_client(conn_id, "server_full");
            return false;
        }
        self.sessions.insert(
            conn_id,
            ConnSession {
                room_code: None,
                slot: None,
                last_seen_ms: now_ms,
            },
        );
        true
    }

    pub fn on_disconnect<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        now_ms: u64,
        transport: &mut T,
    ) {
        let Some(sess) = self.sessions.remove(&conn_id) else {
            return;
        };
        let (Some(room_code), Some(slot)) = (sess.room_code, sess.slot) else {
            return;
        };
        if let Some(room) = self.rooms.get_mut(&room_code) {
            if let Some(p) = room
                .players
                .iter_mut()
                .find(|p| p.slot == slot && p.conn_id == Some(conn_id))
            {
                p.online = false;
                p.conn_id = None;
                p.anim_state = 0;
                room.dirty_positions = true;
            }
            if room.online_count() == 0 {
                room.empty_since_ms = Some(now_ms);
            } else {
                Self::broadcast_full_snapshot(room, transport);
            }
        }
    }

    pub fn on_packet<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        packet: Packet,
        now_ms: u64,
        transport: &mut T,
    ) {
        if let Some(sess) = self.sessions.get_mut(&conn_id) {
            sess.last_seen_ms = now_ms;
        } else {
            return;
        }

        match packet {
            Packet::Binary(bytes) => self.handle_binary(conn_id, &bytes, now_ms, transport),
            Packet::Text(text) => self.handle_text(conn_id, &text, now_ms, transport),
        }
    }

    fn handle_binary<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        bytes: &[u8],
        now_ms: u64,
        transport: &mut T,
    ) {
        if bytes.is_empty() {
            return;
        }
        if bytes[0] == MSG_PING {
            if let Some((_, ts)) = decode_ping_pong(bytes) {
                transport.send_to_client(conn_id, Packet::Binary(encode_ping_pong(MSG_PONG, ts)));
            }
            return;
        }
        if bytes[0] != MSG_C2S_INPUT {
            return;
        }
        let Some(inp) = decode_c2s_input(bytes) else {
            return;
        };

        let (room_code, slot) = match self.sessions.get(&conn_id) {
            Some(s) => match (&s.room_code, s.slot) {
                (Some(rc), Some(sl)) => (rc.clone(), sl),
                _ => return,
            },
            None => return,
        };

        if let Some(room) = self.rooms.get_mut(&room_code) {
            if let Some(p) = room.players.iter_mut().find(|p| p.slot == slot) {
                // Lightweight home-broadband anti-flood guard (max 45 input packets/sec)
                if now_ms.saturating_sub(p.window_start_ms) >= 1000 {
                    p.window_start_ms = now_ms;
                    p.msg_count_window = 0;
                }
                p.msg_count_window += 1;
                if p.msg_count_window > 45 {
                    return;
                }

                p.last_seen_ms = now_ms;
                let nx = from_fixed_pos(inp.pos_x_fp).clamp(WORLD_MIN_X, WORLD_MAX_X);
                let ny = from_fixed_pos(inp.pos_y_fp).clamp(0.0, 5.0);
                let nz = from_fixed_pos(inp.pos_z_fp).clamp(WORLD_MIN_Z, WORLD_MAX_Z);
                p.x = nx;
                p.y = ny;
                p.z = nz;
                p.facing_dir = inp.facing_dir % 8;
                p.anim_state = inp.anim_state.min(6);
                p.held_item_id = inp.held_item_id;
                room.dirty_positions = true;

                // Forward authoritative player position to active mini-game if running
                if let Some(mg) = room.active_minigame.as_mut() {
                    mg.on_player_pos(slot, nx, nz, inp.anim_state == 2);
                }
            }
        }
    }

    fn handle_text<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        text: &str,
        now_ms: u64,
        transport: &mut T,
    ) {
        if text.len() > 8192 {
            return;
        }
        let Ok(msg) = serde_json::from_str::<ControlClientMsg>(text) else {
            Self::send_json(
                transport,
                conn_id,
                &ControlServerMsg::Error {
                    code: "BAD_JSON".into(),
                    message: "消息格式无效".into(),
                },
            );
            return;
        };

        match msg {
            ControlClientMsg::Hello {
                room_code,
                auth_key,
                player_id,
                display_name,
                outfit_style,
            } => {
                self.handle_hello(
                    conn_id,
                    room_code,
                    auth_key,
                    player_id,
                    display_name,
                    outfit_style,
                    now_ms,
                    transport,
                );
            }
            ControlClientMsg::Chat { text } => {
                let clean = sanitize_chat(&text);
                if clean.is_empty() {
                    return;
                }
                let Some((rc, slot)) = self.session_room_slot(conn_id) else {
                    return;
                };
                if let Some(room) = self.rooms.get(&rc) {
                    let name = room
                        .players
                        .iter()
                        .find(|p| p.slot == slot)
                        .map(|p| p.display_name.clone())
                        .unwrap_or_else(|| format!("P{}", slot + 1));
                    let targets = room.online_conns();
                    Self::broadcast_json(
                        transport,
                        &targets,
                        &ControlServerMsg::ChatBubble {
                            slot,
                            display_name: name,
                            text: clean,
                        },
                    );
                }
            }
            ControlClientMsg::UpdateProfile {
                display_name,
                outfit_style,
            } => {
                let Some((rc, slot)) = self.session_room_slot(conn_id) else {
                    return;
                };
                if let Some(room) = self.rooms.get_mut(&rc) {
                    if let Some(p) = room.players.iter_mut().find(|p| p.slot == slot) {
                        let clean_name = sanitize_name(&display_name);
                        if !clean_name.is_empty() {
                            p.display_name = clean_name;
                        }
                        p.outfit_style = outfit_style % 4;
                    }
                    Self::broadcast_full_snapshot(room, transport);
                }
            }
            ControlClientMsg::LobbyAction {
                kind,
                target_x,
                target_z,
                extra,
            } => {
                self.handle_lobby_action(conn_id, kind, target_x, target_z, extra, transport);
            }
            ControlClientMsg::MiniGameAction { kind, x, z, .. } => {
                let Some((rc, slot)) = self.session_room_slot(conn_id) else {
                    return;
                };
                if let Some(room) = self.rooms.get_mut(&rc) {
                    if let Some(mg) = room.active_minigame.as_mut() {
                        mg.on_action(
                            slot,
                            &kind,
                            clamp_finite(x, WORLD_MIN_X, WORLD_MAX_X),
                            clamp_finite(z, WORLD_MIN_Z, WORLD_MAX_Z),
                        );
                    }
                }
            }
            ControlClientMsg::LeaveRoom => {
                self.on_disconnect(conn_id, now_ms, transport);
            }
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn handle_hello<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        raw_room_code: String,
        auth_key: String,
        player_id: String,
        display_name: String,
        outfit_style: u8,
        now_ms: u64,
        transport: &mut T,
    ) {
        // 1. Validate optional Dedicated Server access passkey
        if let Some(expected) = &self.config.auth_key {
            if !expected.is_empty() && auth_key.trim() != expected.as_str() {
                Self::send_json(
                    transport,
                    conn_id,
                    &ControlServerMsg::Error {
                        code: "AUTH_FAILED".into(),
                        message: "房间口令或访问密钥错误".into(),
                    },
                );
                transport.close_client(conn_id, "auth_failed");
                return;
            }
        }

        // 2. Validate Room Invite Code (3..16 alphanumeric/_/-)
        let room_code = sanitize_room_code(&raw_room_code);
        if room_code.len() < 3 {
            Self::send_json(
                transport,
                conn_id,
                &ControlServerMsg::Error {
                    code: "INVALID_ROOM_CODE".into(),
                    message: "房间邀请码需为 3~16 位字母或数字".into(),
                },
            );
            return;
        }

        let pid = player_id.trim().chars().take(48).collect::<String>();
        if pid.is_empty() {
            Self::send_json(
                transport,
                conn_id,
                &ControlServerMsg::Error {
                    code: "INVALID_PLAYER_ID".into(),
                    message: "缺少有效玩家标识".into(),
                },
            );
            return;
        }

        // 3. Enforce max rooms hard limit on home server
        if !self.rooms.contains_key(&room_code) && self.rooms.len() >= self.config.max_rooms {
            Self::send_json(
                transport,
                conn_id,
                &ControlServerMsg::Error {
                    code: "MAX_ROOMS".into(),
                    message: "服务器房间数量已达上限".into(),
                },
            );
            return;
        }

        let clean_name = {
            let n = sanitize_name(&display_name);
            if n.is_empty() {
                "酒馆常客".to_string()
            } else {
                n
            }
        };

        let room = self
            .rooms
            .entry(room_code.clone())
            .or_insert_with(|| RoomState::new(room_code.clone()));
        room.empty_since_ms = None;

        // 4. Reconnect existing player by `player_id` OR allocate free slot (strictly <= 10!)
        let assigned_slot: u8;
        if let Some(existing) = room.players.iter_mut().find(|p| p.player_id == pid) {
            if let Some(old_cid) = existing.conn_id {
                if old_cid != conn_id {
                    transport.close_client(old_cid, "replaced_by_reconnect");
                }
            }
            existing.display_name = clean_name;
            existing.outfit_style = outfit_style % 4;
            existing.online = true;
            existing.conn_id = Some(conn_id);
            existing.last_seen_ms = now_ms;
            assigned_slot = existing.slot;
        } else {
            let Some(free_slot) = room.allocate_free_slot() else {
                Self::send_json(
                    transport,
                    conn_id,
                    &ControlServerMsg::Error {
                        code: "ROOM_FULL".into(),
                        message: "该酒馆房间已满（最多 10 人）".into(),
                    },
                );
                return;
            };
            let angle = (free_slot as f32 / MAX_PLAYERS_PER_ROOM as f32) * std::f32::consts::TAU;
            let spawn_x = (angle.cos() * 2.8).clamp(WORLD_MIN_X, WORLD_MAX_X);
            let spawn_z = (0.75 + angle.sin() * 1.6).clamp(WORLD_MIN_Z, WORLD_MAX_Z);
            room.players.push(PlayerSlotState {
                slot: free_slot,
                player_id: pid,
                display_name: clean_name,
                outfit_style: outfit_style % 4,
                score: 0,
                is_mvp: room.players.is_empty(),
                online: true,
                conn_id: Some(conn_id),
                last_seen_ms: now_ms,
                x: spawn_x,
                y: 0.0,
                z: spawn_z,
                facing_dir: 0,
                anim_state: 0,
                held_item_id: 0,
                hit_flash_ticks: 0,
                msg_count_window: 0,
                window_start_ms: now_ms,
            });
            assigned_slot = free_slot;
        }

        room.dirty_positions = true;

        if let Some(sess) = self.sessions.get_mut(&conn_id) {
            sess.room_code = Some(room_code.clone());
            sess.slot = Some(assigned_slot);
            sess.last_seen_ms = now_ms;
        }

        // Send Welcome + Full Room Snapshot immediately to joiner/reconnector
        let welcome_snap = room.snapshot_for(assigned_slot);
        Self::send_json(
            transport,
            conn_id,
            &ControlServerMsg::Welcome {
                snapshot: welcome_snap,
            },
        );

        // Broadcast refreshed snapshot to all other room members
        for p in &room.players {
            if let Some(other_cid) = p.conn_id {
                if other_cid != conn_id {
                    let snap = room.snapshot_for(p.slot);
                    Self::send_json(
                        transport,
                        other_cid,
                        &ControlServerMsg::FullSnapshot { snapshot: snap },
                    );
                }
            }
        }
    }

    fn handle_lobby_action<T: NetworkTransport>(
        &mut self,
        conn_id: ConnId,
        kind: String,
        target_x: f32,
        target_z: f32,
        extra: u8,
        transport: &mut T,
    ) {
        let Some((rc, slot)) = self.session_room_slot(conn_id) else {
            return;
        };
        let Some(room) = self.rooms.get_mut(&rc) else {
            return;
        };
        let Some((px, pz)) = room
            .players
            .iter()
            .find(|p| p.slot == slot)
            .map(|p| (p.x, p.z))
        else {
            return;
        };

        let tx = clamp_finite(target_x, WORLD_MIN_X, WORLD_MAX_X);
        let tz = clamp_finite(target_z, WORLD_MIN_Z, WORLD_MAX_Z);

        match kind.as_str() {
            "dj_cycle" => {
                let next = ((room.dj.track_idx as usize) + 1) % DJ_TRACKS.len();
                room.dj.track_idx = next as u8;
                room.dj.track_name = DJ_TRACKS[next].0.to_string();
                room.dj.mood_color = DJ_TRACKS[next].1.to_string();
                let targets = room.online_conns();
                Self::broadcast_json(
                    transport,
                    &targets,
                    &ControlServerMsg::DjUpdated {
                        dj: room.dj.clone(),
                    },
                );
            }
            "throw_mug" => {
                // Launch the nearest free craft mug toward target direction (authoritative toy!)
                if let Some(toy) = room
                    .toys
                    .iter_mut()
                    .filter(|t| t.kind == "craft_mug")
                    .min_by(|a, b| {
                        let da = (a.x - px).hypot(a.z - pz);
                        let db = (b.x - px).hypot(b.z - pz);
                        da.partial_cmp(&db).unwrap_or(std::cmp::Ordering::Equal)
                    })
                {
                    let mut dx = tx - px;
                    let mut dz = tz - pz;
                    let len = dx.hypot(dz);
                    if len < 0.05 {
                        dx = 1.0;
                        dz = 0.0;
                    } else {
                        dx /= len;
                        dz /= len;
                    }
                    toy.x = px;
                    toy.y = 0.85;
                    toy.z = pz;
                    toy.vx = dx * 8.5;
                    toy.vy = 3.2;
                    toy.vz = dz * 8.5;
                    toy.holder_slot = None;
                    room.dirty_toys = true;
                }
            }
            "kick_barrel" => {
                if let Some(barrel) = room.toys.iter_mut().find(|t| t.kind == "keg_barrel") {
                    let mut dx = barrel.x - px;
                    let mut dz = barrel.z - pz;
                    let len = dx.hypot(dz).max(0.05);
                    dx /= len;
                    dz /= len;
                    barrel.vx = dx * 6.5;
                    barrel.vz = dz * 6.5;
                    room.dirty_toys = true;
                }
            }
            "force_start_minigame" => {
                let gid = match extra {
                    1 => "tactical_zones",
                    2 => "laser_party",
                    _ => "neon_bomb",
                };
                self.try_start_minigame(&rc, gid, transport);
                return;
            }
            _ => {}
        }

        let Some(room) = self.rooms.get(&rc) else {
            return;
        };
        let targets = room.online_conns();
        Self::broadcast_json(
            transport,
            &targets,
            &ControlServerMsg::LobbyActionEvent {
                slot,
                kind,
                x: px,
                z: pz,
                target_x: tx,
                target_z: tz,
                extra,
            },
        );
    }

    fn try_start_minigame<T: NetworkTransport>(
        &mut self,
        room_code: &str,
        game_id: &str,
        transport: &mut T,
    ) {
        let Some(factory) = &self.minigame_factory else {
            return;
        };
        let Some(mut engine) = factory(game_id) else {
            return;
        };
        let Some(room) = self.rooms.get_mut(room_code) else {
            return;
        };
        if room.active_minigame.is_some() {
            return;
        }
        let inits: Vec<MiniGamePlayerInit> = room
            .players
            .iter()
            .filter(|p| p.online)
            .map(|p| MiniGamePlayerInit {
                slot: p.slot,
                display_name: p.display_name.clone(),
                total_score: p.score,
            })
            .collect();
        if inits.is_empty() {
            return;
        }
        engine.on_load(&inits);
        room.scene_id = format!("scene_minigame_{game_id}");
        room.rule_preview_timer = 3.0;
        room.vote.countdown_secs = 0.0;
        let init_state = engine.state_json();
        room.active_minigame = Some(engine);

        let targets = room.online_conns();
        Self::broadcast_json(
            transport,
            &targets,
            &ControlServerMsg::SceneTransition {
                scene_id: room.scene_id.clone(),
                game_id: game_id.to_string(),
                rule_preview_secs: 3.0,
            },
        );
        Self::broadcast_json(
            transport,
            &targets,
            &ControlServerMsg::MiniGameState { state: init_state },
        );
    }

    /// Fixed-rate server tick (20Hz = dt 0.05s).
    /// Handles heartbeat expiry, toy physics, gathering-zone countdown, active mini-game simulation,
    /// batched binary snapshot broadcast, and Zombie Room GC!
    pub fn tick<T: NetworkTransport>(&mut self, now_ms: u64, dt_secs: f32, transport: &mut T) {
        // 1. Heartbeat timeout cleanup
        let hb_timeout_ms = self.config.heartbeat_timeout_secs * 1000;
        let timed_out: Vec<ConnId> = self
            .sessions
            .iter()
            .filter(|(_, s)| now_ms.saturating_sub(s.last_seen_ms) > hb_timeout_ms)
            .map(|(&cid, _)| cid)
            .collect();
        for cid in timed_out {
            transport.close_client(cid, "heartbeat_timeout");
            self.on_disconnect(cid, now_ms, transport);
        }

        // 2. Step every active room & collect rooms ready to start mini-game or GC
        let mut rooms_to_start: Vec<(String, String)> = Vec::new();
        let mut rooms_to_gc: Vec<String> = Vec::new();
        let gc_ms = self.config.room_gc_secs * 1000;

        for (code, room) in self.rooms.iter_mut() {
            if room.online_count() == 0 {
                let empty_at = *room.empty_since_ms.get_or_insert(now_ms);
                if now_ms.saturating_sub(empty_at) >= gc_ms {
                    rooms_to_gc.push(code.clone());
                }
                continue;
            }

            room.seq_tick = room.seq_tick.wrapping_add(1);
            room.ticks_since_sync = room.ticks_since_sync.wrapping_add(1);

            for p in &mut room.players {
                if p.hit_flash_ticks > 0 {
                    p.hit_flash_ticks -= 1;
                    room.dirty_positions = true;
                }
            }

            // Step authoritative lobby toys (mug throw arc + hit knockback + rolling barrel)
            let mut toy_moving = false;
            for toy in &mut room.toys {
                let spd = toy.vx.hypot(toy.vz) + toy.vy.abs();
                if spd > 0.05 || toy.y > 0.01 {
                    toy_moving = true;
                    toy.x = (toy.x + toy.vx * dt_secs).clamp(WORLD_MIN_X, WORLD_MAX_X);
                    toy.z = (toy.z + toy.vz * dt_secs).clamp(WORLD_MIN_Z, WORLD_MAX_Z);
                    if toy.y > 0.0 || toy.vy != 0.0 {
                        toy.vy -= 11.0 * dt_secs;
                        toy.y += toy.vy * dt_secs;
                        if toy.y <= 0.0 {
                            toy.y = 0.0;
                            toy.vy = if toy.vy.abs() > 1.2 {
                                toy.vy.abs() * 0.42
                            } else {
                                0.0
                            };
                        }
                    }
                    let damp = (-3.2 * dt_secs).exp();
                    toy.vx *= damp;
                    toy.vz *= damp;
                    if toy.x.abs() >= WORLD_MAX_X - 0.05 {
                        toy.vx *= -0.5;
                    }
                    if toy.z <= WORLD_MIN_Z + 0.05 || toy.z >= WORLD_MAX_Z - 0.05 {
                        toy.vz *= -0.5;
                    }

                    // Fun harmless mug bonk against another player -> brief hit-flash!
                    if toy.kind == "craft_mug" && toy.y > 0.15 {
                        for p in &mut room.players {
                            if p.online && (p.x - toy.x).hypot(p.z - toy.z) < 0.65 {
                                p.hit_flash_ticks = 6;
                                toy.vx *= -0.35;
                                toy.vz *= -0.35;
                                room.dirty_positions = true;
                            }
                        }
                    }
                }
            }
            if toy_moving || room.dirty_toys {
                room.dirty_toys = false;
                let targets = room.online_conns();
                Self::broadcast_json(
                    transport,
                    &targets,
                    &ControlServerMsg::ToysUpdated {
                        toys: room.toys.clone(),
                    },
                );
            }

            // Spatial central floor gathering vote check when in lobby
            if room.active_minigame.is_none() && room.result_return_timer <= 0.0 {
                let prev_ready = room.vote.ready_slots.clone();
                let prev_cd = room.vote.countdown_secs;
                let ready: Vec<u8> = room
                    .players
                    .iter()
                    .filter(|p| {
                        p.online
                            && (p.x - GATHER_CENTER_X).hypot(p.z - GATHER_CENTER_Z) <= GATHER_RADIUS
                    })
                    .map(|p| p.slot)
                    .collect();
                let online_n = room.online_count();
                room.vote.ready_slots = ready;
                if online_n >= 1 && room.vote.ready_slots.len() == online_n && self.minigame_factory.is_some() {
                    if room.vote.countdown_secs <= 0.0 {
                        room.vote.countdown_secs = 3.0;
                    } else {
                        room.vote.countdown_secs = (room.vote.countdown_secs - dt_secs).max(0.0);
                        if room.vote.countdown_secs <= 0.0 {
                            rooms_to_start.push((code.clone(), room.vote.target_game_id.clone()));
                        }
                    }
                } else {
                    room.vote.countdown_secs = 0.0;
                }
                if prev_ready != room.vote.ready_slots
                    || (prev_cd - room.vote.countdown_secs).abs() > 0.2
                {
                    let targets = room.online_conns();
                    Self::broadcast_json(
                        transport,
                        &targets,
                        &ControlServerMsg::VoteUpdated {
                            vote: room.vote.clone(),
                        },
                    );
                }
            }

            // Step active mini-game if running
            if room.active_minigame.is_some() {
                if room.rule_preview_timer > 0.0 {
                    room.rule_preview_timer = (room.rule_preview_timer - dt_secs).max(0.0);
                } else {
                    let step_res = room.active_minigame.as_mut().map(|mg| {
                        let out = mg.on_tick(dt_secs);
                        let state = if out.state_changed {
                            Some(mg.state_json())
                        } else {
                            None
                        };
                        let finished_info = if out.finished || mg.is_finished() {
                            let gid = mg.game_id().to_string();
                            let (mvp, standings) = mg.build_standings();
                            Some((gid, mvp, standings))
                        } else {
                            None
                        };
                        (out.hit_flash_slots, state, finished_info)
                    });
                    if let Some((hit_slots, state_opt, finished_opt)) = step_res {
                        for s in hit_slots {
                            if let Some(p) = room.players.iter_mut().find(|p| p.slot == s) {
                                p.hit_flash_ticks = 6;
                                room.dirty_positions = true;
                            }
                        }
                        if let Some(st) = state_opt {
                            let targets = room.online_conns();
                            Self::broadcast_json(
                                transport,
                                &targets,
                                &ControlServerMsg::MiniGameState { state: st },
                            );
                        }
                        if let Some((gid, mvp_slot, standings)) = finished_opt {
                            for st in &standings {
                                if let Some(p) = room.players.iter_mut().find(|p| p.slot == st.slot) {
                                    p.score = st.total_score;
                                    p.is_mvp = Some(p.slot) == mvp_slot;
                                }
                            }
                            room.active_minigame = None;
                            room.result_return_timer = 8.0;
                            let targets = room.online_conns();
                            Self::broadcast_json(
                                transport,
                                &targets,
                                &ControlServerMsg::MatchResult {
                                    game_id: gid,
                                    mvp_slot,
                                    standings,
                                },
                            );
                        }
                    }
                }
            } else if room.result_return_timer > 0.0 {
                room.result_return_timer = (room.result_return_timer - dt_secs).max(0.0);
                if room.result_return_timer <= 0.0 {
                    room.scene_id = "scene_tavern_lobby".to_string();
                    let targets = room.online_conns();
                    Self::broadcast_json(
                        transport,
                        &targets,
                        &ControlServerMsg::SceneTransition {
                            scene_id: room.scene_id.clone(),
                            game_id: String::new(),
                            rule_preview_secs: 0.0,
                        },
                    );
                    Self::broadcast_full_snapshot(room, transport);
                }
            }

            // Batched 20Hz compact Binary Snapshot (0 bytes/s when idle, 1Hz keepalive heartbeat)
            if room.dirty_positions || room.ticks_since_sync >= 20 {
                room.dirty_positions = false;
                room.ticks_since_sync = 0;
                let states: Vec<PlayerStatePacket> = room
                    .players
                    .iter()
                    .filter(|p| p.online)
                    .map(PlayerSlotState::to_binary_state)
                    .collect();
                let bin = encode_s2c_snapshot(room.seq_tick, &states);
                let targets = room.online_conns();
                transport.broadcast(&targets, Packet::Binary(bin));
            }
        }

        for (code, gid) in rooms_to_start {
            self.try_start_minigame(&code, &gid, transport);
        }

        // 3. Zombie Room GC: completely destroy empty rooms from memory!
        for code in rooms_to_gc {
            self.rooms.remove(&code);
        }
    }

    fn session_room_slot(&self, conn_id: ConnId) -> Option<(String, u8)> {
        let s = self.sessions.get(&conn_id)?;
        Some((s.room_code.clone()?, s.slot?))
    }

    fn send_json<T: NetworkTransport>(
        transport: &mut T,
        conn_id: ConnId,
        msg: &ControlServerMsg,
    ) {
        if let Ok(txt) = serde_json::to_string(msg) {
            transport.send_to_client(conn_id, Packet::Text(txt));
        }
    }

    fn broadcast_json<T: NetworkTransport>(
        transport: &mut T,
        targets: &[ConnId],
        msg: &ControlServerMsg,
    ) {
        if targets.is_empty() {
            return;
        }
        if let Ok(txt) = serde_json::to_string(msg) {
            transport.broadcast(targets, Packet::Text(txt));
        }
    }

    fn broadcast_full_snapshot<T: NetworkTransport>(room: &RoomState, transport: &mut T) {
        for p in &room.players {
            if let Some(cid) = p.conn_id {
                let snap = room.snapshot_for(p.slot);
                Self::send_json(
                    transport,
                    cid,
                    &ControlServerMsg::FullSnapshot { snapshot: snap },
                );
            }
        }
    }
}

fn sanitize_room_code(raw: &str) -> String {
    raw.trim()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .take(16)
        .collect::<String>()
        .to_ascii_uppercase()
}

fn sanitize_name(raw: &str) -> String {
    raw.trim()
        .chars()
        .filter(|c| !c.is_control())
        .take(20)
        .collect()
}

fn sanitize_chat(raw: &str) -> String {
    raw.trim()
        .chars()
        .filter(|c| !c.is_control())
        .take(80)
        .collect()
}

fn clamp_finite(v: f32, lo: f32, hi: f32) -> f32 {
    if v.is_finite() {
        v.clamp(lo, hi)
    } else {
        0.0
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::binary::{decode_s2c_snapshot, encode_c2s_input, ClientInputPacket};
    use crate::transport::LoopbackTransport;

    fn hello_json(room: &str, key: &str, pid: &str, name: &str) -> Packet {
        Packet::Text(
            serde_json::to_string(&ControlClientMsg::Hello {
                room_code: room.into(),
                auth_key: key.into(),
                player_id: pid.into(),
                display_name: name.into(),
                outfit_style: 1,
            })
            .unwrap(),
        )
    }

    #[test]
    fn enforces_10_player_room_cap_and_124_byte_binary_snapshot() {
        let mut core = ServerCore::new(ServerConfig {
            auth_key: Some("PARTY2026".into()),
            ..Default::default()
        });
        let mut tp = LoopbackTransport::default();

        // Connect 10 players cleanly
        for i in 1..=10u64 {
            assert!(core.on_connect(i, 1000, &mut tp));
            core.on_packet(
                i,
                hello_json("PUB01", "PARTY2026", &format!("dev_{i}"), &format!("P{i}")),
                1000,
                &mut tp,
            );
        }
        assert_eq!(core.active_room_count(), 1);

        // 11th player MUST be rejected with ROOM_FULL
        assert!(core.on_connect(11, 1000, &mut tp));
        tp.clear();
        core.on_packet(
            11,
            hello_json("PUB01", "PARTY2026", "dev_11", "Overflow"),
            1000,
            &mut tp,
        );
        let p11 = tp.drain_for(11);
        assert!(matches!(
            p11.first(),
            Some(Packet::Text(s)) if s.contains("ROOM_FULL")
        ));

        // 20Hz tick emits compact 124-byte binary snapshot for all 10 players (4 + 10*12 = 124 bytes)
        tp.clear();
        let inp = encode_c2s_input(&ClientInputPacket {
            pos_x_fp: to_fixed_pos(2.35),
            pos_y_fp: 0,
            pos_z_fp: to_fixed_pos(-1.25),
            facing_dir: 3,
            anim_state: 1,
            held_item_id: 0,
            client_seq: 1,
        });
        core.on_packet(1, Packet::Binary(inp), 1050, &mut tp);
        core.tick(1050, 0.05, &mut tp);

        let rx1 = tp.drain_for(1);
        let bin = rx1
            .into_iter()
            .find_map(|p| match p {
                Packet::Binary(b) => Some(b),
                _ => None,
            })
            .expect("expected binary 20Hz world snapshot");
        assert_eq!(bin.len(), 124);
        let (_tick, players) = decode_s2c_snapshot(&bin).unwrap();
        assert_eq!(players.len(), 10);
        let slot0 = players.iter().find(|p| p.slot == 0).unwrap();
        assert!((from_fixed_pos(slot0.pos_x_fp) - 2.35).abs() < 0.02);
        assert!((from_fixed_pos(slot0.pos_z_fp) + 1.25).abs() < 0.02);
    }

    #[test]
    fn rejects_invalid_auth_key_and_supports_reconnect_plus_room_gc() {
        let mut core = ServerCore::new(ServerConfig {
            auth_key: Some("SECRET".into()),
            room_gc_secs: 60,
            heartbeat_timeout_secs: 15,
            ..Default::default()
        });
        let mut tp = LoopbackTransport::default();

        // Wrong auth key rejected & closed
        core.on_connect(1, 0, &mut tp);
        core.on_packet(1, hello_json("TAVERN", "WRONG", "p1", "Alice"), 0, &mut tp);
        assert!(tp.closed.iter().any(|(cid, r)| *cid == 1 && r == "auth_failed"));
        assert_eq!(core.active_room_count(), 0);

        // Valid join
        tp.clear();
        core.on_connect(2, 1000, &mut tp);
        core.on_packet(2, hello_json("TAVERN", "SECRET", "p1", "Alice"), 1000, &mut tp);
        assert_eq!(core.active_room_count(), 1);

        // Heartbeat timeout at t = 17_000ms (> 15s) marks player offline
        tp.clear();
        core.tick(17_000, 0.05, &mut tp);
        assert!(tp.closed.iter().any(|(cid, r)| *cid == 2 && r == "heartbeat_timeout"));

        // Reconnect before GC restores slot 0 cleanly!
        tp.clear();
        core.on_connect(3, 30_000, &mut tp);
        core.on_packet(3, hello_json("TAVERN", "SECRET", "p1", "Alice"), 30_000, &mut tp);
        let msgs = tp.drain_for(3);
        assert!(msgs.iter().any(|p| matches!(p, Packet::Text(t) if t.contains("\"your_slot\":0"))));

        // Disconnect and advance past 60s Room GC -> Room completely removed from HashMap!
        core.on_disconnect(3, 31_000, &mut tp);
        core.tick(92_000, 0.05, &mut tp);
        assert_eq!(core.active_room_count(), 0);
    }

    #[test]
    fn stage2_loopback_rotates_all_three_minigames_zero_io() {
        let mut core = ServerCore::new(ServerConfig {
            auth_key: None,
            ..Default::default()
        });
        core.set_minigame_factory(Box::new(|gid: &str| crate::create_minigame(gid, 42)));
        let mut tp = LoopbackTransport::default();

        // Host + Guest join cleanly via pure in-memory LoopbackTransport (Stage 2 Listen Server proof!)
        for (cid, name) in [(1u64, "Host"), (2u64, "Guest")] {
            core.on_connect(cid, 1000, &mut tp);
            core.on_packet(cid, hello_json("HOST1", "", &format!("dev_{cid}"), name), 1000, &mut tp);
        }

        for (code, expected_scene) in [
            (0u8, "scene_minigame_neon_bomb"),
            (1u8, "scene_minigame_tactical_zones"),
            (2u8, "scene_minigame_laser_party"),
        ] {
            tp.clear();
            let req = format!(
                "{{\"type\":\"LobbyAction\",\"kind\":\"force_start_minigame\",\"target_x\":0,\"target_z\":0,\"extra\":{}}}",
                code
            );
            core.on_packet(1, Packet::Text(req), 2000, &mut tp);
            let msgs = tp.drain_for(2);
            assert!(
                msgs.iter().any(|p| matches!(p, Packet::Text(t) if t.contains(expected_scene))),
                "expected Stage 2 Loopback transition to {expected_scene}"
            );
            // Reset back to lobby cleanly between games by stepping through preview + finish or re-triggering
            if let Some(room) = core.rooms.get_mut("HOST1") {
                room.active_minigame = None;
                room.scene_id = "scene_tavern_lobby".into();
            }
        }
    }
}
