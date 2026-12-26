pub mod doudizhu;
pub mod duel;
pub mod firepower;
pub mod liars_deck;

use protocol::{EnginePlayer, GameEngine, GameMode, GunRule, RevolverMode};

/// Room-level configuration passed to the selected game cartridge when launching a match.
#[derive(Debug, Clone, Copy)]
pub struct LobbyOptions {
    pub ascension: u8,
    pub revolver_mode: RevolverMode,
    pub gun_rule: GunRule,
}

/// Centralized game cartridge factory.
/// Adding a new game only requires implementing `GameEngine` and registering it here.
pub fn create_engine(
    mode: GameMode,
    opts: LobbyOptions,
    participants: Vec<EnginePlayer>,
) -> Box<dyn GameEngine> {
    match mode {
        GameMode::LiarsDeck => Box::new(liars_deck::LiarsDeckEngine::new(
            participants,
            opts.revolver_mode,
            opts.gun_rule,
        )),
        GameMode::Doudizhu => Box::new(doudizhu::DoudizhuEngine::new(participants)),
        GameMode::Duel => Box::new(duel::Duel::new(participants)),
        GameMode::Firepower => {
            Box::new(firepower::FirepowerEngine::new(participants, opts.ascension))
        }
    }
}
