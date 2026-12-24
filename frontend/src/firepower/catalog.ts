// Complete v0.13 Firepower Overload static catalog (27 buildings, 20 modules, 24 enemies, 10 affixes, 10 carriers)

export interface BuildingMeta {
  kind: string;
  code: number;
  name: string;
  slots: number;
  gold: number;
  craftText?: string;
  baseCd: number;
  cat: 'weapon' | 'element' | 'haste' | 'modifier';
  canEnchant: boolean;
  isVisualTurret: boolean;
  color: string;
  shortDesc: string;
  dirHint?: string;
}

export interface ModuleMeta {
  kind: string;
  code: number;
  name: string;
  parts: number;
  special?: 'Oil' | 'Flame' | 'Water' | 'Volt';
  specialQty?: number;
  needsSide?: boolean;
  fitsCodes: number[];
  shortDesc: string;
}

export const SEAT_COLORS = ['#4be8a8', '#f5b942', '#5cc2ff', '#e879d2'];
export const SEAT_LABELS = ['甲', '乙', '丙', '丁'];
export const TURRET_Y = [1.5, 4.5, 7.5, 10.5];
export const ENTRANCE_Y = [2.0, 6.0, 10.0];

export const SPECIAL_MAT_META: Record<string, { name: string; color: string; short: string }> = {
  Oil: { name: '油脂', color: '#e5a43b', short: '油' },
  Flame: { name: '炽芯', color: '#ff6d3b', short: '火' },
  Water: { name: '水囊', color: '#45caff', short: '水' },
  Volt: { name: '电核', color: '#a8d8ff', short: '电' },
};

export const BUILDINGS: BuildingMeta[] = [
  { kind: 'MachineGun', code: 1, name: '扫射机枪', slots: 2, gold: 4, baseCd: 3.0, cat: 'weapon', canEnchant: true, isVisualTurret: true, color: '#4be8a8', shortDesc: '3s 连续射出 6 发（6伤/发），整轮算 1 次发动。' },
  { kind: 'Repeater', code: 2, name: '连弩', slots: 1, gold: 3, baseCd: 0.8, cat: 'weapon', canEnchant: true, isVisualTurret: true, color: '#78e6d0', shortDesc: '0.8s 射 1 箭（9伤），高频拦截前排快虫。' },
  { kind: 'HeavyCannon', code: 3, name: '重炮', slots: 2, gold: 5, baseCd: 4.0, cat: 'weapon', canEnchant: true, isVisualTurret: true, color: '#f5b942', shortDesc: '4s 抛射（0.65s落地），中心60伤 / 外圈24溅射。' },
  { kind: 'RocketRack', code: 4, name: '火箭架', slots: 2, gold: 5, baseCd: 1.8, cat: 'weapon', canEnchant: true, isVisualTurret: true, color: '#e879d2', shortDesc: '1.8s 发射 2 枚追踪火箭（12伤/枚），失锁可改追一次。' },
  { kind: 'ShotgunTower', code: 5, name: '霰弹塔', slots: 2, gold: 4, baseCd: 2.4, cat: 'weapon', canEnchant: false, isVisualTurret: true, color: '#ffa95c', shortDesc: '2.4s 扇形齐射 7 枚弹丸（5伤/枚），近距离多发命中。' },
  { kind: 'Railgun', code: 6, name: '轨道炮', slots: 3, gold: 7, baseCd: 5.0, cat: 'weapon', canEnchant: false, isVisualTurret: true, color: '#5cc2ff', shortDesc: '5s 直线贯穿最多 6 名敌人，每名 65 伤。' },
  { kind: 'BoomerangTower', code: 7, name: '回旋刃塔', slots: 2, gold: 4, baseCd: 2.8, cat: 'weapon', canEnchant: false, isVisualTurret: true, color: '#a5f06b', shortDesc: '2.8s 抛刃至边界折返，去回各 18 伤。' },
  { kind: 'HiveMissile', code: 8, name: '蜂巢导弹井', slots: 2, gold: 5, baseCd: 0, cat: 'weapon', canEnchant: false, isVisualTurret: true, color: '#ff7070', shortDesc: '本栏其他建筑每累计直击 12 次，发 1 枚范围 32 伤导弹。' },
  { kind: 'Gatling', code: 9, name: '加特林', slots: 2, gold: 5, baseCd: 0, cat: 'weapon', canEnchant: false, isVisualTurret: true, color: '#ffd966', shortDesc: '本栏任一建筑有效加速即射 1 发(12伤)，每 6 次额外扫 6 发。' },
  { kind: 'LaserCutter', code: 10, name: '熔切激光', slots: 2, gold: 5, baseCd: 0.5, cat: 'weapon', canEnchant: false, isVisualTurret: true, color: '#ff5277', shortDesc: '0.5s 瞬时 5 伤，连打同一目标每次 +1 伤（最高+10）。' },

  { kind: 'OilCannon', code: 11, name: '油桶炮', slots: 2, gold: 4, baseCd: 4.0, cat: 'element', canEnchant: false, isVisualTurret: true, color: '#e5a43b', shortDesc: '4s 抛射 2.5 格浸油 6s（减速30%），遇火爆燃。' },
  { kind: 'FireCrossbow', code: 12, name: '引火弩', slots: 1, gold: 3, baseCd: 1.5, cat: 'element', canEnchant: false, isVisualTurret: true, color: '#ff6d3b', shortDesc: '1.5s 优先打浸油目标（8伤+燃烧3s），触发油火爆燃。' },
  { kind: 'Sprinkler', code: 13, name: '洒水机', slots: 1, gold: 3, baseCd: 3.0, cat: 'element', canEnchant: false, isVisualTurret: true, color: '#45caff', shortDesc: '3s 喷湿窄带最多 6 敌（5s，直击+10%），配雷导电。' },
  { kind: 'ArcCoil', code: 14, name: '电弧线圈', slots: 2, gold: 0, craftText: '电核×2 + 零件×2', baseCd: 2.0, cat: 'element', canEnchant: false, isVisualTurret: true, color: '#9ee7ff', shortDesc: '2s 优先电击潮湿目标（18伤）并触发 3 目标导电弹跳。' },
  { kind: 'TarSprayer', code: 15, name: '沥青喷射器', slots: 2, gold: 0, craftText: '油脂×2 + 零件×2', baseCd: 2.0, cat: 'element', canEnchant: false, isVisualTurret: true, color: '#d49a38', shortDesc: '2s 直射前排 10 伤并浸油 6s，适合高频反复补油。' },

  { kind: 'Metronome', code: 16, name: '节拍器', slots: 1, gold: 4, baseCd: 0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '← →', shortDesc: '左右均为自然冷却武器时，一侧发动给另一侧 1s 加速。' },
  { kind: 'BallisticCounter', code: 17, name: '弹道计数器', slots: 1, gold: 3, baseCd: 0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '左→右', shortDesc: '左侧每发射 12 枚主弹，给右侧主动建筑充能 0.6s。' },
  { kind: 'PulseClock', code: 18, name: '脉冲钟', slots: 1, gold: 3, baseCd: 3.0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '← →', shortDesc: '每 3s 同时给左右两侧各一座主动建筑 0.6s 加速。' },
  { kind: 'DriveShaft', code: 19, name: '传动轴', slots: 1, gold: 3, baseCd: 0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '左→右', shortDesc: '左侧每发动 4 次，给右侧主动建筑 1.2s 加速。' },
  { kind: 'Preheater', code: 20, name: '预热器', slots: 1, gold: 2, baseCd: 0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '→右', shortDesc: '开战及连续 3s 无敌时，给右侧充能 50% 基础冷却。' },
  { kind: 'RewindGear', code: 21, name: '回拨齿轮', slots: 1, gold: 4, baseCd: 0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '左←右', shortDesc: '右侧基础冷却≥3s 的建筑发动时，给左侧充能 0.8s。' },
  { kind: 'OverclockTurbine', code: 22, name: '超频汽轮机', slots: 2, gold: 5, baseCd: 6.0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#7ea8ff', dirHint: '全栏', shortDesc: '每 6s 给本栏其余所有主动建筑各 0.8s 加速。' },
  { kind: 'ReactionRecycler', code: 23, name: '反应回收器', slots: 1, gold: 4, baseCd: 0, cat: 'haste', canEnchant: false, isVisualTurret: false, color: '#6b9cff', dirHint: '← →', shortDesc: '本人参与 4 次爆燃/导电后，给左右主动建筑各充能 0.8s。' },

  { kind: 'FocusLens', code: 24, name: '聚焦镜', slots: 1, gold: 3, baseCd: 0, cat: 'modifier', canEnchant: false, isVisualTurret: false, color: '#c88cff', dirHint: '←左', shortDesc: '左侧武器自动锁最高血且直击 +35%（手动需打中标记目标）。' },
  { kind: 'SideBarrel', code: 25, name: '并排枪管', slots: 1, gold: 4, baseCd: 0, cat: 'modifier', canEnchant: false, isVisualTurret: false, color: '#c88cff', dirHint: '→右', shortDesc: '右侧直射武器每轮多 1 枚中线主弹，单发伤害 ×0.85。' },
  { kind: 'WideNozzle', code: 26, name: '扩散喷嘴', slots: 1, gold: 3, baseCd: 0, cat: 'modifier', canEnchant: false, isVisualTurret: false, color: '#c88cff', dirHint: '←左', shortDesc: '左侧圆形落点半径或洒水宽度提升 30%（03/08/11/13）。' },
  { kind: 'ArmorBreaker', code: 27, name: '破甲锤', slots: 1, gold: 3, baseCd: 0, cat: 'modifier', canEnchant: false, isVisualTurret: false, color: '#c88cff', dirHint: '← →', shortDesc: '左右相邻武器直击忽略 2 点固定护甲（最低至 0）。' },
];

export const BUILDING_BY_KIND: Record<string, BuildingMeta> = Object.fromEntries(
  BUILDINGS.map((b) => [b.kind, b]),
);

export const MODULES: ModuleMeta[] = [
  { kind: 'M01DoubleTap', code: 1, name: '双发', parts: 5, fitsCodes: [1,2,3,4,5,6,7,10,12,14,15], shortDesc: '发动 0.2s 后再独立发动一次，两轮伤害 ×0.65，均可打节拍。' },
  { kind: 'M02Scatter', code: 2, name: '散射', parts: 4, fitsCodes: [1,2,5,9,12,15], shortDesc: '每发直射变为 -9°/0°/+9° 三发主弹，每发 ×0.48。' },
  { kind: 'M03Pierce', code: 3, name: '穿透', parts: 3, fitsCodes: [1,2,5,9,12,15], shortDesc: '单发主弹最多穿透 3 个目标（100% / 70% / 49%）。' },
  { kind: 'M04Split', code: 4, name: '分裂', parts: 4, fitsCodes: [1,2,5,9,12,15], shortDesc: '首击向 2 格内另两名敌人各射 1 枚 35% 绕甲碎片。' },
  { kind: 'M05Lightweight', code: 5, name: '轻量', parts: 3, fitsCodes: [1,2,3,4,5,6,7,10,12,14,15], shortDesc: '自然冷却 ×0.8，基础伤害 ×0.85，高频触发邻居。' },
  { kind: 'M06ChargeUp', code: 6, name: '蓄力', parts: 3, fitsCodes: [1,2,3,4,5,6,7,12,15], shortDesc: '自然冷却 ×1.6，主弹与原生范围伤害 ×1.9。' },
  { kind: 'M07Reverse', code: 7, name: '反向', parts: 2, fitsCodes: [17,19,20,21,24,25,26], shortDesc: '交换单向装置的左/右生效方向。' },
  { kind: 'M08Extend', code: 8, name: '延时', parts: 4, fitsCodes: [16,22], shortDesc: '节拍器/汽轮机每次提供的加速时长 +25%。' },
  { kind: 'M09WideSpray', code: 9, name: '广口喷头', parts: 1, special: 'Oil', specialQty: 1, fitsCodes: [11], shortDesc: '油桶炮浸油半径 +0.5 格（2.5→3.0 格）。' },
  { kind: 'M10HighPressure', code: 10, name: '增压喷头', parts: 1, special: 'Water', specialQty: 1, fitsCodes: [13], shortDesc: '洒水机每轮最多喷湿 9 名敌人（原 6 名）。' },
  { kind: 'M11Ricochet', code: 11, name: '跳弹', parts: 3, special: 'Volt', specialQty: 1, fitsCodes: [1,2,5,9,12,15], shortDesc: '首击后弹射 3 格内另一敌，第二击 55% 直击带元素。' },
  { kind: 'M12SplitWarhead', code: 12, name: '分导弹头', parts: 3, special: 'Flame', specialQty: 1, fitsCodes: [3,4,8], shortDesc: '每发分为 2 枚主弹锁不同目标，各 60% 伤害。' },
  { kind: 'M13ResidueNozzle', code: 13, name: '留痕喷头', parts: 2, special: 'Water', specialQty: 1, fitsCodes: [11,13], shortDesc: '喷洒区残留 2s，最多再给 4 名新入场敌人挂状态。' },
  { kind: 'M14Stagger', code: 14, name: '错峰', parts: 3, special: 'Volt', specialQty: 1, fitsCodes: [16,18,19,22], shortDesc: '一次加速拆成 2 段（间隔 0.4s），可触发加特林两次。' },
  { kind: 'M15Gearbox', code: 15, name: '变速器', parts: 2, special: 'Volt', specialQty: 1, fitsCodes: [17,20,21,23], shortDesc: '将充能改为等时长加速，可驱动加特林。' },
  { kind: 'M16JumperWire', code: 16, name: '跨接线', parts: 3, needsSide: true, fitsCodes: [16,17,18,19,20,21,23,24,25,26,27], shortDesc: '跳过指定一侧紧邻的 1 座建筑，改接再下一座。' },
  { kind: 'M17OneWayBoost', code: 17, name: '单向强化', parts: 2, needsSide: true, fitsCodes: [18,23,27], shortDesc: '仅强化选定一侧（脉冲1s / 回收1.3s / 破甲3），另侧失效。' },
  { kind: 'M18MicroDrive', code: 18, name: '小步传动', parts: 3, fitsCodes: [17,19,23], shortDesc: '门槛减半且单次效果减半，更早高频触发。' },
  { kind: 'M19QuickLoad', code: 19, name: '快装', parts: 3, special: 'Flame', specialQty: 1, fitsCodes: [8,9], shortDesc: '导弹井 6 命中发 16 伤弹；加特林每 3 次加速额外扫 3 发。' },
  { kind: 'M20Backflow', code: 20, name: '回流', parts: 2, special: 'Oil', specialQty: 1, fitsCodes: [11,12,13,14,15], shortDesc: '本塔直接参与爆燃/导电后给自己充能 0.5s（每塔每秒1次）。' },
];

export const MODULE_BY_KIND: Record<string, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.kind, m]),
);

export const MODULE_BY_CODE: Record<number, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.code, m]),
);

export const AFFIX_NAMES: Record<string, { label: string; desc: string }> = {
  T1Rush: { label: 'T1 急行', desc: '进场第 2s 加速 30% 持续 2s' },
  T2ThinShield: { label: 'T2 薄盾', desc: '进场带 10 护盾持续 3s' },
  T3HeavyRivet: { label: 'T3 重铆', desc: '直击护甲 +2（最高 5）' },
  T4Cushion: { label: 'T4 软垫', desc: '首次直击伤害上限 10' },
  T5Relay: { label: 'T5 接力', desc: '死亡给 2 格内友军 8 盾 2s' },
  T6DashLine: { label: 'T6 冲线', desc: 'x=8 蓄势 1s 冲刺 1.5 格' },
  T7Trailing: { label: 'T7 拖尾', desc: '金边单位晚 2s 进场' },
  T8SpreadOut: { label: 'T8 散开', desc: '纵向队形偏移 ×1.8' },
  T9ReArmor: { label: 'T9 回甲', desc: '首次半血获 12 盾 3s' },
  T10Aftershock: { label: 'T10 余震', desc: '首击停 0.6s 后 1.35× 加速 1.5s' },
};

export const ENEMY_META: Record<string, { name: string; color: string; accent: string; shape: 'std' | 'fast' | 'heavy' | 'medic' | 'special' | 'elite' | 'boss' }> = {
  N1Infantry: { name: '步兵', color: '#e27456', accent: '#ffd3b5', shape: 'std' },
  N2FastBug: { name: '快虫', color: '#ff964f', accent: '#fff0a8', shape: 'fast' },
  N3ShieldGuard: { name: '盾卫', color: '#7b93b0', accent: '#d8e9ff', shape: 'heavy' },
  N4MedicBug: { name: '修复虫', color: '#5be08a', accent: '#ffffff', shape: 'medic' },
  N5ThinShell: { name: '薄壳虫', color: '#d8b44c', accent: '#fff3b8', shape: 'std' },
  N6ForkTail: { name: '叉尾虫', color: '#d65f95', accent: '#ffc2df', shape: 'fast' },
  N7DrillCar: { name: '钻车', color: '#a8835b', accent: '#ffe199', shape: 'heavy' },
  N8Scout: { name: '斥候', color: '#ffb84d', accent: '#ff4747', shape: 'fast' },
  N9ShieldWeaver: { name: '织盾虫', color: '#61b8ff', accent: '#d9f4ff', shape: 'medic' },
  N10Jumper: { name: '跃虫', color: '#b7eb4b', accent: '#f3ffba', shape: 'fast' },
  N11Bannerman: { name: '扛旗兵', color: '#f25c54', accent: '#ffe066', shape: 'std' },
  N12CastIron: { name: '铸铁车', color: '#5c6675', accent: '#ff9955', shape: 'heavy' },
  S1Bagpiper: { name: '风笛手', color: '#ff9e4a', accent: '#fff2a6', shape: 'special' },
  S2TowTruck: { name: '牵引车', color: '#8d7f6e', accent: '#f5cb5c', shape: 'heavy' },
  S3BroodSac: { name: '孵化囊', color: '#b85fe0', accent: '#f5b8ff', shape: 'special' },
  S4HeatShield: { name: '隔热伞', color: '#5ea7b8', accent: '#d9faff', shape: 'special' },
  S5TrackWheel: { name: '变轨轮', color: '#e877a8', accent: '#ffdbec', shape: 'special' },
  S6PrismBug: { name: '镜灯虫', color: '#78e2ff', accent: '#ffffff', shape: 'special' },
  E1GuardCaptain: { name: '护卫长', color: '#5482c9', accent: '#ffe078', shape: 'elite' },
  E2PaceRunner: { name: '领跑者', color: '#e67e22', accent: '#fff08a', shape: 'elite' },
  E3TwinGuard: { name: '双卫', color: '#9b64e8', accent: '#ffe57f', shape: 'elite' },
  B1RivetCarrier: { name: '铆钉母车', color: '#c44536', accent: '#ffd166', shape: 'boss' },
  B2BellowsBeast: { name: '风箱巨兽', color: '#d96b27', accent: '#ffea8a', shape: 'boss' },
  B3DualFurnace: { name: '双轨熔炉', color: '#b8293d', accent: '#ff8a5b', shape: 'boss' },
  MiniBug: { name: '幼体', color: '#f08db8', accent: '#ffe0ee', shape: 'fast' },
};

export const CARRIER_NAMES: Record<number, [string, string, string, string]> = {
  1: ['钻头兵', '折射虫', 'M03 穿透', 'M11 跳弹'],
  2: ['扇盾兵', '分裂虫', 'M02 散射', 'M04 分裂'],
  3: ['双生虫', '轻足虫', 'M01 双发', 'M05 轻量'],
  4: ['蓄能甲', '分导甲', 'M06 蓄力', 'M12 分导弹头'],
  5: ['油囊虫', '水囊虫', 'M09 广口喷头', 'M10 增压喷头'],
  6: ['余迹虫', '回流虫', 'M13 留痕喷头', 'M20 回流'],
  7: ['脉冲水母', '长鸣水母', 'M14 错峰', 'M08 延时'],
  8: ['变速虫', '快装虫', 'M15 变速器', 'M19 快装'],
  9: ['反向虫', '跨接虫', 'M07 反向', 'M16 跨接线'],
  10: ['独角甲', '步进甲', 'M17 单向强化', 'M18 小步传动'],
};

export const ROUTE_NAMES: Record<string, string> = {
  Converge: '双翼合流',
  Parallel: '三股平推',
  Cross: '交叉换位',
  Split: '中路分流',
  Column: '单口纵队',
  Alternate: '交替直行',
  BossCenter: '首领中线',
};

export function evalPathY(x: number, startY: number, endY: number): number {
  const u = Math.max(0, Math.min(1, (20 - x) / 12));
  const smooth = u * u * (3 - 2 * u);
  return startY + (endY - startY) * smooth;
}
