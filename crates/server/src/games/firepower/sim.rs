use std::collections::HashSet;

use protocol::{
    FpAffix, FpBattleFrame, FpBuildingInst, FpBuildingKind, FpEnchant, FpEnemyKind, FpEnemySnap,
    FpFxEvent, FpModuleKind, FpProjSnap, FpSide, FpTurretRuntime, FP_CARRIER_GROUPS, FP_ENTRANCE_Y,
    FP_FIELD_H, FP_FIELD_W, FP_TICK_DT, FP_TURRET_Y,
};

use super::data::{enemy_spec, eval_path_y, PlannedBattle, ScheduledSpawn};

#[derive(Debug, Clone, Default)]
pub struct ResolvedAdj {
    pub left_idx: Option<usize>,
    pub right_idx: Option<usize>,
}

/// Resolve physical adjacency for a deck sorted by `slot_pos` (gaps cut adjacency!).
/// Applies M07 Reverse (swaps logical left/right) and M16 JumperWire (skips 1 connected building on chosen side).
pub fn resolve_deck_adjacency(deck: &[FpBuildingInst]) -> Vec<ResolvedAdj> {
    let n = deck.len();
    let mut raw_left: Vec<Option<usize>> = vec![None; n];
    let mut raw_right: Vec<Option<usize>> = vec![None; n];

    for i in 0..n {
        let Some(pos_i) = deck[i].slot_pos else { continue };
        let end_i = pos_i + deck[i].kind.spec().slots;
        if i > 0 {
            if let Some(pos_l) = deck[i - 1].slot_pos {
                if pos_l + deck[i - 1].kind.spec().slots == pos_i {
                    raw_left[i] = Some(i - 1);
                }
            }
        }
        if i + 1 < n {
            if let Some(pos_r) = deck[i + 1].slot_pos {
                if end_i == pos_r {
                    raw_right[i] = Some(i + 1);
                }
            }
        }
    }

    let mut out = Vec::with_capacity(n);
    for i in 0..n {
        let mod_kind = deck[i].module.as_ref().map(|m| m.kind);
        let mod_side = deck[i].module.as_ref().and_then(|m| m.side);

        let mut l = raw_left[i];
        let mut r = raw_right[i];

        if mod_kind == Some(FpModuleKind::M16JumperWire) {
            match mod_side.unwrap_or(FpSide::Right) {
                FpSide::Left => {
                    l = l.and_then(|mid| raw_left[mid]);
                }
                FpSide::Right => {
                    r = r.and_then(|mid| raw_right[mid]);
                }
            }
        }
        if mod_kind == Some(FpModuleKind::M07Reverse) {
            std::mem::swap(&mut l, &mut r);
        }

        out.push(ResolvedAdj {
            left_idx: l,
            right_idx: r,
        });
    }
    out
}

#[derive(Debug, Clone)]
struct DelayedBurstShot {
    due_time: f32,
    seat: u8,
    deck_idx: usize,
    is_gatling: bool,
    dmg_mult: f32,
    auto_target_id: Option<u32>,
}

#[derive(Debug, Clone)]
struct DelayedDoubleTap {
    due_time: f32,
    seat: u8,
    deck_idx: usize,
}

#[derive(Debug, Clone)]
struct DelayedHaste {
    due_time: f32,
    seat: u8,
    deck_idx: usize,
    secs: f32,
}

#[derive(Debug, Clone)]
struct ResidueZone {
    x: f32,
    y: f32,
    radius: f32,
    /// For sprinkler cone residue
    is_cone: bool,
    dx: f32,
    dy: f32,
    half_width: f32,
    is_oil: bool,
    seat: u8,
    src_building_id: u32,
    expires_at: f32,
    affected_ids: HashSet<u32>,
    new_hits: u8,
}

#[derive(Debug, Clone)]
struct EnemyEntity {
    id: u32,
    kind: FpEnemyKind,
    x: f32,
    y: f32,
    start_y: f32,
    end_y: f32,
    y_offset: f32,
    radius: f32,
    hp: f32,
    max_hp: f32,
    shield: f32,
    shield_until: f32,
    base_armor: u8,
    armor_penalty: u8, // CastIron armor loss
    speed: f32,
    slow_cap: f32,
    leak_dmg: i32,
    is_elite: bool,
    is_boss: bool,
    spawn_time: f32,
    gold_affix: bool,
    carrier_slot: Option<(u8, u8)>,
    carrier_fired: bool,
    carrier_split_armed: bool,
    carrier_backflow_used: bool,
    // Elemental states
    oil_until: f32,
    oil_sources: Vec<(u8, u32)>, // (seat, building_id)
    wet_until: f32,
    wet_sources: Vec<(u8, u32)>,
    burn_until: f32,
    burn_next_tick: f32,
    burn_sources: Vec<(u8, u32)>,
    // Reaction rate-limits
    deflag_immune_until: f32,
    deflag_hit_times: Vec<f32>,
    conduct_immune_until: f32,
    // Special enemy state
    thinshell_hits_left: u8,
    cushion_used: bool,
    aftershock_used: bool,
    rearmor_used: bool,
    t1_used: bool,
    t6_state: u8, // 0=not yet, 1=charging, 2=done
    t6_timer: f32,
    drill_state: u8, // N7
    drill_timer: f32,
    scout_used: bool, // N8
    jump_state: u8, // N10
    jump_timer: f32,
    castiron_stages: u8, // N12
    skill_timer: f32,
    // Speed modifiers
    haste_until: f32,
    haste_mult: f32,
    stun_until: f32,
    // S5 TrackWheel cross-lane
    track_started: bool,
    track_start_y: f32,
    track_target_y: f32,
    track_t0: f32,
    // S6 PrismBug tether
    prism_target: Option<u32>,
    prism_until: f32,
    // Boss fields
    boss_phase: u8,
    boss_wall_hit_timer: f32,
    boss_next_event_idx: usize,
    boss_rage: bool,
    boss_rage_warn_until: f32,
    boss_doors_queued: Vec<(f32, u8)>, // (open_time, entrance)
    // Visual telegraph flag
    telegraph_until: f32,
}

impl EnemyEntity {
    fn effective_armor(&self) -> u8 {
        self.base_armor.saturating_sub(self.armor_penalty)
    }
}

#[derive(Debug, Clone)]
struct ProjEntity {
    id: u32,
    /// 0=bullet, 1=arrow, 2=cannon, 3=rocket, 4=boomerang, 5=oil_lob, 6=missile, 7=shard, 8=tar
    kind: u8,
    seat: u8,
    src_building_id: u32,
    src_deck_idx: usize,
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    speed: f32,
    radius: f32,
    damage: f32,
    outer_damage: f32,
    inner_radius: f32,
    outer_radius: f32,
    /// Lobbed arrival time (HeavyCannon / OilCannon)
    arrive_at: f32,
    tx: f32,
    ty: f32,
    /// Target tracking (Rocket / HiveMissile / Ricochet / Shard)
    target_id: Option<u32>,
    retarget_left: u8,
    manual_origin: Option<(f32, f32)>,
    /// Boomerang state
    returning: bool,
    start_x: f32,
    start_y: f32,
    /// Pierce / Ricochet / Split
    pierce_left: u8,
    pierce_step: u8,
    ricochet_left: u8,
    has_split: bool,
    hit_ids: HashSet<u32>,
    /// Modifiers & Elements
    armor_ignore: u8,
    focus_target_id: Option<u32>,
    focus_mult: f32,
    applies_oil: bool,
    applies_fire: bool,
    applies_lightning: bool,
    has_residue: bool,
    counts_for_hive: bool,
}

#[derive(Debug, Clone)]
struct BuildingRt {
    inst: FpBuildingInst,
    cd_rem: f32,
    effective_base_cd: f32,
    haste_rem: f32,
    last_act_time: f32,
    counter: u16,
    queued_triggers: u16,
    // LaserCutter tracking
    laser_target_id: Option<u32>,
    laser_stacks: u8,
    // Backflow 1s internal cd
    backflow_ready_at: f32,
    // Lightning enchant per-enemy 0.5s cd
    lightning_cds: Vec<(u32, f32)>,
    // Preheater empty-field guard
    preheater_fired_empty: bool,
    // Gatling total triggers for every-6th / every-3rd burst
    gatling_total: u32,
}

#[derive(Debug, Clone)]
struct SeatRt {
    seat_idx: u8,
    is_bot: bool,
    manual_active: bool,
    aim_x: f32,
    aim_y: f32,
    aim_angle: f32,
    last_aim_report_time: f32,
    buildings: Vec<BuildingRt>,
    adj: Vec<ResolvedAdj>,
    // Telemetry
    damage_dealt: f32,
    shield_damage: f32,
    control_secs: f32,
    reactions_provided: u32,
    reactions_triggered: u32,
    current_haste_streak: f32,
    max_haste_streak: f32,
    max_haste_time: f32,
}

#[derive(Debug, Clone)]
pub struct BattleStatsOut {
    pub victory: bool,
    pub wall_hp: i32,
    pub wall_damage_taken: i32,
    pub leaks_total: u32,
    pub duration_secs: f32,
    pub seat_damage: [u32; 4],
    pub seat_shield_damage: [u32; 4],
    pub seat_control_secs: [f32; 4],
    pub seat_react_prov: [u32; 4],
    pub seat_react_trig: [u32; 4],
    pub notes: Vec<String>,
    pub biggest_leak: Option<(i32, f32, String)>,
    pub biggest_chain: Option<(u32, f32, String)>,
    pub longest_haste: Option<(f32, f32, String)>,
}

pub struct BattleSim {
    pub act: u8,
    pub battle_num: u8,
    pub affixes: Vec<FpAffix>,
    pub wall_hp: i32,
    pub start_wall_hp: i32,
    pub tick: u32,
    pub time: f32,
    pub waves_total: u8,
    pub waves_spawned: u8,
    pub finished: bool,
    pub victory: bool,
    next_enemy_id: u32,
    next_proj_id: u32,
    pending_spawns: Vec<ScheduledSpawn>,
    spawn_cursor: usize,
    next_step_children: Vec<EnemyEntity>,
    enemies: Vec<EnemyEntity>,
    projs: Vec<ProjEntity>,
    residues: Vec<ResidueZone>,
    delayed_shots: Vec<DelayedBurstShot>,
    delayed_double_taps: Vec<DelayedDoubleTap>,
    delayed_haste: Vec<DelayedHaste>,
    seats: Vec<SeatRt>,
    empty_field_secs: f32,
    // Pending end-of-step triggers
    pending_haste: Vec<(u8, usize, f32)>,
    pending_charge: Vec<(u8, usize, f32)>,
    pending_gatling: Vec<(u8, usize, u16)>,
    pending_hive_hits: Vec<(u8, u16)>,
    // Telemetry
    leaks_total: u32,
    leaks_by_lane: [u32; 3],
    biggest_leak: Option<(i32, f32, String)>,
    biggest_chain: Option<(u32, f32, String)>,
    fx_this_tick: Vec<FpFxEvent>,
}

impl BattleSim {
    pub fn new(
        plan: &PlannedBattle,
        wall_hp: i32,
        seat_decks: &[(u8, bool, Vec<FpBuildingInst>)],
    ) -> Self {
        let mut seats = Vec::with_capacity(4);
        for &(seat_idx, is_bot, ref deck) in seat_decks {
            let mut sorted = deck.clone();
            sorted.sort_by_key(|b| b.slot_pos.unwrap_or(99));
            let adj = resolve_deck_adjacency(&sorted);
            let buildings = sorted
                .into_iter()
                .map(|inst| {
                    let mut cd = inst.kind.spec().base_cd;
                    if let Some(m) = &inst.module {
                        match m.kind {
                            FpModuleKind::M05Lightweight => cd *= 0.8,
                            FpModuleKind::M06ChargeUp => cd *= 1.6,
                            _ => {}
                        }
                    }
                    BuildingRt {
                        inst,
                        cd_rem: cd, // Appendix E: natural-cd buildings start at full CD at battle start
                        effective_base_cd: cd,
                        haste_rem: 0.0,
                        last_act_time: -1.0,
                        counter: 0,
                        queued_triggers: 0,
                        laser_target_id: None,
                        laser_stacks: 0,
                        backflow_ready_at: 0.0,
                        lightning_cds: Vec::new(),
                        preheater_fired_empty: false,
                        gatling_total: 0,
                    }
                })
                .collect();
            seats.push(SeatRt {
                seat_idx,
                is_bot,
                manual_active: false,
                aim_x: 12.0,
                aim_y: FP_TURRET_Y[seat_idx.min(3) as usize],
                aim_angle: 0.0,
                last_aim_report_time: -10.0,
                buildings,
                adj,
                damage_dealt: 0.0,
                shield_damage: 0.0,
                control_secs: 0.0,
                reactions_provided: 0,
                reactions_triggered: 0,
                current_haste_streak: 0.0,
                max_haste_streak: 0.0,
                max_haste_time: 0.0,
            });
        }

        let mut sim = Self {
            act: plan.intel.act,
            battle_num: plan.intel.battle_num,
            affixes: plan.intel.affixes.clone(),
            wall_hp,
            start_wall_hp: wall_hp,
            tick: 0,
            time: 0.0,
            waves_total: plan.intel.wave_count,
            waves_spawned: 0,
            finished: false,
            victory: false,
            next_enemy_id: 1,
            next_proj_id: 1,
            pending_spawns: plan.spawns.clone(),
            spawn_cursor: 0,
            next_step_children: Vec::new(),
            enemies: Vec::new(),
            projs: Vec::new(),
            residues: Vec::new(),
            delayed_shots: Vec::new(),
            delayed_double_taps: Vec::new(),
            delayed_haste: Vec::new(),
            seats,
            empty_field_secs: 0.0,
            pending_haste: Vec::new(),
            pending_charge: Vec::new(),
            pending_gatling: Vec::new(),
            pending_hive_hits: Vec::new(),
            leaks_total: 0,
            leaks_by_lane: [0; 3],
            biggest_leak: None,
            biggest_chain: None,
            fx_this_tick: Vec::new(),
        };

        // Preheater battle-start trigger: charge right (or reversed left) active building by 50% base cd.
        sim.trigger_preheaters(true);
        sim
    }

    pub fn set_aim(&mut self, seat_idx: u8, active: bool, x: f32, y: f32) {
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            if !s.is_bot {
                s.manual_active = active;
                if active {
                    s.aim_x = x.clamp(0.0, FP_FIELD_W);
                    s.aim_y = y.clamp(0.0, FP_FIELD_H);
                    let ty = FP_TURRET_Y[seat_idx.min(3) as usize];
                    let dx = s.aim_x;
                    let dy = s.aim_y - ty;
                    if dx * dx + dy * dy > 1e-4 {
                        s.aim_angle = dy.atan2(dx);
                    }
                    s.last_aim_report_time = self.time;
                }
            }
        }
    }

    pub fn release_aim(&mut self, seat_idx: u8) {
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            s.manual_active = false;
        }
    }

    fn trigger_preheaters(&mut self, is_start: bool) {
        let mut charges: Vec<(u8, usize, f32)> = Vec::new();
        let mut hastes: Vec<(u8, usize, f32)> = Vec::new();

        for s in &mut self.seats {
            for i in 0..s.buildings.len() {
                if s.buildings[i].inst.kind != FpBuildingKind::Preheater {
                    continue;
                }
                if !is_start && s.buildings[i].preheater_fired_empty {
                    continue;
                }
                let Some(target_idx) = s.adj[i].right_idx else { continue };
                let target_b = &s.buildings[target_idx];
                if !target_b.inst.kind.spec().is_active_cd_building {
                    continue;
                }
                let amount = target_b.effective_base_cd * 0.5;
                let gearbox = s.buildings[i].inst.module.as_ref().map(|m| m.kind) == Some(FpModuleKind::M15Gearbox);
                if gearbox {
                    hastes.push((s.seat_idx, target_idx, amount));
                } else {
                    charges.push((s.seat_idx, target_idx, amount));
                }
                if !is_start {
                    s.buildings[i].preheater_fired_empty = true;
                }
            }
        }
        for (seat, idx, amt) in charges {
            self.apply_charge_now(seat, idx, amt);
        }
        for (seat, idx, amt) in hastes {
            self.apply_haste_now(seat, idx, amt);
        }
    }

    fn apply_charge_now(&mut self, seat_idx: u8, deck_idx: usize, secs: f32) {
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            if let Some(b) = s.buildings.get_mut(deck_idx) {
                if b.inst.kind.spec().is_active_cd_building {
                    b.cd_rem = (b.cd_rem - secs).max(0.0);
                }
            }
        }
    }

    fn apply_haste_now(&mut self, seat_idx: u8, deck_idx: usize, secs: f32) -> bool {
        let mut gained = false;
        let mut gatling_indices = Vec::new();
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            if let Some(b) = s.buildings.get_mut(deck_idx) {
                if b.inst.kind.spec().is_active_cd_building {
                    let before = b.haste_rem;
                    b.haste_rem = (b.haste_rem + secs).min(2.0);
                    if b.haste_rem > before + 1e-4 {
                        gained = true;
                    }
                }
            }
            if gained {
                for (gi, gb) in s.buildings.iter().enumerate() {
                    if gb.inst.kind == FpBuildingKind::Gatling {
                        gatling_indices.push(gi);
                    }
                }
            }
        }
        if gained {
            for gi in gatling_indices {
                self.pending_gatling.push((seat_idx, gi, 1));
            }
        }
        gained
    }

    /// Execute one authoritative 0.05s step following the exact 7-step v0.13 order.
    pub fn step(&mut self) -> FpBattleFrame {
        if self.finished {
            return self.make_frame();
        }
        self.fx_this_tick.clear();
        let dt = FP_TICK_DT;
        self.tick += 1;
        self.time = (self.tick as f32) * dt;

        // ====================================================================
        // STEP 1: Input timeout, spawns, expirations, burn ticks, cooldowns
        // ====================================================================
        for s in &mut self.seats {
            if s.manual_active && (self.time - s.last_aim_report_time) > 0.5 {
                s.manual_active = false;
            }
            // Apply queued haste/charge/triggers from previous step end
        }
        let ph = std::mem::take(&mut self.pending_haste);
        for (seat, idx, secs) in ph {
            self.apply_haste_now(seat, idx, secs);
        }
        let pc = std::mem::take(&mut self.pending_charge);
        for (seat, idx, secs) in pc {
            self.apply_charge_now(seat, idx, secs);
        }
        let pg = std::mem::take(&mut self.pending_gatling);
        for (seat, idx, cnt) in pg {
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                if let Some(b) = s.buildings.get_mut(idx) {
                    b.queued_triggers = b.queued_triggers.saturating_add(cnt);
                }
            }
        }
        let phive = std::mem::take(&mut self.pending_hive_hits);
        for (seat, hits) in phive {
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                for b in &mut s.buildings {
                    if b.inst.kind == FpBuildingKind::HiveMissile {
                        let threshold: u16 = if b.inst.module.as_ref().map(|m| m.kind) == Some(FpModuleKind::M19QuickLoad) {
                            6
                        } else {
                            12
                        };
                        b.counter = b.counter.saturating_add(hits);
                        while b.counter >= threshold {
                            b.counter -= threshold;
                            b.queued_triggers = b.queued_triggers.saturating_add(1);
                        }
                    }
                }
            }
        }

        // Delayed staggered haste (M14 second half)
        let mut rem_dh = Vec::new();
        let cur_dh = std::mem::take(&mut self.delayed_haste);
        for dh in cur_dh {
            if dh.due_time <= self.time + 1e-4 {
                self.apply_haste_now(dh.seat, dh.deck_idx, dh.secs);
            } else {
                rem_dh.push(dh);
            }
        }
        self.delayed_haste = rem_dh;

        // Spawn next-step children (N6 ForkTail & Split carrier)
        if !self.next_step_children.is_empty() {
            let children = std::mem::take(&mut self.next_step_children);
            self.enemies.extend(children);
        }

        // Spawn scheduled wave units
        while self.spawn_cursor < self.pending_spawns.len()
            && self.pending_spawns[self.spawn_cursor].time <= self.time + 1e-4
        {
            let sp = self.pending_spawns[self.spawn_cursor].clone();
            self.spawn_cursor += 1;
            if sp.wave_idx + 1 > self.waves_spawned {
                self.waves_spawned = sp.wave_idx + 1;
            }
            self.spawn_unit(&sp);
        }

        // Process burn ticks (first tick 1s after ignite, final tick right on expiry) & status expirations
        let mut burn_dmg_events: Vec<(u32, f32)> = Vec::new();
        for e in &mut self.enemies {
            if e.shield_until > 0.0 && self.time >= e.shield_until {
                e.shield = 0.0;
                e.shield_until = 0.0;
            }
            if e.burn_until > 0.0 {
                if self.time >= e.burn_next_tick - 1e-4 {
                    burn_dmg_events.push((e.id, 3.0));
                    e.burn_next_tick += 1.0;
                }
                if self.time >= e.burn_until - 1e-4 {
                    e.burn_until = 0.0;
                    e.burn_sources.clear();
                }
            }
            if e.oil_until > 0.0 && self.time >= e.oil_until {
                e.oil_until = 0.0;
                e.oil_sources.clear();
            }
            if e.wet_until > 0.0 && self.time >= e.wet_until {
                e.wet_until = 0.0;
                e.wet_sources.clear();
            }
            if e.haste_until > 0.0 && self.time >= e.haste_until {
                e.haste_until = 0.0;
                e.haste_mult = 1.0;
            }
            if e.prism_until > 0.0 && self.time >= e.prism_until {
                e.prism_until = 0.0;
                e.prism_target = None;
            }
        }
        // Apply burn damage (bypasses armor, hits shield first)
        for (eid, dmg) in burn_dmg_events {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == eid) {
                let sources = e.burn_sources.clone();
                let (s_dmg, hp_dmg) = apply_shield_and_hp(e, dmg);
                if let Some(&(seat, _)) = sources.first() {
                    if let Some(st) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                        st.damage_dealt += hp_dmg;
                        st.shield_damage += s_dmg;
                    }
                }
            }
        }

        // Empty-field tracking & Preheater reset
        let has_enemies = !self.enemies.is_empty();
        if !has_enemies {
            self.empty_field_secs += dt;
            if self.empty_field_secs >= 3.0 - 1e-4 {
                self.trigger_preheaters(false);
            }
            // Clear laser stacks on empty field
            for s in &mut self.seats {
                for b in &mut s.buildings {
                    if b.inst.kind == FpBuildingKind::LaserCutter {
                        b.laser_target_id = None;
                        b.laser_stacks = 0;
                    }
                }
            }
        } else {
            self.empty_field_secs = 0.0;
            for s in &mut self.seats {
                for b in &mut s.buildings {
                    b.preheater_fired_empty = false;
                }
            }
        }

        // Advance cooldowns & haste timers
        for s in &mut self.seats {
            let mut any_hasted = false;
            for b in &mut s.buildings {
                if !b.inst.kind.spec().is_active_cd_building {
                    continue;
                }
                let rate = if b.haste_rem > 0.0 {
                    any_hasted = true;
                    b.haste_rem = (b.haste_rem - dt).max(0.0);
                    2.0
                } else {
                    1.0
                };
                if b.cd_rem > 0.0 {
                    b.cd_rem = (b.cd_rem - dt * rate).max(0.0);
                }
            }
            if any_hasted {
                s.current_haste_streak += dt;
                if s.current_haste_streak > s.max_haste_streak {
                    s.max_haste_streak = s.current_haste_streak;
                    s.max_haste_time = self.time;
                }
            } else {
                s.current_haste_streak = 0.0;
            }
        }

        // ====================================================================
        // STEP 2: Fire due delayed burst shots, double taps, then ready buildings
        // ====================================================================
        let cur_shots = std::mem::take(&mut self.delayed_shots);
        let mut next_shots = Vec::new();
        for ds in cur_shots {
            if ds.due_time <= self.time + 1e-4 {
                self.fire_single_burst_bullet(ds.seat, ds.deck_idx, ds.is_gatling, ds.dmg_mult, ds.auto_target_id);
            } else {
                next_shots.push(ds);
            }
        }
        self.delayed_shots = next_shots;

        let cur_dtaps = std::mem::take(&mut self.delayed_double_taps);
        let mut next_dtaps = Vec::new();
        for dtap in cur_dtaps {
            if dtap.due_time <= self.time + 1e-4 {
                if !self.enemies.is_empty() {
                    self.activate_building(dtap.seat, dtap.deck_idx, true);
                }
            } else {
                next_dtaps.push(dtap);
            }
        }
        self.delayed_double_taps = next_dtaps;

        // Ready buildings & queued event weapons (08, 09)
        if !self.enemies.is_empty() {
            let seat_counts: Vec<(u8, usize)> = self
                .seats
                .iter()
                .map(|s| (s.seat_idx, s.buildings.len()))
                .collect();
            for (seat_idx, b_len) in seat_counts {
                for deck_idx in 0..b_len {
                    let (can_fire, is_event) = {
                        let s = self.seats.iter().find(|s| s.seat_idx == seat_idx).unwrap();
                        let b = &s.buildings[deck_idx];
                        let min_gap_ok = (self.time - b.last_act_time) >= FP_TICK_DT - 1e-4;
                        if !min_gap_ok {
                            (false, false)
                        } else if matches!(b.inst.kind, FpBuildingKind::HiveMissile | FpBuildingKind::Gatling) {
                            (b.queued_triggers > 0, true)
                        } else if b.inst.kind.spec().is_active_cd_building {
                            (b.cd_rem <= 1e-4, false)
                        } else {
                            (false, false)
                        }
                    };
                    if can_fire {
                        if is_event {
                            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
                                s.buildings[deck_idx].queued_triggers -= 1;
                            }
                        }
                        self.activate_building(seat_idx, deck_idx, false);
                    }
                }
            }
        }

        // ====================================================================
        // STEP 3: Advance enemies, residue zones, projectiles & collisions
        // ====================================================================
        self.advance_enemies(dt);
        self.advance_residues();

        // Collect hits & elemental applications for Step 4
        let mut oil_apps: Vec<(u32, u8, u32)> = Vec::new(); // (enemy_id, seat, building_id)
        let mut wet_apps: Vec<(u32, u8, u32)> = Vec::new();
        let mut fire_apps: Vec<(u32, u8, u32)> = Vec::new();
        let mut light_apps: Vec<(u32, u8, u32)> = Vec::new();

        self.advance_projectiles(dt, &mut oil_apps, &mut wet_apps, &mut fire_apps, &mut light_apps);

        // ====================================================================
        // STEP 4: Elemental Status & Reactions (Oil & Wet first, then Fire & Lightning)
        // ====================================================================
        self.resolve_elements(&oil_apps, &wet_apps, &fire_apps, &light_apps);

        // ====================================================================
        // STEP 5: Deaths, then alive enemy skills/heals/shields/boss thresholds
        // ====================================================================
        self.process_deaths_and_skills(dt);

        // ====================================================================
        // STEP 6: Wall breach & win/loss check
        // ====================================================================
        let mut survivors = Vec::with_capacity(self.enemies.len());
        let mut wall_dmg_this_step = 0i32;
        for mut e in std::mem::take(&mut self.enemies) {
            if e.hp <= 0.0 {
                continue;
            }
            if e.is_boss {
                if e.x <= 0.6 {
                    e.x = 0.6;
                    e.boss_wall_hit_timer += dt;
                    if e.boss_wall_hit_timer >= 2.0 - 1e-4 {
                        e.boss_wall_hit_timer -= 2.0;
                        self.wall_hp = (self.wall_hp - 10).max(0);
                        wall_dmg_this_step += 10;
                        self.fx_this_tick.push(FpFxEvent {
                            kind: 9, seat: 0, x1: 0.2, y1: e.y, x2: 0.0, y2: 0.0, val: 10.0,
                        });
                    }
                }
                survivors.push(e);
            } else if e.x <= 0.0 {
                // Breached wall!
                self.wall_hp = (self.wall_hp - e.leak_dmg).max(0);
                wall_dmg_this_step += e.leak_dmg;
                self.leaks_total += 1;
                let lane = if e.y < 4.0 { 0 } else if e.y < 8.0 { 1 } else { 2 };
                self.leaks_by_lane[lane] += 1;
                self.fx_this_tick.push(FpFxEvent {
                    kind: 9, seat: 0, x1: 0.2, y1: e.y, x2: 0.0, y2: 0.0, val: e.leak_dmg as f32,
                });
            } else {
                survivors.push(e);
            }
        }
        self.enemies = survivors;

        if wall_dmg_this_step > 0 {
            let better = self
                .biggest_leak
                .as_ref()
                .map_or(true, |(prev, _, _)| wall_dmg_this_step > *prev);
            if better {
                self.biggest_leak = Some((
                    wall_dmg_this_step,
                    self.time,
                    format!("第 {} 战 {:.1}s 城墙单步受创 -{}", self.battle_num, self.time, wall_dmg_this_step),
                ));
            }
        }

        if self.wall_hp <= 0 {
            self.finished = true;
            self.victory = false;
        } else {
            let all_spawned = self.spawn_cursor >= self.pending_spawns.len()
                && self.next_step_children.is_empty()
                && !self.enemies.iter().any(|e| !e.boss_doors_queued.is_empty());
            if all_spawned && self.enemies.is_empty() {
                self.finished = true;
                self.victory = true;
            }
        }

        self.make_frame()
    }

    fn spawn_unit(&mut self, sp: &ScheduledSpawn) {
        let spec = enemy_spec(sp.kind, self.act);
        let id = self.next_enemy_id;
        self.next_enemy_id += 1;

        let mut armor = spec.base_armor;
        let mut shield = 0.0f32;
        let mut shield_until = 0.0f32;
        if sp.gold_affix {
            if self.affixes.contains(&FpAffix::T2ThinShield) {
                shield = 10.0;
                shield_until = self.time + 3.0;
            }
            if self.affixes.contains(&FpAffix::T3HeavyRivet) {
                armor = (armor + 2).min(5);
            }
        }
        // Carrier 8a (变速虫) enters with 6 shield
        if sp.carrier_slot == Some((8, 0)) {
            shield = shield.max(6.0);
            shield_until = shield_until.max(self.time + 3.0);
        }

        let start_y = (sp.start_y + sp.y_offset).clamp(0.4, FP_FIELD_H - 0.4);
        let e = EnemyEntity {
            id,
            kind: sp.kind,
            x: FP_FIELD_W,
            y: start_y,
            start_y: sp.start_y,
            end_y: sp.end_y,
            y_offset: sp.y_offset,
            radius: spec.radius,
            hp: spec.base_hp,
            max_hp: spec.base_hp,
            shield,
            shield_until,
            base_armor: armor,
            armor_penalty: 0,
            speed: spec.speed,
            slow_cap: spec.slow_cap,
            leak_dmg: spec.leak_dmg,
            is_elite: spec.is_elite,
            is_boss: spec.is_boss,
            spawn_time: self.time,
            gold_affix: sp.gold_affix,
            carrier_slot: sp.carrier_slot,
            carrier_fired: false,
            carrier_split_armed: false,
            carrier_backflow_used: false,
            oil_until: 0.0,
            oil_sources: Vec::new(),
            wet_until: 0.0,
            wet_sources: Vec::new(),
            burn_until: 0.0,
            burn_next_tick: 0.0,
            burn_sources: Vec::new(),
            deflag_immune_until: 0.0,
            deflag_hit_times: Vec::new(),
            conduct_immune_until: 0.0,
            thinshell_hits_left: if sp.kind == FpEnemyKind::N5ThinShell { 3 } else { 0 },
            cushion_used: false,
            aftershock_used: false,
            rearmor_used: false,
            t1_used: false,
            t6_state: 0,
            t6_timer: 0.0,
            drill_state: 0,
            drill_timer: 0.0,
            scout_used: false,
            jump_state: 0,
            jump_timer: 0.0,
            castiron_stages: 0,
            skill_timer: match sp.kind {
                FpEnemyKind::N4MedicBug => 1.5,
                FpEnemyKind::N9ShieldWeaver => 1.0,
                FpEnemyKind::S1Bagpiper | FpEnemyKind::S2TowTruck => 3.0,
                FpEnemyKind::S3BroodSac => 5.0,
                FpEnemyKind::S6PrismBug => 2.0,
                FpEnemyKind::E1GuardCaptain | FpEnemyKind::E3TwinGuard => 2.0,
                FpEnemyKind::E2PaceRunner => 4.0,
                _ => 999.0,
            },
            haste_until: 0.0,
            haste_mult: 1.0,
            stun_until: 0.0,
            track_started: false,
            track_start_y: start_y,
            track_target_y: start_y,
            track_t0: 0.0,
            prism_target: None,
            prism_until: 0.0,
            boss_phase: 0,
            boss_wall_hit_timer: 0.0,
            boss_next_event_idx: 0,
            boss_rage: false,
            boss_rage_warn_until: 0.0,
            boss_doors_queued: Vec::new(),
            telegraph_until: if sp.carrier_slot.is_some() { self.time + 0.6 } else { 0.0 },
        };
        self.enemies.push(e);
    }

    fn seat_passive_mods(&self, seat_idx: u8, deck_idx: usize) -> (f32, bool, u8, f32, u8) {
        // Returns (focus_mult, has_focus, side_barrels, wide_nozzle_mult, armor_ignore)
        let Some(s) = self.seats.iter().find(|s| s.seat_idx == seat_idx) else {
            return (1.0, false, 0, 1.0, 0);
        };
        let mut focus_mult = 1.0f32;
        let mut has_focus = false;
        let mut side_barrels = 0u8;
        let mut wide_mult = 1.0f32;
        let mut armor_ignore = 0u8;

        for (i, b) in s.buildings.iter().enumerate() {
            let adj = &s.adj[i];
            let mod_kind = b.inst.module.as_ref().map(|m| m.kind);
            let mod_side = b.inst.module.as_ref().and_then(|m| m.side);
            match b.inst.kind {
                FpBuildingKind::FocusLens => {
                    if adj.left_idx == Some(deck_idx) {
                        has_focus = true;
                        focus_mult *= 1.35;
                    }
                }
                FpBuildingKind::SideBarrel => {
                    if adj.right_idx == Some(deck_idx) {
                        side_barrels += 1;
                    }
                }
                FpBuildingKind::WideNozzle => {
                    if adj.left_idx == Some(deck_idx) {
                        wide_mult *= 1.30;
                    }
                }
                FpBuildingKind::ArmorBreaker => {
                    let boost = mod_kind == Some(FpModuleKind::M17OneWayBoost);
                    let amt = if boost { 3 } else { 2 };
                    let hits_l = (!boost || mod_side == Some(FpSide::Left)) && adj.left_idx == Some(deck_idx);
                    let hits_r = (!boost || mod_side == Some(FpSide::Right)) && adj.right_idx == Some(deck_idx);
                    if hits_l || hits_r {
                        armor_ignore = armor_ignore.saturating_add(amt);
                    }
                }
                _ => {}
            }
        }
        (focus_mult, has_focus, side_barrels, wide_mult, armor_ignore)
    }

    fn pick_highest_hp_enemy(&self) -> Option<usize> {
        self.enemies
            .iter()
            .enumerate()
            .filter(|(_, e)| e.hp > 0.0)
            .max_by(|(_, a), (_, b)| {
                a.hp.total_cmp(&b.hp)
                    .then_with(|| b.x.total_cmp(&a.x))
                    .then_with(|| b.id.cmp(&a.id))
            })
            .map(|(i, _)| i)
    }

    fn pick_frontmost_enemy(&self, prefer_oil: bool, prefer_wet: bool) -> Option<usize> {
        let mut best: Option<(usize, bool, f32, u32)> = None;
        for (i, e) in self.enemies.iter().enumerate() {
            if e.hp <= 0.0 {
                continue;
            }
            let preferred = (prefer_oil && e.oil_until > self.time)
                || (prefer_wet && e.wet_until > self.time);
            let better = match best {
                None => true,
                Some((_, bp, bx, bid)) => {
                    (preferred && !bp)
                        || (preferred == bp && (e.x < bx - 1e-4 || ((e.x - bx).abs() <= 1e-4 && e.id < bid)))
                }
            };
            if better {
                best = Some((i, preferred, e.x, e.id));
            }
        }
        best.map(|(i, _, _, _)| i)
    }

    fn pick_densest_cluster_point(&self, radius: f32) -> Option<(f32, f32)> {
        let mut best: Option<(usize, f32, u32, f32, f32)> = None;
        for e in &self.enemies {
            if e.hp <= 0.0 {
                continue;
            }
            let cnt = self
                .enemies
                .iter()
                .filter(|o| {
                    o.hp > 0.0 && (o.x - e.x).hypot(o.y - e.y) <= radius + o.radius
                })
                .count();
            let better = match best {
                None => true,
                Some((bc, bx, bid, _, _)) => {
                    cnt > bc || (cnt == bc && (e.x < bx - 1e-4 || ((e.x - bx).abs() <= 1e-4 && e.id < bid)))
                }
            };
            if better {
                best = Some((cnt, e.x, e.id, e.x, e.y));
            }
        }
        best.map(|(_, _, _, x, y)| (x, y))
    }

    fn predict_linear_aim(&self, ox: f32, oy: f32, target: &EnemyEntity, proj_speed: f32) -> (f32, f32) {
        let dist = (target.x - ox).hypot(target.y - oy);
        let t = (dist / proj_speed.max(1.0)).min(1.5);
        let eff_spd = self.enemy_effective_speed(target);
        let px = (target.x - eff_spd * t).clamp(0.0, FP_FIELD_W);
        let py = (eval_path_y(px, target.start_y, target.end_y) + target.y_offset).clamp(0.2, FP_FIELD_H - 0.2);
        (px, py)
    }

    fn enemy_effective_speed(&self, e: &EnemyEntity) -> f32 {
        if self.time < e.stun_until || e.t6_state == 1 || e.drill_state == 1 || e.jump_state == 1 {
            return 0.0;
        }
        let mut base = e.speed;
        if e.is_boss && e.boss_rage {
            base = 0.40;
        }
        let mut accel = if e.haste_until > self.time { e.haste_mult } else { 1.0 };
        // N11 Bannerman aura (radius 2.5, +15% to other non-elite/boss)
        if !e.is_elite && !e.is_boss {
            let has_banner = self.enemies.iter().any(|o| {
                o.id != e.id
                    && o.hp > 0.0
                    && o.kind == FpEnemyKind::N11Bannerman
                    && (o.x - e.x).hypot(o.y - e.y) <= 2.5
            });
            if has_banner {
                accel = accel.max(1.15);
            }
        }
        let slow = if e.oil_until > self.time { 0.30f32.min(e.slow_cap) } else { 0.0 };
        base * accel * (1.0 - slow)
    }

    fn notify_building_activated(&mut self, seat_idx: u8, deck_idx: usize) {
        let Some(s) = self.seats.iter().find(|s| s.seat_idx == seat_idx) else { return };
        let act_kind = s.buildings[deck_idx].inst.kind;
        let printed_cd = act_kind.spec().base_cd;
        let is_nat_weapon = act_kind.spec().is_natural_cd_weapon;

        let mut metronome_haste: Vec<(usize, f32, bool)> = Vec::new();
        let mut drive_triggers: Vec<usize> = Vec::new();
        let mut rewind_charges: Vec<(usize, f32, bool)> = Vec::new();

        for (i, b) in s.buildings.iter().enumerate() {
            let adj = &s.adj[i];
            let mod_kind = b.inst.module.as_ref().map(|m| m.kind);
            match b.inst.kind {
                FpBuildingKind::Metronome => {
                    if is_nat_weapon {
                        if let (Some(l), Some(r)) = (adj.left_idx, adj.right_idx) {
                            let l_ok = s.buildings[l].inst.kind.spec().is_natural_cd_weapon;
                            let r_ok = s.buildings[r].inst.kind.spec().is_natural_cd_weapon;
                            if l_ok && r_ok {
                                let dur = if mod_kind == Some(FpModuleKind::M08Extend) { 1.25 } else { 1.0 };
                                let stagger = mod_kind == Some(FpModuleKind::M14Stagger);
                                if l == deck_idx {
                                    metronome_haste.push((r, dur, stagger));
                                } else if r == deck_idx {
                                    metronome_haste.push((l, dur, stagger));
                                }
                            }
                        }
                    }
                }
                FpBuildingKind::DriveShaft => {
                    if adj.left_idx == Some(deck_idx) && i != deck_idx {
                        drive_triggers.push(i);
                    }
                }
                FpBuildingKind::RewindGear => {
                    if adj.right_idx == Some(deck_idx) && printed_cd >= 3.0 {
                        if let Some(l) = adj.left_idx {
                            let gearbox = mod_kind == Some(FpModuleKind::M15Gearbox);
                            rewind_charges.push((l, 0.8, gearbox));
                        }
                    }
                }
                _ => {}
            }
        }

        for (target_idx, dur, stagger) in metronome_haste {
            self.enqueue_haste_with_stagger(seat_idx, target_idx, dur, stagger);
        }
        for (target_idx, secs, gearbox) in rewind_charges {
            if gearbox {
                self.pending_haste.push((seat_idx, target_idx, secs));
            } else {
                self.pending_charge.push((seat_idx, target_idx, secs));
            }
        }
        for ds_idx in drive_triggers {
            let mut fire_target: Option<(usize, f32, bool)> = None;
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
                let mod_kind = s.buildings[ds_idx].inst.module.as_ref().map(|m| m.kind);
                let micro = mod_kind == Some(FpModuleKind::M18MicroDrive);
                let stagger = mod_kind == Some(FpModuleKind::M14Stagger);
                let thresh = if micro { 2 } else { 4 };
                let dur = if micro { 0.6 } else { 1.2 };
                s.buildings[ds_idx].counter += 1;
                if s.buildings[ds_idx].counter >= thresh {
                    s.buildings[ds_idx].counter -= thresh;
                    if let Some(r) = s.adj[ds_idx].right_idx {
                        fire_target = Some((r, dur, stagger));
                    }
                }
            }
            if let Some((r, dur, stagger)) = fire_target {
                self.enqueue_haste_with_stagger(seat_idx, r, dur, stagger);
            }
        }
    }

    fn enqueue_haste_with_stagger(&mut self, seat_idx: u8, target_idx: usize, dur: f32, stagger: bool) {
        if stagger {
            let half = dur * 0.5;
            self.pending_haste.push((seat_idx, target_idx, half));
            self.delayed_haste.push(DelayedHaste {
                due_time: self.time + 0.40,
                seat: seat_idx,
                deck_idx: target_idx,
                secs: half,
            });
        } else {
            self.pending_haste.push((seat_idx, target_idx, dur));
        }
    }

    fn notify_primary_shots_emitted(&mut self, seat_idx: u8, deck_idx: usize, count: u16) {
        if count == 0 {
            return;
        }
        let mut triggers: Vec<(usize, f32, bool)> = Vec::new();
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            for i in 0..s.buildings.len() {
                if s.buildings[i].inst.kind != FpBuildingKind::BallisticCounter {
                    continue;
                }
                if s.adj[i].left_idx != Some(deck_idx) {
                    continue;
                }
                let mod_kind = s.buildings[i].inst.module.as_ref().map(|m| m.kind);
                let micro = mod_kind == Some(FpModuleKind::M18MicroDrive);
                let gearbox = mod_kind == Some(FpModuleKind::M15Gearbox);
                let thresh: u16 = if micro { 6 } else { 12 };
                let amt: f32 = if micro { 0.3 } else { 0.6 };
                s.buildings[i].counter = s.buildings[i].counter.saturating_add(count);
                while s.buildings[i].counter >= thresh {
                    s.buildings[i].counter -= thresh;
                    if let Some(r) = s.adj[i].right_idx {
                        triggers.push((r, amt, gearbox));
                    }
                }
            }
        }
        for (target_idx, amt, gearbox) in triggers {
            if gearbox {
                self.pending_haste.push((seat_idx, target_idx, amt));
            } else {
                self.pending_charge.push((seat_idx, target_idx, amt));
            }
        }
    }

    fn activate_building(&mut self, seat_idx: u8, deck_idx: usize, is_double_tap_followup: bool) {
        let (kind, b_id, mod_kind, mod_side, enchant, manual, aim_x, aim_y, eff_cd) = {
            let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) else { return };
            let b = &mut s.buildings[deck_idx];
            b.last_act_time = self.time;
            if !is_double_tap_followup && b.inst.kind.spec().is_active_cd_building {
                b.cd_rem = b.effective_base_cd;
            }
            (
                b.inst.kind,
                b.inst.id,
                b.inst.module.as_ref().map(|m| m.kind),
                b.inst.module.as_ref().and_then(|m| m.side),
                b.inst.enchant,
                s.manual_active,
                s.aim_x,
                s.aim_y,
                b.effective_base_cd,
            )
        };
        let _ = eff_cd;

        // Schedule M01 DoubleTap follow-up 0.20s later (only on natural activation)
        let mut dmg_mult = 1.0f32;
        if mod_kind == Some(FpModuleKind::M01DoubleTap) {
            dmg_mult *= 0.65;
            if !is_double_tap_followup {
                self.delayed_double_taps.push(DelayedDoubleTap {
                    due_time: self.time + 0.20,
                    seat: seat_idx,
                    deck_idx,
                });
            }
        } else if mod_kind == Some(FpModuleKind::M05Lightweight) {
            dmg_mult *= 0.85;
        } else if mod_kind == Some(FpModuleKind::M06ChargeUp) {
            dmg_mult *= 1.90;
        }

        let (focus_mult, has_focus, side_barrels, wide_mult, armor_ignore) =
            self.seat_passive_mods(seat_idx, deck_idx);
        let highest_hp_id = if has_focus {
            self.pick_highest_hp_enemy().map(|i| self.enemies[i].id)
        } else {
            None
        };

        let ox = 0.2f32;
        let oy = FP_TURRET_Y[seat_idx.min(3) as usize];
        let mut emitted_primary: u16 = 0;

        // Helper for aiming angle
        let compute_dir = |sim: &Self, auto_target: Option<&EnemyEntity>, speed: f32| -> (f32, f32) {
            let (tx, ty) = if manual {
                (aim_x, aim_y)
            } else if let Some(t) = auto_target {
                sim.predict_linear_aim(ox, oy, t, speed)
            } else {
                (ox + 10.0, oy)
            };
            let dx = tx - ox;
            let dy = ty - oy;
            let len = dx.hypot(dy);
            if len < 1e-4 { (1.0, 0.0) } else { (dx / len, dy / len) }
        };

        match kind {
            FpBuildingKind::MachineGun => {
                // 6 shots at 0.04s spacing
                let target_idx = if has_focus && !manual {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(false, false)
                };
                let tid = target_idx.map(|i| self.enemies[i].id);
                // Shot 0 fires immediately; shots 1..6 scheduled at +0.04*k
                self.fire_single_burst_bullet(seat_idx, deck_idx, false, dmg_mult, tid);
                for k in 1..6u8 {
                    self.delayed_shots.push(DelayedBurstShot {
                        due_time: self.time + 0.04 * (k as f32),
                        seat: seat_idx,
                        deck_idx,
                        is_gatling: false,
                        dmg_mult,
                        auto_target_id: tid,
                    });
                }
            }
            FpBuildingKind::Gatling => {
                let quick = mod_kind == Some(FpModuleKind::M19QuickLoad);
                let (every_n, extra_shots) = if quick { (3u32, 3u8) } else { (6u32, 6u8) };
                let trigger_burst = {
                    let s = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx).unwrap();
                    let b = &mut s.buildings[deck_idx];
                    b.gatling_total += 1;
                    b.gatling_total % every_n == 0
                };
                self.fire_single_burst_bullet(seat_idx, deck_idx, true, dmg_mult, None);
                if trigger_burst {
                    for k in 1..=extra_shots {
                        self.delayed_shots.push(DelayedBurstShot {
                            due_time: self.time + 0.04 * (k as f32),
                            seat: seat_idx,
                            deck_idx,
                            is_gatling: true,
                            dmg_mult,
                            auto_target_id: None,
                        });
                    }
                }
            }
            FpBuildingKind::Repeater | FpBuildingKind::FireCrossbow | FpBuildingKind::TarSprayer => {
                let target_idx = if has_focus && !manual {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(kind == FpBuildingKind::FireCrossbow, false)
                };
                let target = target_idx.map(|i| &self.enemies[i]);
                let (dx, dy) = compute_dir(self, target, 22.0);
                self.update_turret_angle(seat_idx, dx, dy);
                let base_dmg = match kind {
                    FpBuildingKind::Repeater => 9.0,
                    FpBuildingKind::FireCrossbow => 8.0,
                    FpBuildingKind::TarSprayer => 10.0,
                    _ => 9.0,
                } * dmg_mult;
                let proj_kind = match kind {
                    FpBuildingKind::Repeater | FpBuildingKind::FireCrossbow => 1,
                    _ => 8,
                };
                let fire = kind == FpBuildingKind::FireCrossbow || enchant == Some(FpEnchant::Fire);
                let light = enchant == Some(FpEnchant::Lightning);
                let oil = kind == FpBuildingKind::TarSprayer;
                emitted_primary += self.spawn_direct_volley(
                    seat_idx, b_id, deck_idx, proj_kind, ox, oy, dx, dy, 1, 0.0, base_dmg,
                    mod_kind, side_barrels, armor_ignore, highest_hp_id, focus_mult,
                    oil, fire, light,
                );
            }
            FpBuildingKind::ShotgunTower => {
                let target_idx = if has_focus && !manual {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(false, false)
                };
                let target = target_idx.map(|i| &self.enemies[i]);
                let (dx, dy) = compute_dir(self, target, 22.0);
                self.update_turret_angle(seat_idx, dx, dy);
                emitted_primary += self.spawn_direct_volley(
                    seat_idx, b_id, deck_idx, 0, ox, oy, dx, dy, 7, 36.0f32.to_radians(), 5.0 * dmg_mult,
                    mod_kind, side_barrels, armor_ignore, highest_hp_id, focus_mult,
                    false, false, false,
                );
            }
            FpBuildingKind::HeavyCannon => {
                let split_warhead = mod_kind == Some(FpModuleKind::M12SplitWarhead);
                let warhead_mult = if split_warhead { 0.60 } else { 1.0 };
                let targets = self.pick_lob_targets(manual, aim_x, aim_y, split_warhead, true);
                for (tx, ty) in targets {
                    self.update_turret_angle(seat_idx, tx - ox, ty - oy);
                    let id = self.next_proj_id;
                    self.next_proj_id += 1;
                    self.projs.push(ProjEntity {
                        id, kind: 2, seat: seat_idx, src_building_id: b_id, src_deck_idx: deck_idx,
                        x: ox, y: oy, vx: (tx - ox) / 0.65, vy: (ty - oy) / 0.65,
                        speed: (tx - ox).hypot(ty - oy) / 0.65, radius: 0.22,
                        damage: 60.0 * dmg_mult * warhead_mult,
                        outer_damage: 24.0 * dmg_mult * warhead_mult,
                        inner_radius: 0.6 * wide_mult, outer_radius: 1.8 * wide_mult,
                        arrive_at: self.time + 0.65, tx, ty,
                        target_id: None, retarget_left: 0, manual_origin: None,
                        returning: false, start_x: ox, start_y: oy,
                        pierce_left: 0, pierce_step: 0, ricochet_left: 0, has_split: false,
                        hit_ids: HashSet::new(), armor_ignore,
                        focus_target_id: highest_hp_id, focus_mult,
                        applies_oil: false,
                        applies_fire: enchant == Some(FpEnchant::Fire),
                        applies_lightning: enchant == Some(FpEnchant::Lightning),
                        has_residue: false, counts_for_hive: true,
                    });
                    emitted_primary += 1;
                }
            }
            FpBuildingKind::RocketRack => {
                let split_warhead = mod_kind == Some(FpModuleKind::M12SplitWarhead);
                let pairs = 2usize;
                let warhead_mult = if split_warhead { 0.60 } else { 1.0 };
                for _ in 0..pairs {
                    let locked_ids = self.pick_homing_targets(manual, aim_x, aim_y, split_warhead, has_focus);
                    let shots: Vec<Option<u32>> = if locked_ids.is_empty() {
                        vec![None]
                    } else {
                        locked_ids.into_iter().map(Some).collect()
                    };
                    for tid in shots {
                        let (tx, ty) = if let Some(id) = tid {
                            self.enemies.iter().find(|e| e.id == id).map(|e| (e.x, e.y)).unwrap_or((aim_x, aim_y))
                        } else {
                            (aim_x, aim_y)
                        };
                        let dx = tx - ox;
                        let dy = ty - oy;
                        let len = dx.hypot(dy).max(1e-4);
                        self.update_turret_angle(seat_idx, dx, dy);
                        let id = self.next_proj_id;
                        self.next_proj_id += 1;
                        self.projs.push(ProjEntity {
                            id, kind: 3, seat: seat_idx, src_building_id: b_id, src_deck_idx: deck_idx,
                            x: ox, y: oy, vx: (dx / len) * 13.0, vy: (dy / len) * 13.0,
                            speed: 13.0, radius: 0.16, damage: 12.0 * dmg_mult * warhead_mult,
                            outer_damage: 0.0, inner_radius: 0.0, outer_radius: 0.0,
                            arrive_at: 0.0, tx, ty, target_id: tid, retarget_left: 1,
                            manual_origin: if manual { Some((aim_x, aim_y)) } else { None },
                            returning: false, start_x: ox, start_y: oy,
                            pierce_left: 0, pierce_step: 0, ricochet_left: 0, has_split: false,
                            hit_ids: HashSet::new(), armor_ignore,
                            focus_target_id: highest_hp_id, focus_mult,
                            applies_oil: false,
                            applies_fire: enchant == Some(FpEnchant::Fire),
                            applies_lightning: enchant == Some(FpEnchant::Lightning),
                            has_residue: false, counts_for_hive: true,
                        });
                        emitted_primary += 1;
                    }
                }
            }
            FpBuildingKind::HiveMissile => {
                let split_warhead = mod_kind == Some(FpModuleKind::M12SplitWarhead);
                let quick = mod_kind == Some(FpModuleKind::M19QuickLoad);
                let base_dmg = if quick { 16.0 } else { 32.0 };
                let warhead_mult = if split_warhead { 0.60 } else { 1.0 };
                let locked_ids = self.pick_homing_targets(manual, aim_x, aim_y, split_warhead, false);
                let shots: Vec<Option<u32>> = if locked_ids.is_empty() { vec![None] } else { locked_ids.into_iter().map(Some).collect() };
                for tid in shots {
                    let (tx, ty) = if let Some(id) = tid {
                        self.enemies.iter().find(|e| e.id == id).map(|e| (e.x, e.y)).unwrap_or((aim_x, aim_y))
                    } else {
                        (aim_x, aim_y)
                    };
                    let dx = tx - ox;
                    let dy = ty - oy;
                    let len = dx.hypot(dy).max(1e-4);
                    self.update_turret_angle(seat_idx, dx, dy);
                    let id = self.next_proj_id;
                    self.next_proj_id += 1;
                    self.projs.push(ProjEntity {
                        id, kind: 6, seat: seat_idx, src_building_id: b_id, src_deck_idx: deck_idx,
                        x: ox, y: oy, vx: (dx / len) * 13.0, vy: (dy / len) * 13.0,
                        speed: 13.0, radius: 0.18, damage: base_dmg * warhead_mult,
                        outer_damage: base_dmg * warhead_mult, inner_radius: 0.0,
                        outer_radius: 1.5 * wide_mult, arrive_at: 0.0, tx, ty,
                        target_id: tid, retarget_left: 1,
                        manual_origin: if manual { Some((aim_x, aim_y)) } else { None },
                        returning: false, start_x: ox, start_y: oy,
                        pierce_left: 0, pierce_step: 0, ricochet_left: 0, has_split: false,
                        hit_ids: HashSet::new(), armor_ignore: 0,
                        focus_target_id: None, focus_mult: 1.0,
                        applies_oil: false, applies_fire: false, applies_lightning: false,
                        has_residue: false, counts_for_hive: false, // 08 NEVER counts for any 08,
                    });
                    emitted_primary += 1;
                }
            }
            FpBuildingKind::Railgun => {
                let target_idx = if has_focus && !manual {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(false, false)
                };
                let (dx, dy) = compute_dir(self, target_idx.map(|i| &self.enemies[i]), 999.0);
                self.update_turret_angle(seat_idx, dx, dy);
                let ex = ox + dx * 28.0;
                let ey = oy + dy * 28.0;
                self.fx_this_tick.push(FpFxEvent {
                    kind: 0, seat: seat_idx, x1: ox, y1: oy, x2: ex, y2: ey, val: 65.0 * dmg_mult,
                });
                let mut hit_list: Vec<(f32, u32)> = self
                    .enemies
                    .iter()
                    .filter(|e| e.hp > 0.0)
                    .filter_map(|e| {
                        let proj = (e.x - ox) * dx + (e.y - oy) * dy;
                        if proj < 0.0 { return None; }
                        let perp = ((e.x - ox) * dy - (e.y - oy) * dx).abs();
                        if perp <= e.radius + 0.12 { Some((proj, e.id)) } else { None }
                    })
                    .collect();
                hit_list.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
                hit_list.truncate(6);
                let mut direct_hits = 0u16;
                for (_, eid) in hit_list {
                    self.deal_direct_damage(seat_idx, eid, 65.0 * dmg_mult, armor_ignore, highest_hp_id, focus_mult);
                    direct_hits += 1;
                }
                if direct_hits > 0 {
                    self.pending_hive_hits.push((seat_idx, direct_hits));
                }
                emitted_primary += 1;
            }
            FpBuildingKind::BoomerangTower => {
                let target_idx = if has_focus && !manual {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(false, false)
                };
                let (dx, dy) = compute_dir(self, target_idx.map(|i| &self.enemies[i]), 16.0);
                self.update_turret_angle(seat_idx, dx, dy);
                let id = self.next_proj_id;
                self.next_proj_id += 1;
                self.projs.push(ProjEntity {
                    id, kind: 4, seat: seat_idx, src_building_id: b_id, src_deck_idx: deck_idx,
                    x: ox, y: oy, vx: dx * 16.0, vy: dy * 16.0, speed: 16.0, radius: 0.25,
                    damage: 18.0 * dmg_mult, outer_damage: 0.0, inner_radius: 0.0, outer_radius: 0.0,
                    arrive_at: 0.0, tx: 0.0, ty: 0.0, target_id: None, retarget_left: 0, manual_origin: None,
                    returning: false, start_x: ox, start_y: oy,
                    pierce_left: 99, pierce_step: 0, ricochet_left: 0, has_split: false,
                    hit_ids: HashSet::new(), armor_ignore,
                    focus_target_id: highest_hp_id, focus_mult,
                    applies_oil: false, applies_fire: false, applies_lightning: false,
                    has_residue: false, counts_for_hive: true,
                });
                emitted_primary += 1;
            }
            FpBuildingKind::LaserCutter => {
                let chosen = if manual {
                    self.pick_nearest_in_radius(aim_x, aim_y, 1.0)
                } else if has_focus {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(false, false)
                };
                if let Some(ei) = chosen {
                    let eid = self.enemies[ei].id;
                    let (ex, ey) = (self.enemies[ei].x, self.enemies[ei].y);
                    self.update_turret_angle(seat_idx, ex - ox, ey - oy);
                    let bonus = {
                        let s = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx).unwrap();
                        let b = &mut s.buildings[deck_idx];
                        if b.laser_target_id == Some(eid) {
                            b.laser_stacks = (b.laser_stacks + 1).min(10);
                        } else {
                            b.laser_target_id = Some(eid);
                            b.laser_stacks = 0;
                        }
                        b.laser_stacks as f32
                    };
                    let dmg = (5.0 + bonus) * dmg_mult;
                    self.deal_direct_damage(seat_idx, eid, dmg, armor_ignore, highest_hp_id, focus_mult);
                    self.pending_hive_hits.push((seat_idx, 1));
                    self.fx_this_tick.push(FpFxEvent {
                        kind: 1, seat: seat_idx, x1: ox, y1: oy, x2: ex, y2: ey, val: dmg,
                    });
                } else {
                    // Empty manual flash resets stacks
                    if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
                        s.buildings[deck_idx].laser_target_id = None;
                        s.buildings[deck_idx].laser_stacks = 0;
                    }
                    self.fx_this_tick.push(FpFxEvent {
                        kind: 1, seat: seat_idx, x1: ox, y1: oy, x2: aim_x, y2: aim_y, val: 0.0,
                    });
                }
                emitted_primary += 1;
            }
            FpBuildingKind::OilCannon => {
                let base_r = if mod_kind == Some(FpModuleKind::M09WideSpray) { 3.0 } else { 2.5 };
                let r = base_r * wide_mult;
                let (tx, ty) = if manual {
                    (aim_x, aim_y)
                } else if let Some(pt) = self.pick_densest_cluster_point(r) {
                    pt
                } else {
                    (12.0, oy)
                };
                self.update_turret_angle(seat_idx, tx - ox, ty - oy);
                let id = self.next_proj_id;
                self.next_proj_id += 1;
                self.projs.push(ProjEntity {
                    id, kind: 5, seat: seat_idx, src_building_id: b_id, src_deck_idx: deck_idx,
                    x: ox, y: oy, vx: (tx - ox) / 0.65, vy: (ty - oy) / 0.65,
                    speed: (tx - ox).hypot(ty - oy) / 0.65, radius: 0.22,
                    damage: 0.0, outer_damage: 0.0, inner_radius: r, outer_radius: r,
                    arrive_at: self.time + 0.65, tx, ty,
                    target_id: None, retarget_left: 0, manual_origin: None,
                    returning: false, start_x: ox, start_y: oy,
                    pierce_left: 0, pierce_step: 0, ricochet_left: 0, has_split: false,
                    hit_ids: HashSet::new(), armor_ignore: 0,
                    focus_target_id: None, focus_mult: 1.0,
                    applies_oil: true, applies_fire: false, applies_lightning: false,
                    has_residue: mod_kind == Some(FpModuleKind::M13ResidueNozzle),
                    counts_for_hive: false,
                });
            }
            FpBuildingKind::Sprinkler => {
                let max_targets = if mod_kind == Some(FpModuleKind::M10HighPressure) { 9 } else { 6 };
                let half_w = 0.8 * wide_mult;
                let target_idx = self.pick_frontmost_enemy(false, false);
                let (dx, dy) = compute_dir(self, target_idx.map(|i| &self.enemies[i]), 999.0);
                self.update_turret_angle(seat_idx, dx, dy);
                let ex = ox + dx * 26.0;
                let ey = oy + dy * 26.0;
                self.fx_this_tick.push(FpFxEvent {
                    kind: 2, seat: seat_idx, x1: ox, y1: oy, x2: ex, y2: ey, val: half_w,
                });
                let mut hits: Vec<(f32, u32)> = self
                    .enemies
                    .iter()
                    .filter(|e| e.hp > 0.0)
                    .filter_map(|e| {
                        let proj = (e.x - ox) * dx + (e.y - oy) * dy;
                        if proj < 0.0 { return None; }
                        let perp = ((e.x - ox) * dy - (e.y - oy) * dx).abs();
                        if perp <= half_w + e.radius { Some((proj, e.id)) } else { None }
                    })
                    .collect();
                hits.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
                hits.truncate(max_targets);
                let mut hit_set = HashSet::new();
                for (_, eid) in &hits {
                    hit_set.insert(*eid);
                    self.apply_wet(*eid, seat_idx, b_id);
                }
                if mod_kind == Some(FpModuleKind::M13ResidueNozzle) {
                    self.residues.push(ResidueZone {
                        x: ox, y: oy, radius: 0.0, is_cone: true, dx, dy, half_width: half_w,
                        is_oil: false, seat: seat_idx, src_building_id: b_id,
                        expires_at: self.time + 2.0, affected_ids: hit_set, new_hits: 0,
                    });
                }
            }
            FpBuildingKind::ArcCoil => {
                let chosen = if manual {
                    self.pick_nearest_in_radius(aim_x, aim_y, 1.0)
                } else if has_focus {
                    self.pick_highest_hp_enemy()
                } else {
                    self.pick_frontmost_enemy(false, true)
                };
                if let Some(ei) = chosen {
                    let eid = self.enemies[ei].id;
                    let (ex, ey) = (self.enemies[ei].x, self.enemies[ei].y);
                    self.update_turret_angle(seat_idx, ex - ox, ey - oy);
                    self.deal_direct_damage(seat_idx, eid, 18.0 * dmg_mult, armor_ignore, highest_hp_id, focus_mult);
                    self.pending_hive_hits.push((seat_idx, 1));
                    self.fx_this_tick.push(FpFxEvent {
                        kind: 3, seat: seat_idx, x1: ox, y1: oy, x2: ex, y2: ey, val: 18.0 * dmg_mult,
                    });
                    self.trigger_conduct(eid, seat_idx, b_id);
                } else {
                    self.fx_this_tick.push(FpFxEvent {
                        kind: 3, seat: seat_idx, x1: ox, y1: oy, x2: aim_x, y2: aim_y, val: 0.0,
                    });
                }
                emitted_primary += 1;
            }
            FpBuildingKind::PulseClock => {
                let (l, r) = {
                    let s = self.seats.iter().find(|s| s.seat_idx == seat_idx).unwrap();
                    (s.adj[deck_idx].left_idx, s.adj[deck_idx].right_idx)
                };
                let one_way = mod_kind == Some(FpModuleKind::M17OneWayBoost);
                let stagger = mod_kind == Some(FpModuleKind::M14Stagger);
                let dur = if one_way { 1.0 } else { 0.6 };
                if let Some(li) = l {
                    if !one_way || mod_side == Some(FpSide::Left) {
                        self.enqueue_haste_with_stagger(seat_idx, li, dur, stagger);
                    }
                }
                if let Some(ri) = r {
                    if !one_way || mod_side == Some(FpSide::Right) {
                        self.enqueue_haste_with_stagger(seat_idx, ri, dur, stagger);
                    }
                }
            }
            FpBuildingKind::OverclockTurbine => {
                let dur = if mod_kind == Some(FpModuleKind::M08Extend) { 1.0 } else { 0.8 };
                let stagger = mod_kind == Some(FpModuleKind::M14Stagger);
                let targets: Vec<usize> = {
                    let s = self.seats.iter().find(|s| s.seat_idx == seat_idx).unwrap();
                    (0..s.buildings.len())
                        .filter(|&i| i != deck_idx && s.buildings[i].inst.kind.spec().is_active_cd_building)
                        .collect()
                };
                for ti in targets {
                    self.enqueue_haste_with_stagger(seat_idx, ti, dur, stagger);
                }
            }
            _ => {}
        }

        if emitted_primary > 0 {
            self.notify_primary_shots_emitted(seat_idx, deck_idx, emitted_primary);
        }
        self.notify_building_activated(seat_idx, deck_idx);
    }

    fn fire_single_burst_bullet(
        &mut self,
        seat_idx: u8,
        deck_idx: usize,
        is_gatling: bool,
        dmg_mult: f32,
        auto_target_id: Option<u32>,
    ) {
        let (b_id, mod_kind, enchant, manual, aim_x, aim_y, last_ang) = {
            let Some(s) = self.seats.iter().find(|s| s.seat_idx == seat_idx) else { return };
            let Some(b) = s.buildings.get(deck_idx) else { return };
            (
                b.inst.id,
                b.inst.module.as_ref().map(|m| m.kind),
                b.inst.enchant,
                s.manual_active,
                s.aim_x,
                s.aim_y,
                s.aim_angle,
            )
        };
        let (focus_mult, has_focus, side_barrels, _, armor_ignore) =
            self.seat_passive_mods(seat_idx, deck_idx);
        let highest_hp_id = if has_focus {
            self.pick_highest_hp_enemy().map(|i| self.enemies[i].id)
        } else {
            None
        };
        let ox = 0.2f32;
        let oy = FP_TURRET_Y[seat_idx.min(3) as usize];

        let (dx, dy) = if manual {
            let ddx = aim_x - ox;
            let ddy = aim_y - oy;
            let len = ddx.hypot(ddy);
            if len < 1e-4 { (last_ang.cos(), last_ang.sin()) } else { (ddx / len, ddy / len) }
        } else {
            let target_opt = auto_target_id
                .and_then(|id| self.enemies.iter().find(|e| e.id == id && e.hp > 0.0))
                .or_else(|| {
                    let idx = if has_focus { self.pick_highest_hp_enemy() } else { self.pick_frontmost_enemy(false, false) };
                    idx.map(|i| &self.enemies[i])
                });
            if let Some(t) = target_opt {
                let (px, py) = self.predict_linear_aim(ox, oy, t, 22.0);
                let ddx = px - ox;
                let ddy = py - oy;
                let len = ddx.hypot(ddy).max(1e-4);
                (ddx / len, ddy / len)
            } else {
                (last_ang.cos(), last_ang.sin())
            }
        };
        self.update_turret_angle(seat_idx, dx, dy);

        let base_dmg = if is_gatling { 12.0 } else { 6.0 } * dmg_mult;
        let emitted = self.spawn_direct_volley(
            seat_idx, b_id, deck_idx, 0, ox, oy, dx, dy, 1, 0.0, base_dmg,
            mod_kind, side_barrels, armor_ignore, highest_hp_id, focus_mult,
            false,
            enchant == Some(FpEnchant::Fire),
            enchant == Some(FpEnchant::Lightning),
        );
        if emitted > 0 {
            self.notify_primary_shots_emitted(seat_idx, deck_idx, emitted);
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn spawn_direct_volley(
        &mut self,
        seat_idx: u8,
        b_id: u32,
        deck_idx: usize,
        proj_kind: u8,
        ox: f32,
        oy: f32,
        dx: f32,
        dy: f32,
        base_count: usize,
        spread_rad: f32,
        base_dmg: f32,
        mod_kind: Option<FpModuleKind>,
        side_barrels: u8,
        armor_ignore: u8,
        focus_target_id: Option<u32>,
        focus_mult: f32,
        applies_oil: bool,
        applies_fire: bool,
        applies_lightning: bool,
    ) -> u16 {
        let base_angle = dy.atan2(dx);
        let barrel_dmg_mult = 0.85f32.powi(side_barrels as i32);
        let scatter = mod_kind == Some(FpModuleKind::M02Scatter);
        let pierce_left = if mod_kind == Some(FpModuleKind::M03Pierce) { 2 } else { 0 };
        let has_split = mod_kind == Some(FpModuleKind::M04Split);
        let ricochet_left = if mod_kind == Some(FpModuleKind::M11Ricochet) { 1 } else { 0 };

        let mut angles: Vec<(f32, f32)> = Vec::new();
        for i in 0..base_count {
            let off = if base_count <= 1 {
                0.0
            } else {
                -spread_rad * 0.5 + spread_rad * (i as f32) / ((base_count - 1) as f32)
            };
            let a0 = base_angle + off;
            if scatter {
                let d9 = 9.0f32.to_radians();
                angles.push((a0 - d9, base_dmg * 0.48 * barrel_dmg_mult));
                angles.push((a0, base_dmg * 0.48 * barrel_dmg_mult));
                angles.push((a0 + d9, base_dmg * 0.48 * barrel_dmg_mult));
            } else {
                angles.push((a0, base_dmg * barrel_dmg_mult));
            }
        }
        // Appendix D: SideBarrel adds +1 centerline shot per barrel, does NOT scatter again!
        for _ in 0..side_barrels {
            let dmg = if scatter { base_dmg * 0.48 * barrel_dmg_mult } else { base_dmg * barrel_dmg_mult };
            angles.push((base_angle, dmg));
        }

        let mut count = 0u16;
        for (ang, dmg) in angles {
            let id = self.next_proj_id;
            self.next_proj_id += 1;
            self.projs.push(ProjEntity {
                id, kind: proj_kind, seat: seat_idx, src_building_id: b_id, src_deck_idx: deck_idx,
                x: ox, y: oy, vx: ang.cos() * 22.0, vy: ang.sin() * 22.0, speed: 22.0, radius: 0.12,
                damage: dmg, outer_damage: 0.0, inner_radius: 0.0, outer_radius: 0.0,
                arrive_at: 0.0, tx: 0.0, ty: 0.0, target_id: None, retarget_left: 0, manual_origin: None,
                returning: false, start_x: ox, start_y: oy,
                pierce_left, pierce_step: 0, ricochet_left, has_split,
                hit_ids: HashSet::new(), armor_ignore,
                focus_target_id, focus_mult,
                applies_oil, applies_fire, applies_lightning,
                has_residue: false, counts_for_hive: true,
            });
            count += 1;
        }
        count
    }

    fn update_turret_angle(&mut self, seat_idx: u8, dx: f32, dy: f32) {
        if dx * dx + dy * dy > 1e-4 {
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
                if !s.manual_active {
                    s.aim_angle = dy.atan2(dx);
                }
            }
        }
    }

    fn pick_nearest_in_radius(&self, cx: f32, cy: f32, radius: f32) -> Option<usize> {
        self.enemies
            .iter()
            .enumerate()
            .filter(|(_, e)| e.hp > 0.0 && (e.x - cx).hypot(e.y - cy) <= radius + e.radius)
            .min_by(|(_, a), (_, b)| {
                let da = (a.x - cx).hypot(a.y - cy);
                let db = (b.x - cx).hypot(b.y - cy);
                da.total_cmp(&db).then_with(|| a.x.total_cmp(&b.x)).then_with(|| a.id.cmp(&b.id))
            })
            .map(|(i, _)| i)
    }

    fn pick_lob_targets(
        &self,
        manual: bool,
        aim_x: f32,
        aim_y: f32,
        split_warhead: bool,
        prefer_highest_hp: bool,
    ) -> Vec<(f32, f32)> {
        let mut out = Vec::new();
        if manual {
            out.push((aim_x.clamp(0.2, FP_FIELD_W - 0.2), aim_y.clamp(0.2, FP_FIELD_H - 0.2)));
            if split_warhead {
                let nearest = self.pick_nearest_in_radius(aim_x, aim_y, 1.5).map(|i| self.enemies[i].id);
                let second = self
                    .enemies
                    .iter()
                    .filter(|e| e.hp > 0.0 && Some(e.id) != nearest && (e.x - aim_x).hypot(e.y - aim_y) <= 1.5 + e.radius)
                    .min_by(|a, b| (a.x - aim_x).hypot(a.y - aim_y).total_cmp(&(b.x - aim_x).hypot(b.y - aim_y)));
                if let Some(e2) = second {
                    out.push((e2.x, e2.y));
                }
            }
            return out;
        }
        let mut candidates: Vec<&EnemyEntity> = self.enemies.iter().filter(|e| e.hp > 0.0).collect();
        if prefer_highest_hp {
            candidates.sort_by(|a, b| b.hp.total_cmp(&a.hp).then_with(|| a.x.total_cmp(&b.x)).then_with(|| a.id.cmp(&b.id)));
        } else {
            candidates.sort_by(|a, b| a.x.total_cmp(&b.x).then_with(|| a.id.cmp(&b.id)));
        }
        let want = if split_warhead { 2 } else { 1 };
        for e in candidates.into_iter().take(want) {
            let eff_spd = self.enemy_effective_speed(e);
            let px = (e.x - eff_spd * 0.65).clamp(0.2, FP_FIELD_W - 0.2);
            let py = (eval_path_y(px, e.start_y, e.end_y) + e.y_offset).clamp(0.2, FP_FIELD_H - 0.2);
            out.push((px, py));
        }
        out
    }

    fn pick_homing_targets(
        &self,
        manual: bool,
        aim_x: f32,
        aim_y: f32,
        split_warhead: bool,
        has_focus: bool,
    ) -> Vec<u32> {
        let want = if split_warhead { 2 } else { 1 };
        if manual {
            let mut near: Vec<(f32, u32)> = self
                .enemies
                .iter()
                .filter(|e| e.hp > 0.0 && (e.x - aim_x).hypot(e.y - aim_y) <= 1.5 + e.radius)
                .map(|e| ((e.x - aim_x).hypot(e.y - aim_y), e.id))
                .collect();
            near.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
            return near.into_iter().take(want).map(|(_, id)| id).collect();
        }
        let mut cands: Vec<&EnemyEntity> = self.enemies.iter().filter(|e| e.hp > 0.0).collect();
        if has_focus {
            cands.sort_by(|a, b| b.hp.total_cmp(&a.hp).then_with(|| a.x.total_cmp(&b.x)));
        } else {
            cands.sort_by(|a, b| a.x.total_cmp(&b.x).then_with(|| a.id.cmp(&b.id)));
        }
        cands.into_iter().take(want).map(|e| e.id).collect()
    }

    fn advance_enemies(&mut self, dt: f32) {
        let banner_positions: Vec<(u32, f32, f32)> = self
            .enemies
            .iter()
            .filter(|e| e.hp > 0.0 && e.kind == FpEnemyKind::N11Bannerman)
            .map(|e| (e.id, e.x, e.y))
            .collect();

        // Collect carrier triggers to apply after loop
        let mut carrier_actions: Vec<(u32, u8, u8)> = Vec::new();

        for e in &mut self.enemies {
            if e.hp <= 0.0 {
                continue;
            }
            // Control time telemetry for oil slow
            if e.oil_until > self.time {
                if let Some(&(seat, _)) = e.oil_sources.first() {
                    if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                        s.control_secs += dt;
                    }
                }
            }

            // Carrier one-time equipment skill after 0.6s telegraph
            if let Some((grp, mem)) = e.carrier_slot {
                if !e.carrier_fired && self.time >= e.spawn_time + 0.6 - 1e-4 {
                    e.carrier_fired = true;
                    carrier_actions.push((e.id, grp, mem));
                }
            }

            // T1 Rush: 2s after spawn -> +30% speed for 2s
            if e.gold_affix && !e.t1_used && self.affixes.contains(&FpAffix::T1Rush) && self.time >= e.spawn_time + 2.0 {
                e.t1_used = true;
                e.haste_mult = e.haste_mult.max(1.30);
                e.haste_until = e.haste_until.max(self.time + 2.0);
            }

            // T6 DashLine: at x <= 8, stop 1s then dash 1.5 cells
            if e.gold_affix && self.affixes.contains(&FpAffix::T6DashLine) {
                if e.t6_state == 0 && e.x <= 8.0 {
                    e.t6_state = 1;
                    e.t6_timer = 1.0;
                    e.telegraph_until = self.time + 1.0;
                } else if e.t6_state == 1 {
                    e.t6_timer -= dt;
                    if e.t6_timer <= 0.0 {
                        e.t6_state = 2;
                        e.x = (e.x - 1.5).max(0.0);
                    }
                }
            }

            // N7 DrillCar: at x <= 14, stop 1s then drill forward 2 cells
            if e.kind == FpEnemyKind::N7DrillCar {
                if e.drill_state == 0 && e.x <= 14.0 {
                    e.drill_state = 1;
                    e.drill_timer = 1.0;
                    e.telegraph_until = self.time + 1.0;
                } else if e.drill_state == 1 {
                    e.drill_timer -= dt;
                    if e.drill_timer <= 0.0 {
                        e.drill_state = 2;
                        e.x = (e.x - 2.0).max(0.0);
                    }
                }
            }

            // N8 Scout: at x <= 10, +40% speed for 3s
            if e.kind == FpEnemyKind::N8Scout && !e.scout_used && e.x <= 10.0 {
                e.scout_used = true;
                e.haste_mult = e.haste_mult.max(1.40);
                e.haste_until = e.haste_until.max(self.time + 3.0);
                e.telegraph_until = self.time + 1.0;
            }

            // N10 Jumper: at x <= 16, mark 0.8s then shift 2 cells toward midline y=6
            if e.kind == FpEnemyKind::N10Jumper {
                if e.jump_state == 0 && e.x <= 16.0 {
                    e.jump_state = 1;
                    e.jump_timer = 0.8;
                    e.telegraph_until = self.time + 0.8;
                } else if e.jump_state == 1 {
                    e.jump_timer -= dt;
                    if e.jump_timer <= 0.0 {
                        e.jump_state = 2;
                        let diff = 6.0 - e.y;
                        let step = diff.signum() * diff.abs().min(2.0);
                        e.y_offset += step;
                    }
                }
            }

            // S5 TrackWheel: at t=3s, smoothly cross to opposite lane y=2 or y=10 over 3s
            if e.kind == FpEnemyKind::S5TrackWheel && !e.track_started && self.time >= e.spawn_time + 3.0 {
                e.track_started = true;
                e.track_start_y = e.y;
                e.track_target_y = if e.y < 5.9 {
                    10.0
                } else if e.y > 6.1 {
                    2.0
                } else if e.id % 2 == 1 {
                    2.0
                } else {
                    10.0
                };
                e.track_t0 = self.time;
            }

            // Boss 3 rage speed activation after 2s red flash
            if e.kind == FpEnemyKind::B3DualFurnace && e.boss_rage_warn_until > 0.0 && !e.boss_rage && self.time >= e.boss_rage_warn_until {
                e.boss_rage = true;
            }

            // Compute speed
            if self.time < e.stun_until || e.t6_state == 1 || e.drill_state == 1 || e.jump_state == 1 {
                continue;
            }
            let mut base = if e.is_boss && e.boss_rage { 0.40 } else { e.speed };
            let mut accel = if e.haste_until > self.time { e.haste_mult } else { 1.0 };
            if !e.is_elite && !e.is_boss {
                if banner_positions.iter().any(|&(bid, bx, by)| bid != e.id && (bx - e.x).hypot(by - e.y) <= 2.5) {
                    accel = accel.max(1.15);
                }
            }
            let slow = if e.oil_until > self.time { 0.30f32.min(e.slow_cap) } else { 0.0 };
            base *= accel * (1.0 - slow);

            e.x -= base * dt;
            if e.kind == FpEnemyKind::S5TrackWheel && e.track_started {
                let t = ((self.time - e.track_t0) / 3.0).clamp(0.0, 1.0);
                e.y = e.track_start_y + (e.track_target_y - e.track_start_y) * t;
            } else {
                e.y = (eval_path_y(e.x.max(0.0), e.start_y, e.end_y) + e.y_offset).clamp(0.25, FP_FIELD_H - 0.25);
            }
        }

        // Execute carrier equipment actions
        for (cid, grp, mem) in carrier_actions {
            self.execute_carrier_skill(cid, grp, mem);
        }
    }

    fn execute_carrier_skill(&mut self, cid: u32, grp: u8, mem: u8) {
        let Some((cx, cy)) = self.enemies.iter().find(|e| e.id == cid && e.hp > 0.0).map(|e| (e.x, e.y)) else {
            return;
        };
        let nearby_allies = |enemies: &[EnemyEntity], radius: f32, max_n: usize, behind_only: bool, skip_first: bool| -> Vec<u32> {
            let mut v: Vec<(f32, f32, u32)> = enemies
                .iter()
                .filter(|e| {
                    e.id != cid && e.hp > 0.0 && !e.is_elite && !e.is_boss
                        && (e.x - cx).hypot(e.y - cy) <= radius
                        && (!behind_only || e.x > cx)
                })
                .map(|e| ((e.x - cx).hypot(e.y - cy), e.x, e.id))
                .collect();
            v.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.total_cmp(&b.1)).then_with(|| a.2.cmp(&b.2)));
            v.into_iter().skip(if skip_first { 1 } else { 0 }).take(max_n).map(|x| x.2).collect()
        };

        let give_shield = |enemies: &mut [EnemyEntity], ids: &[u32], amt: f32, until: f32| {
            for &id in ids {
                if let Some(t) = enemies.iter_mut().find(|e| e.id == id) {
                    t.shield = t.shield.max(amt);
                    t.shield_until = t.shield_until.max(until);
                }
            }
        };
        let until3 = self.time + 3.0;

        match (grp, mem) {
            (1, 0) => { // 钻头兵: dash 1 cell forward
                if let Some(c) = self.enemies.iter_mut().find(|e| e.id == cid) {
                    c.x = (c.x - 1.0).max(0.0);
                }
            }
            (1, 1) => { // 折射虫: 2 allies +4 shield
                let ids = nearby_allies(&self.enemies, 3.0, 2, false, false);
                give_shield(&mut self.enemies, &ids, 4.0, until3);
            }
            (2, 0) => { // 扇盾兵: 3 allies +3 shield
                let ids = nearby_allies(&self.enemies, 3.0, 3, false, false);
                give_shield(&mut self.enemies, &ids, 3.0, until3);
            }
            (2, 1) => { // 分裂虫: armed for death split
                if let Some(c) = self.enemies.iter_mut().find(|e| e.id == cid) {
                    c.carrier_split_armed = true;
                }
            }
            (3, 0) => { // 双生虫: dash 1.0 total (2×0.5)
                if let Some(c) = self.enemies.iter_mut().find(|e| e.id == cid) {
                    c.x = (c.x - 1.0).max(0.0);
                }
            }
            (3, 1) => { // 轻足虫: +25% speed 4s
                if let Some(c) = self.enemies.iter_mut().find(|e| e.id == cid) {
                    c.haste_mult = c.haste_mult.max(1.25);
                    c.haste_until = c.haste_until.max(self.time + 4.0);
                }
            }
            (4, 0) => { // 蓄能甲: +12 shield
                give_shield(&mut self.enemies, &[cid], 12.0, until3);
            }
            (4, 1) => { // 分导甲: 2 allies +6 shield
                let ids = nearby_allies(&self.enemies, 3.0, 2, false, false);
                give_shield(&mut self.enemies, &ids, 6.0, until3);
            }
            (5, 0) => { // 油囊虫: r=2 max 4 allies +3 shield
                let ids = nearby_allies(&self.enemies, 2.0, 4, false, false);
                give_shield(&mut self.enemies, &ids, 3.0, until3);
            }
            (5, 1) => { // 水囊虫: narrow band max 6 allies +2 shield
                let ids: Vec<u32> = self.enemies.iter()
                    .filter(|e| e.id != cid && e.hp > 0.0 && !e.is_elite && !e.is_boss && e.x < cx && (e.y - cy).abs() <= 0.8)
                    .take(6).map(|e| e.id).collect();
                give_shield(&mut self.enemies, &ids, 2.0, until3);
            }
            (6, 0) => { // 余迹虫: 3 allies +4 shield
                let ids = nearby_allies(&self.enemies, 2.5, 3, false, false);
                give_shield(&mut self.enemies, &ids, 4.0, until3);
            }
            (6, 1) => { /* 回流虫 handled on first elemental hit */ }
            (7, 0) | (7, 1) => { // 脉冲水母 / 长鸣水母: 3 allies +30% speed 1s
                let ids = nearby_allies(&self.enemies, 3.0, 3, false, false);
                for id in ids {
                    if let Some(t) = self.enemies.iter_mut().find(|e| e.id == id) {
                        t.haste_mult = t.haste_mult.max(1.30);
                        t.haste_until = t.haste_until.max(self.time + 1.0);
                    }
                }
            }
            (8, 0) => { // 变速虫: convert temp shield to 1s 30% haste
                if let Some(c) = self.enemies.iter_mut().find(|e| e.id == cid) {
                    if c.shield > 0.0 {
                        c.shield = 0.0;
                        c.haste_mult = c.haste_mult.max(1.30);
                        c.haste_until = c.haste_until.max(self.time + 1.0);
                    }
                }
            }
            (8, 1) => { // 快装虫: self +4 shield
                give_shield(&mut self.enemies, &[cid], 4.0, self.time + 3.5);
            }
            (9, 0) => { // 反向虫: nearest behind +8 shield
                let ids = nearby_allies(&self.enemies, 3.0, 1, true, false);
                give_shield(&mut self.enemies, &ids, 8.0, until3);
            }
            (9, 1) => { // 跨接虫: skip 1st, 2nd ally +8 shield
                let ids = nearby_allies(&self.enemies, 3.0, 1, false, true);
                give_shield(&mut self.enemies, &ids, 8.0, until3);
            }
            (10, 0) => { // 独角甲: front nearest +12 shield
                let ids = nearby_allies(&self.enemies, 3.0, 1, false, false);
                give_shield(&mut self.enemies, &ids, 12.0, until3);
            }
            (10, 1) => { // 步进甲: front nearest +6 shield
                let ids = nearby_allies(&self.enemies, 3.0, 1, false, false);
                give_shield(&mut self.enemies, &ids, 6.0, self.time + 3.5);
            }
            _ => {}
        }
    }

    fn advance_residues(&mut self) {
        let mut kept = Vec::new();
        let mut to_oil: Vec<(u32, u8, u32)> = Vec::new();
        let mut to_wet: Vec<(u32, u8, u32)> = Vec::new();

        for mut z in std::mem::take(&mut self.residues) {
            if self.time >= z.expires_at || z.new_hits >= 4 {
                continue;
            }
            for e in &self.enemies {
                if e.hp <= 0.0 || z.affected_ids.contains(&e.id) || z.new_hits >= 4 {
                    continue;
                }
                let inside = if z.is_cone {
                    let proj = (e.x - z.x) * z.dx + (e.y - z.y) * z.dy;
                    let perp = ((e.x - z.x) * z.dy - (e.y - z.y) * z.dx).abs();
                    proj >= 0.0 && perp <= z.half_width + e.radius
                } else {
                    (e.x - z.x).hypot(e.y - z.y) <= z.radius + e.radius
                };
                if inside {
                    z.affected_ids.insert(e.id);
                    z.new_hits += 1;
                    if z.is_oil {
                        to_oil.push((e.id, z.seat, z.src_building_id));
                    } else {
                        to_wet.push((e.id, z.seat, z.src_building_id));
                    }
                }
            }
            if !z.is_cone {
                self.fx_this_tick.push(FpFxEvent {
                    kind: 14, seat: z.seat, x1: z.x, y1: z.y, x2: z.radius, y2: 0.0,
                    val: if z.is_oil { 1.0 } else { 2.0 },
                });
            }
            kept.push(z);
        }
        self.residues = kept;

        for (eid, seat, bid) in to_oil {
            self.apply_oil(eid, seat, bid);
        }
        for (eid, seat, bid) in to_wet {
            self.apply_wet(eid, seat, bid);
        }
    }

    fn advance_projectiles(
        &mut self,
        dt: f32,
        oil_apps: &mut Vec<(u32, u8, u32)>,
        _wet_apps: &mut Vec<(u32, u8, u32)>,
        fire_apps: &mut Vec<(u32, u8, u32)>,
        light_apps: &mut Vec<(u32, u8, u32)>,
    ) {
        let mut next_projs = Vec::new();
        let mut spawned_shards: Vec<ProjEntity> = Vec::new();

        for mut p in std::mem::take(&mut self.projs) {
            // 1. Lobbed projectiles (HeavyCannon=2, OilCannon=5)
            if p.kind == 2 || p.kind == 5 {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                if self.time >= p.arrive_at - 1e-4 {
                    if p.kind == 2 {
                        // HeavyCannon impact: inner direct (0.6r), outer splash (1.8r)
                        self.fx_this_tick.push(FpFxEvent {
                            kind: 6, seat: p.seat, x1: p.tx, y1: p.ty, x2: p.outer_radius, y2: p.inner_radius, val: p.damage,
                        });
                        let mut direct_hits = 0u16;
                        let ids_dists: Vec<(u32, f32)> = self
                            .enemies
                            .iter()
                            .filter(|e| e.hp > 0.0)
                            .map(|e| (e.id, (e.x - p.tx).hypot(e.y - p.ty)))
                            .collect();
                        for (eid, dist) in ids_dists {
                            if dist <= p.inner_radius {
                                self.deal_direct_damage(p.seat, eid, p.damage, p.armor_ignore, p.focus_target_id, p.focus_mult);
                                direct_hits += 1;
                                if p.applies_fire {
                                    fire_apps.push((eid, p.seat, p.src_building_id));
                                }
                                if p.applies_lightning {
                                    light_apps.push((eid, p.seat, p.src_building_id));
                                }
                            } else if dist <= p.outer_radius {
                                self.deal_bypass_damage(p.seat, eid, p.outer_damage);
                            }
                        }
                        if direct_hits > 0 && p.counts_for_hive {
                            self.pending_hive_hits.push((p.seat, direct_hits));
                        }
                    } else {
                        // OilCannon impact
                        self.fx_this_tick.push(FpFxEvent {
                            kind: 7, seat: p.seat, x1: p.tx, y1: p.ty, x2: p.outer_radius, y2: 0.0, val: 0.0,
                        });
                        let mut hit_set = HashSet::new();
                        let targets: Vec<u32> = self
                            .enemies
                            .iter()
                            .filter(|e| e.hp > 0.0 && (e.x - p.tx).hypot(e.y - p.ty) <= p.outer_radius + e.radius)
                            .map(|e| e.id)
                            .collect();
                        for eid in targets {
                            hit_set.insert(eid);
                            oil_apps.push((eid, p.seat, p.src_building_id));
                        }
                        if p.has_residue {
                            self.residues.push(ResidueZone {
                                x: p.tx, y: p.ty, radius: p.outer_radius, is_cone: false,
                                dx: 0.0, dy: 0.0, half_width: 0.0, is_oil: true,
                                seat: p.seat, src_building_id: p.src_building_id,
                                expires_at: self.time + 2.0, affected_ids: hit_set, new_hits: 0,
                            });
                        }
                    }
                    continue;
                }
                next_projs.push(p);
                continue;
            }

            // 2. Homing projectiles (Rocket=3, HiveMissile=6, Shard=7, or Ricochet with target_id)
            if p.kind == 3 || p.kind == 6 || p.kind == 7 || p.target_id.is_some() {
                let mut alive_target = p
                    .target_id
                    .and_then(|tid| self.enemies.iter().find(|e| e.id == tid && e.hp > 0.0))
                    .map(|e| (e.id, e.x, e.y, e.radius));

                if alive_target.is_none() && p.target_id.is_some() {
                    if p.retarget_left > 0 {
                        p.retarget_left -= 1;
                        let new_tid = if let Some((mx, my)) = p.manual_origin {
                            self.pick_nearest_in_radius(mx, my, 1.5).map(|i| self.enemies[i].id)
                        } else {
                            self.pick_frontmost_enemy(false, false).map(|i| self.enemies[i].id)
                        };
                        p.target_id = new_tid;
                        alive_target = new_tid
                            .and_then(|tid| self.enemies.iter().find(|e| e.id == tid && e.hp > 0.0))
                            .map(|e| (e.id, e.x, e.y, e.radius));
                    } else {
                        // Target lost permanently
                        if p.kind == 6 {
                            // HiveMissile explodes at last known target position
                            self.explode_hive_missile(&p, p.tx, p.ty);
                        }
                        continue;
                    }
                }

                let (dest_x, dest_y, hit_tid, hit_r) = if let Some((tid, ex, ey, er)) = alive_target {
                    p.tx = ex;
                    p.ty = ey;
                    (ex, ey, Some(tid), er)
                } else {
                    (p.tx, p.ty, None, 0.25)
                };

                let dx = dest_x - p.x;
                let dy = dest_y - p.y;
                let dist = dx.hypot(dy);
                let step = p.speed * dt;
                if dist <= step + hit_r + p.radius {
                    if p.kind == 6 {
                        self.explode_hive_missile(&p, dest_x, dest_y);
                    } else if let Some(tid) = hit_tid {
                        if p.kind == 7 {
                            // Shard bypasses armor, no elements, no hive count
                            self.deal_bypass_damage(p.seat, tid, p.damage);
                        } else {
                            self.deal_direct_damage(p.seat, tid, p.damage, p.armor_ignore, p.focus_target_id, p.focus_mult);
                            if p.counts_for_hive {
                                self.pending_hive_hits.push((p.seat, 1));
                            }
                            if p.applies_oil { oil_apps.push((tid, p.seat, p.src_building_id)); }
                            if p.applies_fire { fire_apps.push((tid, p.seat, p.src_building_id)); }
                            if p.applies_lightning { light_apps.push((tid, p.seat, p.src_building_id)); }
                        }
                    } else if p.kind == 3 {
                        // Unlocked manual rocket hits first enemy along path or disappears at crosshair
                        if let Some(eid) = self.first_enemy_on_segment(p.x, p.y, dest_x, dest_y, p.radius, &p.hit_ids) {
                            self.deal_direct_damage(p.seat, eid, p.damage, p.armor_ignore, p.focus_target_id, p.focus_mult);
                            if p.counts_for_hive { self.pending_hive_hits.push((p.seat, 1)); }
                            if p.applies_fire { fire_apps.push((eid, p.seat, p.src_building_id)); }
                            if p.applies_lightning { light_apps.push((eid, p.seat, p.src_building_id)); }
                        }
                    }
                    continue;
                } else {
                    p.vx = (dx / dist) * p.speed;
                    p.vy = (dy / dist) * p.speed;
                    p.x += p.vx * dt;
                    p.y += p.vy * dt;
                    next_projs.push(p);
                    continue;
                }
            }

            // 3. Linear projectiles (Direct bullet/arrow/tar + Boomerang=4)
            let x0 = p.x;
            let y0 = p.y;
            let x1 = x0 + p.vx * dt;
            let y1 = y0 + p.vy * dt;

            // Find all enemies intersecting segment (x0,y0)->(x1,y1), sorted by parametric t
            let mut seg_hits: Vec<(f32, u32, f32, f32)> = self
                .enemies
                .iter()
                .filter(|e| e.hp > 0.0 && !p.hit_ids.contains(&e.id))
                .filter_map(|e| {
                    segment_circle_hit_t(x0, y0, x1, y1, e.x, e.y, e.radius + p.radius)
                        .map(|t| (t, e.id, e.x, e.y))
                })
                .collect();
            seg_hits.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));

            let mut consumed = false;
            for (_, eid, ex, ey) in seg_hits {
                p.hit_ids.insert(eid);
                let pierce_mult = if p.kind == 4 {
                    1.0
                } else {
                    match p.pierce_step {
                        0 => 1.0,
                        1 => 0.70,
                        _ => 0.49,
                    }
                };
                self.deal_direct_damage(p.seat, eid, p.damage * pierce_mult, p.armor_ignore, p.focus_target_id, p.focus_mult);
                if p.counts_for_hive {
                    self.pending_hive_hits.push((p.seat, 1));
                }
                if p.applies_oil { oil_apps.push((eid, p.seat, p.src_building_id)); }
                if p.applies_fire { fire_apps.push((eid, p.seat, p.src_building_id)); }
                if p.applies_lightning { light_apps.push((eid, p.seat, p.src_building_id)); }

                // M04 Split: on first hit spawn up to 2 shards (35% dmg) to nearby enemies within 2 cells
                if p.has_split && p.pierce_step == 0 {
                    let mut near: Vec<(f32, u32, f32, f32)> = self
                        .enemies
                        .iter()
                        .filter(|o| o.id != eid && o.hp > 0.0 && (o.x - ex).hypot(o.y - ey) <= 2.0 + o.radius)
                        .map(|o| ((o.x - ex).hypot(o.y - ey), o.id, o.x, o.y))
                        .collect();
                    near.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
                    for (_, tid, tx, ty) in near.into_iter().take(2) {
                        let sid = self.next_proj_id;
                        self.next_proj_id += 1;
                        let sdx = tx - ex;
                        let sdy = ty - ey;
                        let slen = sdx.hypot(sdy).max(1e-4);
                        spawned_shards.push(ProjEntity {
                            id: sid, kind: 7, seat: p.seat, src_building_id: p.src_building_id,
                            src_deck_idx: p.src_deck_idx, x: ex, y: ey,
                            vx: (sdx / slen) * 18.0, vy: (sdy / slen) * 18.0, speed: 18.0, radius: 0.08,
                            damage: p.damage * 0.35, outer_damage: 0.0, inner_radius: 0.0, outer_radius: 0.0,
                            arrive_at: 0.0, tx, ty, target_id: Some(tid), retarget_left: 0, manual_origin: None,
                            returning: false, start_x: ex, start_y: ey,
                            pierce_left: 0, pierce_step: 0, ricochet_left: 0, has_split: false,
                            hit_ids: HashSet::new(), armor_ignore: 0, focus_target_id: None, focus_mult: 1.0,
                            applies_oil: false, applies_fire: false, applies_lightning: false,
                            has_residue: false, counts_for_hive: false,
                        });
                    }
                }

                // M11 Ricochet: turn to nearest other enemy within 3 cells at 55% dmg
                if p.ricochet_left > 0 {
                    let next_e = self
                        .enemies
                        .iter()
                        .filter(|o| o.id != eid && o.hp > 0.0 && (o.x - ex).hypot(o.y - ey) <= 3.0 + o.radius)
                        .min_by(|a, b| (a.x - ex).hypot(a.y - ey).total_cmp(&(b.x - ex).hypot(b.y - ey)));
                    if let Some(ne) = next_e {
                        p.ricochet_left -= 1;
                        p.x = ex;
                        p.y = ey;
                        p.tx = ne.x;
                        p.ty = ne.y;
                        p.target_id = Some(ne.id);
                        p.retarget_left = 0;
                        p.damage *= 0.55;
                        p.pierce_left = 0;
                        consumed = false;
                        break;
                    } else {
                        consumed = true;
                        break;
                    }
                }

                if p.kind != 4 {
                    if p.pierce_left > 0 {
                        p.pierce_left -= 1;
                        p.pierce_step += 1;
                    } else {
                        consumed = true;
                        break;
                    }
                }
            }

            if consumed {
                continue;
            }
            if p.target_id.is_none() {
                p.x = x1;
                p.y = y1;
            }

            // Boundary check
            let out_of_bounds = p.x < -0.5 || p.x > FP_FIELD_W + 0.5 || p.y < -0.5 || p.y > FP_FIELD_H + 0.5;
            if p.kind == 4 {
                if !p.returning && out_of_bounds {
                    p.returning = true;
                    p.vx = -p.vx;
                    p.vy = -p.vy;
                    p.hit_ids.clear(); // Boomerang can hit each enemy once out, once back
                    next_projs.push(p);
                } else if p.returning && (p.x - p.start_x).hypot(p.y - p.start_y) <= 0.6 {
                    // Returned to turret
                } else if !out_of_bounds || !p.returning {
                    next_projs.push(p);
                }
            } else if !out_of_bounds {
                next_projs.push(p);
            }
        }

        next_projs.extend(spawned_shards);
        self.projs = next_projs;
    }

    fn explode_hive_missile(&mut self, p: &ProjEntity, cx: f32, cy: f32) {
        self.fx_this_tick.push(FpFxEvent {
            kind: 8, seat: p.seat, x1: cx, y1: cy, x2: p.outer_radius, y2: 0.0, val: p.damage,
        });
        let ids: Vec<u32> = self
            .enemies
            .iter()
            .filter(|e| e.hp > 0.0 && (e.x - cx).hypot(e.y - cy) <= p.outer_radius + e.radius)
            .map(|e| e.id)
            .collect();
        for eid in ids {
            self.deal_bypass_damage(p.seat, eid, p.damage);
        }
    }

    fn first_enemy_on_segment(&self, x0: f32, y0: f32, x1: f32, y1: f32, r: f32, skip: &HashSet<u32>) -> Option<u32> {
        self.enemies
            .iter()
            .filter(|e| e.hp > 0.0 && !skip.contains(&e.id))
            .filter_map(|e| segment_circle_hit_t(x0, y0, x1, y1, e.x, e.y, e.radius + r).map(|t| (t, e.id)))
            .min_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)))
            .map(|(_, id)| id)
    }

    /// Direct hit damage pipeline per v0.13 Section 07:
    /// multipliers (FocusLens + Wet) -> ArmorBreaker -> armor (min 1) -> ThinShell/Cushion -> PrismBug transfer -> Shield -> HP.
    fn deal_direct_damage(
        &mut self,
        seat_idx: u8,
        enemy_id: u32,
        base_dmg: f32,
        armor_ignore: u8,
        focus_target_id: Option<u32>,
        focus_mult: f32,
    ) {
        let Some(ei) = self.enemies.iter().position(|e| e.id == enemy_id && e.hp > 0.0) else {
            return;
        };
        let mut dmg = base_dmg;
        if focus_target_id == Some(enemy_id) && focus_mult > 1.0 {
            dmg *= focus_mult;
        }
        if self.enemies[ei].wet_until > self.time {
            dmg *= 1.10;
        }
        let eff_armor = self.enemies[ei].effective_armor().saturating_sub(armor_ignore) as f32;
        if eff_armor > 0.0 && dmg > 0.0 {
            dmg = (dmg - eff_armor).max(1.0).min(dmg);
        }
        // N5 ThinShell: first 3 direct hits capped at 8
        if self.enemies[ei].thinshell_hits_left > 0 {
            self.enemies[ei].thinshell_hits_left -= 1;
            dmg = dmg.min(8.0);
        }
        // T4 Cushion: first direct hit capped at 10
        if self.enemies[ei].gold_affix && !self.enemies[ei].cushion_used && self.affixes.contains(&FpAffix::T4Cushion) {
            self.enemies[ei].cushion_used = true;
            dmg = dmg.min(10.0);
        }
        // T10 Aftershock: first direct hit stops 0.6s then 1.35x speed for 1.5s
        if self.enemies[ei].gold_affix && !self.enemies[ei].aftershock_used && self.affixes.contains(&FpAffix::T10Aftershock) {
            self.enemies[ei].aftershock_used = true;
            self.enemies[ei].stun_until = self.time + 0.6;
            self.enemies[ei].haste_mult = self.enemies[ei].haste_mult.max(1.35);
            self.enemies[ei].haste_until = self.time + 2.1;
        }

        // S6 PrismBug 40% damage transfer (after armor, before shield)
        let prism_id = self
            .enemies
            .iter()
            .find(|p| p.hp > 0.0 && p.kind == FpEnemyKind::S6PrismBug && p.prism_target == Some(enemy_id) && p.prism_until > self.time)
            .map(|p| p.id);
        let mut transferred = 0.0f32;
        if let Some(pid) = prism_id {
            if let Some(pe) = self.enemies.iter().find(|p| p.id == pid) {
                if (pe.x - self.enemies[ei].x).hypot(pe.y - self.enemies[ei].y) <= 3.0 {
                    transferred = dmg * 0.40;
                    dmg -= transferred;
                }
            }
        }
        if transferred > 0.0 {
            if let Some(pid) = prism_id {
                self.deal_bypass_damage(seat_idx, pid, transferred);
            }
        }

        let (s_dmg, hp_dmg) = apply_shield_and_hp(&mut self.enemies[ei], dmg);
        self.check_post_hp_hooks(ei);
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            s.damage_dealt += hp_dmg;
            s.shield_damage += s_dmg;
        }
    }

    fn deal_bypass_damage(&mut self, seat_idx: u8, enemy_id: u32, dmg: f32) {
        let Some(ei) = self.enemies.iter().position(|e| e.id == enemy_id && e.hp > 0.0) else {
            return;
        };
        let (s_dmg, hp_dmg) = apply_shield_and_hp(&mut self.enemies[ei], dmg);
        self.check_post_hp_hooks(ei);
        if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat_idx) {
            s.damage_dealt += hp_dmg;
            s.shield_damage += s_dmg;
        }
    }

    fn check_post_hp_hooks(&mut self, ei: usize) {
        let e = &mut self.enemies[ei];
        // N12 CastIron loses 2 armor per 1/3 max HP lost
        if e.kind == FpEnemyKind::N12CastIron {
            let lost_frac = 1.0 - (e.hp.max(0.0) / e.max_hp);
            let stages = if lost_frac >= 0.666 { 2 } else if lost_frac >= 0.333 { 1 } else { 0 };
            if stages > e.castiron_stages {
                e.castiron_stages = stages;
                e.armor_penalty = stages * 2;
            }
        }
        // T9 ReArmor: first drop <= 50% HP while alive -> 12 shield for 3s
        if e.hp > 0.0 && e.gold_affix && !e.rearmor_used && self.affixes.contains(&FpAffix::T9ReArmor) && e.hp <= e.max_hp * 0.5 {
            e.rearmor_used = true;
            e.shield = e.shield.max(12.0);
            e.shield_until = e.shield_until.max(self.time + 3.0);
        }
    }

    fn apply_oil(&mut self, enemy_id: u32, seat: u8, building_id: u32) {
        if let Some(e) = self.enemies.iter_mut().find(|e| e.id == enemy_id && e.hp > 0.0) {
            e.oil_until = self.time + 6.0;
            if !e.oil_sources.contains(&(seat, building_id)) {
                e.oil_sources.push((seat, building_id));
            }
            if e.carrier_slot == Some((6, 1)) && !e.carrier_backflow_used {
                e.carrier_backflow_used = true;
                e.shield = e.shield.max(8.0);
                e.shield_until = e.shield_until.max(self.time + 3.0);
            }
        }
    }

    fn apply_wet(&mut self, enemy_id: u32, seat: u8, building_id: u32) {
        if let Some(e) = self.enemies.iter_mut().find(|e| e.id == enemy_id && e.hp > 0.0) {
            e.wet_until = self.time + 5.0;
            if !e.wet_sources.contains(&(seat, building_id)) {
                e.wet_sources.push((seat, building_id));
            }
            if e.carrier_slot == Some((6, 1)) && !e.carrier_backflow_used {
                e.carrier_backflow_used = true;
                e.shield = e.shield.max(8.0);
                e.shield_until = e.shield_until.max(self.time + 3.0);
            }
        }
    }

    fn resolve_elements(
        &mut self,
        oil_apps: &[(u32, u8, u32)],
        wet_apps: &[(u32, u8, u32)],
        fire_apps: &[(u32, u8, u32)],
        light_apps: &[(u32, u8, u32)],
    ) {
        // 1. Register Oil & Wet first
        let mut newly_oiled_burning: Vec<(u32, Vec<(u8, u32)>)> = Vec::new();
        for &(eid, seat, bid) in oil_apps {
            self.apply_oil(eid, seat, bid);
            if let Some(e) = self.enemies.iter().find(|e| e.id == eid && e.hp > 0.0 && e.burn_until > self.time) {
                if !newly_oiled_burning.iter().any(|(id, _)| *id == eid) {
                    newly_oiled_burning.push((eid, e.burn_sources.clone()));
                }
            }
        }
        for &(eid, seat, bid) in wet_apps {
            self.apply_wet(eid, seat, bid);
        }

        // 2. Register Fire & check Deflagrate (Oil + Fire)
        let mut primary_deflag: Vec<(u32, Vec<(u8, u32)>)> = newly_oiled_burning;
        for &(eid, seat, bid) in fire_apps {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == eid && e.hp > 0.0) {
                if e.burn_until <= self.time {
                    e.burn_next_tick = self.time + 1.0;
                }
                e.burn_until = self.time + 3.0;
                if !e.burn_sources.contains(&(seat, bid)) {
                    e.burn_sources.push((seat, bid));
                }
                if e.carrier_slot == Some((6, 1)) && !e.carrier_backflow_used {
                    e.carrier_backflow_used = true;
                    e.shield = e.shield.max(8.0);
                    e.shield_until = e.shield_until.max(self.time + 3.0);
                }
                if e.oil_until > self.time && self.time >= e.deflag_immune_until {
                    if let Some(entry) = primary_deflag.iter_mut().find(|(id, _)| *id == eid) {
                        if !entry.1.contains(&(seat, bid)) {
                            entry.1.push((seat, bid));
                        }
                    } else {
                        primary_deflag.push((eid, vec![(seat, bid)]));
                    }
                }
            }
        }

        // Execute primary deflagrations + up to 3 secondary oiled enemies within 2.5 cells each
        let mut consumed_oil: HashSet<u32> = HashSet::new();
        for (main_id, fire_srcs) in primary_deflag {
            if consumed_oil.contains(&main_id) {
                continue;
            }
            let Some((mx, my, oil_srcs)) = self
                .enemies
                .iter()
                .find(|e| e.id == main_id && e.hp > 0.0 && e.oil_until > self.time && self.time >= e.deflag_immune_until)
                .map(|e| (e.x, e.y, e.oil_sources.clone()))
            else {
                continue;
            };
            consumed_oil.insert(main_id);
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == main_id) {
                e.oil_until = 0.0;
                e.oil_sources.clear();
                e.deflag_immune_until = self.time + 1.0;
            }
            let mut chain_hits = self.apply_deflagrate_aoe(mx, my, 1.5, 18.0, &oil_srcs, &fire_srcs, true);

            // Secondary deflagrations: up to 3 nearest oiled enemies within 2.5 cells
            let mut sec: Vec<(f32, u32, f32, f32, Vec<(u8, u32)>)> = self
                .enemies
                .iter()
                .filter(|e| {
                    e.id != main_id
                        && !consumed_oil.contains(&e.id)
                        && e.hp > 0.0
                        && e.oil_until > self.time
                        && self.time >= e.deflag_immune_until
                        && (e.x - mx).hypot(e.y - my) <= 2.5
                })
                .map(|e| ((e.x - mx).hypot(e.y - my), e.id, e.x, e.y, e.oil_sources.clone()))
                .collect();
            sec.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
            for (_, sid, sx, sy, s_oil_srcs) in sec.into_iter().take(3) {
                consumed_oil.insert(sid);
                if let Some(e) = self.enemies.iter_mut().find(|e| e.id == sid) {
                    e.oil_until = 0.0;
                    e.oil_sources.clear();
                    e.deflag_immune_until = self.time + 1.0;
                }
                chain_hits += self.apply_deflagrate_aoe(sx, sy, 1.5, 18.0, &s_oil_srcs, &fire_srcs, false);
            }

            if chain_hits > 0 {
                let better = self.biggest_chain.as_ref().map_or(true, |(prev, _, _)| chain_hits > *prev);
                if better {
                    self.biggest_chain = Some((
                        chain_hits,
                        self.time,
                        format!("第 {} 战 {:.1}s 油火爆燃连锁命中 {} 名敌人", self.battle_num, self.time, chain_hits),
                    ));
                }
            }
        }

        // 3. Register Lightning enchant (6 shock dmg, 0.5s per tower per enemy) & check Conduct
        for &(eid, seat, bid) in light_apps {
            let can_shock = {
                let mut ok = true;
                if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                    if let Some(b) = s.buildings.iter_mut().find(|b| b.inst.id == bid) {
                        b.lightning_cds.retain(|&(_, until)| until > self.time);
                        if b.lightning_cds.iter().any(|&(id, _)| id == eid) {
                            ok = false;
                        } else {
                            b.lightning_cds.push((eid, self.time + 0.5));
                        }
                    }
                }
                ok
            };
            if can_shock {
                self.deal_bypass_damage(seat, eid, 6.0);
            }
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == eid && e.hp > 0.0) {
                if e.carrier_slot == Some((6, 1)) && !e.carrier_backflow_used {
                    e.carrier_backflow_used = true;
                    e.shield = e.shield.max(8.0);
                    e.shield_until = e.shield_until.max(self.time + 3.0);
                }
            }
            self.trigger_conduct(eid, seat, bid);
        }
    }

    fn apply_deflagrate_aoe(
        &mut self,
        cx: f32,
        cy: f32,
        radius: f32,
        base_dmg: f32,
        oil_srcs: &[(u8, u32)],
        fire_srcs: &[(u8, u32)],
        is_primary: bool,
    ) -> u32 {
        let primary_seat = fire_srcs.first().or(oil_srcs.first()).map(|x| x.0).unwrap_or(0);
        self.fx_this_tick.push(FpFxEvent {
            kind: if is_primary { 4 } else { 5 },
            seat: primary_seat, x1: cx, y1: cy, x2: radius, y2: 0.0, val: base_dmg,
        });

        let heat_shields: Vec<(u32, f32, f32)> = self
            .enemies
            .iter()
            .filter(|e| e.hp > 0.0 && e.kind == FpEnemyKind::S4HeatShield)
            .map(|e| (e.id, e.x, e.y))
            .collect();

        let targets: Vec<u32> = self
            .enemies
            .iter()
            .filter(|e| e.hp > 0.0 && (e.x - cx).hypot(e.y - cy) <= radius + e.radius)
            .map(|e| e.id)
            .collect();

        let mut hit_count = 0u32;
        for eid in targets {
            // Rate limit: max 2 deflagration AoE hits per enemy per 0.5s
            let Some(ei) = self.enemies.iter().position(|e| e.id == eid) else { continue };
            let e = &mut self.enemies[ei];
            e.deflag_hit_times.retain(|&t| self.time - t < 0.5);
            if e.deflag_hit_times.len() >= 2 {
                continue;
            }
            e.deflag_hit_times.push(self.time);

            // S4 HeatShield reduces deflagrate/conduct dmg by 35% to other non-elite/boss within 2 cells
            let shielded = !e.is_elite && !e.is_boss && heat_shields.iter().any(|&(hid, hx, hy)| {
                hid != e.id && (hx - e.x).hypot(hy - e.y) <= 2.0
            });
            let dmg = if shielded { base_dmg * 0.65 } else { base_dmg };
            self.deal_bypass_damage(primary_seat, eid, dmg);
            hit_count += 1;
        }

        self.credit_reaction(oil_srcs, fire_srcs);
        hit_count
    }

    fn trigger_conduct(&mut self, origin_id: u32, seat: u8, bid: u32) {
        let Some((ox, oy, wet_srcs)) = self
            .enemies
            .iter()
            .find(|e| e.id == origin_id && e.hp > 0.0 && e.wet_until > self.time && self.time >= e.conduct_immune_until)
            .map(|e| (e.x, e.y, e.wet_sources.clone()))
        else {
            return;
        };

        let mut jumps: Vec<(f32, u32, f32, f32)> = self
            .enemies
            .iter()
            .filter(|e| {
                e.id != origin_id
                    && e.hp > 0.0
                    && e.wet_until > self.time
                    && (e.x - ox).hypot(e.y - oy) <= 3.0
            })
            .map(|e| ((e.x - ox).hypot(e.y - oy), e.id, e.x, e.y))
            .collect();
        if jumps.is_empty() {
            return; // At least 1 jump target required to consume reaction interval
        }
        jumps.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
        jumps.truncate(3);

        if let Some(o) = self.enemies.iter_mut().find(|e| e.id == origin_id) {
            o.conduct_immune_until = self.time + 1.0;
        }

        let heat_shields: Vec<(u32, f32, f32)> = self
            .enemies
            .iter()
            .filter(|e| e.hp > 0.0 && e.kind == FpEnemyKind::S4HeatShield)
            .map(|e| (e.id, e.x, e.y))
            .collect();

        for (_, tid, tx, ty) in &jumps {
            let shielded = self
                .enemies
                .iter()
                .find(|e| e.id == *tid)
                .map(|e| !e.is_elite && !e.is_boss && heat_shields.iter().any(|&(hid, hx, hy)| hid != e.id && (hx - e.x).hypot(hy - e.y) <= 2.0))
                .unwrap_or(false);
            let dmg = if shielded { 6.5 } else { 10.0 };
            self.deal_bypass_damage(seat, *tid, dmg);
            self.fx_this_tick.push(FpFxEvent {
                kind: 3, seat, x1: ox, y1: oy, x2: *tx, y2: *ty, val: dmg,
            });
        }
        self.credit_reaction(&wet_srcs, &[(seat, bid)]);
    }

    fn credit_reaction(&mut self, prov_srcs: &[(u8, u32)], trig_srcs: &[(u8, u32)]) {
        let mut seen_seats: HashSet<u8> = HashSet::new();
        let mut seen_buildings: HashSet<(u8, u32)> = HashSet::new();

        for &(seat, bid) in prov_srcs {
            seen_seats.insert(seat);
            seen_buildings.insert((seat, bid));
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                s.reactions_provided += 1;
            }
        }
        for &(seat, bid) in trig_srcs {
            seen_seats.insert(seat);
            seen_buildings.insert((seat, bid));
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                s.reactions_triggered += 1;
            }
        }

        // ReactionRecycler (23): per participating player once per reaction
        let mut recycler_triggers: Vec<(u8, usize, f32, bool)> = Vec::new();
        for seat in seen_seats {
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                for i in 0..s.buildings.len() {
                    if s.buildings[i].inst.kind != FpBuildingKind::ReactionRecycler {
                        continue;
                    }
                    let mod_kind = s.buildings[i].inst.module.as_ref().map(|m| m.kind);
                    let mod_side = s.buildings[i].inst.module.as_ref().and_then(|m| m.side);
                    let micro = mod_kind == Some(FpModuleKind::M18MicroDrive);
                    let one_way = mod_kind == Some(FpModuleKind::M17OneWayBoost);
                    let gearbox = mod_kind == Some(FpModuleKind::M15Gearbox);
                    let thresh: u16 = if micro { 2 } else { 4 };
                    let amt: f32 = if one_way { 1.3 } else if micro { 0.4 } else { 0.8 };
                    s.buildings[i].counter += 1;
                    if s.buildings[i].counter >= thresh {
                        s.buildings[i].counter -= thresh;
                        if let Some(l) = s.adj[i].left_idx {
                            if !one_way || mod_side == Some(FpSide::Left) {
                                recycler_triggers.push((seat, l, amt, gearbox));
                            }
                        }
                        if let Some(r) = s.adj[i].right_idx {
                            if !one_way || mod_side == Some(FpSide::Right) {
                                recycler_triggers.push((seat, r, amt, gearbox));
                            }
                        }
                    }
                }
            }
        }
        for (seat, idx, amt, gearbox) in recycler_triggers {
            if gearbox {
                self.pending_haste.push((seat, idx, amt));
            } else {
                self.pending_charge.push((seat, idx, amt));
            }
        }

        // M20 Backflow: specific participating building charges itself 0.5s (max 1/s)
        for (seat, bid) in seen_buildings {
            if let Some(s) = self.seats.iter_mut().find(|s| s.seat_idx == seat) {
                if let Some((idx, b)) = s.buildings.iter_mut().enumerate().find(|(_, b)| b.inst.id == bid) {
                    if b.inst.module.as_ref().map(|m| m.kind) == Some(FpModuleKind::M20Backflow)
                        && self.time >= b.backflow_ready_at - 1e-4
                    {
                        b.backflow_ready_at = self.time + 1.0;
                        self.pending_charge.push((seat, idx, 0.5));
                    }
                }
            }
        }
    }

    fn process_deaths_and_skills(&mut self, dt: f32) {
        // 1. Collect deaths first (dead units cancel pending skills; trigger N6/Split children & T5 Relay)
        let mut t5_relays: Vec<(f32, f32)> = Vec::new();
        for e in &self.enemies {
            if e.hp > 0.0 {
                continue;
            }
            if let Some((grp, mem)) = e.carrier_slot {
                let g = FP_CARRIER_GROUPS[(grp.saturating_sub(1) as usize).min(9)];
                let mod_code = if mem == 0 { g.1.spec().code } else { g.2.spec().code };
                self.fx_this_tick.push(FpFxEvent {
                    kind: 12, seat: 0, x1: e.x, y1: e.y, x2: 0.0, y2: 0.0, val: mod_code as f32,
                });
            }
            if e.gold_affix && self.affixes.contains(&FpAffix::T5Relay) {
                t5_relays.push((e.x, e.y));
            }
            if e.kind == FpEnemyKind::N6ForkTail || e.carrier_split_armed {
                let hp_frac = if e.kind == FpEnemyKind::N6ForkTail { 0.20 } else { 0.10 };
                let child_leak = if e.kind == FpEnemyKind::N6ForkTail { 1 } else { (e.leak_dmg / 2).max(1) };
                for &sign in &[-0.25f32, 0.25f32] {
                    let cid = self.next_enemy_id;
                    self.next_enemy_id += 1;
                    self.next_step_children.push(EnemyEntity {
                        id: cid, kind: FpEnemyKind::MiniBug,
                        x: e.x.max(0.5), y: (e.y + sign).clamp(0.25, FP_FIELD_H - 0.25),
                        start_y: e.start_y, end_y: e.end_y, y_offset: e.y_offset + sign,
                        radius: 0.18, hp: e.max_hp * hp_frac, max_hp: e.max_hp * hp_frac,
                        shield: 0.0, shield_until: 0.0, base_armor: 0, armor_penalty: 0,
                        speed: 1.45, slow_cap: 0.60, leak_dmg: child_leak, is_elite: false, is_boss: false,
                        spawn_time: self.time + dt, gold_affix: false, carrier_slot: None,
                        carrier_fired: true, carrier_split_armed: false, carrier_backflow_used: false,
                        oil_until: 0.0, oil_sources: Vec::new(), wet_until: 0.0, wet_sources: Vec::new(),
                        burn_until: 0.0, burn_next_tick: 0.0, burn_sources: Vec::new(),
                        deflag_immune_until: 0.0, deflag_hit_times: Vec::new(), conduct_immune_until: 0.0,
                        thinshell_hits_left: 0, cushion_used: false, aftershock_used: false, rearmor_used: false,
                        t1_used: false, t6_state: 0, t6_timer: 0.0, drill_state: 0, drill_timer: 0.0,
                        scout_used: false, jump_state: 0, jump_timer: 0.0, castiron_stages: 0,
                        skill_timer: 999.0, haste_until: 0.0, haste_mult: 1.0, stun_until: 0.0,
                        track_started: false, track_start_y: 6.0, track_target_y: 6.0, track_t0: 0.0,
                        prism_target: None, prism_until: 0.0, boss_phase: 0, boss_wall_hit_timer: 0.0,
                        boss_next_event_idx: 0, boss_rage: false, boss_rage_warn_until: 0.0,
                        boss_doors_queued: Vec::new(), telegraph_until: 0.0,
                    });
                }
            }
        }
        self.enemies.retain(|e| e.hp > 0.0);

        // Apply T5 Relay shields to alive allies within 2 cells
        for (dx, dy) in t5_relays {
            let best = self
                .enemies
                .iter_mut()
                .filter(|e| !e.is_elite && !e.is_boss && (e.x - dx).hypot(e.y - dy) <= 2.0)
                .min_by(|a, b| (a.x - dx).hypot(a.y - dy).total_cmp(&(b.x - dx).hypot(b.y - dy)));
            if let Some(ally) = best {
                ally.shield = ally.shield.max(8.0);
                ally.shield_until = ally.shield_until.max(self.time + 2.0);
            }
        }

        // 2. Alive enemy skills (heals, shields, haste, pull, brood, boss doors & wind)
        let mut heals: Vec<(u32, f32)> = Vec::new();
        let mut shields: Vec<(u32, f32, f32)> = Vec::new();
        let mut hastes: Vec<(u32, f32, f32)> = Vec::new();
        let mut pulls: Vec<(u32, f32)> = Vec::new();
        let mut pushes: Vec<(u32, f32)> = Vec::new();
        let mut prism_links: Vec<(u32, u32)> = Vec::new();
        let mut spawns_to_add: Vec<ScheduledSpawn> = Vec::new();

        let snap: Vec<(u32, FpEnemyKind, f32, f32, f32, f32, bool, bool)> = self
            .enemies
            .iter()
            .map(|e| (e.id, e.kind, e.x, e.y, e.hp, e.max_hp, e.is_elite, e.is_boss))
            .collect();

        for i in 0..self.enemies.len() {
            let e_id = self.enemies[i].id;
            let e_kind = self.enemies[i].kind;
            let ex = self.enemies[i].x;
            let ey = self.enemies[i].y;

            if self.enemies[i].skill_timer < 900.0 {
                self.enemies[i].skill_timer -= dt;
                if self.enemies[i].skill_timer <= 0.8 && self.enemies[i].skill_timer > 0.0 {
                    self.enemies[i].telegraph_until = self.time + 0.2;
                }
                if self.enemies[i].skill_timer <= 0.0 {
                    match e_kind {
                        FpEnemyKind::N4MedicBug => {
                            self.enemies[i].skill_timer = 3.0;
                            if let Some(tid) = snap.iter()
                                .filter(|o| o.0 != e_id && !o.7 && o.4 < o.5 && (o.2 - ex).hypot(o.3 - ey) <= 3.0)
                                .min_by(|a, b| (a.4 / a.5).total_cmp(&(b.4 / b.5)).then_with(|| a.2.total_cmp(&b.2)))
                                .map(|o| o.0)
                            {
                                heals.push((tid, 8.0));
                            }
                        }
                        FpEnemyKind::N9ShieldWeaver => {
                            self.enemies[i].skill_timer = 5.0;
                            let mut allies: Vec<_> = snap.iter()
                                .filter(|o| o.0 != e_id && !o.6 && !o.7 && (o.2 - ex).hypot(o.3 - ey) <= 3.0)
                                .collect();
                            allies.sort_by(|a, b| (a.2 - ex).hypot(a.3 - ey).total_cmp(&(b.2 - ex).hypot(b.3 - ey)));
                            for a in allies.into_iter().take(2) {
                                shields.push((a.0, 10.0, self.time + 3.0));
                            }
                        }
                        FpEnemyKind::S1Bagpiper => {
                            self.enemies[i].skill_timer = 6.0;
                            let mut allies: Vec<_> = snap.iter()
                                .filter(|o| o.0 != e_id && !o.6 && !o.7 && (o.2 - ex).hypot(o.3 - ey) <= 3.0)
                                .collect();
                            allies.sort_by(|a, b| (a.2 - ex).hypot(a.3 - ey).total_cmp(&(b.2 - ex).hypot(b.3 - ey)));
                            for a in allies.into_iter().take(5) {
                                hastes.push((a.0, 1.35, self.time + 2.0));
                            }
                        }
                        FpEnemyKind::S2TowTruck => {
                            self.enemies[i].skill_timer = 7.0;
                            let mut allies: Vec<_> = snap.iter()
                                .filter(|o| o.0 != e_id && !o.6 && !o.7 && o.2 > ex && (o.2 - ex).hypot(o.3 - ey) <= 4.0)
                                .collect();
                            allies.sort_by(|a, b| (a.2 - ex).hypot(a.3 - ey).total_cmp(&(b.2 - ex).hypot(b.3 - ey)));
                            for a in allies.into_iter().take(3) {
                                pulls.push((a.0, (ex + 0.5).min(FP_FIELD_W)));
                            }
                        }
                        FpEnemyKind::S3BroodSac => {
                            self.enemies[i].skill_timer = 999.0; // once
                            for k in 0..3 {
                                let off = (k as f32 - 1.0) * 0.35;
                                let cid = self.next_enemy_id;
                                self.next_enemy_id += 1;
                                let fb = enemy_spec(FpEnemyKind::N2FastBug, self.act);
                                self.next_step_children.push(EnemyEntity {
                                    id: cid, kind: FpEnemyKind::N2FastBug,
                                    x: ex.max(0.5), y: (ey + off).clamp(0.3, FP_FIELD_H - 0.3),
                                    start_y: self.enemies[i].start_y, end_y: self.enemies[i].end_y,
                                    y_offset: self.enemies[i].y_offset + off,
                                    radius: fb.radius, hp: fb.base_hp, max_hp: fb.base_hp,
                                    shield: 0.0, shield_until: 0.0, base_armor: 0, armor_penalty: 0,
                                    speed: fb.speed, slow_cap: fb.slow_cap, leak_dmg: fb.leak_dmg, is_elite: false, is_boss: false,
                                    spawn_time: self.time + dt, gold_affix: false, carrier_slot: None,
                                    carrier_fired: true, carrier_split_armed: false, carrier_backflow_used: false,
                                    oil_until: 0.0, oil_sources: Vec::new(), wet_until: 0.0, wet_sources: Vec::new(),
                                    burn_until: 0.0, burn_next_tick: 0.0, burn_sources: Vec::new(),
                                    deflag_immune_until: 0.0, deflag_hit_times: Vec::new(), conduct_immune_until: 0.0,
                                    thinshell_hits_left: 0, cushion_used: false, aftershock_used: false, rearmor_used: false,
                                    t1_used: false, t6_state: 0, t6_timer: 0.0, drill_state: 0, drill_timer: 0.0,
                                    scout_used: false, jump_state: 0, jump_timer: 0.0, castiron_stages: 0,
                                    skill_timer: 999.0, haste_until: 0.0, haste_mult: 1.0, stun_until: 0.0,
                                    track_started: false, track_start_y: 6.0, track_target_y: 6.0, track_t0: 0.0,
                                    prism_target: None, prism_until: 0.0, boss_phase: 0, boss_wall_hit_timer: 0.0,
                                    boss_next_event_idx: 0, boss_rage: false, boss_rage_warn_until: 0.0,
                                    boss_doors_queued: Vec::new(), telegraph_until: 0.0,
                                });
                            }
                        }
                        FpEnemyKind::S6PrismBug => {
                            self.enemies[i].skill_timer = 6.0;
                            if let Some(tid) = snap.iter()
                                .filter(|o| o.0 != e_id && !o.6 && !o.7 && (o.2 - ex).hypot(o.3 - ey) <= 3.0)
                                .min_by(|a, b| (a.2 - ex).hypot(a.3 - ey).total_cmp(&(b.2 - ex).hypot(b.3 - ey)))
                                .map(|o| o.0)
                            {
                                prism_links.push((e_id, tid));
                            }
                        }
                        FpEnemyKind::E1GuardCaptain | FpEnemyKind::E3TwinGuard => {
                            self.enemies[i].skill_timer = 8.0;
                            let amt = if e_kind == FpEnemyKind::E3TwinGuard { 18.0 } else { 12.0 };
                            let mut allies: Vec<_> = snap.iter()
                                .filter(|o| o.0 != e_id && !o.6 && !o.7 && (o.2 - ex).hypot(o.3 - ey) <= 3.0)
                                .collect();
                            allies.sort_by(|a, b| (a.2 - ex).hypot(a.3 - ey).total_cmp(&(b.2 - ex).hypot(b.3 - ey)));
                            for a in allies.into_iter().take(4) {
                                shields.push((a.0, amt, self.time + 4.0));
                            }
                        }
                        FpEnemyKind::E2PaceRunner => {
                            self.enemies[i].skill_timer = 8.0;
                            let mut allies: Vec<_> = snap.iter()
                                .filter(|o| o.0 != e_id && !o.6 && !o.7 && o.2 < ex && (o.2 - ex).hypot(o.3 - ey) <= 4.0)
                                .collect();
                            allies.sort_by(|a, b| (a.2 - ex).hypot(a.3 - ey).total_cmp(&(b.2 - ex).hypot(b.3 - ey)));
                            for a in allies.into_iter().take(5) {
                                pushes.push((a.0, 1.5));
                            }
                        }
                        _ => {}
                    }
                }
            }

            // Boss mechanics (stopped when at wall x <= 0.6)
            if self.enemies[i].is_boss && self.enemies[i].x > 0.65 {
                let hp_frac = self.enemies[i].hp / self.enemies[i].max_hp;
                match e_kind {
                    FpEnemyKind::B1RivetCarrier => {
                        let thresholds = [(0.75f32, 0u8), (0.50, 1u8), (0.25, 2u8)];
                        while (self.enemies[i].boss_phase as usize) < 3
                            && hp_frac <= thresholds[self.enemies[i].boss_phase as usize].0
                        {
                            let ent = thresholds[self.enemies[i].boss_phase as usize].1;
                            self.enemies[i].boss_phase += 1;
                            let last_open = self.enemies[i].boss_doors_queued.last().map(|x| x.0).unwrap_or(self.time - 4.0);
                            let open_t = (self.time + 2.0).max(last_open + 4.0);
                            self.enemies[i].boss_doors_queued.push((open_t, ent));
                            self.fx_this_tick.push(FpFxEvent {
                                kind: 11, seat: 0, x1: ex.max(12.0), y1: FP_ENTRANCE_Y[ent as usize], x2: 0.0, y2: 0.0, val: 2.0,
                            });
                        }
                        let mut rem_doors = Vec::new();
                        let cur_doors = std::mem::take(&mut self.enemies[i].boss_doors_queued);
                        for (open_t, ent) in cur_doors {
                            if self.time >= open_t - 1e-4 {
                                let sx = ex.max(12.0);
                                let sy = FP_ENTRANCE_Y[ent as usize];
                                for k in 0..8usize {
                                    let col = k / 4;
                                    let row = k % 4;
                                    let off = -0.6 + 0.4 * (row as f32);
                                    for &ukind in &[FpEnemyKind::N1Infantry, FpEnemyKind::N2FastBug] {
                                        let cid = self.next_enemy_id;
                                        self.next_enemy_id += 1;
                                        let sp = enemy_spec(ukind, 1);
                                        self.next_step_children.push(EnemyEntity {
                                            id: cid, kind: ukind,
                                            x: (sx - (col as f32) * 0.35).clamp(1.0, FP_FIELD_W),
                                            y: (sy + off).clamp(0.4, FP_FIELD_H - 0.4),
                                            start_y: sy, end_y: sy, y_offset: off,
                                            radius: sp.radius, hp: sp.base_hp, max_hp: sp.base_hp,
                                            shield: 0.0, shield_until: 0.0, base_armor: 0, armor_penalty: 0,
                                            speed: sp.speed, slow_cap: sp.slow_cap, leak_dmg: sp.leak_dmg, is_elite: false, is_boss: false,
                                            spawn_time: self.time, gold_affix: false, carrier_slot: None,
                                            carrier_fired: true, carrier_split_armed: false, carrier_backflow_used: false,
                                            oil_until: 0.0, oil_sources: Vec::new(), wet_until: 0.0, wet_sources: Vec::new(),
                                            burn_until: 0.0, burn_next_tick: 0.0, burn_sources: Vec::new(),
                                            deflag_immune_until: 0.0, deflag_hit_times: Vec::new(), conduct_immune_until: 0.0,
                                            thinshell_hits_left: 0, cushion_used: false, aftershock_used: false, rearmor_used: false,
                                            t1_used: false, t6_state: 0, t6_timer: 0.0, drill_state: 0, drill_timer: 0.0,
                                            scout_used: false, jump_state: 0, jump_timer: 0.0, castiron_stages: 0,
                                            skill_timer: 999.0, haste_until: 0.0, haste_mult: 1.0, stun_until: 0.0,
                                            track_started: false, track_start_y: 6.0, track_target_y: 6.0, track_t0: 0.0,
                                            prism_target: None, prism_until: 0.0, boss_phase: 0, boss_wall_hit_timer: 0.0,
                                            boss_next_event_idx: 0, boss_rage: false, boss_rage_warn_until: 0.0,
                                            boss_doors_queued: Vec::new(), telegraph_until: 0.0,
                                        });
                                    }
                                }
                            } else {
                                rem_doors.push((open_t, ent));
                            }
                        }
                        self.enemies[i].boss_doors_queued = rem_doors;
                    }
                    FpEnemyKind::B2BellowsBeast => {
                        // 12,36,60,84s spawn 12 Act-2 FastBugs; 24,48,72,96s push escorts 3 cells
                        let schedule = [
                            (12.0f32, true, 0u8), (24.0, false, 0), (36.0, true, 2), (48.0, false, 0),
                            (60.0, true, 0), (72.0, false, 0), (84.0, true, 2), (96.0, false, 0),
                        ];
                        let idx = self.enemies[i].boss_next_event_idx;
                        if idx < schedule.len() {
                            let (ev_t, is_spawn, ent) = schedule[idx];
                            if self.time >= ev_t - 3.0 && !is_spawn {
                                self.enemies[i].telegraph_until = self.time + 0.2;
                            }
                            if self.time >= ev_t - 1e-4 {
                                self.enemies[i].boss_next_event_idx += 1;
                                if is_spawn {
                                    if hp_frac <= 0.5 {
                                        for &(e_id, ey) in &[(0u8, 10.0f32), (2u8, 2.0f32)] {
                                            for k in 0..6usize {
                                                spawns_to_add.push(ScheduledSpawn {
                                                    time: self.time + ((k / 2) as f32) * 0.3,
                                                    wave_idx: 0, kind: FpEnemyKind::N2FastBug, entrance: e_id,
                                                    start_y: FP_ENTRANCE_Y[e_id as usize], end_y: ey,
                                                    y_offset: if k % 2 == 0 { -0.35 } else { 0.35 },
                                                    gold_affix: false, carrier_slot: None,
                                                });
                                            }
                                        }
                                    } else {
                                        for k in 0..12usize {
                                            spawns_to_add.push(ScheduledSpawn {
                                                time: self.time + ((k / 4) as f32) * 0.3,
                                                wave_idx: 0, kind: FpEnemyKind::N2FastBug, entrance: ent,
                                                start_y: FP_ENTRANCE_Y[ent as usize], end_y: 6.0,
                                                y_offset: -0.6 + 0.4 * ((k % 4) as f32),
                                                gold_affix: false, carrier_slot: None,
                                            });
                                        }
                                    }
                                } else {
                                    self.fx_this_tick.push(FpFxEvent {
                                        kind: 10, seat: 0, x1: ex, y1: 6.0, x2: 3.0, y2: 0.0, val: 3.0,
                                    });
                                    for o in &snap {
                                        if !o.7 {
                                            pushes.push((o.0, 3.0));
                                        }
                                    }
                                }
                            }
                        }
                    }
                    FpEnemyKind::B3DualFurnace => {
                        if hp_frac <= 0.3333 && self.enemies[i].boss_phase < 2 {
                            self.enemies[i].boss_phase = 2;
                            self.enemies[i].boss_rage_warn_until = self.time + 2.0;
                            self.enemies[i].telegraph_until = self.time + 2.0;
                        } else if hp_frac <= 0.6667 && self.enemies[i].boss_phase < 1 {
                            self.enemies[i].boss_phase = 1;
                        }
                        let door_times = [12.0f32, 32.0, 52.0, 72.0, 92.0];
                        let idx = self.enemies[i].boss_next_event_idx;
                        if self.enemies[i].boss_phase < 2 && idx < door_times.len() && self.time >= door_times[idx] - 1e-4 {
                            self.enemies[i].boss_next_event_idx += 1;
                            let ent = if idx % 2 == 0 { 0u8 } else { 2u8 };
                            let opp = if ent == 0 { 2u8 } else { 0u8 };
                            let sy = FP_ENTRANCE_Y[ent as usize];
                            spawns_to_add.push(ScheduledSpawn {
                                time: self.time, wave_idx: 0, kind: FpEnemyKind::N3ShieldGuard,
                                entrance: ent, start_y: sy, end_y: sy, y_offset: 0.0,
                                gold_affix: false, carrier_slot: None,
                            });
                            let (inf_ent, inf_ey) = if self.enemies[i].boss_phase >= 1 {
                                (opp, sy)
                            } else {
                                (ent, sy)
                            };
                            for k in 0..10usize {
                                spawns_to_add.push(ScheduledSpawn {
                                    time: self.time + (((k / 4) + 1) as f32) * 0.3,
                                    wave_idx: 0, kind: FpEnemyKind::N1Infantry, entrance: inf_ent,
                                    start_y: FP_ENTRANCE_Y[inf_ent as usize], end_y: inf_ey,
                                    y_offset: -0.6 + 0.4 * ((k % 4) as f32),
                                    gold_affix: false, carrier_slot: None,
                                });
                            }
                        }
                    }
                    _ => {}
                }
            }
        }

        // Apply queued heals (max single heal per target, no overheal)
        let mut max_heal: std::collections::HashMap<u32, f32> = std::collections::HashMap::new();
        for (id, amt) in heals {
            let entry = max_heal.entry(id).or_insert(0.0);
            if amt > *entry { *entry = amt; }
        }
        for (id, amt) in max_heal {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == id) {
                e.hp = (e.hp + amt).min(e.max_hp);
            }
        }
        for (id, amt, until) in shields {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == id) {
                e.shield = e.shield.max(amt);
                e.shield_until = e.shield_until.max(until);
            }
        }
        for (id, mult, until) in hastes {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == id) {
                e.haste_mult = e.haste_mult.max(mult);
                e.haste_until = e.haste_until.max(until);
            }
        }
        for (id, target_x) in pulls {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == id) {
                e.x = target_x;
            }
        }
        for (id, delta_x) in pushes {
            if let Some(e) = self.enemies.iter_mut().find(|e| e.id == id) {
                e.x = (e.x - delta_x).max(0.0);
            }
        }
        for (pid, tid) in prism_links {
            if let Some(p) = self.enemies.iter_mut().find(|e| e.id == pid) {
                p.prism_target = Some(tid);
                p.prism_until = self.time + 3.0;
            }
        }
        if !spawns_to_add.is_empty() {
            self.pending_spawns.extend(spawns_to_add);
            // Keep remaining portion sorted by time
            let slice = &mut self.pending_spawns[self.spawn_cursor..];
            slice.sort_by(|a, b| a.time.total_cmp(&b.time));
        }
    }

    pub fn make_frame(&self) -> FpBattleFrame {
        let mut entrance_warn = 0u8;
        for sp in &self.pending_spawns[self.spawn_cursor..] {
            if sp.time > self.time + 2.0 {
                break;
            }
            if sp.time >= self.time {
                entrance_warn |= 1u8 << sp.entrance.min(2);
            }
        }

        let boss_hp = self.enemies.iter().find(|e| e.is_boss).map(|b| {
            let spd = self.enemy_effective_speed(b).max(0.05);
            let eta = ((b.x - 0.6).max(0.0)) / spd;
            (b.hp, b.max_hp, eta)
        });

        let turrets = self
            .seats
            .iter()
            .map(|s| FpTurretRuntime {
                seat: s.seat_idx,
                aim_angle: s.aim_angle,
                manual: s.manual_active,
                aim_x: s.aim_x,
                aim_y: s.aim_y,
                b_state: s
                    .buildings
                    .iter()
                    .map(|b| {
                        let ratio = if b.effective_base_cd > 0.0 {
                            (1.0 - b.cd_rem / b.effective_base_cd).clamp(0.0, 1.0)
                        } else {
                            0.0
                        };
                        (ratio, b.haste_rem, b.counter, b.queued_triggers)
                    })
                    .collect(),
            })
            .collect();

        let enemies = self
            .enemies
            .iter()
            .map(|e| {
                let mut flags = 0u16;
                if e.oil_until > self.time { flags |= 1; }
                if e.burn_until > self.time { flags |= 2; }
                if e.wet_until > self.time { flags |= 4; }
                if e.gold_affix { flags |= 8; }
                if e.carrier_slot.is_some() { flags |= 16; }
                if e.telegraph_until > self.time { flags |= 32; }
                if e.boss_rage { flags |= 64; }
                let carrier_mod = e.carrier_slot.map(|(g, m)| {
                    let grp = FP_CARRIER_GROUPS[(g.saturating_sub(1) as usize).min(9)];
                    if m == 0 { grp.1.spec().code } else { grp.2.spec().code }
                });
                FpEnemySnap {
                    id: e.id,
                    kind: e.kind,
                    x: e.x,
                    y: e.y,
                    r: e.radius,
                    hp: e.hp,
                    max_hp: e.max_hp,
                    shield: e.shield,
                    armor: e.effective_armor(),
                    flags,
                    carrier_mod,
                }
            })
            .collect();

        let projs = self
            .projs
            .iter()
            .map(|p| {
                let elem = if p.applies_fire {
                    1
                } else if p.applies_lightning {
                    2
                } else if p.applies_oil {
                    3
                } else {
                    0
                };
                FpProjSnap {
                    id: p.id,
                    kind: p.kind,
                    seat: p.seat,
                    x: p.x,
                    y: p.y,
                    vx: p.vx,
                    vy: p.vy,
                    tx: p.tx,
                    ty: p.ty,
                    r: if p.outer_radius > 0.0 { p.outer_radius } else { p.radius },
                    elem,
                }
            })
            .collect();

        FpBattleFrame {
            tick: self.tick,
            time_secs: self.time,
            wall_hp: self.wall_hp,
            paused: false,
            waves_spawned: self.waves_spawned,
            waves_total: self.waves_total,
            remaining_to_spawn: (self.pending_spawns.len() - self.spawn_cursor) as u16,
            entrance_warn,
            boss_hp,
            turrets,
            enemies,
            projs,
            fx: self.fx_this_tick.clone(),
        }
    }

    pub fn collect_stats(&self) -> BattleStatsOut {
        let mut seat_damage = [0u32; 4];
        let mut seat_shield_damage = [0u32; 4];
        let mut seat_control_secs = [0.0f32; 4];
        let mut seat_react_prov = [0u32; 4];
        let mut seat_react_trig = [0u32; 4];
        let mut longest_haste: Option<(f32, f32, String)> = None;

        for s in &self.seats {
            let idx = (s.seat_idx as usize).min(3);
            seat_damage[idx] = s.damage_dealt.round() as u32;
            seat_shield_damage[idx] = s.shield_damage.round() as u32;
            seat_control_secs[idx] = s.control_secs;
            seat_react_prov[idx] = s.reactions_provided;
            seat_react_trig[idx] = s.reactions_triggered;
            if s.max_haste_streak >= 1.5 {
                let better = longest_haste.as_ref().map_or(true, |(prev, _, _)| s.max_haste_streak > *prev);
                if better {
                    let seat_label = ["甲", "乙", "丙", "丁"][idx];
                    longest_haste = Some((
                        s.max_haste_streak,
                        s.max_haste_time,
                        format!("第 {} 战 {:.1}s 炮位{} 连续加速 {:.1}s", self.battle_num, s.max_haste_time, seat_label, s.max_haste_streak),
                    ));
                }
            }
        }

        let mut notes = Vec::new();
        if self.leaks_total > 0 {
            let lane_names = ["上路", "中路", "下路"];
            for (i, &c) in self.leaks_by_lane.iter().enumerate() {
                if c > 0 {
                    notes.push(format!("{}漏过 {} 只敌人", lane_names[i], c));
                }
            }
        } else if self.victory {
            notes.push("防线滴水不漏，零漏怪通关！".to_string());
        }
        let total_react: u32 = seat_react_trig.iter().sum();
        if total_react > 0 {
            notes.push(format!("全队共触发 {} 次油火爆燃 / 水雷导电反应", total_react));
        }

        BattleStatsOut {
            victory: self.victory,
            wall_hp: self.wall_hp,
            wall_damage_taken: (self.start_wall_hp - self.wall_hp).max(0),
            leaks_total: self.leaks_total,
            duration_secs: self.time,
            seat_damage,
            seat_shield_damage,
            seat_control_secs,
            seat_react_prov,
            seat_react_trig,
            notes,
            biggest_leak: self.biggest_leak.clone(),
            biggest_chain: self.biggest_chain.clone(),
            longest_haste,
        }
    }
}

fn apply_shield_and_hp(e: &mut EnemyEntity, dmg: f32) -> (f32, f32) {
    if dmg <= 0.0 || e.hp <= 0.0 {
        return (0.0, 0.0);
    }
    let shield_abs = e.shield.min(dmg);
    e.shield -= shield_abs;
    let rem = dmg - shield_abs;
    let hp_abs = e.hp.min(rem);
    e.hp -= hp_abs;
    (shield_abs, hp_abs)
}

fn segment_circle_hit_t(x0: f32, y0: f32, x1: f32, y1: f32, cx: f32, cy: f32, r: f32) -> Option<f32> {
    let dx = x1 - x0;
    let dy = y1 - y0;
    let len_sq = dx * dx + dy * dy;
    let t = if len_sq < 1e-8 {
        0.0
    } else {
        (((cx - x0) * dx + (cy - y0) * dy) / len_sq).clamp(0.0, 1.0)
    };
    let px = x0 + dx * t;
    let py = y0 + dy * t;
    if (px - cx).hypot(py - cy) <= r {
        Some(t)
    } else {
        None
    }
}
