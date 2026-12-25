//! Authoritative 60-Second High-Frequency Mini-Game: 《高压霓虹炸弹 (High-Voltage Neon Bomb)》
//! Implements `MiniGameEngine` (Spec Section 7.2B):
//! - 10 players, 1-2 live ticking neon bombs, dash-pass collision tagging with 0.65s immunity.
//! - Last 15s triggers FEVER BLACKOUT: lights cut out, safe neon ring shrinks, fuses burn faster.
//! - Emits crisp scores, clutch-pass bonuses, and fun party awards (MVP / 极限甩锅手 / 倒霉蛋).

use serde::Serialize;
use serde_json::Value;

use crate::minigame::{MiniGameEngine, MiniGamePlayerInit, MiniGameTickOutput};
use crate::protocol::MatchStanding;

const MATCH_DURATION_SECS: f32 = 60.0;
const FEVER_THRESHOLD_SECS: f32 = 15.0;
const PASS_RADIUS: f32 = 1.28;
const PASS_IMMUNITY_SECS: f32 = 0.65;

#[derive(Debug, Clone, Serialize)]
struct BombInstance {
    bomb_id: u8,
    holder_slot: u8,
    fuse_secs: f32,
    max_fuse_secs: f32,
    pass_cd: f32,
}

#[derive(Debug, Clone)]
struct BombPlayer {
    slot: u8,
    display_name: String,
    base_score: i32,
    x: f32,
    z: f32,
    alive: bool,
    elim_order: u8,
    passes_made: u32,
    clutch_passes: u32,
}

pub struct NeonBombEngine {
    players: Vec<BombPlayer>,
    bombs: Vec<BombInstance>,
    time_left: f32,
    fever: bool,
    safe_radius: f32,
    elim_counter: u8,
    finished: bool,
    rng_state: u64,
    sync_accum: f32,
    last_explosion_slot: Option<u8>,
}

impl NeonBombEngine {
    pub fn new(seed: u64) -> Self {
        Self {
            players: Vec::new(),
            bombs: Vec::new(),
            time_left: MATCH_DURATION_SECS,
            fever: false,
            safe_radius: 8.4,
            elim_counter: 0,
            finished: false,
            rng_state: seed.max(1),
            sync_accum: 0.0,
            last_explosion_slot: None,
        }
    }

    fn next_rand(&mut self) -> usize {
        self.rng_state = self
            .rng_state
            .wrapping_mul(6364136223846793005)
            .wrapping_add(1442695040888963407);
        (self.rng_state >> 33) as usize
    }

    fn alive_slots(&self) -> Vec<u8> {
        self.players
            .iter()
            .filter(|p| p.alive)
            .map(|p| p.slot)
            .collect()
    }

    fn desired_bomb_count(&self) -> usize {
        let alive = self.players.iter().filter(|p| p.alive).count();
        if alive <= 1 {
            0
        } else if alive >= 5 {
            2
        } else {
            1
        }
    }

    fn assign_bombs(&mut self) {
        let target = self.desired_bomb_count();
        let fuse = if self.fever { 6.5 } else { 9.0 };
        while self.bombs.len() < target {
            let candidates: Vec<u8> = self
                .players
                .iter()
                .filter(|p| p.alive && !self.bombs.iter().any(|b| b.holder_slot == p.slot))
                .map(|p| p.slot)
                .collect();
            if candidates.is_empty() {
                break;
            }
            let pick = candidates[self.next_rand() % candidates.len()];
            let id = (self.bombs.len() as u8) + 1;
            self.bombs.push(BombInstance {
                bomb_id: id,
                holder_slot: pick,
                fuse_secs: fuse,
                max_fuse_secs: fuse,
                pass_cd: 0.5,
            });
        }
    }
}

impl MiniGameEngine for NeonBombEngine {
    fn game_id(&self) -> &'static str {
        "neon_bomb"
    }

    fn display_name(&self) -> &'static str {
        "高压霓虹炸弹"
    }

    fn on_load(&mut self, players: &[MiniGamePlayerInit]) {
        self.players.clear();
        self.bombs.clear();
        self.time_left = MATCH_DURATION_SECS;
        self.fever = false;
        self.safe_radius = 8.4;
        self.elim_counter = 0;
        self.finished = false;
        self.last_explosion_slot = None;

        for (i, p) in players.iter().enumerate() {
            let angle = (i as f32 / players.len().max(1) as f32) * std::f32::consts::TAU;
            self.players.push(BombPlayer {
                slot: p.slot,
                display_name: p.display_name.clone(),
                base_score: p.total_score,
                x: angle.cos() * 3.4,
                z: 0.75 + angle.sin() * 2.0,
                alive: true,
                elim_order: 0,
                passes_made: 0,
                clutch_passes: 0,
            });
        }
        self.assign_bombs();
    }

    fn on_player_pos(&mut self, slot: u8, x: f32, z: f32, _is_dashing: bool) {
        if let Some(p) = self.players.iter_mut().find(|p| p.slot == slot) {
            p.x = x;
            p.z = z;
        }
    }

    fn on_action(&mut self, slot: u8, kind: &str, _x: f32, _z: f32) {
        if kind == "force_end" && !self.finished {
            self.finished = true;
            return;
        }
        // Optional manual dash-pass trigger check
        if kind == "pass_pulse" {
            if let Some(b_idx) = self
                .bombs
                .iter()
                .position(|b| b.holder_slot == slot && b.pass_cd <= 0.0)
            {
                let (hx, hz) = match self.players.iter().find(|p| p.slot == slot) {
                    Some(p) => (p.x, p.z),
                    None => return,
                };
                let target_slot = self
                    .players
                    .iter()
                    .filter(|p| {
                        p.alive
                            && p.slot != slot
                            && !self.bombs.iter().any(|b| b.holder_slot == p.slot)
                    })
                    .min_by(|a, b| {
                        let da = (a.x - hx).hypot(a.z - hz);
                        let db = (b.x - hx).hypot(b.z - hz);
                        da.partial_cmp(&db).unwrap_or(std::cmp::Ordering::Equal)
                    })
                    .filter(|p| (p.x - hx).hypot(p.z - hz) <= PASS_RADIUS * 1.25)
                    .map(|p| p.slot);

                if let Some(ts) = target_slot {
                    let clutch = self.bombs[b_idx].fuse_secs <= 2.2;
                    self.bombs[b_idx].holder_slot = ts;
                    self.bombs[b_idx].pass_cd = PASS_IMMUNITY_SECS;
                    if let Some(prev) = self.players.iter_mut().find(|p| p.slot == slot) {
                        prev.passes_made += 1;
                        if clutch {
                            prev.clutch_passes += 1;
                        }
                    }
                }
            }
        }
    }

    fn on_tick(&mut self, dt_secs: f32) -> MiniGameTickOutput {
        let mut hit_flash_slots = Vec::new();
        let mut important_change = false;
        self.last_explosion_slot = None;

        if self.finished {
            return MiniGameTickOutput {
                state_changed: false,
                finished: true,
                hit_flash_slots,
            };
        }

        self.time_left = (self.time_left - dt_secs).max(0.0);
        if !self.fever && self.time_left <= FEVER_THRESHOLD_SECS {
            self.fever = true;
            important_change = true;
        }
        if self.fever {
            let t = 1.0 - (self.time_left / FEVER_THRESHOLD_SECS);
            self.safe_radius = 8.4 - t * 4.6; // Shrinks smoothly to 3.8m blackout circle!
        }

        // 1. Check proximity bomb passes between alive players
        let bomb_count = self.bombs.len();
        for bi in 0..bomb_count {
            if self.bombs[bi].pass_cd > 0.0 {
                self.bombs[bi].pass_cd = (self.bombs[bi].pass_cd - dt_secs).max(0.0);
                continue;
            }
            let holder = self.bombs[bi].holder_slot;
            let Some((hx, hz)) = self
                .players
                .iter()
                .find(|p| p.slot == holder && p.alive)
                .map(|p| (p.x, p.z))
            else {
                continue;
            };

            let receiver = self
                .players
                .iter()
                .find(|p| {
                    p.alive
                        && p.slot != holder
                        && !self.bombs.iter().any(|b| b.holder_slot == p.slot)
                        && (p.x - hx).hypot(p.z - hz) <= PASS_RADIUS
                })
                .map(|p| p.slot);

            if let Some(rec) = receiver {
                let clutch = self.bombs[bi].fuse_secs <= 2.2;
                self.bombs[bi].holder_slot = rec;
                self.bombs[bi].pass_cd = PASS_IMMUNITY_SECS;
                if let Some(prev) = self.players.iter_mut().find(|p| p.slot == holder) {
                    prev.passes_made += 1;
                    if clutch {
                        prev.clutch_passes += 1;
                    }
                }
                hit_flash_slots.push(rec);
                important_change = true;
            }
        }

        // 2. Burn fuses & handle detonations!
        let mut exploded_indices = Vec::new();
        for (i, b) in self.bombs.iter_mut().enumerate() {
            b.fuse_secs = (b.fuse_secs - dt_secs).max(0.0);
            if b.fuse_secs <= 0.0 {
                exploded_indices.push(i);
            }
        }
        for &idx in exploded_indices.iter().rev() {
            let b = self.bombs.remove(idx);
            self.elim_counter += 1;
            if let Some(victim) = self.players.iter_mut().find(|p| p.slot == b.holder_slot) {
                victim.alive = false;
                victim.elim_order = self.elim_counter;
            }
            self.last_explosion_slot = Some(b.holder_slot);
            hit_flash_slots.push(b.holder_slot);
            important_change = true;
        }

        // Re-arm bombs on remaining survivors if needed
        let alive_now = self.alive_slots().len();
        if self.time_left <= 0.0 || (self.players.len() > 1 && alive_now <= 1) || alive_now == 0 {
            self.finished = true;
            important_change = true;
        } else if !exploded_indices.is_empty() {
            self.assign_bombs();
        }

        self.sync_accum += dt_secs;
        let periodic = self.sync_accum >= 0.2; // 5Hz state sync + instant event sync
        if periodic {
            self.sync_accum = 0.0;
        }

        MiniGameTickOutput {
            state_changed: important_change || periodic,
            finished: self.finished,
            hit_flash_slots,
        }
    }

    fn state_json(&self) -> Value {
        let alive_slots = self.alive_slots();
        serde_json::json!({
            "game_id": self.game_id(),
            "display_name": self.display_name(),
            "time_left": (self.time_left * 10.0).round() / 10.0,
            "fever": self.fever,
            "safe_radius": (self.safe_radius * 100.0).round() / 100.0,
            "alive_slots": alive_slots,
            "bombs": self.bombs,
            "last_explosion_slot": self.last_explosion_slot,
            "finished": self.finished,
        })
    }

    fn is_finished(&self) -> bool {
        self.finished
    }

    fn build_standings(&self) -> (Option<u8>, Vec<MatchStanding>) {
        let mut standings: Vec<MatchStanding> = self
            .players
            .iter()
            .map(|p| {
                let surv_pts = if p.alive {
                    300
                } else {
                    (p.elim_order as i32) * 35
                };
                let pass_pts = (p.passes_made as i32) * 25 + (p.clutch_passes as i32) * 80;
                let delta = surv_pts + pass_pts;
                let award = if p.alive {
                    "绝境幸存者".to_string()
                } else if p.clutch_passes >= 1 {
                    "极限甩锅手".to_string()
                } else if p.elim_order == 1 {
                    "首爆倒霉蛋".to_string()
                } else {
                    "霓虹跑者".to_string()
                };
                MatchStanding {
                    slot: p.slot,
                    display_name: p.display_name.clone(),
                    delta_score: delta,
                    total_score: p.base_score + delta,
                    award,
                }
            })
            .collect();

        standings.sort_by(|a, b| b.delta_score.cmp(&a.delta_score));
        let mvp_slot = standings.first().map(|s| s.slot);
        if let Some(first) = standings.first_mut() {
            first.award = "MVP · 拆弹王".to_string();
        }
        (mvp_slot, standings)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn neon_bomb_passes_detonates_and_triggers_fever() {
        let mut eng = NeonBombEngine::new(42);
        let init = vec![
            MiniGamePlayerInit { slot: 0, display_name: "A".into(), total_score: 0 },
            MiniGamePlayerInit { slot: 1, display_name: "B".into(), total_score: 0 },
            MiniGamePlayerInit { slot: 2, display_name: "C".into(), total_score: 0 },
        ];
        eng.on_load(&init);
        assert_eq!(eng.bombs.len(), 1);
        let initial_holder = eng.bombs[0].holder_slot;
        let other = (initial_holder + 1) % 3;

        // Clear pass_cd then move carrier onto `other` -> bomb passes!
        eng.on_tick(0.6);
        eng.on_player_pos(initial_holder, 1.0, 1.0, true);
        eng.on_player_pos(other, 1.4, 1.0, false);
        let out = eng.on_tick(0.05);
        assert!(out.hit_flash_slots.contains(&other));
        assert_eq!(eng.bombs[0].holder_slot, other);

        // Move `other` away so they cannot pass the bomb back before detonation!
        eng.on_player_pos(other, -6.0, 0.0, false);

        // Advance until detonation eliminates `other`
        let mut exploded = false;
        for _ in 0..200 {
            let st = eng.on_tick(0.05);
            if st.hit_flash_slots.contains(&other) && !eng.players[other as usize].alive {
                exploded = true;
                break;
            }
        }
        assert!(exploded, "expected bomb detonation to eliminate holder");

        // Advance into Fever blackout & finish
        for _ in 0..1200 {
            if eng.is_finished() {
                break;
            }
            eng.on_tick(0.05);
        }
        assert!(eng.is_finished());
        let (mvp, standings) = eng.build_standings();
        assert!(mvp.is_some());
        assert_eq!(standings.len(), 3);
    }
}
