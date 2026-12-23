use serde::{Deserialize, Serialize};

use crate::duel::{Hero, Move};
use crate::model::{EmoteKind, GameMode, GunRule, RevolverMode, RoomSnapshot};

/// Actions specific to a game cartridge (extensible enum for future games).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum GameAction {
    // Liar's Deck
    LiarsPlayCards { card_indices: Vec<usize> },
    LiarsChallenge,
    LiarsProceedToRevolver,
    LiarsPullTrigger,
    LiarsNextHand,
    // Doudizhu (Happy Doudizhu)
    /// Call/Rob landlord: 0 = pass (不叫/不抢), >= 1 = call/rob (叫地主/抢地主).
    DoudizhuBid { score: u8 },
    /// Play cards by their server-issued stable ids.
    DoudizhuPlay { card_ids: Vec<u8> },
    DoudizhuPass,
    /// Toggle manual AI auto-play (托管/取消托管).
    DoudizhuToggleAuto,
    /// Start the next Doudizhu round after MatchOver.
    DoudizhuNextGame,
    // Energy Duel
    DuelPick { match_id: u32, hero: Hero },
    DuelMove { match_id: u32, round: u8, choice: Move },
}

/// Messages sent from Client -> Rust Server (newline-delimited JSON or WebSocket text).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ClientMsg {
    /// First handshake after connect: identifies this device and updates profile.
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
    /// Switch lobby game cartridge or adjust cartridge-specific options.
    ConfigureLobby {
        game_mode: GameMode,
        revolver_mode: RevolverMode,
        #[serde(default)]
        gun_rule: GunRule,
    },
    /// Toggle whether this member wants to participate in the next match (or yield seat to spectate).
    SetJoinNext {
        join: bool,
    },
    /// Start a new match with currently online eligible players.
    StartGame,
    /// Start a solo bot practice match (supported by cartridges with `supports_practice()`).
    PracticeDuel,
    /// Reset current match back to lobby.
    RestartToLobby,
    /// Send a game-specific action.
    Action(GameAction),
    /// Broadcast a lightweight pixel taunt bubble above your avatar.
    Emote(EmoteKind),
    /// Keepalive ping.
    Ping,
}

/// Messages sent from Rust Server -> Client.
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
