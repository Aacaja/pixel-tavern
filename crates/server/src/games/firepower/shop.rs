//! The three doors and their contents are rolled independently for each player.
use super::{data::*, Player};
use protocol::{FpItem, FpOffer, FpRank, FpRoute};
use rand::{seq::SliceRandom, Rng};

pub(super) const STORES: [&str; 5] = ["军火", "化工", "机械", "城防", "工坊"];

impl Player {
    fn id(&mut self) -> u32 {
        self.serial += 1;
        self.serial
    }
    pub fn begin_day(&mut self, day: u8) {
        self.day = day;
        self.seat.ready = false;
        self.seat.stop = 1;
        self.seat.capacity = capacity(day) - u8::from(self.skill("F02").is_some());
        self.seat.gold += match day {
            1 => 10,
            2..=4 => 12,
            5..=7 => 17,
            8..=10 => 22,
            _ => 28,
        };
        self.stops.shuffle(&mut self.rng);
        self.routes(day);
    }
    pub fn routes(&mut self, day: u8) {
        let stop = self.seat.stop;
        self.personal.routes.clear();
        self.personal.location.clear();
        self.personal.offers.clear();
        self.personal.bought = 0;
        self.personal.reroll = false;
        self.personal.reward.clear();
        if stop > 5 {
            return;
        }
        let mut stores = STORES;
        stores.shuffle(&mut self.rng);
        let route = |name: &str| FpRoute {
            name: name.into(),
            preview: vec![],
        };
        // Four single-shop stops and one double. An enchantment replaces a
        // building vendor only if something the player owns can use it.
        let mut shop = route(stores[0]);
        if stop == self.stops[0] {
            shop = route("技能");
        } else if stop == self.stops[1] {
            shop = route("战利品");
        } else if stop == self.stops[2] && matches!(day, 2 | 5 | 8 | 11) {
            let mut codes: Vec<_> = pool()
                .iter()
                .filter(|(code, c)| {
                    c.source == "附魔" && c.day <= day && !self.targets(code, 0, day).is_empty()
                })
                .map(|(code, _)| FpRank {
                    code: code.clone(),
                    rank: 0,
                })
                .collect();
            codes.shuffle(&mut self.rng);
            codes.truncate(2);
            if !codes.is_empty() {
                shop = FpRoute {
                    name: "附魔".into(),
                    preview: codes,
                };
            }
        }

        let work = if day >= 5 && self.rng.gen_bool(0.5) {
            "押运"
        } else {
            "搬运"
        };
        let other = if stop == self.stops[4] {
            stores[1]
        } else if stop == self.stops[3] && self.altars.contains(&day) {
            "祭坛"
        } else if day <= 3 && self.rng.gen_bool(0.5) {
            "拆箱"
        } else {
            "搜寻"
        };
        let mut choices = vec![shop, route(work), route(other)];
        choices.shuffle(&mut self.rng);
        self.personal.routes = choices;
    }

    fn skill_offer(&mut self, day: u8) -> Option<FpRank> {
        let rolled = quality(day, &mut self.rng);
        for rank in (0..=rolled).rev() {
            let mut stores = ["军火商", "机械师", "化学家", "战利品商人"];
            stores.shuffle(&mut self.rng);
            for shop in stores {
                let mut list: Vec<_> = pool()
                    .iter()
                    .filter(|(code, c)| {
                        c.source == "商人"
                            && c.shop == shop
                            && c.day <= day
                            && !self.recent.contains(code)
                            && !self.personal.offers.iter().any(|o| o.code == **code)
                            && rank >= c.min
                            && rank <= c.max
                            && self.skill(code).is_none_or(|old| {
                                rank > old || (rank == old && rank < ceiling(day).min(c.max))
                            })
                    })
                    .map(|(code, _)| code)
                    .collect();
                if list.is_empty() {
                    continue;
                }
                let diamond = rank == 3 && self.rng.gen_bool(0.4);
                let upgrade = self.rng.gen_bool(0.2);
                for priority in 0..2 {
                    let preferred: Vec<_> = list
                        .iter()
                        .copied()
                        .filter(|&code| match priority {
                            0 => diamond && pool()[code].min == 3,
                            _ => upgrade && self.skill(code).is_some(),
                        })
                        .collect();
                    if !preferred.is_empty() {
                        list = preferred;
                        break;
                    }
                }
                let code = (*list.choose(&mut self.rng)?).clone();
                return Some(FpRank { code, rank });
            }
        }
        None
    }
    fn stock(&mut self, code: String, rank: u8) {
        let price = if code.starts_with('E') && self.forged {
            4
        } else {
            price(&code, rank)
        };
        let id = self.id();
        let targets = self.targets(&code, rank, self.day);
        self.personal.offers.push(FpOffer {
            id,
            code,
            rank,
            price,
            targets,
        })
    }
    pub fn visit(&mut self, index: u8) -> Result<(), String> {
        let route = self
            .personal
            .routes
            .get(index as usize)
            .cloned()
            .ok_or("路线已变化")?;
        self.personal.routes.clear();
        self.personal.location = route.name;
        match self.personal.location.as_str() {
            "搬运" => self.seat.gold += 3,
            "押运" => self.seat.gold += 4,
            "拆箱" => {
                self.seat.gold += 1;
                self.gift(self.day, 0);
            }
            "搜寻" => {
                let rank = quality(self.day, &mut self.rng);
                self.gift(self.day, rank);
            }
            "祭坛" => {
                let contract = self.contracts.pop().ok_or("祭坛已关闭")?;
                self.stock(contract.into(), 3);
            }
            "附魔" => {
                for item in route.preview {
                    self.stock(item.code, item.rank);
                }
            }
            _ => {
                self.personal.reroll = true;
                self.refill();
            }
        }
        Ok(())
    }

    fn candidates(&self, source: &str, rank: u8) -> Vec<&'static String> {
        pool()
            .iter()
            .filter(|(code, c)| {
                c.source == source
                    && c.day <= self.day
                    && c.min <= rank
                    && rank <= c.max
                    && !self.personal.offers.iter().any(|o| o.code == **code)
            })
            .map(|(code, _)| code)
            .collect()
    }
    fn refill(&mut self) {
        self.personal.offers.clear();
        if self.personal.location == "技能" {
            for _ in 0..3 {
                if let Some(skill) = self.skill_offer(self.day) {
                    self.stock(skill.code, skill.rank);
                }
            }
            self.recent = self
                .personal
                .offers
                .iter()
                .map(|o| o.code.clone())
                .collect();
            return;
        }
        let loot = self.personal.location == "战利品";
        let source = if loot { "战利品" } else { "建筑" };
        // Preserve lower tiers for merging. Only the last building compensates
        // for a shop that would otherwise miss the late-game quality floor.
        let floor = match self.day {
            _ if loot => 0,
            10.. => 3,
            7..=9 => 2,
            _ => 0,
        };
        let mut best = 0;
        for i in 0..4 {
            let rank = quality(self.day, &mut self.rng);
            let list = self.candidates(source, rank);
            let preferred: Vec<_> = list
                .iter()
                .copied()
                .filter(|&code| {
                    if loot {
                        i < 2 && !self.targets(code, rank, self.day).is_empty()
                    } else {
                        i < 2 && pool()[code].shop == self.personal.location
                    }
                })
                .collect();
            let pick = if preferred.is_empty() {
                list
            } else {
                preferred
            };
            if let Some(code) = pick.choose(&mut self.rng) {
                // Promote the actual draw without rerolling its identity.
                let rank = if i == 3 && best < floor {
                    rank.max(floor).min(pool()[*code].max)
                } else {
                    rank
                };
                best = best.max(rank);
                self.stock((*code).clone(), rank);
            }
        }
    }
    pub fn reroll(&mut self) -> Result<(), String> {
        if !self.personal.reroll {
            return Err("已换过货".into());
        }
        let free = self.personal.location == "战利品"
            && self.personal.offers.iter().all(|o| o.targets.is_empty());
        if !free {
            self.seat.gold = self.seat.gold.checked_sub(1).ok_or("金币不足")?
        }
        self.personal.reroll = false;
        self.refill();
        Ok(())
    }
    pub fn gift(&mut self, day: u8, rank: u8) {
        let mut options: Vec<_> = pool()
            .iter()
            .filter(|(_, c)| c.source == "战利品" && c.day <= day && c.min <= rank)
            .map(|(code, _)| code)
            .collect();
        options.shuffle(&mut self.rng);
        let code = options[0].clone();
        let item = FpItem {
            id: self.id(),
            rank,
            sale: price(&code, rank) / 2,
            code: code.clone(),
            ..Default::default()
        };
        self.personal.reward.push(FpRank { code, rank });
        if self.add(item.clone(), true, None).is_err() {
            self.personal.tray.push(item);
        }
    }
    pub fn buy(
        &mut self,
        id: u32,
        bag: bool,
        slot: Option<u8>,
        target: Option<u32>,
    ) -> Result<(), String> {
        let i = self
            .personal
            .offers
            .iter()
            .position(|o| o.id == id)
            .ok_or("已售出")?;
        let o = self.personal.offers.remove(i);
        self.seat.gold = self.seat.gold.checked_sub(o.price).ok_or("金币不足")?;
        let code = o.code;
        let rank = o.rank;
        match pool()[&code].source.as_str() {
            "建筑" | "战利品" => {
                if code.starts_with('J') {
                    if self.personal.bought >= 2 {
                        return Err("每店限购两件".into());
                    }
                    if let Some(q) = self.skill("X13") {
                        self.seat.gold += u16::from(q.saturating_sub(1));
                    }
                    self.personal.bought += 1;
                }
                if let Some(target) = target {
                    self.boost(FpRank { code, rank }, target, self.day)?
                } else {
                    let stash = bag || code.starts_with('J');
                    let item = FpItem {
                        id,
                        code,
                        rank,
                        sale: o.price / 2,
                        ..Default::default()
                    };
                    if !stash && slot.is_none() && self.add(item.clone(), false, None).is_ok() {
                        return Ok(());
                    }
                    self.add(item, stash || slot.is_none(), slot)?
                }
            }
            "附魔" => {
                self.boost(FpRank { code, rank }, target.ok_or("请选择装备")?, self.day)?;
                self.personal.offers.clear();
            }
            _ => {
                self.learn(&code, rank, self.day)?;
            }
        }
        Ok(())
    }
    pub fn refresh_targets(&mut self) {
        for i in 0..self.personal.offers.len() {
            let o = &self.personal.offers[i];
            self.personal.offers[i].targets = self.targets(&o.code, o.rank, self.day);
        }
    }
}
