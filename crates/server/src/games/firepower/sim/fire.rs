//! Timers, delayed triggers and shot release. Every relay queues work for a later tick.
//! A single deck item can keep at most eight pending trigger rounds.
use super::*;

impl BattleSim {
    pub(super) fn advance_turrets(&mut self) {
        let t = self.tick;
        let has_targets = self.mobs.iter().any(Enemy::live);
        for u in 0..self.players.len() {
            let p = &mut self.players[u];
            if t > 0 {
                if t % 100 == 0 {
                    p.event(Event::Clock, t)
                }
                if p.skills.proc("P08", t, [80, 60, 40, 30]) {
                    p.bonus += p.skills.value("P08", [1, 2, 4, 7])
                }
                p.roll_buffs(t, &mut self.rng);
            }
            if t == 100 && p.skills.has("X21") {
                for i in 0..self.mobs.len() {
                    self.freeze(u, i, 40)
                }
            }
            for i in 0..self.players[u].deck.len() {
                let can_fire = has_targets || self.players[u].manual;
                let c = &mut self.players[u].deck[i];
                if c.spec.cd > 0 && t > 0 {
                    c.loaded = (c.loaded + if c.haste > 0 { 2 } else { 1 }).min(c.spec.cd);
                    c.haste = (c.haste - 1).max(0);
                }
                if !can_fire {
                    continue;
                }
                let ready = c.ready_at <= t && c.pending.front().is_some_and(|(due, _)| *due <= t);
                if ready {
                    c.last = t;
                    c.ready_at = t + 2;
                    let (due, action) = c.pending.pop_front().unwrap();
                    // If haste was granted to several items in one tick, preserve all Gatling rounds.
                    let mut count = 1;
                    if c.spec.id == 9 && matches!(action, Proc::Fire(None)) {
                        while c
                            .pending
                            .front()
                            .is_some_and(|(d, a)| *d == due && matches!(a, Proc::Fire(None)))
                        {
                            c.pending.pop_front();
                            count += 1;
                        }
                    }
                    self.trigger(u, i, action, count);
                }
                let c = &mut self.players[u].deck[i];
                if c.spec.cd > 0 && c.loaded >= c.spec.cd && c.ready_at <= t {
                    c.loaded = 0;
                    c.ready_at = t + 2;
                    self.activate(u, i, true, None, 1, false);
                }
            }
        }

        let pending = std::mem::take(&mut self.volleys);
        for volley in pending {
            if volley.due <= t {
                self.release(volley)
            } else {
                self.volleys.push(volley)
            }
        }
    }

    fn trigger(&mut self, u: usize, i: usize, action: Proc, count: i32) {
        let t = self.tick;
        match action {
            Proc::Fire(target) => self.activate(u, i, false, target, count, false),
            Proc::Echo(target, n) => self.activate(u, i, false, target, n, true),
            Proc::Shatter(shards) => self.activate(u, i, false, None, shards, false),
            Proc::Relay(index) | Proc::RepeatRelay(index) => {
                if self.on_use(u, i, matches!(action, Proc::RepeatRelay(_))) {
                    self.players[u].deck[i].queue(t + 2, Proc::RepeatRelay(index));
                }
                let p = &mut self.players[u];
                let a = p.deck[i].spec;
                match a.id {
                    16 => {
                        p.buff(index, true, a.haste, t);
                    }
                    17 | 19 => {
                        p.buff(index, false, a.charge, t);
                    }
                    46 => p.deck[index].queue(t + 1, Proc::Fire(None)),
                    _ => (),
                }
            }
        }
    }

    // Count activations, including passive relays, independently of pellet count.
    // A repeat can arm the opposite neighbour, never repeat itself.
    fn on_use(&mut self, u: usize, i: usize, repeat: bool) -> bool {
        let t = self.tick;
        let p = &mut self.players[u];
        let a = p.deck[i].spec;
        let twice = !repeat && (std::mem::take(&mut p.deck[i].doubled) || a.enchant == 12);
        p.feed_trains(i, t);
        if a.enchant == 9 {
            let target = (0..p.deck.len())
                .filter(|&j| j != i && p.deck[j].spec.cd > 0)
                .choose(&mut self.rng);
            if let Some(j) = target {
                p.buff(j, true, a.enchanted_haste, t);
            }
        }
        for side in [a.left, a.right].into_iter().flatten() {
            let station = p.deck[side].spec;
            if station.id == 73 {
                if let Some(j) = if side < i {
                    station.left
                } else {
                    station.right
                } {
                    p.deck[j].doubled = true;
                    p.deck[side].last = t;
                }
            }
        }
        let mut poison = None;
        for j in 0..p.deck.len() {
            match p.deck[j].spec.id {
                19 if i == 0 && j != i => {
                    let end = p.deck.len() - 1;
                    if end != j {
                        p.deck[j].queue(t + 1, Proc::Relay(end));
                    }
                }
                74 if i < j => {
                    p.buff(j, false, 20, t);
                }
                74 if i > j => {
                    poison = Some(p.firing_stats(j));
                }
                _ => (),
            }
        }
        if let Some(core) = poison {
            if let Some(target) = self.alive.iter().copied().find(|&k| self.mobs[k].live()) {
                self.apply_elements(u, target, core);
            }
        }
        twice
    }

    fn activate(
        &mut self,
        u: usize,
        i: usize,
        natural: bool,
        target: Option<usize>,
        count: i32,
        repeat: bool,
    ) {
        let t = self.tick;
        let id = self.players[u].deck[i].spec.id;
        let activations = if id == 9 { count } else { 1 };
        let mut echoes = 0;
        for _ in 0..activations {
            if self.on_use(u, i, repeat) {
                echoes += 1;
            }
        }
        let p = &mut self.players[u];
        let card = &mut p.deck[i];
        let a = card.spec;
        card.last = t;
        card.rounds += 1;
        let round = card.rounds;
        if echoes > 0 {
            card.queue(
                t + 2,
                Proc::Echo(target, if id == 9 { echoes } else { count }),
            );
        }
        if a.id == 70 && !repeat {
            card.counter += 1;
            if card.counter == 3 {
                card.counter = 0;
                card.queue(t + 2, Proc::Echo(target, 1));
            }
        }
        if natural {
            card.natural += 1;
            if a.gun() {
                let mut repeats = p.skills.has("F01") as i32;
                if card.natural == 1 {
                    repeats += (p.skills.get("X17") - 2).max(0)
                }
                for _ in 0..repeats {
                    card.queue(t + 2, Proc::Fire(None))
                }
            }
            // Echoes can feed a hammer, but cannot close another lightning circuit.
            p.complete_timer(a.id, t);
        }
        if let Some(r) = a.right {
            let right = p.deck[r].spec;
            if right.id == 37 && a.cd > 0 {
                p.deck[r].counter = (p.deck[r].counter + 1).min(3);
            }
            if a.id == 39 && right.gun() {
                p.deck[r].queue(t + 1, Proc::Fire(None));
            }
            if let Some(next) = right.right {
                if right.id == 16 && a.gun() && p.deck[next].spec.gun() {
                    p.deck[r].queue(t + 1, Proc::Relay(next));
                }
            }
        }
        if let Some(l) = a.left {
            if p.deck[l].spec.id == 37 && a.cd > 0 {
                let hammer = &mut p.deck[l];
                // Snapshot the load now so a refill cannot change an airborne volley.
                let ice = std::mem::take(&mut hammer.counter);
                if ice > 0 {
                    hammer.queue(t + 1, Proc::Shatter(if ice == 3 { 6 } else { ice }));
                }
            }
            if a.gun() {
                let left = p.deck[l].spec;
                if left.id == 16 {
                    if let Some(next) = left.left.filter(|&j| p.deck[j].spec.gun()) {
                        p.deck[l].queue(t + 1, Proc::Relay(next));
                    }
                } else if left.id == 46 {
                    let c = &mut p.deck[l];
                    c.counter += 1;
                    if c.counter >= 5 - left.q {
                        c.counter = 0;
                        c.queue(t + 1, Proc::Relay(i))
                    }
                }
            }
        }

        match a.id {
            68 => {
                for j in 0..p.deck.len() {
                    if j != i {
                        p.buff(j, false, a.train_charge, t);
                    }
                }
            }
            18 | 22 => {
                let duration = a.haste;
                for j in 0..p.deck.len() {
                    if j != i && (a.id == 22 || a.left == Some(j)) {
                        p.buff(j, true, duration, t);
                    }
                }
            }
            74 => {
                for j in 0..self.mobs.len() {
                    let layers = self.mobs[j].poison.iter().sum::<i32>();
                    if layers > 0 && self.mobs[j].live() {
                        self.hurt(u, a.id, j, layers * if a.q == 2 { 3 } else { 5 }, 2, false);
                    }
                }
            }
            31 => {
                for j in 0..self.mobs.len() {
                    let layers = self.mobs[j].fire.iter().sum::<i32>();
                    if layers > 0 {
                        // Reheat the team's existing fire without consuming it or igniting again.
                        let damage = a.effect_damage + a.q * layers;
                        self.hurt(u, a.id, j, damage, 2, false);
                    }
                }
            }
            38 => {
                let cap = [0, 4, 7, 10][a.q as usize];
                let targets: Vec<_> = self
                    .alive
                    .iter()
                    .copied()
                    .filter(|&j| self.mobs[j].live() && self.mobs[j].wet > t)
                    .take(cap)
                    .collect();
                for j in targets {
                    self.freeze(u, j, a.freeze)
                }
            }
            _ => {
                let n = p.firing_stats(i).shots * count;
                if a.id == 71 {
                    p.deck[i].spec.shots += 1;
                }
                self.volleys.push(Volley {
                    u,
                    card: i,
                    round,
                    target,
                    due: t,
                    count: n,
                });
            }
        }
    }

    fn choose_target(&self, u: usize, a: Stats) -> Option<usize> {
        let p = &self.players[u];
        if let Some(k) = p.focus.filter(|&k| self.mobs[k].live()) {
            return Some(k);
        }
        let mut alive = self.alive.iter().copied().filter(|&k| self.mobs[k].live());
        // Spread automatic fire when another turret already has enough bullets
        // in flight. Never override a player's explicit focus or manual aim.
        let mut open = alive
            .clone()
            .filter(|&k| self.mobs[k].incoming < self.mobs[k].hp);
        match a.id {
            3 | 11 | 33 | 35 => alive.clone().nth(alive.count() / 2),
            12 => alive
                .clone()
                .find(|&k| self.mobs[k].oil > self.tick)
                .or_else(|| alive.next()),
            14 => alive
                .clone()
                .find(|&k| self.mobs[k].wet > self.tick)
                .or_else(|| alive.next()),
            39 | 40 => alive.max_by_key(|&k| self.mobs[k].hp),
            // A mortar aims at the densest group, breaking ties towards the rear.
            55 => alive.max_by_key(|&i| {
                self.alive
                    .iter()
                    .filter(|&&j| {
                        self.mobs[j].live()
                            && self.mobs[i].dist2(&self.mobs[j]) <= a.radius * a.radius
                    })
                    .count()
            }),
            _ if a.weapon() => open.next().or_else(|| alive.next()),
            _ => alive.next(),
        }
    }

    fn release(&mut self, v: Volley) {
        let Volley {
            u,
            card,
            round,
            target,
            count,
            ..
        } = v;
        let t = self.tick;
        let a = self.players[u].firing_stats(card);
        let beam = matches!(a.id, 6 | 10 | 14 | 37 | 39);
        let travel = match a.id {
            _ if beam => 1,
            3 | 11 | 33 | 35 | 55 | 72 => 12,
            4 | 8 | 71 => 9,
            _ => 5,
        };
        // Keep a burst represented by one pending entry, regardless of chain growth.
        let count = if a.id == 1 && count > 1 {
            self.volleys.push(Volley {
                count: count - 1,
                due: t + 1,
                ..v
            });
            1
        } else {
            count
        };
        for _ in 0..count {
            let p = &self.players[u];
            let (target, ray, x, y) = if p.manual && target.is_none() {
                let angle = (p.aim.1 - p.y).atan2(p.aim.0);
                let (dy, dx) = angle.sin_cos();
                (None, Some((dx, dy)), dx * 27., p.y + dy * 27.)
            } else {
                let locked = target.filter(|&k| self.mobs[k].live());
                let Some(k) = locked.or_else(|| self.choose_target(u, a)) else {
                    continue;
                };
                let m = &self.mobs[k];
                if !m.live() {
                    continue;
                }
                (Some(k), None, m.x, m.y)
            };
            let p = &mut self.players[u];
            if !p.manual {
                p.aim = (x, y)
            }
            if let Some(k) = target {
                if a.weapon() {
                    self.mobs[k].incoming += a.damage
                }
            }
            if !beam {
                p.shots += 1;
            }
            // Beam weapons also drive an adjacent drum, once per discharge.
            if !beam || a.gun() {
                if let Some(r) = a.right {
                    let drum = &mut p.deck[r];
                    if drum.spec.id == 17 {
                        if let Some(right) = drum.spec.right {
                            drum.counter += 1;
                            let threshold = [0, 6, 4, 3][drum.spec.q as usize];
                            if drum.counter >= threshold {
                                drum.counter = 0;
                                drum.queue(t + 1, Proc::Relay(right))
                            }
                        }
                    }
                }
            }
            self.emit(FpFx {
                seat: u as u8,
                weapon: a.id,
                kind: 0,
                x,
                y,
                target: target.map(|k| (k + 1) as u32),
                value: travel,
                crit: false,
            });
            self.shots.push(Shot {
                u,
                card,
                spec: a,
                round,
                target,
                ray,
                start: t,
                due: t + travel,
                roll: self.rng.gen_range(0..100),
                flight: Flight::Main,
            });
        }
    }

    pub(super) fn advance_shots(&mut self) {
        // Simultaneous hits from different firing times still resolve in seat and
        // deck order. This decides who consumes oil or benefits from wetness.
        let mut shots = std::mem::take(&mut self.shots);
        shots.sort_by_key(|shot| (shot.u, shot.card));
        for shot in shots {
            if let Some((dx, dy)) = shot.ray {
                let speed = 27. / (shot.due - shot.start) as f32;
                let end = speed * (self.tick - shot.start) as f32;
                let y = self.players[shot.u].y;
                // Sweep a segment for every tick, including fast beams. No target means no hit.
                let projection = |m: &Enemy| m.x * dx + (m.y - y) * dy;
                let target = self
                    .alive
                    .iter()
                    .copied()
                    .filter(|&k| {
                        let m = &self.mobs[k];
                        let along = projection(m);
                        let radius = if m.boss() { 0.92 } else { 0.42 };
                        m.live()
                            && along > 0.
                            && along >= end - speed - radius
                            && along <= end + radius
                            && ((m.y - y) * dx - m.x * dy).abs() <= radius
                    })
                    .min_by(|&a, &b| {
                        projection(&self.mobs[a]).total_cmp(&projection(&self.mobs[b]))
                    });
                if let Some(i) = target.filter(|_| self.tick > shot.start) {
                    self.impact(shot, i);
                } else if self.tick < shot.due {
                    self.shots.push(shot)
                }
            } else if self.tick >= shot.due {
                let Some(k) = shot.target else { continue };
                if matches!(shot.flight, Flight::Main) {
                    self.mobs[k].incoming -= shot.spec.damage;
                }
                if self.mobs[k].live() {
                    self.impact(shot, k);
                } else if matches!(shot.flight, Flight::Main) {
                    // Prefer a neighbour when the original target dies in flight.
                    if let Some(i) = self
                        .alive
                        .iter()
                        .copied()
                        .filter(|&j| self.mobs[j].live())
                        .min_by(|&a, &b| {
                            self.mobs[k]
                                .dist2(&self.mobs[a])
                                .total_cmp(&self.mobs[k].dist2(&self.mobs[b]))
                        })
                    {
                        self.impact(shot, i)
                    }
                }
            } else {
                self.shots.push(shot)
            }
        }
    }
}
