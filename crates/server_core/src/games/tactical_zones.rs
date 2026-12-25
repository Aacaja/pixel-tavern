//! Authoritative 60-Second Light-Tactics Mini-Game: 《10 秒极速博弈站位 (Tactical Zone Bluff)》
//! Implements `MiniGameEngine` (Spec Section 7.2B "高频轻兵法"):
//! - 5 rounds x 10s (Round 5 is FEVER 2x points!).
//! - 3 glowing tactical zones:
//!     * VAULT (Left, x < -2.4): Splits 900 pts if <= 2 players enter; >= 3 trips alarm -> 0 pts!
//!     * SAFE  (Center, |x| <= 2.4): Guaranteed steady +120 pts each.
//!     * RAID  (Right, x > 2.4): Steals +260 pts each if Vault was NOT tripped & had >= 1 player; else 0!

use serde_json::Value;

use crate::minigame::{MiniGameEngine, MiniGamePlayerInit, MiniGameTickOutput};
use crate::protocol::MatchStanding;

const TOTAL_ROUNDS: u8 = 5;
const ROUND_SECS: f32 = 10.0;

#[derive(Debug, Clone)]
struct ZonePlayer {
    slot: u8,
    display_name: String,
    base_score: i32,
    round_score: i32,
    x: f32,
    z: f32,
    heists_won: u32,
    alarms_tripped: u32,
}

pub struct TacticalZonesEngine {
    players: Vec<ZonePlayer>,
    round: u8,
    round_time_left: f32,
    last_summary: String,
    finished: bool,
    sync_accum: f32,
}

impl TacticalZonesEngine {
    pub fn new() -> Self {
        Self {
            players: Vec::new(),
            round: 1,
            round_time_left: ROUND_SECS,
            last_summary: "第 1 回合 · 选好你的站位！".into(),
            finished: false,
            sync_accum: 0.0,
        }
    }

    fn zone_of(x: f32) -> u8 {
        if x < -2.4 {
            0 // VAULT
        } else if x > 2.4 {
            2 // RAID
        } else {
            1 // SAFE
        }
    }

    fn resolve_round(&mut self) -> Vec<u8> {
        let mut vault_slots = Vec::new();
        let mut safe_slots = Vec::new();
        let mut raid_slots = Vec::new();
        for p in &self.players {
            match Self::zone_of(p.x) {
                0 => vault_slots.push(p.slot),
                2 => raid_slots.push(p.slot),
                _ => safe_slots.push(p.slot),
            }
        }

        let mult = if self.round == TOTAL_ROUNDS { 2 } else { 1 };
        let mut flash_slots = Vec::new();
        let vault_tripped = vault_slots.len() >= 3;
        let vault_open = !vault_slots.is_empty() && !vault_tripped;

        if vault_tripped {
            for &s in &vault_slots {
                flash_slots.push(s);
                if let Some(p) = self.players.iter_mut().find(|p| p.slot == s) {
                    p.alarms_tripped += 1;
                }
            }
            self.last_summary = format!("🚨 金库超载 ({}人) 触发警报！金库与劫掠全员 0 分！", vault_slots.len());
        } else if vault_open {
            let share = (900 / vault_slots.len() as i32) * mult;
            for &s in &vault_slots {
                if let Some(p) = self.players.iter_mut().find(|p| p.slot == s) {
                    p.round_score += share;
                    p.heists_won += 1;
                }
            }
            if !raid_slots.is_empty() {
                let raid_pts = 260 * mult;
                for &s in &raid_slots {
                    flash_slots.push(s);
                    if let Some(p) = self.players.iter_mut().find(|p| p.slot == s) {
                        p.round_score += raid_pts;
                        p.heists_won += 1;
                    }
                }
                self.last_summary = format!("💰 金库各得 +{share}，{} 名突袭者顺手劫走 +{raid_pts}！", raid_slots.len());
            } else {
                self.last_summary = format!("💎 金库大丰收！{} 人瓜分每人 +{share}！", vault_slots.len());
            }
        } else {
            self.last_summary = "🛡 无人敢进金库！稳健区全员保底得分，劫掠扑空！".into();
        }

        let safe_pts = 120 * mult;
        for &s in &safe_slots {
            if let Some(p) = self.players.iter_mut().find(|p| p.slot == s) {
                p.round_score += safe_pts;
            }
        }
        flash_slots
    }
}

impl MiniGameEngine for TacticalZonesEngine {
    fn game_id(&self) -> &'static str {
        "tactical_zones"
    }

    fn display_name(&self) -> &'static str {
        "10 秒极速博弈站位"
    }

    fn on_load(&mut self, players: &[MiniGamePlayerInit]) {
        self.players = players
            .iter()
            .map(|p| ZonePlayer {
                slot: p.slot,
                display_name: p.display_name.clone(),
                base_score: p.total_score,
                round_score: 0,
                x: 0.0,
                z: 0.75,
                heists_won: 0,
                alarms_tripped: 0,
            })
            .collect();
        self.round = 1;
        self.round_time_left = ROUND_SECS;
        self.finished = false;
        self.last_summary = "第 1 回合 · 选好你的站位！".into();
    }

    fn on_player_pos(&mut self, slot: u8, x: f32, z: f32, _is_dashing: bool) {
        if let Some(p) = self.players.iter_mut().find(|p| p.slot == slot) {
            p.x = x;
            p.z = z;
        }
    }

    fn on_action(&mut self, _slot: u8, kind: &str, _x: f32, _z: f32) {
        if kind == "force_end" {
            self.finished = true;
        }
    }

    fn on_tick(&mut self, dt_secs: f32) -> MiniGameTickOutput {
        if self.finished {
            return MiniGameTickOutput {
                state_changed: false,
                finished: true,
                hit_flash_slots: Vec::new(),
            };
        }

        self.round_time_left = (self.round_time_left - dt_secs).max(0.0);
        let mut important = false;
        let mut flashes = Vec::new();

        if self.round_time_left <= 0.0 {
            flashes = self.resolve_round();
            important = true;
            if self.round >= TOTAL_ROUNDS {
                self.finished = true;
            } else {
                self.round += 1;
                self.round_time_left = ROUND_SECS;
            }
        }

        self.sync_accum += dt_secs;
        let periodic = self.sync_accum >= 0.2;
        if periodic {
            self.sync_accum = 0.0;
        }

        MiniGameTickOutput {
            state_changed: important || periodic,
            finished: self.finished,
            hit_flash_slots: flashes,
        }
    }

    fn state_json(&self) -> Value {
        let mut counts = [0u8; 3];
        for p in &self.players {
            counts[Self::zone_of(p.x) as usize] += 1;
        }
        serde_json::json!({
            "game_id": self.game_id(),
            "display_name": self.display_name(),
            "round": self.round,
            "total_rounds": TOTAL_ROUNDS,
            "time_left": (self.round_time_left * 10.0).round() / 10.0,
            "fever": self.round == TOTAL_ROUNDS,
            "zone_counts": counts,
            "summary": self.last_summary,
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
                let award = if p.heists_won >= 2 {
                    "华尔街大鳄".into()
                } else if p.alarms_tripped >= 2 {
                    "警报磁铁".into()
                } else {
                    "稳健博弈手".into()
                };
                MatchStanding {
                    slot: p.slot,
                    display_name: p.display_name.clone(),
                    delta_score: p.round_score,
                    total_score: p.base_score + p.round_score,
                    award,
                }
            })
            .collect();
        standings.sort_by(|a, b| b.delta_score.cmp(&a.delta_score));
        let mvp = standings.first().map(|s| s.slot);
        if let Some(first) = standings.first_mut() {
            first.award = "MVP · 轻兵法大师".into();
        }
        (mvp, standings)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tactical_zones_vault_alarm_and_raid_payout() {
        let mut eng = TacticalZonesEngine::new();
        let init = vec![
            MiniGamePlayerInit { slot: 0, display_name: "A".into(), total_score: 0 },
            MiniGamePlayerInit { slot: 1, display_name: "B".into(), total_score: 0 },
            MiniGamePlayerInit { slot: 2, display_name: "C".into(), total_score: 0 },
            MiniGamePlayerInit { slot: 3, display_name: "D".into(), total_score: 0 },
        ];
        eng.on_load(&init);

        // Round 1: 1 in Vault (slot 0), 1 in Safe (slot 1), 1 in Raid (slot 2), 1 in Vault (slot 3) -> Vault open (2<=2)!
        eng.on_player_pos(0, -5.0, 0.0, false);
        eng.on_player_pos(1,  0.0, 0.0, false);
        eng.on_player_pos(2,  5.0, 0.0, false);
        eng.on_player_pos(3, -4.0, 0.0, false);
        eng.on_tick(10.0);
        assert_eq!(eng.players[0].round_score, 450);
        assert_eq!(eng.players[1].round_score, 120);
        assert_eq!(eng.players[2].round_score, 260);

        // Round 2: 3 in Vault -> alarm trips!
        eng.on_player_pos(2, -4.5, 0.0, false);
        let out = eng.on_tick(10.0);
        assert_eq!(out.hit_flash_slots.len(), 3);
        assert_eq!(eng.players[0].round_score, 450); // No vault gain when alarm tripped!
    }
}
