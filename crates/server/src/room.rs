use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use protocol::{
    ActionOutcome, ChatMessage, ClientMsg, EmoteKind, EnginePlayer, GameAction, GameEngine,
    GameMode, GunRule, HallActionKind, HallActor, HallAnimKind, LogEntry, LogKind, RevolverMode,
    RoomPhase, RoomSnapshot, SeatInfo, ServerMsg, StickerKind, VfxKind,
};
use tokio::sync::{mpsc, Mutex};

use crate::games::{create_engine, LobbyOptions};
use crate::storage::Storage;

pub type ClientTx = mpsc::UnboundedSender<ServerMsg>;

struct RoomMember {
    device_id: String,
    name: String,
    avatar: u8,
    title: String,
    online: bool,
    is_spectator: bool,
    join_next_round: bool,
    conn_id: u64,
    tx: Option<ClientTx>,
}

struct Room {
    room_id: String,
    game_mode: GameMode,
    revolver_mode: RevolverMode,
    gun_rule: GunRule,
    members: Vec<RoomMember>,
    /// Generic cartridge slot — the room layer never depends on concrete game implementations.
    engine: Option<Box<dyn GameEngine>>,
    /// Incremented whenever a match starts, resets, or clears; cancels stale scheduled beats.
    generation: u64,
    notice: Option<String>,
    room_log: Vec<LogEntry>,
    room_log_seq: u64,
    chat_log: Vec<ChatMessage>,
    chat_seq: u64,
    hall_actors: HashMap<String, HallActor>,
    /// Incremented whenever online count changes; used to cancel stale all-offline cleanup timers.
    offline_epoch: u64,
}

impl Room {
    fn new(room_id: String) -> Self {
        Self {
            room_id,
            game_mode: GameMode::LiarsDeck,
            revolver_mode: RevolverMode::Classic6,
            gun_rule: GunRule::SharedTable,
            members: Vec::new(),
            engine: None,
            generation: 0,
            notice: None,
            room_log: Vec::new(),
            room_log_seq: 0,
            chat_log: Vec::new(),
            chat_seq: 0,
            hall_actors: HashMap::new(),
            offline_epoch: 0,
        }
    }

    fn ensure_hall_actor(&mut self, device_id: &str, name: String, avatar: u8, title: String) {
        let count = self.hall_actors.len() as f32;
        if let Some(a) = self.hall_actors.get_mut(device_id) {
            a.name = name;
            a.avatar = avatar;
            a.title = title;
        } else {
            let slot_x = ((count % 5.0) - 2.0) * 1.15;
            let slot_z = 3.2 + (count / 5.0).floor() * 0.9;
            self.hall_actors.insert(
                device_id.to_string(),
                HallActor {
                    device_id: device_id.to_string(),
                    name,
                    avatar,
                    title,
                    x: slot_x.clamp(-8.5, 8.5),
                    z: slot_z.clamp(-5.2, 5.2),
                    vx: 0.0,
                    vz: 0.0,
                    facing: 1, // face inward toward the tavern tables
                    anim: HallAnimKind::Idle,
                    station: None,
                },
            );
        }
    }

    fn hall_actor_list(&self) -> Vec<HallActor> {
        let mut out: Vec<HallActor> = self
            .members
            .iter()
            .filter(|m| m.online)
            .filter_map(|m| self.hall_actors.get(&m.device_id).cloned())
            .collect();
        out.sort_by(|a, b| a.device_id.cmp(&b.device_id));
        out
    }

    fn push_chat(
        &mut self,
        device_id: &str,
        name: String,
        avatar: u8,
        text: Option<String>,
        sticker: Option<StickerKind>,
        vfx: Option<VfxKind>,
        target_name: Option<String>,
    ) {
        self.chat_seq += 1;
        self.chat_log.push(ChatMessage {
            seq: self.chat_seq,
            device_id: device_id.to_string(),
            name,
            avatar,
            text,
            sticker,
            vfx,
            target_name,
        });
        if self.chat_log.len() > 40 {
            let excess = self.chat_log.len() - 40;
            self.chat_log.drain(0..excess);
        }
    }

    fn push_room_log(&mut self, kind: LogKind, text: impl Into<String>) {
        self.room_log_seq += 1;
        self.room_log.push(LogEntry {
            seq: self.room_log_seq,
            kind,
            text: text.into(),
        });
        if self.room_log.len() > 16 {
            let excess = self.room_log.len() - 16;
            self.room_log.drain(0..excess);
        }
    }

    fn phase(&self) -> RoomPhase {
        if self.engine.is_some() {
            RoomPhase::InGame
        } else {
            RoomPhase::Lobby
        }
    }

    fn online_count(&self) -> usize {
        self.members.iter().filter(|m| m.online).count()
    }

    fn sync_lobby_spectators(&mut self) {
        if self.engine.is_some() {
            return;
        }
        let max_seats = self.game_mode.max_players();
        let mut seated = 0usize;
        for m in &mut self.members {
            if m.online && m.join_next_round && seated < max_seats {
                m.is_spectator = false;
                seated += 1;
            } else {
                m.is_spectator = true;
            }
        }
    }

    fn seat_infos(&self) -> Vec<SeatInfo> {
        self.members
            .iter()
            .map(|m| SeatInfo {
                device_id: m.device_id.clone(),
                name: m.name.clone(),
                avatar: m.avatar,
                title: m.title.clone(),
                online: m.online,
                is_spectator: m.is_spectator,
                join_next_round: m.join_next_round,
            })
            .collect()
    }
}

pub struct ServerState {
    storage: Storage,
    rooms: HashMap<String, Room>,
    next_conn_id: u64,
    cleanup_grace_secs: u64,
}

pub type SharedState = Arc<Mutex<ServerState>>;

impl ServerState {
    pub fn new(storage: Storage, cleanup_grace_secs: u64) -> Self {
        Self {
            storage,
            rooms: HashMap::new(),
            next_conn_id: 1,
            cleanup_grace_secs,
        }
    }

    pub fn alloc_conn_id(&mut self) -> u64 {
        let id = self.next_conn_id;
        self.next_conn_id += 1;
        id
    }

    pub fn handle_hello(
        &mut self,
        conn_id: u64,
        device_id: String,
        name: String,
        avatar: u8,
        room_id: String,
        tx: ClientTx,
    ) -> String {
        let room_key = sanitize_room_id(&room_id);
        let rec = self.storage.upsert_profile(&device_id, &name, avatar);
        let title = rec.stats.title().to_string();

        let room = self
            .rooms
            .entry(room_key.clone())
            .or_insert_with(|| Room::new(room_key.clone()));

        room.offline_epoch += 1;

        if let Some(existing) = room.members.iter_mut().find(|m| m.device_id == device_id) {
            existing.name = rec.name.clone();
            existing.avatar = rec.avatar;
            existing.title = title.clone();
            existing.online = true;
            existing.conn_id = conn_id;
            existing.tx = Some(tx);
            if let Some(eng) = &mut room.engine {
                eng.set_player_online(&device_id, true);
                eng.update_player_profile(&device_id, rec.name.clone(), rec.avatar, title);
            } else {
                room.sync_lobby_spectators();
            }
        } else {
            let in_game = room.engine.is_some();
            room.members.push(RoomMember {
                device_id: device_id.clone(),
                name: rec.name.clone(),
                avatar: rec.avatar,
                title,
                online: true,
                is_spectator: in_game,
                join_next_round: true,
                conn_id,
                tx: Some(tx),
            });
            if in_game {
                room.notice = Some(format!("{} 加入观战", rec.name));
                room.push_room_log(
                    LogKind::System,
                    format!("{} 进入观战席，下局自动入座", rec.name),
                );
            } else {
                room.sync_lobby_spectators();
                room.notice = Some(format!("{} 加入房间", rec.name));
                room.push_room_log(LogKind::System, format!("{} 进入房间", rec.name));
            }
        }

        room.ensure_hall_actor(&device_id, rec.name, rec.avatar, rec.stats.title().to_string());

        self.broadcast_room(&room_key);
        room_key
    }

    pub fn handle_disconnect(
        state_arc: &SharedState,
        state: &mut ServerState,
        room_key: &str,
        device_id: &str,
        conn_id: u64,
    ) {
        let should_schedule_cleanup = if let Some(room) = state.rooms.get_mut(room_key) {
            let mut changed = false;
            if let Some(member) = room.members.iter_mut().find(|m| m.device_id == device_id) {
                if member.conn_id == conn_id {
                    member.online = false;
                    member.tx = None;
                    changed = true;
                    if let Some(eng) = &mut room.engine {
                        eng.set_player_online(device_id, false);
                    }
                    room.hall_actors.remove(device_id);
                }
            }
            if !changed {
                None
            } else {
                if room.engine.is_none() {
                    room.members.retain(|m| m.online);
                    room.sync_lobby_spectators();
                }
                room.offline_epoch += 1;
                if room.online_count() == 0 {
                    Some((room.offline_epoch, state.cleanup_grace_secs))
                } else {
                    None
                }
            }
        } else {
            None
        };

        state.broadcast_room(room_key);
        // If a cartridge uses offline takeover (e.g. Doudizhu), arm its beat now.
        schedule_auto_beat(state_arc, state, room_key);

        if let Some((epoch, grace_secs)) = should_schedule_cleanup {
            let arc = Arc::clone(state_arc);
            let rk = room_key.to_string();
            tokio::spawn(async move {
                tokio::time::sleep(Duration::from_secs(grace_secs)).await;
                let mut guard = arc.lock().await;
                if let Some(room) = guard.rooms.get_mut(&rk) {
                    if room.offline_epoch == epoch && room.online_count() == 0 {
                        room.engine = None;
                        room.generation += 1;
                        room.members.clear();
                        room.chat_log.clear();
                        room.hall_actors.clear();
                        room.notice = None;
                        eprintln!(
                            "[room:{rk}] all players left for {grace_secs}s -> match ended & cleaned up"
                        );
                    }
                }
            });
        }
    }

    pub fn handle_message(
        state_arc: &SharedState,
        state: &mut ServerState,
        room_key: &str,
        device_id: &str,
        msg: ClientMsg,
    ) {
        match msg {
            ClientMsg::Ping => {
                if let Some(room) = state.rooms.get(room_key) {
                    if let Some(m) = room.members.iter().find(|m| m.device_id == device_id) {
                        if let Some(tx) = &m.tx {
                            let _ = tx.send(ServerMsg::Pong);
                        }
                    }
                }
            }
            ClientMsg::UpdateProfile { name, avatar } => {
                let rec = state.storage.upsert_profile(device_id, &name, avatar);
                let title = rec.stats.title().to_string();
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if let Some(m) = room.members.iter_mut().find(|m| m.device_id == device_id) {
                        m.name = rec.name.clone();
                        m.avatar = rec.avatar;
                        m.title = title.clone();
                    }
                    if let Some(eng) = &mut room.engine {
                        eng.update_player_profile(device_id, rec.name.clone(), rec.avatar, title.clone());
                    }
                    room.ensure_hall_actor(device_id, rec.name, rec.avatar, title);
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::ConfigureLobby {
                game_mode,
                revolver_mode,
                gun_rule,
            } => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if room.engine.is_none() {
                        if room.game_mode != game_mode {
                            // Reset voluntary spectator opt-out when switching game cartridges.
                            for member in &mut room.members {
                                member.join_next_round = true;
                            }
                        }
                        room.game_mode = game_mode;
                        room.revolver_mode = revolver_mode;
                        room.gun_rule = gun_rule;
                        room.sync_lobby_spectators();
                        let msg = match game_mode {
                            GameMode::LiarsDeck => format!(
                                "骗子酒馆 · {} / {}",
                                gun_rule.label(),
                                revolver_mode.label()
                            ),
                            GameMode::Doudizhu => "斗地主 · 3 人同房 · 叫分抢地主".to_string(),
                            GameMode::Duel => "蓄能对决 · 双人盲选，其余观战".to_string(),
                        };
                        room.notice = Some(msg.clone());
                        room.push_room_log(LogKind::System, msg);
                    }
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::SetJoinNext { join } => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if let Some(m) = room.members.iter_mut().find(|m| m.device_id == device_id) {
                        m.join_next_round = join;
                    }
                    room.sync_lobby_spectators();
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::StartGame | ClientMsg::PracticeDuel => {
                let practice = matches!(msg, ClientMsg::PracticeDuel);
                let err_msg = state.start_match_in_room(room_key, device_id, practice);
                if let Some(err) = err_msg {
                    state.send_error(room_key, device_id, err);
                } else {
                    state.broadcast_room(room_key);
                }
            }
            ClientMsg::RestartToLobby => {
                if state.rooms.get(room_key).is_some_and(|r| {
                    r.game_mode.restricts_control_to_seated()
                        && r.engine.is_some()
                        && r.members.iter().any(|m| !m.is_spectator && m.online)
                        && !r
                            .members
                            .iter()
                            .any(|m| m.device_id == device_id && !m.is_spectator)
                }) {
                    state.send_error(room_key, device_id, "仅对战双方可返回大厅".into());
                    return;
                }
                if let Some(room) = state.rooms.get_mut(room_key) {
                    room.engine = None;
                    room.generation += 1;
                    room.members.retain(|m| m.online);
                    for m in &mut room.members {
                        m.join_next_round = true;
                    }
                    room.sync_lobby_spectators();
                    room.notice = Some("已返回大厅".into());
                    room.push_room_log(LogKind::System, "对局已重置，返回大厅");
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::Emote(emote) => {
                state.broadcast_emote(room_key, device_id, emote);
            }
            ClientMsg::SendChat { text } => {
                let clean = sanitize_chat_text(&text);
                if clean.is_empty() {
                    return;
                }
                if let Some(room) = state.rooms.get_mut(room_key) {
                    let (name, avatar) = room
                        .members
                        .iter()
                        .find(|m| m.device_id == device_id)
                        .map(|m| (m.name.clone(), m.avatar))
                        .unwrap_or_else(|| ("酒客".into(), 0));
                    room.push_chat(device_id, name, avatar, Some(clean), None, None, None);
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::SendSticker(sticker) => {
                let mut burst = None;
                if let Some(room) = state.rooms.get_mut(room_key) {
                    let (name, avatar) = room
                        .members
                        .iter()
                        .find(|m| m.device_id == device_id)
                        .map(|m| (m.name.clone(), m.avatar))
                        .unwrap_or_else(|| ("酒客".into(), 0));
                    room.push_chat(
                        device_id,
                        name.clone(),
                        avatar,
                        None,
                        Some(sticker),
                        None,
                        None,
                    );
                    burst = Some((name, avatar));
                }
                if let Some((name, avatar)) = burst {
                    state.broadcast_sticker(room_key, device_id, name, avatar, sticker);
                    state.broadcast_room(room_key);
                }
            }
            ClientMsg::CastVfx {
                kind,
                target_device_id,
            } => {
                let mut burst = None;
                if let Some(room) = state.rooms.get_mut(room_key) {
                    let (from_name, avatar) = room
                        .members
                        .iter()
                        .find(|m| m.device_id == device_id)
                        .map(|m| (m.name.clone(), m.avatar))
                        .unwrap_or_else(|| ("酒客".into(), 0));
                    let target_name = target_device_id.as_deref().and_then(|tid| {
                        room.members
                            .iter()
                            .find(|m| m.device_id == tid)
                            .map(|m| m.name.clone())
                    });
                    room.push_chat(
                        device_id,
                        from_name.clone(),
                        avatar,
                        None,
                        None,
                        Some(kind),
                        target_name,
                    );
                    burst = Some(from_name);
                }
                if let Some(from_name) = burst {
                    state.broadcast_vfx(room_key, device_id, from_name, target_device_id, kind);
                    state.broadcast_room(room_key);
                }
            }
            ClientMsg::HallMove {
                x,
                z,
                vx,
                vz,
                facing,
                anim,
                station,
            } => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    let cx = clamp_finite(x, -9.2, 9.2);
                    let cz = clamp_finite(z, -5.6, 5.6);
                    let cvx = clamp_finite(vx, -18.0, 18.0);
                    let cvz = clamp_finite(vz, -18.0, 18.0);
                    let clean_station = station.map(|s| s.chars().take(16).collect());
                    if let Some(m) = room.members.iter().find(|m| m.device_id == device_id) {
                        let (name, avatar, title) = (m.name.clone(), m.avatar, m.title.clone());
                        room.ensure_hall_actor(device_id, name, avatar, title);
                    }
                    if let Some(actor) = room.hall_actors.get_mut(device_id) {
                        actor.x = cx;
                        actor.z = cz;
                        actor.vx = cvx;
                        actor.vz = cvz;
                        actor.facing = facing % 4;
                        actor.anim = anim;
                        actor.station = clean_station;
                    }
                }
                state.broadcast_hall_sync(room_key);
            }
            ClientMsg::HallAction { kind, x, z } => {
                let cx = clamp_finite(x, -9.2, 9.2);
                let cz = clamp_finite(z, -5.6, 5.6);
                state.broadcast_hall_action(room_key, device_id, kind, cx, cz);
            }
            ClientMsg::Action(action) => {
                state.handle_game_action(state_arc, room_key, device_id, action);
            }
            ClientMsg::Hello { .. } => {}
        }
    }

    fn start_match_in_room(
        &mut self,
        room_key: &str,
        actor_id: &str,
        practice: bool,
    ) -> Option<String> {
        let room = self.rooms.get_mut(room_key)?;
        if room.engine.as_ref().is_some_and(|g| !g.is_finished()) {
            return Some("对局进行中".into());
        }
        let mode = room.game_mode;
        if practice && (!mode.supports_practice() || room.online_count() != 1) {
            return Some("仅限蓄能对决单人房使用陪练".into());
        }

        let max_seats = mode.max_players();
        let min_seats = if practice { 1 } else { mode.min_players() };

        let ready_ids: Vec<String> = room
            .members
            .iter()
            .filter(|m| m.online && m.join_next_round)
            .take(max_seats)
            .map(|m| m.device_id.clone())
            .collect();

        if ready_ids.len() < min_seats {
            return Some(format!(
                "{} 需要至少 {} 名就座玩家才能开局",
                mode.display_name(),
                min_seats
            ));
        }

        if mode.restricts_control_to_seated() && !ready_ids.iter().any(|id| id == actor_id) {
            return Some("请由对战席玩家开局".into());
        }

        room.members.retain(|m| m.online);
        let mut participants = Vec::new();
        for m in &mut room.members {
            if let Some(rec) = self.storage.get(&m.device_id) {
                m.title = rec.stats.title().to_string();
            }
            if m.join_next_round && participants.len() < max_seats {
                m.is_spectator = false;
                participants.push(EnginePlayer {
                    device_id: m.device_id.clone(),
                    name: m.name.clone(),
                    avatar: m.avatar,
                    title: m.title.clone(),
                    online: true,
                });
            } else {
                m.is_spectator = true;
            }
        }

        room.generation += 1;
        let opts = LobbyOptions {
            revolver_mode: room.revolver_mode,
            gun_rule: room.gun_rule,
        };
        room.engine = Some(create_engine(mode, opts, participants));
        room.notice = None;
        None
    }

    fn apply_outcome(&mut self, room_key: &str, outcome: &ActionOutcome) {
        if outcome.stat_deltas.is_empty() {
            return;
        }
        self.storage.apply_deltas(&outcome.stat_deltas);
        if let Some(room) = self.rooms.get_mut(room_key) {
            for m in &mut room.members {
                if let Some(rec) = self.storage.get(&m.device_id) {
                    m.title = rec.stats.title().to_string();
                    if let Some(eng) = &mut room.engine {
                        eng.update_player_profile(
                            &m.device_id,
                            m.name.clone(),
                            m.avatar,
                            m.title.clone(),
                        );
                    }
                }
            }
        }
    }

    fn handle_game_action(
        &mut self,
        state_arc: &SharedState,
        room_key: &str,
        device_id: &str,
        action: GameAction,
    ) {
        let result = match self.rooms.get_mut(room_key).and_then(|r| r.engine.as_mut()) {
            Some(eng) => eng.handle_action(device_id, action),
            None => Err("当前没有进行中的牌局".into()),
        };

        match result {
            Ok(outcome) => {
                self.apply_outcome(room_key, &outcome);
                self.broadcast_room(room_key);
                schedule_auto_beat(state_arc, self, room_key);
            }
            Err(err) => {
                self.send_error(room_key, device_id, err);
            }
        }
    }

    fn send_error(&self, room_key: &str, device_id: &str, message: String) {
        if let Some(room) = self.rooms.get(room_key) {
            if let Some(m) = room.members.iter().find(|m| m.device_id == device_id) {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::Error { message });
                }
            }
        }
    }

    fn broadcast_emote(&self, room_key: &str, device_id: &str, emote: EmoteKind) {
        if let Some(room) = self.rooms.get(room_key) {
            let name = room
                .members
                .iter()
                .find(|m| m.device_id == device_id)
                .map(|m| m.name.clone())
                .unwrap_or_else(|| "赌徒".into());
            for m in &room.members {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::EmoteBurst {
                        device_id: device_id.to_string(),
                        name: name.clone(),
                        emote,
                    });
                }
            }
        }
    }

    fn broadcast_sticker(
        &self,
        room_key: &str,
        device_id: &str,
        name: String,
        avatar: u8,
        sticker: StickerKind,
    ) {
        if let Some(room) = self.rooms.get(room_key) {
            for m in &room.members {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::StickerBurst {
                        device_id: device_id.to_string(),
                        name: name.clone(),
                        avatar,
                        sticker,
                    });
                }
            }
        }
    }

    fn broadcast_vfx(
        &self,
        room_key: &str,
        from_id: &str,
        from_name: String,
        target_id: Option<String>,
        kind: VfxKind,
    ) {
        if let Some(room) = self.rooms.get(room_key) {
            for m in &room.members {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::VfxBurst {
                        from_id: from_id.to_string(),
                        from_name: from_name.clone(),
                        target_id: target_id.clone(),
                        kind,
                    });
                }
            }
        }
    }

    fn broadcast_hall_sync(&self, room_key: &str) {
        if let Some(room) = self.rooms.get(room_key) {
            let actors = room.hall_actor_list();
            for m in &room.members {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::HallSync {
                        actors: actors.clone(),
                    });
                }
            }
        }
    }

    fn broadcast_hall_action(
        &self,
        room_key: &str,
        device_id: &str,
        kind: HallActionKind,
        x: f32,
        z: f32,
    ) {
        if let Some(room) = self.rooms.get(room_key) {
            let name = room
                .members
                .iter()
                .find(|m| m.device_id == device_id)
                .map(|m| m.name.clone())
                .unwrap_or_else(|| "酒客".into());
            for m in &room.members {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::HallActionBurst {
                        device_id: device_id.to_string(),
                        name: name.clone(),
                        kind,
                        x,
                        z,
                    });
                }
            }
        }
    }

    pub fn broadcast_room(&self, room_key: &str) {
        let Some(room) = self.rooms.get(room_key) else {
            return;
        };
        let seats = room.seat_infos();
        let leaderboard = self.storage.leaderboard(12);
        let phase = room.phase();
        let hall_actors = room.hall_actor_list();

        for member in &room.members {
            let Some(tx) = &member.tx else {
                continue;
            };
            let game_view = room.engine.as_ref().map(|e| e.view_for(&member.device_id));
            let snapshot = RoomSnapshot {
                room_id: room.room_id.clone(),
                phase,
                game_mode: room.game_mode,
                revolver_mode: room.revolver_mode,
                gun_rule: room.gun_rule,
                seats: seats.clone(),
                game_view,
                leaderboard: leaderboard.clone(),
                notice: room.notice.clone(),
                room_log: room.room_log.clone(),
                chat_log: room.chat_log.clone(),
                hall_actors: hall_actors.clone(),
            };
            let _ = tx.send(ServerMsg::Snapshot(snapshot));
        }
    }
}

/// Schedule the active engine's optional auto beat (scripted visual beat or offline takeover).
/// Guarded by `(room.generation, event_seq)` so stale timers can never mutate a new match.
fn schedule_auto_beat(state_arc: &SharedState, state: &ServerState, room_key: &str) {
    if let Some((generation, seq, delay)) = state.rooms.get(room_key).and_then(|r| {
        let (seq, delay) = r.engine.as_ref()?.auto_beat()?;
        Some((r.generation, seq, delay))
    }) {
        spawn_auto_beat(
            Arc::clone(state_arc),
            room_key.to_string(),
            generation,
            seq,
            delay,
        );
    }
}

fn spawn_auto_beat(
    arc: SharedState,
    room_key: String,
    generation: u64,
    seq: u64,
    delay: Duration,
) {
    tokio::spawn(async move {
        tokio::time::sleep(delay).await;
        let mut guard = arc.lock().await;
        let outcome_opt = guard
            .rooms
            .get_mut(&room_key)
            .filter(|r| r.generation == generation)
            .and_then(|r| r.engine.as_mut())
            .and_then(|e| e.auto_advance_if_seq(seq));

        let Some(outcome) = outcome_opt else {
            return;
        };

        guard.apply_outcome(&room_key, &outcome);
        guard.broadcast_room(&room_key);

        let next = guard
            .rooms
            .get(&room_key)
            .filter(|r| r.generation == generation)
            .and_then(|r| {
                let (next_seq, next_delay) = r.engine.as_ref()?.auto_beat()?;
                Some((next_seq, next_delay))
            });
        if let Some((next_seq, next_delay)) = next {
            drop(guard);
            spawn_auto_beat(arc, room_key, generation, next_seq, next_delay);
        }
    });
}

fn sanitize_room_id(raw: &str) -> String {
    let clean: String = raw
        .trim()
        .chars()
        .filter(|c| c.is_alphanumeric() || *c == '-' || *c == '_')
        .take(24)
        .collect();
    if clean.is_empty() {
        "tavern".to_string()
    } else {
        clean
    }
}

fn sanitize_chat_text(raw: &str) -> String {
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

    #[test]
    fn hall_actor_clamp_and_sync_works() {
        assert_eq!(clamp_finite(f32::NAN, -9.0, 9.0), 0.0);
        assert_eq!(clamp_finite(999.0, -9.0, 9.0), 9.0);
        let mut room = Room::new("tavern".into());
        room.ensure_hall_actor("dev-1", "老王".into(), 0, "老影帝".into());
        room.ensure_hall_actor("dev-2", "阿强".into(), 5, "大冤种".into());
        assert_eq!(room.hall_actors.len(), 2);
    }

    #[test]
    fn chat_stickers_and_vfx_cap_at_40_and_sanitize() {
        let mut room = Room::new("tavern".into());
        assert_eq!(sanitize_chat_text("  你好\n世界\x07 "), "你好世界");
        assert_eq!(sanitize_chat_text("   "), "");
        for i in 0..45 {
            room.push_chat("dev-1", "老王".into(), 0, Some(format!("msg {i}")), None, None, None);
        }
        assert_eq!(room.chat_log.len(), 40);
        assert_eq!(room.chat_log.first().unwrap().text.as_deref(), Some("msg 5"));
        room.push_chat(
            "dev-1",
            "老王".into(),
            0,
            None,
            Some(StickerKind::Crown),
            None,
            None,
        );
        assert_eq!(room.chat_log.last().unwrap().sticker, Some(StickerKind::Crown));
    }
}
