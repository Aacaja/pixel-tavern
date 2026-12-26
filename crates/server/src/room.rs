use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use protocol::{
    ActionOutcome, ChatMessage, ClientMsg, EmoteKind, EnginePlayer, GameAction, GameEngine,
    GameMode, GunRule, HallActionKind, HallActor, HallAnimKind, LogEntry, LogKind, RevolverMode,
    RoomPhase, RoomSnapshot, SeatInfo, ServerMsg, StickerKind, TableSeatView, TableSummary,
    VfxKind,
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
    conn_id: u64,
    tx: Option<ClientTx>,
}

/// An independent playable game table / arcade machine inside the Game Hall.
/// Multiple tables can wait and run matches simultaneously without pulling other players!
struct GameTable {
    table_id: String,
    game_mode: GameMode,
    revolver_mode: RevolverMode,
    gun_rule: GunRule,
    /// Fixed-length physical seat slots around this table (index == physical stool/spot).
    seats: Vec<Option<String>>,
    /// Device IDs currently watching this table's active match.
    spectators: Vec<String>,
    /// Generic cartridge slot — independent per table.
    engine: Option<Box<dyn GameEngine>>,
    /// Incremented whenever a match starts, resets, or clears; cancels stale scheduled beats.
    generation: u64,
}

impl GameTable {
    fn new(table_id: &str, game_mode: GameMode) -> Self {
        Self {
            table_id: table_id.to_string(),
            game_mode,
            revolver_mode: RevolverMode::Classic6,
            gun_rule: GunRule::SharedTable,
            seats: vec![None; game_mode.max_players()],
            spectators: Vec::new(),
            engine: None,
            generation: 0,
        }
    }

    fn is_playing(&self) -> bool {
        self.engine.is_some()
    }

    fn is_active_unfinished(&self) -> bool {
        self.engine.as_ref().is_some_and(|e| !e.is_finished())
    }

    fn phase(&self) -> RoomPhase {
        if self.engine.is_some() {
            RoomPhase::InGame
        } else {
            RoomPhase::Lobby
        }
    }

    fn seat_of(&self, device_id: &str) -> Option<usize> {
        self.seats
            .iter()
            .position(|slot| slot.as_deref() == Some(device_id))
    }

    fn is_spectating(&self, device_id: &str) -> bool {
        self.spectators.iter().any(|id| id == device_id)
    }

    fn remove_spectator(&mut self, device_id: &str) -> bool {
        let before = self.spectators.len();
        self.spectators.retain(|id| id != device_id);
        self.spectators.len() != before
    }

    fn clear_seat(&mut self, device_id: &str) -> Option<usize> {
        if let Some(idx) = self.seat_of(device_id) {
            self.seats[idx] = None;
            Some(idx)
        } else {
            None
        }
    }
}

struct Room {
    room_id: String,
    tables: Vec<GameTable>,
    members: Vec<RoomMember>,
    notice: Option<String>,
    room_log: Vec<LogEntry>,
    room_log_seq: u64,
    chat_log: Vec<ChatMessage>,
    chat_seq: u64,
    hall_actors: HashMap<String, HallActor>,
    /// Incremented whenever online count changes; used to cancel stale all-offline cleanup timers.
    offline_epoch: u64,
}

pub fn table_id_for_mode(mode: GameMode) -> &'static str {
    match mode {
        GameMode::LiarsDeck => "liars",
        GameMode::Doudizhu => "doudizhu",
        GameMode::Duel => "duel",
        GameMode::Firepower => "firepower",
    }
}

/// Canonical 3D world coordinates for physical stools / arcade stands around each table,
/// kept in sync with `frontend/src/hd2dHall.ts` so remote players see exact seated positions.
fn stool_world_pos(table_id: &str, seat_idx: usize) -> (f32, f32, u8) {
    match table_id {
        "liars" => {
            // Table center (-4.8, -0.25)
            const SLOTS: [(f32, f32, u8); 6] = [
                (-6.40, -0.25, 3), // left stool facing right
                (-3.20, -0.25, 2), // right stool facing left
                (-4.80, 1.05, 1),  // front stool facing up
                (-4.80, -1.55, 0), // back stool facing down
                (-6.05, 0.90, 3),  // front-left extra
                (-3.55, 0.90, 2),  // front-right extra
            ];
            SLOTS[seat_idx % SLOTS.len()]
        }
        "doudizhu" => {
            // Table center (4.8, -0.25)
            const SLOTS: [(f32, f32, u8); 3] = [
                (3.25, 0.00, 3),  // left stool facing right
                (6.35, 0.00, 2),  // right stool facing left
                (4.80, -1.50, 0), // top stool facing down
            ];
            SLOTS[seat_idx % SLOTS.len()]
        }
        "duel" => {
            // Arcade center (6.8, -4.1)
            const SLOTS: [(f32, f32, u8); 2] = [
                (6.30, -2.95, 1), // P1 facing arcade
                (7.30, -2.95, 1), // P2 facing arcade
            ];
            SLOTS[seat_idx % SLOTS.len()]
        }
        "firepower" => {
            // Center tactical war-table (0.0, -0.35)
            const SLOTS: [(f32, f32, u8); 4] = [
                (-1.45, -0.35, 3), // 甲 left facing right
                (1.45, -0.35, 2),  // 乙 right facing left
                (-0.65, 0.90, 1),  // 丙 front-left facing up
                (0.65, 0.90, 1),   // 丁 front-right facing up
            ];
            SLOTS[seat_idx % SLOTS.len()]
        }
        _ => (0.0, 1.8, 1),
    }
}

fn standup_world_pos(table_id: &str) -> (f32, f32) {
    match table_id {
        "liars" => (-4.8, 2.05),
        "doudizhu" => (4.8, 2.05),
        "duel" => (6.6, -2.15),
        "firepower" => (0.0, 1.95),
        _ => (0.0, 2.0),
    }
}

impl Room {
    fn new(room_id: String) -> Self {
        Self {
            room_id,
            tables: vec![
                GameTable::new("liars", GameMode::LiarsDeck),
                GameTable::new("doudizhu", GameMode::Doudizhu),
                GameTable::new("duel", GameMode::Duel),
                GameTable::new("firepower", GameMode::Firepower),
            ],
            members: Vec::new(),
            notice: None,
            room_log: Vec::new(),
            room_log_seq: 0,
            chat_log: Vec::new(),
            chat_seq: 0,
            hall_actors: HashMap::new(),
            offline_epoch: 0,
        }
    }

    fn table(&self, table_id: &str) -> Option<&GameTable> {
        self.tables.iter().find(|t| t.table_id == table_id)
    }

    fn table_mut(&mut self, table_id: &str) -> Option<&mut GameTable> {
        self.tables.iter_mut().find(|t| t.table_id == table_id)
    }

    /// Returns `(table_id, seat_idx_if_seated)` for a member currently seated at or spectating a table.
    fn member_table_ref(&self, device_id: &str) -> Option<(&GameTable, Option<u8>)> {
        for t in &self.tables {
            if let Some(idx) = t.seat_of(device_id) {
                return Some((t, Some(idx as u8)));
            }
        }
        for t in &self.tables {
            if t.is_spectating(device_id) {
                return Some((t, None));
            }
        }
        None
    }

    // Joining order stays stable when the host changes stools.
    fn firepower_host(&self) -> Option<&str> {
        let table = self.table("firepower")?;
        self.members.iter()
            .find(|m| m.online && table.seat_of(&m.device_id).is_some())
            .map(|m| m.device_id.as_str())
    }

    fn member_active_unfinished_table(&self, device_id: &str) -> Option<String> {
        self.tables
            .iter()
            .find(|t| t.is_active_unfinished() && t.seat_of(device_id).is_some())
            .map(|t| t.table_id.clone())
    }

    fn ensure_hall_actor(&mut self, device_id: &str, name: String, avatar: u8, title: String) {
        let count = self.hall_actors.len() as f32;
        if let Some(a) = self.hall_actors.get_mut(device_id) {
            a.name = name;
            a.avatar = avatar;
            a.title = title;
        } else {
            let slot_x = ((count % 5.0) - 2.0) * 1.15;
            let slot_z = 2.6 + (count / 5.0).floor() * 0.85;
            self.hall_actors.insert(
                device_id.to_string(),
                HallActor {
                    device_id: device_id.to_string(),
                    name,
                    avatar,
                    title,
                    x: slot_x.clamp(-8.5, 8.5),
                    z: slot_z.clamp(-4.5, 4.5),
                    vx: 0.0,
                    vz: 0.0,
                    facing: 1,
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

    fn table_summaries(&self) -> Vec<TableSummary> {
        self.tables
            .iter()
            .map(|t| {
                let mut seats = Vec::new();
                for (idx, slot) in t.seats.iter().enumerate() {
                    if let Some(dev_id) = slot {
                        if let Some(m) = self.members.iter().find(|m| m.device_id == *dev_id) {
                            seats.push(TableSeatView {
                                seat_idx: idx as u8,
                                device_id: m.device_id.clone(),
                                name: m.name.clone(),
                                avatar: m.avatar,
                                title: m.title.clone(),
                                online: m.online,
                            });
                        }
                    }
                }
                TableSummary {
                    table_id: t.table_id.clone(),
                    game_mode: t.game_mode,
                    phase: t.phase(),
                    max_seats: t.game_mode.max_players() as u8,
                    min_players: t.game_mode.min_players() as u8,
                    revolver_mode: t.revolver_mode,
                    gun_rule: t.gun_rule,
                    seats,
                    spectators: t.spectators.clone(),
                }
            })
            .collect()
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

    fn online_count(&self) -> usize {
        self.members.iter().filter(|m| m.online).count()
    }

    fn any_table_playing(&self) -> bool {
        self.tables.iter().any(|t| t.is_playing())
    }

    fn member_name(&self, device_id: &str) -> String {
        self.members
            .iter()
            .find(|m| m.device_id == device_id)
            .map(|m| m.name.clone())
            .unwrap_or_else(|| "酒客".into())
    }

    /// Remove `device_id` from any waiting seat or spectator slot (never breaks an active match).
    fn clear_non_active_membership(&mut self, device_id: &str) -> Option<String> {
        let mut left_table: Option<String> = None;
        for t in &mut self.tables {
            if t.remove_spectator(device_id) {
                left_table = Some(t.table_id.clone());
            }
            if !t.is_active_unfinished() {
                if t.clear_seat(device_id).is_some() {
                    left_table = Some(t.table_id.clone());
                }
            }
        }
        left_table
    }

    /// Sit `device_id` down at `table_id` (or spectate if that table is currently playing).
    /// Returns `(seat_idx, is_spectator, x, z)` on success.
    fn sit_at_table(
        &mut self,
        device_id: &str,
        table_id: &str,
        preferred_seat: Option<u8>,
    ) -> Result<(u8, bool, f32, f32), String> {
        if self.table(table_id).is_none() {
            return Err("未找到该游戏桌".into());
        }

        // Prevent abandoning an unfinished active match at another table.
        if let Some(active_tid) = self.member_active_unfinished_table(device_id) {
            if active_tid != table_id {
                return Err("你正在另一桌对局中，请先结束该桌对局".into());
            }
            // Already playing at this exact table!
            let seat = self
                .table(table_id)
                .and_then(|t| t.seat_of(device_id))
                .unwrap_or(0);
            let (sx, sz, _) = stool_world_pos(table_id, seat);
            return Ok((seat as u8, false, sx, sz));
        }

        // If already seated at this same waiting table and clicking another empty stool, swap stools!
        if let Some(t) = self.table_mut(table_id) {
            if !t.is_playing() {
                if let Some(cur_idx) = t.seat_of(device_id) {
                    let next_idx = if let Some(pref) = preferred_seat.map(|v| v as usize) {
                        if pref < t.seats.len() && t.seats[pref].is_none() {
                            t.seats[cur_idx] = None;
                            t.seats[pref] = Some(device_id.to_string());
                            pref
                        } else {
                            cur_idx
                        }
                    } else {
                        cur_idx
                    };
                    let (sx, sz, facing) = stool_world_pos(table_id, next_idx);
                    if let Some(actor) = self.hall_actors.get_mut(device_id) {
                        actor.x = sx;
                        actor.z = sz;
                        actor.vx = 0.0;
                        actor.vz = 0.0;
                        actor.facing = facing;
                        actor.anim = HallAnimKind::Sit;
                        actor.station = Some(table_id.to_string());
                    }
                    return Ok((next_idx as u8, false, sx, sz));
                }
            }
        }

        // Leave any previous waiting table / spectator seat first.
        self.clear_non_active_membership(device_id);

        let t = self.table_mut(table_id).ok_or("未找到该游戏桌")?;

        // If a previous match on this table already finished, auto-reset it so players can sit fresh.
        if t.engine.as_ref().is_some_and(|e| e.is_finished()) {
            t.engine = None;
            t.generation += 1;
            t.spectators.clear();
        }

        if t.is_playing() {
            if !t.is_spectating(device_id) {
                t.spectators.push(device_id.to_string());
            }
            let (sx, sz) = standup_world_pos(table_id);
            return Ok((0, true, sx, sz));
        }

        let slot = if let Some(pref) = preferred_seat.map(|v| v as usize) {
            if pref < t.seats.len() && t.seats[pref].is_none() {
                pref
            } else {
                t.seats
                    .iter()
                    .position(|s| s.is_none())
                    .ok_or_else(|| format!("{} 席位已满", t.game_mode.display_name()))?
            }
        } else {
            t.seats
                .iter()
                .position(|s| s.is_none())
                .ok_or_else(|| format!("{} 席位已满", t.game_mode.display_name()))?
        };

        t.seats[slot] = Some(device_id.to_string());
        let (sx, sz, facing) = stool_world_pos(table_id, slot);
        if let Some(actor) = self.hall_actors.get_mut(device_id) {
            actor.x = sx;
            actor.z = sz;
            actor.vx = 0.0;
            actor.vz = 0.0;
            actor.facing = facing;
            actor.anim = HallAnimKind::Sit;
            actor.station = Some(table_id.to_string());
        }
        Ok((slot as u8, false, sx, sz))
    }

    /// Stand up from any waiting table or stop spectating an active match.
    fn leave_table(&mut self, device_id: &str) -> Result<Option<(String, f32, f32)>, String> {
        // Spectators can always leave cleanly without touching the active match.
        for t in &mut self.tables {
            if t.remove_spectator(device_id) {
                let tid = t.table_id.clone();
                let (ux, uz) = standup_world_pos(&tid);
                if let Some(actor) = self.hall_actors.get_mut(device_id) {
                    actor.x = ux;
                    actor.z = uz;
                    actor.anim = HallAnimKind::Idle;
                    actor.station = None;
                }
                return Ok(Some((tid, ux, uz)));
            }
        }

        if let Some(active_tid) = self.member_active_unfinished_table(device_id) {
            let name = self
                .table(&active_tid)
                .map(|t| t.game_mode.display_name())
                .unwrap_or("当前桌");
            return Err(format!("{name} 对局进行中，请先结束本桌对局"));
        }

        if let Some(left_tid) = self.clear_non_active_membership(device_id) {
            let (ux, uz) = standup_world_pos(&left_tid);
            if let Some(actor) = self.hall_actors.get_mut(device_id) {
                actor.x = ux;
                actor.z = uz;
                actor.vx = 0.0;
                actor.vz = 0.0;
                actor.facing = 0;
                actor.anim = HallAnimKind::Idle;
                actor.station = None;
            }
            return Ok(Some((left_tid, ux, uz)));
        }
        Ok(None)
    }

    fn seat_infos_for_table(&self, focus_table: Option<&GameTable>) -> Vec<SeatInfo> {
        self.members
            .iter()
            .map(|m| {
                let seated_here = focus_table
                    .map(|t| t.seat_of(&m.device_id).is_some())
                    .unwrap_or(false);
                SeatInfo {
                    device_id: m.device_id.clone(),
                    name: m.name.clone(),
                    avatar: m.avatar,
                    title: m.title.clone(),
                    online: m.online,
                    is_spectator: !seated_here,
                    join_next_round: seated_here,
                }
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
            for t in &mut room.tables {
                if let Some(eng) = &mut t.engine {
                    eng.set_player_online(&device_id, true);
                    eng.update_player_profile(
                        &device_id,
                        rec.name.clone(),
                        rec.avatar,
                        title.clone(),
                    );
                }
            }
        } else {
            room.members.push(RoomMember {
                device_id: device_id.clone(),
                name: rec.name.clone(),
                avatar: rec.avatar,
                title: title.clone(),
                online: true,
                conn_id,
                tx: Some(tx),
            });
            room.notice = Some(format!("{} 进入游戏大厅", rec.name));
            room.push_room_log(LogKind::System, format!("{} 进入游戏大厅", rec.name));
        }

        room.ensure_hall_actor(&device_id, rec.name, rec.avatar, title);
        // Restore seated HallActor coordinates if reconnecting into a seated table!
        if let Some((tid, seat_idx)) = room
            .member_table_ref(&device_id)
            .and_then(|(t, idx)| idx.map(|s| (t.table_id.clone(), s as usize)))
        {
            let (sx, sz, facing) = stool_world_pos(&tid, seat_idx);
            if let Some(actor) = room.hall_actors.get_mut(&device_id) {
                actor.x = sx;
                actor.z = sz;
                actor.facing = facing;
                actor.anim = HallAnimKind::Sit;
                actor.station = Some(tid);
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
        let mut tables_to_beat: Vec<String> = Vec::new();
        let should_schedule_cleanup = if let Some(room) = state.rooms.get_mut(room_key) {
            let mut changed = false;
            if let Some(member) = room.members.iter_mut().find(|m| m.device_id == device_id) {
                if member.conn_id == conn_id {
                    member.online = false;
                    member.tx = None;
                    changed = true;
                    room.hall_actors.remove(device_id);
                    for t in &mut room.tables {
                        t.remove_spectator(device_id);
                        if let Some(eng) = &mut t.engine {
                            eng.set_player_online(device_id, false);
                            tables_to_beat.push(t.table_id.clone());
                        } else {
                            t.clear_seat(device_id);
                        }
                    }
                }
            }
            if !changed {
                None
            } else {
                if !room.any_table_playing() {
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
        for tid in tables_to_beat {
            schedule_auto_beat(state_arc, state, room_key, &tid);
        }

        if let Some((epoch, grace_secs)) = should_schedule_cleanup {
            let arc = Arc::clone(state_arc);
            let rk = room_key.to_string();
            tokio::spawn(async move {
                tokio::time::sleep(Duration::from_secs(grace_secs)).await;
                let mut guard = arc.lock().await;
                if let Some(room) = guard.rooms.get_mut(&rk) {
                    if room.offline_epoch == epoch && room.online_count() == 0 {
                        for t in &mut room.tables {
                            t.engine = None;
                            t.generation += 1;
                            t.seats.fill(None);
                            t.spectators.clear();
                        }
                        room.members.clear();
                        room.chat_log.clear();
                        room.hall_actors.clear();
                        room.notice = None;
                        eprintln!(
                            "[room:{rk}] all players left for {grace_secs}s -> all tables cleaned up"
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
                    for t in &mut room.tables {
                        if let Some(eng) = &mut t.engine {
                            eng.update_player_profile(
                                device_id,
                                rec.name.clone(),
                                rec.avatar,
                                title.clone(),
                            );
                        }
                    }
                    room.ensure_hall_actor(device_id, rec.name, rec.avatar, title);
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::SitAtTable { table_id, seat_idx } => {
                let res = state
                    .rooms
                    .get_mut(room_key)
                    .map(|room| room.sit_at_table(device_id, &table_id, seat_idx));
                match res {
                    Some(Ok((_slot, is_spec, sx, sz))) => {
                        if !is_spec {
                            state.broadcast_hall_action(
                                room_key,
                                device_id,
                                HallActionKind::SitDown,
                                sx,
                                sz,
                            );
                        }
                        state.broadcast_room(room_key);
                        state.broadcast_hall_sync(room_key);
                    }
                    Some(Err(err)) => state.send_error(room_key, device_id, err),
                    None => {}
                }
            }
            ClientMsg::LeaveTable => {
                let res = state
                    .rooms
                    .get_mut(room_key)
                    .map(|room| room.leave_table(device_id));
                match res {
                    Some(Ok(Some((_tid, ux, uz)))) => {
                        state.broadcast_hall_action(
                            room_key,
                            device_id,
                            HallActionKind::StandUp,
                            ux,
                            uz,
                        );
                        state.broadcast_room(room_key);
                        state.broadcast_hall_sync(room_key);
                    }
                    Some(Ok(None)) => {}
                    Some(Err(err)) => state.send_error(room_key, device_id, err),
                    None => {}
                }
            }
            ClientMsg::ConfigureTable {
                table_id,
                revolver_mode,
                gun_rule,
            } => {
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if let Some(t) = room.table_mut(&table_id) {
                        if !t.is_playing() {
                            t.revolver_mode = revolver_mode;
                            t.gun_rule = gun_rule;
                            if t.game_mode == GameMode::LiarsDeck {
                                let label = format!(
                                    "骗子酒馆 · {} / {}",
                                    gun_rule.label(),
                                    revolver_mode.label()
                                );
                                room.notice = Some(label.clone());
                                room.push_room_log(LogKind::System, label);
                            }
                        }
                    }
                }
                state.broadcast_room(room_key);
            }
            ClientMsg::StartTable { table_id, practice, ascension } => {
                let err_msg = state.start_match_at_table(room_key, &table_id, device_id, practice, ascension);
                if let Some(err) = err_msg {
                    state.send_error(room_key, device_id, err);
                } else {
                    state.broadcast_room(room_key);
                    state.broadcast_hall_sync(room_key);
                    schedule_auto_beat(state_arc, state, room_key, &table_id);
                    schedule_realtime_loop(state_arc, state, room_key, &table_id);
                }
            }
            // Legacy compatibility (e.g. native Windows Queue.exe v1): maps to per-table ops!
            ClientMsg::ConfigureLobby {
                game_mode,
                revolver_mode,
                gun_rule,
            } => {
                let tid = table_id_for_mode(game_mode).to_string();
                let mut err_opt = None;
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if let Err(err) = room.sit_at_table(device_id, &tid, None) {
                        err_opt = Some(err);
                    } else if let Some(t) = room.table_mut(&tid) {
                        if !t.is_playing() {
                            t.revolver_mode = revolver_mode;
                            t.gun_rule = gun_rule;
                        }
                    }
                }
                if let Some(err) = err_opt {
                    state.send_error(room_key, device_id, err);
                } else {
                    state.broadcast_room(room_key);
                    state.broadcast_hall_sync(room_key);
                }
            }
            ClientMsg::SetJoinNext { join } => {
                if !join {
                    let _ = state
                        .rooms
                        .get_mut(room_key)
                        .map(|r| r.leave_table(device_id));
                }
                state.broadcast_room(room_key);
                state.broadcast_hall_sync(room_key);
            }
            ClientMsg::StartGame | ClientMsg::PracticeDuel => {
                let practice = matches!(msg, ClientMsg::PracticeDuel);
                let tid = if practice {
                    "duel".to_string()
                } else {
                    state
                        .rooms
                        .get(room_key)
                        .and_then(|r| r.member_table_ref(device_id).map(|(t, _)| t.table_id.clone()))
                        .unwrap_or_else(|| "liars".to_string())
                };
                let err_msg = state.start_match_at_table(room_key, &tid, device_id, practice, 0);
                if let Some(err) = err_msg {
                    state.send_error(room_key, device_id, err);
                } else {
                    state.broadcast_room(room_key);
                    state.broadcast_hall_sync(room_key);
                    schedule_auto_beat(state_arc, state, room_key, &tid);
                    schedule_realtime_loop(state_arc, state, room_key, &tid);
                }
            }
            ClientMsg::RestartToLobby => {
                let mut err_msg: Option<String> = None;
                if let Some(room) = state.rooms.get_mut(room_key) {
                    let target = room
                        .member_table_ref(device_id)
                        .map(|(t, seat)| (t.table_id.clone(), seat.is_some()));
                    if let Some((tid, is_seated)) = target {
                        if !is_seated {
                            // Spectator returning to Hall: just leave spectator seat!
                            let _ = room.leave_table(device_id);
                        } else {
                            let online_ids: Vec<String> = room
                                .members
                                .iter()
                                .filter(|m| m.online)
                                .map(|m| m.device_id.clone())
                                .collect();
                            let reset_info = room.table_mut(&tid).map(|t| {
                                let mode_name = t.game_mode.display_name();
                                t.engine = None;
                                t.generation += 1;
                                t.spectators.clear();
                                for slot in &mut t.seats {
                                    if let Some(id) = slot {
                                        if !online_ids.iter().any(|o| o == id) {
                                            *slot = None;
                                        }
                                    }
                                }
                                let seated_ids: Vec<(usize, String)> = t
                                    .seats
                                    .iter()
                                    .enumerate()
                                    .filter_map(|(i, s)| s.clone().map(|id| (i, id)))
                                    .collect();
                                (mode_name, seated_ids)
                            });
                            if let Some((mode_name, seated_ids)) = reset_info {
                                for (i, id) in seated_ids {
                                    let (sx, sz, facing) = stool_world_pos(&tid, i);
                                    if let Some(actor) = room.hall_actors.get_mut(&id) {
                                        actor.x = sx;
                                        actor.z = sz;
                                        actor.facing = facing;
                                        actor.anim = HallAnimKind::Sit;
                                        actor.station = Some(tid.clone());
                                    }
                                }
                                room.notice = Some(format!("{mode_name} 已返回座位等待"));
                                room.push_room_log(
                                    LogKind::System,
                                    format!("{mode_name} 对局结束，返回酒馆座位"),
                                );
                            }
                        }
                    } else {
                        err_msg = None;
                    }
                }
                if let Some(err) = err_msg {
                    state.send_error(room_key, device_id, err);
                } else {
                    state.broadcast_room(room_key);
                    state.broadcast_hall_sync(room_key);
                }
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
                    // While seated at a table, keep authoritative stool coordinates so movement jitter never drags seated players off chairs.
                    if room
                        .member_table_ref(device_id)
                        .is_some_and(|(_, seat)| seat.is_some())
                    {
                        return;
                    }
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
            ClientMsg::FirepowerAim { active, x, y } => {
                let cx = clamp_finite(x, 0.0, 24.0);
                let cy = clamp_finite(y, 0.0, 12.0);
                if let Some(room) = state.rooms.get_mut(room_key) {
                    if let Some(t) = room
                        .tables
                        .iter_mut()
                        .find(|t| t.is_playing() && t.seat_of(device_id).is_some())
                    {
                        if let Some(eng) = &mut t.engine {
                            eng.handle_aim(device_id, active, cx, cy);
                        }
                    }
                }
            }
            ClientMsg::Action(action) => {
                state.handle_game_action(state_arc, room_key, device_id, action);
            }
            ClientMsg::Hello { .. } => {}
        }
    }

    fn start_match_at_table(
        &mut self,
        room_key: &str,
        table_id: &str,
        actor_id: &str,
        practice: bool,
        ascension: u8,
    ) -> Option<String> {
        let room = self.rooms.get_mut(room_key)?;

        if table_id == "firepower" {
            if room.firepower_host().is_some_and(|id| id != actor_id) {
                return Some("请等待房主开局".into());
            }
            let unlocked = self.storage.get(actor_id).map_or(0, |p| p.stats.firepower_unlocked);
            if ascension > unlocked.min(10) {
                return Some("尚未解锁该进阶".into());
            }
        }
        // Auto-seat the clicker at this table if they walked up & clicked Start without sitting first!
        let already_seated = room
            .table(table_id)
            .is_some_and(|t| t.seat_of(actor_id).is_some());
        if !already_seated {
            let can_auto_sit = room.member_active_unfinished_table(actor_id).is_none()
                && room.table(table_id).is_some_and(|t| {
                    !t.is_active_unfinished() && t.seats.iter().any(|s| s.is_none())
                });
            if can_auto_sit {
                let _ = room.sit_at_table(actor_id, table_id, None);
            }
        }

        let Some(table_idx) = room.tables.iter().position(|t| t.table_id == table_id) else {
            return Some("未找到该游戏桌".into());
        };
        if room.tables[table_idx].is_active_unfinished() {
            return Some("该桌对局进行中".into());
        }

        let mode = room.tables[table_idx].game_mode;
        let max_seats = mode.max_players();
        let min_seats = if practice { 1 } else { mode.min_players() };

        // Collect online seated players specifically at THIS table!
        let mut seated_ids: Vec<String> = Vec::new();
        for slot in &mut room.tables[table_idx].seats {
            if let Some(id) = slot.clone() {
                if room.members.iter().any(|m| m.device_id == id && m.online) {
                    seated_ids.push(id);
                } else {
                    *slot = None;
                }
            }
        }

        if practice {
            if !mode.supports_practice() {
                return Some("该游戏暂不支持单人陪练".into());
            }
            if mode == GameMode::Duel && seated_ids.len() != 1 {
                return Some("蓄能对决单人打AI需本桌仅 1 人就座".into());
            }
            if seated_ids.is_empty() {
                return Some("请先入座后再开启对局".into());
            }
        } else if seated_ids.len() < min_seats {
            return Some(format!(
                "{} 需要至少 {} 人入座才能开局（当前 {} 人）",
                mode.display_name(),
                min_seats,
                seated_ids.len()
            ));
        }

        // Refresh lifetime titles before launching this table's cartridge.
        let mut participants = Vec::new();
        for id in seated_ids.into_iter().take(max_seats) {
            if let Some(m) = room.members.iter_mut().find(|m| m.device_id == id) {
                if let Some(rec) = self.storage.get(&m.device_id) {
                    m.title = rec.stats.title().to_string();
                }
                participants.push(EnginePlayer {
                    device_id: m.device_id.clone(),
                    name: m.name.clone(),
                    avatar: m.avatar,
                    title: m.title.clone(),
                    online: true,
                });
            }
        }

        let t = &mut room.tables[table_idx];
        t.generation += 1;
        t.spectators.clear();
        let opts = LobbyOptions {
            ascension,
            revolver_mode: t.revolver_mode,
            gun_rule: t.gun_rule,
        };
        t.engine = Some(create_engine(mode, opts, participants));
        let actor_name = room.member_name(actor_id);
        room.notice = Some(format!("{} 开启了 {} 对局", actor_name, mode.display_name()));
        room.push_room_log(
            LogKind::System,
            format!("{} 在 {} 桌开启了新对局", actor_name, mode.display_name()),
        );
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
                    for t in &mut room.tables {
                        if let Some(eng) = &mut t.engine {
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
    }

    fn handle_game_action(
        &mut self,
        state_arc: &SharedState,
        room_key: &str,
        device_id: &str,
        action: GameAction,
    ) {
        let target_tid = self
            .rooms
            .get(room_key)
            .and_then(|r| {
                r.tables
                    .iter()
                    .find(|t| t.is_playing() && t.seat_of(device_id).is_some())
                    .map(|t| t.table_id.clone())
            });

        let Some(tid) = target_tid else {
            self.send_error(room_key, device_id, "你当前不在进行中的牌桌上".into());
            return;
        };

        let result = match self
            .rooms
            .get_mut(room_key)
            .and_then(|r| r.table_mut(&tid))
            .and_then(|t| t.engine.as_mut())
        {
            Some(eng) => eng.handle_action(device_id, action),
            None => Err("当前没有进行中的牌局".into()),
        };

        match result {
            Ok(outcome) => {
                self.apply_outcome(room_key, &outcome);
                self.broadcast_room(room_key);
                schedule_auto_beat(state_arc, self, room_key, &tid);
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
            let name = room.member_name(device_id);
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
            let name = room.member_name(device_id);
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

    fn broadcast_table_frame(&self, room_key: &str, table_id: &str, frame: protocol::FpBattleFrame) {
        let Some(room) = self.rooms.get(room_key) else {
            return;
        };
        let Some(table) = room.table(table_id) else {
            return;
        };
        for m in &room.members {
            if !m.online {
                continue;
            }
            if table.seat_of(&m.device_id).is_some() || table.is_spectating(&m.device_id) {
                if let Some(tx) = &m.tx {
                    let _ = tx.send(ServerMsg::FirepowerFrame(frame.clone()));
                }
            }
        }
    }

    pub fn broadcast_room(&self, room_key: &str) {
        let Some(room) = self.rooms.get(room_key) else {
            return;
        };
        let leaderboard = self.storage.leaderboard(12);
        let hall_actors = room.hall_actor_list();
        let tables = room.table_summaries();

        for member in &room.members {
            let Some(tx) = &member.tx else {
                continue;
            };
            let focus = room.member_table_ref(&member.device_id);
            let (my_table_id, my_seat_idx, phase, game_mode, revolver_mode, gun_rule, game_view, seats) =
                if let Some((t, seat_idx)) = focus {
                    (
                        Some(t.table_id.clone()),
                        seat_idx,
                        t.phase(),
                        t.game_mode,
                        t.revolver_mode,
                        t.gun_rule,
                        t.engine.as_ref().map(|e| e.view_for(&member.device_id)),
                        room.seat_infos_for_table(Some(t)),
                    )
                } else {
                    let default_t = room.tables.first();
                    (
                        None,
                        None,
                        RoomPhase::Lobby,
                        default_t.map(|t| t.game_mode).unwrap_or(GameMode::LiarsDeck),
                        default_t
                            .map(|t| t.revolver_mode)
                            .unwrap_or(RevolverMode::Classic6),
                        default_t
                            .map(|t| t.gun_rule)
                            .unwrap_or(GunRule::SharedTable),
                        None,
                        room.seat_infos_for_table(None),
                    )
                };

            let snapshot = RoomSnapshot {
                firepower_host: room.firepower_host() == Some(member.device_id.as_str()),
                firepower_unlocked: self.storage.get(&member.device_id).map_or(0, |p| p.stats.firepower_unlocked.min(10)),
                room_id: room.room_id.clone(),
                phase,
                game_mode,
                revolver_mode,
                gun_rule,
                seats,
                game_view,
                leaderboard: leaderboard.clone(),
                notice: room.notice.clone(),
                room_log: room.room_log.clone(),
                chat_log: room.chat_log.clone(),
                hall_actors: hall_actors.clone(),
                tables: tables.clone(),
                my_table_id,
                my_seat_idx,
            };
            let _ = tx.send(ServerMsg::Snapshot(snapshot));
        }
    }
}

/// Schedule a specific table's optional auto beat (scripted visual beat or offline takeover).
/// Guarded by `(room_key, table_id, table.generation, event_seq)` so stale timers never cross tables.
fn schedule_auto_beat(
    state_arc: &SharedState,
    state: &ServerState,
    room_key: &str,
    table_id: &str,
) {
    if let Some((generation, seq, delay)) = state
        .rooms
        .get(room_key)
        .and_then(|r| r.table(table_id))
        .and_then(|t| {
            let (seq, delay) = t.engine.as_ref()?.auto_beat()?;
            Some((t.generation, seq, delay))
        })
    {
        spawn_auto_beat(
            Arc::clone(state_arc),
            room_key.to_string(),
            table_id.to_string(),
            generation,
            seq,
            delay,
        );
    }
}

fn spawn_auto_beat(
    arc: SharedState,
    room_key: String,
    table_id: String,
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
            .and_then(|r| r.table_mut(&table_id))
            .filter(|t| t.generation == generation)
            .and_then(|t| t.engine.as_mut())
            .and_then(|e| e.auto_advance_if_seq(seq));

        let Some(outcome) = outcome_opt else {
            return;
        };

        guard.apply_outcome(&room_key, &outcome);
        guard.broadcast_room(&room_key);

        let next = guard
            .rooms
            .get(&room_key)
            .and_then(|r| r.table(&table_id))
            .filter(|t| t.generation == generation)
            .and_then(|t| {
                let (next_seq, next_delay) = t.engine.as_ref()?.auto_beat()?;
                Some((next_seq, next_delay))
            });
        if let Some((next_seq, next_delay)) = next {
            drop(guard);
            spawn_auto_beat(arc, room_key, table_id, generation, next_seq, next_delay);
        }
    });
}

/// Spawn a dedicated real-time 20Hz authoritative tick loop for cartridges like Firepower Overload.
/// Guarded by `(room_key, table_id, table.generation)` so resetting or ending a match stops it cleanly.
fn schedule_realtime_loop(
    state_arc: &SharedState,
    state: &ServerState,
    room_key: &str,
    table_id: &str,
) {
    let info = state
        .rooms
        .get(room_key)
        .and_then(|r| r.table(table_id))
        .and_then(|t| {
            let interval = t.engine.as_ref()?.realtime_tick_interval()?;
            Some((t.generation, interval))
        });
    let Some((generation, interval)) = info else {
        return;
    };
    let arc = Arc::clone(state_arc);
    let room_key = room_key.to_string();
    let table_id = table_id.to_string();
    tokio::spawn(async move {
        let mut ticker = tokio::time::interval(interval);
        ticker.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        let dt_secs = interval.as_secs_f32();
        loop {
            ticker.tick().await;
            let mut guard = arc.lock().await;
            let tick_res = guard
                .rooms
                .get_mut(&room_key)
                .and_then(|r| r.table_mut(&table_id))
                .filter(|t| t.generation == generation)
                .and_then(|t| t.engine.as_mut())
                .map(|e| {
                    let res = e.tick_realtime(dt_secs);
                    let keep_going = e.realtime_tick_interval().is_some();
                    (res, keep_going, e.take_practice_frames())
                });

            let Some(((need_snap, frame_opt, outcome_opt), keep_going, private_frames)) = tick_res else {
                break;
            };
            if let Some(outcome) = outcome_opt {
                guard.apply_outcome(&room_key, &outcome);
            }
            if need_snap {
                guard.broadcast_room(&room_key);
            }
            if let Some(frame) = frame_opt {
                guard.broadcast_table_frame(&room_key, &table_id, frame);
            }
            for (id, frame) in private_frames {
                if let Some(tx) = guard.rooms.get(&room_key)
                    .and_then(|room| room.members.iter().find(|m| m.online && m.device_id == id))
                    .and_then(|member| member.tx.as_ref())
                {
                    let _ = tx.send(ServerMsg::FirepowerFrame(frame));
                }
            }
            if !keep_going {
                break;
            }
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
    fn firepower_host_selects_unlocked_level_and_guest_can_follow() {
        let dir = std::env::temp_dir().join(format!("firepower_progress_{}", rand::random::<u64>()));
        let mut state = ServerState::new(Storage::open(&dir), 10);
        let (host, _) = mpsc::unbounded_channel();
        let (guest, _) = mpsc::unbounded_channel();
        let room = state.handle_hello(1, "host".into(), "A".into(), 0, "co-op".into(), host);
        state.handle_hello(2, "guest".into(), "B".into(), 0, "co-op".into(), guest);
        for id in ["host", "guest"] {
            state.rooms.get_mut(&room).unwrap().sit_at_table(id, "firepower", None).unwrap();
        }
        assert!(state.start_match_at_table(&room, "firepower", "guest", false, 0).is_some());
        assert!(state.start_match_at_table(&room, "firepower", "host", false, 1).is_some());
        state.storage.apply_deltas(&[protocol::StatDelta {
            device_id: "host".into(),
            firepower_clear: Some(0),
            ..Default::default()
        }]);
        state.storage = Storage::open(&dir);
        assert_eq!(state.storage.get("guest").unwrap().stats.firepower_unlocked, 0);
        assert!(state.start_match_at_table(&room, "firepower", "host", false, 1).is_none());
        let table = state.rooms[&room].table("firepower").unwrap();
        let protocol::GameView::Firepower(v) = table.engine.as_ref().unwrap().view_for("guest")
            else { panic!("expected Firepower") };
        assert_eq!((v.seats.len(), v.ascension), (2, 1));
        std::fs::remove_dir_all(dir).unwrap();
    }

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
            room.push_chat(
                "dev-1",
                "老王".into(),
                0,
                Some(format!("msg {i}")),
                None,
                None,
                None,
            );
        }
        assert_eq!(room.chat_log.len(), 40);
        assert_eq!(
            room.chat_log.first().unwrap().text.as_deref(),
            Some("msg 5")
        );
        room.push_chat(
            "dev-1",
            "老王".into(),
            0,
            None,
            Some(StickerKind::Crown),
            None,
            None,
        );
        assert_eq!(
            room.chat_log.last().unwrap().sticker,
            Some(StickerKind::Crown)
        );
    }

    #[test]
    fn multi_table_isolation_lets_different_players_play_different_games_simultaneously() {
        let tmp = std::env::temp_dir().join(format!(
            "queue_multitable_test_{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&tmp);
        let storage = Storage::open(tmp.to_str().unwrap());
        let mut state = ServerState::new(storage, 10);

        let (tx_a, mut rx_a) = mpsc::unbounded_channel();
        let (tx_b, mut rx_b) = mpsc::unbounded_channel();
        let (tx_c, mut rx_c) = mpsc::unbounded_channel();

        let rk = state.handle_hello(1, "dev-a".into(), "老王".into(), 0, "tavern".into(), tx_a);
        state.handle_hello(2, "dev-b".into(), "阿强".into(), 1, "tavern".into(), tx_b);
        state.handle_hello(3, "dev-c".into(), "小白".into(), 2, "tavern".into(), tx_c);

        // A sits at liars table; B walks up and clicks Start directly (auto-seats B!)
        state
            .rooms
            .get_mut(&rk)
            .unwrap()
            .sit_at_table("dev-a", "liars", None)
            .unwrap();
        assert_eq!(
            state.start_match_at_table(&rk, "liars", "dev-b", false, 0),
            None
        );
        state.broadcast_room(&rk);

        // Drain to latest snapshots
        let latest = |rx: &mut mpsc::UnboundedReceiver<ServerMsg>| {
            let mut last = None;
            while let Ok(m) = rx.try_recv() {
                if let ServerMsg::Snapshot(s) = m {
                    last = Some(s);
                }
            }
            last.unwrap()
        };

        let snap_a = latest(&mut rx_a);
        let snap_b = latest(&mut rx_b);
        let snap_c = latest(&mut rx_c);

        // A & B are playing Liar's Deck; C was NOT pulled in and remains free in the Hall!
        assert_eq!(snap_a.phase, RoomPhase::InGame);
        assert_eq!(snap_a.my_table_id.as_deref(), Some("liars"));
        assert!(matches!(snap_a.game_view, Some(protocol::GameView::LiarsDeck(_))));
        assert_eq!(snap_b.phase, RoomPhase::InGame);
        assert_eq!(snap_c.phase, RoomPhase::Lobby);
        assert_eq!(snap_c.my_table_id, None);
        assert!(snap_c.game_view.is_none());

        // Simultaneously, C sits at duel arcade and starts solo bot practice!
        assert_eq!(
            state.start_match_at_table(&rk, "duel", "dev-c", true, 0),
            None
        );
        state.broadcast_room(&rk);
        let snap_a2 = latest(&mut rx_a);
        let snap_c2 = latest(&mut rx_c);
        assert!(matches!(snap_a2.game_view, Some(protocol::GameView::LiarsDeck(_))));
        assert!(matches!(snap_c2.game_view, Some(protocol::GameView::Duel(_))));
        assert_eq!(snap_c2.my_table_id.as_deref(), Some("duel"));

        let _ = std::fs::remove_dir_all(&tmp);
    }
}
