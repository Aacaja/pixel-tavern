pub mod neon_bomb;

use crate::minigame::MiniGameEngine;
use crate::games::neon_bomb::NeonBombEngine;

pub fn create_minigame(game_id: &str, seed: u64) -> Option<Box<dyn MiniGameEngine>> {
    match game_id {
        "neon_bomb" => Some(Box::new(NeonBombEngine::new(seed))),
        _ => None,
    }
}
