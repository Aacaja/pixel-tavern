use serde::{Deserialize, Serialize};

pub const FP_FIELD_W: f32 = 24.0;
pub const FP_FIELD_H: f32 = 12.0;
pub const FP_TICK_DT: f32 = 0.05; // 20 Hz server authoritative step
pub const FP_WALL_MAX_HP: i32 = 100;
pub const FP_MAX_DECK_SLOTS: u8 = 12;
pub const FP_WAREHOUSE_CAP: usize = 4;

/// Fixed turret nozzle Y positions for seats 0..4 (甲, 乙, 丙, 丁).
pub const FP_TURRET_Y: [f32; 4] = [1.5, 4.5, 7.5, 10.5];
/// Three right-side spawn entrance Y positions (上口, 中口, 下口).
pub const FP_ENTRANCE_Y: [f32; 3] = [2.0, 6.0, 10.0];

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum FpSpecialMat {
    Oil,   // 油脂
    Flame, // 炽芯
    Water, // 水囊
    Volt,  // 电核
}

impl FpSpecialMat {
    pub const ALL: [FpSpecialMat; 4] = [
        FpSpecialMat::Oil,
        FpSpecialMat::Flame,
        FpSpecialMat::Water,
        FpSpecialMat::Volt,
    ];

    pub fn name_zh(self) -> &'static str {
        match self {
            FpSpecialMat::Oil => "油脂",
            FpSpecialMat::Flame => "炽芯",
            FpSpecialMat::Water => "水囊",
            FpSpecialMat::Volt => "电核",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum FpEnchant {
    Fire,      // 火焰附魔 (1 Flame + 1 Part)
    Lightning, // 雷电附魔 (1 Volt + 1 Part)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum FpSide {
    Left,
    Right,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum FpShopPref {
    Weapon,
    Device,
}

/// All 27 buildings from v0.13 Appendix C.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[repr(u8)]
pub enum FpBuildingKind {
    // 01..10 Weapons
    MachineGun = 1,       // 01 扫射机枪
    Repeater = 2,         // 02 连弩
    HeavyCannon = 3,      // 03 重炮
    RocketRack = 4,       // 04 火箭架
    ShotgunTower = 5,     // 05 霰弹塔
    Railgun = 6,          // 06 轨道炮
    BoomerangTower = 7,   // 07 回旋刃塔
    HiveMissile = 8,      // 08 蜂巢导弹井
    Gatling = 9,          // 09 加特林
    LaserCutter = 10,     // 10 熔切激光
    // 11..15 Elemental & Battlefield Facilities
    OilCannon = 11,       // 11 油桶炮
    FireCrossbow = 12,    // 12 引火弩
    Sprinkler = 13,       // 13 洒水机
    ArcCoil = 14,         // 14 电弧线圈 (crafted)
    TarSprayer = 15,      // 15 沥青喷射器 (crafted)
    // 16..23 Haste & Charge Devices
    Metronome = 16,       // 16 节拍器
    BallisticCounter = 17,// 17 弹道计数器
    PulseClock = 18,      // 18 脉冲钟
    DriveShaft = 19,      // 19 传动轴
    Preheater = 20,       // 20 预热器
    RewindGear = 21,      // 21 回拨齿轮
    OverclockTurbine = 22,// 22 超频汽轮机
    ReactionRecycler = 23,// 23 反应回收器
    // 24..27 Adjacent Passive Modifiers
    FocusLens = 24,       // 24 聚焦镜
    SideBarrel = 25,      // 25 并排枪管
    WideNozzle = 26,      // 26 扩散喷嘴
    ArmorBreaker = 27,    // 27 破甲锤
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FpBuildingCategory {
    Weapon,
    Element,
    HasteCharge,
    Modifier,
}

#[derive(Debug, Clone, Copy)]
pub struct FpBuildingSpec {
    pub kind: FpBuildingKind,
    pub code: u8,
    pub name: &'static str,
    pub slots: u8,
    pub gold_cost: u16, // 0 if crafted only (14, 15)
    pub craft_mat: Option<(FpSpecialMat, u16, u16)>, // (mat, mat_qty, parts_qty)
    pub base_cd: f32,   // 0.0 if event-driven or passive
    pub category: FpBuildingCategory,
    pub is_shop_weapon: bool, // true -> weapon shelf, false -> device shelf
    pub can_enchant: bool,    // 01..04 only
    pub is_natural_cd_weapon: bool, // eligible for Metronome ends & starter attack check
    pub is_active_cd_building: bool, // eligible for haste / charge (natural cd > 0)
    pub is_direct_projectile_weapon: bool, // eligible for SideBarrel / Scatter / Pierce / Split / Ricochet
    pub is_turret_visual_eligible: bool, // 01..15 weapons & spray facilities
}

impl FpBuildingKind {
    pub const ALL: [FpBuildingKind; 27] = [
        Self::MachineGun,
        Self::Repeater,
        Self::HeavyCannon,
        Self::RocketRack,
        Self::ShotgunTower,
        Self::Railgun,
        Self::BoomerangTower,
        Self::HiveMissile,
        Self::Gatling,
        Self::LaserCutter,
        Self::OilCannon,
        Self::FireCrossbow,
        Self::Sprinkler,
        Self::ArcCoil,
        Self::TarSprayer,
        Self::Metronome,
        Self::BallisticCounter,
        Self::PulseClock,
        Self::DriveShaft,
        Self::Preheater,
        Self::RewindGear,
        Self::OverclockTurbine,
        Self::ReactionRecycler,
        Self::FocusLens,
        Self::SideBarrel,
        Self::WideNozzle,
        Self::ArmorBreaker,
    ];

    pub const SHOP_WEAPONS: [FpBuildingKind; 11] = [
        Self::MachineGun,
        Self::Repeater,
        Self::HeavyCannon,
        Self::RocketRack,
        Self::ShotgunTower,
        Self::Railgun,
        Self::BoomerangTower,
        Self::HiveMissile,
        Self::Gatling,
        Self::LaserCutter,
        Self::FireCrossbow,
    ];

    pub const SHOP_DEVICES: [FpBuildingKind; 14] = [
        Self::OilCannon,
        Self::Sprinkler,
        Self::Metronome,
        Self::BallisticCounter,
        Self::PulseClock,
        Self::DriveShaft,
        Self::Preheater,
        Self::RewindGear,
        Self::OverclockTurbine,
        Self::ReactionRecycler,
        Self::FocusLens,
        Self::SideBarrel,
        Self::WideNozzle,
        Self::ArmorBreaker,
    ];

    pub fn spec(self) -> FpBuildingSpec {
        use FpBuildingCategory::*;
        use FpBuildingKind::*;
        match self {
            MachineGun => FpBuildingSpec {
                kind: self, code: 1, name: "扫射机枪", slots: 2, gold_cost: 4, craft_mat: None,
                base_cd: 3.0, category: Weapon, is_shop_weapon: true, can_enchant: true,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: true, is_turret_visual_eligible: true,
            },
            Repeater => FpBuildingSpec {
                kind: self, code: 2, name: "连弩", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 0.8, category: Weapon, is_shop_weapon: true, can_enchant: true,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: true, is_turret_visual_eligible: true,
            },
            HeavyCannon => FpBuildingSpec {
                kind: self, code: 3, name: "重炮", slots: 2, gold_cost: 5, craft_mat: None,
                base_cd: 4.0, category: Weapon, is_shop_weapon: true, can_enchant: true,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            RocketRack => FpBuildingSpec {
                kind: self, code: 4, name: "火箭架", slots: 2, gold_cost: 5, craft_mat: None,
                base_cd: 1.8, category: Weapon, is_shop_weapon: true, can_enchant: true,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            ShotgunTower => FpBuildingSpec {
                kind: self, code: 5, name: "霰弹塔", slots: 2, gold_cost: 4, craft_mat: None,
                base_cd: 2.4, category: Weapon, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: true, is_turret_visual_eligible: true,
            },
            Railgun => FpBuildingSpec {
                kind: self, code: 6, name: "轨道炮", slots: 3, gold_cost: 7, craft_mat: None,
                base_cd: 5.0, category: Weapon, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            BoomerangTower => FpBuildingSpec {
                kind: self, code: 7, name: "回旋刃塔", slots: 2, gold_cost: 4, craft_mat: None,
                base_cd: 2.8, category: Weapon, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            HiveMissile => FpBuildingSpec {
                kind: self, code: 8, name: "蜂巢导弹井", slots: 2, gold_cost: 5, craft_mat: None,
                base_cd: 0.0, category: Weapon, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            Gatling => FpBuildingSpec {
                kind: self, code: 9, name: "加特林", slots: 2, gold_cost: 5, craft_mat: None,
                base_cd: 0.0, category: Weapon, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: true, is_turret_visual_eligible: true,
            },
            LaserCutter => FpBuildingSpec {
                kind: self, code: 10, name: "熔切激光", slots: 2, gold_cost: 5, craft_mat: None,
                base_cd: 0.5, category: Weapon, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            OilCannon => FpBuildingSpec {
                kind: self, code: 11, name: "油桶炮", slots: 2, gold_cost: 4, craft_mat: None,
                base_cd: 4.0, category: Element, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            FireCrossbow => FpBuildingSpec {
                kind: self, code: 12, name: "引火弩", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 1.5, category: Element, is_shop_weapon: true, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: true, is_turret_visual_eligible: true,
            },
            Sprinkler => FpBuildingSpec {
                kind: self, code: 13, name: "洒水机", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 3.0, category: Element, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            ArcCoil => FpBuildingSpec {
                kind: self, code: 14, name: "电弧线圈", slots: 2, gold_cost: 0,
                craft_mat: Some((FpSpecialMat::Volt, 2, 2)),
                base_cd: 2.0, category: Element, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: true,
            },
            TarSprayer => FpBuildingSpec {
                kind: self, code: 15, name: "沥青喷射器", slots: 2, gold_cost: 0,
                craft_mat: Some((FpSpecialMat::Oil, 2, 2)),
                base_cd: 2.0, category: Element, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: true, is_active_cd_building: true,
                is_direct_projectile_weapon: true, is_turret_visual_eligible: true,
            },
            Metronome => FpBuildingSpec {
                kind: self, code: 16, name: "节拍器", slots: 1, gold_cost: 4, craft_mat: None,
                base_cd: 0.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            BallisticCounter => FpBuildingSpec {
                kind: self, code: 17, name: "弹道计数器", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 0.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            PulseClock => FpBuildingSpec {
                kind: self, code: 18, name: "脉冲钟", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 3.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            DriveShaft => FpBuildingSpec {
                kind: self, code: 19, name: "传动轴", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 0.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            Preheater => FpBuildingSpec {
                kind: self, code: 20, name: "预热器", slots: 1, gold_cost: 2, craft_mat: None,
                base_cd: 0.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            RewindGear => FpBuildingSpec {
                kind: self, code: 21, name: "回拨齿轮", slots: 1, gold_cost: 4, craft_mat: None,
                base_cd: 0.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            OverclockTurbine => FpBuildingSpec {
                kind: self, code: 22, name: "超频汽轮机", slots: 2, gold_cost: 5, craft_mat: None,
                base_cd: 6.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: true,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            ReactionRecycler => FpBuildingSpec {
                kind: self, code: 23, name: "反应回收器", slots: 1, gold_cost: 4, craft_mat: None,
                base_cd: 0.0, category: HasteCharge, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            FocusLens => FpBuildingSpec {
                kind: self, code: 24, name: "聚焦镜", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 0.0, category: Modifier, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            SideBarrel => FpBuildingSpec {
                kind: self, code: 25, name: "并排枪管", slots: 1, gold_cost: 4, craft_mat: None,
                base_cd: 0.0, category: Modifier, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            WideNozzle => FpBuildingSpec {
                kind: self, code: 26, name: "扩散喷嘴", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 0.0, category: Modifier, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
            ArmorBreaker => FpBuildingSpec {
                kind: self, code: 27, name: "破甲锤", slots: 1, gold_cost: 3, craft_mat: None,
                base_cd: 0.0, category: Modifier, is_shop_weapon: false, can_enchant: false,
                is_natural_cd_weapon: false, is_active_cd_building: false,
                is_direct_projectile_weapon: false, is_turret_visual_eligible: false,
            },
        }
    }

    pub fn sell_value(self, is_starter: bool) -> u16 {
        if is_starter {
            return 0;
        }
        let cost = self.spec().gold_cost;
        (cost * 7) / 10
    }
}

/// All 20 modules from v0.13 Appendix D.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[repr(u8)]
pub enum FpModuleKind {
    M01DoubleTap = 1,     // 双发
    M02Scatter = 2,       // 散射
    M03Pierce = 3,        // 穿透
    M04Split = 4,         // 分裂
    M05Lightweight = 5,   // 轻量
    M06ChargeUp = 6,      // 蓄力
    M07Reverse = 7,       // 反向
    M08Extend = 8,        // 延时
    M09WideSpray = 9,     // 广口喷头
    M10HighPressure = 10, // 增压喷头
    M11Ricochet = 11,     // 跳弹
    M12SplitWarhead = 12, // 分导弹头
    M13ResidueNozzle = 13,// 留痕喷头
    M14Stagger = 14,      // 错峰
    M15Gearbox = 15,      // 变速器
    M16JumperWire = 16,   // 跨接线
    M17OneWayBoost = 17,  // 单向强化
    M18MicroDrive = 18,   // 小步传动
    M19QuickLoad = 19,    // 快装
    M20Backflow = 20,     // 回流
}

#[derive(Debug, Clone, Copy)]
pub struct FpModuleSpec {
    pub kind: FpModuleKind,
    pub code: u8,
    pub name: &'static str,
    pub parts_cost: u16,
    pub special_cost: Option<(FpSpecialMat, u16)>,
    pub needs_side: bool,
}

impl FpModuleKind {
    pub const ALL: [FpModuleKind; 20] = [
        Self::M01DoubleTap,
        Self::M02Scatter,
        Self::M03Pierce,
        Self::M04Split,
        Self::M05Lightweight,
        Self::M06ChargeUp,
        Self::M07Reverse,
        Self::M08Extend,
        Self::M09WideSpray,
        Self::M10HighPressure,
        Self::M11Ricochet,
        Self::M12SplitWarhead,
        Self::M13ResidueNozzle,
        Self::M14Stagger,
        Self::M15Gearbox,
        Self::M16JumperWire,
        Self::M17OneWayBoost,
        Self::M18MicroDrive,
        Self::M19QuickLoad,
        Self::M20Backflow,
    ];

    pub fn spec(self) -> FpModuleSpec {
        use FpModuleKind::*;
        use FpSpecialMat::*;
        match self {
            M01DoubleTap => FpModuleSpec { kind: self, code: 1, name: "双发", parts_cost: 5, special_cost: None, needs_side: false },
            M02Scatter => FpModuleSpec { kind: self, code: 2, name: "散射", parts_cost: 4, special_cost: None, needs_side: false },
            M03Pierce => FpModuleSpec { kind: self, code: 3, name: "穿透", parts_cost: 3, special_cost: None, needs_side: false },
            M04Split => FpModuleSpec { kind: self, code: 4, name: "分裂", parts_cost: 4, special_cost: None, needs_side: false },
            M05Lightweight => FpModuleSpec { kind: self, code: 5, name: "轻量", parts_cost: 3, special_cost: None, needs_side: false },
            M06ChargeUp => FpModuleSpec { kind: self, code: 6, name: "蓄力", parts_cost: 3, special_cost: None, needs_side: false },
            M07Reverse => FpModuleSpec { kind: self, code: 7, name: "反向", parts_cost: 2, special_cost: None, needs_side: false },
            M08Extend => FpModuleSpec { kind: self, code: 8, name: "延时", parts_cost: 4, special_cost: None, needs_side: false },
            M09WideSpray => FpModuleSpec { kind: self, code: 9, name: "广口喷头", parts_cost: 1, special_cost: Some((Oil, 1)), needs_side: false },
            M10HighPressure => FpModuleSpec { kind: self, code: 10, name: "增压喷头", parts_cost: 1, special_cost: Some((Water, 1)), needs_side: false },
            M11Ricochet => FpModuleSpec { kind: self, code: 11, name: "跳弹", parts_cost: 3, special_cost: Some((Volt, 1)), needs_side: false },
            M12SplitWarhead => FpModuleSpec { kind: self, code: 12, name: "分导弹头", parts_cost: 3, special_cost: Some((Flame, 1)), needs_side: false },
            M13ResidueNozzle => FpModuleSpec { kind: self, code: 13, name: "留痕喷头", parts_cost: 2, special_cost: Some((Water, 1)), needs_side: false },
            M14Stagger => FpModuleSpec { kind: self, code: 14, name: "错峰", parts_cost: 3, special_cost: Some((Volt, 1)), needs_side: false },
            M15Gearbox => FpModuleSpec { kind: self, code: 15, name: "变速器", parts_cost: 2, special_cost: Some((Volt, 1)), needs_side: false },
            M16JumperWire => FpModuleSpec { kind: self, code: 16, name: "跨接线", parts_cost: 3, special_cost: None, needs_side: true },
            M17OneWayBoost => FpModuleSpec { kind: self, code: 17, name: "单向强化", parts_cost: 2, special_cost: None, needs_side: true },
            M18MicroDrive => FpModuleSpec { kind: self, code: 18, name: "小步传动", parts_cost: 3, special_cost: None, needs_side: false },
            M19QuickLoad => FpModuleSpec { kind: self, code: 19, name: "快装", parts_cost: 3, special_cost: Some((Flame, 1)), needs_side: false },
            M20Backflow => FpModuleSpec { kind: self, code: 20, name: "回流", parts_cost: 2, special_cost: Some((Oil, 1)), needs_side: false },
        }
    }

    /// Exact compatibility table from v0.13 Appendix D.
    pub fn fits_building(self, b: FpBuildingKind) -> bool {
        use FpBuildingKind::*;
        use FpModuleKind::*;
        match self {
            M01DoubleTap | M05Lightweight => matches!(
                b,
                MachineGun | Repeater | HeavyCannon | RocketRack | ShotgunTower | Railgun
                    | BoomerangTower | LaserCutter | FireCrossbow | ArcCoil | TarSprayer
            ),
            M06ChargeUp => matches!(
                b,
                MachineGun | Repeater | HeavyCannon | RocketRack | ShotgunTower | Railgun
                    | BoomerangTower | FireCrossbow | TarSprayer
            ),
            M02Scatter | M03Pierce | M04Split | M11Ricochet => matches!(
                b,
                MachineGun | Repeater | ShotgunTower | Gatling | FireCrossbow | TarSprayer
            ),
            M07Reverse => matches!(
                b,
                BallisticCounter | DriveShaft | Preheater | RewindGear | FocusLens | SideBarrel | WideNozzle
            ),
            M08Extend => matches!(b, Metronome | OverclockTurbine),
            M09WideSpray => matches!(b, OilCannon),
            M10HighPressure => matches!(b, Sprinkler),
            M12SplitWarhead => matches!(b, HeavyCannon | RocketRack | HiveMissile),
            M13ResidueNozzle => matches!(b, OilCannon | Sprinkler),
            M14Stagger => matches!(b, Metronome | PulseClock | DriveShaft | OverclockTurbine),
            M15Gearbox => matches!(b, BallisticCounter | Preheater | RewindGear | ReactionRecycler),
            M16JumperWire => matches!(
                b,
                Metronome | BallisticCounter | PulseClock | DriveShaft | Preheater | RewindGear
                    | ReactionRecycler | FocusLens | SideBarrel | WideNozzle | ArmorBreaker
            ),
            M17OneWayBoost => matches!(b, PulseClock | ReactionRecycler | ArmorBreaker),
            M18MicroDrive => matches!(b, BallisticCounter | DriveShaft | ReactionRecycler),
            M19QuickLoad => matches!(b, HiveMissile | Gatling),
            M20Backflow => matches!(b, OilCannon | FireCrossbow | Sprinkler | ArcCoil | TarSprayer),
        }
    }
}

/// 10 Carrier pairs from v0.13 Appendix B.
pub const FP_CARRIER_GROUPS: [(u8, FpModuleKind, FpModuleKind, &str, &str); 10] = [
    (1, FpModuleKind::M03Pierce, FpModuleKind::M11Ricochet, "钻头兵", "折射虫"),
    (2, FpModuleKind::M02Scatter, FpModuleKind::M04Split, "扇盾兵", "分裂虫"),
    (3, FpModuleKind::M01DoubleTap, FpModuleKind::M05Lightweight, "双生虫", "轻足虫"),
    (4, FpModuleKind::M06ChargeUp, FpModuleKind::M12SplitWarhead, "蓄能甲", "分导甲"),
    (5, FpModuleKind::M09WideSpray, FpModuleKind::M10HighPressure, "油囊虫", "水囊虫"),
    (6, FpModuleKind::M13ResidueNozzle, FpModuleKind::M20Backflow, "余迹虫", "回流虫"),
    (7, FpModuleKind::M14Stagger, FpModuleKind::M08Extend, "脉冲水母", "长鸣水母"),
    (8, FpModuleKind::M15Gearbox, FpModuleKind::M19QuickLoad, "变速虫", "快装虫"),
    (9, FpModuleKind::M07Reverse, FpModuleKind::M16JumperWire, "反向虫", "跨接虫"),
    (10, FpModuleKind::M17OneWayBoost, FpModuleKind::M18MicroDrive, "独角甲", "步进甲"),
];

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[repr(u8)]
pub enum FpEnemyKind {
    // 12 Normal
    N1Infantry = 1,
    N2FastBug = 2,
    N3ShieldGuard = 3,
    N4MedicBug = 4,
    N5ThinShell = 5,
    N6ForkTail = 6,
    N7DrillCar = 7,
    N8Scout = 8,
    N9ShieldWeaver = 9,
    N10Jumper = 10,
    N11Bannerman = 11,
    N12CastIron = 12,
    // 6 Special
    S1Bagpiper = 13,
    S2TowTruck = 14,
    S3BroodSac = 15,
    S4HeatShield = 16,
    S5TrackWheel = 17,
    S6PrismBug = 18,
    // 3 Elite
    E1GuardCaptain = 19,
    E2PaceRunner = 20,
    E3TwinGuard = 21,
    // 3 Boss
    B1RivetCarrier = 22,
    B2BellowsBeast = 23,
    B3DualFurnace = 24,
    // Spawned child unit (N6 ForkTail or Split carrier)
    MiniBug = 25,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[repr(u8)]
pub enum FpAffix {
    T1Rush = 1,
    T2ThinShield = 2,
    T3HeavyRivet = 3,
    T4Cushion = 4,
    T5Relay = 5,
    T6DashLine = 6,
    T7Trailing = 7,
    T8SpreadOut = 8,
    T9ReArmor = 9,
    T10Aftershock = 10,
}

impl FpAffix {
    pub const ALL: [FpAffix; 10] = [
        Self::T1Rush,
        Self::T2ThinShield,
        Self::T3HeavyRivet,
        Self::T4Cushion,
        Self::T5Relay,
        Self::T6DashLine,
        Self::T7Trailing,
        Self::T8SpreadOut,
        Self::T9ReArmor,
        Self::T10Aftershock,
    ];

    pub fn name_zh(self) -> &'static str {
        match self {
            Self::T1Rush => "T1 急行",
            Self::T2ThinShield => "T2 薄盾",
            Self::T3HeavyRivet => "T3 重铆",
            Self::T4Cushion => "T4 软垫",
            Self::T5Relay => "T5 接力",
            Self::T6DashLine => "T6 冲线",
            Self::T7Trailing => "T7 拖尾",
            Self::T8SpreadOut => "T8 散开",
            Self::T9ReArmor => "T9 回甲",
            Self::T10Aftershock => "T10 余震",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum FpRoutePattern {
    Converge,   // 双翼合流
    Parallel,   // 三股平推
    Cross,      // 交叉换位
    Split,      // 中路分流
    Column,     // 单口纵队
    Alternate,  // 交替直行
    BossCenter, // 首领中线
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum FpStage {
    StarterPick,
    Prep,
    Battle,
    BattleReport,
    Intermission,
    Victory,
    Defeat,
    Abandoned,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum FpBattleKind {
    Normal,
    Elite,
    Boss,
}

/// Owned module item in a player's bag or equipped on a building.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpModuleItem {
    pub id: u32,
    pub kind: FpModuleKind,
    pub dropped: bool, // dropped modules dismantle into 1 part; crafted give 0
    #[serde(default)]
    pub side: Option<FpSide>, // used by M16 / M17
}

/// Owned building instance placed on the deck or stored in the warehouse.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpBuildingInst {
    pub id: u32,
    pub kind: FpBuildingKind,
    pub is_starter: bool,
    #[serde(default)]
    pub module: Option<FpModuleItem>,
    #[serde(default)]
    pub enchant: Option<FpEnchant>,
    /// Starting 0-based grid slot if placed on the deck (None when in warehouse).
    #[serde(default)]
    pub slot_pos: Option<u8>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpShopOffer {
    pub kind: FpBuildingKind,
    pub bought: bool,
    pub locked: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct FpMaterials {
    pub parts: u16,
    pub oil: u16,
    pub flame: u16,
    pub water: u16,
    pub volt: u16,
}

impl FpMaterials {
    pub fn get(&self, m: FpSpecialMat) -> u16 {
        match m {
            FpSpecialMat::Oil => self.oil,
            FpSpecialMat::Flame => self.flame,
            FpSpecialMat::Water => self.water,
            FpSpecialMat::Volt => self.volt,
        }
    }

    pub fn get_mut(&mut self, m: FpSpecialMat) -> &mut u16 {
        match m {
            FpSpecialMat::Oil => &mut self.oil,
            FpSpecialMat::Flame => &mut self.flame,
            FpSpecialMat::Water => &mut self.water,
            FpSpecialMat::Volt => &mut self.volt,
        }
    }

    pub fn add(&mut self, m: FpSpecialMat, qty: u16) {
        *self.get_mut(m) = self.get(m).saturating_add(qty);
    }
}

/// Public summary of one of the 4 turret seats (甲乙丙丁).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpSeatView {
    pub seat_idx: u8,
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub online: bool,
    pub is_bot: bool,
    pub ready: bool,
    pub starter_picked: bool,
    pub deck_capacity: u8,
    pub deck_used: u8,
    pub deck: Vec<FpBuildingInst>,
    pub provided_elements: Vec<String>,
    pub damage_dealt: u32,
    pub shield_damage: u32,
    pub control_secs: f32,
    pub reactions_provided: u32,
    pub reactions_triggered: u32,
    /// Only populated for the viewing player (None for other seats).
    #[serde(default)]
    pub gold: Option<u16>,
    #[serde(default)]
    pub materials: Option<FpMaterials>,
    #[serde(default)]
    pub warehouse: Vec<FpBuildingInst>,
    #[serde(default)]
    pub module_bag: Vec<FpModuleItem>,
    #[serde(default)]
    pub shop: Vec<FpShopOffer>,
    #[serde(default)]
    pub shop_pref: Option<FpShopPref>,
    #[serde(default)]
    pub rerolled_this_round: bool,
    #[serde(default)]
    pub bought_slots_total: u8,
    #[serde(default)]
    pub next_slot_cost: Option<u16>,
    #[serde(default)]
    pub extend_used_this_act: bool,
    #[serde(default)]
    pub pending_elite_mat_pick: bool,
    #[serde(default)]
    pub can_undo: bool,
    #[serde(default)]
    pub legal_deck: bool,
    #[serde(default)]
    pub deck_warnings: Vec<String>,
}

/// Intel card for the current or upcoming battle.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpEncounterIntel {
    pub battle_num: u8, // 1..=18
    pub act: u8,        // 1..=3
    pub kind: FpBattleKind,
    pub card_code: String,
    pub title: String,
    pub route: FpRoutePattern,
    pub mirrored: bool,
    pub affixes: Vec<FpAffix>,
    pub wave_count: u8,
    pub enemy_summary: Vec<(FpEnemyKind, u16)>,
    pub reward_gold: u16,
    pub reward_parts: u16,
    pub reward_special_mat: Option<FpSpecialMat>,
    pub elite_mat_choice: bool,
    pub carrier_group: Option<u8>,
    pub tip: String,
    /// Preview paths for the prep screen: list of (entrance_idx, end_y) pairs.
    #[serde(default)]
    pub path_previews: Vec<(u8, f32)>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpKeyMoment {
    pub kind: String, // "leak" | "chain" | "haste"
    pub title: String,
    pub detail: String,
    pub battle_num: u8,
    pub time_secs: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpBattleSummary {
    pub battle_num: u8,
    pub victory: bool,
    pub wall_hp_after: i32,
    pub leaks_total: u32,
    pub wall_damage_taken: i32,
    pub duration_secs: f32,
    pub notes: Vec<String>,
    pub dropped_module: Option<FpModuleKind>,
}

/// Authoritative low-frequency view embedded in RoomSnapshot.game_view.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FirepowerView {
    pub seed: u64,
    pub stage: FpStage,
    pub act: u8,         // 1..=3
    pub battle_num: u8,  // 1..=18
    pub wall_hp: i32,
    pub wall_max_hp: i32,
    pub phase_secs_left: f32,
    pub lock_countdown: Option<f32>,
    pub paused: bool,
    pub pause_secs_left: f32,
    pub pause_used_this_act: bool,
    pub abandon_vote_secs: Option<f32>,
    pub abandon_yes_count: u8,
    pub abandon_needed: u8,
    pub my_seat_idx: Option<u8>,
    pub seats: Vec<FpSeatView>,
    pub current_intel: FpEncounterIntel,
    pub next_intel_brief: Option<String>,
    pub act_boss_brief: String,
    pub last_report: Option<FpBattleSummary>,
    pub key_moments: Vec<FpKeyMoment>,
    pub total_battle_secs: f32,
    pub total_prep_secs: f32,
    pub event_seq: u64,
    pub banner_text: String,
}

// ============================================================================
// High-Frequency 20Hz Real-Time Battle Frame (sent ONLY to Firepower table)
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpEnemySnap {
    pub id: u32,
    pub kind: FpEnemyKind,
    pub x: f32,
    pub y: f32,
    pub r: f32,
    pub hp: f32,
    pub max_hp: f32,
    pub shield: f32,
    pub armor: u8,
    /// Bitflags: 1=oil, 2=burn, 4=wet, 8=gold_affix, 16=carrier, 32=telegraphing, 64=boss_rage
    pub flags: u16,
    #[serde(default)]
    pub carrier_mod: Option<u8>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpProjSnap {
    pub id: u32,
    /// 0=bullet, 1=arrow, 2=cannon, 3=rocket, 4=boomerang, 5=oil_lob, 6=missile, 7=shard, 8=tar
    pub kind: u8,
    pub seat: u8,
    pub x: f32,
    pub y: f32,
    pub vx: f32,
    pub vy: f32,
    /// Optional target circle for lobbed projectiles (cannon/oil)
    #[serde(default)]
    pub tx: f32,
    #[serde(default)]
    pub ty: f32,
    #[serde(default)]
    pub r: f32,
    /// 0=none, 1=fire, 2=lightning, 3=oil, 4=wet
    #[serde(default)]
    pub elem: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpFxEvent {
    /// 0=railgun_beam, 1=laser_beam, 2=sprinkler_cone, 3=arc_chain, 4=deflagrate_main,
    /// 5=deflagrate_sub, 6=cannon_boom, 7=oil_splash, 8=missile_boom, 9=wall_hit,
    /// 10=wind_push, 11=boss_door, 12=carrier_drop, 13=damage_num, 14=residue_zone
    pub kind: u8,
    pub seat: u8,
    pub x1: f32,
    pub y1: f32,
    pub x2: f32,
    pub y2: f32,
    pub val: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpTurretRuntime {
    pub seat: u8,
    pub aim_angle: f32,
    pub manual: bool,
    pub aim_x: f32,
    pub aim_y: f32,
    /// Per-building runtime status matching seat.deck order: (cd_ratio 0..1, haste_secs, counter_val, queued_triggers)
    pub b_state: Vec<(f32, f32, u16, u16)>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FpBattleFrame {
    pub tick: u32,
    pub time_secs: f32,
    pub wall_hp: i32,
    pub paused: bool,
    pub waves_spawned: u8,
    pub waves_total: u8,
    pub remaining_to_spawn: u16,
    /// Next wave entrance warning flags (bit 0=top, 1=mid, 2=bot)
    pub entrance_warn: u8,
    pub boss_hp: Option<(f32, f32, f32)>, // (hp, max_hp, eta_wall_secs)
    pub turrets: Vec<FpTurretRuntime>,
    pub enemies: Vec<FpEnemySnap>,
    pub projs: Vec<FpProjSnap>,
    pub fx: Vec<FpFxEvent>,
}

// ============================================================================
// Actions from Client -> Server (low-frequency game actions)
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum FpAction {
    /// Pick starter weapon in StarterPick stage (MachineGun, Repeater, or HeavyCannon).
    PickStarter { kind: FpBuildingKind },
    /// Pick elite reward special material after an Elite battle.
    PickEliteMat { mat: FpSpecialMat },
    /// Shop preference for next refresh.
    SetShopPref { pref: FpShopPref },
    /// Buy offer index 0..4 from personal shop.
    BuyOffer { idx: usize },
    /// Toggle lock on offer index 0..4 (max 1 locked).
    ToggleLockOffer { idx: usize },
    /// Spend 1 gold to reroll offer index 0..4 (once per round).
    RerollOffer { idx: usize },
    /// Buy 1 extra deck slot (5/7/9/11 gold, capped by act).
    BuyDeckSlot,
    /// Place a warehouse building onto the deck at `slot_pos` (or append if None).
    DeployBuilding { building_id: u32, slot_pos: Option<u8> },
    /// Move a deck building to a new 0-based `slot_pos` (shifts/reorders cleanly).
    MoveBuilding { building_id: u32, slot_pos: u8 },
    /// Move a deck building back into the warehouse.
    StoreBuilding { building_id: u32 },
    /// Sell an owned building (70% gold, 0 for starter; crafted returns 1 special mat).
    SellBuilding { building_id: u32 },
    /// Craft a module and optionally equip directly onto `target_building_id`.
    CraftModule {
        kind: FpModuleKind,
        #[serde(default)]
        target_building_id: Option<u32>,
        #[serde(default)]
        side: Option<FpSide>,
    },
    /// Craft a special tower (14 ArcCoil or 15 TarSprayer).
    CraftBuilding { kind: FpBuildingKind },
    /// Craft Fire or Lightning enchant onto a 01..04 building.
    CraftEnchant {
        enchant: FpEnchant,
        target_building_id: u32,
    },
    /// Dismantle 1 special material into 1 part.
    DismantleMat { mat: FpSpecialMat },
    /// Equip a module from personal bag onto a building (old module returns to bag).
    EquipModule {
        module_id: u32,
        building_id: u32,
        #[serde(default)]
        side: Option<FpSide>,
    },
    /// Unequip module from a building back to personal bag (free).
    UnequipModule { building_id: u32 },
    /// Set direction side for M16/M17 already equipped on a building.
    SetModuleSide { building_id: u32, side: FpSide },
    /// Destroy an unequipped module in bag (dropped -> +1 part; crafted -> 0).
    DismantleModule { module_id: u32 },
    /// Undo last prep action (locked after reroll).
    Undo,
    /// Toggle ready for next battle / intermission.
    SetReady { ready: bool },
    /// Request +15s prep extension (once per act per player).
    ExtendPrep,
    /// Pause or resume the match (once per act, 60s shared).
    TogglePause,
    /// Propose or vote yes to abandon the match.
    VoteAbandon,
    /// Start next battle immediately from BattleReport or advance.
    ContinueReport,
}
