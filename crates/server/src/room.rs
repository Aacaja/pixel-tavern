use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use protocol::{
    ClientMsg, EmoteKind, EnginePlayer, GameAction, GameEngine, GameMode, GunRule, LogEntry, LogKind,
    RevolverMode, RoomPhase, RoomSnapshot, SeatInfo, ServerMsg,
};
use tokio::sync::{mpsc, Mutex};

use crate::games::doudizhu::DoudizhuEngine;
use crate::games::liars_deck::LiarsDeckEngine;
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
    /// The extensible cartridge slot - the room layer never knows the concrete game.
    engine: Option<Box<dyn GameEngine>>,
    notice: Option<String>,
    room_log: Vec<LogEntry>,
    room_log_seq: u64,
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
            notice: None,
            room_log: Vec::new(),
            room_log_seq: 0,
            offline_epoch: 0,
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
            }
        } else {
            let seated_count = room.members.iter().filter(|m| !m.is_spectator).count();
            let in_game = room.engine.is_some();
            let is_spectator = in_game || seated_count >= room.game_mode.max_players();
            room.members.push(RoomMember {
                device_id: device_id.clone(),
                name: rec.name.clone(),
                avatar: rec.avatar,
                title,
                online: true,
                is_spectator,
                join_next_round: true,
                conn_id,
                tx: Some(tx),
            });
            if in_game {
                room.notice = Some(format!("{} 加入观战", rec.name));
                room.push_room_log(LogKind::System, format!("{} 进入观战席，下局自动入座", rec.name));
            } else {
                room.notice = Some(format!("{} 加入房间", rec.name));
                room.push_room_log(LogKind::System, format!("{} 进入房间", rec.name));
            }
        }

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
                }
            }
            if !changed {
                None
            } else {
                // Remove offline spectators/lobby ghosts immediately when in Lobby so seats stay tidy.
                if room.engine.is_none() {
                    room.members.retain(|m| m.online);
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
        // If the disconnected player was (or became) the current actor, take over
        // their turn after a grace period so the match never gets stuck.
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
                        room.members.clear();
                        room.notice = None;
                        eprintln!("[room:{rk}] all players left for {grace_secs}s -> match ended & cleaned up");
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
                        eng.update_player_profile(device_id, rec.name, rec.avatar, title);
                    }
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::ConfigureLobby {
                game_mode,
                revolver_mode,
                gun_rule,
            } => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if room.engine.is_none() || room.engine.as_ref().is_some_and(|e| e.is_finished())
                    {
                        room.game_mode = game_mode;
                        room.revolver_mode = revolver_mode;
                        room.gun_rule = gun_rule;
                        let msg = if game_mode == GameMode::Doudizhu {
                            format!("玩法已切换: {} · 3 人同房", game_mode.display_name())
                        } else {
                            format!("规则已切换: {} / {}", gun_rule.label(), revolver_mode.label())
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
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::StartGame => {
                let err_msg = state.start_match_in_room(room_key);
                if let Some(err) = err_msg {
                    state.send_error(room_key, device_id, err);
                } else {
                    state.broadcast_room(room_key);
                }
            }
            ClientMsg::RestartToLobby => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    room.engine = None;
                    room.members.retain(|m| m.online);
                    let max_seats = room.game_mode.max_players();
                    for (idx, m) in room.members.iter_mut().enumerate() {
                        m.is_spectator = idx >= max_seats;
                        m.join_next_round = true;
                    }
                    room.notice = Some("已返回大厅".into());
                    room.push_room_log(LogKind::System, "对局已重置，返回大厅");
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::Emote(emote) => {
                state.broadcast_emote(room_key, device_id, emote);
            }
            ClientMsg::Action(action) => {
                state.handle_game_action(state_arc, room_key, device_id, action);
            }
            ClientMsg::Hello { .. } => {}
        }
    }

    fn start_match_in_room(&mut self, room_key: &str) -> Option<String> {
        let room = self.rooms.get_mut(room_key)?;
        // Refresh titles & keep only online members who want to play.
        room.members.retain(|m| m.online);
        let mode = room.game_mode;
        let max_seats = mode.max_players();
        let min_seats = mode.min_players();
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

        if participants.len() < min_seats {
            return Some(format!(
                "{} 需要至少 {} 名在线玩家才能开局",
                mode.display_name(),
                min_seats
            ));
        }

        // The cartridge slot is filled according to the lobby's selected mode.
        let engine: Box<dyn GameEngine> = match mode {
            GameMode::LiarsDeck => Box::new(LiarsDeckEngine::new(
                participants,
                room.revolver_mode,
                room.gun_rule,
            )),
            GameMode::Doudizhu => Box::new(DoudizhuEngine::new(participants)),
        };
        room.engine = Some(engine);
        room.notice = None;
        None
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
                if !outcome.stat_deltas.is_empty() {
                    self.storage.apply_deltas(&outcome.stat_deltas);
                    // Refresh titles on room members and engine players.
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

                self.broadcast_room(room_key);
                // Scripted visual beats (LiarsDeck Reveal/ShotResult) and offline
                // turn takeover (Doudizhu) both come from the engine's auto_beat().
                // Online decision turns are never timed.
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

    pub fn broadcast_room(&self, room_key: &str) {
        let Some(room) = self.rooms.get(room_key) else {
            return;
        };
        let seats = room.seat_infos();
        let leaderboard = self.storage.leaderboard(12);
        let phase = room.phase();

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
            };
            let _ = tx.send(ServerMsg::Snapshot(snapshot));
        }
    }
}

/// Schedule the engine's optional auto beat (scripted transition or offline
/// turn takeover). Shared by both `handle_game_action` and `handle_disconnect`.
fn schedule_auto_beat(state_arc: &SharedState, state: &ServerState, room_key: &str) {
    if let Some((seq, delay_ms)) = state
        .rooms
        .get(room_key)
        .and_then(|r| r.engine.as_ref().and_then(|e| e.auto_beat()))
    {
        spawn_auto_beat(Arc::clone(state_arc), room_key.to_string(), seq, delay_ms);
    }
}

fn spawn_auto_beat(arc: SharedState, room_key: String, seq: u64, delay_ms: u64) {
    tokio::spawn(async move {
        tokio::time::sleep(Duration::from_millis(delay_ms)).await;
        let mut guard = arc.lock().await;
        let advanced = guard
            .rooms
            .get_mut(&room_key)
            .and_then(|r| r.engine.as_mut())
            .is_some_and(|e| e.auto_advance_if_seq(seq));
        if !advanced {
            return;
        }
        guard.broadcast_room(&room_key);
        // Chain another beat in case the next actor is offline too.
        let next = guard
            .rooms
            .get(&room_key)
            .and_then(|r| r.engine.as_ref().and_then(|e| e.auto_beat()));
        if let Some((next_seq, next_ms)) = next {
            drop(guard);
            spawn_auto_beat(arc, room_key, next_seq, next_ms);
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
