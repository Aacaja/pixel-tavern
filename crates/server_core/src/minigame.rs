//! Authoritative Server-Side Mini-Game Lifecycle Trait (Spec Section 7.1).
//! Mirrors client `IMiniGameLifecycle` so any 45-90s high-frequency party game plugs
//! into `ServerCore` with zero coupling to lobby internals or transport APIs.

use serde_json::Value;

use crate::protocol::MatchStanding;

#[derive(Debug, Clone)]
pub struct MiniGamePlayerInit {
    pub slot: u8,
    pub display_name: String,
    pub total_score: i32,
}

#[derive(Debug, Clone)]
pub struct MiniGameTickOutput {
    pub state_changed: bool,
    pub finished: bool,
    pub hit_flash_slots: Vec<u8>,
}

pub trait MiniGameEngine: Send + Sync {
    fn game_id(&self) -> &'static str;
    fn display_name(&self) -> &'static str;
    fn on_load(&mut self, players: &[MiniGamePlayerInit]);
    fn on_player_pos(&mut self, slot: u8, x: f32, z: f32, is_dashing: bool);
    fn on_action(&mut self, slot: u8, kind: &str, x: f32, z: f32);
    fn on_tick(&mut self, dt_secs: f32) -> MiniGameTickOutput;
    fn state_json(&self) -> Value;
    fn is_finished(&self) -> bool;
    fn build_standings(&self) -> (Option<u8>, Vec<MatchStanding>);
}
