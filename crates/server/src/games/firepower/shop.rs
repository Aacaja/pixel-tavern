//! The three doors and their contents are rolled independently for each player.
use super::{data::*, Player};
use protocol::{FpItem, FpOffer, FpRank, FpRoute};
use rand::{seq::SliceRandom, Rng};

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
        if day == 1 {
            let first = self.stops.iter().position(|&stop| stop == 1).unwrap();
            self.stops.swap(4, first);
        }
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
        if day == 1 && stop == 1 {
            self.personal.location = "武器".into();
            self.personal.reroll = true;
            self.refill();
            return;
        }
        let route = |name: &str, quality: u8| FpRoute {
            name: name.into(),
            quality,
            ..Default::default()
        };
        let store = if stop == self.stops[0] {
            "技能"
        } else {
            "物品"
        };
        let work = if day >= 5 && self.rng.gen_bool(0.5) {
            route("押运", 1)
        } else {
            route("搬运", 0)
        };
        let mut event = if stop == self.stops[3] && self.altars.contains(&day) {
            route("祭坛", 3)
        } else if stop == self.stops[1] {
            route("战利品", quality(day, &mut self.rng))
        } else if day <= 3 && self.rng.gen_bool(0.5) {
            route("拆箱", 0)
        } else {
            route("补给", quality(day, &mut self.rng))
        };
        // At most one enchantment roll per day. Echo occupies only the
        // rare diamond outcome, including when there is just one target.
        if day >= 2 && stop == self.stops[2] && self.rng.gen_bool(0.20) {
            let echo = day >= 7 && self.rng.gen_bool(0.05);
            let eligible: Vec<_> = pool()
                .iter()
                .filter(|(code, c)| {
                    c.source == "附魔"
                        && c.day <= day
                        && (code.as_str() == "E12") == echo
                        && !self.targets(code, 0, day).is_empty()
                })
                .map(|(code, _)| code.clone())
                .collect();
            if let Some(code) = eligible.choose(&mut self.rng) {
                event = route("附魔", if echo { 3 } else { 2 });
                event.preview.push(FpRank {
                    code: code.clone(),
                    rank: 0,
                });
            }
        }
        let mut choices = vec![route(store, 0), work, event];
        choices.shuffle(&mut self.rng);
        self.personal.routes = choices;
    }

    fn skill_offer(&mut self, day: u8) -> Option<FpRank> {
        let rolled = quality(day, &mut self.rng);
        for rank in (0..=rolled).rev() {
            let mut candidates: Vec<_> = pool()
                .iter()
                .filter(|(code, c)| {
                    c.source == "商人"
                        && c.day <= day
                        && c.min <= rank
                        && rank <= c.max
                        && !self.recent.contains(code)
                        && !self.personal.offers.iter().any(|o| o.code == **code)
                        && self.skill(code).is_none_or(|q| q < c.max)
                })
                .map(|(code, _)| code)
                .collect();
            if self.rng.gen_bool(0.2) && candidates.iter().any(|k| self.skill(k).is_some()) {
                candidates.retain(|k| self.skill(k).is_some());
            }
            if let Some(code) = candidates.choose(&mut self.rng) {
                return Some(FpRank {
                    code: (*code).clone(),
                    rank: self.skill(code).unwrap_or(rank),
                });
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
        self.personal.offers.clear();
        self.personal.reroll = false;
        self.personal.location = route.name;
        match self.personal.location.as_str() {
            "搬运" => self.seat.gold += 3,
            "押运" => self.seat.gold += 4,
            "拆箱" => {
                self.seat.gold += 1;
                self.gift(self.day, 0);
            }
            "补给" => self.seat.gold += 2 + 2 * u16::from(route.quality),
            "战利品" => {
                self.gift(self.day, route.quality);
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
        let opening = self.personal.location == "武器";
        let mut best = 0;
        for i in 0..4 {
            let mut rank = quality(self.day, &mut self.rng);
            if i == 3 {
                let floor = match self.day {
                    10.. => 3,
                    7..=9 => 2,
                    _ => 0,
                };
                if best < floor {
                    rank = rank.max(floor);
                }
            }
            let mut candidates: Vec<_> = pool()
                .iter()
                .filter_map(|(code, c)| {
                    if c.source != "建筑"
                        || c.day > self.day
                        || (opening && !gun(code))
                        || self.personal.offers.iter().any(|o| o.code == *code)
                    {
                        return None;
                    }
                    let owned = self.owned().find(|b| b.code == *code);
                    let q = owned.map_or(rank, |b| b.rank);
                    if q < c.min || q > c.max || owned.is_some() && q == c.max {
                        return None;
                    }
                    Some((code, q))
                })
                .collect();
            if i == 3 && best < rank && candidates.iter().any(|(_, q)| *q >= rank) {
                candidates.retain(|(_, q)| *q >= rank);
            }
            if let Some(&(code, q)) = candidates.choose(&mut self.rng) {
                best = best.max(q);
                self.stock(code.clone(), q);
            }
        }
    }
    pub fn reroll(&mut self) -> Result<(), String> {
        if !self.personal.reroll {
            return Err("已换过货".into());
        }
        self.seat.gold = self.seat.gold.checked_sub(2).ok_or("金币不足")?;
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
        if let Some(q) = self.skill("X13") {
            self.seat.gold += u16::from(q.saturating_sub(1));
        }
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
        if code.starts_with('B') {
            let existing = self
                .owned()
                .find(|item| item.code == code)
                .map(|item| item.id);
            if let Some(id) = existing {
                return self.boost(FpRank { code, rank }, id, self.day);
            }
        }
        match pool()[&code].source.as_str() {
            "建筑" => {
                if let Some(target) = target {
                    self.boost(FpRank { code, rank }, target, self.day)?
                } else {
                    let stash = bag;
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
