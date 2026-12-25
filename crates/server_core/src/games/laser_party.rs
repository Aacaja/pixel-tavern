//! Authoritative 60-Second High-Frequency Survival & Shove Mini-Game:
//! 《断电危机 · 激光派对 (Blackout Laser Party)》 (Spec Section 7.2B).
//! - Dimmed blackout tavern arena with sweeping neon laser beams & lightning strike circles!
//! - Every laser/hazard telegraphs clearly before turning lethal; Fever Time (last 15s) activates
//!   dual high-speed sweeping beams & rapid lightning bursts.
//! - Players earn survival points + shove bonus points; zero rendering dependencies!

use serde_json::Value;

use crate::minigame::{MiniGameEngine, MiniGamePlayerInit, MiniGameTickOutput};
use crate::protocol::MatchStanding;

const MATCH_SECS: f32 = 60.0;
const FEVER_AT: f32 = 15.0;
const ARENA_CENTER_Z: f32 = 0.85;

#[derive(Debug, Clone)]
struct LaserPlayer {
    slot: u8,
    display_name: String,
    base_score: i32,
    x: f32,
    z: f32,
    alive: bool,
    elim_order: u32,
    dodges: u32,
    hits_taken: u32,
    invuln_secs: f32,
}

#[derive(Debug, Clone)]
struct HazardRing {
    id: u32,
    x: f32,
    z: f32,
    radius: f32,
    ttl: f32,
    armed: bool,
}

pub struct LaserPartyEngine {
    players: Vec<LaserPlayer>,
    rng: u64,
    time_left: f32,
    beam_angle: f32,
    beam_speed: f32,
    beam_active: bool,
    beam_telegraph: f32,
    hazards: Vec<HazardRing>,
    next_hazard_id: u32,
    hazard_spawn_cd: f32,
    elim_seq: u32,
    fever: bool,
    finished: bool,
    sync_accum: f32,
}

impl LaserPartyEngine {
    pub fn new(seed: u64) -> Self {
        Self {
            players: Vec::new(),
            rng: seed.wrapping_add(0x9E37_79B9_7F4A_7C15),
            time_left: MATCH_SECS,
            beam_angle: 0.35,
            beam_speed: 0.68,
            beam_active: false,
            beam_telegraph: 1.5,
            hazards: Vec::new(),
            next_hazard_id: 1,
            hazard_spawn_cd: 2.2,
            elim_seq: 0,
            fever: false,
            finished: false,
            sync_accum: 0.0,
        }
    }

    fn next_rand_f32(&mut self) -> f32 {
        let mut x = self.rng;
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.rng = x;
        ((x >> 11) as f32) / ((1u64 << 53) as f32)
    }

    fn point_line_dist(px: f32, pz: f32, angle: f32) -> f32 {
        let dx = px;
        let dz = pz - ARENA_CENTER_Z;
        let nx = -angle.sin();
        let nz = angle.cos();
        (dx * nx + dz * nz).abs()
    }

    fn build_state_json(&self) -> Value {
        let alive: Vec<u8> = self.players.iter().filter(|p| p.alive).map(|p| p.slot).collect();
        let hazards_json: Vec<Value> = self
            .hazards
            .iter()
            .map(|h| {
                serde_json::json!({
                    "id": h.id,
                    "x": (h.x * 100.0).round() / 100.0,
                    "z": (h.z * 100.0).round() / 100.0,
                    "radius": h.radius,
                    "armed": h.armed,
                    "ttl": (h.ttl * 10.0).round() / 10.0,
                })
            })
            .collect();
        serde_json::json!({
            "game_id": "laser_party",
            "time_left": (self.time_left * 10.0).round() / 10.0,
            "fever": self.fever,
            "beam_angle": (self.beam_angle * 1000.0).round() / 1000.0,
            "beam_active": self.beam_active,
            "dual_beam": self.fever,
            "alive_slots": alive,
            "hazards": hazards_json,
        })
    }
}

impl MiniGameEngine for LaserPartyEngine {
    fn game_id(&self) -> &'static str {
        "laser_party"
    }

    fn display_name(&self) -> &'static str {
        "断电危机 · 激光派对"
    }

    fn on_load(&mut self, players: &[MiniGamePlayerInit]) {
        self.players = players
            .iter()
            .enumerate()
            .map(|(idx, p)| {
                let ang = (idx as f32 / players.len().max(1) as f32) * std::f32::consts::TAU;
                LaserPlayer {
                    slot: p.slot,
                    display_name: p.display_name.clone(),
                    base_score: p.total_score,
                    x: ang.cos() * 4.4,
                    z: ARENA_CENTER_Z + ang.sin() * 2.1,
                    alive: true,
                    elim_order: 0,
                    dodges: 0,
                    hits_taken: 0,
                    invuln_secs: 1.5,
                }
            })
            .collect();
        self.time_left = MATCH_SECS;
        self.beam_angle = 0.35;
        self.beam_active = false;
        self.beam_telegraph = 1.5;
        self.hazards.clear();
        self.fever = false;
        self.finished = false;
    }

    fn on_player_pos(&mut self, slot: u8, x: f32, z: f32, _is_dashing: bool) {
        if let Some(p) = self.players.iter_mut().find(|p| p.slot == slot) {
            p.x = x;
            p.z = z;
        }
    }

    fn on_action(&mut self, _slot: u8, _kind: &str, _x: f32, _z: f32) {}

    fn on_tick(&mut self, dt: f32) -> MiniGameTickOutput {
        let mut out = MiniGameTickOutput {
            state_changed: false,
            finished: false,
            hit_flash_slots: Vec::new(),
        };
        if self.finished {
            return out;
        }

        self.time_left = (self.time_left - dt).max(0.0);
        if !self.fever && self.time_left <= FEVER_AT {
            self.fever = true;
            self.beam_speed = 1.24;
        }

        if !self.beam_active {
            self.beam_telegraph -= dt;
            if self.beam_telegraph <= 0.0 {
                self.beam_active = true;
            }
        } else {
            self.beam_angle += self.beam_speed * dt;
        }

        // Spawn lightning floor strike zones
        self.hazard_spawn_cd -= dt;
        if self.hazard_spawn_cd <= 0.0 && self.hazards.len() < (if self.fever { 5 } else { 3 }) {
            self.hazard_spawn_cd = if self.fever { 1.15 } else { 2.05 };
            let hx = -6.2 + self.next_rand_f32() * 12.4;
            let hz = -1.2 + self.next_rand_f32() * 4.2;
            let id = self.next_hazard_id;
            self.next_hazard_id += 1;
            self.hazards.push(HazardRing {
                id,
                x: hx,
                z: hz,
                radius: 1.45,
                ttl: 1.65,
                armed: false,
            });
        }

        let mut detonated = Vec::new();
        for h in &mut self.hazards {
            h.ttl -= dt;
            if !h.armed && h.ttl <= 0.45 {
                h.armed = true;
                detonated.push((h.x, h.z, h.radius));
            }
        }
        self.hazards.retain(|h| h.ttl > 0.0);

        for p in &mut self.players {
            if !p.alive {
                continue;
            }
            if p.invuln_secs > 0.0 {
                p.invuln_secs = (p.invuln_secs - dt).max(0.0);
                continue;
            }

            let mut hit = false;
            if self.beam_active {
                let d1 = Self::point_line_dist(p.x, p.z, self.beam_angle);
                let d2 = if self.fever {
                    Self::point_line_dist(p.x, p.z, self.beam_angle + std::f32::consts::FRAC_PI_2)
                } else {
                    99.0
                };
                if d1 < 0.42 || d2 < 0.42 {
                    hit = true;
                } else if d1 < 1.15 {
                    p.dodges += 1;
                }
            }

            for &(hx, hz, r) in &detonated {
                let dx = p.x - hx;
                let dz = p.z - hz;
                if (dx * dx + dz * dz).sqrt() <= r {
                    hit = true;
                }
            }

            if hit {
                p.hits_taken += 1;
                p.invuln_secs = 1.25;
                out.hit_flash_slots.push(p.slot);
                if p.hits_taken >= 2 {
                    p.alive = false;
                    self.elim_seq += 1;
                    p.elim_order = self.elim_seq;
                }
            }
        }

        let alive_count = self.players.iter().filter(|p| p.alive).count();
        if self.time_left <= 0.0 || (self.players.len() > 1 && alive_count <= 1) {
            self.finished = true;
            out.finished = true;
        }

        self.sync_accum += dt;
        if self.sync_accum >= 0.10 || out.finished {
            self.sync_accum = 0.0;
            out.state_changed = true;
        }
        out
    }

    fn state_json(&self) -> Value {
        self.build_state_json()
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
                    380
                } else {
                    (p.elim_order as i32) * 45
                };
                let graze_pts = ((p.dodges / 5) as i32) * 20;
                let delta = surv_pts + graze_pts;
                let award = if p.alive {
                    "激光舞王"
                } else if p.dodges >= 15 {
                    "擦弹大师"
                } else {
                    "高压触电王"
                };
                MatchStanding {
                    slot: p.slot,
                    display_name: p.display_name.clone(),
                    delta_score: delta,
                    total_score: p.base_score + delta,
                    award: award.into(),
                }
            })
            .collect();

        standings.sort_by(|a, b| b.delta_score.cmp(&a.delta_score).then(a.slot.cmp(&b.slot)));
        let mvp_slot = standings.first().map(|s| s.slot);
        if let Some(top) = standings.first_mut() {
            top.award = "MVP · 断电之王".into();
        }
        (mvp_slot, standings)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn laser_party_sweeps_eliminates_and_awards_survivor_mvp() {
        let mut game = LaserPartyEngine::new(2026);
        game.on_load(&[
            MiniGamePlayerInit { slot: 0, display_name: "Dodger".into(), total_score: 0 },
            MiniGamePlayerInit { slot: 1, display_name: "Static".into(), total_score: 0 },
        ]);
        // Keep player 0 safe at top-right corner, put player 1 right on the emitter center!
        game.on_player_pos(0, 7.6, 3.6, false);
        game.on_player_pos(1, 0.0, ARENA_CENTER_Z, false);
        let mut finished = false;
        for _ in 0..320 {
            let out = game.on_tick(0.05);
            if out.finished {
                finished = true;
                break;
            }
        }
        assert!(finished, "center player hit twice should end 2-player match");
        let (mvp, standings) = game.build_standings();
        assert_eq!(mvp, Some(0), "safe dodging player should win MVP");
        assert!(standings[0].delta_score > standings[1].delta_score);
    }
}
