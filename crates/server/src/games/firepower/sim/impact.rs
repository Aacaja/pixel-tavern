//! Resolve contact, secondary damage and shared reactions without recursively
//! invoking another weapon. Generated shots always go through a queue.
use super::*;

impl BattleSim {
    pub(super) fn freeze(&mut self, u: usize, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        if !m.live() {
            return;
        }
        let mut end = self.tick + duration;
        if m.boss() {
            m.slow_by(30, end);
            if m.fracture + 60 > self.tick {
                return;
            }
            m.chills += 1;
            if m.chills < 3 {
                return;
            }
            m.chills = 0;
            end = self.tick + 20;
            m.fracture = end;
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
        if !m.boss() {
            m.freeze = end;
        }
        m.frozen_at = self.tick;
        m.shatter = self.players[u].skills.has("K18").then_some((u, m.hp));
        self.ice_worm(u);
        self.players[u].controls += 1;
        self.players[u].event(Event::Freeze, self.tick);
        if let Some(k) = self.players[u].deck.iter().position(|c| c.spec.id == 104) {
            let count = 2 * self.players[u].deck[k].spec.q - 1;
            for j in self
                .near(i, 4.)
                .into_iter()
                .filter(|&j| j != i)
                .take(count as usize)
            {
                self.players[u].deck[k].report.support += 1;
                self.electrify(u, 104, j, 40);
                self.wet(u, j, 40);
            }
        }
        self.fx_at(u, 38, 1, i, 0, false);
    }

    fn ice_worm(&mut self, u: usize) {
        let deck = &mut self.players[u].deck;
        for i in 0..deck.len() {
            let a = deck[i].spec;
            if a.id == 97 {
                deck[i].counter += 1;
            }
            if a.id != 75 || deck[i].counter > 0 {
                continue;
            }
            deck[i].counter = 1;
            deck[i].last = self.tick;
            for j in a.neighbors() {
                let b = &mut deck[j].spec;
                if b.poison > 0 || b.id == 32 || b.enchant == 2 {
                    b.extra_poison += 2 * a.q;
                }
            }
        }
    }

    pub(super) fn wet(&mut self, u: usize, i: usize, duration: i32) {
        self.mobs[i].wet_by[u] = self.mobs[i].wet_by[u].max(self.tick + duration);
        self.mobs[i].slow_by(20, self.tick + duration);
        self.mobs[i].wet = self.mobs[i].wet.max(self.tick + duration);
        self.ice_worm(u);
        let p = &mut self.players[u];
        p.wet_count += 1;
        if p.skills.has("K15") && p.wet_count % 5 == 0 {
            let targets: Vec<_> = self
                .alive
                .iter()
                .copied()
                .filter(|&k| self.mobs[k].live() && self.mobs[k].wet > self.tick)
                .take(2)
                .collect();
            for k in targets {
                self.freeze(u, k, 20);
            }
        }
    }

    fn toxin(&mut self, u: usize, i: usize, card: Option<usize>, amount: i32) {
        if amount <= 0 {
            return;
        }
        if self.mobs[i].live() {
            if let Some(c) = self.players[u].deck.iter_mut().find(|c| c.spec.id == 96) {
                c.spec.poison += 1;
            }
        }
        let double = self.players[u].skills.has("K14")
            && self.alive.iter().filter(|&&k| self.mobs[k].live()).count() == 1;
        self.mobs[i].add_dot(Dot {
            owner: u,
            card,
            layers: amount * if double { 2 } else { 1 },
            poison: true,
        });
    }
    fn elements(&mut self, u: usize, i: usize, a: Stats, primary: bool) {
        match a.enchant {
            13 => self.electrify(u, a.id, i, 40),
            6 if !matches!(a.id, 36 | 76 | 102 | 103) => self.wet(u, i, a.wet),
            7 => {
                self.oil(u, i, a.oil);
                self.mobs[i].slow_by(20, self.tick + 20);
            }
            _ => (),
        }
        let convert = self.players[u].skills.has("K17");
        let poison = if a.poison > 0 && (primary || a.enchant == 2) {
            a.poison + self.players[u].poison
        } else {
            0
        };
        let fire = if a.fire > 0 && (primary || a.enchant == 1) {
            a.fire + self.players[u].fire
        } else {
            0
        };
        let card = self.players[u].deck.iter().position(|c| c.spec.id == a.id);
        self.toxin(u, i, card, poison + if convert { fire } else { 0 });
        let amount = fire + if convert { poison } else { 0 };
        if amount > 0 {
            self.ignite(u, i, a, amount);
        }
    }
    pub(super) fn apply_elements(&mut self, u: usize, i: usize, a: Stats) {
        self.elements(u, i, a, true);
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
                if a.id == 11 {
                    self.oil(u, j, a.oil);
                }
                self.apply_elements(u, j, a);
            }
        }
        self.zones.retain(|z| self.tick - z.created < 60);
    }

    fn electrify(&mut self, u: usize, weapon: u8, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        if self.tick + duration >= m.conductive {
            m.conductive = self.tick + duration;
            m.electric_owner = u;
            m.electric_card = weapon;
        }
    }

    fn oil(&mut self, u: usize, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        let n = 20;
        m.viscosity = if m.oil > self.tick {
            m.viscosity.max(n)
        } else {
            n
        };
        if m.oil <= self.tick {
            m.oil_owners = 0;
        }
        m.oil_owners |= 1 << u;
        m.oil = m.oil.max(self.tick + duration);
    }

    fn ignite(&mut self, u: usize, i: usize, a: Stats, amount: i32) {
        let card = self.players[u].deck.iter().position(|c| c.spec.id == a.id);
        self.mobs[i].add_dot(Dot {
            owner: u,
            card,
            layers: amount,
            poison: false,
        });
        let p = &mut self.players[u];
        p.event(Event::Ignite, self.tick);
        if self.mobs[i].oil <= self.tick {
            return;
        }
        self.mobs[i].oil = 0;
        let owners = std::mem::take(&mut self.mobs[i].oil_owners);
        let explosion = 12;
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
        let spread = p.skills.has("K13");
        for (owner, player) in self.players.iter_mut().enumerate() {
            if owners & (1 << owner) == 0 {
                continue;
            }
            if let Some(k) = player.deck.iter().position(|c| c.spec.id == 93) {
                let relay = player.deck[k].spec;
                for j in relay
                    .neighbors()
                    .filter(|&j| relay.q == 3 || Some(j) == relay.right)
                {
                    if player.buff(j, false, 20, self.tick) {
                        player.deck[k].report.support += 1;
                    }
                }
            }
        }
        for owner in 0..self.players.len() {
            if owners & (1 << owner) != 0 {
                self.link(owner, u, "油爆");
            }
        }
        self.fx_at(u, a.id, 2, i, 0, false);
        for j in self.near(i, 1.) {
            self.element_hit(u, card, j, explosion, false);
            if spread && !self.mobs[j].live() {
                let layers = self.mobs[j].fire.iter().sum();
                for k in self.near(j, 2.75) {
                    self.mobs[k].add_dot(Dot {
                        owner: u,
                        card,
                        layers,
                        poison: false,
                    });
                }
            }
        }
    }

    fn hit_multiplier(&self, u: usize, a: Stats, i: usize, crit: bool) -> f32 {
        let p = &self.players[u];
        let m = &self.mobs[i];
        let protected = m
            .guard
            .is_some_and(|j| self.mobs[j].live() && self.mobs[j].freeze <= self.tick);
        let mut factor = if m.wet > self.tick { 1.1 } else { 1. };
        if protected {
            factor *= 0.6;
        }
        if a.weapon() && p.lone_weapon {
            factor *= 2.;
        }
        if a.weapon() && p.skills.has("K08") && a.base_cd >= 40 {
            factor *= 1. + a.base_cd as f32 * 0.01;
        }
        if crit {
            factor *= p.crit_factor(a);
        }
        if p.skills.has("K11") && m.armor == 0 {
            factor *= 1.3;
        }
        factor
    }

    pub(super) fn element_hit(
        &mut self,
        u: usize,
        card: Option<usize>,
        i: usize,
        amount: i32,
        poison: bool,
    ) {
        if !self.mobs[i].live() || amount <= 0 {
            return;
        }
        let p = &self.players[u];
        let a = card.map(|j| p.firing_stats(j)).unwrap_or_default();
        let crit = self.rng.gen_range(0..100) < a.crit + p.crit;
        let factor = self.hit_multiplier(u, a, i, crit);
        let piercing = p.skills.has("K11");
        let wet = self.mobs[i].wet > self.tick;
        let damage = (amount as f32 * factor).round() as i32;
        self.record_hit(u, card, crit);
        self.hurt(u, a.id, i, damage, if poison { 9 } else { 8 }, crit);
        self.shared_hit(u, a.id, i, damage, poison);
        if piercing {
            self.mobs[i].armor = (self.mobs[i].armor - 5).max(0);
        }
        if wet {
            self.conduct(u, a.id, i, damage);
        }
    }

    /// Count a direct hit, including bounces, exactly once. Indirect damage never
    /// traverses this path. The next-tick queue breaks trigger cycles.
    fn record_hit(&mut self, u: usize, source: Option<usize>, crit: bool) {
        let p = &mut self.players[u];
        p.hits += 1;
        p.event(Event::Hit, self.tick);
        if crit {
            p.crits += 1;
            if let Some(k) = source {
                p.deck[k].report.crits += 1;
            }
            p.event(Event::Crit, self.tick);
            p.critical(source, self.tick);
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
        multiplier *= a.heavy.max(1) as f32;
        if a.id == 97 && wet {
            multiplier *= 2.;
        }
        if a.id == 54 && m.x <= 3. {
            multiplier *= 2.;
        }
        if !primary && a.pierce > 1 {
            multiplier *= 1.5;
        }
        let piercing = p.skills.has("K11");
        multiplier *= self.hit_multiplier(u, a, i, crit);
        damage = ((damage as f32 * multiplier).round() as i32).max(1);
        if matches!(a.id, 36 | 103) {
            self.wet(u, i, a.wet);
        }
        if a.id == 103 && self.mobs[i].conductive > self.tick {
            self.players[u].buff(card, false, 10, self.tick);
        }
        if a.id == 90 && !crit {
            self.players[u].deck[card].spec.crit += 10 + 5 * a.q;
        }
        self.record_hit(u, Some(card), crit);
        self.hurt(u, a.id, i, damage, 1, crit);
        self.shared_hit(u, a.id, i, damage, false);
        if matches!(a.id, 14 | 101) {
            self.electrify(u, a.id, i, 40);
        }
        let shred = if a.id == 89 && crit { 3 * a.q } else { 0 };
        self.mobs[i].armor = (self.mobs[i].armor - shred - if piercing { 5 } else { 0 }).max(0);

        if a.id == 14 && wet {
            let count = a.arcs as usize;
            let targets: Vec<_> = self
                .near(i, 2.75)
                .into_iter()
                .filter(|&j| j != i && self.mobs[j].wet > self.tick)
                .take(count)
                .collect();
            if !targets.is_empty() {
                self.players[u].reactions += 1;
                for j in targets {
                    self.electrify(u, a.id, j, 40);
                    self.hurt(u, a.id, j, base, 3, false);
                }
            }
        }

        self.elements(u, i, a, primary);
        if wet {
            self.conduct(u, a.id, i, damage);
        }
        if primary && self.players[u].skills.has("K12") {
            let other = self.near(i, 30.).into_iter().find(|&j| j != i);
            if let Some(j) = other {
                self.record_hit(u, None, false);
                self.hurt(u, a.id, j, damage, 3, false);
            } else if self.mobs[i].live() {
                self.record_hit(u, None, false);
                self.hurt(u, a.id, i, (damage + 1) / 2, 3, false);
            }
        }
        base
    }

    // A direct strike (including a DOT pulse) can relay once. The relay does
    // not re-enter this path, reapply status effects or trigger another relay.
    fn shared_hit(&mut self, u: usize, weapon: u8, i: usize, damage: i32, poison: bool) {
        let m = &self.mobs[i];
        for (owner, p) in self.players.iter_mut().enumerate() {
            if m.wet_by[owner] <= self.tick || weapon == 101 {
                continue;
            }
            if let Some(coil) = p.deck.iter_mut().find(|c| c.spec.id == 101) {
                coil.counter += 1;
                if coil.counter >= 20 {
                    coil.counter -= 20;
                    coil.queue(self.tick + 1, Proc::Fire(None));
                }
            }
        }
        if m.conductive <= self.tick {
            return;
        }
        if let Some(j) = self.near(i, 30.).into_iter().find(|&j| j != i) {
            let owner = m.electric_owner;
            let source = m.electric_card;
            self.players[owner].reactions += 1;
            if let Some(c) = self.players[owner]
                .deck
                .iter_mut()
                .find(|c| c.spec.id == source)
            {
                c.report.support += 1;
            }
            self.link(owner, u, "导电弹射");
            self.record_hit(u, None, false);
            self.hurt(
                u,
                weapon,
                j,
                damage,
                if poison { POISON_RELAY } else { 3 },
                false,
            );
        }
    }

    fn conduct(&mut self, u: usize, weapon: u8, i: usize, damage: i32) {
        if !self.players[u].skills.has("K16") {
            return;
        }
        for owner in 0..self.players.len() {
            if self.mobs[i].wet_by[owner] > self.tick {
                self.link(owner, u, "潮湿超导");
            }
        }
        let targets: Vec<_> = self
            .near(i, 3.5)
            .into_iter()
            .filter(|&j| j != i && self.mobs[j].wet > self.tick)
            .take(2)
            .collect();
        if targets.is_empty() {
            self.hurt(u, weapon, i, damage.saturating_add(1) / 2, 3, false);
        }
        for j in targets {
            self.hurt(u, weapon, j, (i64::from(damage) * 4 / 5) as i32, 3, false);
        }
    }

    fn continue_bounce(&mut self, s: Shot, i: usize, crit: bool, visited: u128) {
        let visited = visited | (1u128 << i);
        if visited.count_ones() > s.spec.bounces {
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
        if !a.weapon() {
            self.fx_at(u, a.id, if a.radius > 0. { 2 } else { 1 }, i, 0, false);
            match a.id {
                100 | 102 => {
                    let cap = if a.id == 100 { 2 * a.q } else { 3 * a.q + 1 };
                    let targets: Vec<_> = self
                        .alive
                        .iter()
                        .copied()
                        .filter(|&j| self.mobs[j].live())
                        .take(cap as usize)
                        .collect();
                    for j in targets {
                        let wet = self.mobs[j].wet > self.tick;
                        if a.id == 100 {
                            self.electrify(u, a.id, j, if wet { 80 } else { 40 });
                        } else {
                            self.wet(u, j, a.wet);
                            if wet {
                                self.electrify(u, a.id, j, 40);
                            }
                        }
                        self.players[u].deck[card].report.support += 1;
                        self.apply_elements(u, j, a);
                    }
                }
                88 => {
                    let mut dose = a;
                    if self.mobs[i].wet > self.tick {
                        dose.poison += a.q * 3;
                    }
                    self.apply_elements(u, i, dose);
                }
                12 | 30 | 81 => self.apply_elements(u, i, a),
                13 => {
                    let y = self.mobs[i].y;
                    let width = if a.q >= 2 { 2.5 } else { 1. };
                    let mut remaining = rank([4, 6, 9, 12]);
                    for index in 0..self.alive.len() {
                        let j = self.alive[index];
                        if (self.mobs[j].y - y).abs() < width && self.mobs[j].live() {
                            self.wet(u, j, a.wet);
                            if a.enchant != 6 {
                                self.apply_elements(u, j, a);
                            } else {
                                self.mobs[j].slow_by(20, self.tick + 20);
                            }
                            remaining -= 1;
                            if remaining == 0 {
                                break;
                            }
                        }
                    }
                }
                15 => {
                    self.oil(u, i, a.oil);
                    self.apply_elements(u, i, a);
                }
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
                11 | 33 => {
                    let m = &self.mobs[i];
                    self.zones.push(ElementZone {
                        oil: a.id == 11,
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
                        self.apply_elements(u, j, a)
                    }
                }
                _ => (),
            }
            return;
        }
        let p = &self.players[u];
        let crit = s.roll < a.crit + p.crit;
        let y = p.y;
        let base = self.direct(s, i, crit, true);
        if a.radius > 0. {
            self.fx_at(u, a.id, 2, i, 0, false);
            for j in self.near(i, a.radius) {
                if j != i {
                    self.hurt(
                        u,
                        a.id,
                        j,
                        if matches!(a.id, 3 | 4 | 98) {
                            (base.saturating_mul(a.heavy.max(1)) + 1) / 2
                        } else {
                            base.saturating_mul(a.heavy.max(1))
                        },
                        1,
                        false,
                    );
                }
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
                        && ((m.y - y) * dx - m.x * dy).abs() < 1.15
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
        if a.bounces > 0 {
            self.continue_bounce(s, i, crit, 0)
        }
    }
}
