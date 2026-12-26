use std::time::Duration;

use crate::firepower::FpBattleFrame;
use crate::model::{GameMode, GameView, PlayerStats};
use crate::wire::GameAction;

/// Outcome delta emitted by a game engine so the room layer can persist long-term stats
/// without coupling persistence to any specific mini-game.
#[derive(Debug, Clone, Default)]
pub struct StatDelta {
    pub firepower_clear: Option<u8>,
    pub device_id: String,
    pub games_played: u32,
    pub wins: u32,
    pub lost_match: bool,
    /// Table points earned/lost in point-based games (e.g. Doudizhu).
    pub score_delta: i64,
    pub bluffs_survived: u32,
    pub bluffs_caught: u32,
    pub liars_caught: u32,
    pub false_challenges: u32,
    pub shots_survived: u32,
    pub shots_eliminated: u32,
}

impl StatDelta {
    pub fn apply_to(&self, stats: &mut PlayerStats) {
        if let Some(level) = self.firepower_clear {
            if level == stats.firepower_unlocked && level < 10 {
                stats.firepower_unlocked += 1;
            }
        }
        stats.score += self.score_delta;
        stats.games_played += self.games_played;
        if self.wins > 0 {
            stats.wins += self.wins;
            stats.win_streak += self.wins;
            if stats.win_streak > stats.best_streak {
                stats.best_streak = stats.win_streak;
            }
        } else if self.lost_match {
            stats.win_streak = 0;
        }
        stats.bluffs_survived += self.bluffs_survived;
        stats.bluffs_caught += self.bluffs_caught;
        stats.liars_caught += self.liars_caught;
        stats.false_challenges += self.false_challenges;
        stats.shots_survived += self.shots_survived;
        stats.shots_eliminated += self.shots_eliminated;
    }
}

/// Player info handed into a GameEngine when starting a match.
#[derive(Debug, Clone)]
pub struct EnginePlayer {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub online: bool,
}

/// Result of handling an action (or an automated beat) inside a GameEngine.
#[derive(Debug, Clone, Default)]
pub struct ActionOutcome {
    pub stat_deltas: Vec<StatDelta>,
    pub match_finished: bool,
}

/// Trait implemented by every mini-game cartridge in the Queue platform.
/// Adding a new game only requires implementing this trait and registering it in the cartridge factory.
pub trait GameEngine: Send + Sync {
    fn mode(&self) -> GameMode;
    fn handle_action(
        &mut self,
        actor_id: &str,
        action: GameAction,
    ) -> Result<ActionOutcome, String>;
    fn set_player_online(&mut self, device_id: &str, online: bool);
    fn update_player_profile(&mut self, device_id: &str, name: String, avatar: u8, title: String);
    fn view_for(&self, viewer_id: &str) -> GameView;
    fn is_finished(&self) -> bool;

    /// Monotonic event counter used by clients to trigger animations/SFX exactly once.
    fn event_seq(&self) -> u64 {
        0
    }

    /// Optional automatic visual beat or offline takeover: `(event_seq, delay)`.
    /// Online human decision turns must NEVER return a beat!
    fn auto_beat(&self) -> Option<(u64, Duration)> {
        None
    }

    /// Advance a scheduled beat if `expected_seq` still matches.
    /// Returns `Some(outcome)` when state changed (allowing stat persistence if a match ended).
    fn auto_advance_if_seq(&mut self, _expected_seq: u64) -> Option<ActionOutcome> {
        None
    }

    /// Optional high-frequency real-time loop interval (e.g. 50ms / 20Hz for Firepower Overload).
    fn realtime_tick_interval(&self) -> Option<Duration> {
        None
    }

    /// Advance one real-time tick. Returns `(needs_full_room_snapshot, optional_lightweight_frame, optional_outcome)`.
    fn tick_realtime(&mut self, _dt_secs: f32) -> (bool, Option<FpBattleFrame>, Option<ActionOutcome>) {
        (false, None, None)
    }

    /// Optional per-player frames for independent practice while the table is preparing.
    fn take_practice_frames(&mut self) -> Vec<(String, FpBattleFrame)> {
        Vec::new()
    }

    /// Lightweight continuous aim input for real-time shooters (no room snapshot broadcast).
    fn handle_aim(&mut self, _actor_id: &str, _active: bool, _x: f32, _y: f32) {}
}
