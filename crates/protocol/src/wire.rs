use serde::{Deserialize, Serialize};

use crate::model::{EmoteKind, GameMode, GunRule, RevolverMode, RoomSnapshot};

/// Actions specific to a game mode (extensible enum for future games).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum GameAction {
    LiarsPlayCards { card_indices: Vec<usize> },
    LiarsChallenge,
    LiarsProceedToRevolver,
    LiarsPullTrigger,
    LiarsNextHand,
    /// Doudizhu: bid 0 = pass, 1..=3 = score (must exceed current highest bid).
    DoudizhuBid { score: u8 },
    /// Doudizhu: play cards by their server-issued stable ids.
    DoudizhuPlay { card_ids: Vec<u8> },
    DoudizhuPass,
    /// Doudizhu: start the next game after MatchOver.
    DoudizhuNextGame,
}

impl GameAction {
    pub fn is_doudizhu(&self) -> bool {
        matches!(
            self,
            GameAction::DoudizhuBid { .. }
                | GameAction::DoudizhuPlay { .. }
                | GameAction::DoudizhuPass
                | GameAction::DoudizhuNextGame
        )
    }
}

/// Messages sent from Desktop Client -> Rust Server (newline-delimited JSON).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ClientMsg {
    /// First handshake after TCP connect: identifies this device and updates profile.
    Hello {
        device_id: String,
        name: String,
        avatar: u8,
        room_id: String,
    },
    /// Rename or change avatar at any time without losing persistent stats.
    UpdateProfile {
        name: String,
        avatar: u8,
    },
    /// Change lobby game mode, revolver chamber count, or shared/individual gun rule.
    ConfigureLobby {
        game_mode: GameMode,
        revolver_mode: RevolverMode,
        #[serde(default)]
        gun_rule: GunRule,
    },
    /// Toggle whether a spectator wants to join the next match.
    SetJoinNext {
        join: bool,
    },
    /// Start a new match with currently online players (2..=6).
    StartGame,
    /// Reset current match back to lobby (or immediately start fresh with online players).
    RestartToLobby,
    /// Send a game-specific action.
    Action(GameAction),
    /// Broadcast a lightweight pixel taunt bubble above your avatar.
    Emote(EmoteKind),
    /// Keepalive ping.
    Ping,
}

/// Messages sent from Rust Server -> Desktop Client (newline-delimited JSON).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ServerMsg {
    /// Full authoritative room + sanitized per-player game view.
    Snapshot(RoomSnapshot),
    /// Transient pixel speech bubble emote from a player.
    EmoteBurst {
        device_id: String,
        name: String,
        emote: EmoteKind,
    },
    /// Error toast for invalid action.
    Error {
        message: String,
    },
    /// Keepalive pong.
    Pong,
}
