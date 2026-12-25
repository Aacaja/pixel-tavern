//! JSON Control Plane Protocol for Pixel Tavern v3 Dedicated Server.
//! High-frequency movement uses `binary.rs`; low-frequency auth, full snapshots,
//! chat bubbles, lobby micro-toys, DJ booth, voting & mini-game transitions use JSON.

use serde::{Deserialize, Serialize};

pub const MAX_PLAYERS_PER_ROOM: usize = 10;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlayerProfileView {
    pub slot: u8,
    pub player_id: String,
    pub display_name: String,
    pub outfit_style: u8,
    pub score: i32,
    pub is_mvp: bool,
    pub online: bool,
    pub x: f32,
    pub y: f32,
    pub z: f32,
    pub facing_dir: u8,
    pub anim_state: u8,
    pub held_item_id: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LobbyToyState {
    pub toy_id: u8,
    pub kind: String,
    pub x: f32,
    pub y: f32,
    pub z: f32,
    pub vx: f32,
    pub vy: f32,
    pub vz: f32,
    pub holder_slot: Option<u8>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DjBoothState {
    pub track_idx: u8,
    pub track_name: String,
    pub mood_color: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MatchVoteState {
    pub countdown_secs: f32,
    pub target_game_id: String,
    pub ready_slots: Vec<u8>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FullRoomSnapshot {
    pub room_code: String,
    pub your_slot: u8,
    pub scene_id: String,
    pub server_tick: u16,
    pub players: Vec<PlayerProfileView>,
    pub toys: Vec<LobbyToyState>,
    pub dj: DjBoothState,
    pub vote: MatchVoteState,
    #[serde(default)]
    pub minigame_state: Option<serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum ControlClientMsg {
    Hello {
        room_code: String,
        #[serde(default)]
        auth_key: String,
        player_id: String,
        display_name: String,
        #[serde(default)]
        outfit_style: u8,
    },
    Chat {
        text: String,
    },
    LobbyAction {
        kind: String,
        #[serde(default)]
        target_x: f32,
        #[serde(default)]
        target_z: f32,
        #[serde(default)]
        extra: u8,
    },
    UpdateProfile {
        display_name: String,
        #[serde(default)]
        outfit_style: u8,
    },
    MiniGameAction {
        kind: String,
        #[serde(default)]
        target_slot: Option<u8>,
        #[serde(default)]
        x: f32,
        #[serde(default)]
        z: f32,
    },
    LeaveRoom,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum ControlServerMsg {
    Welcome {
        snapshot: FullRoomSnapshot,
    },
    FullSnapshot {
        snapshot: FullRoomSnapshot,
    },
    ChatBubble {
        slot: u8,
        display_name: String,
        text: String,
    },
    LobbyActionEvent {
        slot: u8,
        kind: String,
        x: f32,
        z: f32,
        target_x: f32,
        target_z: f32,
        extra: u8,
    },
    DjUpdated {
        dj: DjBoothState,
    },
    ToysUpdated {
        toys: Vec<LobbyToyState>,
    },
    VoteUpdated {
        vote: MatchVoteState,
    },
    SceneTransition {
        scene_id: String,
        game_id: String,
        rule_preview_secs: f32,
    },
    MiniGameState {
        state: serde_json::Value,
    },
    MatchResult {
        game_id: String,
        mvp_slot: Option<u8>,
        standings: Vec<MatchStanding>,
    },
    Error {
        code: String,
        message: String,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MatchStanding {
    pub slot: u8,
    pub display_name: String,
    pub delta_score: i32,
    pub total_score: i32,
    pub award: String,
}
