use serde::{Deserialize, Serialize};

use crate::duel::{Hero, Move};
use crate::firepower::{FpAction, FpBattleFrame};
use crate::model::{
    EmoteKind, GameMode, GunRule, HallActionKind, HallActor, HallAnimKind, RevolverMode,
    RoomSnapshot, StickerKind, VfxKind,
};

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
    // Firepower Overload (low-frequency shop, inventory and focus actions)
    Firepower(FpAction),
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
    /// Send a chat message in the Game Hall / room tavern chat.
    SendChat {
        text: String,
    },
    /// Send a rich pixel sticker into tavern chat + trigger its signature VFX.
    SendSticker(StickerKind),
    /// Cast a room-synced procedural pixel VFX spell (optionally targeting another player).
    CastVfx {
        kind: VfxKind,
        #[serde(default)]
        target_device_id: Option<String>,
    },
    /// Lightweight real-time position/velocity/animation update in the walkable HD-2D Hall.
    HallMove {
        x: f32,
        z: f32,
        vx: f32,
        vz: f32,
        facing: u8,
        #[serde(default)]
        anim: HallAnimKind,
        #[serde(default)]
        station: Option<String>,
    },
    /// Broadcast a fun physical micro-action (dash burst, hop, wave, kick barrel, table slam, toast) in the Hall.
    HallAction {
        kind: HallActionKind,
        x: f32,
        z: f32,
    },
    /// Sit down at an independent game table / arcade machine (or spectate if already playing).
    SitAtTable {
        table_id: String,
        #[serde(default)]
        seat_idx: Option<u8>,
    },
    /// Stand up from the current game table (or stop spectating) and return to roaming the Hall.
    LeaveTable,
    /// Adjust table-specific rule options without affecting any other table.
    ConfigureTable {
        table_id: String,
        revolver_mode: RevolverMode,
        #[serde(default)]
        gun_rule: GunRule,
    },
    /// Start a match ONLY for the specified table (auto-seats clicker if an open seat exists).
    StartTable {
        #[serde(default)]
        ascension: u8,
        table_id: String,
        #[serde(default)]
        practice: bool,
    },
    /// High-frequency manual turret aim input for Firepower Overload (no full room snapshot).
    FirepowerAim {
        active: bool,
        x: f32,
        y: f32,
    },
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
    /// Transient rich pixel sticker burst + paired VFX across the room.
    StickerBurst {
        device_id: String,
        name: String,
        avatar: u8,
        sticker: StickerKind,
    },
    /// Transient procedural pixel VFX spell broadcast across the room.
    VfxBurst {
        from_id: String,
        from_name: String,
        target_id: Option<String>,
        kind: VfxKind,
    },
    /// Lightweight spatial state sync of all walking actors in the HD-2D Hall.
    HallSync {
        actors: Vec<HallActor>,
    },
    /// Transient physical micro-action burst in the HD-2D Hall.
    HallActionBurst {
        device_id: String,
        name: String,
        kind: HallActionKind,
        x: f32,
        z: f32,
    },
    /// High-frequency 20Hz battle frame sent ONLY to Firepower table members/spectators.
    FirepowerFrame(FpBattleFrame),
    /// Error toast for invalid action.
    Error {
        message: String,
    },
    /// Keepalive pong.
    Pong,
}
