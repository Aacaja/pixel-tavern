//! Personal inventory. All transactions are applied to a copy by the engine.
use super::{data::*, Player};
use protocol::{FpItem, FpRank, FP_WAREHOUSE_CAP};
type Result<T = ()> = std::result::Result<T, String>;

pub fn free(items: &[FpItem], slot: u8, width: u8, cap: u8) -> bool {
    slot.checked_add(width).is_some_and(|end| {
        end <= cap
            && items
                .iter()
                .all(|b| end <= b.slot || b.slot + size(&b.code) <= slot)
    })
}
pub fn insert(items: &mut Vec<FpItem>, mut item: FpItem, slot: Option<u8>, cap: u8) -> Result {
    let width = size(&item.code);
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
            .checked_add(size(&item.code))
            .filter(|&n| n <= self.cap(bag))
            .ok_or("位置超出格数")?;
        // In one row, insert at the nearest feasible boundary. Keep the
        // original order and only move neighbours needed to make space.
        let cap = self.cap(bag);
        if old_bag == bag && !free(self.container(bag), slot, size(&item.code), cap) {
            let width = size(&item.code);
            let row = self.container(bag);
            let mut left = 0;
            let mut right: u8 = row.iter().map(|b| size(&b.code)).sum();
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
                    left += size(&b.code);
                    right -= size(&b.code);
                }
            }
            let (_, _, cut, start) = best;
            let mut pos = start;
            for b in row[..cut].iter_mut().rev() {
                b.slot = b.slot.min(pos - size(&b.code));
                pos = b.slot;
            }
            pos = start + width;
            for b in &mut row[cut..] {
                b.slot = b.slot.max(pos);
                pos = b.slot + size(&b.code);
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
            if b.slot < end && b.slot + size(&b.code) > slot {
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
            let free_at = free(self.container(old_bag), old_slot, size(&other.code), cap);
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
        let craft = self.skill("X16").map_or(0, |q| [2, 4, 6, 9][q as usize]);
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
                if weapon(&item.code) {
                    item.damage += craft
                }
            }
            b'J' => {
                item.loot.push(upgrade);
                self.seat.crit += i32::from(self.skill("X14").unwrap_or(0));
                if self.skill("P00").is_some() {
                    self.scrap += 1;
                    self.retrofit();
                }
            }
            b'E' => {
                item.enchant = upgrade.code;
                self.forged = true;
                self.seat.bonus += i32::from(self.skill("X15").unwrap_or(0));
            }
            _ => return Err("无法强化".into()),
        }
        Ok(())
    }
    pub fn retrofit(&mut self) {
        if let Some(q) = self.skill("P00") {
            let threshold = 3 - q;
            self.seat.bonus += i32::from(self.scrap / threshold);
            self.scrap %= threshold;
        }
    }
    pub fn combine(&mut self, id: u32, target: u32, day: u8) -> Result {
        let (item, _) = self.take(id)?;
        if !item.enchant.is_empty()
            || !item.loot.is_empty()
            || item.damage + item.burn > 0
            || item.bank > 0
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
    pub fn learn(&mut self, code: &str, rank: u8, _day: u8) -> Result<u8> {
        if code == "F02" {
            let cap = self.seat.capacity - 1;
            if self.seat.deck.iter().any(|b| b.slot + size(&b.code) > cap) {
                return Err("先腾出最右一格".into());
            }
            self.seat.capacity = cap;
        }
        let final_rank = if let Some(skill) = self.seat.skills.iter_mut().find(|s| s.code == code) {
            let q = if rank == skill.rank { rank + 1 } else { rank };
            if q <= skill.rank || q > pool()[code].max {
                return Err("无法继续升品".into());
            }
            skill.rank = q;
            q
        } else {
            self.seat.skills.push(FpRank {
                code: code.to_string(),
                rank,
            });
            rank
        };
        if code == "P00" {
            self.retrofit()
        }
        Ok(final_rank)
    }

    pub fn after_night(&mut self, day: u8) -> i32 {
        let repair = i32::from(self.skill("L02").unwrap_or(0));
        for i in 0..self.seat.deck.len() {
            let (prev, rest) = self.seat.deck.split_at_mut(i);
            let b = &mut rest[0];
            let left = prev.last_mut().filter(|a| a.slot + size(&a.code) == b.slot);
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
        repair
    }
}
