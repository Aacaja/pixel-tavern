use serde::{Deserialize, Serialize};

pub const MAX_PLAYERS: usize = 6;
pub const MIN_PLAYERS: usize = 2;
pub const AVATAR_COUNT: u8 = 8;

/// Available game cartridges in the extensible Queue framework.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum GameMode {
    LiarsDeck,
    Doudizhu,
    Duel,
    Firepower,
}

impl GameMode {
    /// Ordered list of installed game cartridges shown in the lobby switcher.
    pub const ALL: [GameMode; 4] = [
        GameMode::LiarsDeck,
        GameMode::Doudizhu,
        GameMode::Duel,
        GameMode::Firepower,
    ];

    pub fn display_name(&self) -> &'static str {
        match self {
            GameMode::LiarsDeck => "骗子酒馆",
            GameMode::Doudizhu => "斗地主",
            GameMode::Duel => "蓄能对决",
            GameMode::Firepower => "火力过载",
        }
    }

    pub fn short_tag(&self) -> &'static str {
        match self {
            GameMode::LiarsDeck => "2-6人",
            GameMode::Doudizhu => "3人",
            GameMode::Duel => "1V1",
            GameMode::Firepower => "1-4人",
        }
    }

    pub fn tagline(&self) -> &'static str {
        match self {
            GameMode::LiarsDeck => "双左轮嘴炮博弈",
            GameMode::Doudizhu => "三人叫分抢地主",
            GameMode::Duel => "双人盲选同时出招",
            GameMode::Firepower => "1–4 人合作塔防构筑",
        }
    }

    pub fn min_players(&self) -> usize {
        match self {
            GameMode::LiarsDeck => MIN_PLAYERS,
            GameMode::Doudizhu => 3,
            GameMode::Duel => 2,
            GameMode::Firepower => 1,
        }
    }

    pub fn max_players(&self) -> usize {
        match self {
            GameMode::LiarsDeck => MAX_PLAYERS,
            GameMode::Doudizhu => 3,
            GameMode::Duel => 2,
            GameMode::Firepower => 4,
        }
    }

    /// Whether a solo player in the room can launch a bot practice match.
    pub fn supports_practice(&self) -> bool {
        matches!(self, GameMode::Duel)
    }

    /// Whether only active seated fighters may start/abort the match.
    pub fn restricts_control_to_seated(&self) -> bool {
        matches!(self, GameMode::Duel)
    }

    /// Whether outcomes record into the shared squad card leaderboard.
    pub fn uses_global_leaderboard(&self) -> bool {
        !matches!(self, GameMode::Duel | GameMode::Firepower)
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
    #[serde(default)]
    pub firepower_unlocked: u8,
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

/// 12 rich procedural pixel stickers for the Game Hall chat & in-game reactions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum StickerKind {
    Laugh, // 笑死
    Sus,   // 在演!
    Fire,  // 燃起来了
    Skull, // 寄了
    Crown, // 带飞
    Clown, // 小丑
    Rage,  // 红温
    Cry,   // 破防
    Gg,    // 稳了
    Hurry, // 搞快点
    Rich,  // 发财
    Heart, // 贴贴
}

impl StickerKind {
    pub const ALL: [StickerKind; 12] = [
        StickerKind::Laugh,
        StickerKind::Sus,
        StickerKind::Fire,
        StickerKind::Skull,
        StickerKind::Crown,
        StickerKind::Clown,
        StickerKind::Rage,
        StickerKind::Cry,
        StickerKind::Gg,
        StickerKind::Hurry,
        StickerKind::Rich,
        StickerKind::Heart,
    ];

    pub fn label(&self) -> &'static str {
        match self {
            StickerKind::Laugh => "笑死",
            StickerKind::Sus => "在演!",
            StickerKind::Fire => "燃起来",
            StickerKind::Skull => "寄了",
            StickerKind::Crown => "带飞",
            StickerKind::Clown => "小丑",
            StickerKind::Rage => "红温",
            StickerKind::Cry => "破防",
            StickerKind::Gg => "稳了",
            StickerKind::Hurry => "搞快点",
            StickerKind::Rich => "发财",
            StickerKind::Heart => "贴贴",
        }
    }

    pub fn paired_vfx(&self) -> VfxKind {
        match self {
            StickerKind::Laugh => VfxKind::Confetti,
            StickerKind::Sus => VfxKind::MagicCircle,
            StickerKind::Fire => VfxKind::FireBurst,
            StickerKind::Skull => VfxKind::PixelNuke,
            StickerKind::Crown => VfxKind::CoinRain,
            StickerKind::Clown => VfxKind::Confetti,
            StickerKind::Rage => VfxKind::FireBurst,
            StickerKind::Cry => VfxKind::FrostNova,
            StickerKind::Gg => VfxKind::MagicCircle,
            StickerKind::Hurry => VfxKind::Lightning,
            StickerKind::Rich => VfxKind::CoinRain,
            StickerKind::Heart => VfxKind::Confetti,
        }
    }
}

/// Room-synced procedural pixel VFX spells (inspired by PixelFX procedural categories).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum VfxKind {
    FireBurst,   // 烈焰爆发
    Lightning,   // 连锁闪电
    FrostNova,   // 冰霜新星
    SwordSlash,  // 十字斩击
    MagicCircle, // 召唤法阵
    CoinRain,    // 金币雨
    Confetti,    // 像素彩带
    PixelNuke,   // 像素核爆
}

impl VfxKind {
    pub const ALL: [VfxKind; 8] = [
        VfxKind::FireBurst,
        VfxKind::Lightning,
        VfxKind::FrostNova,
        VfxKind::SwordSlash,
        VfxKind::MagicCircle,
        VfxKind::CoinRain,
        VfxKind::Confetti,
        VfxKind::PixelNuke,
    ];

    pub fn label(&self) -> &'static str {
        match self {
            VfxKind::FireBurst => "烈焰爆发",
            VfxKind::Lightning => "连锁闪电",
            VfxKind::FrostNova => "冰霜新星",
            VfxKind::SwordSlash => "十字斩击",
            VfxKind::MagicCircle => "召唤法阵",
            VfxKind::CoinRain => "金币雨",
            VfxKind::Confetti => "像素彩带",
            VfxKind::PixelNuke => "像素核爆",
        }
    }
}

/// Animation state for walkable HD-2D tavern avatars.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub enum HallAnimKind {
    #[default]
    Idle,
    Walk,
    Dash,
    Hop,
    Sit,
    Wave,
}

/// Interactive micro-action triggered inside the walkable HD-2D tavern hall.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum HallActionKind {
    Dash,
    Hop,
    Wave,
    KickProp,
    TableSlam,
    Toast,
    SitDown,
    StandUp,
}

/// Authoritative spatial state of an online player walking around the HD-2D tavern hall.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HallActor {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub x: f32,
    pub z: f32,
    pub vx: f32,
    pub vz: f32,
    /// 0 = down, 1 = up, 2 = left, 3 = right
    pub facing: u8,
    #[serde(default)]
    pub anim: HallAnimKind,
    #[serde(default)]
    pub station: Option<String>,
}

/// A single chat, pixel sticker, or VFX cast entry in the Game Hall tavern chat.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatMessage {
    pub seq: u64,
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    #[serde(default)]
    pub text: Option<String>,
    #[serde(default)]
    pub sticker: Option<StickerKind>,
    #[serde(default)]
    pub vfx: Option<VfxKind>,
    #[serde(default)]
    pub target_name: Option<String>,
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

/// A player seated at a specific physical stool/slot around an arcade table in the Hall.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TableSeatView {
    pub seat_idx: u8,
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub online: bool,
}

/// Live summary of an independent game table / arcade machine inside the Hall.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TableSummary {
    pub table_id: String,
    pub game_mode: GameMode,
    pub phase: RoomPhase,
    pub max_seats: u8,
    pub min_players: u8,
    pub revolver_mode: RevolverMode,
    #[serde(default)]
    pub gun_rule: GunRule,
    #[serde(default)]
    pub seats: Vec<TableSeatView>,
    #[serde(default)]
    pub spectators: Vec<String>,
}

/// Complete per-player room snapshot broadcast by the server.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RoomSnapshot {
    #[serde(default)]
    pub firepower_unlocked: u8,
    #[serde(default)]
    pub firepower_host: bool,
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
    #[serde(default)]
    pub chat_log: Vec<ChatMessage>,
    #[serde(default)]
    pub hall_actors: Vec<HallActor>,
    #[serde(default)]
    pub tables: Vec<TableSummary>,
    #[serde(default)]
    pub my_table_id: Option<String>,
    #[serde(default)]
    pub my_seat_idx: Option<u8>,
}

/// Extensible per-game client view enum.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum GameView {
    LiarsDeck(LiarsDeckView),
    Doudizhu(crate::doudizhu::DoudizhuView),
    Duel(crate::duel::DuelView),
    Firepower(crate::firepower::FirepowerView),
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
