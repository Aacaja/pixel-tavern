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
  ['工虫', '1.24–1.47', '2', '追上前排，吸引自动火力。', '趁工虫密集时用范围武器。'],
  [
    '铁盾虫',
    '1.05',
    '3',
    '护甲 1。3.5 格内就近保护两只非盾同伴，所受直击伤害降低 40%。',
    '蓝线所连目标可用溅射、火伤打。',
  ],
  [
    '蜜蜂医师',
    '1.1',
    '2',
    '每 3 秒治疗 4 格内缺血最多的一名同伴 {heal} 点。',
    '看绿十字，尽量在下次治疗前击破。',
  ],
  [
    '战鼓虫',
    '1.15',
    '2',
    '每 4 秒令 3.75 格内其他同伴提速 50%，持续 2 秒。',
    '留意金环与下一次鼓舞倒计时。',
  ],
  [
    '撞锤虫',
    '1.2',
    '6',
    '距墙 5 格内移速翻倍，可再受鼓舞。',
    '浸油拖慢冲锋，接近红线前集中火力。',
  ],
  ['破门牛', '0.68', '16', '离墙 6 格开始冲锋，移速翻倍。', '第 4 夜 · 尽早启动，冲锋前浸油。'],
  [
    '山背龟',
    '0.48',
    '28',
    '护甲 3。缓慢前进，生命极厚。',
    '第 7 夜 · 多叠几轮热机或弹链，别只看第一轮。',
  ],
  [
    '蜂后',
    '0.52',
    '32',
    '每 6 秒恢复 {heal} 生命。',
    '第 10 夜 · 首轮外还要持续输出，止血钳可阻止回复。',
  ],
  [
    '熔岩巨像',
    '0.4',
    '100',
    '护甲 2。低于半血后移速翻倍。',
    '第 12 夜 · 冻结转为减速。可将避雷针移到狙击枪左侧，连续追击巨像。',
  ],
];
