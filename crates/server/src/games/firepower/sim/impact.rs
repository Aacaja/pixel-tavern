//! Resolve contact, secondary damage and shared reactions without recursively
//! invoking another weapon. Generated shots always go through a queue.
use super::*;

impl BattleSim {
    pub(super) fn freeze(&mut self, u: usize, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        if !m.live() {
            return;
        }
        let end = self.tick + duration + 2 * self.players[u].skills.get("X05");
        if m.boss() {
            m.slow_by(30, end);
            return;
        }
        // Simultaneous freezes use the longest duration. Later applications
        // cannot refresh an active freeze or skip the one-second immunity.
        if m.frozen_at == self.tick {
            m.freeze = m.freeze.max(end);
            return;
        }
        if m.freeze + 20 > self.tick {
            return;
        }
        m.freeze = end;
        m.frozen_at = self.tick;
        self.ice_worm(u);
        self.players[u].event(Event::Freeze, self.tick);
        self.fx_at(u, 38, 1, i, 0, false);
    }

    fn ice_worm(&mut self, u: usize) {
        let deck = &mut self.players[u].deck;
        for i in 0..deck.len() {
            let a = deck[i].spec;
            if a.id != 75 {
                continue;
            }
            deck[i].last = self.tick;
            for j in [a.left, a.right].into_iter().flatten() {
                let b = &mut deck[j].spec;
                if b.poison > 0 || b.enchant == 2 {
                    b.extra_poison += 2 * a.q;
                }
            }
        }
    }

    fn wet(&mut self, u: usize, i: usize, duration: i32) {
        self.mobs[i].wet = self.mobs[i].wet.max(self.tick + duration);
        self.ice_worm(u);
    }

    pub(super) fn apply_elements(&mut self, u: usize, i: usize, a: Stats) {
        if a.poison > 0 {
            self.mobs[i].poison[u] += a.poison + self.players[u].poison;
        }
        if a.fire > 0 {
            self.ignite(u, i, a);
        }
        if a.effect_damage > 0 && self.mobs[i].live() {
            self.hurt(u, a.id, i, a.effect_damage, 1, false);
        }
    }

    pub(super) fn tick_zones(&mut self) {
        for index in 0..self.zones.len() {
            let zone = &self.zones[index];
            let age = self.tick - zone.created;
            if age == 0 || age % 10 != 0 {
                continue;
            }
            let u = zone.owner;
            let a = self.players[u].firing_stats(zone.card);
            let targets: Vec<_> = self
                .alive
                .iter()
                .copied()
                .filter(|&j| {
                    let m = &self.mobs[j];
                    m.live() && (m.x - zone.x).hypot(m.y - zone.y) <= zone.radius
                })
                .collect();
            for j in targets {
                self.apply_elements(u, j, a);
            }
        }
        self.zones.retain(|z| self.tick - z.created < 60);
    }

    fn oil(&mut self, u: usize, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        let n = 20 + self.players[u].skills.get("X06") * 5;
        m.viscosity = if m.oil > self.tick {
            m.viscosity.max(n)
        } else {
            n
        };
        m.oil = m.oil.max(self.tick + duration);
    }

    fn ignite(&mut self, u: usize, i: usize, a: Stats) {
        let amount = a.fire + self.players[u].fire;
        self.mobs[i].ignite(u, amount);
        let p = &mut self.players[u];
        p.event(Event::Ignite, self.tick);
        if self.mobs[i].oil <= self.tick {
            return;
        }
        self.mobs[i].oil = 0;
        let explosion = 12 + p.explosion_damage;
        p.event(Event::Explosion, self.tick);
        for j in 0..p.deck.len() {
            if p.deck[j].spec.id == 30 {
                p.deck[j].spec.fire += p.deck[j].spec.q + 1;
                p.buff(j, false, 20, self.tick);
            }
        }
        p.reactions += 1;
        for c in &mut p.deck {
            if c.spec.id == 35 {
                c.queue(self.tick + 1, Proc::Fire(Some(i)));
            }
        }
        let radius = 1. + p.skills.get("X03") as f32 * 0.25;
        let bonus = p.skills.value("S06", [2, 3, 4, 6]);
        let wildfire = if p.skills.has("X20") { 10 } else { 0 };
        self.fx_at(u, a.id, 2, i, 0, false);
        for j in self.near(i, radius) {
            self.hurt(u, a.id, j, explosion, 1, false);
            if self.mobs[i].dist2(&self.mobs[j]) <= 1. {
                self.mobs[j].ignite(u, wildfire + if j != i { bonus } else { 0 });
            }
        }
    }

    /// Count a direct hit, including bounces, exactly once. Indirect damage never
    /// traverses this path. The next-tick queue breaks trigger cycles.
    fn record_hit(&mut self, u: usize, source: Option<usize>, crit: bool) -> bool {
        let p = &mut self.players[u];
        p.hits += 1;
        p.event(Event::Hit, self.tick);
        if crit {
            p.crits += 1;
            p.event(Event::Crit, self.tick)
        }
        let firework = source.is_some_and(|i| p.deck[i].spec.id == 43);
        for (j, c) in p.deck.iter_mut().enumerate() {
            if Some(j) == source {
                continue;
            }
            match c.spec.id {
                8 => {
                    c.counter += 1;
                    if c.counter >= if c.spec.q == 2 { 12 } else { 8 } {
                        c.counter = 0;
                        c.queue(self.tick + 1, Proc::Fire(None));
                    }
                }
                43 if crit && !firework => c.queue(self.tick + 1, Proc::Fire(None)),
                _ => (),
            }
        }
        if source.is_some() {
            p.non_bounce_hits += 1;
            return p.skills.proc("S07", p.non_bounce_hits, [14, 10, 8, 6]);
        }
        false
    }

    /// Return the unamplified, non-critical main damage for splash and conduction.
    fn direct(&mut self, s: Shot, i: usize, crit: bool, primary: bool) -> i32 {
        let Shot {
            u,
            spec: a,
            card,
            round,
            ..
        } = s;
        let p = &mut self.players[u];
        let source = &mut p.deck[card];
        let first = round > source.first_hit;
        source.first_hit = source.first_hit.max(round);
        let m = &self.mobs[i];
        let protected = m
            .guard
            .is_some_and(|j| self.mobs[j].live() && self.mobs[j].freeze <= self.tick);
        let wet = m.wet > self.tick;
        let base = a.damage + p.bonus;
        let mut damage = base;
        if first {
            damage += a.opening
        }
        let poison = m.poison.iter().sum::<i32>();
        if a.poisoned > 0 && poison > 0 {
            damage += a.poisoned + poison.min(a.poisoned * 2);
        }
        let mut multiplier = if a.id == 40 { (a.q * 5) as f32 } else { 1. };
        if round == 1 {
            multiplier *= 1. + 0.25 * p.skills.get("X09") as f32
        }
        if p.skills.has("F03") {
            multiplier *= 0.7
        }
        if crit {
            multiplier *= p.crit_mult as f32 + p.crit_growth as f32 / 100.
        }
        if a.id == 54 && m.x <= 3. {
            multiplier *= 2.
        }
        if m.boss() {
            multiplier *= 1. + 0.1 * p.skills.get("X12") as f32
        }
        if 4 * m.hp < m.max_hp {
            multiplier *= 1. + 0.15 * p.skills.get("X11") as f32
        }
        if wet {
            multiplier *= 1.1
        }
        if protected {
            multiplier *= 0.6 + p.skills.value("S02", [20, 30, 40, 40]) as f32 * 0.01
        }
        let armor = match m.kind {
            1 => 1,
            6 => 3,
            8 => 2,
            _ => 0,
        };
        damage = ((damage as f32 * multiplier).round() as i32 - (armor - a.ignore).max(0)).max(1);

        let bleeding = p.skills.get("S03");
        let trip = p.skills.value("S05", [0, 30, 40, 50]);
        let m = &mut self.mobs[i];
        m.no_heal = m.no_heal.max(self.tick + 20 * bleeding);
        if m.charging() && trip > 0 {
            m.slow_by(trip, self.tick + 20)
        }
        if a.id == 36 {
            m.slow_by(40, self.tick + 40)
        }
        let extra = self.record_hit(u, Some(card), crit);
        self.hurt(u, a.id, i, damage, 1, crit);

        if a.id == 14 && wet {
            let count = (a.arcs + self.players[u].skills.get("X04")) as usize;
            let targets: Vec<_> = self
                .near(i, 2.75)
                .into_iter()
                .filter(|&j| j != i && self.mobs[j].wet > self.tick)
                .take(count)
                .collect();
            if !targets.is_empty() {
                self.players[u].reactions += 1;
                self.players[u].electric += self.players[u].skills.value("P06", [3, 5, 8, 12]);
                for j in targets {
                    self.hurt(u, a.id, j, base, 3, false);
                }
            }
        }

        match a.enchant {
            6 => {
                self.wet(u, i, a.wet);
                self.mobs[i].slow_by(20, self.tick + 20);
            }
            7 => {
                self.oil(u, i, a.oil);
                self.mobs[i].slow_by(20, self.tick + 20);
            }
            _ => (),
        }
        if (primary || a.enchant == 1) && a.fire > 0 {
            self.ignite(u, i, a);
        }
        if self.mobs[i].live() && a.poison > 0 && (primary || a.enchant == 2) {
            self.mobs[i].poison[u] += a.poison + self.players[u].poison;
        }
        if extra {
            self.bounce(s, i, 15)
        }
        base
    }

    fn bounce(&mut self, s: Shot, i: usize, damage: i32) {
        let Some(j) = self.near(i, 30.).into_iter().find(|&j| j != i) else {
            return;
        };
        let id = 0;
        self.fx_at(s.u, id, 3, j, 0, false);
        self.players[s.u].shots += 1;
        self.shots.push(Shot {
            flight: Flight::Ricochet,
            spec: Stats {
                id,
                damage,
                ..Stats::default()
            },
            target: Some(j),
            ray: None,
            start: self.tick,
            due: self.tick + 2,
            ..s
        });
    }

    fn continue_bounce(&mut self, s: Shot, i: usize, crit: bool, visited: u128) {
        let visited = visited | (1u128 << i);
        if visited.count_ones() >= 4 {
            return;
        }
        if let Some(j) = self
            .near(i, 30.)
            .into_iter()
            .find(|&j| visited & (1u128 << j) == 0)
        {
            self.fx_at(s.u, s.spec.id, 3, j, 0, false);
            self.shots.push(Shot {
                flight: Flight::Bounce { crit, visited },
                target: Some(j),
                ray: None,
                start: self.tick,
                due: self.tick + 2,
                ..s
            });
        }
    }

    pub(super) fn impact(&mut self, s: Shot, i: usize) {
        let Shot {
            u, card, spec: a, ..
        } = s;
        let rank = |v: [i32; 4]| v[a.q as usize];
        if let Flight::Return { crit } = s.flight {
            self.direct(s, i, crit, false);
            return;
        }
        if let Flight::Bounce { crit, visited } = s.flight {
            self.direct(s, i, crit, false);
            self.continue_bounce(s, i, crit, visited);
            return;
        }
        if matches!(s.flight, Flight::Ricochet) {
            self.record_hit(u, None, false);
            self.hurt(u, a.id, i, a.damage, 1, false);
            return;
        }
        if !a.weapon() {
            self.fx_at(u, a.id, if a.radius > 0. { 2 } else { 1 }, i, 0, false);
            match a.id {
                11 => {
                    for j in self.near(i, a.radius) {
                        self.oil(u, j, a.oil)
                    }
                }
                12 | 30 => self.apply_elements(u, i, a),
                13 => {
                    let y = self.mobs[i].y;
                    let width = if a.q >= 2 { 2.5 } else { 1. };
                    let mut remaining = rank([4, 6, 9, 12]);
                    for index in 0..self.alive.len() {
                        let j = self.alive[index];
                        if (self.mobs[j].y - y).abs() < width && self.mobs[j].live() {
                            self.wet(u, j, a.wet);
                            remaining -= 1;
                            if remaining == 0 {
                                break;
                            }
                        }
                    }
                }
                15 => self.oil(u, i, a.oil),
                28 => {
                    let cap = 5;
                    let targets: Vec<_> = if s.ray.is_some() {
                        self.near(i, 3.).into_iter().take(cap).collect()
                    } else {
                        self.alive
                            .iter()
                            .copied()
                            .filter(|&j| self.mobs[j].live())
                            .take(cap)
                            .collect()
                    };
                    for j in targets {
                        self.apply_elements(u, j, a)
                    }
                }
                33 => {
                    let m = &self.mobs[i];
                    self.zones.push(PoisonZone {
                        x: m.x,
                        y: m.y,
                        radius: a.radius,
                        owner: u,
                        card,
                        created: self.tick,
                    });
                }
                35 => {
                    for j in self.near(i, a.radius) {
                        self.hurt(u, a.id, j, a.effect_damage, 1, false)
                    }
                }
                _ => (),
            }
            return;
        }
        let p = &self.players[u];
        let mut chance = a.crit + p.crit;
        if self.mobs[i].hp == self.mobs[i].max_hp {
            chance += p.skills.value("X10", [20, 40, 70, 100])
        }
        let crit = (s.round == 1 && p.skills.has("X18")) || s.roll < chance;
        let y = p.y;
        let base = self.direct(s, i, crit, true);
        if a.radius > 0. {
            self.fx_at(u, a.id, 2, i, 0, false);
            let mut splash = false;
            for j in self.near(i, a.radius) {
                if j != i {
                    self.hurt(
                        u,
                        a.id,
                        j,
                        if matches!(a.id, 3 | 4) {
                            (base + 1) / 2
                        } else {
                            base
                        },
                        1,
                        false,
                    );
                    splash = true;
                }
            }
            if splash {
                self.players[u].deck[card].bonus += self.players[u].skills.get("P04") * 6
            }
        }
        if a.pierce > 1 {
            let m = &self.mobs[i];
            let len = m.x.hypot(m.y - y).max(0.001);
            let (dx, dy) = s.ray.unwrap_or((m.x / len, (m.y - y) / len));
            let targets: Vec<_> = self
                .alive
                .iter()
                .copied()
                .filter(|&j| {
                    let m = &self.mobs[j];
                    j != i
                        && m.live()
                        && m.x >= self.mobs[i].x
                        && ((m.y - y) * dx - m.x * dy).abs() < 0.65
                })
                .take((a.pierce - 1) as usize)
                .collect();
            for j in targets {
                self.direct(s, j, crit, false);
            }
        }
        if a.id == 7 && self.mobs[i].live() {
            self.shots.push(Shot {
                flight: Flight::Return { crit },
                target: Some(i),
                ray: None,
                start: self.tick,
                due: self.tick + 4,
                ..s
            });
        }
        if a.id == 53 {
            self.continue_bounce(s, i, crit, 0)
        }
    }
}
