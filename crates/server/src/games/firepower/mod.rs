pub mod data;
pub mod sim;

use std::collections::{HashMap, HashSet};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use protocol::{
    ActionOutcome, EnginePlayer, FirepowerView, FpAction, FpBattleFrame, FpBattleKind,
    FpBattleSummary, FpBuildingInst, FpBuildingKind, FpEnchant, FpKeyMoment, FpMaterials,
    FpModuleItem, FpModuleKind, FpSeatView, FpShopOffer, FpShopPref, FpSide, FpSpecialMat,
    FpStage, GameAction, GameEngine, GameMode, GameView, StatDelta, FP_CARRIER_GROUPS,
    FP_MAX_DECK_SLOTS, FP_WALL_MAX_HP, FP_WAREHOUSE_CAP,
};

use self::data::{act_boss_brief, generate_campaign, PlannedBattle, Rng64};
use self::sim::{resolve_deck_adjacency, BattleSim};

#[derive(Debug, Clone)]
struct SeatSnapshotForUndo {
    gold: u16,
    materials: FpMaterials,
    deck_capacity: u8,
    bought_slots_total: u8,
    deck: Vec<FpBuildingInst>,
    warehouse: Vec<FpBuildingInst>,
    module_bag: Vec<FpModuleItem>,
    shop: Vec<FpShopOffer>,
}

#[derive(Debug, Clone)]
struct SeatState {
    seat_idx: u8,
    device_id: String,
    name: String,
    avatar: u8,
    online: bool,
    is_bot: bool,
    offline_prep_secs: f32,
    ready: bool,
    starter_picked: bool,
    gold: u16,
    materials: FpMaterials,
    deck_capacity: u8,
    bought_slots_total: u8,
    deck: Vec<FpBuildingInst>,
    warehouse: Vec<FpBuildingInst>,
    module_bag: Vec<FpModuleItem>,
    shop: Vec<FpShopOffer>,
    shop_pref: FpShopPref,
    rerolled_this_round: bool,
    seen_counts: HashMap<FpBuildingKind, u16>,
    extend_used_this_act: bool,
    pending_elite_mat_pick: bool,
    undo_stack: Vec<SeatSnapshotForUndo>,
    last_legal_deck: Vec<FpBuildingInst>,
    // Cumulative stats
    damage_dealt: u32,
    shield_damage: u32,
    control_secs: f32,
    reactions_provided: u32,
    reactions_triggered: u32,
    last_dropped_mod: Option<FpModuleKind>,
}

impl SeatState {
    fn new_human(seat_idx: u8, p: &EnginePlayer) -> Self {
        Self {
            seat_idx,
            device_id: p.device_id.clone(),
            name: p.name.clone(),
            avatar: p.avatar,
            online: p.online,
            is_bot: false,
            offline_prep_secs: 0.0,
            ready: false,
            starter_picked: false,
            gold: 6,
            materials: FpMaterials::default(),
            deck_capacity: 4,
            bought_slots_total: 0,
            deck: Vec::new(),
            warehouse: Vec::new(),
            module_bag: Vec::new(),
            shop: Vec::new(),
            shop_pref: FpShopPref::Weapon,
            rerolled_this_round: false,
            seen_counts: HashMap::new(),
            extend_used_this_act: false,
            pending_elite_mat_pick: false,
            undo_stack: Vec::new(),
            last_legal_deck: Vec::new(),
            damage_dealt: 0,
            shield_damage: 0,
            control_secs: 0.0,
            reactions_provided: 0,
            reactions_triggered: 0,
            last_dropped_mod: None,
        }
    }

    fn new_bot(seat_idx: u8) -> Self {
        let names = ["酒馆机炮手·甲", "酒馆炮手·乙", "酒馆重炮·丙", "酒馆火控·丁"];
        Self {
            seat_idx,
            device_id: format!("bot-fp-{seat_idx}"),
            name: names[(seat_idx as usize).min(3)].to_string(),
            avatar: (seat_idx + 2) % 8,
            online: true,
            is_bot: true,
            offline_prep_secs: 0.0,
            ready: true,
            starter_picked: false,
            gold: 6,
            materials: FpMaterials::default(),
            deck_capacity: 4,
            bought_slots_total: 0,
            deck: Vec::new(),
            warehouse: Vec::new(),
            module_bag: Vec::new(),
            shop: Vec::new(),
            shop_pref: FpShopPref::Weapon,
            rerolled_this_round: false,
            seen_counts: HashMap::new(),
            extend_used_this_act: false,
            pending_elite_mat_pick: false,
            undo_stack: Vec::new(),
            last_legal_deck: Vec::new(),
            damage_dealt: 0,
            shield_damage: 0,
            control_secs: 0.0,
            reactions_provided: 0,
            reactions_triggered: 0,
            last_dropped_mod: None,
        }
    }

    fn deck_used(&self) -> u8 {
        self.deck.iter().map(|b| b.kind.spec().slots).sum()
    }

    fn is_deck_legal(&self) -> bool {
        if self.deck_used() > self.deck_capacity {
            return false;
        }
        let has_nat_weapon = self.deck.iter().any(|b| b.kind.spec().is_natural_cd_weapon);
        if !has_nat_weapon {
            return false;
        }
        // Check non-overlapping valid positions
        let mut occupied = [false; 12];
        for b in &self.deck {
            let Some(pos) = b.slot_pos else { return false };
            let sz = b.kind.spec().slots;
            if pos + sz > self.deck_capacity {
                return false;
            }
            for s in pos..(pos + sz) {
                if occupied[s as usize] {
                    return false;
                }
                occupied[s as usize] = true;
            }
        }
        true
    }

    fn deck_warnings(&self) -> Vec<String> {
        let mut w = Vec::new();
        if !self.deck.iter().any(|b| b.kind.spec().is_natural_cd_weapon) {
            w.push("至少保留一座自然冷却伤害武器才能出战".to_string());
        }
        let mut sorted = self.deck.clone();
        sorted.sort_by_key(|b| b.slot_pos.unwrap_or(99));
        let adj = resolve_deck_adjacency(&sorted);
        for (i, b) in sorted.iter().enumerate() {
            let a = &adj[i];
            match b.kind {
                FpBuildingKind::Metronome => {
                    let ok_l = a.left_idx.is_some_and(|idx| sorted[idx].kind.spec().is_natural_cd_weapon);
                    let ok_r = a.right_idx.is_some_and(|idx| sorted[idx].kind.spec().is_natural_cd_weapon);
                    if !(ok_l && ok_r) {
                        w.push("节拍器左右两侧都需要有自然冷却武器".to_string());
                    }
                }
                FpBuildingKind::BallisticCounter | FpBuildingKind::DriveShaft => {
                    if a.left_idx.is_none() || a.right_idx.is_none() {
                        w.push(format!("{} 需要左右各紧邻一座建筑", b.kind.spec().name));
                    }
                }
                FpBuildingKind::FocusLens | FpBuildingKind::WideNozzle => {
                    if a.left_idx.is_none() {
                        w.push(format!("{} 生效侧需要相邻建筑", b.kind.spec().name));
                    }
                }
                FpBuildingKind::SideBarrel | FpBuildingKind::Preheater => {
                    if a.right_idx.is_none() {
                        w.push(format!("{} 生效侧需要相邻建筑", b.kind.spec().name));
                    }
                }
                _ => {}
            }
        }
        w
    }

    fn provided_elements(&self) -> Vec<String> {
        let mut set = Vec::new();
        let mut push_uniq = |s: &str| {
            if !set.iter().any(|x| x == s) {
                set.push(s.to_string());
            }
        };
        for b in &self.deck {
            match b.kind {
                FpBuildingKind::OilCannon | FpBuildingKind::TarSprayer => push_uniq("油"),
                FpBuildingKind::FireCrossbow => push_uniq("火"),
                FpBuildingKind::Sprinkler => push_uniq("水"),
                FpBuildingKind::ArcCoil => push_uniq("雷"),
                _ => {}
            }
            if let Some(ench) = b.enchant {
                match ench {
                    FpEnchant::Fire => push_uniq("火"),
                    FpEnchant::Lightning => push_uniq("雷"),
                }
            }
        }
        set
    }

    fn next_slot_cost(&self, act: u8) -> Option<u16> {
        let cap_for_act = match act {
            1 => 1u8,
            2 => 2u8,
            _ => 4u8,
        };
        if self.bought_slots_total >= cap_for_act || self.deck_capacity >= FP_MAX_DECK_SLOTS {
            return None;
        }
        let costs = [5u16, 7, 9, 11];
        costs.get(self.bought_slots_total as usize).copied()
    }

    fn push_undo(&mut self) {
        if self.undo_stack.len() >= 32 {
            self.undo_stack.remove(0);
        }
        self.undo_stack.push(SeatSnapshotForUndo {
            gold: self.gold,
            materials: self.materials.clone(),
            deck_capacity: self.deck_capacity,
            bought_slots_total: self.bought_slots_total,
            deck: self.deck.clone(),
            warehouse: self.warehouse.clone(),
            module_bag: self.module_bag.clone(),
            shop: self.shop.clone(),
        });
    }

    fn find_free_slot(&self, needed: u8) -> Option<u8> {
        let mut occ = [false; 12];
        for b in &self.deck {
            if let Some(p) = b.slot_pos {
                for s in p..(p + b.kind.spec().slots).min(12) {
                    occ[s as usize] = true;
                }
            }
        }
        if needed > self.deck_capacity {
            return None;
        }
        for start in 0..=(self.deck_capacity - needed) {
            if (start..(start + needed)).all(|s| !occ[s as usize]) {
                return Some(start);
            }
        }
        None
    }

    fn repack_deck_at(&mut self, moving_id: u32, target_slot: u8) -> Result<(), String> {
        let Some(pos) = self.deck.iter().position(|b| b.id == moving_id) else {
            return Err("建筑不在当前卡组中".to_string());
        };
        let moving = self.deck[pos].clone();
        let sz = moving.kind.spec().slots;
        if target_slot + sz > self.deck_capacity {
            return Err("目标位置超出卡组格数".to_string());
        }
        // Check if target_slot is directly empty (excluding moving building)
        let mut occ = [false; 12];
        for (i, b) in self.deck.iter().enumerate() {
            if i == pos { continue; }
            if let Some(p) = b.slot_pos {
                for s in p..(p + b.kind.spec().slots).min(12) {
                    occ[s as usize] = true;
                }
            }
        }
        if (target_slot..(target_slot + sz)).all(|s| !occ[s as usize]) {
            self.deck[pos].slot_pos = Some(target_slot);
            self.deck.sort_by_key(|b| b.slot_pos.unwrap_or(99));
            return Ok(());
        }
        // Otherwise reorder cleanly around target_slot by packing buildings tightly in order
        let mut others: Vec<FpBuildingInst> = self.deck.iter().filter(|b| b.id != moving_id).cloned().collect();
        others.sort_by_key(|b| b.slot_pos.unwrap_or(99));
        let insert_idx = others
            .iter()
            .position(|b| b.slot_pos.unwrap_or(99) >= target_slot)
            .unwrap_or(others.len());
        others.insert(insert_idx, moving);
        let mut cursor = 0u8;
        for b in &mut others {
            b.slot_pos = Some(cursor);
            cursor += b.kind.spec().slots;
        }
        if cursor > self.deck_capacity {
            return Err("空间不足，无法重排".to_string());
        }
        self.deck = others;
        Ok(())
    }
}

pub struct FirepowerEngine {
    seed: u64,
    rng: Rng64,
    campaign: Vec<PlannedBattle>,
    battle_idx: usize, // 0..18
    stage: FpStage,
    wall_hp: i32,
    phase_secs_left: f32,
    lock_countdown: Option<f32>,
    paused: bool,
    pause_secs_left: f32,
    pause_used_this_act: bool,
    abandon_vote_secs: Option<f32>,
    abandon_voters: HashSet<String>,
    abandon_cooldown_secs: f32,
    seats: Vec<SeatState>,
    next_item_id: u32,
    battle_sim: Option<BattleSim>,
    last_report: Option<FpBattleSummary>,
    key_moments: Vec<FpKeyMoment>,
    biggest_leak_val: i32,
    biggest_chain_val: u32,
    longest_haste_val: f32,
    total_battle_secs: f32,
    total_prep_secs: f32,
    event_seq: u64,
    banner_text: String,
    report_auto_timer: f32,
}

impl FirepowerEngine {
    pub fn new(participants: Vec<EnginePlayer>) -> Self {
        let seed = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos() as u64 ^ 0xF1EA_5EED_0013_u64)
            .unwrap_or(2026_1224_0013);
        Self::new_with_seed(participants, seed)
    }

    pub fn new_with_seed(participants: Vec<EnginePlayer>, seed: u64) -> Self {
        let campaign = generate_campaign(seed);
        let mut rng = Rng64::new(seed ^ 0xABCD_EF01_2345_6789);
        let mut seats = Vec::with_capacity(4);
        for (i, p) in participants.iter().take(4).enumerate() {
            seats.push(SeatState::new_human(i as u8, p));
        }
        // Fill up to 4 seats with cooperative bot turrets so 1-3 player testing has balanced 4-turret firepower!
        while seats.len() < 4 {
            let idx = seats.len() as u8;
            seats.push(SeatState::new_bot(idx));
        }

        let mut engine = Self {
            seed,
            rng: rng.clone(),
            campaign,
            battle_idx: 0,
            stage: FpStage::StarterPick,
            wall_hp: FP_WALL_MAX_HP,
            phase_secs_left: 60.0,
            lock_countdown: None,
            paused: false,
            pause_secs_left: 0.0,
            pause_used_this_act: false,
            abandon_vote_secs: None,
            abandon_voters: HashSet::new(),
            abandon_cooldown_secs: 0.0,
            seats,
            next_item_id: 1,
            battle_sim: None,
            last_report: None,
            key_moments: Vec::new(),
            biggest_leak_val: 0,
            biggest_chain_val: 0,
            longest_haste_val: 0.0,
            total_battle_secs: 0.0,
            total_prep_secs: 0.0,
            event_seq: 1,
            banner_text: "起手阶段：免费领取一把初始武器（扫射机枪 / 连弩 / 重炮）".to_string(),
            report_auto_timer: 0.0,
        };
        let _ = &mut rng;

        // Bots immediately pick complementary starter weapons
        let bot_starters = [
            FpBuildingKind::MachineGun,
            FpBuildingKind::Repeater,
            FpBuildingKind::HeavyCannon,
            FpBuildingKind::MachineGun,
        ];
        for i in 0..4 {
            if engine.seats[i].is_bot {
                let id = engine.alloc_id();
                let kind = bot_starters[i];
                engine.seats[i].deck.push(FpBuildingInst {
                    id, kind, is_starter: true, module: None, enchant: None, slot_pos: Some(0),
                });
                engine.seats[i].last_legal_deck = engine.seats[i].deck.clone();
                engine.seats[i].starter_picked = true;
            }
        }
        engine
    }

    fn alloc_id(&mut self) -> u32 {
        let id = self.next_item_id;
        self.next_item_id += 1;
        id
    }

    fn current_plan(&self) -> &PlannedBattle {
        let idx = self.battle_idx.min(self.campaign.len().saturating_sub(1));
        &self.campaign[idx]
    }

    fn current_act(&self) -> u8 {
        self.current_plan().intel.act
    }

    fn current_battle_num(&self) -> u8 {
        self.current_plan().intel.battle_num
    }

    fn seat_index_of(&self, device_id: &str) -> Option<usize> {
        self.seats.iter().position(|s| s.device_id == device_id && !s.is_bot)
    }

    fn refresh_shop_for_seat(&mut self, seat_i: usize) {
        let locked_kinds: Vec<FpBuildingKind> = self.seats[seat_i]
            .shop
            .iter()
            .filter(|o| o.locked && !o.bought)
            .map(|o| o.kind)
            .collect();

        let pref = self.seats[seat_i].shop_pref;
        let (pref_pool, other_pool): (&[FpBuildingKind], &[FpBuildingKind]) = match pref {
            FpShopPref::Weapon => (&FpBuildingKind::SHOP_WEAPONS, &FpBuildingKind::SHOP_DEVICES),
            FpShopPref::Device => (&FpBuildingKind::SHOP_DEVICES, &FpBuildingKind::SHOP_WEAPONS),
        };

        let mut chosen: Vec<FpShopOffer> = Vec::with_capacity(4);
        let mut used: HashSet<FpBuildingKind> = HashSet::new();
        let mut pref_need = 2usize;
        let mut other_need = 1usize;

        for lk in locked_kinds.into_iter().take(1) {
            used.insert(lk);
            chosen.push(FpShopOffer { kind: lk, bought: false, locked: false });
            if pref_pool.contains(&lk) && pref_need > 0 {
                pref_need -= 1;
            } else if other_pool.contains(&lk) && other_need > 0 {
                other_need -= 1;
            }
        }

        let pick_from = |rng: &mut Rng64, pool: &[FpBuildingKind], used: &HashSet<FpBuildingKind>| -> Option<FpBuildingKind> {
            let cands: Vec<FpBuildingKind> = pool.iter().copied().filter(|k| !used.contains(k)).collect();
            if cands.is_empty() { None } else { Some(cands[rng.gen_range(cands.len())]) }
        };

        for _ in 0..pref_need {
            if let Some(k) = pick_from(&mut self.rng, pref_pool, &used)
                .or_else(|| pick_from(&mut self.rng, other_pool, &used))
            {
                used.insert(k);
                chosen.push(FpShopOffer { kind: k, bought: false, locked: false });
            }
        }
        for _ in 0..other_need {
            if let Some(k) = pick_from(&mut self.rng, other_pool, &used)
                .or_else(|| pick_from(&mut self.rng, pref_pool, &used))
            {
                used.insert(k);
                chosen.push(FpShopOffer { kind: k, bought: false, locked: false });
            }
        }
        // 4th slot: prioritize least-seen building this match
        if chosen.len() < 4 {
            let all_shop: Vec<FpBuildingKind> = FpBuildingKind::SHOP_WEAPONS
                .iter()
                .chain(FpBuildingKind::SHOP_DEVICES.iter())
                .copied()
                .filter(|k| !used.contains(k))
                .collect();
            let min_seen = all_shop
                .iter()
                .map(|k| self.seats[seat_i].seen_counts.get(k).copied().unwrap_or(0))
                .min()
                .unwrap_or(0);
            let least: Vec<FpBuildingKind> = all_shop
                .into_iter()
                .filter(|k| self.seats[seat_i].seen_counts.get(k).copied().unwrap_or(0) == min_seen)
                .collect();
            if !least.is_empty() {
                let k = least[self.rng.gen_range(least.len())];
                used.insert(k);
                chosen.push(FpShopOffer { kind: k, bought: false, locked: false });
            }
        }

        for offer in &chosen {
            *self.seats[seat_i].seen_counts.entry(offer.kind).or_insert(0) += 1;
        }
        self.seats[seat_i].shop = chosen;
        self.seats[seat_i].rerolled_this_round = false;
    }

    fn enter_prep(&mut self) {
        let bnum = self.current_battle_num();
        let kind = self.current_plan().intel.kind;
        self.stage = FpStage::Prep;
        self.phase_secs_left = match kind {
            FpBattleKind::Normal => 50.0,
            FpBattleKind::Elite => 60.0,
            FpBattleKind::Boss => 70.0,
        };
        self.lock_countdown = None;

        // Auto deck capacity expansion before battles 3, 7, 11, 15 (+1 each)
        let auto_expand = matches!(bnum, 3 | 7 | 11 | 15);
        let new_act_start = matches!(bnum, 7 | 13);
        if new_act_start {
            self.pause_used_this_act = false;
        }

        for i in 0..4 {
            if auto_expand && self.seats[i].deck_capacity < FP_MAX_DECK_SLOTS {
                self.seats[i].deck_capacity += 1;
            }
            if new_act_start {
                self.seats[i].extend_used_this_act = false;
            }
            self.seats[i].ready = self.seats[i].is_bot;
            self.seats[i].offline_prep_secs = 0.0;
            self.seats[i].undo_stack.clear();
            if self.seats[i].is_deck_legal() {
                self.seats[i].last_legal_deck = self.seats[i].deck.clone();
            }
            self.refresh_shop_for_seat(i);
        }

        // Cooperative bot auto-upgrade during prep
        self.run_bots_prep();

        self.event_seq += 1;
        self.banner_text = format!(
            "第 {}/18 战整备 · {} {}（{}）",
            bnum,
            self.current_plan().intel.card_code,
            self.current_plan().intel.title,
            match kind {
                FpBattleKind::Normal => "普通战",
                FpBattleKind::Elite => "精英战",
                FpBattleKind::Boss => "首领战",
            }
        );
    }

    fn run_bots_prep(&mut self) {
        let act = self.current_act();
        for i in 0..4 {
            if !self.seats[i].is_bot {
                continue;
            }
            // Auto pick elite mat
            if self.seats[i].pending_elite_mat_pick {
                self.seats[i].pending_elite_mat_pick = false;
                let mat = FpSpecialMat::ALL[i % 4];
                self.seats[i].materials.add(mat, 1);
            }
            // Buy slot if rich
            if let Some(cost) = self.seats[i].next_slot_cost(act) {
                if self.seats[i].gold >= cost + 3 && self.seats[i].deck_used() + 2 > self.seats[i].deck_capacity {
                    self.seats[i].gold -= cost;
                    self.seats[i].bought_slots_total += 1;
                    self.seats[i].deck_capacity = (self.seats[i].deck_capacity + 1).min(FP_MAX_DECK_SLOTS);
                }
            }
            // Buy affordable fitting offer from shop
            for oi in 0..self.seats[i].shop.len() {
                let offer = self.seats[i].shop[oi].clone();
                if offer.bought { continue; }
                let sp = offer.kind.spec();
                if sp.gold_cost > 0 && self.seats[i].gold >= sp.gold_cost {
                    if let Some(slot) = self.seats[i].find_free_slot(sp.slots) {
                        let id = self.alloc_id();
                        self.seats[i].gold -= sp.gold_cost;
                        self.seats[i].shop[oi].bought = true;
                        self.seats[i].deck.push(FpBuildingInst {
                            id, kind: offer.kind, is_starter: false, module: None, enchant: None, slot_pos: Some(slot),
                        });
                    }
                }
            }
            // Equip any fitting dropped module from bag
            let bag_ids: Vec<(u32, FpModuleKind)> = self.seats[i].module_bag.iter().map(|m| (m.id, m.kind)).collect();
            for (mid, mk) in bag_ids {
                if let Some(bi) = self.seats[i].deck.iter().position(|b| b.module.is_none() && mk.fits_building(b.kind)) {
                    if let Some(m_pos) = self.seats[i].module_bag.iter().position(|m| m.id == mid) {
                        let mut item = self.seats[i].module_bag.remove(m_pos);
                        if item.kind.spec().needs_side && item.side.is_none() {
                            item.side = Some(FpSide::Right);
                        }
                        self.seats[i].deck[bi].module = Some(item);
                    }
                }
            }
            self.seats[i].deck.sort_by_key(|b| b.slot_pos.unwrap_or(99));
            self.seats[i].last_legal_deck = self.seats[i].deck.clone();
            self.seats[i].ready = true;
        }
    }

    fn begin_battle(&mut self) {
        // Auto-resolve any unpicked elite mat & revert illegal decks to last_legal_deck
        for s in &mut self.seats {
            if s.pending_elite_mat_pick {
                s.pending_elite_mat_pick = false;
                let mat = FpSpecialMat::ALL
                    .into_iter()
                    .min_by_key(|&m| s.materials.get(m))
                    .unwrap_or(FpSpecialMat::Oil);
                s.materials.add(mat, 1);
            }
            if !s.is_deck_legal() && !s.last_legal_deck.is_empty() {
                s.deck = s.last_legal_deck.clone();
            }
            s.undo_stack.clear();
        }

        let seat_decks: Vec<(u8, bool, Vec<FpBuildingInst>)> = self
            .seats
            .iter()
            .map(|s| (s.seat_idx, s.is_bot, s.deck.clone()))
            .collect();
        let plan = self.current_plan().clone();
        self.battle_sim = Some(BattleSim::new(&plan, self.wall_hp, &seat_decks));
        self.stage = FpStage::Battle;
        self.lock_countdown = None;
        self.event_seq += 1;
        self.banner_text = format!(
            "第 {}/18 战开火！按住战场左键接管炮台，松开恢复自动",
            plan.intel.battle_num
        );
    }

    fn finish_battle(&mut self) -> Option<ActionOutcome> {
        let Some(sim) = self.battle_sim.take() else { return None };
        let stats = sim.collect_stats();
        self.wall_hp = stats.wall_hp;
        self.total_battle_secs += stats.duration_secs;

        for i in 0..4 {
            self.seats[i].damage_dealt += stats.seat_damage[i];
            self.seats[i].shield_damage += stats.seat_shield_damage[i];
            self.seats[i].control_secs += stats.seat_control_secs[i];
            self.seats[i].reactions_provided += stats.seat_react_prov[i];
            self.seats[i].reactions_triggered += stats.seat_react_trig[i];
            self.seats[i].last_dropped_mod = None;
        }

        // Update 3 campaign key moments
        if let Some((val, t, detail)) = stats.biggest_leak {
            if val > self.biggest_leak_val {
                self.biggest_leak_val = val;
                self.key_moments.retain(|m| m.kind != "leak");
                self.key_moments.push(FpKeyMoment {
                    kind: "leak".to_string(),
                    title: "最大单次漏损".to_string(),
                    detail,
                    battle_num: self.current_battle_num(),
                    time_secs: t,
                });
            }
        }
        if let Some((val, t, detail)) = stats.biggest_chain {
            if val > self.biggest_chain_val {
                self.biggest_chain_val = val;
                self.key_moments.retain(|m| m.kind != "chain");
                self.key_moments.push(FpKeyMoment {
                    kind: "chain".to_string(),
                    title: "最强元素连锁".to_string(),
                    detail,
                    battle_num: self.current_battle_num(),
                    time_secs: t,
                });
            }
        }
        if let Some((val, t, detail)) = stats.longest_haste {
            if val > self.longest_haste_val {
                self.longest_haste_val = val;
                self.key_moments.retain(|m| m.kind != "haste");
                self.key_moments.push(FpKeyMoment {
                    kind: "haste".to_string(),
                    title: "最长连续加速".to_string(),
                    detail,
                    battle_num: self.current_battle_num(),
                    time_secs: t,
                });
            }
        }

        let plan_intel = self.current_plan().intel.clone();
        if !stats.victory {
            self.last_report = Some(FpBattleSummary {
                battle_num: plan_intel.battle_num,
                victory: false,
                wall_hp_after: self.wall_hp,
                leaks_total: stats.leaks_total,
                wall_damage_taken: stats.wall_damage_taken,
                duration_secs: stats.duration_secs,
                notes: stats.notes,
                dropped_module: None,
            });
            self.stage = FpStage::Defeat;
            self.event_seq += 1;
            self.banner_text = format!("城墙陷落于第 {}/18 战！", plan_intel.battle_num);
            return Some(self.build_final_outcome(false));
        }

        // Victory! Grant rewards (Battles 1..=17)
        if plan_intel.battle_num < 18 {
            for i in 0..4 {
                self.seats[i].gold += plan_intel.reward_gold;
                self.seats[i].materials.parts += plan_intel.reward_parts;
                if let Some(m) = plan_intel.reward_special_mat {
                    self.seats[i].materials.add(m, 1);
                }
                if plan_intel.elite_mat_choice {
                    self.seats[i].pending_elite_mat_pick = true;
                }
                if let Some(grp) = plan_intel.carrier_group {
                    let g = FP_CARRIER_GROUPS[(grp.saturating_sub(1) as usize).min(9)];
                    let picked = if self.rng.gen_bool() { g.1 } else { g.2 };
                    let id = self.alloc_id();
                    self.seats[i].module_bag.push(FpModuleItem {
                        id, kind: picked, dropped: true,
                        side: if picked.spec().needs_side { Some(FpSide::Right) } else { None },
                    });
                    self.seats[i].last_dropped_mod = Some(picked);
                }
            }
        }

        self.last_report = Some(FpBattleSummary {
            battle_num: plan_intel.battle_num,
            victory: true,
            wall_hp_after: self.wall_hp,
            leaks_total: stats.leaks_total,
            wall_damage_taken: stats.wall_damage_taken,
            duration_secs: stats.duration_secs,
            notes: stats.notes,
            dropped_module: None, // filled per-viewer in view_for
        });

        if plan_intel.battle_num >= 18 {
            self.stage = FpStage::Victory;
            self.event_seq += 1;
            self.banner_text = "全员凯旋！三幕 18 战防线守卫成功！".to_string();
            return Some(self.build_final_outcome(true));
        }

        self.stage = FpStage::BattleReport;
        self.report_auto_timer = 5.0;
        self.event_seq += 1;
        self.banner_text = format!("第 {} 战守卫成功！奖励已入账", plan_intel.battle_num);
        None
    }

    fn advance_after_report(&mut self) {
        let finished_bnum = self.current_battle_num();
        if finished_bnum == 6 || finished_bnum == 12 {
            // Intermission: heal wall +15 (max 100), 90s breathing room
            self.wall_hp = (self.wall_hp + 15).min(FP_WALL_MAX_HP);
            self.battle_idx += 1;
            self.stage = FpStage::Intermission;
            self.phase_secs_left = 90.0;
            self.lock_countdown = None;
            for s in &mut self.seats {
                s.ready = s.is_bot;
            }
            self.event_seq += 1;
            self.banner_text = format!("幕间休整：城墙修复 +15（当前 {}/100），整理背包后进入下一幕", self.wall_hp);
        } else {
            self.battle_idx += 1;
            self.enter_prep();
        }
    }

    fn build_final_outcome(&self, won: bool) -> ActionOutcome {
        let stat_deltas = self
            .seats
            .iter()
            .filter(|s| !s.is_bot)
            .map(|s| StatDelta {
                device_id: s.device_id.clone(),
                games_played: 1,
                wins: if won { 1 } else { 0 },
                lost_match: !won,
                ..Default::default()
            })
            .collect();
        ActionOutcome {
            stat_deltas,
            match_finished: true,
        }
    }

    fn all_ready(&self) -> bool {
        self.seats.iter().all(|s| s.ready)
    }

    fn check_starter_complete(&mut self) {
        if self.seats.iter().all(|s| s.starter_picked) {
            self.enter_prep();
        }
    }

    fn spend_recipe(&mut self, seat_i: usize, parts_need: u16, special_need: Option<(FpSpecialMat, u16)>) -> Result<(), String> {
        let s = &mut self.seats[seat_i];
        let mut extra_parts = 0u16;
        let mut take_special = 0u16;
        if let Some((mat, qty)) = special_need {
            let have = s.materials.get(mat);
            if have >= qty {
                take_special = qty;
            } else {
                take_special = have;
                let missing = qty - have;
                extra_parts = missing * 3; // v0.13: missing special mat can be substituted with 3 parts each
            }
        }
        let total_parts = parts_need + extra_parts;
        if s.materials.parts < total_parts {
            return Err(format!("零件不足（需要 {} 零件，当前 {}）", total_parts, s.materials.parts));
        }
        s.materials.parts -= total_parts;
        if let Some((mat, _)) = special_need {
            *s.materials.get_mut(mat) -= take_special;
        }
        Ok(())
    }

    fn handle_fp_action(&mut self, actor_id: &str, action: FpAction) -> Result<ActionOutcome, String> {
        let Some(seat_i) = self.seat_index_of(actor_id) else {
            return Err("只有本桌参战玩家才能操作".to_string());
        };

        // Global actions allowed in multiple stages
        match action {
            FpAction::TogglePause => {
                if !matches!(self.stage, FpStage::Prep | FpStage::Battle) {
                    return Err("当前阶段不可暂停".to_string());
                }
                if self.lock_countdown.is_some() {
                    return Err("开战最后 3 秒锁定期间不可暂停".to_string());
                }
                if self.paused {
                    self.paused = false;
                    self.event_seq += 1;
                    self.banner_text = "已恢复对局".to_string();
                } else {
                    if self.pause_used_this_act {
                        return Err("本幕共享暂停次数已用完".to_string());
                    }
                    self.pause_used_this_act = true;
                    self.paused = true;
                    self.pause_secs_left = 60.0;
                    self.event_seq += 1;
                    self.banner_text = format!("{} 发起了全队暂停（最长 60 秒）", self.seats[seat_i].name);
                }
                return Ok(ActionOutcome::default());
            }
            FpAction::VoteAbandon => {
                if self.is_finished() {
                    return Err("本局已结束".to_string());
                }
                if self.abandon_vote_secs.is_none() && self.abandon_cooldown_secs > 0.0 {
                    return Err("弃局投票冷却中，请稍后再试".to_string());
                }
                if self.abandon_vote_secs.is_none() {
                    self.abandon_vote_secs = Some(20.0);
                    self.abandon_voters.clear();
                }
                self.abandon_voters.insert(actor_id.to_string());
                let online_humans = self.seats.iter().filter(|s| !s.is_bot && s.online).count().max(1);
                if self.abandon_voters.len() >= online_humans {
                    self.stage = FpStage::Abandoned;
                    self.battle_sim = None;
                    self.abandon_vote_secs = None;
                    self.event_seq += 1;
                    self.banner_text = "全队同意提前结束本局（弃局）".to_string();
                    return Ok(self.build_final_outcome(false));
                }
                self.event_seq += 1;
                return Ok(ActionOutcome::default());
            }
            FpAction::ContinueReport => {
                if self.stage == FpStage::BattleReport {
                    self.advance_after_report();
                }
                return Ok(ActionOutcome::default());
            }
            _ => {}
        }

        // StarterPick stage
        if self.stage == FpStage::StarterPick {
            if let FpAction::PickStarter { kind } = action {
                if !matches!(kind, FpBuildingKind::MachineGun | FpBuildingKind::Repeater | FpBuildingKind::HeavyCannon) {
                    return Err("起手仅可选择扫射机枪、连弩或重炮".to_string());
                }
                if self.seats[seat_i].starter_picked {
                    return Err("你已领取起手武器".to_string());
                }
                let id = self.alloc_id();
                self.seats[seat_i].deck.push(FpBuildingInst {
                    id, kind, is_starter: true, module: None, enchant: None, slot_pos: Some(0),
                });
                self.seats[seat_i].last_legal_deck = self.seats[seat_i].deck.clone();
                self.seats[seat_i].starter_picked = true;
                self.event_seq += 1;
                self.check_starter_complete();
                return Ok(ActionOutcome::default());
            }
            return Err("请先选择你的起手免费武器".to_string());
        }

        // Intermission & Prep actions
        if !matches!(self.stage, FpStage::Prep | FpStage::Intermission) {
            return Err("战斗进行中无法修改阵容".to_string());
        }
        if self.lock_countdown.is_some() && !matches!(action, FpAction::SetReady { .. }) {
            return Err("全员锁定倒数中，无法再修改阵容".to_string());
        }

        match action {
            FpAction::PickEliteMat { mat } => {
                if !self.seats[seat_i].pending_elite_mat_pick {
                    return Err("当前没有待领取的精英专材".to_string());
                }
                self.seats[seat_i].pending_elite_mat_pick = false;
                self.seats[seat_i].materials.add(mat, 1);
            }
            FpAction::SetShopPref { pref } => {
                self.seats[seat_i].shop_pref = pref;
            }
            FpAction::BuyOffer { idx } => {
                if self.stage != FpStage::Prep {
                    return Err("幕间不开放现货商店".to_string());
                }
                let offer = self.seats[seat_i].shop.get(idx).cloned().ok_or("无效货位")?;
                if offer.bought {
                    return Err("该货位已购买".to_string());
                }
                let sp = offer.kind.spec();
                if self.seats[seat_i].gold < sp.gold_cost {
                    return Err(format!("金币不足（需要 {} 金，当前 {} 金）", sp.gold_cost, self.seats[seat_i].gold));
                }
                let free_slot = self.seats[seat_i].find_free_slot(sp.slots);
                let warehouse_ok = self.seats[seat_i].warehouse.len() < FP_WAREHOUSE_CAP;
                if free_slot.is_none() && !warehouse_ok {
                    return Err(format!("卡组还差 {} 格且仓库已满，请先腾出空间", sp.slots));
                }
                self.seats[seat_i].push_undo();
                let id = self.alloc_id();
                self.seats[seat_i].gold -= sp.gold_cost;
                self.seats[seat_i].shop[idx].bought = true;
                self.seats[seat_i].shop[idx].locked = false;
                let inst = FpBuildingInst {
                    id, kind: offer.kind, is_starter: false, module: None, enchant: None,
                    slot_pos: free_slot,
                };
                if free_slot.is_some() {
                    self.seats[seat_i].deck.push(inst);
                    self.seats[seat_i].deck.sort_by_key(|b| b.slot_pos.unwrap_or(99));
                } else {
                    self.seats[seat_i].warehouse.push(inst);
                }
            }
            FpAction::ToggleLockOffer { idx } => {
                if self.stage != FpStage::Prep {
                    return Err("幕间无法锁定货位".to_string());
                }
                let offer = self.seats[seat_i].shop.get(idx).cloned().ok_or("无效货位")?;
                if offer.bought {
                    return Err("已买空位不能锁定".to_string());
                }
                let new_lock = !offer.locked;
                for o in &mut self.seats[seat_i].shop {
                    o.locked = false;
                }
                self.seats[seat_i].shop[idx].locked = new_lock;
            }
            FpAction::RerollOffer { idx } => {
                if self.stage != FpStage::Prep {
                    return Err("幕间无法换货".to_string());
                }
                if self.seats[seat_i].rerolled_this_round {
                    return Err("本轮已换货一次".to_string());
                }
                let offer = self.seats[seat_i].shop.get(idx).cloned().ok_or("无效货位")?;
                if offer.bought || offer.locked {
                    return Err("只能更换未购且未锁定的货位".to_string());
                }
                if self.seats[seat_i].gold < 1 {
                    return Err("金币不足（换货需要 1 金币）".to_string());
                }
                let seen_now: HashSet<FpBuildingKind> = self.seats[seat_i].shop.iter().map(|o| o.kind).collect();
                let same_pool = if offer.kind.spec().is_shop_weapon {
                    &FpBuildingKind::SHOP_WEAPONS[..]
                } else {
                    &FpBuildingKind::SHOP_DEVICES[..]
                };
                let other_pool = if offer.kind.spec().is_shop_weapon {
                    &FpBuildingKind::SHOP_DEVICES[..]
                } else {
                    &FpBuildingKind::SHOP_WEAPONS[..]
                };
                let mut cands: Vec<FpBuildingKind> = same_pool.iter().copied().filter(|k| !seen_now.contains(k)).collect();
                if cands.is_empty() {
                    cands = other_pool.iter().copied().filter(|k| !seen_now.contains(k)).collect();
                }
                if cands.is_empty() {
                    return Err("当前没有可替换的货品".to_string());
                }
                let picked = cands[self.rng.gen_range(cands.len())];
                self.seats[seat_i].gold -= 1;
                self.seats[seat_i].rerolled_this_round = true;
                self.seats[seat_i].shop[idx] = FpShopOffer { kind: picked, bought: false, locked: false };
                *self.seats[seat_i].seen_counts.entry(picked).or_insert(0) += 1;
                // Section 06: reroll locks undo stack to prevent peeking
                self.seats[seat_i].undo_stack.clear();
            }
            FpAction::BuyDeckSlot => {
                let act = self.current_act();
                let Some(cost) = self.seats[seat_i].next_slot_cost(act) else {
                    return Err("本幕可购买格数已达上限".to_string());
                };
                if self.seats[seat_i].gold < cost {
                    return Err(format!("扩格需要 {} 金币", cost));
                }
                self.seats[seat_i].push_undo();
                self.seats[seat_i].gold -= cost;
                self.seats[seat_i].bought_slots_total += 1;
                self.seats[seat_i].deck_capacity = (self.seats[seat_i].deck_capacity + 1).min(FP_MAX_DECK_SLOTS);
            }
            FpAction::DeployBuilding { building_id, slot_pos } => {
                let Some(wi) = self.seats[seat_i].warehouse.iter().position(|b| b.id == building_id) else {
                    return Err("仓库中找不到该建筑".to_string());
                };
                let sz = self.seats[seat_i].warehouse[wi].kind.spec().slots;
                let target = match slot_pos {
                    Some(p) => {
                        if self.seats[seat_i].deck_used() + sz > self.seats[seat_i].deck_capacity {
                            return Err("卡组剩余格数不足".to_string());
                        }
                        Some(p)
                    }
                    None => self.seats[seat_i].find_free_slot(sz),
                };
                let Some(pos) = target else {
                    return Err(format!("还差 {} 格，拖回仓库即可腾出", sz));
                };
                self.seats[seat_i].push_undo();
                let mut b = self.seats[seat_i].warehouse.remove(wi);
                b.slot_pos = Some(pos);
                let bid = b.id;
                self.seats[seat_i].deck.push(b);
                if self.seats[seat_i].repack_deck_at(bid, pos).is_err() {
                    // Fallback to free slot
                    let free = self.seats[seat_i].find_free_slot(sz).unwrap_or(0);
                    if let Some(placed) = self.seats[seat_i].deck.iter_mut().find(|x| x.id == bid) {
                        placed.slot_pos = Some(free);
                    }
                    self.seats[seat_i].deck.sort_by_key(|x| x.slot_pos.unwrap_or(99));
                }
            }
            FpAction::MoveBuilding { building_id, slot_pos } => {
                self.seats[seat_i].push_undo();
                if let Err(e) = self.seats[seat_i].repack_deck_at(building_id, slot_pos) {
                    self.seats[seat_i].undo_stack.pop();
                    return Err(e);
                }
            }
            FpAction::StoreBuilding { building_id } => {
                if self.seats[seat_i].warehouse.len() >= FP_WAREHOUSE_CAP {
                    return Err("仓库已满（最多 4 座建筑）".to_string());
                }
                let Some(di) = self.seats[seat_i].deck.iter().position(|b| b.id == building_id) else {
                    return Err("卡组中找不到该建筑".to_string());
                };
                self.seats[seat_i].push_undo();
                let mut b = self.seats[seat_i].deck.remove(di);
                b.slot_pos = None;
                self.seats[seat_i].warehouse.push(b);
            }
            FpAction::SellBuilding { building_id } => {
                let in_deck = self.seats[seat_i].deck.iter().position(|b| b.id == building_id);
                let in_wh = self.seats[seat_i].warehouse.iter().position(|b| b.id == building_id);
                if in_deck.is_none() && in_wh.is_none() {
                    return Err("找不到要出售的建筑".to_string());
                }
                self.seats[seat_i].push_undo();
                let b = if let Some(di) = in_deck {
                    self.seats[seat_i].deck.remove(di)
                } else {
                    self.seats[seat_i].warehouse.remove(in_wh.unwrap())
                };
                // Unequip module back to bag automatically
                if let Some(m) = b.module {
                    self.seats[seat_i].module_bag.push(m);
                }
                if let Some((mat, _, _)) = b.kind.spec().craft_mat {
                    // Crafted tower returns 1 special mat
                    self.seats[seat_i].materials.add(mat, 1);
                } else {
                    self.seats[seat_i].gold += b.kind.sell_value(b.is_starter);
                }
            }
            FpAction::CraftModule { kind, target_building_id, side } => {
                let sp = kind.spec();
                self.seats[seat_i].push_undo();
                if let Err(e) = self.spend_recipe(seat_i, sp.parts_cost, sp.special_cost) {
                    self.seats[seat_i].undo_stack.pop();
                    return Err(e);
                }
                let id = self.alloc_id();
                let item = FpModuleItem {
                    id, kind, dropped: false,
                    side: side.or(if sp.needs_side { Some(FpSide::Right) } else { None }),
                };
                if let Some(bid) = target_building_id {
                    let seat = &mut self.seats[seat_i];
                    let target = seat
                        .deck
                        .iter_mut()
                        .chain(seat.warehouse.iter_mut())
                        .find(|b| b.id == bid);
                    if let Some(b) = target {
                        if kind.fits_building(b.kind) {
                            if let Some(old) = b.module.replace(item) {
                                seat.module_bag.push(old);
                            }
                        } else {
                            seat.module_bag.push(item);
                        }
                    } else {
                        seat.module_bag.push(item);
                    }
                } else {
                    self.seats[seat_i].module_bag.push(item);
                }
            }
            FpAction::CraftBuilding { kind } => {
                let sp = kind.spec();
                let Some((mat, mat_qty, parts_qty)) = sp.craft_mat else {
                    return Err("该建筑不能通过加工台合成".to_string());
                };
                let free_slot = self.seats[seat_i].find_free_slot(sp.slots);
                let wh_ok = self.seats[seat_i].warehouse.len() < FP_WAREHOUSE_CAP;
                if free_slot.is_none() && !wh_ok {
                    return Err("卡组和仓库均已满，无法放置新建筑".to_string());
                }
                self.seats[seat_i].push_undo();
                if let Err(e) = self.spend_recipe(seat_i, parts_qty, Some((mat, mat_qty))) {
                    self.seats[seat_i].undo_stack.pop();
                    return Err(e);
                }
                let id = self.alloc_id();
                let inst = FpBuildingInst {
                    id, kind, is_starter: false, module: None, enchant: None, slot_pos: free_slot,
                };
                if free_slot.is_some() {
                    self.seats[seat_i].deck.push(inst);
                    self.seats[seat_i].deck.sort_by_key(|b| b.slot_pos.unwrap_or(99));
                } else {
                    self.seats[seat_i].warehouse.push(inst);
                }
            }
            FpAction::CraftEnchant { enchant, target_building_id } => {
                let can = self.seats[seat_i]
                    .deck
                    .iter()
                    .chain(self.seats[seat_i].warehouse.iter())
                    .find(|b| b.id == target_building_id)
                    .map(|b| b.kind.spec().can_enchant)
                    .ok_or("找不到目标武器")?;
                if !can {
                    return Err("只有 01~04 武器可以附魔火/雷属性".to_string());
                }
                let mat = match enchant {
                    FpEnchant::Fire => FpSpecialMat::Flame,
                    FpEnchant::Lightning => FpSpecialMat::Volt,
                };
                self.seats[seat_i].push_undo();
                if let Err(e) = self.spend_recipe(seat_i, 1, Some((mat, 1))) {
                    self.seats[seat_i].undo_stack.pop();
                    return Err(e);
                }
                let seat = &mut self.seats[seat_i];
                if let Some(b) = seat
                    .deck
                    .iter_mut()
                    .chain(seat.warehouse.iter_mut())
                    .find(|b| b.id == target_building_id)
                {
                    b.enchant = Some(enchant);
                }
            }
            FpAction::DismantleMat { mat } => {
                if self.seats[seat_i].materials.get(mat) == 0 {
                    return Err(format!("没有多余的 {}", mat.name_zh()));
                }
                self.seats[seat_i].push_undo();
                *self.seats[seat_i].materials.get_mut(mat) -= 1;
                self.seats[seat_i].materials.parts += 1;
            }
            FpAction::EquipModule { module_id, building_id, side } => {
                let Some(mi) = self.seats[seat_i].module_bag.iter().position(|m| m.id == module_id) else {
                    return Err("背包中找不到该模块".to_string());
                };
                let mk = self.seats[seat_i].module_bag[mi].kind;
                let fits = self.seats[seat_i]
                    .deck
                    .iter()
                    .chain(self.seats[seat_i].warehouse.iter())
                    .find(|b| b.id == building_id)
                    .map(|b| mk.fits_building(b.kind))
                    .ok_or("找不到目标建筑")?;
                if !fits {
                    return Err("该模块不适配此建筑".to_string());
                }
                self.seats[seat_i].push_undo();
                let mut item = self.seats[seat_i].module_bag.remove(mi);
                if let Some(sd) = side {
                    item.side = Some(sd);
                } else if item.kind.spec().needs_side && item.side.is_none() {
                    item.side = Some(FpSide::Right);
                }
                let mut old_mod = None;
                let seat = &mut self.seats[seat_i];
                if let Some(b) = seat
                    .deck
                    .iter_mut()
                    .chain(seat.warehouse.iter_mut())
                    .find(|b| b.id == building_id)
                {
                    old_mod = b.module.replace(item);
                }
                if let Some(old) = old_mod {
                    seat.module_bag.push(old);
                }
            }
            FpAction::UnequipModule { building_id } => {
                let mut taken = None;
                let has = self.seats[seat_i]
                    .deck
                    .iter()
                    .chain(self.seats[seat_i].warehouse.iter())
                    .any(|b| b.id == building_id && b.module.is_some());
                if !has {
                    return Err("该建筑未装备模块".to_string());
                }
                self.seats[seat_i].push_undo();
                let seat = &mut self.seats[seat_i];
                if let Some(b) = seat
                    .deck
                    .iter_mut()
                    .chain(seat.warehouse.iter_mut())
                    .find(|b| b.id == building_id)
                {
                    taken = b.module.take();
                }
                if let Some(m) = taken {
                    seat.module_bag.push(m);
                }
            }
            FpAction::SetModuleSide { building_id, side } => {
                let seat = &mut self.seats[seat_i];
                let target = seat
                    .deck
                    .iter_mut()
                    .chain(seat.warehouse.iter_mut())
                    .find(|b| b.id == building_id)
                    .ok_or("找不到建筑")?;
                let Some(m) = &mut target.module else {
                    return Err("该建筑未装备模块".to_string());
                };
                if !m.kind.spec().needs_side {
                    return Err("该模块不需要指定左右方向".to_string());
                }
                m.side = Some(side);
            }
            FpAction::DismantleModule { module_id } => {
                let Some(mi) = self.seats[seat_i].module_bag.iter().position(|m| m.id == module_id) else {
                    return Err("背包中找不到该模块".to_string());
                };
                self.seats[seat_i].push_undo();
                let item = self.seats[seat_i].module_bag.remove(mi);
                if item.dropped {
                    self.seats[seat_i].materials.parts += 1;
                }
            }
            FpAction::Undo => {
                let Some(snap) = self.seats[seat_i].undo_stack.pop() else {
                    return Err("没有可撤销的整备操作（换货后会锁定撤销栈）".to_string());
                };
                let s = &mut self.seats[seat_i];
                s.gold = snap.gold;
                s.materials = snap.materials;
                s.deck_capacity = snap.deck_capacity;
                s.bought_slots_total = snap.bought_slots_total;
                s.deck = snap.deck;
                s.warehouse = snap.warehouse;
                s.module_bag = snap.module_bag;
                s.shop = snap.shop;
            }
            FpAction::ExtendPrep => {
                if self.stage != FpStage::Prep {
                    return Err("仅整备阶段可申请延期".to_string());
                }
                if self.lock_countdown.is_some() {
                    return Err("锁定倒数期间不可延期".to_string());
                }
                if self.seats[seat_i].extend_used_this_act {
                    return Err("你本幕的 15 秒延期机会已用完".to_string());
                }
                self.seats[seat_i].extend_used_this_act = true;
                self.phase_secs_left += 15.0;
                self.banner_text = format!("{} 申请了 +15 秒整备时间", self.seats[seat_i].name);
            }
            FpAction::SetReady { ready } => {
                if ready && self.stage == FpStage::Prep && !self.seats[seat_i].is_deck_legal() {
                    return Err("当前阵容不合法：至少需要一座自然冷却伤害武器且不超格".to_string());
                }
                if self.lock_countdown.is_some() && !ready {
                    return Err("已进入 3 秒锁定倒数，不可取消准备".to_string());
                }
                self.seats[seat_i].ready = ready;
                if self.seats[seat_i].is_deck_legal() {
                    self.seats[seat_i].last_legal_deck = self.seats[seat_i].deck.clone();
                }
                if self.all_ready() {
                    if self.stage == FpStage::Intermission {
                        self.enter_prep();
                    } else if self.lock_countdown.is_none() {
                        self.lock_countdown = Some(3.0);
                        self.banner_text = "全员就绪！3 秒后锁定阵容开火！".to_string();
                    }
                }
            }
            _ => {}
        }

        if self.seats[seat_i].is_deck_legal() {
            self.seats[seat_i].last_legal_deck = self.seats[seat_i].deck.clone();
        }
        self.event_seq += 1;
        Ok(ActionOutcome::default())
    }
}

impl GameEngine for FirepowerEngine {
    fn mode(&self) -> GameMode {
        GameMode::Firepower
    }

    fn handle_action(&mut self, actor_id: &str, action: GameAction) -> Result<ActionOutcome, String> {
        match action {
            GameAction::Firepower(fp_act) => self.handle_fp_action(actor_id, fp_act),
            _ => Err("不支持的游戏指令".to_string()),
        }
    }

    fn set_player_online(&mut self, device_id: &str, online: bool) {
        if let Some(i) = self.seat_index_of(device_id) {
            self.seats[i].online = online;
            if !online {
                if let Some(sim) = &mut self.battle_sim {
                    sim.release_aim(self.seats[i].seat_idx);
                }
            }
            // Cancel abandon vote on join/leave per Section 08
            if self.abandon_vote_secs.is_some() {
                self.abandon_vote_secs = None;
                self.abandon_voters.clear();
            }
        }
    }

    fn update_player_profile(&mut self, device_id: &str, name: String, avatar: u8, _title: String) {
        if let Some(i) = self.seat_index_of(device_id) {
            self.seats[i].name = name;
            self.seats[i].avatar = avatar;
        }
    }

    fn is_finished(&self) -> bool {
        matches!(self.stage, FpStage::Victory | FpStage::Defeat | FpStage::Abandoned)
    }

    fn event_seq(&self) -> u64 {
        self.event_seq
    }

    fn realtime_tick_interval(&self) -> Option<Duration> {
        if self.is_finished() {
            None
        } else {
            Some(Duration::from_millis(50)) // 20 Hz
        }
    }

    fn handle_aim(&mut self, actor_id: &str, active: bool, x: f32, y: f32) {
        if self.stage != FpStage::Battle || self.paused {
            return;
        }
        if let Some(i) = self.seat_index_of(actor_id) {
            if let Some(sim) = &mut self.battle_sim {
                sim.set_aim(self.seats[i].seat_idx, active, x, y);
            }
        }
    }

    fn tick_realtime(&mut self, dt_secs: f32) -> (bool, Option<FpBattleFrame>, Option<ActionOutcome>) {
        if self.is_finished() {
            return (false, None, None);
        }
        let dt = dt_secs.clamp(0.01, 0.1);
        let mut need_snap = false;

        // Abandon vote timer
        if let Some(rem) = self.abandon_vote_secs {
            let next = rem - dt;
            if next <= 0.0 {
                self.abandon_vote_secs = None;
                self.abandon_voters.clear();
                self.abandon_cooldown_secs = 90.0;
                self.event_seq += 1;
                need_snap = true;
            } else {
                self.abandon_vote_secs = Some(next);
            }
        } else if self.abandon_cooldown_secs > 0.0 {
            self.abandon_cooldown_secs = (self.abandon_cooldown_secs - dt).max(0.0);
        }

        // Pause timer
        if self.paused {
            self.pause_secs_left -= dt;
            if self.pause_secs_left <= 0.0 {
                self.paused = false;
                self.pause_secs_left = 0.0;
                self.event_seq += 1;
                self.banner_text = "暂停时间结束，恢复对局".to_string();
                need_snap = true;
            } else {
                let frame = self.battle_sim.as_ref().map(|sim| {
                    let mut f = sim.make_frame();
                    f.paused = true;
                    f
                });
                return (need_snap, frame, None);
            }
        }

        match self.stage {
            FpStage::StarterPick => {
                let prev_sec = self.phase_secs_left.ceil() as i32;
                self.phase_secs_left -= dt;
                if self.phase_secs_left <= 0.0 {
                    for i in 0..4 {
                        if !self.seats[i].starter_picked {
                            let id = self.alloc_id();
                            self.seats[i].deck.push(FpBuildingInst {
                                id, kind: FpBuildingKind::MachineGun, is_starter: true,
                                module: None, enchant: None, slot_pos: Some(0),
                            });
                            self.seats[i].last_legal_deck = self.seats[i].deck.clone();
                            self.seats[i].starter_picked = true;
                        }
                    }
                    self.enter_prep();
                    return (true, None, None);
                }
                if (self.phase_secs_left.ceil() as i32) != prev_sec {
                    need_snap = true;
                }
                (need_snap, None, None)
            }
            FpStage::Prep | FpStage::Intermission => {
                self.total_prep_secs += dt;
                // Offline humans auto-ready after 15s
                for s in &mut self.seats {
                    if !s.is_bot && !s.online && !s.ready {
                        s.offline_prep_secs += dt;
                        if s.offline_prep_secs >= 15.0 {
                            s.ready = true;
                            need_snap = true;
                        }
                    }
                }
                if let Some(lc) = self.lock_countdown {
                    let prev = lc.ceil() as i32;
                    let next = lc - dt;
                    if next <= 0.0 {
                        self.begin_battle();
                        let f = self.battle_sim.as_ref().map(|s| s.make_frame());
                        return (true, f, None);
                    } else {
                        self.lock_countdown = Some(next);
                        if (next.ceil() as i32) != prev {
                            need_snap = true;
                        }
                    }
                } else {
                    let prev = self.phase_secs_left.ceil() as i32;
                    self.phase_secs_left -= dt;
                    if self.phase_secs_left <= 0.0 {
                        if self.stage == FpStage::Intermission {
                            self.enter_prep();
                            return (true, None, None);
                        } else {
                            self.begin_battle();
                            let f = self.battle_sim.as_ref().map(|s| s.make_frame());
                            return (true, f, None);
                        }
                    }
                    if self.all_ready() {
                        if self.stage == FpStage::Intermission {
                            self.enter_prep();
                            return (true, None, None);
                        } else {
                            self.lock_countdown = Some(3.0);
                            need_snap = true;
                        }
                    } else if (self.phase_secs_left.ceil() as i32) != prev {
                        need_snap = true;
                    }
                }
                (need_snap, None, None)
            }
            FpStage::Battle => {
                let frame = if let Some(sim) = &mut self.battle_sim {
                    let f = sim.step();
                    self.wall_hp = sim.wall_hp;
                    Some((f, sim.finished))
                } else {
                    None
                };
                if let Some((f, done)) = frame {
                    if done {
                        let outcome = self.finish_battle();
                        return (true, Some(f), outcome);
                    }
                    return (need_snap, Some(f), None);
                }
                (need_snap, None, None)
            }
            FpStage::BattleReport => {
                self.report_auto_timer -= dt;
                if self.report_auto_timer <= 0.0 {
                    self.advance_after_report();
                    return (true, None, None);
                }
                (need_snap, None, None)
            }
            _ => (false, None, None),
        }
    }

    fn view_for(&self, viewer_id: &str) -> GameView {
        let act = self.current_act();
        let my_seat_idx = self.seat_index_of(viewer_id).map(|i| i as u8);
        let online_humans = self.seats.iter().filter(|s| !s.is_bot && s.online).count().max(1) as u8;

        let seats = self
            .seats
            .iter()
            .map(|s| {
                let is_me = my_seat_idx == Some(s.seat_idx);
                FpSeatView {
                    seat_idx: s.seat_idx,
                    device_id: s.device_id.clone(),
                    name: s.name.clone(),
                    avatar: s.avatar,
                    online: s.online,
                    is_bot: s.is_bot,
                    ready: s.ready,
                    starter_picked: s.starter_picked,
                    deck_capacity: s.deck_capacity,
                    deck_used: s.deck_used(),
                    deck: s.deck.clone(),
                    provided_elements: s.provided_elements(),
                    damage_dealt: s.damage_dealt,
                    shield_damage: s.shield_damage,
                    control_secs: s.control_secs,
                    reactions_provided: s.reactions_provided,
                    reactions_triggered: s.reactions_triggered,
                    gold: if is_me { Some(s.gold) } else { None },
                    materials: if is_me { Some(s.materials.clone()) } else { None },
                    warehouse: if is_me { s.warehouse.clone() } else { Vec::new() },
                    module_bag: if is_me { s.module_bag.clone() } else { Vec::new() },
                    shop: if is_me { s.shop.clone() } else { Vec::new() },
                    shop_pref: if is_me { Some(s.shop_pref) } else { None },
                    rerolled_this_round: if is_me { s.rerolled_this_round } else { false },
                    bought_slots_total: if is_me { s.bought_slots_total } else { 0 },
                    next_slot_cost: if is_me { s.next_slot_cost(act) } else { None },
                    extend_used_this_act: if is_me { s.extend_used_this_act } else { false },
                    pending_elite_mat_pick: if is_me { s.pending_elite_mat_pick } else { false },
                    can_undo: if is_me { !s.undo_stack.is_empty() } else { false },
                    legal_deck: s.is_deck_legal(),
                    deck_warnings: if is_me { s.deck_warnings() } else { Vec::new() },
                }
            })
            .collect();

        let next_intel_brief = self.campaign.get(self.battle_idx + 1).map(|p| {
            format!(
                "下一战（第 {} 战）：{} {} · {}",
                p.intel.battle_num, p.intel.card_code, p.intel.title, p.intel.tip
            )
        });

        let mut last_report = self.last_report.clone();
        if let (Some(rep), Some(si)) = (&mut last_report, my_seat_idx) {
            rep.dropped_module = self.seats[si as usize].last_dropped_mod;
        }

        GameView::Firepower(FirepowerView {
            seed: self.seed,
            stage: self.stage,
            act,
            battle_num: self.current_battle_num(),
            wall_hp: self.wall_hp,
            wall_max_hp: FP_WALL_MAX_HP,
            phase_secs_left: self.phase_secs_left.max(0.0),
            lock_countdown: self.lock_countdown,
            paused: self.paused,
            pause_secs_left: self.pause_secs_left.max(0.0),
            pause_used_this_act: self.pause_used_this_act,
            abandon_vote_secs: self.abandon_vote_secs,
            abandon_yes_count: self.abandon_voters.len() as u8,
            abandon_needed: online_humans,
            my_seat_idx,
            seats,
            current_intel: self.current_plan().intel.clone(),
            next_intel_brief,
            act_boss_brief: act_boss_brief(act),
            last_report,
            key_moments: self.key_moments.clone(),
            total_battle_secs: self.total_battle_secs,
            total_prep_secs: self.total_prep_secs,
            event_seq: self.event_seq,
            banner_text: self.banner_text.clone(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use protocol::FP_TICK_DT;

    fn mk_player(id: &str, name: &str) -> EnginePlayer {
        EnginePlayer {
            device_id: id.to_string(),
            name: name.to_string(),
            avatar: 0,
            title: String::new(),
            online: true,
        }
    }

    #[test]
    fn campaign_budget_matches_v013_spec() {
        let camp = generate_campaign(42);
        assert_eq!(camp.len(), 18);
        // Battles 6, 12, 18 are bosses
        assert_eq!(camp[5].intel.kind, FpBattleKind::Boss);
        assert_eq!(camp[11].intel.kind, FpBattleKind::Boss);
        assert_eq!(camp[17].intel.kind, FpBattleKind::Boss);
        // Total gold before battle 18 = 6 starter + sum(1..=17) == 69
        let earned_gold: u16 = camp[0..17].iter().map(|b| b.intel.reward_gold).sum();
        assert_eq!(6 + earned_gold, 69);
        // Total parts before battle 18 == 17
        let earned_parts: u16 = camp[0..17].iter().map(|b| b.intel.reward_parts).sum();
        assert_eq!(earned_parts, 17);
        // Total special mats = 6 fixed + 3 elite choice == 9
        let fixed_mats = camp[0..17].iter().filter(|b| b.intel.reward_special_mat.is_some()).count();
        let elite_mats = camp[0..17].iter().filter(|b| b.intel.elite_mat_choice).count();
        assert_eq!(fixed_mats, 6);
        assert_eq!(elite_mats, 3);
        // Total carrier drops == 5 distinct groups
        let drop_groups: HashSet<u8> = camp.iter().filter_map(|b| b.intel.carrier_group).collect();
        assert_eq!(drop_groups.len(), 5);
    }

    #[test]
    fn adjacency_handles_gaps_reverse_and_jumper_wire() {
        let deck = vec![
            FpBuildingInst { id: 1, kind: FpBuildingKind::MachineGun, is_starter: true, module: None, enchant: None, slot_pos: Some(0) }, // 0..2
            FpBuildingInst { id: 2, kind: FpBuildingKind::ArmorBreaker, is_starter: false, module: None, enchant: None, slot_pos: Some(2) }, // 2..3
            FpBuildingInst {
                id: 3, kind: FpBuildingKind::Metronome, is_starter: false,
                module: Some(FpModuleItem { id: 10, kind: FpModuleKind::M16JumperWire, dropped: true, side: Some(FpSide::Left) }),
                enchant: None, slot_pos: Some(3),
            }, // 3..4, jumps left over ArmorBreaker -> links MachineGun (0)!
            FpBuildingInst { id: 4, kind: FpBuildingKind::RocketRack, is_starter: false, module: None, enchant: None, slot_pos: Some(4) }, // 4..6
        ];
        let adj = resolve_deck_adjacency(&deck);
        assert_eq!(adj[2].left_idx, Some(0)); // skipped index 1 (ArmorBreaker)
        assert_eq!(adj[2].right_idx, Some(3));
    }

    #[test]
    fn solo_engine_runs_starter_prep_shop_craft_and_battle() {
        let mut eng = FirepowerEngine::new_with_seed(vec![mk_player("p1", "Tester")], 12345);
        assert_eq!(eng.stage, FpStage::StarterPick);
        eng.handle_action("p1", GameAction::Firepower(FpAction::PickStarter { kind: FpBuildingKind::MachineGun })).unwrap();
        assert_eq!(eng.stage, FpStage::Prep);
        // Shop has 4 offers
        assert_eq!(eng.seats[0].shop.len(), 4);
        // Buy offer 0 or lock/reroll
        eng.handle_action("p1", GameAction::Firepower(FpAction::ToggleLockOffer { idx: 0 })).unwrap();
        assert!(eng.seats[0].shop[0].locked);
        eng.handle_action("p1", GameAction::Firepower(FpAction::RerollOffer { idx: 1 })).unwrap();
        assert_eq!(eng.seats[0].gold, 5);
        // Ready up -> 3s countdown -> battle starts!
        eng.handle_action("p1", GameAction::Firepower(FpAction::SetReady { ready: true })).unwrap();
        assert!(eng.lock_countdown.is_some());
        for _ in 0..70 {
            eng.tick_realtime(FP_TICK_DT);
        }
        assert_eq!(eng.stage, FpStage::Battle);
        // Manual aim & simulate 200 ticks (10 seconds)
        eng.handle_aim("p1", true, 16.0, 6.0);
        let mut last_frame = None;
        for _ in 0..200 {
            let (_, f, _) = eng.tick_realtime(FP_TICK_DT);
            if f.is_some() {
                last_frame = f;
            }
        }
        let frame = last_frame.expect("should emit 20Hz battle frames");
        assert!(frame.tick >= 100);
        let sim_stats = eng.battle_sim.as_ref().expect("battle active").collect_stats();
        assert!(sim_stats.seat_damage.iter().sum::<u32>() > 0, "turrets should have damaged wave 0 enemies");
    }

    #[test]
    fn oil_and_fire_triggers_deflagration_reaction() {
        let camp = generate_campaign(7);
        let plan = &camp[0];
        let seat0 = vec![
            FpBuildingInst { id: 1, kind: FpBuildingKind::OilCannon, is_starter: false, module: None, enchant: None, slot_pos: Some(0) },
            FpBuildingInst { id: 2, kind: FpBuildingKind::FireCrossbow, is_starter: false, module: None, enchant: None, slot_pos: Some(2) },
        ];
        let mut sim = BattleSim::new(plan, 100, &[(0, false, seat0)]);
        for _ in 0..400 {
            sim.step();
            if sim.finished { break; }
        }
        let stats = sim.collect_stats();
        assert!(stats.seat_damage[0] > 0);
        assert!(stats.seat_react_trig[0] > 0, "expected Oil+Fire deflagration reactions");
    }
}
