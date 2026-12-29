//! Personal inventory. All transactions are applied to a copy by the engine.
use super::{data::*, Player};
use protocol::{FpItem, FpRank, FP_WAREHOUSE_CAP};
type Result<T = ()> = std::result::Result<T, String>;

pub fn free(items: &[FpItem], slot: u8, width: u8, cap: u8) -> bool {
    slot.checked_add(width).is_some_and(|end| {
        end <= cap
            && items
                .iter()
                .all(|b| end <= b.slot || b.slot + super::data::width(b) <= slot)
    })
}
pub fn insert(items: &mut Vec<FpItem>, mut item: FpItem, slot: Option<u8>, cap: u8) -> Result {
    let width = super::data::width(&item);
    item.slot = match slot {
        Some(s) if free(items, s, width, cap) => s,
        Some(_) => return Err("这里放不下".into()),
        None => (0..cap)
            .find(|&s| free(items, s, width, cap))
            .ok_or("没有连续空位")?,
    };
    items.push(item);
    items.sort_by_key(|b| b.slot);
    Ok(())
}
impl Player {
    pub fn owned(&self) -> impl Iterator<Item = &FpItem> {
        self.seat.deck.iter().chain(&self.personal.bag)
    }
    fn container(&mut self, bag: bool) -> &mut Vec<FpItem> {
        if bag {
            &mut self.personal.bag
        } else {
            &mut self.seat.deck
        }
    }
    fn cap(&self, bag: bool) -> u8 {
        if bag {
            FP_WAREHOUSE_CAP
        } else {
            self.seat.capacity
        }
    }
    pub fn add(&mut self, item: FpItem, bag: bool, slot: Option<u8>) -> Result {
        if !bag && !item.code.starts_with('B') {
            return Err("战利品请放进箱子或拖到装备上".into());
        }
        let cap = self.cap(bag);
        insert(self.container(bag), item, slot, cap)
    }
    pub fn take(&mut self, id: u32) -> Result<(FpItem, bool)> {
        for (items, bag) in [
            (&mut self.seat.deck, false),
            (&mut self.personal.bag, true),
            (&mut self.personal.tray, true),
        ] {
            if let Some(i) = items.iter().position(|b| b.id == id) {
                return Ok((items.remove(i), bag));
            }
        }
        Err("物品已移动".into())
    }
    pub fn move_item(&mut self, id: u32, bag: bool, slot: u8) -> Result {
        let (item, old_bag) = self.take(id)?;
        let old_slot = item.slot;
        let end = slot
            .checked_add(width(&item))
            .filter(|&n| n <= self.cap(bag))
            .ok_or("位置超出格数")?;
        // In one row, insert at the nearest feasible boundary. Keep the
        // original order and only move neighbours needed to make space.
        let cap = self.cap(bag);
        if old_bag == bag && !free(self.container(bag), slot, width(&item), cap) {
            let width = width(&item);
            let row = self.container(bag);
            let mut left = 0;
            let mut right: u8 = row.iter().map(|b| super::data::width(b)).sum();
            if right + width > cap {
                return Err("没有足够的空格".into());
            }
            let mut best = (u8::MAX, u8::MAX, 0, 0);
            for cut in 0..=row.len() {
                let start = slot.clamp(left, cap - width - right);
                let boundary = row.get(cut).map_or(cap, |b| b.slot);
                let desired = if old_slot < slot { end } else { slot };
                best = best.min((start.abs_diff(slot), boundary.abs_diff(desired), cut, start));
                if let Some(b) = row.get(cut) {
                    left += super::data::width(b);
                    right -= super::data::width(b);
                }
            }
            let (_, _, cut, start) = best;
            let mut pos = start;
            for b in row[..cut].iter_mut().rev() {
                b.slot = b.slot.min(pos - super::data::width(b));
                pos = b.slot;
            }
            pos = start + width;
            for b in &mut row[cut..] {
                b.slot = b.slot.max(pos);
                pos = b.slot + super::data::width(b);
            }
            row.insert(
                cut,
                FpItem {
                    slot: start,
                    ..item
                },
            );
            return Ok(());
        }
        let mut displaced = Vec::new();
        self.container(bag).retain(|b| {
            if b.slot < end && b.slot + super::data::width(b) > slot {
                displaced.push(b.clone());
                false
            } else {
                true
            }
        });
        self.add(item, bag, Some(slot))?;
        for other in displaced {
            if !old_bag && !other.code.starts_with('B') {
                return Err("战利品不能上阵".into());
            }
            let cap = self.cap(old_bag);
            let free_at = free(
                self.container(old_bag),
                old_slot,
                super::data::width(&other),
                cap,
            );
            self.add(other, old_bag, free_at.then_some(old_slot))?;
        }
        Ok(())
    }

    pub fn targets(&self, code: &str, rank: u8, _day: u8) -> Vec<u32> {
        self.owned()
            .filter(|b| {
                if code.starts_with('B') {
                    b.code == code && b.rank == rank && rank < pool()[code].max
                } else {
                    accepts(b, code)
                }
            })
            .map(|b| b.id)
            .collect()
    }
    pub fn boost(&mut self, upgrade: FpRank, target: u32, day: u8) -> Result {
        if !self
            .targets(&upgrade.code, upgrade.rank, day)
            .contains(&target)
        {
            return Err("无法作用于这件装备".into());
        }
        let item = self
            .seat
            .deck
            .iter_mut()
            .chain(&mut self.personal.bag)
            .find(|b| b.id == target)
            .ok_or("未找到装备")?;
        match upgrade.code.as_bytes()[0] {
            b'B' => {
                item.rank += 1;
                item.sale = price(&item.code, item.rank) / 2 + item.bank;
            }
            b'J' => item.loot.push(upgrade),
            b'E' => item.enchant = upgrade.code,
            _ => return Err("无法强化".into()),
        }
        Ok(())
    }
    pub fn combine(&mut self, id: u32, target: u32, day: u8) -> Result {
        let (item, _) = self.take(id)?;
        if !item.enchant.is_empty()
            || !item.loot.is_empty()
            || item.damage + item.burn > 0
            || item.bank > 0
            || item.compact
            || item.machined
            || item.extra_shots > 0
        {
            return Err("请将未强化的同级装备拖到主装备上".into());
        }
        self.boost(
            FpRank {
                code: item.code,
                rank: item.rank,
            },
            target,
            day,
        )
    }
    pub fn after_night(&mut self, day: u8) -> i32 {
        self.seat.drill = false;
        self.seat.last_stand = false;
        for b in self.seat.deck.iter_mut().chain(&mut self.personal.bag) {
            b.drill_shot = false;
            b.extra_round = false;
        }
        self.seat.oil_start = false;
        self.seat.shield = 0;
        for i in 0..self.seat.deck.len() {
            let (prev, rest) = self.seat.deck.split_at_mut(i);
            let b = &mut rest[0];
            let left = prev
                .last_mut()
                .filter(|a| a.slot + super::data::width(a) == b.slot);
            match b.code.as_str() {
                "B64" => {
                    if let Some(a) = left.filter(|a| weapon(&a.code)) {
                        a.damage += i32::from(b.rank)
                    }
                }
                "B66" => {
                    if let Some(a) = left {
                        a.burn += i32::from(b.rank)
                    }
                }
                _ => {}
            }
        }
        // Collect rewards before adding loot to the same inventory.
        let mut gifts = vec![];
        if self.skill("K23").is_some() {
            gifts.extend([quality(day, &mut self.rng), quality(day, &mut self.rng)]);
        }
        for item in self.seat.deck.iter_mut().chain(&mut self.personal.bag) {
            match item.code.as_str() {
                "B63" => gifts.push(item.rank.saturating_sub(1)),
                "B67" => {
                    item.bank += u16::from(item.rank) + 1;
                    item.sale = price(&item.code, item.rank) / 2 + item.bank;
                }
                _ => {}
            }
        }
        for q in gifts {
            self.gift(day, q)
        }
        0
    }
}

// Run the same modifier pipeline as combat, against a copy of the selected item.
impl Player {
    fn preview_panel(&self, item: &FpItem) -> protocol::FpUltimate {
        let mut seat = self.seat.clone();
        let index = if let Some(i) = seat.deck.iter().position(|b| b.id == item.id) {
            seat.deck[i] = item.clone();
            i
        } else {
            seat.deck = vec![item.clone()];
            0
        };
        super::sim::item_panel(&seat, index)
    }
    pub fn previews(&self) -> Vec<protocol::FpPreview> {
        let mut previews = vec![];
        for b in self.owned().filter(|b| b.code.starts_with('B')) {
            let mut before = None;
            let mut add = |source: u32, after: FpItem| {
                previews.push(protocol::FpPreview {
                    source,
                    target: b.id,
                    before: before.get_or_insert_with(|| self.preview_panel(b)).clone(),
                    after: self.preview_panel(&after),
                });
            };
            for o in &self.personal.offers {
                if !o.targets.contains(&b.id) {
                    continue;
                }
                let mut after = b.clone();
                if o.code.starts_with('B') {
                    after.rank += 1;
                    if after.enchant.is_empty() {
                        after.enchant = o.enchant.clone();
                    }
                } else if o.code.starts_with('E') {
                    after.enchant = o.code.clone();
                } else {
                    after.loot.push(FpRank {
                        code: o.code.clone(),
                        rank: o.rank,
                    });
                }
                add(o.id, after);
            }
            for loot in self
                .personal
                .bag
                .iter()
                .chain(&self.personal.tray)
                .filter(|l| l.code.starts_with('J') && accepts(b, &l.code))
            {
                let mut after = b.clone();
                after.loot.push(FpRank {
                    code: loot.code.clone(),
                    rank: loot.rank,
                });
                add(loot.id, after);
            }
            if self.personal.event_targets.contains(&b.id) {
                let mut after = b.clone();
                match self.personal.location.as_str() {
                    "精密装填" => after.extra_shots += 2,
                    "应急改装" => after.drill_shot = true,
                    "遗迹锻炉" | "军工流水线" | "熟练铁匠" => after.rank += 1,
                    "精密车床" => after.machined = true,
                    "弹道研究所" => after.extra_shots += 1,
                    _ => continue,
                }
                add(0, after);
            }
        }
        previews
    }
}
