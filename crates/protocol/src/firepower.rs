//! Shared Firepower wire types. All indices and ranks are zero-based, day/stop are one-based.
use serde::{Deserialize, Serialize};

pub const FP_FIELD_W: f32 = 24.;
pub const FP_FIELD_H: f32 = 12.;
pub const FP_TICK_DT: f32 = 0.05;
pub const FP_WALL_MAX_HP: i32 = 100;
pub const FP_MAX_DECK_SLOTS: u8 = 10;
pub const FP_WAREHOUSE_CAP: u8 = 10;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum FpAction {
    Difficulty {
        #[serde(default)]
        advanced: bool,
    },
    Range {
        #[serde(default)]
        group: bool,
        #[serde(default)]
        armor: u8,
    },
    Practice {
        active: bool,
    },
    Event {
        choice: u8,
        #[serde(default)]
        target: Option<u32>,
    },
    Visit {
        index: u8,
    },
    Reroll,
    TradeIn {
        #[serde(default)]
        id: u32,
        #[serde(default)]
        slot: u8,
        #[serde(default)]
        sell: Vec<u32>,
    },
    /// Supply a board position, a bag position, or a target for upgrades, loot and enchants.
    Buy {
        id: u32,
        #[serde(default)]
        bag: bool,
        #[serde(default)]
        slot: Option<u8>,
        #[serde(default)]
        target: Option<u32>,
    },
    Move {
        id: u32,
        bag: bool,
        slot: u8,
    },
    Apply {
        id: u32,
        target: u32,
    },
    Sell {
        id: u32,
    },
    Next,
    Ready {
        ready: bool,
    },
    Focus {
        id: Option<u32>,
    },
    Continue,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
pub enum FpStage {
    #[default]
    Prep,
    Practice,
    Battle,
    Report,
    Finished,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(default)]
pub struct FpRank {
    pub code: String,
    pub rank: u8,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpUltimate {
    #[serde(default)]
    pub crit: i32,
    #[serde(default)]
    pub ignore: i32,
    #[serde(default)]
    pub poison: i32,
    pub damage: i32,
    pub shots: i32,
    pub fire: i32,
    pub cooldown: f32,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpItem {
    #[serde(default)]
    pub precision: bool,
    #[serde(default)]
    pub extra_round: bool,
    #[serde(default)]
    pub drill_shot: bool,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub links: Vec<String>,
    #[serde(default)]
    pub compact: bool,
    #[serde(default)]
    pub machined: bool,
    #[serde(default)]
    pub extra_shots: i32,
    pub id: u32,
    pub code: String,
    pub rank: u8,
    pub slot: u8,
    pub enchant: String,
    pub loot: Vec<FpRank>,
    pub damage: i32,
    pub burn: i32,
    pub bank: u16,
    pub sale: u16,
    /// Computed per equipped copy, never stored in the campaign inventory.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ultimate: Option<FpUltimate>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpSeatView {
    #[serde(default)]
    pub last_stand: bool,
    #[serde(default)]
    pub income: i16,
    #[serde(default)]
    pub chemicals: i32,
    #[serde(default)]
    pub drill: bool,
    #[serde(default)]
    pub oil_start: bool,
    #[serde(default)]
    pub hunt: bool,
    #[serde(default)]
    pub shield: i32,
    #[serde(default)]
    pub choices: Vec<FpRank>,
    pub seat_idx: u8,
    pub name: String,
    pub avatar: u8,
    pub ready: bool,
    pub online: bool,
    pub gold: u16,
    pub capacity: u8,
    pub stop: u8,
    pub deck: Vec<FpItem>,
    pub skills: Vec<FpRank>,
    pub bonus: i32,
    pub crit: i32,
    pub damage: u32,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpOffer {
    #[serde(default)]
    pub shelf: u8,
    #[serde(default)]
    pub enchant: String,
    pub id: u32,
    pub code: String,
    pub rank: u8,
    pub price: u16,
    /// IDs of legal targets for loot, enchantments or matching upgrades.
    pub targets: Vec<u32>,
}
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpRoute {
    #[serde(default)]
    pub quality: u8,
    pub name: String,
    pub preview: Vec<FpRank>,
}
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpPreview {
    #[serde(default)]
    pub source: u32,
    #[serde(default)]
    pub target: u32,
    #[serde(default)]
    pub before: FpUltimate,
    #[serde(default)]
    pub after: FpUltimate,
}
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpPersonal {
    #[serde(default)]
    pub previews: Vec<FpPreview>,
    #[serde(default)]
    pub event_targets: Vec<u32>,
    #[serde(default)]
    pub event_options: Vec<String>,
    #[serde(default)]
    pub event_source: Option<u32>,
    #[serde(default)]
    pub order: String,
    pub routes: Vec<FpRoute>,
    pub offers: Vec<FpOffer>,
    pub bag: Vec<FpItem>,
    pub tray: Vec<FpItem>,
    pub reroll: bool,
    pub bought: u8,
    pub location: String,
    pub reward: Vec<FpRank>,
}
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FirepowerView {
    #[serde(default)]
    pub forecast: Option<(u8, u8, bool)>,
    #[serde(default)]
    pub alternate: bool,
    #[serde(default)]
    pub armor: Vec<i32>,
    #[serde(default)]
    pub ascension: u8,
    #[serde(default)]
    pub advanced: bool,
    #[serde(default)]
    pub can_set_difficulty: bool,
    /// Actual starting HP by enemy kind for the whole table.
    #[serde(default)]
    pub wave_hp: Vec<i32>,
    pub stage: FpStage,
    pub day: u8,
    pub wall: i32,
    pub me: Option<u8>,
    pub seats: Vec<FpSeatView>,
    pub personal: Option<FpPersonal>,
    /// Counts indexed by enemy kind.
    pub wave: Vec<u8>,
    pub elite: Option<u8>,
    pub report: Option<FpBattleFrame>,
    pub repaired: i32,
    pub lost: i32,
    pub won: bool,
}

/// x measures distance from the wall, y increases downwards.
/// kinds: worker, shield, medic, drummer, ram, bull, turtle, queen, colossus.
/// flags: 1 oil, 2 wet, 4 slowed, 8 frozen, 16 inspired, 32 charging, 64 elite,
/// 128 conductive, 256 alternate boss, 512 crystal fracture, 1024 core.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpEnemy {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub heal_target: Option<u32>,
    #[serde(default)]
    pub armor: i32,
    pub id: u32,
    pub kind: u8,
    pub x: f32,
    pub y: f32,
    pub hp: i32,
    pub max_hp: i32,
    pub flags: u16,
    pub burn: i32,
    pub poison: i32,
    pub guard: Option<u32>,
    pub timer: f32,
}

/// A visual event this tick. kind 0 shot, 1 impact, 2 explosion, 3 chain,
/// 4 heal, 5 drum, 6 kill, 7 breach, 8 burn tick, 9 poison tick.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpFx {
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub heavy: bool,
    pub seat: u8,
    pub weapon: u8,
    pub kind: u8,
    pub x: f32,
    pub y: f32,
    pub target: Option<u32>,
    pub value: i32,
    pub crit: bool,
}
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpCardResult {
    #[serde(default)]
    pub damage: u32,
    #[serde(default)]
    pub uses: u32,
    #[serde(default)]
    pub crits: u32,
    #[serde(default)]
    pub support: u32,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpBreach {
    #[serde(default)]
    pub time: f32,
    #[serde(default)]
    pub kind: u8,
    #[serde(default)]
    pub hp: i32,
    #[serde(default)]
    pub blocked: i32,
    #[serde(default)]
    pub lost: i32,
    #[serde(default)]
    pub core: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpTurret {
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub cards: Vec<FpCardResult>,
    #[serde(default)]
    pub charged: u16,
    #[serde(default)]
    pub controls: u32,
    #[serde(default)]
    pub panels: Vec<FpUltimate>,
    #[serde(default)]
    pub hits: i32,
    #[serde(default)]
    pub hastes: i32,
    #[serde(default)]
    pub toxins: Vec<i32>,
    #[serde(default)]
    pub beam: Option<[f32; 2]>,
    pub seat: u8,
    pub x: f32,
    pub y: f32,
    pub manual: bool,
    pub focus: Option<u32>,
    /// Fractions 0..1 in deck order.
    pub progress: Vec<f32>,
    pub haste: Vec<bool>,
    pub damage: u32,
    /// Actual damage per second over the last 60 server ticks.
    #[serde(default)]
    pub dps: u32,
    pub shots: u32,
    pub kills: u32,
    pub reactions: u32,
}
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpLink {
    #[serde(default)]
    pub source: u8,
    #[serde(default)]
    pub partner: u8,
    #[serde(default)]
    pub effect: String,
    #[serde(default)]
    pub count: u32,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct FpBattleFrame {
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub links: Vec<FpLink>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub breaches: Vec<FpBreach>,
    #[serde(default)]
    pub oil_zones: Vec<[f32; 3]>,
    #[serde(default)]
    pub hunts: Vec<bool>,
    #[serde(default)]
    pub shield: i32,
    #[serde(default)]
    pub poison_zones: Vec<[f32; 3]>,
    pub time: f32,
    pub wall: i32,
    pub enemies: Vec<FpEnemy>,
    pub fx: Vec<FpFx>,
    pub turrets: Vec<FpTurret>,
    pub done: bool,
}
