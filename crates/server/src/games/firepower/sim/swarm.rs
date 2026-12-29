//! The full wave enters at t=0. Entity indices are stable, even after a kill or a breach.
use super::*;

// Worker, guard, healer, drummer, ram, bull, turtle, queen, colossus.
const TRAVEL_SECONDS: [f32; 9] = [15., 18., 16., 15., 8., 30., 42., 40., 50.];
const BREACH: [i32; 9] = [2, 3, 2, 2, 6, 16, 28, 32, 100];

#[derive(Default, Debug)]
pub(super) struct Enemy {
    pub kind: u8,
    pub armor: i32,
    pub hunter: Option<usize>,
    pub alternate: bool,
    pub core_of: Option<usize>,
    pub fracture: i32,
    pub chills: u8,
    pub conductive: i32,
    pub electric_owner: usize,
    pub electric_card: u8,
    pub wet_by: [i32; 4],
    pub oil_owners: u8,
    phase: i32,
    windup: i32,
    next_smash: i32,
    heal_target: Option<usize>,
    medic_armor: i32,
    pub shatter: Option<(usize, i32)>,
    pub x: f32,
    pub y: f32,
    x0: f32,
    y0: f32,
    y1: f32,
    speed: f32,
    pub hp: i32,
    pub max_hp: i32,
    pub incoming: i32,
    pub elite: bool,
    pub guard: Option<usize>,
    pub freeze: i32,
    pub frozen_at: i32,
    pub oil: i32,
    pub viscosity: i32,
    pub wet: i32,
    pub slow: [i32; 7],
    pub no_heal: i32,
    rush: i32,
    clock: i32,
    pub fire: [i32; 4],
    pub poison: [i32; 4],
    pub dots: Vec<Dot>,
}
#[derive(Clone, Copy, Debug)]
pub(super) struct Dot {
    pub owner: usize,
    pub card: Option<usize>,
    pub poison: bool,
    pub layers: i32,
}
impl Enemy {
    pub fn dist2(&self, b: &Self) -> f32 {
        (self.x - b.x).powi(2) + (self.y - b.y).powi(2)
    }
    pub fn live(&self) -> bool {
        self.hp > 0
    }
    pub fn boss(&self) -> bool {
        self.kind >= 5
    }
    pub fn charging(&self) -> bool {
        match self.kind {
            4 => self.x <= 5.,
            5 => !self.alternate && self.x <= 6.,
            8 => !self.alternate && self.hp * 5 <= self.max_hp * 2,
            _ => false,
        }
    }
    pub fn add_dot(&mut self, mut dot: Dot) {
        if !self.live() || dot.layers <= 0 {
            return;
        }
        let total = if dot.poison {
            &mut self.poison[dot.owner]
        } else {
            &mut self.fire[dot.owner]
        };
        dot.layers = dot.layers.min(10_000_000 - *total);
        if dot.layers <= 0 {
            return;
        }
        *total += dot.layers;
        if let Some(old) = self
            .dots
            .iter_mut()
            .find(|d| d.owner == dot.owner && d.card == dot.card && d.poison == dot.poison)
        {
            old.layers += dot.layers;
        } else {
            self.dots.push(dot);
        }
    }

    #[cfg(test)]
    pub fn ignite(&mut self, owner: usize, layers: i32) {
        self.add_dot(Dot {
            owner,
            card: None,
            poison: false,
            layers,
        });
    }

    pub fn slow_by(&mut self, percent: i32, until: i32) {
        let i = (percent.clamp(0, if self.boss() { 30 } else { 60 }) / 10) as usize;
        self.slow[i] = self.slow[i].max(until);
    }
    pub fn slowness(&self, t: i32) -> i32 {
        let n = self
            .slow
            .iter()
            .rposition(|&end| end > t)
            .unwrap_or_default() as i32
            * 10;
        let oil = if self.oil > t { self.viscosity } else { 0 };
        n.max(oil).min(if self.boss() { 30 } else { 60 })
    }
    fn period(&self) -> i32 {
        if self.core_of.is_some() {
            return 60;
        }
        match self.kind {
            2 => 60,
            6 if !self.alternate => 160,
            8 if self.alternate => 120,
            3 => 80,
            7 => 120,
            _ => 0,
        }
    }
    pub fn snap(&self, id: usize, t: i32) -> FpEnemy {
        let flags = (self.oil > t) as u16
            | ((self.wet > t) as u16) << 1
            | ((self.slowness(t) > 0) as u16) << 2
            | ((self.freeze > t) as u16) << 3
            | ((self.rush > t) as u16) << 4
            | (self.charging() as u16) << 5
            | (self.elite as u16) << 6
            | ((self.conductive > t) as u16) << 7
            | (self.alternate as u16) << 8
            | ((self.fracture > t) as u16) << 9
            | (self.core_of.is_some() as u16) << 10;
        FpEnemy {
            id: (id + 1) as u32,
            kind: self.kind,
            armor: self.armor,
            x: self.x,
            y: self.y,
            hp: self.hp,
            max_hp: self.max_hp,
            flags,
            burn: self.fire.iter().sum(),
            poison: self.poison.iter().sum(),
            guard: self.guard.map(|i| (i + 1) as u32),
            heal_target: self.heal_target.map(|i| (i + 1) as u32),
            timer: if self.kind == 4 && self.charging() {
                (self.windup - t).max(0) as f32 * FP_TICK_DT
            } else if self.x <= 0. && self.kind == 8 {
                (self.next_smash - t).max(0) as f32 * FP_TICK_DT
            } else {
                (self.period() - self.clock).max(0) as f32 * FP_TICK_DT
            },
        }
    }
}

pub(super) fn spawn(day: u8, count: usize, seed: u64, level: u8, rng: &mut StdRng) -> Vec<Enemy> {
    spawn_with_hunts(day, count, seed, level, rng, &[])
}
pub(super) fn spawn_with_hunts(
    day: u8,
    count: usize,
    seed: u64,
    level: u8,
    rng: &mut StdRng,
    hunters: &[usize],
) -> Vec<Enemy> {
    let mut plan = data::encounter(day, seed, level);
    plan[4] += hunters.len() as u8;
    let life = data::level_hp(day, count, level);
    let mut order = Vec::new();
    // Front armour, rams, interleaved healers/drummers, then the swarm.
    for k in [1, 4] {
        order.extend(std::iter::repeat_n(k, plan[k] as usize));
    }
    for j in 0..plan[2].max(plan[3]) {
        for k in [2, 3] {
            if j < plan[k] {
                order.push(k)
            }
        }
    }
    for k in [0, 5, 6, 7, 8] {
        order.extend(std::iter::repeat_n(k, plan[k] as usize));
    }
    let elite = data::elite(day, seed).and_then(|kind| {
        order
            .iter()
            .enumerate()
            .filter(|(_, k)| **k == kind as usize)
            .skip(if kind == 4 { hunters.len() } else { 0 })
            .map(|(i, _)| i)
            .choose(rng)
    });
    let mut boss_index = 0;
    let mut owners = hunters.iter().copied();
    order
        .into_iter()
        .enumerate()
        .map(|(i, k)| {
            let row = i % 6;
            let col = i / 6;
            let x = if k >= 5 {
                20.
            } else {
                13. + col as f32 * 9. / ((plan.iter().sum::<u8>() as usize).div_ceil(6)) as f32
                    + rng.gen_range(-0.2..0.2)
            };
            let y = if k >= 5 && plan[k] > 1 {
                boss_index += 1;
                if boss_index == 1 {
                    3.5
                } else {
                    8.5
                }
            } else if k >= 5 {
                6.
            } else {
                1. + row as f32 * 2. + rng.gen_range(-0.32..0.32)
            };
            let hp = life[k];
            let hunter = if k == 4 { owners.next() } else { None };
            Enemy {
                hunter,
                alternate: k >= 5 && data::alternate(day, seed),
                armor: data::armor(day, seed)[k],
                kind: k as u8,
                x,
                y,
                x0: x,
                y0: y,
                y1: if k >= 5 {
                    y
                } else {
                    1. + ((row + 2 + col % 3) % 6) as f32 * 2.
                },
                speed: x
                    / (if k == 0 {
                        rng.gen_range(14.0..=16.)
                    } else {
                        TRAVEL_SECONDS[k]
                    })
                    * (1. + 0.01 * f32::from(level)),
                hp,
                max_hp: hp,
                elite: hunter.is_some() || elite == Some(i),
                fracture: -80,
                freeze: -20,
                frozen_at: -20,
                ..Enemy::default()
            }
        })
        .collect()
}

impl BattleSim {
    pub fn practice_targets(&mut self, group: bool, armor: u8) {
        self.mobs = (0..if group { 7 } else { 1 })
            .map(|i| {
                let x = 11. + (i / 3) as f32 * 1.8;
                let y = if group { 4. + (i % 3) as f32 * 2. } else { 6. };
                Enemy {
                    x,
                    x0: x,
                    y,
                    y0: y,
                    y1: y,
                    hp: 50_000_000,
                    max_hp: 50_000_000,
                    armor: i32::from(armor.min(90)),
                    fracture: -80,
                    freeze: -20,
                    frozen_at: -20,
                    ..Enemy::default()
                }
            })
            .collect();
        self.players[0].manual = false;
    }

    fn strike_wall(&mut self, i: usize, cost: i32) {
        let blocked = self.shield.min(cost);
        self.shield -= blocked;
        let lost = self.wall.min(cost - blocked);
        self.wall -= lost;
        let m = &self.mobs[i];
        self.breaches.push(protocol::FpBreach {
            time: self.tick as f32 * FP_TICK_DT,
            kind: m.kind,
            hp: m.hp,
            blocked,
            lost,
            core: m.core_of.is_some(),
        });
        self.fx_at(0, 0, 7, i, cost, false);
    }

    fn summon(&mut self, boss: usize, kind: usize, count: usize) {
        // Stable indices are also used by projectile visit masks.
        let origin = &self.mobs[boss];
        let (x, y) = (origin.x.max(3.), origin.y);
        let core = kind == 0 && origin.kind == 8;
        let hp = if core {
            origin.max_hp / 20
        } else {
            self.life[kind]
        };
        for n in 0..count {
            if self.mobs.len() >= 128 {
                break;
            }
            let y = (y + (n as f32 - (count - 1) as f32 / 2.) * 2.2).clamp(0.6, 11.4);
            self.mobs.push(Enemy {
                kind: kind as u8,
                x,
                y,
                x0: x,
                y0: y,
                y1: y,
                hp,
                max_hp: hp,
                speed: if core { 0. } else { x / TRAVEL_SECONDS[kind] },
                armor: data::ARMOR[kind],
                core_of: core.then_some(boss),
                fracture: -80,
                freeze: -20,
                frozen_at: -20,
                ..Enemy::default()
            });
        }
    }

    fn boss_phase(&mut self, i: usize) {
        let m = &self.mobs[i];
        let percent = (m.hp * 100 + m.max_hp - 1) / m.max_hp;
        let phase = m.phase;
        match (m.kind, m.alternate) {
            (5, true) if phase == 0 && percent <= 50 => {
                self.mobs[i].phase = 1;
                self.summon(i, 4, 2);
            }
            (6, true) => {
                while self.mobs[i].phase < 3 && percent <= 75 - self.mobs[i].phase * 25 {
                    self.mobs[i].phase += 1;
                    self.summon(i, 0, 3);
                }
            }
            (7, false) => {
                let bonus = 5 * self.mobs.iter().filter(|m| m.live() && m.kind == 2).count() as i32;
                let m = &mut self.mobs[i];
                let base = (m.armor - m.medic_armor).max(0);
                m.medic_armor = bonus.min(60);
                m.armor = (base + m.medic_armor).min(80);
                if phase == 0 && percent <= 50 {
                    m.phase = 1;
                    self.summon(i, 3, 2);
                }
            }
            (7, true) if phase == 0 && percent <= 50 => {
                self.mobs[i].phase = 1;
                self.summon(i, 1, 2);
            }
            (8, alt) => {
                if phase == 0 && percent <= 70 {
                    self.mobs[i].phase = 1;
                    self.summon(i, if alt { 4 } else { 0 }, 2);
                }
                if phase < 2 && percent <= 40 {
                    self.mobs[i].phase = 2;
                    if alt {
                        self.summon(i, 4, 3);
                    } else {
                        self.mobs[i].armor = self.mobs[i].armor.min(15);
                    }
                }
            }
            _ => {}
        }
    }

    pub(super) fn advance_swarm(&mut self) {
        let t = self.tick;
        for i in 0..self.mobs.len() {
            let m = &mut self.mobs[i];
            m.guard = None;
            if !m.live() || m.freeze > t || t == 0 {
                continue;
            }
            if let Some((owner, hp)) = (m.fracture <= t).then(|| m.shatter.take()).flatten() {
                let damage = (hp - m.hp) * 3 / 10;
                self.hurt(owner, 0, i, damage, 2, false);
                if !self.mobs[i].live() {
                    continue;
                }
            }
            if self.mobs[i].boss() {
                self.boss_phase(i);
            }
            let m = &mut self.mobs[i];
            m.clock += 1;
            if m.kind == 4 && m.x <= 5. {
                if m.windup == 0 {
                    m.windup = t + 30;
                }
                if t < m.windup {
                    continue;
                }
            }
            if m.kind == 5 && !m.alternate && m.x <= 6. && m.phase == 0 {
                m.phase = if m.hp * 10 <= m.max_hp * 7 { 2 } else { 1 };
            }
            let speed = m.speed
                * (1. - m.slowness(t) as f32 * 0.01)
                * if m.rush > t { 1.5 } else { 1. }
                * if m.charging() { 2. } else { 1. };
            m.x = (m.x - speed * FP_TICK_DT).max(0.);
            if !m.boss() && m.x0 > 0. {
                let f = 1. - m.x / m.x0;
                m.y =
                    m.y0 + (m.y1 - m.y0) * f + (std::f32::consts::TAU * f + m.x0).sin() * 0.25 * f;
            }
            if m.x <= 0. {
                let cost = match m.kind {
                    5 if !m.alternate && m.hp * 10 <= m.max_hp * 3 => 4,
                    5 if !m.alternate && m.phase == 2 => 8,
                    8 if t < m.next_smash => continue,
                    8 => {
                        m.next_smash = t + 40;
                        25
                    }
                    _ => BREACH[m.kind as usize],
                };
                self.strike_wall(i, cost);
                if self.mobs[i].kind != 8 {
                    self.mobs[i].hp = 0;
                }
                if self.wall == 0 {
                    return;
                }
            }
        }

        self.alive.clear();
        self.alive
            .extend((0..self.mobs.len()).filter(|&i| self.mobs[i].live()));
        self.alive
            .sort_unstable_by(|&a, &b| self.mobs[a].x.total_cmp(&self.mobs[b].x).then(a.cmp(&b)));
        for i in 0..self.mobs.len() {
            if self.wall == 0 {
                break;
            }
            let m = &self.mobs[i];
            if !m.live() || m.freeze > t {
                continue;
            }
            if m.kind == 2 && m.clock >= 44 {
                let target = self
                    .near(i, 4.)
                    .into_iter()
                    .filter(|&j| {
                        i != j && self.mobs[j].no_heal <= t && self.mobs[j].hp < self.mobs[j].max_hp
                    })
                    .max_by_key(|&j| {
                        (
                            self.mobs[j].kind == 7,
                            self.mobs[j].max_hp - self.mobs[j].hp,
                        )
                    });
                self.mobs[i].heal_target = target;
            }
            let m = &self.mobs[i];
            if m.kind == 1 {
                let mut targets = self.near(i, 3.5);
                targets.retain(|&j| self.mobs[j].kind != 1 && self.mobs[j].guard.is_none());
                for j in targets.into_iter().take(2) {
                    self.mobs[j].guard = Some(i)
                }
            } else if m.period() > 0 && m.clock >= m.period() {
                let kind = m.kind;
                self.mobs[i].clock = 0;
                match kind {
                    0 => self.strike_wall(i, 2),
                    2 => {
                        if let Some(j) = self.mobs[i].heal_target.take() {
                            self.heal(j, 25)
                        }
                    }
                    3 => {
                        for j in self.near(i, 3.75) {
                            if i != j {
                                self.mobs[j].rush = t + 40;
                            }
                        }
                        self.fx_at(0, 0, 5, i, 0, false);
                    }
                    6 => self.mobs[i].armor = (self.mobs[i].armor + 15).min(60),
                    7 if self.mobs[i].alternate => {
                        self.summon(i, 3, 1);
                        self.summon(i, 4, 1);
                    }
                    7 => self.summon(i, 2, 2),
                    8 if self.mobs[i].x > 0. => self.strike_wall(i, 2),
                    _ => (),
                }
            }
        }
        for p in &mut self.players {
            if p.focus.is_some_and(|j| !self.mobs[j].live()) {
                p.focus = None
            }
        }
    }

    fn heal(&mut self, i: usize, base: i32) {
        let m = &mut self.mobs[i];
        if m.no_heal > self.tick {
            return;
        }
        let n = (base * self.players.len() as i32).min(m.max_hp - m.hp);
        if n > 0 {
            m.hp += n;
            self.fx_at(0, 0, 4, i, n, false);
        }
    }

    pub(super) fn damage_over_time(&mut self) {
        if self.tick == 0 || self.tick % 10 != 0 {
            return;
        }
        // Snapshot sources before damage. Spread from a kill starts next pulse.
        let snapshot: Vec<_> = self.mobs.iter().map(|m| m.dots.clone()).collect();
        for (i, dots) in snapshot.into_iter().enumerate() {
            for dot in dots {
                if !self.mobs[i].live() {
                    break;
                }
                if dot.poison && self.tick % 20 != 0 {
                    continue;
                }
                self.element_hit(dot.owner, dot.card, i, dot.layers, dot.poison);
                let m = &mut self.mobs[i];
                // Round loss up so the last layer eventually expires.
                let loss = (dot.layers + 9) / 10;
                let total = if dot.poison {
                    &mut m.poison[dot.owner]
                } else {
                    &mut m.fire[dot.owner]
                };
                *total -= loss;
                if let Some(active) = m
                    .dots
                    .iter_mut()
                    .find(|d| d.owner == dot.owner && d.card == dot.card && d.poison == dot.poison)
                {
                    active.layers -= loss;
                }
            }
            self.mobs[i].dots.retain(|d| d.layers > 0);
        }
    }
}
