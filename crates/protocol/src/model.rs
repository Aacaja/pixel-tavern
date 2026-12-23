use serde::{Deserialize, Serialize};

pub const MAX_PLAYERS: usize = 6;
pub const MIN_PLAYERS: usize = 2;
pub const AVATAR_COUNT: u8 = 8;

/// Available game modes in the extensible tavern framework.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum GameMode {
    LiarsDeck,
    Doudizhu,
}

impl GameMode {
    pub fn display_name(&self) -> &'static str {
        match self {
            GameMode::LiarsDeck => "骗子牌局",
            GameMode::Doudizhu => "斗地主",
        }
    }

    /// Seat limits are per game mode: Doudizhu is a fixed 3-player game.
    pub fn min_players(&self) -> usize {
        match self {
            GameMode::LiarsDeck => MIN_PLAYERS,
            GameMode::Doudizhu => 3,
        }
    }

    pub fn max_players(&self) -> usize {
        match self {
            GameMode::LiarsDeck => MAX_PLAYERS,
            GameMode::Doudizhu => 3,
        }
    }
}

/// Revolver cylinder size options for Liar's Deck.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RevolverMode {
    Fast4,    // 4 chambers, 1 live bullet
    Classic6, // 6 chambers, 1 live bullet (authentic Liar's Bar)
}

impl RevolverMode {
    pub fn chambers(&self) -> u8 {
        match self {
            RevolverMode::Fast4 => 4,
            RevolverMode::Classic6 => 6,
        }
    }

    pub fn label(&self) -> &'static str {
        match self {
            RevolverMode::Fast4 => "4发弹仓",
            RevolverMode::Classic6 => "6发弹仓",
        }
    }
}

/// Whether each player holds their own revolver or everyone shares ONE table revolver.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub enum GunRule {
    /// Classic Liar's Bar: each player has an independent revolver.
    #[default]
    Individual,
    /// Shared Table Gun: ONE revolver on the table; every penalty advances the same cylinder,
    /// reloading only after a live shot eliminates a player.
    SharedTable,
}

impl GunRule {
    pub fn label(&self) -> &'static str {
        match self {
            GunRule::Individual => "各自持枪",
            GunRule::SharedTable => "桌面共枪",
        }
    }
}

/// Persistent player profile & lifetime statistics stored on the server by `device_id`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlayerRecord {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub stats: PlayerStats,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct PlayerStats {
    /// Lifetime table points (Doudizhu). Safe to default when reading old save files.
    #[serde(default)]
    pub score: i64,
    pub games_played: u32,
    pub wins: u32,
    pub win_streak: u32,
    pub best_streak: u32,
    /// Bluff plays that went unchallenged (nobody dared call it!)
    pub bluffs_survived: u32,
    /// Times caught lying when challenged
    pub bluffs_caught: u32,
    /// Successful challenges catching a liar
    pub liars_caught: u32,
    /// Wrong challenges against an honest play
    pub false_challenges: u32,
    /// Survived pulling the trigger (empty chamber)
    pub shots_survived: u32,
    /// Hit the live bullet
    pub shots_eliminated: u32,
}

impl PlayerStats {
    pub fn win_rate_pct(&self) -> u32 {
        if self.games_played == 0 {
            0
        } else {
            (self.wins * 100) / self.games_played
        }
    }

    /// Compute a humorous squad title based on lifetime behavior.
    pub fn title(&self) -> &'static str {
        if self.games_played == 0 {
            return "新来的";
        }
        if self.win_streak >= 3 {
            return "连胜王";
        }
        let max_metric = [
            (self.bluffs_survived, "老影帝"),
            (self.liars_caught, "抓鬼王"),
            (self.false_challenges, "大冤种"),
            (self.shots_survived, "防弹衣"),
        ];
        if let Some((val, label)) = max_metric.into_iter().max_by_key(|(v, _)| *v) {
            if val >= 2 {
                return label;
            }
        }
        if self.wins >= 2 && self.win_rate_pct() >= 50 {
            return "酒馆霸主";
        }
        "酒馆常客"
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LeaderboardEntry {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub stats: PlayerStats,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum EmoteKind {
    Sus,   // 演!
    Gg,    // 寄
    Smug,  // 稳了
    Fire,  // 搞快点
}

impl EmoteKind {
    pub fn label(&self) -> &'static str {
        match self {
            EmoteKind::Sus => "在演!",
            EmoteKind::Gg => "这把寄",
            EmoteKind::Smug => "稳了",
            EmoteKind::Fire => "搞快点",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum CardRank {
    Queen,
    King,
    Ace,
    Joker,
}

impl CardRank {
    pub fn short_label(&self) -> &'static str {
        match self {
            CardRank::Queen => "Q",
            CardRank::King => "K",
            CardRank::Ace => "A",
            CardRank::Joker => "JOKER",
        }
    }

    pub fn is_valid_for(&self, target: CardRank) -> bool {
        *self == target || *self == CardRank::Joker
    }
}

/// Public seat information visible to everyone in the room.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SeatInfo {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub online: bool,
    pub is_spectator: bool,
    pub join_next_round: bool,
}

/// Current room-level status.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RoomPhase {
    Lobby,
    InGame,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum LogKind {
    System,
    Play,
    Challenge,
    VerdictGood,
    VerdictBad,
    ShotSafe,
    ShotLethal,
    Win,
    // Doudizhu chronicle flavours
    Bid,
    Pass,
    Bomb,
    Rocket,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LogEntry {
    pub seq: u64,
    pub kind: LogKind,
    pub text: String,
}

/// Complete per-player room snapshot broadcast by the server.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RoomSnapshot {
    pub room_id: String,
    pub phase: RoomPhase,
    pub game_mode: GameMode,
    pub revolver_mode: RevolverMode,
    #[serde(default)]
    pub gun_rule: GunRule,
    pub seats: Vec<SeatInfo>,
    pub game_view: Option<GameView>,
    pub leaderboard: Vec<LeaderboardEntry>,
    pub notice: Option<String>,
    #[serde(default)]
    pub room_log: Vec<LogEntry>,
}

/// Extensible per-game client view enum.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum GameView {
    LiarsDeck(LiarsDeckView),
    Doudizhu(DoudizhuView),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum LiarsStage {
    /// Players take turns playing 1..=3 cards or challenging the previous claim.
    Playing,
    /// Cards from the challenged play are revealed briefly before revolver pull.
    Reveal,
    /// Loser of the challenge must pull the revolver trigger.
    Revolver,
    /// Brief dramatic result of the trigger pull (click or bang) before next hand or match end.
    ShotResult,
    /// Match finished, winner crowned!
    MatchOver,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LiarsPlayerView {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub online: bool,
    pub alive: bool,
    pub card_count: u8,
    pub shots_fired: u8,
    pub max_chambers: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LastClaimView {
    pub player_id: String,
    pub player_name: String,
    pub count: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RevealView {
    pub challenger_id: String,
    pub challenger_name: String,
    pub accused_id: String,
    pub accused_name: String,
    pub revealed_cards: Vec<CardRank>,
    pub was_liar: bool,
    pub victim_id: String,
    pub victim_name: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ShotOutcomeView {
    pub victim_id: String,
    pub victim_name: String,
    pub shot_number: u8,
    pub max_chambers: u8,
    pub was_lethal: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MatchSummaryView {
    pub winner_id: String,
    pub winner_name: String,
    pub winner_avatar: u8,
    pub roast_line: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LiarsDeckView {
    pub hand_number: u32,
    pub deck_size: u8,
    pub target_rank: CardRank,
    pub stage: LiarsStage,
    #[serde(default)]
    pub gun_rule: GunRule,
    #[serde(default)]
    pub table_shots_fired: u8,
    #[serde(default)]
    pub table_max_chambers: u8,
    pub players: Vec<LiarsPlayerView>,
    pub turn_player_id: Option<String>,
    pub must_challenge: bool,
    pub your_hand: Vec<CardRank>,
    pub table_pile_count: u8,
    pub last_claim: Option<LastClaimView>,
    pub reveal: Option<RevealView>,
    pub shot_outcome: Option<ShotOutcomeView>,
    pub summary: Option<MatchSummaryView>,
    pub banner_text: String,
    #[serde(default)]
    pub event_log: Vec<LogEntry>,
    /// Monotonic event counter so the client knows when to trigger animations & SFX.
    pub event_seq: u64,
    pub last_event: Option<LiarsEventKind>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum LiarsEventKind {
    HandDealt,
    CardsPlayed,
    ChallengeReveal,
    TriggerReady,
    ShotClick,
    ShotBang,
    MatchWon,
}

/* ============================================================================
   DOUDIZHU (斗地主) - second game cartridge of the extensible tavern.
   Views are rotated so `players[0]` is always the viewer; `your_hand` is the
   ONLY place real cards appear, and it is empty for spectators.
   ============================================================================ */

/// 54-card deck: rank 3..=15 (15 = "2"), 16 = small joker, 17 = big joker.
/// suit 0..=3 = ♠♥♣♦, -1 = joker.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct DoudizhuCard {
    pub id: u8,
    pub rank: u8,
    pub suit: i8,
}

impl DoudizhuCard {
    pub fn is_joker(&self) -> bool {
        self.rank >= 16
    }
    pub fn label(&self) -> String {
        let r = match self.rank {
            10 => "10".to_string(),
            11 => "J".to_string(),
            12 => "Q".to_string(),
            13 => "K".to_string(),
            14 => "A".to_string(),
            15 => "2".to_string(),
            16 => "小王".to_string(),
            17 => "大王".to_string(),
            n => n.to_string(),
        };
        if self.is_joker() {
            r
        } else {
            let s = match self.suit {
                0 => '♠',
                1 => '♥',
                2 => '♣',
                _ => '♦',
            };
            format!("{r}{s}")
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ComboType {
    Single,
    Pair,
    Triple,
    TripleOne,
    TriplePair,
    Straight,
    PairStraight,
    Plane,
    PlaneOne,
    PlanePair,
    FourTwo,
    FourTwoPair,
    Bomb,
    Rocket,
}

impl ComboType {
    pub fn label(&self) -> &'static str {
        match self {
            ComboType::Single => "单张",
            ComboType::Pair => "对子",
            ComboType::Triple => "三张",
            ComboType::TripleOne => "三带一",
            ComboType::TriplePair => "三带二",
            ComboType::Straight => "顺子",
            ComboType::PairStraight => "连对",
            ComboType::Plane => "飞机",
            ComboType::PlaneOne => "飞机带单",
            ComboType::PlanePair => "飞机带对",
            ComboType::FourTwo => "四带二",
            ComboType::FourTwoPair => "四带两对",
            ComboType::Bomb => "炸弹",
            ComboType::Rocket => "王炸",
        }
    }
    pub fn is_bomb(&self) -> bool {
        matches!(self, ComboType::Bomb | ComboType::Rocket)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuCombo {
    pub combo_type: ComboType,
    pub main: u8,
    pub len: usize,
    pub cards: Vec<DoudizhuCard>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum DoudizhuStage {
    Bidding,
    Playing,
    MatchOver,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuPlayerView {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub online: bool,
    pub card_count: u8,
    pub is_landlord: bool,
    /// -1 = not bid yet, 0 = pass, 1..=3 = score.
    pub bid: i8,
    pub is_turn: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LastPlayView {
    pub player_idx: usize,
    pub player_name: String,
    pub combo: DoudizhuCombo,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuResultView {
    pub winner_idx: usize,
    pub winner_name: String,
    pub landlord_win: bool,
    pub spring: String,
    pub base: u8,
    pub mult: u32,
    pub unit: i32,
    pub your_delta: i32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum DoudizhuEventKind {
    Dealt,
    Bid,
    Landlord,
    Play,
    Bomb,
    Rocket,
    Pass,
    Redeal,
    MatchWon,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuView {
    pub stage: DoudizhuStage,
    /// Rotated: index 0 is the viewer (or seat 0 for spectators).
    pub players: Vec<DoudizhuPlayerView>,
    /// Real cards ONLY for the viewer, empty for spectators.
    pub your_hand: Vec<DoudizhuCard>,
    /// Real bottom cards only after the landlord is decided; empty while bidding.
    pub bottom: Vec<DoudizhuCard>,
    pub bottom_revealed: bool,
    pub landlord_idx: i8,
    pub bid_turn: usize,
    pub highest_bid: u8,
    pub turn_idx: usize,
    pub last_play: Option<LastPlayView>,
    pub base: u8,
    pub mult: u32,
    pub result: Option<DoudizhuResultView>,
    pub banner_text: String,
    #[serde(default)]
    pub event_log: Vec<LogEntry>,
    /// Monotonic event counter so the client knows when to fire animations & SFX.
    pub event_seq: u64,
    pub last_event: Option<DoudizhuEventKind>,
    pub is_spectator: bool,
}
