//! Compile a player's fixed layout into combat values once at nightfall.
use super::*;

/// Values use 20 Hz ticks, percentage points, grid units and integer hit points.
#[derive(Clone, Copy, Default, Debug)]
pub(super) struct Stats {
    pub id: u8,
    pub q: i32,
    pub enchant: u8,
    pub cd: i32,
    pub shots: i32,
    pub damage: i32,
    // Flat damage on non-weapon effects (furnace, powder keg and elemental enchantments).
    pub effect_damage: i32,
    pub crit: i32,
    pub radius: f32,
    pub fire: i32,
    pub poison: i32,
    pub extra_fire: i32,
    pub extra_poison: i32,
    pub oil: i32,
    pub wet: i32,
    pub haste: i32,
    pub enchanted_haste: i32,
    pub charge: i32,
    pub train_charge: i32,
    pub pierce: i32,
    pub arcs: i32,
    pub freeze: i32,
    pub ignore: i32,
    pub opening: i32,
    pub poisoned: i32,
    pub left: Option<usize>,
    pub right: Option<usize>,
}

impl Stats {
    pub fn weapon(&self) -> bool {
        self.damage > 0
    }
    pub fn gun(&self) -> bool {
        self.weapon() && self.cd > 0
    }

    fn base(id: u8, q: i32, enchant: u8) -> Self {
        let rank = |v: [i32; 4]| v[q as usize];
        let mut a = Self {
            id,
            q,
            enchant,
            shots: 1,
            pierce: 1,
            ..Self::default()
        };
        a.cd = match id {
            1 | 3 | 6 | 40 | 74 => 100,
            13 if q >= 2 => 40,
            2 | 4 | 13 | 30 | 31 | 53 | 69 => 60,
            7 | 11 | 18 | 55 | 71 => 80,
            68 => rank([0, 0, 120, 100]),
            72 => 120,
            33 | 38 if q >= 2 => 50,
            33 | 38 => 80,
            15 | 54 => 20,
            22 if q == 3 => 30,
            52 => 32,
            10 | 12 | 14 | 22 | 28 | 32 | 36 | 65 | 70 => 40,
            _ => 0,
        };
        a.damage = match id {
            1 => rank([5, 5, 6, 6]),
            2 => rank([12, 16, 23, 32]),
            3 => rank([40, 70, 110, 160]),
            4 => 12,
            6 => rank([0, 65, 145, 260]),
            7 => rank([16, 24, 32, 40]),
            8 => 32,
            9 => rank([0, 16, 16, 18]),
            10 => rank([0, 5, 8, 12]),
            14 => rank([12, 18, 48, 90]),
            32 => 3,
            36 => rank([7, 11, 16, 24]),
            37 => rank([0, 18, 48, 95]),
            39 => rank([0, 16, 45, 90]),
            40 => 20,
            43 => rank([0, 9, 24, 42]),
            52 => rank([5, 8, 18, 32]),
            53 => rank([12, 18, 42, 75]),
            54 => rank([5, 8, 18, 32]),
            55 => rank([0, 0, 155, 265]),
            65 => rank([12, 18, 42, 80]),
            69 => 1,
            70 => rank([0, 0, 5, 8]),
            71 => rank([0, 0, 8, 12]),
            72 => rank([0, 0, 145, 235]),
            _ => 0,
        };
        a.effect_damage = match id {
            31 => rank([0, 0, 60, 100]),
            35 => rank([0, 48, 120, 240]),
            _ => 0,
        };
        a.shots = match id {
            1 => rank([4, 6, 8, 12]),
            4 => q + 1,
            8 => q - 1,
            9 => q,
            71 => 4,
            _ => 1,
        };
        a.radius = match id {
            4 => 1.,
            3 => [1.2, 1.5, 1.8, 2.2][q as usize],
            8 | 33 | 37 => 1.6,
            11 => [1.8, 2.5, 3., 3.5][q as usize],
            35 => 2.,
            55 => {
                if q == 3 {
                    3.5
                } else {
                    3.
                }
            }
            _ => 0.,
        };
        a.fire = match id {
            12 => rank([4, 6, 9, 14]),
            28 => rank([2, 3, 10, 18]),
            30 => rank([4, 6, 9, 12]),
            72 => rank([0, 0, 16, 28]),
            _ => 0,
        };
        a.poison = match id {
            32 => q + 1,
            74 => 6,
            33 => rank([2, 3, 12, 24]),
            _ => 0,
        };
        a.oil = match id {
            11 => 80,
            15 => rank([40, 60, 80, 120]),
            _ => 0,
        };
        a.wet = if id == 13 { 100 } else { 0 };
        a.haste = match id {
            16 => 10 * q,
            18 => 20 * (q + 1),
            22 => 25,
            _ => 0,
        };
        if id == 68 {
            a.train_charge = 20;
        }
        a.charge = match id {
            17 => 20,
            19 => 20 * (q - 1),
            _ => 0,
        };
        a.pierce = match id {
            6 => 6,
            52 => 3,
            _ => 1,
        };
        if id == 14 {
            a.arcs = 3
        }
        if id == 38 {
            a.freeze = 20
        }
        match enchant {
            6 => a.wet = 20,
            7 => a.oil = 20,
            9 => a.enchanted_haste = 20,
            _ => (),
        }
        a
    }

    // Resolve conversions on the live panel, without changing the donor or
    // turning pure elemental effects into projectile weapons.
    fn enchanted(mut self, bonus: i32) -> Self {
        let hit = self.damage + bonus;
        if self.fire > 0 {
            self.fire += std::mem::take(&mut self.extra_fire);
        }
        if self.poison > 0 {
            self.poison += std::mem::take(&mut self.extra_poison);
        }
        match self.enchant {
            1 if self.fire > 0 => self.fire *= 2,
            1 if self.poison > 0 => self.fire = self.poison,
            1 => self.fire = (hit + 4) / 5,
            2 if self.poison > 0 => self.poison *= 2,
            2 if self.fire > 0 => self.poison = self.fire,
            2 => self.poison = (hit + 4) / 5,
            3 if self.weapon() => self.damage += hit,
            3 => self.effect_damage = 5 * self.fire.max(self.poison),
            _ => (),
        }
        if self.fire > 0 {
            self.fire += self.extra_fire;
        }
        if self.poison > 0 {
            self.poison += self.extra_poison;
        }
        self
    }

    fn loot(&mut self, id: u8, q: i32) {
        if self.id == 65 {
            self.shots += 1
        }
        match id {
            1 => self.damage += 1 + q,
            2 if self.id != 69 => self.cd -= 1 + q,
            3 => self.crit += [4, 7, 10, 15][q as usize],
            4 => self.extra_fire += q,
            5 => self.extra_poison += q,
            6 => {
                if self.haste > 0 {
                    self.haste += q + 1
                }
                if self.enchanted_haste > 0 {
                    self.enchanted_haste += q + 1
                }
            }
            7 => {
                if self.charge > 0 {
                    self.charge += q;
                }
                if self.train_charge > 0 {
                    self.train_charge += q;
                }
            }
            8 => self.radius += 0.1 * (q + 1) as f32,
            9 => self.ignore += 1 + q,
            10 => self.opening += [3, 5, 8, 12][q as usize],
            11 if self.freeze > 0 => self.freeze += q,
            13 => self.pierce += q - 1,
            14 if self.oil > 0 => self.oil += 10 * (1 + q),
            15 if self.wet > 0 => self.wet += 10 * (1 + q),
            16 => self.arcs += q - 1,
            _ => (),
        }
    }
}

/// Skill codes are shared with the shop. An absent skill returns zero,
/// while a learned skill has strength 1 (bronze) through 4 (diamond).
#[derive(Default, Debug)]
pub(super) struct Skills(std::collections::HashMap<String, i32>);

impl Skills {
    pub fn get(&self, id: &str) -> i32 {
        self.0.get(id).copied().unwrap_or_default()
    }
    pub fn has(&self, id: &str) -> bool {
        self.get(id) > 0
    }
    pub fn value(&self, id: &str, v: [i32; 4]) -> i32 {
        let n = self.get(id);
        if n == 0 {
            0
        } else {
            v[(n - 1) as usize]
        }
    }
    pub fn proc(&self, id: &str, total: i32, limits: [i32; 4]) -> bool {
        let limit = self.value(id, limits);
        limit > 0 && total % limit == 0
    }
}

#[derive(Default, Debug)]
pub(super) struct Card {
    pub spec: Stats,
    pub loaded: i32,
    pub haste: i32,
    pub counter: i32,
    pub natural: i32,
    pub rounds: i32,
    pub last: i32,
    pub ready_at: i32,
    pub bonus: i32,
    pub first_hit: i32,
    pub doubled: bool,
    pub pending: VecDeque<(i32, Proc)>,
    pub dropped: u32,
}

impl Card {
    pub fn queue(&mut self, due: i32, action: Proc) {
        if self.pending.len() < 8 {
            self.pending.push_back((due, action));
        } else {
            self.dropped += 1;
        }
    }
}

#[derive(Clone, Copy, Debug)]
pub(super) enum Proc {
    Fire(Option<usize>),
    Shatter(i32),
    Relay(usize),
    Echo(Option<usize>, i32),
    RepeatRelay(usize),
}

#[derive(Clone, Copy, Debug, PartialEq)]
#[repr(usize)]
pub(super) enum Event {
    Haste,
    Charge,
    Crit,
    Ignite,
    Explosion,
    Freeze,
    Kill,
    Hit,
    Clock,
}

#[derive(Debug, Default)]
pub(super) struct Turret {
    pub y: f32,
    pub deck: Vec<Card>,
    pub skills: Skills,
    pub first_gun: Option<usize>,
    pub slowest: Option<usize>,
    pub crit_mult: i32,
    pub crit_growth: i32,
    pub explosion_damage: i32,
    pub focus: Option<usize>,
    pub manual: bool,
    pub aim: (f32, f32),
    pub damage: i32,
    pub hits: i32,
    pub weapon_hastes: i32,
    pub kills: u32,
    pub shots: i32,
    pub crits: i32,
    pub reactions: i32,
    pub burn_ticks: i32,
    pub poison_kills: i32,
    pub non_bounce_hits: i32,
    pub ammo: i32,
    pub belt: Option<usize>,
    pub bonus: i32,
    pub crit: i32,
    pub fire: i32,
    pub poison: i32,
    pub electric: i32,
    // All rods observe the same three distinct cooldown completions on this board.
    pub rod_sources: u128,
    pub counts: [i32; 9],
    pub random: [i32; 8],
    pub buffs: VecDeque<(i32, bool, usize)>,
}

impl Turret {
    // Resolve each donor separately on every volley. Copied stats never become
    // donors themselves, and a temporary gain never overwrites the original card.
    pub fn firing_stats(&self, index: usize) -> Stats {
        let mut result = self.deck[index].spec;
        if self.belt == Some(index) {
            result.shots += self.ammo;
        }
        if result.id != 69 {
            result.damage += self.deck[index].bonus;
            if result.id == 14 {
                result.damage += self.electric;
            }
            return result.enchanted(self.bonus);
        }
        let (mut damage, mut shots, mut fire) = (1, 1, 0);
        for (j, donor) in self.deck.iter().enumerate() {
            if donor.spec.id == 69 {
                continue;
            }
            let a = self.firing_stats(j);
            damage = damage.max(a.damage).max(a.effect_damage);
            shots = shots.max(a.shots);
            fire = fire.max(a.fire);
        }
        // Replace the single fallback shot and point of damage, retaining this
        // copy's own loot and any extra rounds gained from skills.
        result.damage += damage - 1 + self.deck[index].bonus;
        result.shots += shots - 1;
        result.fire += fire;
        result.enchanted(self.bonus)
    }

    pub fn feed_trains(&mut self, source: usize, tick: i32) {
        for i in 0..self.deck.len() {
            if i != source && self.deck[i].spec.id == 68 {
                self.buff(i, false, 20, tick);
            }
        }
    }

    /// Compile positional modifiers only after cooldown, size and contact are known.
    fn arrange(&mut self, positions: &[(u8, u8)]) {
        let mut cards: Vec<Stats> = self.deck.iter().map(|c| c.spec).collect();
        for i in 1..cards.len() {
            if positions[i - 1].0 + positions[i - 1].1 == positions[i].0 {
                cards[i].left = Some(i - 1);
                cards[i - 1].right = Some(i);
            }
        }
        let unique = cards.iter().filter(|a| a.weapon()).count();
        let first = cards.iter().position(Stats::weapon);
        let last = cards.iter().rposition(Stats::weapon);
        self.first_gun = cards.iter().position(Stats::gun);
        self.belt = cards.iter().position(|a| matches!(a.id, 1 | 2 | 4));
        let timers = cards.iter().enumerate().filter(|(_, a)| a.gun());
        self.slowest = timers.clone().min_by_key(|(_, a)| -a.cd).map(|(i, _)| i);
        let fastest = timers.min_by_key(|(_, a)| a.cd).map(|(i, _)| i);
        let skills = &self.skills;
        let lone = skills.has("D01") && unique == 1;
        self.crit_mult = 2 * if lone { 2 } else { 1 } * if skills.has("D02") { 2 } else { 1 };
        self.crit += skills.get("D03") * 5 + if lone { 20 } else { 0 };
        self.bonus += skills.value("D04", [1, 2, 3, 5]) + if skills.has("F02") { 6 } else { 0 };
        self.fire += skills.get("X01") + if skills.has("F03") { 5 } else { 0 };
        self.poison += skills.value("X02", [1, 2, 4, 6]);

        for (i, c) in self.deck.iter_mut().enumerate() {
            let mut a = cards[i];
            for side in [a.left, a.right].into_iter().flatten() {
                let b = cards[side];
                let rank = |v: [i32; 4]| v[b.q as usize];
                match b.id {
                    24 if side > i && a.weapon() => a.damage += rank([20, 30, 40, 55]),
                    25 if side < i && a.weapon() => a.shots += b.q,
                    29 if side > i && (a.fire > 0 || a.enchant == 1) => {
                        a.extra_fire += rank([1, 2, 3, 5])
                    }
                    34 if side > i => a.poisoned += rank([4, 7, 11, 16]),
                    42 => a.crit += rank([10, 20, 30, 40]),
                    _ => (),
                }
            }
            if a.weapon() {
                for hammer in cards.iter().filter(|b| b.id == 27) {
                    a.ignore += [1, 2, 3, 5][hammer.q as usize];
                }
                for (pair, yes) in [
                    Some(i) == first,
                    Some(i) == last,
                    Some(i) == fastest,
                    Some(i) == self.slowest,
                    positions[i].1 == 1,
                    positions[i].1 == 2,
                    positions[i].1 == 3,
                    a.cd == 0,
                    a.enchant != 0,
                    a.enchant == 0,
                    unique == 1,
                    unique >= 4,
                ]
                .into_iter()
                .enumerate()
                {
                    if yes {
                        let heavy = matches!(pair, 3 | 6 | 10);
                        a.damage += skills.value(
                            &format!("W{:02}", pair * 2 + 1),
                            if heavy { [4, 8, 12, 18] } else { [2, 3, 5, 8] },
                        );
                    }
                }
            }
            c.spec = a;
            c.last = -100;
        }
    }

    pub fn complete_timer(&mut self, id: u8, tick: i32) {
        self.rod_sources |= 1u128 << id;
        if self.rod_sources.count_ones() == 3 {
            self.rod_sources = 0;
            for card in &mut self.deck {
                if card.spec.id == 39 {
                    card.queue(tick + 1, Proc::Fire(None));
                }
            }
        }
    }

    pub fn event(&mut self, ev: Event, tick: i32) {
        use Event::*;
        let index = ev as usize;
        self.counts[index] += 1;
        let n = self.counts[index];
        let s = &self.skills;
        if ev != Clock {
            let group = matches!(ev, Ignite | Kill | Hit);
            let limit = if group { 4 } else { 2 };
            let random = ["D05", "T04", "T08", "T12", "T16", "T20", "T24", "T28"][index];
            let frequent = [4, 3, 2, 1];
            let frequent_hits = [8, 6, 4, 2];
            match ev {
                Haste if s.proc("T01", n, frequent) => self.bonus += s.value("T01", [1, 2, 4, 7]),
                Charge if s.proc("T05", n, frequent) => self.bonus += s.value("T05", [1, 2, 4, 7]),
                Crit if s.proc("T09", n, frequent) => {
                    self.crit_growth += s.value("T09", [10, 15, 25, 40])
                }
                Ignite if s.proc("T13", n, frequent_hits) => {
                    self.poison += s.value("T13", [1, 2, 3, 5])
                }
                Explosion if s.proc("T17", n, frequent) => {
                    self.explosion_damage += s.value("T17", [12, 20, 32, 48])
                }
                Freeze => self.crit += s.value("T21", [3, 5, 8, 12]),
                Kill if s.proc("T25", n, frequent_hits) => self.crit += 5,
                Hit if s.proc("T29", n, frequent_hits) => {
                    self.bonus += s.value("T29", [1, 2, 4, 7])
                }
                _ => (),
            }
            if self.random[index] < limit * s.get(random) && self.buffs.len() < 128 {
                self.buffs.push_back((tick + 1, ev == Charge, index));
            }
        }
        let (threshold, burn) = match ev {
            Haste => {
                for c in &mut self.deck {
                    if c.spec.id == 9 {
                        c.queue(tick + 1, Proc::Fire(None))
                    }
                }
                (6, "R02")
            }
            Charge => {
                if s.proc("P05", n, [0, 4, 3, 2]) {
                    if let Some(i) = self.first_gun {
                        self.deck[i].spec.shots += 1
                    }
                }
                (5, "R05")
            }
            Crit => (5, "R08"),
            Hit => {
                if s.proc("P01", n, [0, 20, 16, 12]) {
                    self.ammo = (self.ammo + 1).min(s.value("P01", [0, 8, 10, 12]))
                }
                (25, "R11")
            }
            Kill => {
                if s.proc("L03", n, [0, 8, 6, 4]) {
                    self.bonus += 1
                }
                (10, "R14")
            }
            Clock => (1, "R17"),
            _ => return,
        };
        if n % threshold == 0 {
            if ev == Clock {
                self.crit += s.value("R16", [3, 5, 8, 12]);
            }
            self.fire += (s.get(burn) - 1).max(0);
        }
    }

    pub fn buff(&mut self, index: usize, haste: bool, amount: i32, tick: i32) -> bool {
        let c = &mut self.deck[index];
        if c.spec.cd == 0 || amount <= 0 {
            return false;
        }
        if haste {
            if c.haste >= 120 {
                return false;
            }
            c.haste = (c.haste + amount + self.skills.get("X07") * 2).min(120);
            if c.spec.gun() {
                self.weapon_hastes += 1;
                if self.skills.proc("P02", self.weapon_hastes, [0, 4, 3, 2]) {
                    self.bonus += self.skills.value("P02", [0, 2, 5, 9])
                }
            }
            self.event(Event::Haste, tick);
        } else {
            if c.loaded >= c.spec.cd {
                return false;
            }
            c.loaded = (c.loaded + amount + self.skills.value("X08", [2, 4, 6, 10])).min(c.spec.cd);
            self.event(Event::Charge, tick);
        }
        true
    }

    pub fn roll_buffs(&mut self, tick: i32, rng: &mut StdRng) {
        while let Some(&(due, haste, n)) = self.buffs.front() {
            if due > tick {
                break;
            }
            self.buffs.pop_front();
            let key = ["D05", "T04", "T08", "T12", "T16", "T20", "T24", "T28"][n];
            let group = matches!(n, 3 | 6 | 7);
            if self.random[n] >= self.skills.get(key) * if group { 4 } else { 2 } {
                continue;
            }
            let target = self
                .deck
                .iter()
                .enumerate()
                .filter(|(_, c)| {
                    c.spec.cd > 0
                        && if haste {
                            c.haste < 120
                        } else {
                            c.loaded < c.spec.cd
                        }
                })
                .map(|(i, _)| i)
                .choose(rng);
            if let Some(i) = target {
                if self.buff(i, haste, if group { 5 } else { 10 }, tick) {
                    self.random[n] += 1;
                }
            }
        }
    }
}

fn code(s: &str) -> u8 {
    s.get(1..).and_then(|n| n.parse().ok()).unwrap_or(0)
}

impl Turret {
    pub fn new(seat: &FpSeatView, y: f32) -> Self {
        let mut turret = Self {
            aim: (22., y),
            y,
            skills: Skills(
                seat.skills
                    .iter()
                    .map(|s| (s.code.clone(), 1 + i32::from(s.rank.min(3))))
                    .collect(),
            ),
            bonus: seat.bonus,
            crit: seat.crit,
            ..Self::default()
        };
        let mut positions = Vec::new();
        for item in &seat.deck {
            let id = code(&item.code);
            let mut a = Stats::base(id, i32::from(item.rank.min(3)), code(&item.enchant));
            let base_cd = a.cd;
            for upgrade in &item.loot {
                a.loot(code(&upgrade.code), i32::from(upgrade.rank.min(3)));
            }
            a.cd = a.cd.max((base_cd * 7 + 9) / 10);
            if id != 69 && a.gun() && turret.skills.has("F01") {
                a.cd = (a.cd * 13 + 5) / 10
            }
            if a.weapon() {
                a.damage += item.damage
            }
            if a.fire > 0 || a.enchant == 1 {
                a.extra_fire += item.burn
            }
            let size = data::size(&item.code);
            positions.push((item.slot, size));
            turret.deck.push(Card {
                spec: a,
                ..Card::default()
            });
        }
        turret.arrange(&positions);
        let first = turret.deck.iter().position(|c| c.spec.cd > 0);
        let last = turret.deck.iter().rposition(|c| c.spec.cd > 0);
        for (i, &(_, width)) in positions.iter().enumerate() {
            for (j, yes) in [
                Some(i) == first,
                Some(i) == last,
                Some(i) == turret.slowest,
                width == 1,
                width == 2,
                width == 3,
            ]
            .into_iter()
            .enumerate()
            {
                if yes {
                    let key = format!("O{:02}", j * 2 + 1);
                    turret.buff(
                        i,
                        false,
                        turret.skills.get(&key) * if j < 3 { 10 } else { 5 },
                        0,
                    );
                }
            }
            if turret.first_gun == Some(i) {
                turret.buff(i, false, turret.skills.value("S01", [20, 30, 40, 60]), 0);
            }
            if turret.skills.has("X19") {
                turret.buff(i, false, 40, 0);
            }
            turret.buff(i, true, turret.skills.value("S04", [0, 20, 30, 40]), 0);
            let a = turret.deck[i].spec;
            match a.id {
                20 => {
                    if let Some(r) = a.right.filter(|&r| turret.deck[r].spec.gun()) {
                        for round in 0..=a.q {
                            turret.deck[r].queue(round * 2, Proc::Fire(None));
                        }
                        turret.deck[i].last = 0;
                    }
                }
                35 | 55 => turret.deck[i].queue(0, Proc::Fire(None)),
                _ => (),
            }
        }
        turret
    }
}
