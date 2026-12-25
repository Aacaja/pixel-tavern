pub mod laser_party;
pub mod neon_bomb;
pub mod tactical_zones;

use crate::games::laser_party::LaserPartyEngine;
use crate::games::neon_bomb::NeonBombEngine;
use crate::games::tactical_zones::TacticalZonesEngine;
use crate::minigame::MiniGameEngine;

pub fn create_minigame(game_id: &str, seed: u64) -> Option<Box<dyn MiniGameEngine>> {
    match game_id {
        "neon_bomb" => Some(Box::new(NeonBombEngine::new(seed))),
        "tactical_zones" => Some(Box::new(TacticalZonesEngine::new())),
        "laser_party" => Some(Box::new(LaserPartyEngine::new(seed))),
        _ => None,
    }
}
