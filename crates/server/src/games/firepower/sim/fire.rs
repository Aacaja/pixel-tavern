//! Timers, delayed triggers and shot release. Every relay queues work for a later tick.
//! A single deck item can keep at most eight pending trigger rounds.
use super::*;

impl BattleSim {
    pub(super) fn advance_turrets(&mut self) {
        let t = self.tick;
        let has_targets = self.mobs.iter().any(Enemy::live);
        for u in 0..self.players.len() {
            for i in 0..self.players[u].deck.len() {
                let can_fire = has_targets || self.players[u].manual;
                let c = &mut self.players[u].deck[i];
                if let Some(start) = c.channel {
                    if (t - start) % 10 == 0 && can_fire {
                        self.water_beam(u, i);
                    }
                    continue;
                }
                if c.spec.cd == 0
                    && !c.spec.weapon()
                    && !matches!(c.spec.id, 16 | 17 | 35 | 46 | 83 | 85)
                    && matches!(c.spec.enchant, 1..=3 | 6 | 7 | 9 | 12 | 13)
                    && t > 0
                    && t % 80 == 0
                {
                    c.queue(t, Proc::Support);
                }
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
                    c.ready_at = t + 4;
                    let (_, action) = c.pending.pop_front().unwrap();
                    self.trigger(u, i, action, 1);
                }
                let c = &mut self.players[u].deck[i];
                if c.spec.cd > 0 && c.loaded >= c.spec.cd && c.ready_at <= t {
                    c.loaded = 0;
                    c.ready_at = t + 4;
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
            Proc::Support => {
                if self.on_use(u, i, false) {
                    let p = &mut self.players[u];
                    if let Some(index) = p.deck.iter().position(|c| c.spec.cd > 0) {
                        p.deck[index].queue(t + 4, Proc::Echo(None, 1));
                    }
                }
            }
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
                        if p.buff(index, true, a.haste, t) {
                            p.deck[i].report.support += 1;
                        }
                    }
                    17 | 85 => {
                        if p.buff(index, false, a.charge, t) {
                            p.deck[i].report.support += 1;
                        }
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
        p.deck[i].report.uses += 1;
        if p.last_stand && p.deck[i].rounds == 0 && a.cd > 0 {
            p.buff(i, false, a.cd / 2, t);
        }
        let twice = !repeat && (std::mem::take(&mut p.deck[i].doubled) || a.enchant == 12);
        p.feed_trains(i, t);
        if p.skills.has("K20") && p.deck[i].rounds == 0 && a.cd > 0 {
            p.deck[i].loaded = a.cd;
        }
        if let Some(center) = p.center {
            let hub = p.deck[center].spec;
            if center == i {
                for j in a.neighbors() {
                    p.buff(j, true, if p.skills.has("K04") { 80 } else { 40 }, t);
                }
            } else if hub.left == Some(i) || hub.right == Some(i) {
                p.buff(center, false, 20, t);
            }
        }
        if let Some((first, last)) = p.ends.filter(|_| p.skills.has("K22")) {
            if i == first {
                p.left_count += 1;
                if p.left_count % 2 == 0 {
                    p.deck[last].queue(t + 1, Proc::Fire(None));
                }
            }
        }
        if a.enchant == 9 {
            let target = (0..p.deck.len())
                .filter(|&j| j != i && p.deck[j].spec.cd > 0)
                .choose(&mut self.rng);
            if let Some(j) = target {
                if p.buff(j, true, a.enchanted_haste, t) {
                    p.deck[i].report.support += 1;
                }
            }
        }
        for side in a.neighbors() {
            let station = p.deck[side].spec;
            if station.id == 16 {
                if let Some(next) = if station.left == Some(i) {
                    station.right
                } else {
                    station.left
                } {
                    if p.deck[next].spec.cd > 0 {
                        p.deck[side].queue(t + 1, Proc::Relay(next));
                    }
                }
            }
            if station.id == 73 {
                if let Some(j) = if station.right == Some(i) {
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
                74 if i < j => {
                    p.buff(j, false, 20, t);
                }
                74 if i > j => {
                    poison = Some(p.firing_stats(j));
                }
                _ => (),
            }
        }
        if matches!(a.enchant, 1..=7 | 13)
            && !a.weapon()
            && !matches!(
                a.id,
                11 | 12 | 13 | 15 | 28 | 30 | 33 | 35 | 74 | 81 | 88 | 95 | 96 | 100 | 102
            )
        {
            let effect = p.firing_stats(i);
            if let Some(k) = self.alive.iter().copied().find(|&k| self.mobs[k].live()) {
                self.apply_elements(u, k, effect);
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
        let echo = self.on_use(u, i, repeat);
        let p = &mut self.players[u];
        let card = &mut p.deck[i];
        let a = card.spec;
        card.last = t;
        card.rounds += 1;
        let round = card.rounds;
        if echo {
            card.queue(t + 4, Proc::Echo(target, count));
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
            if a.gun() && p.skills.has("K09") {
                card.growth += 1;
            }
            if p.skills.has("K03") && a.width == 3 {
                for j in 0..p.deck.len() {
                    if j != i && p.deck[j].spec.width == 3 {
                        p.buff(j, false, 20, t);
                    }
                }
            }
            if p.skills.has("K06") {
                let j = p.deck.len() - 1 - i;
                if j != i && p.deck[j].spec.width == a.width {
                    p.buff(j, true, 40, t);
                }
            }
            if let Some((first, last)) = p.ends.filter(|_| p.skills.has("K22")) {
                if i == last {
                    p.buff(first, true, 40, t);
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
                if left.id == 46 {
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
            95 | 96 => {
                let mut effect = p.firing_stats(i);
                let targets: Vec<_> = self
                    .alive
                    .iter()
                    .copied()
                    .filter(|&k| self.mobs[k].live())
                    .collect();
                if a.id == 95 {
                    p.deck[i].counter = 0;
                } else if targets.len() == 1 {
                    effect.poison = (effect.poison + p.poison) * 5 - p.poison;
                }
                for j in targets {
                    self.apply_elements(u, j, effect);
                }
            }
            101 => {
                let spec = p.firing_stats(i);
                self.instant_volley(u, i, spec, round, self.alive.clone());
            }
            83 => {
                let target = (0..p.deck.len())
                    .filter(|&j| p.deck[j].spec.cd > 0 && p.deck[j].channel.is_none())
                    .choose(&mut self.rng);
                if let Some(j) = target {
                    if p.buff(j, true, 20, t) {
                        p.deck[i].report.support += 1;
                    }
                }
            }
            76 => {
                p.deck[i].channel = Some(t);
                if echo {
                    p.deck[i].spec.shots *= 2;
                }
                p.deck[i].loaded = a.cd;
                self.water_beam(u, i);
            }
            75 => {
                if let Some(k) = self.alive.iter().copied().find(|&k| self.mobs[k].live()) {
                    self.freeze(u, k, a.freeze);
                }
            }
            68 => {
                for j in 0..p.deck.len() {
                    if j != i {
                        if p.buff(j, false, a.train_charge, t) {
                            p.deck[i].report.support += 1;
                        }
                    }
                }
            }
            18 | 22 => {
                let duration = a.haste;
                for j in 0..p.deck.len() {
                    if j != i && (a.id == 22 || a.left == Some(j)) {
                        if p.buff(j, true, duration, t) {
                            p.deck[i].report.support += 1;
                        }
                    }
                }
            }
            74 => {
                for j in 0..self.mobs.len() {
                    let layers = self.mobs[j].poison.iter().sum::<i32>();
                    if layers > 0 && self.mobs[j].live() {
                        self.element_hit(
                            u,
                            Some(i),
                            j,
                            layers * if a.q == 2 { 3 } else { 5 },
                            true,
                        );
                    }
                }
            }
            31 => {
                let base = a.effect_damage + p.effect_bonus;
                for j in 0..self.mobs.len() {
                    let layers = self.mobs[j].fire.iter().sum::<i32>();
                    if layers > 0 {
                        // Reheat the team's existing fire without consuming it or igniting again.
                        let damage = base + a.q * layers;
                        self.element_hit(u, Some(i), j, damage, false);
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
                if a.id == 97 {
                    p.deck[i].counter = 0;
                }
                let growth = std::mem::take(&mut p.deck[i].growth);
                p.deck[i].spec.shots += growth;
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

    fn water_beam(&mut self, u: usize, card: usize) {
        let p = &self.players[u];
        let mut spec = p.firing_stats(card);
        let origin = p.y;
        let (x, y) = if p.manual {
            p.aim
        } else if let Some(j) = self.choose_target(u, spec) {
            (self.mobs[j].x, self.mobs[j].y)
        } else {
            return;
        };
        let len = x.hypot(y - origin);
        let (dx, dy) = if len > 0.001 {
            (x / len, (y - origin) / len)
        } else {
            // An end boss can stand directly on the turret while striking the wall.
            (1., 0.)
        };
        self.players[u].beam = Some([dx * 28., origin + dy * 28.]);
        let targets: Vec<_> = self
            .alive
            .iter()
            .copied()
            .filter(|&j| {
                let m = &self.mobs[j];
                m.live()
                    && m.x * dx + (m.y - origin) * dy >= 0.
                    && ((m.y - origin) * dx - m.x * dy).abs() <= 1.2
            })
            .collect();
        spec.pierce = 1;
        self.instant_volley(u, card, spec, 1, targets);
    }

    fn instant_volley(
        &mut self,
        u: usize,
        card: usize,
        spec: Stats,
        round: i32,
        targets: Vec<usize>,
    ) {
        let barrel = spec
            .right
            .filter(|&k| self.players[u].deck[k].spec.id == 91);
        let heavy = if barrel.is_some() { spec.shots / 4 } else { 0 };
        for j in targets {
            if !self.mobs[j].live() {
                continue;
            }
            if spec.id == 76 {
                self.wet(u, j, spec.wet);
            }
            for n in 0..(spec.shots - 3 * heavy) {
                if !self.mobs[j].live() {
                    break;
                }
                let roll = self.rng.gen_range(0..100);
                let mut spec = spec;
                if let Some(k) = barrel.filter(|_| n < heavy) {
                    self.players[u].deck[k].report.support += 1;
                    spec = spec.heavy_round(self.players[u].deck[k].spec);
                }
                self.impact(
                    Shot {
                        u,
                        card,
                        spec,
                        round,
                        target: Some(j),
                        ray: None,
                        start: self.tick,
                        due: self.tick,
                        roll,
                        flight: Flight::Main,
                    },
                    j,
                );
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
            39 | 40 | 84 | 98 => alive.max_by_key(|&k| self.mobs[k].hp),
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
        let beam = matches!(a.id, 6 | 10 | 14 | 37 | 39 | 77);
        let travel = match a.id {
            _ if beam => 1,
            3 | 11 | 33 | 35 | 55 | 72 => 12,
            4 | 8 | 71 => 9,
            _ => 5,
        };
        // Keep a burst represented by one pending entry, regardless of chain growth.
        let barrel = a
            .right
            .filter(|&i| self.players[u].deck[i].spec.id == 91 && a.weapon());
        let heavy = if barrel.is_some() { count / 4 } else { 0 };
        let count = if a.id == 1 {
            let consumed = if heavy > 0 { 4 } else { 1 };
            if count > consumed {
                self.volleys.push(Volley {
                    count: count - consumed,
                    due: t + 1,
                    ..v
                });
            }
            1
        } else {
            count - heavy * 3
        };
        for index in 0..count {
            let mut a = a;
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
            if let Some(j) = barrel.filter(|_| index < heavy) {
                a = a.heavy_round(p.deck[j].spec);
                p.deck[j].report.support += 1;
            }
            if !p.manual {
                p.aim = (x, y)
            }
            if let Some(k) = target {
                if a.weapon() {
                    self.mobs[k].incoming += a.damage * a.heavy.max(1)
                }
            }
            if a.weapon() {
                p.shots += 1;
                if p.skills.has("K07") && p.shots % 3 == 0 {
                    p.bonus += 2;
                }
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
                heavy: a.heavy > 0,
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
        // Resolve primers before detonators regardless of who joined first.
        let mut shots = std::mem::take(&mut self.shots);
        if self.players.len() > 1 {
            shots.sort_by_key(|shot| {
                let a = shot.spec;
                let primer =
                    a.oil > 0 || a.wet > 0 || a.enchant == 13 || matches!(a.id, 14 | 100 | 101);
                (!primer, a.wet == 0, a.fire > 0, a.id, shot.u, shot.card)
            });
        } else {
            shots.sort_by_key(|s| s.card);
        }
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
                            && along >= 0.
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
                    self.mobs[k].incoming -= shot.spec.damage * shot.spec.heavy.max(1);
                }
                if self.mobs[k].live() {
                    self.impact(shot, k);
                } else {
                    // A teammate can kill the next target while a bounce is in flight.
                    let visited = match shot.flight {
                        Flight::Main => 0,
                        Flight::Bounce { visited, .. } => visited,
                        Flight::Return { .. } => continue,
                    };
                    if let Some(i) = self
                        .alive
                        .iter()
                        .copied()
                        .filter(|&j| self.mobs[j].live() && visited & (1u128 << j) == 0)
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
