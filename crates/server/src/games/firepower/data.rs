use protocol::{
    FpAffix, FpBattleKind, FpEncounterIntel, FpEnemyKind, FpRoutePattern, FpSpecialMat,
    FP_ENTRANCE_Y,
};

/// Simple deterministic xorshift64* PRNG so seeds reproduce exact campaigns and wave rolls.
#[derive(Debug, Clone)]
pub struct Rng64 {
    state: u64,
}

impl Rng64 {
    pub fn new(seed: u64) -> Self {
        Self {
            state: if seed == 0 { 0x9E37_79B9_7F4A_7C15 } else { seed },
        }
    }

    pub fn next_u64(&mut self) -> u64 {
        let mut x = self.state;
        x ^= x >> 12;
        x ^= x << 25;
        x ^= x >> 27;
        self.state = x;
        x.wrapping_mul(0x2545_F491_4F6C_DD1D)
    }

    pub fn gen_range(&mut self, upper: usize) -> usize {
        if upper <= 1 {
            return 0;
        }
        (self.next_u64() as usize) % upper
    }

    pub fn gen_bool(&mut self) -> bool {
        (self.next_u64() & 1) == 1
    }

    pub fn shuffle<T>(&mut self, slice: &mut [T]) {
        for i in (1..slice.len()).rev() {
            let j = self.gen_range(i + 1);
            slice.swap(i, j);
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct EnemyBaseSpec {
    pub base_hp: f32,
    pub speed: f32,
    pub radius: f32,
    pub leak_dmg: i32,
    pub base_armor: u8,
    pub is_heavy: bool,
    pub is_special: bool,
    pub is_elite: bool,
    pub is_boss: bool,
    pub slow_cap: f32,
}

pub fn enemy_spec(kind: FpEnemyKind, act: u8) -> EnemyBaseSpec {
    use FpEnemyKind::*;
    let act_mult = match act {
        1 => 1.0,
        2 => 1.5,
        _ => 2.0,
    };
    let (hp, speed, radius, leak, armor, heavy, special, elite, boss) = match kind {
        // 12 Normal enemies (Act 1 baseline, scaled by act_mult)
        N1Infantry => (24.0 * act_mult, 1.00, 0.30, 2, 0, false, false, false, false),
        N2FastBug => (14.0 * act_mult, 1.80, 0.21, 2, 0, false, false, false, false),
        N3ShieldGuard => (100.0 * act_mult, 0.70, 0.46, 5, 3, true, false, false, false),
        N4MedicBug => (45.0 * act_mult, 0.90, 0.28, 2, 0, false, false, false, false),
        N5ThinShell => (42.0 * act_mult, 1.15, 0.31, 2, 0, false, false, false, false),
        N6ForkTail => (38.0 * act_mult, 1.10, 0.32, 2, 0, false, false, false, false),
        N7DrillCar => (86.0 * act_mult, 0.78, 0.41, 5, 2, true, false, false, false),
        N8Scout => (32.0 * act_mult, 1.25, 0.24, 2, 0, false, false, false, false),
        N9ShieldWeaver => (56.0 * act_mult, 0.90, 0.32, 2, 0, false, false, false, false),
        N10Jumper => (34.0 * act_mult, 1.05, 0.25, 2, 0, false, false, false, false),
        N11Bannerman => (68.0 * act_mult, 0.85, 0.34, 2, 0, false, false, false, false),
        N12CastIron => (160.0 * act_mult, 0.55, 0.52, 5, 4, true, false, false, false),
        // 6 Special enemies (Act 1 baseline, scaled by act_mult)
        S1Bagpiper => (90.0 * act_mult, 0.80, 0.36, 2, 0, false, true, false, false),
        S2TowTruck => (120.0 * act_mult, 0.68, 0.45, 5, 2, true, true, false, false),
        S3BroodSac => (100.0 * act_mult, 0.75, 0.40, 2, 0, false, true, false, false),
        S4HeatShield => (84.0 * act_mult, 0.92, 0.38, 2, 0, false, true, false, false),
        S5TrackWheel => (76.0 * act_mult, 1.25, 0.34, 2, 0, false, true, false, false),
        S6PrismBug => (98.0 * act_mult, 0.80, 0.36, 2, 0, false, true, false, false),
        // 3 Elites (fixed HP per act)
        E1GuardCaptain => (600.0, 0.50, 0.60, 12, 0, false, false, true, false),
        E2PaceRunner => (1450.0, 0.65, 0.60, 12, 0, false, false, true, false),
        E3TwinGuard => (1600.0, 0.55, 0.60, 12, 0, false, false, true, false),
        // 3 Bosses (fixed HP)
        B1RivetCarrier => (7200.0, 0.20, 0.95, 10, 0, false, false, false, true),
        B2BellowsBeast => (11000.0, 0.20, 0.95, 10, 0, false, false, false, true),
        B3DualFurnace => (16000.0, 0.20, 0.95, 10, 0, false, false, false, true),
        // Spawned child unit (overridden at spawn time)
        MiniBug => (8.0 * act_mult, 1.45, 0.18, 1, 0, false, false, false, false),
    };
    let slow_cap = if boss {
        0.25
    } else if elite {
        0.45
    } else {
        0.60
    };
    EnemyBaseSpec {
        base_hp: hp,
        speed,
        radius,
        leak_dmg: leak,
        base_armor: armor,
        is_heavy: heavy,
        is_special: special,
        is_elite: elite,
        is_boss: boss,
        slow_cap,
    }
}

/// Smooth cubic path center Y for a given x in [0, 24] per v0.13 Appendix A.
/// First 4 cells straight (24..20), middle 12 cells smooth cubic (20..8), last 8 cells straight (8..0).
pub fn eval_path_y(x: f32, start_y: f32, end_y: f32) -> f32 {
    let u = ((20.0 - x) / 12.0).clamp(0.0, 1.0);
    let smooth = u * u * (3.0 - 2.0 * u);
    start_y + (end_y - start_y) * smooth
}

#[derive(Debug, Clone)]
pub struct ScheduledSpawn {
    pub time: f32,
    pub wave_idx: u8,
    pub kind: FpEnemyKind,
    pub entrance: u8, // 0=top(2), 1=mid(6), 2=bot(10)
    pub start_y: f32,
    pub end_y: f32,
    pub y_offset: f32,
    pub gold_affix: bool,
    pub carrier_slot: Option<(u8, u8)>, // (group 1..=10, member 0 or 1)
}

#[derive(Debug, Clone)]
pub struct PlannedBattle {
    pub intel: FpEncounterIntel,
    pub spawns: Vec<ScheduledSpawn>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum CardTheme {
    Intro,
    Dense,
    Flank,
    Interval,
    Escort,
    Elite,
    Boss,
}

#[derive(Debug, Clone)]
struct CardDef {
    code: &'static str,
    title: &'static str,
    kind: FpBattleKind,
    theme: CardTheme,
    routes: &'static [FpRoutePattern],
    tip: &'static str,
}

const ACT1_NORMAL: &[CardDef] = &[
    CardDef { code: "A1", title: "散兵", kind: FpBattleKind::Normal, theme: CardTheme::Intro, routes: &[FpRoutePattern::Alternate], tip: "上中下中上直行，先看清自己的弹道与手动接管。" },
    CardDef { code: "A2", title: "扎堆", kind: FpBattleKind::Normal, theme: CardTheme::Dense, routes: &[FpRoutePattern::Column, FpRoutePattern::Converge], tip: "纵队/合流密集推进，适合第一次范围或穿透改装。" },
    CardDef { code: "A3", title: "双翼", kind: FpBattleKind::Normal, theme: CardTheme::Flank, routes: &[FpRoutePattern::Alternate, FpRoutePattern::Cross], tip: "两翼高频快虫交替突进，中路步兵推进，留快枪拦截。" },
    CardDef { code: "A4", title: "间歇", kind: FpBattleKind::Normal, theme: CardTheme::Interval, routes: &[FpRoutePattern::Parallel, FpRoutePattern::Converge], tip: "3 批大间隔波次，利用空窗期让预热器重新启动。" },
    CardDef { code: "A5", title: "夹盾", kind: FpBattleKind::Normal, theme: CardTheme::Escort, routes: &[FpRoutePattern::Converge, FpRoutePattern::Cross], tip: "盾卫掩护步兵与快虫，重炮轰盾、快枪兜底。" },
];

const ACT1_ELITE: &[CardDef] = &[
    CardDef { code: "AE1", title: "装甲车队", kind: FpBattleKind::Elite, theme: CardTheme::Elite, routes: &[FpRoutePattern::Alternate], tip: "盾卫+修复虫+护卫长，优先手动瞄准拆掉修复群。" },
    CardDef { code: "AE2", title: "先头部队", kind: FpBattleKind::Elite, theme: CardTheme::Elite, routes: &[FpRoutePattern::Parallel, FpRoutePattern::Converge], tip: "盾卫后藏大量快虫，直射不要全被前排盾挡住。" },
];

const ACT2_NORMAL: &[CardDef] = &[
    CardDef { code: "B1", title: "错时护送", kind: FpBattleKind::Normal, theme: CardTheme::Escort, routes: &[FpRoutePattern::Alternate, FpRoutePattern::Converge], tip: "主口盾卫修复虫，5 秒后对侧快虫突袭，分工接管。" },
    CardDef { code: "B2", title: "蜂窝", kind: FpBattleKind::Normal, theme: CardTheme::Dense, routes: &[FpRoutePattern::Column, FpRoutePattern::Converge], tip: "薄壳虫+孵化囊密集推进，高频拆壳配范围清理。" },
    CardDef { code: "B3", title: "分裂潮", kind: FpBattleKind::Normal, theme: CardTheme::Dense, routes: &[FpRoutePattern::Split, FpRoutePattern::Cross], tip: "叉尾虫+牵引车聚怪，抓拉索聚团时机爆燃清场。" },
    CardDef { code: "B4", title: "弯道", kind: FpBattleKind::Normal, theme: CardTheme::Flank, routes: &[FpRoutePattern::Cross, FpRoutePattern::Parallel], tip: "斥候+跃虫+风笛手高速横移，追踪与减速能稳住防线。" },
    CardDef { code: "B5", title: "钻头阵", kind: FpBattleKind::Normal, theme: CardTheme::Interval, routes: &[FpRoutePattern::Alternate, FpRoutePattern::Converge], tip: "钻车在 x=14 停顿 1 秒，抓停顿落重炮。" },
    CardDef { code: "B6", title: "跨线", kind: FpBattleKind::Normal, theme: CardTheme::Flank, routes: &[FpRoutePattern::Parallel, FpRoutePattern::Cross], tip: "变轨轮横穿战场+扛旗兵加速，优先拔旗并在侧翼留连弩。" },
];

const ACT2_ELITE: &[CardDef] = &[
    CardDef { code: "BE1", title: "号角", kind: FpBattleKind::Elite, theme: CardTheme::Elite, routes: &[FpRoutePattern::Converge, FpRoutePattern::Column], tip: "领跑者每 8 秒号角前推前排小兵，先削前排再压精英。" },
    CardDef { code: "BE2", title: "突围", kind: FpBattleKind::Elite, theme: CardTheme::Elite, routes: &[FpRoutePattern::Cross, FpRoutePattern::Parallel], tip: "钻车+薄壳+织盾配领跑者，快速拆薄壳拦突进。" },
];

const ACT3_NORMAL: &[CardDef] = &[
    CardDef { code: "C1", title: "隔热车队", kind: FpBattleKind::Normal, theme: CardTheme::Escort, routes: &[FpRoutePattern::Column, FpRoutePattern::Converge], tip: "隔热伞减免周围爆燃/导电 35%，先用单体直伤拆伞。" },
    CardDef { code: "C2", title: "灯阵", kind: FpBattleKind::Normal, theme: CardTheme::Escort, routes: &[FpRoutePattern::Cross, FpRoutePattern::Parallel], tip: "镜灯虫分摊友军 40% 直伤，优先点杀镜灯或范围覆盖。" },
    CardDef { code: "C3", title: "双向孵化", kind: FpBattleKind::Normal, theme: CardTheme::Dense, routes: &[FpRoutePattern::Split, FpRoutePattern::Converge], tip: "3 孵化囊+叉尾虫海量幼体，孵化前集火或留范围弹。" },
    CardDef { code: "C4", title: "错位冲刺", kind: FpBattleKind::Normal, theme: CardTheme::Flank, routes: &[FpRoutePattern::Cross, FpRoutePattern::Parallel], tip: "变轨轮+跃虫+斥候多向闪避，追踪武器配近墙保底。" },
    CardDef { code: "C5", title: "铸铁方阵", kind: FpBattleKind::Normal, theme: CardTheme::Interval, routes: &[FpRoutePattern::Alternate, FpRoutePattern::Converge], tip: "高甲铸铁车配牵引车，先破甲开壳再由高频接手。" },
    CardDef { code: "C6", title: "旗队", kind: FpBattleKind::Normal, theme: CardTheme::Flank, routes: &[FpRoutePattern::Parallel, FpRoutePattern::Cross], tip: "扛旗兵+风笛手双重加速，优先拆除加速源。" },
];

const ACT3_ELITE: &[CardDef] = &[
    CardDef { code: "CE1", title: "双路护卫", kind: FpBattleKind::Elite, theme: CardTheme::Elite, routes: &[FpRoutePattern::Cross, FpRoutePattern::Converge], tip: "上下两只双卫同时进场，先集火压掉一侧并拆镜灯。" },
    CardDef { code: "CE2", title: "合围", kind: FpBattleKind::Elite, theme: CardTheme::Elite, routes: &[FpRoutePattern::Parallel, FpRoutePattern::Converge], tip: "铸铁车+孵化囊+隔热伞+错时双卫，贯穿弹同时打伞和后排。" },
];

const BOSS_CARDS: &[CardDef] = &[
    CardDef { code: "BOSS1", title: "铆钉母车", kind: FpBattleKind::Boss, theme: CardTheme::Boss, routes: &[FpRoutePattern::BossCenter], tip: "75%/50%/25% 血量分别在上/中/下开门召 8 步兵+8 快虫。" },
    CardDef { code: "BOSS2", title: "风箱巨兽", kind: FpBattleKind::Boss, theme: CardTheme::Boss, routes: &[FpRoutePattern::BossCenter], tip: "周期招快虫并吹风前推 3 格，半血后双侧交叉出快虫。注意留油减速。" },
    CardDef { code: "BOSS3", title: "双轨熔炉", kind: FpBattleKind::Boss, theme: CardTheme::Boss, routes: &[FpRoutePattern::BossCenter], tip: "2/3 血后护卫交叉，1/3 血停召并提速至 0.40 冲墙，全力抢杀！" },
];

pub fn act_boss_brief(act: u8) -> String {
    match act {
        1 => "第一幕首领 · 铆钉母车 (7,200 HP)：75%/50%/25% 血量开门召唤步兵与快虫。".to_string(),
        2 => "第二幕首领 · 风箱巨兽 (11,000 HP)：周期召唤快虫并吹风前推 3 格，半血双侧交叉。".to_string(),
        _ => "第三幕首领 · 双轨熔炉 (16,000 HP)：周期召唤盾卫步兵，1/3 血停召狂暴提速冲墙。".to_string(),
    }
}

fn mirror_entrance(e: u8, mirrored: bool) -> u8 {
    if !mirrored {
        return e;
    }
    match e {
        0 => 2,
        2 => 0,
        _ => 1,
    }
}

fn route_endpoints(route: FpRoutePattern, entrance: u8) -> (f32, f32) {
    let sy = FP_ENTRANCE_Y[entrance.min(2) as usize];
    let ey = match route {
        FpRoutePattern::Converge => 6.0,
        FpRoutePattern::Parallel | FpRoutePattern::Column | FpRoutePattern::Alternate => sy,
        FpRoutePattern::Cross => match entrance {
            0 => 10.0,
            2 => 2.0,
            _ => 6.0,
        },
        FpRoutePattern::Split => match entrance {
            0 => 2.0,
            2 => 10.0,
            _ => 6.0,
        },
        FpRoutePattern::BossCenter => 6.0,
    };
    (sy, ey)
}

/// Push a group of units at `(wave_time, wave_idx)` distributed across entrances per route pattern.
#[allow(clippy::too_many_arguments)]
fn push_wave_units(
    out: &mut Vec<ScheduledSpawn>,
    wave_time: f32,
    wave_idx: u8,
    units: &[(FpEnemyKind, usize, f32)], // (kind, count, extra_delay)
    route: FpRoutePattern,
    mirrored: bool,
    forced_entrance: Option<u8>,
    half_spread: bool,
) {
    // Group by extra_delay preserving书写顺序
    let mut delays: Vec<f32> = Vec::new();
    for &(_, _, d) in units {
        if !delays.iter().any(|&x| (x - d).abs() < 1e-4) {
            delays.push(d);
        }
    }
    for delay in delays {
        // Track per-entrance queue index for column spacing (max 4 per col, 0.3s between cols)
        let mut per_ent_list: [Vec<(FpEnemyKind, f32)>; 3] = [Vec::new(), Vec::new(), Vec::new()];
        let mut rr: usize = 0;

        for &(kind, count, d) in units {
            if (d - delay).abs() >= 1e-4 {
                continue;
            }
            for _ in 0..count {
                let (ent, custom_end_y) = if let Some(fe) = forced_entrance {
                    let m = mirror_entrance(fe, mirrored);
                    let (_, ey) = route_endpoints(route, m);
                    (m, ey)
                } else {
                    match route {
                        FpRoutePattern::Parallel => {
                            let e = mirror_entrance((rr % 3) as u8, mirrored);
                            rr += 1;
                            (e, FP_ENTRANCE_Y[e as usize])
                        }
                        FpRoutePattern::Converge => {
                            let e = mirror_entrance(if rr % 2 == 0 { 0 } else { 2 }, mirrored);
                            rr += 1;
                            (e, 6.0)
                        }
                        FpRoutePattern::Cross => {
                            let e = mirror_entrance(if rr % 2 == 0 { 0 } else { 2 }, mirrored);
                            rr += 1;
                            let ey = if e == 0 { 10.0 } else { 2.0 };
                            (e, ey)
                        }
                        FpRoutePattern::Split => {
                            let ey = if (rr % 2 == 0) ^ mirrored { 2.0 } else { 10.0 };
                            rr += 1;
                            (1, ey)
                        }
                        FpRoutePattern::Column => {
                            let e = 1;
                            (e, FP_ENTRANCE_Y[e as usize])
                        }
                        FpRoutePattern::Alternate => {
                            let raw = if wave_idx % 2 == 0 { 0 } else { 2 };
                            let e = mirror_entrance(raw, mirrored);
                            (e, FP_ENTRANCE_Y[e as usize])
                        }
                        FpRoutePattern::BossCenter => (1, 6.0),
                    }
                };
                per_ent_list[ent as usize].push((kind, custom_end_y));
            }
        }

        for (ent_idx, list) in per_ent_list.iter().enumerate() {
            let total = list.len();
            if total == 0 {
                continue;
            }
            let mut idx = 0usize;
            let mut col = 0usize;
            while idx < total {
                let col_size = (total - idx).min(4);
                let stagger = if col % 2 == 1 { 0.12 } else { 0.0 };
                for row in 0..col_size {
                    let (kind, end_y) = list[idx + row];
                    let raw_off = if col_size == 1 {
                        0.0
                    } else {
                        -0.72 + (1.44 * (row as f32) / ((col_size - 1) as f32))
                    };
                    let y_offset = (raw_off + stagger) * if half_spread { 0.5 } else { 1.0 };
                    out.push(ScheduledSpawn {
                        time: wave_time + delay + (col as f32) * 0.3,
                        wave_idx,
                        kind,
                        entrance: ent_idx as u8,
                        start_y: FP_ENTRANCE_Y[ent_idx],
                        end_y,
                        y_offset,
                        gold_affix: false,
                        carrier_slot: None,
                    });
                }
                idx += col_size;
                col += 1;
            }
        }
    }
}

fn build_card_spawns(
    card: &CardDef,
    route: FpRoutePattern,
    mirrored: bool,
) -> (u8, Vec<ScheduledSpawn>, Vec<(u8, f32)>) {
    use FpEnemyKind::*;
    let mut spawns = Vec::new();
    let wave_count: u8;

    match card.code {
        "A1" => {
            wave_count = 5;
            let seq = [0u8, 1, 2, 1, 0];
            for (w, &ent) in seq.iter().enumerate() {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w as u8,
                    &[(N1Infantry, 14, 0.0)], FpRoutePattern::Column, mirrored, Some(ent), false,
                );
            }
        }
        "A2" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 11.0, w,
                    &[(N1Infantry, 18, 0.0)], route, mirrored, None, true,
                );
            }
        }
        "A3" => {
            wave_count = 12;
            for w in 0..12u8 {
                let ent = if w % 2 == 0 { 0 } else { 2 };
                let r = if route == FpRoutePattern::Cross { FpRoutePattern::Cross } else { FpRoutePattern::Alternate };
                push_wave_units(
                    &mut spawns, (w as f32) * 5.0, w,
                    &[(N2FastBug, 9, 0.0)], r, mirrored, Some(ent), false,
                );
            }
            for (i, &t) in [0.0f32, 18.0, 36.0, 54.0].iter().enumerate() {
                push_wave_units(
                    &mut spawns, t, i as u8,
                    &[(N1Infantry, 12, 0.0)], FpRoutePattern::Column, mirrored, Some(1), false,
                );
            }
        }
        "A4" => {
            wave_count = 3;
            for w in 0..3u8 {
                for ent in 0..3u8 {
                    push_wave_units(
                        &mut spawns, (w as f32) * 25.0, w,
                        &[(N1Infantry, 12, 0.0), (N2FastBug, 6, 0.0)], route, mirrored, Some(ent), false,
                    );
                }
            }
        }
        "A5" => {
            wave_count = 5;
            for w in 0..5u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N3ShieldGuard, 2, 0.0), (N1Infantry, 10, 0.0), (N2FastBug, 4, 3.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "AE1" => {
            wave_count = 5;
            let seq = [0u8, 1, 2, 1, 0];
            for (w, &ent) in seq.iter().enumerate() {
                push_wave_units(
                    &mut spawns, (w as f32) * 16.0, w as u8,
                    &[(N3ShieldGuard, 5, 0.0), (N4MedicBug, 2, 2.0), (N1Infantry, 10, 4.0)],
                    FpRoutePattern::Column, mirrored, Some(ent), false,
                );
            }
            let e_ent = mirror_entrance(2, mirrored);
            spawns.push(ScheduledSpawn {
                time: 32.0, wave_idx: 2, kind: E1GuardCaptain, entrance: e_ent,
                start_y: FP_ENTRANCE_Y[e_ent as usize], end_y: FP_ENTRANCE_Y[e_ent as usize],
                y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        "AE2" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N3ShieldGuard, 3, 0.0), (N1Infantry, 11, 0.0), (N2FastBug, 10, 3.0)],
                    route, mirrored, None, false,
                );
            }
            spawns.push(ScheduledSpawn {
                time: 26.0, wave_idx: 2, kind: E1GuardCaptain, entrance: 1,
                start_y: 6.0, end_y: 6.0, y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        "B1" => {
            wave_count = 5;
            for w in 0..5u8 {
                let main_e = if w % 2 == 0 { 0 } else { 2 };
                let opp_e = if main_e == 0 { 2 } else { 0 };
                push_wave_units(
                    &mut spawns, (w as f32) * 14.0, w,
                    &[(N3ShieldGuard, 6, 0.0), (N4MedicBug, 2, 2.0), (N1Infantry, 6, 2.0)],
                    FpRoutePattern::Alternate, mirrored, Some(main_e), false,
                );
                let fast_route = if route == FpRoutePattern::Converge { FpRoutePattern::Converge } else { FpRoutePattern::Alternate };
                push_wave_units(
                    &mut spawns, (w as f32) * 14.0, w,
                    &[(N2FastBug, 8, 5.0)], fast_route, mirrored, Some(opp_e), false,
                );
            }
        }
        "B2" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 11.0, w,
                    &[(N5ThinShell, 12, 0.0), (N1Infantry, 10, 0.0), (S3BroodSac, 1, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "B3" => {
            wave_count = 5;
            for w in 0..5u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N6ForkTail, 12, 0.0), (N1Infantry, 10, 0.0), (S2TowTruck, 1, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "B4" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 10.0, w,
                    &[(N8Scout, 10, 0.0), (N10Jumper, 8, 0.0), (S1Bagpiper, 1, 0.0), (N1Infantry, 6, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "B5" => {
            wave_count = 4;
            for w in 0..4u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 17.0, w,
                    &[(N7DrillCar, 8, 0.0), (N9ShieldWeaver, 3, 0.0), (N1Infantry, 12, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "B6" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 11.0, w,
                    &[(S5TrackWheel, 3, 0.0), (N2FastBug, 10, 0.0), (N11Bannerman, 2, 0.0), (N1Infantry, 12, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "BE1" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N3ShieldGuard, 5, 0.0), (N8Scout, 8, 0.0), (N1Infantry, 8, 0.0)],
                    route, mirrored, None, false,
                );
            }
            spawns.push(ScheduledSpawn {
                time: 26.0, wave_idx: 2, kind: E2PaceRunner, entrance: 1,
                start_y: 6.0, end_y: 6.0, y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        "BE2" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N7DrillCar, 4, 0.0), (N5ThinShell, 7, 0.0), (N9ShieldWeaver, 2, 0.0), (N1Infantry, 10, 0.0)],
                    route, mirrored, None, false,
                );
            }
            let e_ent = mirror_entrance(0, mirrored);
            spawns.push(ScheduledSpawn {
                time: 39.0, wave_idx: 3, kind: E2PaceRunner, entrance: e_ent,
                start_y: FP_ENTRANCE_Y[e_ent as usize], end_y: FP_ENTRANCE_Y[e_ent as usize],
                y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        "C1" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 11.0, w,
                    &[(N12CastIron, 3, 0.0), (S4HeatShield, 2, 0.0), (N1Infantry, 10, 0.0), (N2FastBug, 6, 4.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "C2" => {
            wave_count = 5;
            for w in 0..5u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(S6PrismBug, 2, 0.0), (N3ShieldGuard, 5, 0.0), (N9ShieldWeaver, 3, 0.0), (N1Infantry, 8, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "C3" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 11.0, w,
                    &[(S3BroodSac, 3, 0.0), (N6ForkTail, 9, 0.0), (N1Infantry, 12, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "C4" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 10.0, w,
                    &[(S5TrackWheel, 4, 0.0), (N10Jumper, 8, 0.0), (N8Scout, 6, 0.0), (N1Infantry, 8, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "C5" => {
            wave_count = 4;
            for w in 0..4u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 17.0, w,
                    &[(N12CastIron, 5, 0.0), (S2TowTruck, 2, 0.0), (N1Infantry, 14, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "C6" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 11.0, w,
                    &[(N11Bannerman, 3, 0.0), (S1Bagpiper, 2, 0.0), (N5ThinShell, 9, 0.0), (N1Infantry, 8, 0.0)],
                    route, mirrored, None, false,
                );
            }
        }
        "CE1" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N3ShieldGuard, 4, 0.0), (S6PrismBug, 2, 0.0), (N8Scout, 8, 0.0), (N1Infantry, 10, 0.0)],
                    route, mirrored, None, false,
                );
            }
            for &e in &[0u8, 2u8] {
                spawns.push(ScheduledSpawn {
                    time: 26.0, wave_idx: 2, kind: E3TwinGuard, entrance: e,
                    start_y: FP_ENTRANCE_Y[e as usize], end_y: FP_ENTRANCE_Y[e as usize],
                    y_offset: 0.0, gold_affix: false, carrier_slot: None,
                });
            }
        }
        "CE2" => {
            wave_count = 6;
            for w in 0..6u8 {
                push_wave_units(
                    &mut spawns, (w as f32) * 13.0, w,
                    &[(N12CastIron, 2, 0.0), (S3BroodSac, 2, 0.0), (S4HeatShield, 2, 0.0), (N1Infantry, 12, 0.0)],
                    route, mirrored, None, false,
                );
            }
            let top = mirror_entrance(0, mirrored);
            let bot = mirror_entrance(2, mirrored);
            spawns.push(ScheduledSpawn {
                time: 13.0, wave_idx: 1, kind: E3TwinGuard, entrance: top,
                start_y: FP_ENTRANCE_Y[top as usize], end_y: FP_ENTRANCE_Y[top as usize],
                y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
            spawns.push(ScheduledSpawn {
                time: 39.0, wave_idx: 3, kind: E3TwinGuard, entrance: bot,
                start_y: FP_ENTRANCE_Y[bot as usize], end_y: FP_ENTRANCE_Y[bot as usize],
                y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        "BOSS1" => {
            wave_count = 1;
            spawns.push(ScheduledSpawn {
                time: 0.0, wave_idx: 0, kind: B1RivetCarrier, entrance: 1,
                start_y: 6.0, end_y: 6.0, y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        "BOSS2" => {
            wave_count = 1;
            spawns.push(ScheduledSpawn {
                time: 0.0, wave_idx: 0, kind: B2BellowsBeast, entrance: 1,
                start_y: 6.0, end_y: 6.0, y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
        _ => {
            wave_count = 1;
            spawns.push(ScheduledSpawn {
                time: 0.0, wave_idx: 0, kind: B3DualFurnace, entrance: 1,
                start_y: 6.0, end_y: 6.0, y_offset: 0.0, gold_affix: false, carrier_slot: None,
            });
        }
    }

    // Collect distinct path preview lines (entrance, end_y)
    let mut previews: Vec<(u8, f32)> = Vec::new();
    for s in &spawns {
        if !previews.iter().any(|&(e, ey)| e == s.entrance && (ey - s.end_y).abs() < 0.1) {
            previews.push((s.entrance, s.end_y));
        }
    }

    (wave_count, spawns, previews)
}

fn is_affix_compatible(a: FpAffix, b: FpAffix) -> bool {
    use FpAffix::*;
    if a == b {
        return false;
    }
    let pair = (a, b);
    let rev = (b, a);
    let mutex = [
        (T1Rush, T6DashLine),
        (T1Rush, T10Aftershock),
        (T6DashLine, T10Aftershock),
        (T2ThinShield, T5Relay),
        (T2ThinShield, T9ReArmor),
        (T5Relay, T9ReArmor),
        (T3HeavyRivet, T4Cushion),
        (T7Trailing, T8SpreadOut),
    ];
    !mutex.contains(&pair) && !mutex.contains(&rev)
}

fn draw_affixes(
    rng: &mut Rng64,
    count: usize,
    spawns: &[ScheduledSpawn],
    prev_single: Option<FpAffix>,
) -> Vec<FpAffix> {
    if count == 0 {
        return Vec::new();
    }
    use FpAffix::*;
    use FpEnemyKind::*;
    let has_medic = spawns.iter().any(|s| s.kind == N4MedicBug);
    let has_heavy = spawns.iter().any(|s| enemy_spec(s.kind, 1).is_heavy);
    let has_accel = spawns.iter().any(|s| matches!(s.kind, N8Scout | N11Bannerman | S1Bagpiper));
    let has_thinshell = spawns.iter().any(|s| s.kind == N5ThinShell);

    let allowed = |a: FpAffix| -> bool {
        if has_thinshell && a == T4Cushion {
            return false;
        }
        if has_medic && has_heavy && matches!(a, T1Rush | T6DashLine | T10Aftershock) {
            return false;
        }
        if has_medic && has_accel && a == T3HeavyRivet {
            return false;
        }
        if has_accel && a == T1Rush {
            return false;
        }
        true
    };

    let mut pool: Vec<FpAffix> = FpAffix::ALL.into_iter().filter(|&a| allowed(a)).collect();
    if count == 1 {
        if let Some(prev) = prev_single {
            if pool.len() > 1 {
                pool.retain(|&a| a != prev);
            }
        }
    }
    if pool.is_empty() {
        return vec![T7Trailing];
    }
    let first = pool[rng.gen_range(pool.len())];
    if count == 1 {
        return vec![first];
    }
    let pool2: Vec<FpAffix> = pool
        .into_iter()
        .filter(|&a| is_affix_compatible(first, a))
        .collect();
    if pool2.is_empty() {
        vec![first]
    } else {
        let second = pool2[rng.gen_range(pool2.len())];
        vec![first, second]
    }
}

/// Generate the full 18-battle deterministic campaign for a given match seed per v0.13 Sections 03, 04, and Appendix B.
pub fn generate_campaign(seed: u64) -> Vec<PlannedBattle> {
    let mut rng = Rng64::new(seed);

    // Carrier groups: Battle 1 picks from groups 1..=3; remaining 9 shuffled -> pick 4 for the other 4 drop slots.
    let g1 = (rng.gen_range(3) + 1) as u8;
    let mut rest_groups: Vec<u8> = (1..=10u8).filter(|&g| g != g1).collect();
    rng.shuffle(&mut rest_groups);
    let drop_groups = [g1, rest_groups[0], rest_groups[1], rest_groups[2], rest_groups[3]];

    // Act 2 normal drop slot: Battle 7 or Battle 8 equally likely.
    let act2_normal_drop_battle = if rng.gen_bool() { 7u8 } else { 8u8 };

    // Special material pair order per Act:
    // Act 1 randomly chooses (Oil, Flame) or (Water, Volt); Act 2 gets the other pair; Act 3 random again.
    let act1_oil_first = rng.gen_bool();
    let act3_oil_first = rng.gen_bool();
    let pair = |oil_first: bool| -> (FpSpecialMat, FpSpecialMat) {
        if oil_first {
            (FpSpecialMat::Oil, FpSpecialMat::Flame)
        } else {
            (FpSpecialMat::Water, FpSpecialMat::Volt)
        }
    };
    let (m1a, m1b) = pair(act1_oil_first);
    let (m2a, m2b) = pair(!act1_oil_first);
    let (m3a, m3b) = pair(act3_oil_first);

    // Elite position in each act: battle 3, 4, or 5 within the act (0-based index 2, 3, or 4).
    let elite_pos = [
        2 + rng.gen_range(3),
        2 + rng.gen_range(3),
        2 + rng.gen_range(3),
    ];

    // Pick normal cards per act (no back-to-back same theme)
    let pick_act1_normals = |rng: &mut Rng64| -> Vec<CardDef> {
        let mut pool = vec![ACT1_NORMAL[2].clone(), ACT1_NORMAL[3].clone(), ACT1_NORMAL[4].clone()];
        rng.shuffle(&mut pool);
        vec![ACT1_NORMAL[0].clone(), ACT1_NORMAL[1].clone(), pool[0].clone(), pool[1].clone()]
    };
    let pick_4_no_adj = |rng: &mut Rng64, src: &[CardDef]| -> Vec<CardDef> {
        let mut v: Vec<CardDef> = src.to_vec();
        for _ in 0..20 {
            rng.shuffle(&mut v);
            let four = &v[0..4];
            if four.windows(2).all(|w| w[0].theme != w[1].theme) {
                return four.to_vec();
            }
        }
        v[0..4].to_vec()
    };

    let a1_norms = pick_act1_normals(&mut rng);
    let a2_norms = pick_4_no_adj(&mut rng, ACT2_NORMAL);
    let a3_norms = pick_4_no_adj(&mut rng, ACT3_NORMAL);

    let a1_elite = ACT1_ELITE[rng.gen_range(ACT1_ELITE.len())].clone();
    let a2_elite = ACT2_ELITE[rng.gen_range(ACT2_ELITE.len())].clone();
    let a3_elite = ACT3_ELITE[rng.gen_range(ACT3_ELITE.len())].clone();

    // Act 2: randomly pick 2 of the 4 normal battles to carry 1 affix.
    let mut act2_affix_idxs = [0usize, 1, 2, 3];
    rng.shuffle(&mut act2_affix_idxs);
    let act2_affix_norm = [act2_affix_idxs[0], act2_affix_idxs[1]];

    let mut battles = Vec::with_capacity(18);
    let mut drop_cursor = 0usize;
    let mut prev_single_affix: Option<FpAffix> = None;

    for act_idx in 0..3usize {
        let act = (act_idx + 1) as u8;
        let norms = match act_idx {
            0 => &a1_norms,
            1 => &a2_norms,
            _ => &a3_norms,
        };
        let elite = match act_idx {
            0 => &a1_elite,
            1 => &a2_elite,
            _ => &a3_elite,
        };
        let mut norm_i = 0usize;

        for slot_in_act in 0..6usize {
            let battle_num = (act_idx * 6 + slot_in_act + 1) as u8;
            let (card, norm_ord) = if slot_in_act == 5 {
                (&BOSS_CARDS[act_idx], None)
            } else if slot_in_act == elite_pos[act_idx] {
                (elite, None)
            } else {
                let c = &norms[norm_i];
                let ord = norm_i;
                norm_i += 1;
                (c, Some(ord))
            };

            let mirrored = if card.kind == FpBattleKind::Boss { false } else { rng.gen_bool() };
            let route = card.routes[rng.gen_range(card.routes.len())];
            let (wave_count, mut spawns, path_previews) = build_card_spawns(card, route, mirrored);

            // Affix count
            let affix_cnt = match (act, card.kind) {
                (1, FpBattleKind::Elite) => 1,
                (2, FpBattleKind::Normal) => {
                    if norm_ord.is_some_and(|o| act2_affix_norm.contains(&o)) { 1 } else { 0 }
                }
                (2, FpBattleKind::Elite) => 1,
                (3, FpBattleKind::Normal) => 1,
                (3, FpBattleKind::Elite) => 2,
                _ => 0,
            };
            let affixes = draw_affixes(&mut rng, affix_cnt, &spawns, prev_single_affix);
            if card.kind == FpBattleKind::Boss {
                prev_single_affix = None;
            } else if affixes.len() == 1 {
                prev_single_affix = Some(affixes[0]);
            }

            // Carrier drop assignment
            let has_drop = match card.kind {
                FpBattleKind::Elite => true,
                FpBattleKind::Normal => battle_num == 1 || battle_num == act2_normal_drop_battle,
                FpBattleKind::Boss => false,
            };
            let carrier_group = if has_drop && drop_cursor < drop_groups.len() {
                let g = drop_groups[drop_cursor];
                drop_cursor += 1;
                Some(g)
            } else {
                None
            };

            // Mark carriers on waves 0 and 1 (prefer N1Infantry, else any non-splitting normal; reverse carrier uses earliest col)
            if let Some(group) = carrier_group {
                for member in 0..2u8 {
                    let prefer_earliest = group == 9 && member == 0; // 反向虫选最早一列
                    let wave_candidates: Vec<usize> = spawns
                        .iter()
                        .enumerate()
                        .filter(|(_, s)| {
                            s.wave_idx == member
                                && s.carrier_slot.is_none()
                                && !enemy_spec(s.kind, act).is_elite
                                && !enemy_spec(s.kind, act).is_boss
                                && !enemy_spec(s.kind, act).is_special
                                && s.kind != FpEnemyKind::N6ForkTail
                        })
                        .map(|(i, _)| i)
                        .collect();
                    let infantry: Vec<usize> = wave_candidates
                        .iter()
                        .copied()
                        .filter(|&i| spawns[i].kind == FpEnemyKind::N1Infantry)
                        .collect();
                    let chosen_pool = if !infantry.is_empty() { &infantry } else { &wave_candidates };
                    if let Some(&idx) = if prefer_earliest { chosen_pool.first() } else { chosen_pool.last() } {
                        spawns[idx].carrier_slot = Some((group, member));
                    }
                }
            }

            // Mark gold affix units: earliest 6 normal non-carrier units per wave
            if !affixes.is_empty() {
                let mut per_wave_count = [0u8; 20];
                for s in &mut spawns {
                    let sp = enemy_spec(s.kind, act);
                    if sp.is_elite || sp.is_boss || sp.is_special || s.carrier_slot.is_some() {
                        continue;
                    }
                    let w = (s.wave_idx as usize).min(19);
                    if per_wave_count[w] < 6 {
                        per_wave_count[w] += 1;
                        s.gold_affix = true;
                        if affixes.contains(&FpAffix::T7Trailing) {
                            s.time += 2.0;
                        }
                        if affixes.contains(&FpAffix::T8SpreadOut) {
                            s.y_offset = (s.y_offset * 1.8).clamp(-1.8, 1.8);
                        }
                    }
                }
            }

            // Sort spawns deterministically by (time, entrance, y_offset)
            spawns.sort_by(|a, b| {
                a.time
                    .total_cmp(&b.time)
                    .then_with(|| a.entrance.cmp(&b.entrance))
                    .then_with(|| a.y_offset.total_cmp(&b.y_offset))
            });

            // Summarize enemy counts for intel card
            let mut enemy_summary: Vec<(FpEnemyKind, u16)> = Vec::new();
            for s in &spawns {
                if let Some(entry) = enemy_summary.iter_mut().find(|(k, _)| *k == s.kind) {
                    entry.1 += 1;
                } else {
                    enemy_summary.push((s.kind, 1));
                }
            }

            // Rewards per v0.13 Appendix B
            let (reward_gold, reward_parts, reward_special_mat, elite_mat_choice) = match battle_num {
                18 => (0, 0, None, false),
                6 | 12 => (6, 1, None, false),
                _ if card.kind == FpBattleKind::Elite => (5, 1, None, true),
                1 => (3, 1, Some(m1a), false),
                2 => (3, 1, Some(m1b), false),
                7 => (3, 1, Some(m2a), false),
                8 => (3, 1, Some(m2b), false),
                13 => (3, 1, Some(m3a), false),
                14 => (3, 1, Some(m3b), false),
                _ => (3, 1, None, false),
            };

            let intel = FpEncounterIntel {
                battle_num,
                act,
                kind: card.kind,
                card_code: card.code.to_string(),
                title: card.title.to_string(),
                route,
                mirrored,
                affixes,
                wave_count,
                enemy_summary,
                reward_gold,
                reward_parts,
                reward_special_mat,
                elite_mat_choice,
                carrier_group,
                tip: card.tip.to_string(),
                path_previews,
            };

            battles.push(PlannedBattle { intel, spawns });
        }
    }

    battles
}
