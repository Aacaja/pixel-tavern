//! Server-authoritative 20 Hz co-op defense. A simulation owns a frozen copy of the
//! active layouts. Nothing in here can spend gold or mutate the campaign inventory.
mod fire;
mod impact;
mod kit;
mod swarm;
#[cfg(test)]
mod tests;

use super::data;
use kit::{Event, Proc, Stats, Turret};
use protocol::{
    FpBattleFrame, FpEnemy, FpFx, FpSeatView, FpTurret, FP_FIELD_H, FP_FIELD_W, FP_TICK_DT,
};
use rand::{rngs::StdRng, seq::IteratorRandom, Rng, SeedableRng};
use std::collections::VecDeque;
use swarm::Enemy;

pub(super) fn preview_combat_stats(seat: &mut FpSeatView) {
    let turret = Turret::new(seat, 0.);
    for (i, item) in seat.deck.iter_mut().enumerate() {
        let a = turret.firing_stats(i);
        if a.weapon() || a.poison > 0 || a.fire > 0 || a.cd>0 {
            item.ultimate = Some(protocol::FpUltimate {
                damage: if a.weapon() {
                    a.damage + turret.bonus
                } else {
                    a.effect_damage
                },
                poison: if a.poison > 0 {
                    a.poison + turret.poison
                } else {
                    0
                },
                shots: a.shots,
                fire: if a.fire > 0 { a.fire + turret.fire } else { 0 },
                cooldown: a.cd as f32 / 20.,
            });
        }
    }
}

#[derive(Debug, Clone, Copy)]
struct Shot {
    u: usize,
    card: usize,
    spec: Stats,
    round: i32,
    // Automatic shots lock on at release, transferring to the nearest survivor
    // on target death. Manual projectiles always use a swept ray instead.
    target: Option<usize>,
    ray: Option<(f32, f32)>,
    start: i32,
    due: i32,
    roll: i32,
    flight: Flight,
}

#[derive(Debug, Clone, Copy)]
enum Flight {
    Main,
    Return { crit: bool },
    // A wave has at most 72 persistent indices. No target can be struck twice.
    Bounce { crit: bool, visited: u128 },
}

#[derive(Debug, Clone, Copy)]
struct Volley {
    u: usize,
    card: usize,
    round: i32,
    target: Option<usize>,
    due: i32,
    count: i32,
}

#[derive(Debug)]
struct PoisonZone {
    x: f32,
    y: f32,
    radius: f32,
    owner: usize,
    card: usize,
    created: i32,
}
pub struct BattleSim {
    rng: StdRng,
    wall: i32,
    shield:i32,
    hunts:Vec<bool>,
    tick: i32,
    practice: bool,
    elite: Option<u8>,
    players: Vec<Turret>,
    mobs: Vec<Enemy>,
    alive: Vec<usize>,
    zones: Vec<PoisonZone>,
    volleys: Vec<Volley>,
    shots: Vec<Shot>,
    effects: Vec<FpFx>,
    damage_history: [[u32; 4]; 60],
    fx_budget: [[u8; 3]; 4],
}

impl BattleSim {
    pub fn new(day: u8, wall: i32, seats: &[FpSeatView], seed: u64) -> Self {
        Self::at_level(day, wall, seats, seed, 0)
    }

    pub fn at_level(day: u8, wall: i32, seats: &[FpSeatView], seed: u64, level: u8) -> Self {
        // Keep the day seed independent of the number of random decisions made
        // by players earlier in the run.
        let mut rng = StdRng::seed_from_u64(seed ^ (u64::from(day) << 48));
        let count = seats.len().clamp(1, 4);
        let hunters:Vec<_>=seats.iter().enumerate().filter(|(_,s)|s.hunt && day!=0).map(|(i,_)|i).collect();
        let mut mobs=if hunters.is_empty(){swarm::spawn(day,count,seed,level,&mut rng)}else{swarm::spawn_with_hunts(day,count,seed,level,&mut rng,&hunters)};
        if seats.iter().any(|s|s.oil_start){for m in &mut mobs{m.oil=40;m.viscosity=20;}}
        let players = seats
            .iter()
            .take(count)
            .enumerate()
            .map(|(i, seat)| {
                let mut p = Turret::new(seat, FP_FIELD_H * (i as f32 + 0.5) / count as f32);
                p.manual = day == 0;
                p
            })
            .collect();
        Self {
            rng,
            wall,shield:seats.iter().map(|s|s.shield).sum(),hunts:vec![false;count],
            tick: 0,
            practice: day == 0,
            elite: None,
            players,
            mobs,
            alive: Vec::new(),
            zones: Vec::new(),
            volleys: Vec::new(),
            shots: Vec::new(),
            effects: Vec::new(),
            damage_history: [[0; 4]; 60],
            fx_budget: [[0; 3]; 4],
        }
    }

    pub fn aim(&mut self, seat: u8, active: bool, x: f32, y: f32) {
        let Some(p) = self.players.get_mut(seat as usize) else {
            return;
        };
        if !x.is_finite() || !y.is_finite() {
            return;
        }
        p.manual = active;
        if active {
            p.aim = (x.clamp(0.05, FP_FIELD_W), y.clamp(0., FP_FIELD_H));
            p.focus = None;
        }
    }

    pub fn focus(&mut self, seat: u8, id: Option<u32>) {
        let Some(p) = self.players.get_mut(seat as usize) else {
            return;
        };
        p.focus = id
            .and_then(|n| n.checked_sub(1))
            .map(|i| i as usize)
            .filter(|&i| self.mobs.get(i).is_some_and(Enemy::live));
        p.manual = false;
    }

    pub fn elite_killed(&self) -> Option<u8> {
        self.elite
    }

    /// A late-game barrage should not hide the other three turrets, impacts,
    /// monster abilities or breaches. This budget never limits simulated hits.
    fn emit(&mut self, fx: FpFx) {
        let category = match fx.kind {
            0 => Some(0),
            1..=3 => Some(1),
            8 | 9 => Some(2),
            _ => None,
        };
        if let Some(k) = category {
            let left = &mut self.fx_budget[fx.seat as usize][k];
            if *left == 0 {
                return;
            }
            *left -= 1;
        }
        self.effects.push(fx);
    }

    fn fx_at(&mut self, u: usize, weapon: u8, kind: u8, i: usize, value: i32, crit: bool) {
        let m = &self.mobs[i];
        self.emit(FpFx {
            seat: u as u8,
            weapon,
            kind,
            x: m.x,
            y: m.y,
            target: Some((i + 1) as u32),
            value,
            crit,
        });
    }

    fn near(&self, i: usize, r: f32) -> Vec<usize> {
        let center = &self.mobs[i];
        let mut targets: Vec<_> = self
            .alive
            .iter()
            .copied()
            .filter(|&j| self.mobs[j].live() && center.dist2(&self.mobs[j]) <= r * r)
            .collect();
        targets.sort_unstable_by(|&a, &b| {
            center
                .dist2(&self.mobs[a])
                .total_cmp(&center.dist2(&self.mobs[b]))
                .then(a.cmp(&b))
        });
        targets
    }

    fn hurt(&mut self, u: usize, weapon: u8, i: usize, damage: i32, kind: u8, crit: bool) {
        if !self.mobs[i].live() || damage <= 0 {
            return;
        }
        let damage=if self.mobs[i].freeze>self.tick && self.players[u].skills.has("K18"){damage.saturating_mul(3)}else{damage};
        let amount = damage.min(self.mobs[i].hp);
        self.players[u].damage += amount;
        self.mobs[i].hp -= amount;
        self.fx_at(u, weapon, kind, i, amount, crit);
        if self.mobs[i].live() {
            return;
        }
        self.fx_at(u, weapon, 6, i, 0, false);
        self.players[u].kills += 1;
        if let Some(owner)=self.mobs[i].hunter{self.hunts[owner]=true;}
        else if self.mobs[i].elite {self.elite=Some(self.mobs[i].kind);}
        for p in &mut self.players{
            if p.focus==Some(i){p.focus=None;}
            p.event(Event::Kill,self.tick);
        }
        if self.players.iter().any(|p|p.skills.has("K14")){
            let poison=self.mobs[i].poison;
            for j in self.near(i,3.5).into_iter().take(3){
                for (value,n) in self.mobs[j].poison.iter_mut().zip(poison){*value=(*value+n).min(10_000_000);}
            }
        }
    }

    pub fn step(&mut self) -> FpBattleFrame {
        let n = self.players.len().max(1) as u8;
        self.fx_budget = [[48 / n, 56 / n, 24 / n]; 4];
        self.advance_swarm();
        if self.wall > 0 {
            self.tick_zones();
            self.damage_over_time();
            self.advance_turrets();
            self.advance_shots();
        }
        let t = self.tick;
        let enemies: Vec<_> = self
            .mobs
            .iter()
            .enumerate()
            .filter(|(_, m)| m.live())
            .map(|(i, m)| {
                let mut snap = m.snap(i, t);
                if m.guard
                    .is_some_and(|j| !self.mobs[j].live() || self.mobs[j].freeze > t)
                {
                    snap.guard = None;
                }
                snap
            })
            .collect();
        let done = self.wall <= 0
            || if self.practice {
                t >= 600
            } else {
                enemies.is_empty()
            };
        // Simulated time keeps all clients in agreement, including late spectators.
        let window = &mut self.damage_history[t as usize % 60];
        let previous = *window;
        let elapsed = t.clamp(1, 60) as u32;
        for (slot, p) in window.iter_mut().zip(&self.players) {
            *slot = p.damage as u32;
        }
        let turrets = self
            .players
            .iter()
            .enumerate()
            .map(|(u, p)| FpTurret {
                seat:u as u8, beam:p.beam,hits:p.hits,hastes:p.weapon_hastes,
                toxins:(0..p.deck.len()).map(|i|{let n=p.firing_stats(i).poison;if n>0{n+p.poison}else{0}}).collect(),
                x: p.aim.0,
                y: p.aim.1,
                manual: p.manual,
                focus: p.focus.map(|j| (j + 1) as u32),
                progress: p
                    .deck
                    .iter()
                    .map(|c| {
                        if c.spec.cd > 0 {
                            return c.loaded as f32 / c.spec.cd as f32;
                        }
                        if c.spec.id == 39 {
                            return p.rod_sources.count_ones() as f32 / 3.;
                        }
                        let threshold = match c.spec.id {
                            8 => {
                                if c.spec.q == 2 {
                                    12
                                } else {
                                    8
                                }
                            }
                            17 => [0, 6, 4, 3][c.spec.q as usize],
                            37 => 3,
                            46 => 5 - c.spec.q,
                            _ => 0,
                        };
                        if threshold > 0 {
                            c.counter as f32 / threshold as f32
                        } else if t - c.last < 4 {
                            1.
                        } else {
                            0.
                        }
                    })
                    .collect(),
                haste: p.deck.iter().map(|c| c.haste > 0).collect(),
                damage: p.damage as u32,
                dps: ((p.damage as u32 - previous[u]) * 20 + elapsed / 2) / elapsed,
                shots: p.shots as u32,
                kills: p.kills,
                reactions: p.reactions as u32,
            })
            .collect();
        self.tick += 1;
        FpBattleFrame {
            shield:self.shield,hunts:self.hunts.clone(),
            poison_zones: self.zones.iter().map(|z| [z.x, z.y, z.radius]).collect(),
            time: t as f32 * FP_TICK_DT,
            wall: self.wall,
            enemies,
            fx: std::mem::take(&mut self.effects),
            turrets,
            done,
        }
    }
}
