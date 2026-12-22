use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use protocol::{
    ClientMsg, EmoteKind, EnginePlayer, GameAction, GameEngine, GameMode, LiarsStage, MAX_PLAYERS,
    MIN_PLAYERS, RevolverMode, RoomPhase, RoomSnapshot, SeatInfo, ServerMsg,
};
use tokio::sync::{mpsc, Mutex};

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
    members: Vec<RoomMember>,
    engine: Option<LiarsDeckEngine>,
    notice: Option<String>,
    /// Incremented whenever online count changes; used to cancel stale all-offline cleanup timers.
    offline_epoch: u64,
}

impl Room {
    fn new(room_id: String) -> Self {
        Self {
            room_id,
            game_mode: GameMode::LiarsDeck,
            revolver_mode: RevolverMode::Fast4,
            members: Vec::new(),
            engine: None,
            notice: None,
            offline_epoch: 0,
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
            let is_spectator = in_game || seated_count >= MAX_PLAYERS;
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
                room.notice = Some(format!("{} 进入观战席，下局自动上桌", rec.name));
            } else {
                room.notice = Some(format!("{} 推门进入了酒馆", rec.name));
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
            } => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if room.engine.is_none() || room.engine.as_ref().is_some_and(|e| e.is_finished())
                    {
                        room.game_mode = game_mode;
                        room.revolver_mode = revolver_mode;
                        room.notice = Some(format!(
                            "已切换: {} · {}",
                            game_mode.display_name(),
                            revolver_mode.label()
                        ));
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
                    for (idx, m) in room.members.iter_mut().enumerate() {
                        m.is_spectator = idx >= MAX_PLAYERS;
                        m.join_next_round = true;
                    }
                    room.notice = Some("已回到大厅，可随时重开新局".into());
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
        let mut participants = Vec::new();
        for m in &mut room.members {
            if let Some(rec) = self.storage.get(&m.device_id) {
                m.title = rec.stats.title().to_string();
            }
            if m.join_next_round && participants.len() < MAX_PLAYERS {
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

        if participants.len() < MIN_PLAYERS {
            return Some(format!("至少需要 {} 名在线玩家才能开局", MIN_PLAYERS));
        }

        let engine = LiarsDeckEngine::new(participants, room.revolver_mode);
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

                // Schedule smooth automatic visual beat transitions (Reveal -> Revolver, ShotResult -> NextHand).
                // Player decision turns NEVER have timers!
                let auto_step = self.rooms.get(room_key).and_then(|r| {
                    let eng = r.engine.as_ref()?;
                    match eng.stage() {
                        LiarsStage::Reveal => Some((eng.event_seq(), Duration::from_millis(2400))),
                        LiarsStage::ShotResult => {
                            Some((eng.event_seq(), Duration::from_millis(2100)))
                        }
                        _ => None,
                    }
                });

                self.broadcast_room(room_key);

                if let Some((seq, delay)) = auto_step {
                    let arc = Arc::clone(state_arc);
                    let rk = room_key.to_string();
                    tokio::spawn(async move {
                        tokio::time::sleep(delay).await;
                        let mut guard = arc.lock().await;
                        let advanced = guard
                            .rooms
                            .get_mut(&rk)
                            .and_then(|r| r.engine.as_mut())
                            .is_some_and(|e| e.auto_advance_if_seq(seq));
                        if advanced {
                            guard.broadcast_room(&rk);
                        }
                    });
                }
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
                seats: seats.clone(),
                game_view,
                leaderboard: leaderboard.clone(),
                notice: room.notice.clone(),
            };
            let _ = tx.send(ServerMsg::Snapshot(snapshot));
        }
    }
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
