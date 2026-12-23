use crate::model::{GameMode, GameView, PlayerStats};
use crate::wire::GameAction;

/// Outcome delta emitted by a game engine so the room layer can persist long-term stats
/// without coupling persistence to any specific mini-game.
#[derive(Debug, Clone, Default)]
pub struct StatDelta {
    pub device_id: String,
    pub games_played: u32,
    pub wins: u32,
    pub lost_match: bool,
    pub bluffs_survived: u32,
    pub bluffs_caught: u32,
    pub liars_caught: u32,
    pub false_challenges: u32,
    pub shots_survived: u32,
    pub shots_eliminated: u32,
}

impl StatDelta {
    pub fn apply_to(&self, stats: &mut PlayerStats) {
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

/// Result of handling an action inside a GameEngine.
#[derive(Debug, Clone, Default)]
pub struct ActionOutcome {
    pub stat_deltas: Vec<StatDelta>,
    pub match_finished: bool,
}

/// Trait implemented by every mini-game in Pixel Tavern.
/// Adding Liar's Dice or Coup in the future only requires implementing this trait.
pub trait GameEngine: Send + Sync {
    fn mode(&self) -> GameMode;
    fn auto_step(&self) -> Option<(u64, std::time::Duration)> { None }
    fn advance(&mut self, _seq: u64) -> bool { false }
    fn handle_action(
        &mut self,
        actor_id: &str,
        action: GameAction,
    ) -> Result<ActionOutcome, String>;
    fn set_player_online(&mut self, device_id: &str, online: bool);
    fn update_player_profile(&mut self, device_id: &str, name: String, avatar: u8, title: String);
    fn view_for(&self, viewer_id: &str) -> GameView;
    fn is_finished(&self) -> bool;
}
