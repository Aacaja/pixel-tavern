//! Compile a player's fixed layout into combat values once at nightfall.
use super::*;

/// Values use 20 Hz ticks, percentage points, grid units and integer hit points.
#[derive(Clone, Copy, Default, Debug)]
pub(super) struct Stats {
    pub id: u8,
    pub width: u8,
    pub base_cd: i32,
    pub q: i32,
    pub enchant: u8,
    pub cd: i32,
    pub shots: i32,
    pub damage: i32,
    // Flat damage on non-weapon effects (furnace, powder keg and elemental enchantments).
    pub effect_damage: i32,
    pub crit: i32,
    pub crit_damage: i32,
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
    pub heavy: i32,
    pub bounces: u32,
    pub freeze: i32,
    pub ignore: i32,
    pub opening: i32,
    pub poisoned: i32,
    pub left: Option<usize>,
    pub right: Option<usize>,
}

impl Stats {
    // With a two-item loop the left and right slots can point at the same card.
    pub fn neighbors(self) -> impl Iterator<Item = usize> {
        self.left
            .into_iter()
            .chain(self.right.filter(|&j| Some(j) != self.left))
    }

    pub fn heavy_round(mut self, barrel: Stats) -> Self {
        self.heavy = 3 + 2 * barrel.q;
        self.bounces += (2 * barrel.q - 1) as u32;
        self.pierce = 1;
        self
    }

    pub fn weapon(&self) -> bool {
        self.damage > 0
    }
    fn offensive(&self) -> bool {
        self.weapon() || self.effect_damage > 0 || self.fire > 0 || self.poison > 0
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
            2 | 4 | 13 | 15 | 30 | 31 | 52 | 53 | 54 | 69 | 36 | 79 | 81 | 88 | 89 | 90 => 60,
            7 | 11 | 18 | 55 | 71 | 84 => 80,
            68 => rank([0, 0, 120, 100]),
            72 | 75 => 120,
            76 => 160,
            77 => 240,
            95 | 97 => 120,
            96 => 160,
            98 => 300,
            100 | 103 => 60,
            102 => 80,
            86 => 80,
            33 | 38 if q >= 2 => 50,
            33 | 38 => 80,
            22 if q == 3 => 30,
            32 | 65 | 70 => rank([0, 60, 60, 40]),
            10 | 12 | 14 | 22 | 28 => 40,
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
            32 => rank([0, 0, 6, 12]),
            97 => rank([0, 0, 30, 60]),
            98 => 500,
            101 => rank([0, 0, 60, 120]),
            103 => rank([0, 12, 26, 48]),
            77 => rank([0, 0, 34, 58]),
            79 => rank([0, 12, 20, 36]),
            84 => q * 70,
            86 => q * 6,
            89 => q * 24,
            90 => rank([9, 15, 24, 38]),
            36 => rank([7, 11, 16, 24]),
            37 => rank([0, 18, 48, 95]),
            39 => rank([0, 16, 45, 90]),
            40 => 20,
            43 => rank([0, 9, 24, 42]),
            52 => rank([7, 11, 23, 40]),
            53 => rank([12, 18, 42, 75]),
            54 => rank([8, 12, 25, 44]),
            55 => rank([0, 0, 155, 265]),
            65 => rank([12, 18, 42, 80]),
            69 => 1,
            70 => rank([0, 0, 5, 8]),
            71 => rank([0, 0, 8, 12]),
            72 => rank([0, 0, 145, 235]),
            76 => rank([0, 0, 45, 85]),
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
            77 => 3 * q,
            103 => 3,
            84 => 2,
            86 => q + 2,
            _ => 1,
        };
        a.radius = match id {
            98 => 3.,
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
            81 => q * 5,
            95 => 20,
            _ => 0,
        };
        a.poison = match id {
            88 => q * 4,
            74 => 6,
            96 => 15,
            33 => rank([2, 3, 12, 24]),
            _ => 0,
        };
        a.oil = match id {
            11 => 80,
            15 => rank([40, 60, 80, 120]),
            _ => 0,
        };
        a.wet = match id {
            13 => 100,
            76 | 36 | 103 => 40,
            102 => 60,
            _ => 0,
        };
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
            85 => 10 * q,
            _ => 0,
        };
        a.pierce = match id {
            6 => 6,
            52 => 3,
            _ => 1,
        };
        if id == 98 {
            a.ignore = 100;
        }
        if id == 53 {
            a.bounces = 3;
        }
        if id == 14 {
            a.arcs = 3
        }
        if matches!(id, 38 | 75) {
            a.freeze = 20
        }
        a.crit = match id {
            81 => q * 15,
            88 => 25,
            89 => 20,
            _ => 0,
        };
        if id == 84 {
            // The base crit multiplier is already 200%.
            a.crit_damage = 100 * (q - 2);
        }
        match enchant {
            6 => a.wet = a.wet.max(20),
            7 => a.oil = a.oil.max(20),
            9 => a.enchanted_haste = 20,
            _ => (),
        }
        a
    }

    // Resolve conversions on the live panel, without changing the donor or
    // turning pure elemental effects into projectile weapons.
    fn enchanted(mut self, bonus: i32) -> Self {
        let hit = if self.weapon() {
            self.damage + bonus
        } else {
            self.effect_damage.max(5 * (self.q + 1))
        };
        if self.id == 32 {
            self.poison += if self.enchant == 3 { hit * 2 } else { hit };
        }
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
            3 => self.effect_damage += hit.max(5 * self.fire.max(self.poison)),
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
            9 => self.ignore += 5 * (1 + q),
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

#[derive(Default, Debug)]
pub(super) struct Skills(std::collections::HashSet<String>);
impl Skills {
    pub fn has(&self, id: &str) -> bool {
        self.0.contains(id)
    }
}

#[derive(Default, Debug)]
pub(super) struct Card {
    pub channel: Option<i32>,
    pub report: protocol::FpCardResult,
    pub charged_until: i32,
    pub growth: i32,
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
    Support,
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
}

#[derive(Debug, Default)]
pub(super) struct Turret {
    pub y: f32,
    pub deck: Vec<Card>,
    pub skills: Skills,
    pub lone_weapon: bool,
    pub center: Option<usize>,
    pub ends: Option<(usize, usize)>,
    pub left_count: i32,
    pub motor: u128,
    pub wet_count: i32,
    pub controls: u32,
    pub last_stand: bool,
    pub beam: Option<[f32; 2]>,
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
    pub bonus: i32,
    pub effect_bonus: i32,
    pub crit: i32,
    pub fire: i32,
    pub poison: i32,
    // All rods observe the same three distinct cooldown completions on this board.
    pub rod_sources: u128,
    pub counts: [i32; 8],
}

impl Turret {
    fn boost_all_damage(&mut self, amount: i32) {
        self.bonus += amount;
        self.effect_bonus += amount;
    }

    pub fn firing_stats(&self, index: usize) -> Stats {
        let mut result = self.resolved_stats(index);
        if result.id == 97 {
            result.shots += self.deck[index].counter;
        }
        if result.id == 95 {
            result.fire += self.deck[index].counter;
        }
        // Keep earned rounds unscaled so each volley doubles its current total exactly once.
        if self.lone_weapon && result.weapon() {
            result.shots *= 2;
        }
        if result.effect_damage > 0 {
            result.effect_damage += self.effect_bonus;
        }
        result
    }

    // Resolve each donor separately on every volley. Copied stats never become
    // donors themselves, and a temporary gain never overwrites the original card.
    fn resolved_stats(&self, index: usize) -> Stats {
        let mut result = self.deck[index].spec;
        if result.id != 69 {
            if result.weapon() {
                result.damage += self.deck[index].bonus;
            } else {
                result.effect_damage += self.deck[index].bonus;
            }
            return result.enchanted(self.bonus);
        }
        let (mut damage, mut shots, mut fire) = (1, 1, 0);
        for (j, donor) in self.deck.iter().enumerate() {
            if donor.spec.id == 69 {
                continue;
            }
            let a = self.resolved_stats(j);
            damage = damage.max(a.damage).max(a.effect_damage);
            shots = shots.max(a.shots);
            fire = fire.max(a.fire);
        }
        // Replace the single fallback shot and point of damage, retaining this
        // copy's own loot and any extra rounds gained from skills.
        result.damage += damage - 1 + self.deck[index].bonus;
        result.shots += shots - 1;
        result.fire += fire;
        if result.q == 3 {
            result.damage = result.damage * 2 + self.bonus;
            result.shots *= 2;
            result.fire = result.fire * 2 + if result.fire > 0 { self.fire } else { 0 };
        }
        result.enchanted(self.bonus)
    }

    pub fn crit_factor(&self, a: Stats) -> f32 {
        let chance = a.crit + self.crit;
        let overflow = if self.skills.has("K10") {
            (chance - 100).max(0) * 2
        } else {
            0
        };
        let prism = a
            .left
            .map(|i| self.deck[i].spec)
            .filter(|b| b.id == 87)
            .map_or(0, |b| b.q * chance.min(100));
        2. + (overflow + prism + a.crit_damage) as f32 / 100.
    }

    pub fn panel(&self, i: usize) -> protocol::FpUltimate {
        let a = self.firing_stats(i);
        protocol::FpUltimate {
            damage: if a.weapon() {
                a.damage + self.bonus
            } else {
                a.effect_damage
            },
            fire: if a.fire > 0 { a.fire + self.fire } else { 0 },
            poison: if a.poison > 0 {
                a.poison + self.poison
            } else {
                0
            },
            shots: a.shots,
            crit: a.crit + self.crit,
            ignore: a.ignore,
            cooldown: a.cd as f32 / 20.,
        }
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
        let len = cards.len();
        let linked = self.skills.has("K04");
        if linked && len > 1 {
            cards[0].left = Some(len - 1);
            cards[len - 1].right = Some(0);
        }
        self.lone_weapon =
            self.skills.has("K01") && cards.iter().filter(|a| a.weapon()).count() == 1;
        if self.skills.has("K02") {
            let small = cards.iter().filter(|a| a.width == 1).count() as i32;
            self.boost_all_damage(4 * small);
            self.crit += 5 * small;
        }
        for a in &cards {
            if a.id == 80 {
                self.crit += 5 + 10 * a.q;
            }
        }
        let min_cd = cards
            .iter()
            .filter(|a| a.id != 69 && a.cd > 0)
            .map(|a| a.cd)
            .min()
            .unwrap_or(60);
        let first = cards.iter().position(|a| a.cd > 0);
        let last = cards.iter().rposition(|a| a.cd > 0);
        self.ends = first.zip(last).filter(|(a, b)| a != b);
        for (i, c) in self.deck.iter_mut().enumerate() {
            let mut a = cards[i];
            if a.id == 69 {
                a.cd = min_cd;
                a.base_cd = min_cd;
            }
            if a.enchant == 14 && a.offensive() {
                a.crit += 30;
            }
            if linked && matches!(a.id, 16 | 18) {
                a.haste *= 2;
            }
            for (left, side) in [(true, a.left), (false, a.right)] {
                let Some(j) = side else { continue };
                let b = cards[j];
                let factor = if linked { 2 } else { 1 };
                let rank = |v: [i32; 4]| v[b.q as usize] * factor;
                if b.enchant == 14 && !b.offensive() && (!left || a.left != a.right) {
                    a.crit += 15 * factor;
                }
                match b.id {
                    94 if !left && a.weapon() => {
                        if let Some(r) = b.right.filter(|&r| r != i && cards[r].weapon()) {
                            let base = Stats::base(cards[r].id, cards[r].q, 0).shots;
                            a.shots += factor * if b.q == 2 { (base + 1) / 2 } else { base };
                        }
                    }
                    24 if !left && a.weapon() => a.damage += rank([20, 30, 40, 55]),
                    25 if left && a.weapon() => a.shots += b.q * factor,
                    29 if !left && (a.fire > 0 || a.enchant == 1) => {
                        a.extra_fire += rank([1, 2, 3, 5])
                    }
                    34 if !left => a.poisoned += rank([4, 7, 11, 16]),
                    42 if !left || a.left != a.right => a.crit += rank([10, 20, 30, 40]),
                    _ => (),
                }
            }
            if a.weapon() {
                for hammer in cards.iter().filter(|b| b.id == 27) {
                    a.ignore += 5 * [1, 2, 3, 5][hammer.q as usize];
                }
            }
            c.spec = a;
            c.last = -100;
        }
    }

    pub fn complete_timer(&mut self, id: u8, tick: i32) {
        for c in &mut self.deck {
            if c.spec.id == 98 && id != 98 {
                c.spec.damage += 100;
            }
        }
        if self.skills.has("K19") {
            self.motor |= 1u128 << id;
            if self.motor.count_ones() >= 4 {
                self.motor = 0;
                self.bonus += 5;
                for i in 0..self.deck.len() {
                    self.buff(i, false, 20, tick);
                }
            }
        }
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

    pub fn critical(&mut self, source: Option<usize>, tick: i32) {
        for i in 0..self.deck.len() {
            let a = self.deck[i].spec;
            match a.id {
                77 if source.is_some() && source != Some(i) => {
                    self.buff(i, false, 40, tick);
                }
                78 => {
                    for j in a.neighbors() {
                        let b = &mut self.deck[j].spec;
                        if b.fire > 0 || b.enchant == 1 || b.id == 69 {
                            b.extra_fire += a.q;
                            self.deck[i].report.support += 1;
                        }
                    }
                }
                79 => {
                    self.boost_all_damage(2 * a.q);
                    self.deck[i].report.support += 1;
                }
                83 => self.deck[i].queue(tick + 1, Proc::Fire(None)),
                85 if source.is_some() && source == a.left => {
                    if let Some(j) = a.right {
                        self.deck[i].queue(tick + 1, Proc::Relay(j));
                    }
                }
                86 if source == Some(i) && self.deck[i].counter == 0 => {
                    self.deck[i].counter = 1;
                    self.deck[i].spec.shots += a.q + 1;
                }
                _ => (),
            }
        }
    }

    pub fn event(&mut self, ev: Event, tick: i32) {
        self.counts[ev as usize] += 1;
        match ev {
            Event::Haste => {
                for c in &mut self.deck {
                    if c.spec.id == 9 {
                        c.queue(tick + 1, Proc::Fire(None));
                    }
                }
            }
            Event::Hit if self.skills.has("K10") => self.crit += 1,
            Event::Explosion if self.skills.has("K13") => self.fire += 2,
            Event::Freeze if self.skills.has("K15") => self.bonus += 3,
            _ => (),
        }
    }
    pub fn buff(&mut self, index: usize, haste: bool, amount: i32, tick: i32) -> bool {
        let c = &mut self.deck[index];
        if c.spec.cd == 0 || c.channel.is_some() || amount <= 0 {
            return false;
        }
        if haste {
            c.haste += amount;
            self.weapon_hastes += 1;
            if self.skills.has("K21") {
                c.bonus += 5;
            }
            self.event(Event::Haste, tick);
        } else {
            if c.loaded >= c.spec.cd {
                return false;
            }
            c.loaded = (c.loaded + amount).min(c.spec.cd);
            c.charged_until = tick + 5;
            let orbital = c.spec.id == 98;
            self.event(Event::Charge, tick);
            if !orbital {
                if let Some(j) = self.deck.iter().position(|c| c.spec.id == 98) {
                    self.buff(j, false, 10, tick);
                }
            }
        }
        true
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
            skills: Skills(seat.skills.iter().map(|s| s.code.clone()).collect()),
            bonus: seat.bonus + if seat.drill { 20 } else { 0 },
            fire: seat.chemicals,
            poison: seat.chemicals,
            crit: seat.crit,
            last_stand: seat.last_stand,
            ..Self::default()
        };
        let mut positions = Vec::new();
        for item in &seat.deck {
            let id = code(&item.code);
            let mut a = Stats::base(id, i32::from(item.rank.min(3)), code(&item.enchant));
            a.base_cd = a.cd;
            if item.machined {
                a.cd = a.cd * 4 / 5;
            }
            let base_cd = a.cd;
            a.shots += item.extra_shots + i32::from(item.drill_shot);
            if id == 99 {
                let stacks = i32::from(seat.gold / 5);
                turret.boost_all_damage(stacks * (2 * a.q - 1));
                turret.crit += stacks * a.q;
            }
            for upgrade in &item.loot {
                let count = if turret.skills.has("K23") { 2 } else { 1 };
                for _ in 0..count {
                    a.loot(code(&upgrade.code), i32::from(upgrade.rank.min(3)));
                }
                if id == 65 {
                    a.shots -= count - 1;
                }
            }
            a.cd = a.cd.max((base_cd * 7 + 9) / 10);
            if a.weapon() {
                a.damage += item.damage
            }
            if a.fire > 0 || a.enchant == 1 {
                a.extra_fire += item.burn
            }
            let size = data::width(item);
            a.width = size;
            positions.push((item.slot, size));
            turret.deck.push(Card {
                spec: a,
                doubled: item.extra_round,
                ..Card::default()
            });
        }
        turret.arrange(&positions);
        if turret.deck.iter().any(|c| c.spec.id == 92) {
            let kinds: std::collections::HashSet<_> = turret
                .deck
                .iter()
                .map(|c| c.spec.base_cd)
                .filter(|&cd| cd > 0)
                .collect();
            let speed = 100 - 6 * kinds.len().min(6) as i32;
            for c in &mut turret.deck {
                c.spec.cd = (c.spec.cd * speed + 50) / 100;
            }
            if kinds.len() >= 6 {
                for i in 0..turret.deck.len() {
                    turret.buff(i, false, 40, 0);
                }
            }
        }
        if turret.skills.has("K05") {
            turret.center = positions
                .iter()
                .enumerate()
                .filter(|(i, _)| turret.deck[*i].spec.cd > 0)
                .min_by_key(|(_, (x, w))| (x * 2 + w).abs_diff(seat.capacity))
                .map(|(i, _)| i);
        }
        for i in 0..turret.deck.len() {
            let a = turret.deck[i].spec;
            if a.enchant == 15 {
                if a.cd > 0 {
                    turret.buff(i, false, a.cd / 2, 0);
                } else {
                    for j in a.neighbors() {
                        turret.buff(j, false, 20, 0);
                    }
                }
            }
            if a.width == 3 && a.cd > 0 && turret.skills.has("K03") {
                turret.deck[i].queue(0, Proc::Fire(None));
            }
            match a.id {
                20 => {
                    if let Some(r) = a
                        .right
                        .filter(|&r| turret.deck[r].spec.gun() && turret.deck[r].spec.id != 76)
                    {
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
