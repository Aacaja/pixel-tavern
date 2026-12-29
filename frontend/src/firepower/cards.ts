import type { Frame } from './renderer';
export type { Frame } from './renderer';
import { CATALOG as catalog } from './catalog';
import { icon, sprite, skillArt } from './sprites';

export type Rank = { code: string; rank: number };
export type Panel = { damage:number; shots:number; fire:number; poison?:number; cooldown:number; crit?:number; ignore?:number };
export type Item = Rank & {
  links?: string[];
  id: number;
  slot: number;
  compact?: boolean;
  extra_round?: boolean;
  drill_shot?: boolean;
  precision?: boolean;
  machined?: boolean;
  extra_shots?: number;
  enchant: string;
  loot: Rank[];
  damage: number;
  burn: number;
  bank: number;
  sale: number;
  ultimate?: Panel;
};
export type Seat = {
  seat_idx: number;
  name: string;
  avatar: number;
  ready: boolean;
  online: boolean;
  gold: number;
  capacity: number;
  stop: number;
  deck: Item[];
  skills: Rank[];
  choices?: Rank[];
  income?: number;
  shield?: number;
  last_stand?: boolean;
  hunt?: boolean;
  drill?: boolean;
  chemicals?: number;
  oil_start?: boolean;
  bonus: number;
  crit: number;
  damage: number;
};
export type Offer = Rank & { shelf?: number; id: number; price: number; enchant?: string; targets: number[] };
export type Personal = {
  previews?: {source:number;target:number;before:Panel;after:Panel}[];
  routes: { name: string; quality?: number; preview: Rank[] }[];
  offers: Offer[];
  event_options?: string[];
  event_targets?: number[];
  event_source?: number;
  order?: string;
  bag: Item[];
  tray: Item[];
  reroll: boolean;
  bought: number;
  location: string;
  reward: Rank[];
};
export type View = {
  stage: 'Prep' | 'Practice' | 'Battle' | 'Report' | 'Finished';
  day: number;
  wall: number;
  me: number | null;
  seats: Seat[];
  personal: Personal | null;
  advanced?: boolean;
  ascension?: number;
  wave: number[];
  alternate?: boolean;
  forecast?: [number, number, boolean];
  armor?: number[];
  wave_hp?: number[];
  elite: number | null;
  report: Frame | null;
  repaired: number;
  lost: number;
  won: boolean;
};
export type Piece = Item | Offer;
export type Zone = 'deck' | 'bag' | 'tray' | 'shop';

export const colors = ['#ffac77', '#bcdaf8', '#ffcc50', '#6cfff3'];
export const grades = ['青铜', '白银', '黄金', '钻石'];
export const runes: Record<string, [string, string]> = {
  E01: ['fire', '#ff7750'],
  E02: ['poison', '#95ef78'],
  E03: ['shot', '#ffca58'],
  E06: ['drop', '#5fbffa'],
  E07: ['drop', '#dda1ff'],
  E09: ['haste', '#7bffd0'],
  E12: ['repeat', '#e19aff'],
  E13: ['bolt', '#ffea6b'],
  E14: ['aim', '#ffa195'],
  E15: ['time', '#93dfff'],
};
export const esc = (value: string) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const mark = (s: string) => esc(s).replace(/[+−-]?\d+(?:\.\d+)?%?/g, '<em>$&</em>');
export const isSkill = (code: string) => !['B', 'J', 'E'].includes(code[0]);
export const span = (r: Rank & { compact?: boolean }) => Math.max(1, (catalog[r.code]?.size ?? 1) - Number(!!r.compact));
export const label = (r: Rank) => catalog[r.code]?.name ?? r.code;
export const desc = (r: Rank) => catalog[r.code]?.desc[r.rank] ?? '';
export const used = (items: Item[]) => items.reduce((n, item) => n + span(item), 0);
export const img = (src: string) => '<img draggable="false" alt="" src="' + src + '">';
export const picture = (r: Rank) => {
  if (isSkill(r.code)) return img(skillArt(r.code, r.rank));
  if (r.code[0] === 'E') return rune(r.code);
  return img(sprite(r.code, r.rank, span(r)));
};
export const rune = (code: string) => {
  const [glyph, hue] = runes[code] ?? ['rune', '#ffca68'];
  return '<span class="fp-rune" style="color:' + hue + '">' + icon(glyph) + '</span>';
};
export const hint = (label: string) => ' data-hint="' + esc(label) + '" aria-label="' + esc(label) + '" ';
export const btn = (act: string, text: string, title: string, style = '', extra = '') =>
  '<button type="button" class="fp-btn ' +
  style +
  '" data-act="' +
  act +
  '" ' +
  hint(title) +
  extra +
  '>' +
  text +
  '</button>';
export const money = (n: number) => '<span class="fp-price">' + icon('coin') + n + '</span>';
export const artButton = (r: Rank, cls: string, attr = '') =>
  '<button type="button" class="' +
  cls +
  '" style="--rim:' +
  colors[r.rank] +
  '" data-ref="' +
  esc(r.code) +
  '" data-q="' +
  r.rank +
  '" aria-label="' +
  esc(label(r)) +
  '" ' +
  attr +
  '>' +
  picture(r) +
  '</button>';
export const info = (r: Rank) =>
  '<strong style="color:' +
  colors[r.rank] +
  '">' +
  esc(label(r)) +
  '<small>' +
  (r.code[0] === 'E' ? '附魔' : isSkill(r.code) ? '技能' : grades[r.rank]) +
  '</small></strong><div>' +
  mark(desc(r)) +
  '</div>';
const direct = [1, 2, 3, 4, 6, 7, 8, 9, 10, 14, 32, 36, 37, 39, 40, 43, 52, 53, 54, 55, 65, 69, 70, 71, 72, 76, 77, 79, 84, 86, 89, 90, 97, 98, 101, 103];
const burning = [12, 28, 30, 72, 81, 95];
const area = [3, 4, 8, 11, 33, 35, 37, 55, 98];
const num = (r?: Rank) => (r?.code.startsWith('B') ? Number(r.code.slice(1)) : NaN);
const flat = (n: number) => Number(n.toFixed(2));
export const weapon = (r?: Rank) => direct.includes(num(r));
// A passive support occupying either side would prevent the hammer from firing.
const supportedWeapon = (r?: Rank) => weapon(r) && num(r) !== 37;
export const cd = (r?: Rank) => (r ? Number(desc(r).match(/^([\d.]+)s/)?.[1] ?? 0) : 0);
const hasTimer = (r?: Rank) => num(r) === 69 || cd(r) > 0;
export const gun = (r?: Rank) => weapon(r) && hasTimer(r);
export const timerTypes = (deck: Item[]) => new Set(deck.filter(hasTimer).map((o) => o.code)).size;

export function suitable(code: string, item: Item): boolean {
  if (!item.code.startsWith('B') || (code.startsWith('J') && item.loot.length >= 3) || item.enchant === code) return false;
  const n = num(item),
    ench = item.enchant;
  switch (code) {
    case 'E01':
    case 'E02':
    case 'E03':
    case 'E06':
    case 'E07':
    case 'E09':
    case 'E12':
    case 'E13':
    case 'E14':
    case 'E15':
      return true;
    case 'J03': return true;
    case 'J01':
    case 'J09':
      return weapon(item);
    case 'J02':
      return n !== 69 && hasTimer(item);
    case 'J04':
      return burning.includes(n) || ench === 'E01';
    case 'J05':
      return [32, 33, 74, 88, 96].includes(n) || ench === 'E02';
    case 'J06':
      return [16, 18, 22].includes(n) || ench === 'E09';
    case 'J07':
      return [17, 68].includes(n);
    case 'J08':
      return area.includes(n);
    case 'J10':
      return gun(item);
    case 'J11':
      return n === 38 || n === 75;
    case 'J13':
      return n === 6 || n === 52;
    case 'J14':
      return n === 11 || n === 15 || ench === 'E07';
    case 'J15':
      return n === 13 || n === 36 || n === 76 || n === 102 || n === 103 || ench === 'E06';
    case 'J16':
      return n === 14;
    default:
      return false;
  }
}

export function neighbors(item: Item, deck: Item[]) {
  const a = deck.find((o) => o.slot + span(o) === item.slot),
    b = deck.find((o) => item.slot + span(item) === o.slot);
  const ring = item.links?.includes('首尾') && deck.length > 1;
  return [a ?? (ring && deck[0]===item ? deck.at(-1) : undefined),
    b ?? (ring && deck.at(-1)===item ? deck[0] : undefined)] as const;
}

// An illuminated cable denotes a valid directional synergy, including a missing link on either side.
export function links(item: Item, deck: Item[]) {
  const [a, b] = neighbors(item, deck),
    left = num(a),
    right = num(b);
  switch (num(item)) {
    case 16:
      return [!!a && hasTimer(b), !!b && hasTimer(a)];
    case 17: {
      const connected = (weapon(a) || [11, 12, 13, 15, 28, 30, 33, 35].includes(left)) && hasTimer(b);
      return [connected, connected];
    }
    case 18:
      return [hasTimer(a), false];
    case 20: return [false, gun(b) && right !== 76];
    case 91: return [weapon(a),false];
    case 93: return [item.rank===3 && hasTimer(a),hasTimer(b)];
    case 94: return [weapon(a),weapon(b)];
    case 78: return [burning.includes(left),burning.includes(right)];
    case 85: return [!!a,hasTimer(b)];
    case 87: return [false,!!b];
    case 46:
      return [false, gun(b)];
    case 24:
      return [weapon(a), false];
    case 34:
      return [supportedWeapon(a), false];
    case 64:
      return [weapon(a), false];
    case 25:
      return [false, weapon(b)];
    case 42:
      return [weapon(a), weapon(b)];
    case 29:
    case 66:
      return [burning.includes(left) || a?.enchant === 'E01', false];
    case 37: {
      const connected = hasTimer(a) && hasTimer(b);
      return [connected, connected];
    }
    case 39:
      return [false, gun(b) && timerTypes(deck) >= 3];
    case 73: {
      const canAct = (r?: Rank) => weapon(r) || hasTimer(r) || [16,17,35,46,83,85].includes(num(r));
      const connected = canAct(a) && canAct(b);
      return [connected, connected];
    }
    case 74:
      return [!!a, !!b];
    case 75:
      return [[32,33,74,88,96].includes(left) || a?.enchant==='E02', [32,33,74,88,96].includes(right) || b?.enchant==='E02'];
    default:
      return [false, false];
  }
}

const effects: Record<number, [string, string]> = {
  11: ['drop', '#e8a8f4'],
  12: ['fire', '#ff9950'],
  13: ['drop', '#6bccfe'],
  15: ['drop', '#e8a8f4'],
  16: ['haste', '#75f2df'],
  17: ['bolt', '#74e8ff'],
  18: ['haste', '#75f2df'],
  20: ['bolt', '#74e8ff'],
  22: ['haste', '#75f2df'],
  24: ['shot', '#ffe3a8'],
  25: ['shot', '#ffe3a8'],
  27: ['sword', '#ffba73'],
  28: ['fire', '#ff9950'],
  29: ['fire', '#ff9950'],
  30: ['fire', '#ff9950'],
  31: ['fire', '#ff9950'],
  33: ['poison', '#a5e872'],
  34: ['poison', '#a5e872'],
  35: ['burst', '#ff864e'],
  37: ['snow', '#bdeaff'],
  38: ['snow', '#bdeaff'],
  39: ['bolt', '#74e8ff'],
  42: ['aim', '#ff9baf'],
  46: ['repeat', '#83f4eb'],
  63: ['bag', '#ffe3a8'],
  64: ['shot', '#ffe3a8'],
  66: ['fire', '#ff9950'],
  67: ['coin', '#ffe3a8'],
  68: ['bolt', '#74e8ff'],
  73: ['repeat', '#83f4eb'],
  74: ['poison', '#a5e872'],
  75: ['snow', '#bdeaff'],
  78: ['fire', '#ff9950'],
  80: ['aim', '#ff9baf'],
  81: ['fire', '#ff9950'],
  83: ['haste', '#83f4eb'],
  85: ['bolt', '#74e8ff'],
  87: ['aim', '#ff9baf'],
  88: ['poison', '#a5e872'],
  91: ['repeat','#ffc966'], 92: ['time','#75f2df'], 93: ['fire','#ff9950'],
  94: ['shot','#ffdc82'], 95: ['fire','#ff9950'], 96: ['poison','#a5e872'],
  99: ['coin','#ffe3a8'], 100: ['bolt','#ffe363'], 101: ['bolt','#ffe363'],
  102: ['drop','#6bccfe'], 104: ['snow','#bdeaff'],
};
const modifierBadge: Record<string, string> = {
  J01: 'shot',
  J02: 'time',
  J03: 'aim',
  J04: 'fire',
  J05: 'poison',
  J06: 'haste',
  J07: 'bolt',
  J08: 'expand',
  J09: 'sword',
  J10: 'burst',
  J11: 'snow',
  J13: 'next',
  J14: 'drop',
  J15: 'drop',
  J16: 'bolt',
};

export function metric(r: Piece, seat?: Seat) {
  const n = num(r),
    q = r.rank,
    rule = desc(r);
  const item = 'loot' in r ? r : undefined;
  const loot = (code: string, fn = (q: number) => q + 1) =>
    item?.loot.filter((l) => l.code === code).reduce((s, l) => s + fn(l.rank), 0) ?? 0;
  const [a, b] = item && seat ? neighbors(item, seat.deck) : [];
  const ench = r.enchant;
  const panel = item?.ultimate;
  if (panel && (panel.damage || panel.fire || panel.poison)) {
    const top = panel.cooldown ? icon('time') + flat(panel.cooldown) + 's' : icon('bolt');
    let bottom = panel.damage ? icon('shot') + panel.damage + (panel.shots > 1 ? '×' + panel.shots : '') : '';
    if (panel.fire) bottom += icon('fire') + panel.fire;
    if (panel.poison) bottom += icon('poison') + panel.poison;
    return { top, bottom: bottom + (ench ? rune(ench) : '') };
  }
  if (n===76) return {top:icon('time')+'8s',bottom:icon('shot')+(q===2?'45':'85')+(ench?rune(ench):'')};
  if (n===69) return {top:icon('time')+'最快', bottom:icon('star')+(q===3?'复制 ×2':'复制')+(ench?rune(ench):'')};
  const ticks = Math.round(cd(r) * (item?.machined ? 16 : 20));
  const cooldown = panel?.cooldown ?? Math.max(Math.ceil(ticks * 0.7), ticks - loot('J02')) / 20;
  const first = rule.split(' · ')[0];
  const top = cooldown
    ? icon('time') + cooldown + 's'
    : icon(
        ({ 常驻: 'gear', 开战: 'sword', 战后: 'bag', 暴击: 'aim', 冻结: 'snow' } as Record<string, string>)[
          first
        ] ?? 'bolt',
      );
  if (r.code[0] === 'J') {
    let val = rule.match(/[+−]?\d+(?:\.\d+)?s?/)?.[0] ?? '';
    if (r.code === 'J03') val += '%';
    return { top: '', bottom: icon(modifierBadge[r.code]) + val };
  }
  const [glyph, hue] = effects[n] ?? ['shot', '#ffe3a8'];
  let value =
    rule
      .split(' · ')
      .at(-1)!
      .match(/[+−]?\d+(?:\.\d+)?%?/)?.[0] ?? '';
  if (weapon(r)) {
    let hit = Number(rule.match(/(\d+)\s*伤/)?.[1] ?? 0);
    let count =
      (
        {
          1: [4, 6, 8, 12][q],
          4: q + 1,
          8: q - 1,
          9: q,
          65: 1 + (item?.loot.length ?? 0),
          71: 4,
          77: q * 3,
          84: 2,
          86: q + 2,
          103: 3,
        } as Record<number, number>
      )[n] ?? 1;
    count += item?.extra_shots ?? 0;
    hit += (item?.damage ?? 0) + (seat?.bonus ?? 0) + loot('J01');
    if (a && num(a) === 25) count += a.rank;
    if (b && num(b) === 24) hit += [20,30,40,55][b.rank];
    if (ench === 'E03') hit *= 2;
    value = String(hit) + (count > 1 ? '×' + count : '');
    if(n===32) value += icon('poison')+hit;
    if (n === 72) {
      const bellows = b?.code === 'B29' ? [1, 2, 3, 5][b.rank] : 0;
      const burn = (q === 3 ? 28 : 16) + (item?.burn ?? 0) + loot('J04', (x) => x) + bellows;
      value += icon('fire') + (burn * (ench === 'E01' ? 2 : 1));
    }
  } else if ([12, 28, 30].includes(n))
    value = String(
      (n === 28 ? [2, 3, 10, 18][q] : n===30 ? [4,6,9,12][q] : [4, 6, 9, 14][q]) + (item?.burn ?? 0) + loot('J04', (x) => x),
    );
  else if (n === 33) value = String([2, 3, 12, 24][q] + loot('J05', (x) => x));
  else if (n === 63) value = grades[q - 1];
  else if (n === 67) value = '+' + (q + 1);
  else if (n === 68) value = '+' + (1 + loot('J07', (x) => x) / 20) + 's';
  else if (n === 73) value = '×2';
  else if (n === 74) value = '6';
  else if (n === 75) value = '+' + 2*q;
  else if (n === 17) value = '+1s';
  else if (n === 22) value = '1.25s';
  else if (n === 35) value = String([0, 48, 120, 240][q]);
  else if (n === 81) value = String(q * 5);
  else if (n === 83) value = '1s';
  else if (n === 85) value = q / 2 + 's';
  else if (n === 87) value = '+' + q + '%';
  else if (n === 88) value = String(q * 4);
  else if (n === 91) value = '×' + (2*q+3);
  else if (n === 92) value = '−6%';
  else if (n === 93) value = '+1s';
  else if (n === 94) value = q===2?'50%':'100%';
  else if (n === 95) value = '20';
  else if (n === 96) value = '15';
  else if (n === 99) value = '+'+(2*q-1);
  else if (n === 100) value = '×'+q*2;
  else if (n === 102) value = '×'+(3*q+1);
  else if (n === 104) value = '×'+(2*q-1);
  else if ([15, 16, 18].includes(n)) value += 's';
  const bottom =
    '<span style="color:' +
    hue +
    '">' +
    icon(glyph) +
    value +
    '</span>' +
    (ench ? rune(ench) : '');
  return { top, bottom };
}

export function card(item: Piece, zone: Zone, seat?: Seat) {
  const { top, bottom } = metric(item, zone === 'deck' ? seat : undefined);
  const price = 'price' in item ? money(item.price) : '';
  const q = item.rank,
    size = span(item);
  const position =
    'slot' in item && zone !== 'tray' ? 'grid-column:' + (item.slot + 1) + ' / span ' + size + ';' : '';
  const strength =
    'loot' in item ? item.loot.map((e) => '<i style="background:' + colors[e.rank] + '"></i>').join('') : '';
  const cable =
    zone === 'deck' && 'slot' in item && seat
      ? links(item, seat.deck)
          .map((yes, i) => (yes ? '<i class="fp-link ' + (i ? 'right' : 'left') + '"></i>' : ''))
          .join('')
      : '';
  return (
    '<button type="button" class="fp-card ' +
    (item.code[0] === 'J' ? 'fp-loot' : '') +
    '" style="--rim:' +
    colors[q] +
    ';' +
    position +
    '" data-zone="' +
    zone +
    '" data-id="' +
    item.id +
    '" aria-label="' +
    esc(label(item)) +
    '" data-size="' +
    size +
    '">' +
    picture(item) +
    ('links' in item && item.links?.length ? '<span class="fp-role'+(item.links.includes('核心')?' hub':'')+'">'+esc(item.links[0])+(item.links.length>1?' +'+(item.links.length-1):'')+'</span>' : '') +
    (top ? '<span class="fp-cd">' + top + '</span>' : '') +
    '<span class="fp-dots">' +
    strength +
    '</span><span class="fp-stat">' +
    bottom +
    '</span><i class="fp-progress"></i>' +
    cable +
    price +
    '</button>'
  );
}
