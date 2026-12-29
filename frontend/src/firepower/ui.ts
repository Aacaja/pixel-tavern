import { CATALOG as catalog, monsterInfo } from './catalog';
import { FirepowerCanvasRenderer } from './renderer';
import { enemyPortrait, turretPortrait, seatColors } from './battleSprites';
import { icon, sprite } from './sprites';
import {
  type Item,
  type Panel,
  metric,
  type Rank,
  type Seat,
  type Frame,
  type View,
  type Piece,
  type Zone,
  esc,
  mark,
  card,
  btn,
  hint,
  money,
  artButton,
  img,
  picture,
  rune,
  desc,
  info,
  label,
  colors,
  grades,
  span,
  used,
  gun,
  weapon,
  timerTypes,
  links,
  neighbors,
  suitable,
  isSkill,
} from './cards';

declare const FirepowerAudio: {
  firepower(effect:string): void;
  isMuted(): boolean;
  toggleMute(): boolean;
};
function sound(effect:string) {
  if (typeof FirepowerAudio !== 'undefined') FirepowerAudio.firepower?.(effect);
}
function panelText(panel:Panel) {
  return [
    panel.damage && panel.damage+'伤'+(panel.shots>1?' ×'+panel.shots:''),
    panel.fire && '火 '+panel.fire,
    panel.poison && '毒 '+panel.poison,
    panel.cooldown && panel.cooldown+'s',
    panel.crit && '暴击 '+panel.crit+'%',
    panel.ignore && '穿甲 '+panel.ignore+'%',
  ].filter(Boolean).join(' · ');
}

export interface FirepowerCallbacks {
  sendAction: (action: unknown) => void;
  sendAim: (active: boolean, x: number, y: number) => void;
  onReturnToHall: () => void;
}

type Pick = { zone: Zone; item: Piece };
type Drag = Pick & {
  pointer: number;
  anchor: HTMLElement;
  origin: Point;
  ratio: number;
  clone?: HTMLElement;
};
type Point = { x: number; y: number };
const portrait = (seat: Seat) => img(turretPortrait(seat.deck, seat.seat_idx));
const total = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const step = (p: Seat) =>
  '<span class="fp-way">' +
  [1, 2, 3, 4, 5]
    .map((n) => '<i class="' + (n < p.stop ? 'done' : n === p.stop ? 'here' : '') + '"></i>')
    .join('') +
  icon('sword') +
  '</span>';

function bar(x: number, max: number) {
  return (
    '<div class="fp-track"><i style="width:' + Math.min(100, Math.max(0, (x / max) * 100)) + '%"></i></div>'
  );
}
function deck(zone: 'deck' | 'bag', items: Item[], capacity: number, seat?: Seat) {
  const slots = Array.from({ length: 10 }, (_, i) => {
    const locked = i >= capacity;
    const unlock = i < 4 ? 1 : i < 6 ? 2 : i < 8 ? 4 : 6;
    return (
      '<span class="fp-slot ' +
      (locked ? 'locked' : '') +
      '" style="grid-column:' +
      (1 + i) +
      '" data-spot="' +
      i +
      '" ' +
      (locked
        ? hint(
            i === 9 && seat?.skills.some((s) => s.code === 'F02')
              ? '极限改装占用此格'
              : '第 ' + unlock + ' 天开启',
          )
        : '') +
      '>' +
      (locked ? icon('lock') : '') +
      '</span>'
    );
  }).join('');
  return (
    '<div class="fp-rack" data-rack="' +
    zone +
    '">' +
    slots +
    items.map((item) => card(item, zone, seat)).join('') +
    '</div>'
  );
}

function hero(seat: Seat, mySeat: number | null, combat = false) {
  const identity = seat.seat_idx;
  return (
    '<button class="fp-hero ' +
    (seat.seat_idx === mySeat ? 'own ' : '') +
    (seat.ready ? 'ready ' : '') +
    (seat.online ? '' : 'offline') +
    '" data-seat="' +
    identity +
    '" style="--team:' +
    seatColors[identity] +
    '" aria-label="' +
    esc(seat.name) +
    '">' +
    (combat
      ? '<span class="fp-player">' +
        esc(seat.name) +
        '</span>' +
        '<span class="fp-meter"><small>DPS</small><b data-live="rate-' +
        identity +
        '">0</b>' +
        icon('burst') +
        '<b data-live="total-' +
        identity +
        '">0</b></span>'
      : portrait(seat)) +
    (seat.ready ? icon('check') : '') +
    '</button>'
  );
}
function skills(list: Rank[]) {
  return list.map((r) => artButton(r, 'fp-skill')).join('');
}
function rollStats(frame: Frame, me: Seat) {
  const state = frame.turrets.find((t) => t.seat === me.seat_idx);
  if (!state) return '';
  return (
    icon('shot') +
    state.shots +
    icon('burst') +
    state.damage +
    icon('bug') +
    state.kills +
    icon('bolt') +
    state.reactions
  );
}
function synergy(p: Seat) {
  const has = (...codes:string[]) => p.deck.some(c=>codes.includes(c.code) || codes.includes(c.enchant));
  const give = [
    has('B13','B36','B76','B102','B103','B104','E06') && '潮湿',
    has('B14','B100','B101','B102','B104','E13') && '导电',
    (has('B11','B15','E07') || p.oil_start) && '浸油',
    has('B12','B28','B30','B72','B81','B95','E01') && '点火',
  ].filter(Boolean);
  const need = [
    has('B14','B38','B88','B97','B100') && '潮湿',
    has('B103') && '导电', has('B93') && '点火', has('B35') && '浸油',
  ].filter(Boolean);
  return [give.length && '提供 '+give.join('、'), need.length && '配合 '+need.join('、')].filter(Boolean).join(' · ');
}

function orderStatus(order?:string, turret?:Frame['turrets'][number], settled=false, survived=true) {
  if (!order) return '';
  const hits = order==='直击';
  const goal = hits ? 30 : 10;
  const n = (hits ? turret?.hits : turret?.hastes) ?? 0;
  const progress = order + ' ' + n + '/' + goal;
  if (!settled) return progress;
  if (!survived) return progress + ' 失守未结算';
  return progress + (n >= goal ? ' 达成 +8金' : ' 未达成');
}

function overview(p: Seat, frame?: Frame) {
  return (
    '<strong style="color:' +
    seatColors[p.seat_idx] +
    '">' +
    esc(p.name) +
    '<small>' +
    (!p.online ? '离线' : p.ready ? '已就绪' : frame ? '' : '第 ' + Math.min(5, p.stop) + ' 站') +
    '</small></strong><div class="fp-inspect">' +
    p.deck
      .map(
        (item) =>
          '<div style="--rim:' + colors[item.rank] + ';flex:' + span(item) + '">' + picture(item) + '</div>',
      )
      .join('') +
    '</div><div class="fp-mini">' +
    skills(p.skills) + (p.choices?.length ? ' 候选 '+skills(p.choices) : '') +
    '</div>' +
    (synergy(p) ? '<small>'+synergy(p)+'</small>' : '') +
    (frame ? '<div class="fp-totals">' + rollStats(frame, p) + '</div>' : '')
  );
}

const events: Record<string, string> = {
  战场搜刮:'三件青铜战利品选一件', 军需预订:'选定下一站的商店类型', 应急改装:'一件武器今夜多射 1 发',
  战术演习:'一件读条建筑今夜首次发动时再发动一次', 废弃实验室:'获得白银火焰或毒素建筑和配套战利品',
  装备展示会:'三件黄金建筑选一件', 精密装填:'永久多射 2 发，每件限一次',
  遗迹锻炉:'将一件黄金建筑升至钻石', 军械拍卖会:'三件钻石建筑，选一件七折购买',
  最后一搏:'今夜己方每件物品首次发动后充能 50%', 决战补给:'获得三件钻石战利品',
  搬运: '立即获得 3 金', 押运: '立即获得 4 金', 战利品: '获得一件同品质战利品',
  商会投资: '从明天起每天收入 +2 金', 战争贷款: '立即 +7 金，以后每天收入 −1 金',
  旧城遗产: '获得一件同品质建筑', 极寒仓库: '获得冰冻或潮湿建筑', 燃料仓库: '获得火焰或浸油建筑', 军械仓库: '获得一件直击武器',
  军工流水线: '青铜或白银建筑升一级', 熟练铁匠: '青铜建筑升至白银', 精密车床: '读条缩短 20%，每件限一次',
  微型化技术: '中大型建筑缩小一格，本局仅出现一次', 废品回收站: '以双倍售价卖掉一件建筑',
  武器重铸: '同尺寸同品质二选一，清除原强化', 零件拆解: '拆毁建筑，转移全部战利品',
  弹道研究所: '一件武器永久多射 1 发', 危险化学品: '己方施毒和灼烧永久各 +2',
  军备演习: '今夜武器 +20 伤或全场浸油 2 秒', 猎杀委托: '加一只精英撞锤虫，击杀得黄金建筑',
  军火订单: '完成直击或加速任务得 8 金', 战地维修: '修复 8 点城墙或拿 4 金', 临时工事: '今夜城墙获得 15 护盾',
};
const specialStores: Record<string,string> = {
  黑市军火商:'四件黄金或钻石建筑', 传奇商人:'四件钻石建筑', 遗迹收藏家:'四件自带附魔的建筑',
};
const posters: Record<string, string> = {
  黑市军火商:'B98',传奇商人:'B92',遗迹收藏家:'E13',战场搜刮:'J03',军需预订:'B99',应急改装:'B91',
  战术演习:'B73',废弃实验室:'B96',装备展示会:'B97',精密装填:'B94',遗迹锻炉:'B95',军械拍卖会:'B98',
  最后一搏:'B92',决战补给:'J16',
  全物品店:'B03',小型店:'B52',中型店:'B01',武器店:'B40',化工店:'B33',机械店:'B68',战利品店:'J01',
  极寒仓库:'B75',燃料仓库:'B11',军械仓库:'B04',危险化学品:'B74',弹道研究所:'B71',微型化技术:'B80',
  熟练铁匠:'B27',军工流水线:'B65',精密车床:'B46',武器重铸:'B64',军备演习:'B55',零件拆解:'B63',
};
const infoText = (r: Rank) => grades[r.rank]+' · '+label(r)+' '+desc(r);
function routeTitle(name: string, quality = 0) {
  if (name === '补给') return '补给 +' + (2 + 2 * quality) + ' 金';
  if (name === '附魔') return '附魔';
  return name === '武器' ? '武器店' : name;
}
function routePoster(name: string, preview: Rank[]) {
  if (['搬运','押运','补给','商会投资','战争贷款','废品回收站'].includes(name)) return icon('coin');
  if (name === '猎杀委托') return img(enemyPortrait(4));
  const code = posters[name];
  if (!code && !preview.length) return img(sprite('chest', 0));
  const images = preview.length ? preview : [{ code, rank: catalog[code].min }];
  return images.map((x) => '<span style="--rim:' + colors[x.rank] + '">' + picture(x) + '</span>').join('');
}
function featureLabel(name: string) {
  if (name === '搬运' || name === '押运' || name === '补给') return '完成工作，金币立即到账。';
  if (events[name] || specialStores[name]) return events[name] || specialStores[name];
  if (name === '战利品店') return '随机四件战利品，可存放或直接强化。';
  return '随机四件物品。同名按已有品质出售，购买直接升品。';
}

export class FirepowerController {
  private renderer: FirepowerCanvasRenderer;
  private view!: View;
  private frame?: Frame;
  private audioAt = 0;
  private livePanels: Panel[] = [];
  private top: HTMLElement;
  private panel: HTMLElement;
  private board: HTMLElement;
  private shell: HTMLElement;
  private tip: HTMLElement;
  private modal: HTMLElement;
  private ghost: HTMLElement;
  private toasts: HTMLElement;
  private timer?: number;
  private deferred?: View;
  private drag?: Drag;
  private pick?: Pick;
  private bag = false;
  private intel = false;
  private tab = 'team';
  private reportSeat = 0;
  private group = false;
  private armor = 0;
  private manual = false;
  private pinned = false;
  private tipAnchor?: HTMLElement;
  private lastKey = '';
  private suppress = 0;
  private tipAfter = 0;
  private pending?: () => void;
  private cleanup = new AbortController();
  private get player() {
    return this.view.seats.find((s) => s.seat_idx === this.view.me);
  }
  private get seat() {
    return this.player ?? this.view.seats[0];
  }
  private get shop() {
    return this.view.personal!;
  }
  private get practice() {
    return this.view.stage === 'Practice';
  }
  private get battle() {
    return this.view.stage === 'Battle' || this.practice;
  }
  private get editable() {
    return this.view?.stage === 'Prep' && !!this.player && !this.player.ready && !!this.view.personal;
  }

  constructor(
    private container: HTMLElement,
    private cb: FirepowerCallbacks,
  ) {
    container.innerHTML =
      '<div class="fp-shell"><header class="fp-top"></header><div class="fp-stage"><canvas class="fp-canvas"></canvas><div class="fp-panel"></div></div><div class="fp-board"></div><div class="fp-modal" hidden></div><div class="fp-tip" role="tooltip" hidden></div><div class="fp-float"></div><div class="fp-toast" role="status" hidden></div></div>';
    const find = (cls: string) => container.querySelector<HTMLElement>('.fp-' + cls)!;
    this.shell = find('shell');
    this.top = find('top');
    this.board = find('board');
    this.panel = find('panel');
    this.tip = find('tip');
    this.modal = find('modal');
    this.toasts = find('toast');
    this.ghost = find('float');
    this.renderer = new FirepowerCanvasRenderer(find('canvas') as HTMLCanvasElement, {
      onAimChange: (active: boolean, x: number, y: number) => {
        if (this.player && this.battle) this.cb.sendAim(active, x, y);
      },
      onFocus: (id: number | null) => {
        if (this.player && this.battle) this.cb.sendAction({ Focus: { id } });
      },
      onSelectSeat: (id: number) => this.inspect(id),
    });
    const opts = { signal: this.cleanup.signal };
    container.addEventListener('click', this.click, opts);
    container.addEventListener('pointerover', this.over, opts);
    container.addEventListener('pointerout', this.out, opts);
    container.addEventListener('focusin', this.focus, opts);
    container.addEventListener(
      'focusout',
      () => {
        if (!this.pinned) this.hide();
      },
      opts,
    );
    container.addEventListener('pointerdown', this.down, opts);
    window.addEventListener('pointermove', this.move, opts);
    window.addEventListener('pointerup', this.up, opts);
    window.addEventListener('pointercancel', this.cancel, opts);
    window.addEventListener('blur', this.cancel, opts);
    window.addEventListener('keydown', this.key, { ...opts, capture: true });
  }

  public dispose() {
    this.cleanup.abort();
    clearTimeout(this.timer);
    this.renderer.dispose();
    this.container.replaceChildren();
  }
  public syncView(view: View) {
    if (!view?.seats.length) return;
    const prev = this.view;
    const change = !prev || prev.stage !== view.stage || prev.day !== view.day || prev.me !== view.me;
    const prevStop = prev ? this.player?.stop : undefined;
    if (this.drag && !change && prevStop === view.seats.find((s) => s.seat_idx === view.me)?.stop) {
      this.deferred = view;
      return;
    }
    this.deferred = undefined;
    this.view = view;
    if (change || prevStop !== this.player?.stop) {
      this.cancel();
      this.close();
      this.frame = undefined;
      this.livePanels = [];
      this.bag = this.intel = false;
      this.pick = undefined;
      this.manual = false;
      this.tab = 'team';
      this.reportSeat = this.seat.seat_idx;
      this.group = false;
      this.armor = 0;
    }
    this.shell.classList.toggle('fighting', this.battle);
    this.renderer.setView(view);
    // A teammate shopping must not close another player's tooltip or interrupt dragging.
    const key = JSON.stringify([
      view.stage,
      view.day,
      view.me,
      this.battle ? 0 : view.wall,
      this.battle ? null : this.seat,
      view.personal,
      view.won,
      view.ascension,
      view.wave,
      view.wave_hp,
    ]);
    if (this.lastKey === key) {
      const squad = this.top.querySelector<HTMLElement>('.fp-squad');
      if (
        squad &&
        prev &&
        JSON.stringify(prev.seats.map((s) => [s.seat_idx, s.ready, s.online, s.deck])) !==
          JSON.stringify(view.seats.map((s) => [s.seat_idx, s.ready, s.online, s.deck]))
      )
        squad.innerHTML = view.seats.map((s) => hero(s, view.me, view.stage === 'Battle')).join('');
      if (view.stage === 'Report' && prev && prev.seats.some((s, i) => s.ready !== view.seats[i]?.ready))
        this.panel.innerHTML = this.report();
      return;
    }
    this.lastKey = key;
    if (this.pick) this.pick = this.piece(this.pick.zone, this.pick.item.id);
    if (!this.editable) this.pick = undefined;
    this.render();
  }
  public onBattleFrame(frame: Frame) {
    if (!this.view || !this.battle) return;
    const now = performance.now();
    if (now >= this.audioAt) {
      const effects = frame.fx.filter(e => e.seat === this.view.me || e.kind === 7);
      const cue = effects.some(e=>e.kind===7) ? 'wall' : effects.some(e=>e.crit) ? 'crit'
        : effects.some(e=>e.kind===2) ? 'burst' : effects.some(e=>e.kind===9) ? 'poison'
        : effects.some(e=>e.kind===8) ? 'fire' : effects.some(e=>e.kind===0) ? 'shot'
        : frame.turrets.some(t=>t.seat===this.view.me && t.beam) ? 'water' : '';
      if (cue) {
        sound(cue);
        this.audioAt=now+(cue==='water'?210:95);
      }
    }
    this.frame = frame;
    this.renderer.onBattleFrame(frame);
    this.updateCounters(frame);
  }

  private updateCounters(frame: Frame) {
    const put = (name: string, val: number | string) => {
      const el = this.top.querySelector<HTMLElement>('[data-live="' + name + '"]');
      if (el && el.textContent !== String(val)) el.textContent = String(val);
    };
    if (!this.practice) {
      for (const t of frame.turrets) {
        put('rate-' + t.seat, t.dps);
        put('total-' + t.seat, t.damage);
      }
    }
    put('time', frame.time.toFixed(1) + 's');
    put('wall', frame.shield ? frame.wall+' +'+frame.shield : frame.wall);
    put('count', frame.enemies.length);
    const bosses = frame.enemies.filter(e=>e.kind>=5);
    put('boss', bosses.length ? bosses.map(b=>b.hp).join(' · ') : '已击破');
    const fill = this.top.querySelector<HTMLElement>('.fp-life i');
    if (fill) fill.style.width = Math.max(0, frame.wall) + '%';
    const me = frame.turrets.find((t) => t.seat === this.seat.seat_idx);
    if (!me) return;
    const order = this.board.querySelector<HTMLElement>('[data-order]');
    if (order) order.textContent=orderStatus(this.view.personal?.order, me);
    this.top.querySelector('.fp-life')?.classList.toggle('danger',frame.wall<=25);
    this.board.querySelectorAll<HTMLElement>('[data-zone="deck"]').forEach((el, index) => {
      const fill = el.querySelector<HTMLElement>('.fp-progress')!;
      fill.style.transform = 'scaleX(' + (me.progress[index] || 0) + ')';
      const panel = me.panels?.[index];
      const item = this.seat.deck[index];
      const stat = el.querySelector<HTMLElement>('.fp-stat');
      if (panel && item && stat) {
        this.livePanels[index] = panel;
        const key=panelText(panel);
        if (stat.dataset.livePanel!==key) {
          stat.dataset.livePanel=key;
          const nextVolley = item.code === 'B71' ? '下轮 ' : '';
          stat.innerHTML = nextVolley + metric({...item,ultimate:panel}, this.seat).bottom;
          const detail = this.tip.querySelector<HTMLElement>('[data-panel-id="' + item.id + '"]');
          if (detail) detail.innerHTML = mark(nextVolley + key);
          stat.style.fontSize='';
          if (stat.scrollWidth > stat.clientWidth) stat.style.fontSize='12px';
        }
      }
      el.classList.toggle('haste', !!me.haste[index]);
      if (item?.links?.[0]?.includes('重弹') && panel) {
        const badge = el.querySelector('.fp-role');
        const extra = item.links.length > 1 ? ' +' + (item.links.length - 1) : '';
        if (badge) badge.textContent = Math.floor(panel.shots / 4) + ' 重弹 · ' + panel.shots % 4 + ' 余弹' + extra;
      }
      el.classList.toggle('charged', !!((me.charged ?? 0) & (1 << index)));
    });
    const totals = this.board.querySelector<HTMLElement>('[data-live="stats"]');
    if (totals) totals.innerHTML = rollStats(frame, this.seat);
  }

  private difficulty() {
    const level = this.view.ascension ?? Number(!!this.view.advanced);
    const mode = level ? '进阶 ' + level : '普通';
    return '<span class="fp-row" data-difficulty="' + level + '" ' +
      hint(mode + ' · 每阶生命 +3%、移速 +1%。2、7 阶各减 1 日收，3、8 阶加怪，5 阶起后期护卫，10 阶双首领') +
      '>' + icon(level ? 'boltUp' : 'rune') + mode + '</span>';
  }
  private header() {
    const v = this.view,
      wall = v.wall,
      n = this.seat;
    const boss = v.wave.findIndex((count, i) => i >= 5 && count > 0);
    const title = this.practice
      ? '<div class="fp-clock">' +
        icon('time') +
        '<span data-live="time">0.0s</span> / 30s</div><span class="fp-count">' +
        icon('aim') +
        ' 试射</span>' +
        btn('group',this.group?'群体':'单体','切换木桩数量，重新计时') +
        btn('armor','护甲 '+this.armor+'%','切换木桩护甲，重新计时')
      : this.battle
        ? '<div class="fp-clock">' +
          icon('time') +
          '<span data-live="time">0.0s</span></div>' +
          (boss < 0
            ? '<span class="fp-count">' +
              icon('bug') +
              '<span data-live="count">' +
              total(v.wave) +
              '</span></span>'
            : '<span class="fp-count boss">' +
              icon('crown') +
              '<span>' +
              monsterInfo(boss,v.alternate)[0] +
              '</span>' +
              '<span data-live="boss"></span></span>')
        : '<div class="fp-brand">' +
          icon('logo') +
          '火力过载</div><span class="fp-day">第 ' +
          v.day +
          ' 天</span>' +
          step(n);
    const end = this.practice
      ? btn('end', icon('close') + ' 结束试射', '结束试射', 'on')
      : this.battle
        ? this.player
          ? btn(
              'aim',
              icon('aim') + (this.manual ? '手动' : '自动'),
              this.manual ? '移动准星控制炮口，点击切回自动' : '点击敌人集火，按住拖动手控。点此锁定手动模式',
              this.manual ? 'on' : '',
            )
          : btn('leave', icon('exit'), '退出观战')
        : money(n.gold) + (n.income ? '<small>' + (n.income>0?'+':'') + n.income + '/日</small>' : '') +
          btn('help', icon('help'), '操作帮助') +
          (v.stage !== 'Finished'
            ? btn('leave', icon('exit'), this.player ? '结束整桌对局' : '退出观战')
            : '');
    return (
      title +
      this.difficulty() +
      (typeof FirepowerAudio !== 'undefined' ? btn('fp-audio', FirepowerAudio.isMuted() ? '静音' : '音效', '切换音效') : '') +
      '<div class="fp-squad' +
      (v.stage === 'Battle' ? ' fp-scoreboard' : '') +
      '">' +
      v.seats.map((s) => hero(s, v.me, v.stage === 'Battle')).join('') +
      '</div><div class="fp-life" ' +
      hint('共用城墙 · 耐久归零则防守失败') +
      '>' +
      icon('wall') +
      '<div><span data-live="wall">' +
      wall + (this.frame?.shield ? ' + ' + this.frame.shield : '') +
      '</span> / 100' +
      bar(wall, 100) +
      '</div></div>' +
      end
    );
  }
  private rack() {
    const me = this.seat,
      shop = this.view.personal;
    const counts = used(me.deck) + ' / ' + me.capacity;
    const preview = shop?.tray.map((t) => card(t, 'tray')).join('') ?? '';
    let quick = '';
    if (shop && this.view.stage === 'Prep') {
      quick =
        btn(
          'chest',
          img(sprite('chest', +this.bag)) + used(shop.bag) + ' / 10<kbd>B</kbd>',
          '装备箱 · 拖到箱子上存放，按 B 打开',
          'fp-chest ' + (this.bag ? 'on' : ''),
        ) +
        '<div class="fp-tray">' +
        preview +
        '</div><div class="fp-flex"></div>' +
        (this.pick ? btn('cancel', picture(this.pick.item) + icon('close'), '取消选择', 'fp-cancel') : '') +
        (this.player && me.deck.length ? btn('test', icon('aim'), '木桩试射 · 30 秒，可调数量和护甲') : '') +
        btn('intel', this.bossName() ? icon('crown')+this.bossName() : icon('bug')+total(this.view.wave),
          '查看今晚敌情', this.intel ? 'on' : '') +
        (me.stop > 5
          ? btn(
              'ready',
              icon('sword') + (me.ready ? '取消就绪' : '就绪'),
              me.ready ? '撤回就绪继续整理' : '全员就绪后开始战斗',
              me.ready ? 'on' : 'gold',
            )
          : '');
    }
    return (
      '<div class="fp-skills"><div>' +
      skills(me.skills) +
      (shop?.order && (this.view.stage === 'Prep' || this.view.stage === 'Battle') ? '<small data-order>'+orderStatus(shop.order)+'</small>' : '') +
      (me.last_stand ? '<small>最后一搏</small>' : '') +
      (me.skills.some(s=>s.code==='K01') && me.deck.filter(weapon).length!==1
        ? '<small class="fp-offline">孤注一掷未生效 · 需恰好一把武器</small>' : '') +
      '</div>' +
      (this.battle ? '<span class="fp-totals" data-live="stats"></span>' : '') +
      '<span class="fp-space">' +
      icon('gun') +
      counts +
      '</span></div>' +
      deck('deck', me.deck, me.capacity, me) +
      (quick ? '<div class="fp-actions">' + quick + '</div>' : '')
    );
  }
  private bossName() {
    const boss=this.view.wave.findIndex((n,i)=>i>=5 && n>0);
    return boss<0?'':monsterInfo(boss,this.view.alternate)[0];
  }
  private intelList() {
    const v = this.view;
    return (
      '<div class="fp-enemies">' +
      v.wave
        .map((n, k) =>
          !n
            ? ''
            : '<button class="fp-enemy" data-enemy="' +
              k +
              '" aria-label="' +
              monsterInfo(k,v.alternate)[0] +
              '">' +
              (k === v.elite ? icon('crown') : '') +
              (v.armor?.[k] ? '<small class="fp-armor">护甲 ' + v.armor[k] + '%</small>' : '') +
              img(enemyPortrait(k,v.alternate)) +
              '<div>×' +
              n +
              (v.wave_hp?.[k] == null ? '' : '<span>' + icon('heart') + v.wave_hp[k] + '</span>') +
              '</div></button>',
        )
        .join('') +
      '</div>'
    );
  }
  private station() {
    const p = this.shop,
      seat = this.seat;
    if (this.bag)
      return (
        '<div class="fp-storage"><div class="fp-sell" data-sell>' +
        icon('sell') +
        '<span data-sale>拖到此处出售</span>' +
        btn('chest', icon('close'), '收起装备箱') +
        '</div>' +
        deck('bag', p.bag, 10) +
        '</div>'
      );
    if (this.intel || seat.stop > 5 || !this.view.personal) {
      const heading = [3, 6, 9].includes(this.view.day)
        ? '精英来袭'
        : this.view.wave.slice(5).some(Boolean)
          ? '首领来袭 · '+this.bossName()
          : '今晚敌情';
      const close = this.intel ? btn('intel', icon('close'), '返回') : '';
      return (
        '<div class="fp-counter"><div class="fp-heading">' +
        icon('sword') +
        heading +
        close +
        '</div>' +
        this.intelList() +
        '<div class="fp-foot">' +
        (this.bossName() ? '<small class="fp-plan">'+esc(monsterInfo(this.view.wave.findIndex((n,i)=>i>=5 && n>0),this.view.alternate)[3])+'</small>' : '') +
        (seat.ready ? '<span class="fp-waiting">' + icon('check') + ' 等待队友</span>' : '') +
        '</div></div>'
      );
    }
    const forecast=this.view.forecast;
    const nextBoss=forecast && forecast[0]>this.view.day ?
      '<span class="fp-forecast" '+hint(monsterInfo(forecast[1],forecast[2])[3])+'>'+
      icon('crown')+' 第 '+forecast[0]+' 夜 · '+monsterInfo(forecast[1],forecast[2])[0]+'</span>':'';
    if (seat.choices?.length) {
      const lacksFreeze=seat.stop===1 && this.view.day>1 && !seat.skills.some(s=>s.code==='K15') &&
        !seat.deck.some(b=>['B38','B75'].includes(b.code));
      const choices = seat.choices.map((r,i) =>
        '<button class="fp-route fp-draft" data-act="draft" data-index="'+i+'">' +
        picture(r) + '<b>'+esc(label(r))+'</b><small>'+mark(desc(r))+'</small>'+
        (lacksFreeze && r.code==='K18'?'<small class="fp-choice-note">当前缺少冻结来源</small>':'')+'</button>').join('');
      return '<div class="fp-counter"><div class="fp-heading">选择技能 · 第 '+(seat.skills.length+1)+' / 3 次'+nextBoss+'</div><div class="fp-routes">'+choices+'</div></div>';
    }
    if (p.event_options?.length) {
      const eligible = [...seat.deck,...p.bag].filter(b => p.event_targets?.includes(b.id));
      const buttons = eligible.length ? eligible.map(b => btn('resolve', picture(b)+esc(label(b)),
        this.eventPreview(p.location,b), '', ' data-index="0" data-item="'+b.id+'" style="border-color:'+colors[b.rank]+'"')).join('')
        : p.event_options.map((name,i) => {
          const auction=p.location==='军械拍卖会';
          const rank=auction ? 3 : p.location==='装备展示会' ? 2 :
            [...seat.deck,...p.bag].find(b => b.id===p.event_source)?.rank ?? 0;
          const r={code:name,rank};
          const price=auction?money(Math.ceil([0,16,22,28][span(r)]*7/10)):'';
          return btn('resolve',catalog[name]?picture(r)+esc(label(r))+price:esc(name),
            catalog[name]?infoText(r):name,'',' data-index="'+i+'"');
        }).join('');
      return '<div class="fp-counter"><div class="fp-heading">'+esc(p.location)+' · '+
        esc(p.location==='零件拆解' && p.event_source?'选择接收建筑':events[p.location])+'</div><div class="fp-services">'+buttons+
        '</div><div class="fp-foot">'+btn('next','放弃并离开','下一站')+'</div></div>';
    }
    if (!p.location) {
      const routes = p.routes
        .map((route, i) => {
          const free = !route.name.endsWith('店') && !specialStores[route.name];
          const grade = route.quality ?? 0;
          const title = route.name === '附魔' && route.preview.length
            ? label(route.preview[0]) + '附魔' : routeTitle(route.name, grade);
          return (
            '<button type="button" class="fp-route' +
            (free ? ' fp-event' : '') +
            '" data-act="visit" data-index="' +
            i +
            '" ' +
            hint(title) +
            (free ? ' style="border-color:' + colors[grade] + '"' : '') +
            '><div class="fp-poster">' +
            (free ? '<b class="fp-event-grade" style="color:' + colors[grade] + '">' + grades[grade] + '</b>' : '') +
            routePoster(route.name, route.preview) +
            '</div><span>' +
            esc(title) +
            icon('next') +
            '</span>' + (events[route.name] || specialStores[route.name] ? '<small>'+esc(featureLabel(route.name))+'</small>':'') + '</button>'
          );
        })
        .join('');
      return (
        '<div class="fp-counter"><div class="fp-heading">' +
        icon('shop') +
        ' 第 ' +
        seat.stop +
        ' 站'+nextBoss+'</div><div class="fp-routes">' +
        routes +
        '</div></div>'
      );
    }
    const event = p.location === '补给' ? '补给金已到账' : p.bought && events[p.location] ? p.location+' · 已完成' : events[p.location];
    const shop = p.location==='武器' || p.location.endsWith('店') || !!specialStores[p.location];
    const shelves = shop ? Array.from({length:4}, (_,index) => p.offers.find((o,j)=>(o.shelf??j)===index)) : p.offers;
    const offers = shelves
      .map((o) => {
        if (!o) return '<div class="fp-sold">'+icon('check')+' 已售出</div>';
        const dim = seat.gold < o.price ? ' poor' : '';
        if (isSkill(o.code) || o.code[0] === 'E') {
          return (
            '<button type="button" class="fp-talent' +
            dim +
            '" data-zone="shop" data-id="' +
            o.id +
            '" aria-label="' +
            esc(label(o)) +
            '" style="--rim:' +
            colors[o.rank] +
            '">' +
            picture(o) +
            '<span>' +
            esc(label(o)) +
            '</span>' +
            money(o.price) +
            '</button>'
          );
        }
        return (
          '<div class="fp-product' + dim + '" style="--size:' + span(o) + '">' + card(o, 'shop') +
          (o.code.startsWith('B') && o.targets.length ? '<b class="fp-merge">升至' + grades[o.rank + 1] + '</b>' : '') + '</div>'
        );
      })
      .join('');
    const receipt = event
      ? '<div class="fp-receipt">' + icon('check') +
        (p.reward.length>1 ? p.reward.map(r=>artButton(r,'fp-skill')+esc(label(r))).join(' ') :
          p.reward.length
          ? p.reward.map((r) => picture(r) + '<div>' + info(r) + '</div>').join('') +
            (p.location === '拆箱' ? '+1 金' : '')
          : esc(event)) +
        '</div>'
      : '';
    return (
      '<div class="fp-counter"><div class="fp-heading">' +
      icon(event ? 'bag' : 'shop') +
      (event ? '已领取' : esc(routeTitle(p.location))) +
      '</div><div class="fp-offers'+(shop?' fp-shelves':'')+'">' +
      (receipt || offers || '<div class="fp-empty">' + icon('check') + ' 已售完</div>') +
      '</div><div class="fp-foot">' +
      (p.reroll
        ? btn(
            'roll',
            icon('refresh') +
              money(2),
            '换一批 · 每店一次',
          )
        : '') +
      '<div class="fp-flex"></div>' +
      btn(
        'next',
        (seat.stop === 5 ? '迎战' : '下一站') + icon('next'),
        event ? '结束这一站' : '离开后不再保留本次选择',
        'gold',
      ) +
      '</div></div>'
    );
  }
  private reviewRows(f:Frame) {
    const rows=(header:string[], lines:string[][]) =>
      '<div class="fp-breakdown"><table><thead><tr>'+header.map(s=>'<th>'+s+'</th>').join('')+
      '</tr></thead><tbody>'+lines.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></div>';
    if (this.tab === 'links') {
      const links = [...(f.links ?? [])].sort((a, b) => b.count - a.count);
      return rows(['提供状态', '触发联动', '效果', '次数'], links.map(link => [
        esc(this.view.seats[link.source].name), esc(this.view.seats[link.partner].name),
        esc(link.effect), String(link.count),
      ]));
    }
    if (this.tab==='wall') {
      if (!f.breaches?.length) return '<div class="fp-clean">'+icon('wall')+' 本夜无敌人击中城墙</div>';
      return rows(['时间','攻击来源','剩余生命','护盾抵挡','墙损'],f.breaches.map(b=>[
        b.time.toFixed(1)+'s', b.core?'熔岩核心':monsterInfo(b.kind,this.view.alternate)[0],
        String(b.hp), String(b.blocked), '<em>−'+b.lost+'</em>',
      ]));
    }
    const seat = this.view.seats[this.reportSeat];
    const turret=f.turrets.find(t=>t.seat===seat.seat_idx);
    if (!turret?.cards?.length) return '<div class="fp-clean">本夜没有建筑记录</div>';
    const items = turret.cards.map((c,i)=>({c, item:seat.deck[i]})).filter(r=>r.item)
      .sort((a,b)=>b.c.damage-a.c.damage);
    const share=(n:number)=>Math.round(1000*n/Math.max(1,turret.damage))/10+'%';
    const result=items.map(({c,item})=>[
      '<b style="color:'+colors[item.rank]+'">'+esc(label(item))+'</b>',
      String(c.damage),share(c.damage),String(c.uses),String(c.crits),String(c.support)
    ]);
    const indirect=turret.damage-total(items.map(({c})=>c.damage));
    if (indirect>0) result.push(['技能伤害',String(indirect),share(indirect),'—','—','—']);
    const support = '<span ' + hint('统计充能、加速、导电等辅助触发次数。常驻增伤计入受益建筑的伤害。') + '>辅助次数</span>';
    return rows(['建筑','有效伤害','个人占比','发动','暴击',support],result);
  }

  private report() {
    const v = this.view,
      f = v.report,
      done = v.stage === 'Finished',
      p = this.player;
    const heading = done ? (v.won ? '十二夜 · 胜利' : '城墙失守') : '第 ' + v.day + ' 夜 · 守住了';
    const top = Math.max(1, ...(f?.turrets.map((t) => t.damage) ?? []));
    const stats = v.seats
      .map((s) => {
        const st = f?.turrets.find((t) => t.seat === s.seat_idx);
        return (
          '<div class="fp-result" style="--team:' +
          seatColors[s.seat_idx] +
          '">' +
          portrait(s) +
          '<span>' +
          esc(s.name) +
          '</span>' +
          bar(st?.damage ?? 0, top) +
          '<b class="fp-avg">' +
          Math.round((st?.damage ?? 0) / Math.max(0.05, f?.time ?? 0)) +
          ' DPS</b>' +
          icon('burst') +
          (st?.damage ?? 0) +
          icon('bug') +
          (st?.kills ?? 0) +
          '<small>冻结 '+(st?.controls??0)+' · 联动 '+(st?.reactions??0)+'</small>' +
          (s.ready ? icon('check') : '') +
          '</div>'
        );
      })
      .join('');
    const pages = [['team', '队伍'], ['cards', '建筑'], ['wall', '墙损']];
    if (f?.links?.length) pages.push(['links', '联动']);
    const tabs = pages.map(([key, text]) =>
      btn('tab', text, text, this.tab === key ? 'on' : '', ' data-index="' + key + '"')).join('');
    const order = orderStatus(v.personal?.order, f?.turrets.find(t=>t.seat===v.me),true,v.wall>0);
    const bestLink=f?.links?.reduce((a,b)=>a.count>b.count?a:b, f.links[0]);
    const combo = bestLink && this.tab==='team' ?
      '<small class="fp-synergy">'+esc(v.seats[bestLink.source].name)+' → '+esc(v.seats[bestLink.partner].name)+
      ' · '+esc(bestLink.effect)+' ×'+bestLink.count+'</small>' : '';
    const actions = done
      ? btn('exit', icon('exit') + ' 回酒馆', '返回酒馆', 'gold')
      : p
        ? btn(
            'continue',
            p.ready ? icon('check') + ' 等待队友' : '下一天 ' + icon('next'),
            '查看下一天',
            'gold',
            p.ready ? ' disabled' : '',
          )
        : '';
    return (
      '<div class="fp-counter"><div class="fp-heading">' +
      icon(done && v.won ? 'crown' : 'sword') +
      heading + combo +
      '<div class="fp-flex"></div>' +
      icon('time') +
      (f?.time.toFixed(1) ?? 0) +
      's ' +
      icon('wall') +
      '−' +
      v.lost +
      (v.repaired ? ' +' + v.repaired : '') +
      '</div><div class="fp-recap">' +
      (this.tab==='team' || !f ? stats : this.reviewRows(f)) +
      '</div><div class="fp-foot">' +
      tabs +
      (this.tab==='cards' && v.seats.length>1 ? btn('report-player',esc(v.seats[this.reportSeat].name)+icon('next'),'切换玩家') : '') +
      (order ? '<small>'+esc(order)+'</small>' : '') +
      (v.personal?.reward.map((r) => artButton(r, 'fp-skill')).join('') || '') +
      '<div class="fp-flex"></div>' +
      actions +
      '</div></div>'
    );
  }
  private render() {
    this.tipAfter = performance.now() + 60;
    this.hide();
    this.top.innerHTML = this.header();
    this.panel.style.backgroundImage = this.battle ? '' : 'url(' + sprite('scene') + ')';
    this.panel.innerHTML = this.battle ? '' : this.view.stage === 'Prep' ? this.station() : this.report();
    this.board.innerHTML = this.rack();
    if (this.battle && this.frame) this.updateCounters(this.frame);
    if (this.pick) this.light(this.pick);
  }

  private piece(zone: Zone, id: number): Pick | undefined {
    const p = this.view.personal;
    const item =
      zone === 'deck'
        ? this.seat.deck.find((i) => i.id === id)
        : (zone === 'shop' ? p?.offers : zone === 'bag' ? p?.bag : p?.tray)?.find((i) => i.id === id);
    return item ? { zone, item } : undefined;
  }
  private from(el: HTMLElement) {
    return this.piece(el.dataset.zone as Zone, Number(el.dataset.id));
  }
  private valid(p: Pick, target: Item) {
    const a = p.item;
    if (a.id === target.id) return false;
    if ('targets' in a) return a.targets.includes(target.id);
    if (a.code[0] === 'J') return suitable(a.code, target);
    return (
      a.code === target.code &&
      a.rank === target.rank &&
      a.rank < catalog[a.code].max &&
      !a.enchant &&
      !a.loot.length &&
      !a.burn &&
      !a.bank &&
      !a.damage
    );
  }
  private glowOff() {
    this.shell
      .querySelectorAll('.fp-lit,.fp-chosen')
      .forEach((el) => el.classList.remove('fp-lit', 'fp-chosen'));
  }
  private light(p: Pick) {
    this.glowOff();
    this.shell.querySelectorAll<HTMLElement>('.fp-card,.fp-talent').forEach((el) => {
      const t = this.from(el);
      if (!t) return;
      if (t.item.id === p.item.id) el.classList.add('fp-chosen');
      else if ('slot' in t.item && this.valid(p, t.item)) el.classList.add('fp-lit');
    });
  }
  private eventPreview(location: string, item: Item) {
    if(location==='废品回收站') return this.saleText(item,2);
    const upgrade = ['熟练铁匠','军工流水线','遗迹锻炉'].includes(location);
    const result = upgrade ? { ...item, rank: item.rank + 1 } : item;
    return (upgrade ? '升至' + grades[result.rank] + ' · ' : '') +
      infoText(result) + this.previewText(0, item.id);
  }
  private previewText(source:number,target:number) {
    const preview=this.shop?.previews?.find(p=>p.source===source && p.target===target);
    if(!preview) return '';
    const a=panelText(preview.before), b=panelText(preview.after);
    return a !== b ? ' ' + (a || '无基础数值') + ' → ' + (b || '无基础数值') : '';
  }
  private comparison(source: Piece, target:Item) {
    const upgraded=source.code.startsWith('B');
    const rule=upgraded ? info({code:target.code,rank:target.rank+1}) : info(source);
    const prior = source.code.startsWith('E') && target.enchant ?
      '替换 '+esc(catalog[target.enchant].name)+' · ' : '';
    return '<strong>'+esc(label(target))+' · '+prior+(upgraded?'升品':'强化')+'</strong>'+
      rule + '<div class="fp-good">'+mark(this.previewText(source.id,target.id))+'</div>';
  }
  private send(action: unknown) {
    if (typeof action === 'object' && action) {
      if ('Buy' in action || 'TradeIn' in action) sound('buy');
      if ('Visit' in action) sound('shop');
      if ('Apply' in action || 'Event' in action) sound('upgrade');
    } else if (action==='Reroll') sound('shop');
    this.hide();
    this.pick = undefined;
    this.glowOff();
    this.board.querySelector('.fp-cancel')?.remove();
    this.cb.sendAction(action);
  }
  private buy(p: Pick, bag = false, slot?: number, target?: number) {
    if (!('price' in p.item)) return;
    if (p.item.price > this.seat.gold) return this.note('还差 ' + (p.item.price - this.seat.gold) + ' 金');
    this.send({ Buy: { id: p.item.id, bag, slot, target } });
  }
  private enhance(p: Pick, target: Item) {
    const apply = () =>
      p.zone === 'shop'
        ? this.buy(p, false, undefined, target.id)
        : this.send({ Apply: { id: p.item.id, target: target.id } });
    if (p.item.code.startsWith('E') && target.enchant) {
      this.confirm('替换附魔', info({ code: target.enchant, rank: 0 }) + '<hr>' + info(p.item), apply);
    } else if (p.item.code.startsWith('B')) {
      this.confirm(
        '合并升品',
        info({ ...target, rank: target.rank + 1 }) + ('price' in p.item ? money(p.item.price) : ''),
        apply,
      );
    } else apply();
  }
  private tradePreview(item:Piece, slot:number) {
    if (!('price' in item) || !item.code.startsWith('B') || item.targets.length ||
        slot<0 || slot+span(item)>this.seat.capacity) return;
    const sell=this.seat.deck.filter(b=>b.slot<slot+span(item) && b.slot+span(b)>slot);
    const net=item.price-total(sell.map(b=>b.sale));
    const deck=this.seat.deck.filter(b=>!sell.includes(b));
    const before=this.seat.deck.filter(weapon).length;
    const after=deck.filter(weapon).length+Number(weapon(item));
    const warning=this.seat.skills.some(s=>s.code==='K01') && (before===1)!==(after===1)
      ? '<div class="fp-warn">孤注一掷'+(after===1?'生效 · 弹数和直击翻倍':'失效 · 取消弹数和直击翻倍')+'</div>':'';
    const lines=sell.map(b=>'<div>出售 '+esc(this.saleText(b))+'</div>').join('');
    const cost=net>=0?'净花费 '+net+' 金':'净收入 '+(-net)+' 金';
    const html='<strong>试摆 · '+esc(label(item))+' · '+span(item)+' 格</strong>'+lines+
      '<div class="fp-good">'+cost+' · 余额 '+(this.seat.gold-net)+'</div>'+warning;
    return {html,net,sell:sell.map(b=>b.id)};
  }
  private place(p: Pick, bag: boolean, slot?: number, target?: Item) {
    if ('targets' in p.item && p.item.code[0] === 'B' && p.item.targets.length) return this.buy(p);
    if (target && this.valid(p, target)) return this.enhance(p, target);
    const { item } = p,
      id = item.id,
      type = item.code[0];
    if (type === 'E' || (type === 'J' && (!bag || (target && target.code[0] === 'B'))))
      return this.note('请放到亮起的装备上');
    const rack = bag ? this.shop.bag : this.seat.deck;
    const size = span(item),
      cap = bag ? 10 : this.seat.capacity;
    if (slot === undefined) {
      slot = Array.from({ length: cap }, (_, i) => i).find(
        (i) =>
          i + size <= cap && rack.every((x) => x.id === id || i + size <= x.slot || i >= x.slot + span(x)),
      );
    }
    if (slot === undefined || slot + size > cap || slot < 0)
      return this.note('需要 ' + size + ' 个相连的空格');
    if (p.zone === 'shop') {
      const trial=bag?undefined:this.tradePreview(item,slot);
      if (trial?.sell.length) {
        if (trial.net>this.seat.gold) return this.note('还差 '+(trial.net-this.seat.gold)+' 金');
        return this.confirm('换阵购买', trial.html, () =>
          this.send({ TradeIn: { id,slot,sell:trial.sell } }));
      }
      if (rack.some((x) => slot! < x.slot + span(x) && slot! + size > x.slot))
        return this.note('请放入空格，或拖到同级装备升品');
      return this.buy(p, bag, slot);
    }
    this.send({ Move: { id, bag, slot } });
  }
  private saleText(item:Item, factor=1) {
    const enchant = item.enchant ? ' · '+catalog[item.enchant].name+'附魔' : '';
    return grades[item.rank]+' · '+label(item)+enchant+' · +'+item.sale*factor+' 金';
  }
  private sell(p: Pick) {
    const item = p.item;
    if (!('sale' in item)) return;
    this.send({ Sell: { id: item.id } });
  }
  private note(text: string) {
    clearTimeout(this.timer);
    this.toasts.textContent = text;
    this.toasts.hidden = false;
    this.timer = window.setTimeout(() => (this.toasts.hidden = true), 1700);
  }
  private close() {
    this.pending = undefined;
    this.modal.hidden = true;
    this.modal.replaceChildren();
    this.hide();
  }
  private confirm(title: string, body: string, yes?: () => void) {
    this.hide();
    this.pending = yes;
    this.modal.innerHTML =
      '<div role="dialog" aria-modal="true" class="fp-box"><div class="fp-heading">' +
      title +
      btn('close', icon('close'), '关闭') +
      '</div><div class="fp-body">' +
      body +
      '</div>' +
      (yes
        ? '<div class="fp-foot">' +
          btn('close', '取消', '取消') +
          btn('confirm', '确认', '确认', 'gold') +
          '</div>'
        : '') +
      '</div>';
    this.modal.hidden = false;
    this.modal.querySelector('button')?.focus();
  }
  private inspect(id: number) {
    const p = this.view.seats.find((s) => s.seat_idx === id);
    if (!p) return;
    this.confirm(
      '出战阵容',
      '<div class="fp-roster">' +
        overview(p, this.frame) +
        '</div><div class="fp-badges">' +
        p.deck.map((r) => artButton(r, 'fp-skill')).join('') +
        '</div>',
    );
  }
  private help() {
    this.confirm(
      '火力过载',
      [
        ['shop', '首站选武器，之后每天五站，选商店或事件。全员就绪后迎战，守住十二夜获胜。'],
        ['gun', '拖到炮架空位上阵，同排拖动自动让位。把商品拖到已占用的格子可试摆，确认后卖掉覆盖的建筑并购买。'],
        ['boltUp', '购买同款自动升品，背包也算。钻石满级后退出商店。'],
        ['bag', '按 B 开箱，拖入收纳。拖到上方出售。战利品拖至亮起的装备上使用。'],
        ['bag', '存钱罐和工具箱放在箱里也会结算。箱满时在托盘领取战利品。'],
        ['shop', '物品店第 7 天起至少一件黄金或更高，第 10 天起至少一件钻石。'],
        ['aim', '点击敌人集火，按住拖动接管炮台，准星按钮锁定手动模式。'],
        ['fire', '灼烧每 0.5 秒、毒素每秒结算。每个来源独立暴击、计入直击，每跳扣除 10% 层数，向上取整。'],
        ['poison', '护甲按百分比减免子弹与灼烧伤害，毒素无视护甲。潮湿使敌人减速 20%，受到的直击伤害增加 10%。'],
        ['bolt', '黄圈闪电表示导电。全队直击含火毒跳伤，等伤弹射 1 次，单体不回弹。首领每受 3 次冻结触发 1 秒冰裂，间隔 4 秒。'],
        ['burst', 'DPS 取最近 3 秒的实际伤害，旁边是本夜总伤害。战报显示本夜平均 DPS。'],
        ['heart', '共用 100 点耐久。开局、第 5 和第 10 夜后各选一项技能。'],
      ]
        .map(([k, s]) => '<div class="fp-row">' + icon(k) + s + '</div>')
        .join(''),
    );
  }
  private hide() {
    this.tip.hidden = true;
    this.pinned = false;
    this.tipAnchor = undefined;
    if (!this.drag && !this.pick) this.glowOff();
  }
  // Transform pointer and overlay positions through the tavern's rotated portrait stage.
  private map(x: number, y: number) {
    const root = this.shell.getBoundingClientRect();
    return document.body.dataset.stageRotated === '1'
      ? {
          x: ((y - root.top) / root.height) * this.shell.clientWidth,
          y: ((root.right - x) / root.width) * this.shell.clientHeight,
        }
      : {
          x: ((x - root.left) / root.width) * this.shell.clientWidth,
          y: ((y - root.top) / root.height) * this.shell.clientHeight,
        };
  }
  private bounds(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    const u = this.map(r.left, r.top),
      v = this.map(r.right, r.bottom);
    return { x: Math.min(u.x, v.x), y: Math.min(u.y, v.y), w: Math.abs(v.x - u.x), h: Math.abs(v.y - u.y) };
  }
  private explain(p: Pick, pin: boolean) {
    const r = p.item,
      entry = catalog[r.code];
    let content = info(r),
      actions = '';
    if (['B14','B100','B101','B102','B103','B104'].includes(r.code))
      content+='<small class="fp-good">导电 · 全队直击含火毒跳伤，额外弹射 1 次。单体不回弹，弹射不连锁。</small>';
    if (entry.target) content += '<small>' + esc(entry.target) + '</small>';
    if ('slot' in r) {
      if (r.links?.length) content += '<small class="fp-good">'+esc(r.links.join(' · '))+'</small>';
      const live=this.livePanels[this.seat.deck.findIndex(b=>b.id===r.id)] ?? r.ultimate;
      if (live && panelText(live)) {
        const nextVolley = this.battle && r.code === 'B71' ? '下轮 ' : '';
        content += '<small class="fp-good" data-panel-id="' + r.id + '">' + mark(nextVolley + panelText(live)) + '</small>';
      }
      if (r.extra_round) content += '<small>战术演习 · 今夜首轮连发</small>';
      if (r.drill_shot) content += '<small>应急改装 · 今夜多射 1 发</small>';
      if (r.precision) content += '<small>已精密装填</small>';
      if (r.compact) content += '<small>已微型化</small>';
      if (r.machined) content += '<small>精密车床 · 读条 −20%</small>';
      if (r.extra_shots) content += '<small>额外弹丸 +'+r.extra_shots+'</small>';
      if (r.enchant)
        content +=
          '<hr>' +
          rune(r.enchant) +
          esc(label({ code: r.enchant, rank: 0 })) +
          ' ' +
          mark(catalog[r.enchant].desc[0]);
      if (r.damage || r.burn || r.bank)
        content +=
          '<hr>' +
          (r.damage ? icon('shot') + ' +' + r.damage : '') +
          (r.burn ? icon('fire') + ' +' + r.burn : '') +
          (r.bank ? money(r.bank) : '');
      if (r.loot.length)
        content +=
          '<hr>' + r.loot.map((l) => '<small>' + esc(label(l)) + ' · ' + mark(desc(l)) + '</small>').join('');
      if (r.code[0] === 'B' && p.zone === 'deck') {
        const peers = neighbors(r, this.seat.deck),
          active = links(r, this.seat.deck);
        if (r.code === 'B69' && r.ultimate) {
          const { damage, shots, fire, cooldown } = r.ultimate;
          content +=
            '<small class="fp-good">' +
            mark(`开战时每轮 ${shots} 发，每发 ${damage} 伤、${fire} 层灼烧，冷却 ${cooldown}s。`) +
            '</small>';
        }
        if (r.code === 'B73' && !active[0])
          content += '<small class="fp-warn">两侧各紧挨一件能发动的装备，互相提供双发。</small>';
        if (r.code === 'B37' && !active[0])
          content += '<small class="fp-warn">两侧都要紧挨读条装备。左边越快，越容易攒满。</small>';
        if (r.code === 'B39') {
          const missing = 3 - timerTypes(this.seat.deck);
          if (missing > 0)
            content += '<small class="fp-warn">还缺 ' + missing + ' 种不同的读条装备。</small>';
          else if (!gun(peers[1]))
            content += '<small class="fp-warn">右边紧挨读条武器可让它额外开火。</small>';
        }
        if (active.some(Boolean))
          content +=
            '<small class="fp-good">' +
            active.map((on, i) => (on ? icon(i ? 'next' : 'left') + esc(label(peers[i]!)) : '')).join(' ') +
            '</small>';
      }
      if (this.editable) {
        if (p.zone !== 'deck' && r.code[0] !== 'J') actions += btn('equip', '上阵', '上阵', 'gold');
        if (p.zone !== 'bag') actions += btn('stash', icon('bag'), '存放');
        actions += btn('sell', icon('sell') + money(r.sale), '出售');
      }
    } else {
      if (r.code.startsWith('B') && r.targets.length) {
        const target=[...this.seat.deck,...this.shop.bag].find(b=>b.id===r.targets[0]);
        if (target) content+='<hr>'+this.comparison(r,target);
      }
      if (r.enchant) content += '<hr>'+info({code:r.enchant,rank:0});
      if (isSkill(r.code)) actions = btn('learn', icon('plus') + ' 学习 ' + money(r.price), '学习', 'gold');
      else {
        const merge = r.code[0] === 'B' && r.targets.length > 0;
        if (merge) actions = btn('equip', '升至' + grades[r.rank+1] + money(r.price), '原地合成', 'gold');
        else if (r.code[0] === 'B') actions += btn('equip', icon('gun') + ' 上阵', '购买并上阵', 'gold');
        if (!merge && r.code[0] !== 'E') actions += btn('stash', icon('bag') + ' 存放', '购买并存放');
        if (r.targets.length)
          content +=
            '<small class="fp-good">' +
            (r.code[0] === 'B' ? '购买后原地升品，保留附魔与战利品' : '点选或拖到亮起的装备上') +
            '</small>';
        if (r.code[0] === 'E' && !r.targets.length) content += '<small>没有合适的装备</small>';
      }
      if (r.price > this.seat.gold)
        content += '<small class="fp-warn">还差 ' + (r.price - this.seat.gold) + ' 金</small>';
    }
    return content + (actions && pin && this.editable ? '<div class="fp-foot">' + actions + '</div>' : '');
  }
  private show(anchor: HTMLElement, pin = false) {
    if (!this.view || this.drag?.clone) return;
    const a = anchor.dataset;
    if (this.pinned && !pin) {
      const target = a.zone && this.pick ? this.from(anchor)?.item : undefined;
      if (!this.pick || !target || !('slot' in target) || !this.valid(this.pick, target)) return;
    }
    let text = '';
    if (a.zone) {
      const p = this.from(anchor);
      if (!p) return;
      if (this.editable && !this.pick) this.light(p);
      text = this.pick && 'slot' in p.item && this.valid(this.pick,p.item)
        ? this.comparison(this.pick.item,p.item) : this.explain(p,pin);
    } else if (a.ref) text = info({ code: a.ref, rank: Number(a.q) });
    else if (a.seat) {
      const s = this.view.seats.find((x) => x.seat_idx === Number(a.seat));
      if (s) text = overview(s, this.frame);
    } else if (a.enemy) {
      const kind = Number(a.enemy);
      const [name, speed, harm, action, tip] = monsterInfo(kind,this.view.alternate);
      const heal = 25 * this.view.seats.length;
      text =
        '<strong>' +
        name +
        '<small>' +
        icon('haste') +
        speed +
        ' ' +
        icon('wall') +
        ' −' +
        harm +
        '</small></strong>' +
        '护甲 '+(this.view.armor?.[kind] ?? 0)+'% · 子弹和灼烧按比例减伤，毒素无视护甲。<hr>' +
        mark(action.replace('{heal}', String(heal))) +
        '<hr>' +
        esc(tip);
    } else if (a.act === 'visit') {
      const route = this.shop.routes[Number(a.index)];
      text = route.preview.length
        ? route.preview.map(info).join('<hr>')
        : '<strong>' + esc(routeTitle(route.name, route.quality)) + '</strong>' + featureLabel(route.name);
    } else if (a.hint && a.hint !== anchor.textContent?.trim()) text = esc(a.hint);
    if (!text) return;
    this.tip.className = 'fp-tip' + (pin ? ' pinned' : '') + (a.seat ? ' wide' : '');
    this.tip.innerHTML = text;
    this.tip.hidden = false;
    this.pinned = pin;
    const b = this.bounds(anchor),
      tw = this.tip.offsetWidth,
      th = this.tip.offsetHeight;
    const x = b.x + b.w + tw + 14 <= this.shell.clientWidth ? b.x + b.w + 10 : b.x - tw - 10;
    this.tip.style.left = Math.max(6, Math.min(this.shell.clientWidth - tw - 6, x)) + 'px';
    this.tip.style.top =
      Math.max(6, Math.min(this.shell.clientHeight - th - 6, b.y + b.h / 2 - th / 2)) + 'px';
  }
  private anchor = (e: Event) => (e.target as Element)?.closest<HTMLElement>('button,[data-hint]');
  private over = (e: PointerEvent) => {
    if (
      e.pointerType === 'touch' ||
      performance.now() < this.tipAfter ||
      this.tip.contains(e.target as Element)
    )
      return;
    const a = this.anchor(e);
    if (a && !a.contains(e.relatedTarget as Node)) this.show(a);
  };
  private out = (e: PointerEvent) => {
    const a = this.anchor(e);
    if (a && !a.contains(e.relatedTarget as Node) && !this.pinned) this.hide();
  };
  private focus = (e: FocusEvent) => {
    const a = this.anchor(e);
    if (a?.matches(':focus-visible') && !this.tip.contains(a) && !this.drag) this.show(a);
  };
  private clearPick() {
    this.pick = undefined;
    this.hide();
    this.glowOff();
    this.board.querySelector('.fp-cancel')?.remove();
  }
  private click = (e: MouseEvent) => {
    e.stopPropagation();
    if (!this.view || performance.now() < this.suppress) return;
    const el = this.anchor(e);
    if (!el) {
      if (e.target === this.modal) return this.close();
      const spot = (e.target as Element).closest<HTMLElement>('[data-spot]');
      if (
        this.editable &&
        spot &&
        this.pick &&
        !spot.classList.contains('locked') &&
        !isSkill(this.pick.item.code)
      )
        return this.place(
          this.pick,
          spot.closest<HTMLElement>('[data-rack]')?.dataset.rack === 'bag',
          Number(spot.dataset.spot),
        );
      if (!this.tip.contains(e.target as Node)) this.clearPick();
      return;
    }
    const { act, index, seat, zone } = el.dataset,
      p = this.pick;
    if (seat) return this.inspect(+seat);
    if (zone) {
      const target = this.from(el);
      if (!target) return;
      if (this.editable) {
        if (p && 'slot' in target.item && this.valid(p, target.item)) return this.enhance(p, target.item);
        if (p && p.item.id === target.item.id && this.pinned) return this.clearPick();
        this.clearPick();
        this.pick = target;
        this.light(target);
        this.board
          .querySelector('.fp-actions .fp-flex')
          ?.insertAdjacentHTML(
            'afterend',
            btn('cancel', picture(target.item) + icon('close'), '取消选择', 'fp-cancel'),
          );
      }
      return this.show(el, true);
    }
    if (!act) {
      if (this.pinned && this.tipAnchor === el) this.hide();
      else {
        this.tipAnchor = el;
        this.show(el, true);
      }
      return;
    }
    this.hide();
    switch (act) {
      case 'fp-audio':
        FirepowerAudio.toggleMute();
        this.top.innerHTML = this.header();
        break;
      case 'group':
      case 'armor':
        if (act==='group') this.group=!this.group;
        else this.armor=(this.armor+20)%100;
        this.top.innerHTML=this.header();
        this.livePanels=[];
        this.send({ Range: { group:this.group, armor:this.armor } });
        break;
      case 'tab':
        this.tab = index ?? 'team';
        this.panel.innerHTML=this.report();
        break;
      case 'report-player':
        this.hide();
        this.reportSeat=(this.reportSeat+1)%this.view.seats.length;
        this.panel.innerHTML=this.report();
        break;
      case 'test':
        this.send({ Practice: { active: true } });
        break;
      case 'end':
        this.send({ Practice: { active: false } });
        break;
      case 'aim':
        this.manual = !this.manual;
        this.renderer.setManual(this.manual);
        this.top.innerHTML = this.header();
        if (this.frame) this.updateCounters(this.frame);
        break;
      case 'help':
        this.help();
        break;
      case 'close':
        this.close();
        break;
      case 'confirm': {
        const yes = this.pending;
        this.close();
        yes?.();
        break;
      }
      case 'cancel':
        this.clearPick();
        break;
      case 'draft':
        this.send({ Event: { choice:Number(index) } });
        break;
      case 'resolve': {
        const target = Number(el.dataset.item) || undefined;
        const apply = () => this.send({ Event:{choice:Number(index),target} });
        if (this.shop.location==='废品回收站' || (this.shop.location==='零件拆解' && this.shop.event_source)
            || (this.shop.location==='武器重铸' && this.shop.event_source)) {
          const item = [...this.seat.deck,...this.shop.bag].find(i=>i.id===(this.shop.event_source||target));
          const details = item && this.shop.location==='废品回收站' ? this.saleText(item,2) :
            (item ? grades[item.rank]+' · '+label(item)+' · ' : '') + events[this.shop.location];
          this.confirm(this.shop.location,esc(details)+'，确认执行？',apply);
        } else apply();
        break;
      }
      case 'visit':
        this.send({ Visit: { index: Number(index) } });
        break;
      case 'next':
        this.send('Next');
        break;
      case 'roll':
        this.send('Reroll');
        break;
      case 'equip':
      case 'stash':
        if (p) this.place(p, act === 'stash');
        break;
      case 'learn':
        if (p) this.buy(p);
        break;
      case 'sell':
        if (p) this.sell(p);
        break;
      case 'chest':
        this.bag = !this.bag;
        this.intel = false;
        this.render();
        break;
      case 'intel':
        this.intel = !this.intel;
        this.bag = false;
        this.clearPick();
        this.render();
        break;
      case 'ready':
        if (this.shop.tray.length) return this.note('先取走或出售托盘物品');
        this.send({ Ready: { ready: !this.seat.ready } });
        break;
      case 'continue':
        this.send('Continue');
        break;
      case 'leave':
        if (!this.player) this.cb.onReturnToHall();
        else
          this.confirm('返回酒馆', '结束本桌所有人的对局？本局进度会丢失。', () => this.cb.onReturnToHall());
        break;
      case 'exit':
        this.cb.onReturnToHall();
        break;
    }
  };
  private key = (e: KeyboardEvent) => {
    if (
      !this.view ||
      (this.drag && e.key !== 'Escape') ||
      e.repeat ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target instanceof HTMLInputElement
    )
      return;
    if (e.key === 'Escape') {
      if (this.practice) this.send({ Practice: { active: false } });
      else if (this.drag) this.cancel();
      else if (!this.modal.hidden) this.close();
      else if (this.pinned || this.pick) this.clearPick();
      else if (this.bag || this.intel) {
        this.bag = this.intel = false;
        this.render();
      } else return;
    } else if (e.code === 'KeyB' && this.view.stage === 'Prep' && this.modal.hidden && this.player) {
      this.bag = !this.bag;
      this.intel = false;
      this.render();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };
  private down = (e: PointerEvent) => {
    if (!this.editable || this.drag || e.button !== 0 || !e.isPrimary || !this.modal.hidden) return;
    const el = this.anchor(e);
    if (!el?.dataset.zone) return;
    const p = this.from(el);
    if (!p || isSkill(p.item.code)) return;
    const origin = this.map(e.clientX, e.clientY),
      bounds = this.bounds(el);
    this.drag = { ...p, pointer: e.pointerId, origin, anchor: el, ratio: (origin.x - bounds.x) / bounds.w };
  };
  private clearDrop() {
    this.shell.querySelectorAll('.fp-drop').forEach((el) => el.classList.remove('fp-drop'));
  }
  private target(e: PointerEvent, d: Drag) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const rack = el?.closest<HTMLElement>('[data-rack]');
    if (rack) {
      const bag = rack.dataset.rack === 'bag';
      const r = this.bounds(rack),
        x = this.map(e.clientX, e.clientY).x;
      const i = el?.closest<HTMLElement>('[data-zone]');
      const t = i ? this.from(i)?.item : undefined;
      const target = t && 'slot' in t && t.id !== d.item.id ? t : undefined;
      const slot =
        target && span(target) === span(d.item)
          ? target.slot
          : Math.min(
              (bag ? 10 : this.seat.capacity) - span(d.item),
              Math.max(0, Math.round(((x - r.x) / r.w) * 10 - d.ratio * span(d.item))),
            );
      const targets =
        target && this.valid(d, target) && i
          ? [i]
          : Array.from(rack.querySelectorAll<HTMLElement>('[data-spot]')).slice(slot, slot + span(d.item));
      return { targets, trial: !bag && d.zone==='shop' ? this.tradePreview(d.item,slot) : undefined,
        drop: () => this.place(d, bag, slot, target) };
    }
    const chest = el?.closest<HTMLElement>('[data-act="chest"]');
    if (chest && d.zone !== 'bag') return { targets: [chest], drop: () => this.place(d, true) };
    if (d.zone !== 'shop' && el && ((this.panel.contains(el) && !this.bag) || el.closest('[data-sell]')))
      return { targets: [this.panel], drop: () => this.sell(d) };
  }
  private move = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.pointer !== e.pointerId) return;
    const pt = this.map(e.clientX, e.clientY);
    if (!d.clone) {
      if (Math.hypot(pt.x - d.origin.x, pt.y - d.origin.y) < 7) return;
      this.clearPick();
      d.clone = d.anchor.cloneNode(true) as HTMLElement;
      d.clone.removeAttribute('data-zone');
      d.clone.style.width = this.bounds(d.anchor).w + 'px';
      d.clone.style.height = this.bounds(d.anchor).h + 'px';
      this.ghost.replaceChildren(d.clone);
      this.light(d);
      this.shell.classList.add('dragging');
      if (d.zone !== 'shop') {
        this.panel.classList.add('selling');
        this.panel.dataset.amount = '出售  '+('sale' in d.item ? this.saleText(d.item) : '');
        const price=this.panel.querySelector('[data-sale]');
        if (price) price.textContent=this.panel.dataset.amount;
      }
    }
    this.ghost.style.transform =
      'translate(' +
      Math.round(pt.x - d.ratio * d.clone.offsetWidth) +
      'px,' +
      Math.round(pt.y - d.clone.offsetHeight * 0.5) +
      'px)';
    this.clearDrop();
    const drop=this.target(e,d);
    drop?.targets.forEach(el=>el.classList.add('fp-drop'));
    const el=drop?.targets[0];
    const target=el?.dataset.zone ? this.from(el)?.item : undefined;
    const preview=target && 'slot' in target && this.valid(d,target) ? this.comparison(d.item,target) :
      drop && 'trial' in drop ? drop.trial?.html : undefined;
    if (el && preview) {
      this.tip.className='fp-tip fp-preview';
      this.tip.innerHTML=preview;
      this.tip.hidden=false;
      const b=this.bounds(el);
      this.tip.style.left=Math.max(6, Math.min(b.x, this.shell.clientWidth-this.tip.offsetWidth-6))+'px';
      this.tip.style.top=Math.max(6, b.y-this.tip.offsetHeight-10)+'px';
    } else this.tip.hidden=true;
  };
  private up = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.pointer !== e.pointerId) return;
    this.drag = undefined;
    if (!d.clone) {
      this.flush();
      return;
    }
    this.suppress = performance.now() + 105;
    const where = this.target(e, d);
    this.cancel();
    where?.drop();
  };
  private flush() {
    if (this.deferred) this.syncView(this.deferred);
  }
  private cancel = () => {
    this.drag = undefined;
    this.ghost.replaceChildren();
    if (this.tip.classList.contains("fp-preview")) this.tip.hidden=true;
    this.panel.classList.remove('selling');
    const price=this.panel.querySelector('[data-sale]');
    if (price) price.textContent='拖到此处出售';
    this.shell.classList.remove('dragging');
    this.clearDrop();
    this.glowOff();
    this.flush();
  };
}
