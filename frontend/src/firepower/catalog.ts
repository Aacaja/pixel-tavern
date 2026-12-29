import pool from '../../../crates/protocol/src/firepower_pool.json';

export interface Entry {
  name: string;
  shop: string;
  source: string;
  min: number;
  max: number;
  day: number;
  size: number;
  target: string;
  price: number;
  desc: string[];
}

export const CATALOG: Record<string, Entry> = pool;
// Enemy counts and HP are supplied by the room for the active difficulty.
export const MONSTERS: [name: string, speed: string, breach: string, action: string, tip: string][] = [
  ['工虫', '14–16s', '2', '追上前排，吸引自动火力。', '趁工虫密集时用范围武器。'],
  [
    '铁盾虫',
    '18s',
    '3',
    '3.5 格内就近保护两只非盾同伴，所受直击伤害降低 40%。',
    '冻结铁盾虫可暂停保护。溅射能绕过保护。',
  ],
  [
    '蜜蜂医师',
    '16s',
    '2',
    '每 3 秒治疗 4 格内缺血最多的一名同伴，最多回复 {heal} 点（每位玩家 25 点）。',
    '看绿十字，尽量在下次治疗前击破。',
  ],
  [
    '战鼓虫',
    '15s',
    '2',
    '每 4 秒令 3.75 格内其他同伴提速 50%，持续 2 秒。',
    '留意金环与下一次鼓舞倒计时。',
  ],
  [
    '撞锤虫',
    '约 8.5s',
    '6',
    '距墙 5 格时蓄力 1.5 秒，随后移速翻倍。',
    '浸油拖慢冲锋，接近红线前集中火力。',
  ],
  ['破门牛', '约 26s', '16', '距墙 6 格开始冲锋。冲锋前打掉 30% 生命可破角，撞墙伤害降至 8。剩余生命 ≤30% 时只扣 4。', '第 4 夜 · 尽早启动，冲锋前浸油。'],
  [
    '山背龟',
    '42s',
    '28',
    '初始护甲 60%，每 8 秒恢复 15 个百分点，最高 60%。',
    '第 7 夜 · 多叠几轮毒素或弹丸，别只看第一轮。',
  ],
  [
    '蜂后',
    '40s',
    '32',
    '每 6 秒召两只医师，每只存活医师提供 5% 护甲。半血召两只战鼓虫。',
    '第 10 夜 · 优先击杀医师，削弱蜂后护甲与回复。',
  ],
  [
    '熔岩巨像',
    '≤50s',
    '25 / 2s',
    '70% 生命召两枚核心，各每 3 秒打墙 2 点。40% 生命移速翻倍，护甲降至 15%。抵墙后每 2 秒砸 25，必须击杀。',
    '第 12 夜 · 核心会随巨像一起消失。',
  ],
];

const variants: Record<number, typeof MONSTERS[number]> = {
  5: ['裂蹄兽','30s','16','半血时召两只撞锤虫。','第 4 夜 · 留意冲锋红线，提前切换集火。'],
  6: ['孵化巨龟','42s','28','生命每降 25% 放出三只工虫，共三批。','第 7 夜 · 可用弹射或范围伤害清理工虫。'],
  7: ['战鼓女王','40s','32','每 6 秒召战鼓虫和撞锤虫各一只，半血召两只铁盾虫。','第 10 夜 · 铁盾虫会保护女王，优先击破。'],
  8: ['攻城母舰','50s','25 / 2s','每 6 秒炮击城墙 2 点，生命降至 70% 和 40% 时分别召 2 和 3 只撞锤虫。抵墙后每 2 秒打墙 25。','第 12 夜 · 击毁母舰并清理残余虫群。'],
};
export const monsterInfo = (kind:number, alternate?:boolean) =>
  (alternate && variants[kind]) || MONSTERS[kind];
