import {
  AFFIX_NAMES,
  BUILDING_BY_KIND,
  BUILDINGS,
  CARRIER_NAMES,
  ENEMY_META,
  MODULE_BY_KIND,
  MODULES,
  ROUTE_NAMES,
  SEAT_COLORS,
  SEAT_LABELS,
  SPECIAL_MAT_META,
} from './catalog';
import { FirepowerCanvasRenderer, GraphicsMode } from './renderer';

export interface FirepowerCallbacks {
  sendAction: (fpAction: any) => void;
  sendAim: (active: boolean, x: number, y: number) => void;
  onReturnToHall: () => void;
}

type DrawerTab = 'shop' | 'craft' | 'intel' | 'team';

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class FirepowerController {
  private container: HTMLElement;
  private cb: FirepowerCallbacks;
  private renderer: FirepowerCanvasRenderer | null = null;
  private view: any = null;
  private lastFrame: any = null;

  // Persistent DOM anchors (never destroyed during battle -> rock-solid 60 FPS)
  private topBarEl!: HTMLElement;
  private canvasEl!: HTMLCanvasElement;
  private overlayEl!: HTMLElement;
  private deckBarEl!: HTMLElement;
  private bossBarEl!: HTMLElement;

  // Local UI state
  private drawerOpen = true;
  private drawerTab: DrawerTab = 'shop';
  private selectedBuildingId: number | null = null;
  private inspectSeatIdx: number | null = null;
  private lastStage = '';
  private lastViewKey = '';

  constructor(container: HTMLElement, cb: FirepowerCallbacks) {
    this.container = container;
    this.cb = cb;
    this.buildShell();
    this.bindEvents();
  }

  private buildShell() {
    this.container.innerHTML = `
      <div class="fp-shell">
        <div class="fp-topbar" id="fp-topbar"></div>
        <div class="fp-stage-wrap">
          <div class="fp-bossbar" id="fp-bossbar" style="display:none"></div>
          <canvas class="fp-canvas" id="fp-canvas"></canvas>
          <div class="fp-overlay-layer" id="fp-overlay"></div>
        </div>
        <div class="fp-deckbar" id="fp-deckbar"></div>
      </div>
    `;
    this.topBarEl = this.container.querySelector('#fp-topbar')!;
    this.bossBarEl = this.container.querySelector('#fp-bossbar')!;
    this.canvasEl = this.container.querySelector('#fp-canvas')!;
    this.overlayEl = this.container.querySelector('#fp-overlay')!;
    this.deckBarEl = this.container.querySelector('#fp-deckbar')!;

    this.renderer = new FirepowerCanvasRenderer(this.canvasEl, {
      onAimChange: (active, x, y) => this.cb.sendAim(active, x, y),
      onSelectSeat: (seatIdx) => {
        this.inspectSeatIdx = seatIdx;
        if (this.view?.stage === 'Prep' || this.view?.stage === 'Intermission') {
          this.drawerTab = 'team';
          this.drawerOpen = true;
          this.renderPanels();
        }
      },
    });
  }

  private bindEvents() {
    this.container.addEventListener('click', this.onClick);
    window.addEventListener('keydown', this.onKeyDown);
  }

  public dispose() {
    this.container.removeEventListener('click', this.onClick);
    window.removeEventListener('keydown', this.onKeyDown);
    this.renderer?.dispose();
    this.renderer = null;
    this.container.innerHTML = '';
  }

  public syncView(view: any) {
    if (!view) return;
    const prevStage = this.lastStage;
    this.view = view;
    this.lastStage = view.stage;
    this.renderer?.setView(view);
    this.renderer?.resize();

    if (prevStage !== view.stage) {
      if (view.stage === 'Prep') {
        this.drawerOpen = true;
        this.drawerTab = 'shop';
      } else if (view.stage === 'Battle') {
        this.drawerOpen = false;
      }
    }

    // Avoid redundant DOM churn if exact same view snapshot
    const key = `${view.event_seq}|${view.stage}|${Math.ceil(view.phase_secs_left)}|${view.lock_countdown ? Math.ceil(view.lock_countdown) : ''}|${view.paused}|${view.wall_hp}`;
    if (key !== this.lastViewKey || prevStage !== view.stage) {
      this.lastViewKey = key;
      this.renderPanels();
    }
  }

  public onBattleFrame(frame: any) {
    this.lastFrame = frame;
    this.renderer?.onBattleFrame(frame);

    // Lightweight direct DOM updates for wall HP, wave counter, boss bar, and card CD bars (no innerHTML rebuild!)
    const hpEl = this.topBarEl.querySelector<HTMLElement>('[data-fp-wall]');
    if (hpEl) hpEl.textContent = `${frame.wall_hp}/${this.view?.wall_max_hp ?? 100}`;
    const hpFill = this.topBarEl.querySelector<HTMLElement>('[data-fp-wall-fill]');
    if (hpFill) hpFill.style.width = `${Math.max(0, Math.min(100, frame.wall_hp))}%`;
    const waveEl = this.topBarEl.querySelector<HTMLElement>('[data-fp-wave]');
    if (waveEl) waveEl.textContent = `波次 ${frame.waves_spawned}/${frame.waves_total} · 场上 ${frame.enemies?.length ?? 0}`;

    if (frame.boss_hp) {
      const [bhp, bmax, eta] = frame.boss_hp;
      this.bossBarEl.style.display = 'flex';
      const pct = Math.max(0, Math.min(100, (bhp / Math.max(1, bmax)) * 100));
      this.bossBarEl.innerHTML = `
        <span class="fp-boss-tag">首领 ${esc(this.view?.current_intel?.title || '')}</span>
        <div class="fp-boss-track"><div class="fp-boss-fill" style="width:${pct.toFixed(1)}%"></div></div>
        <span class="fp-boss-num">${Math.ceil(bhp)} / ${Math.ceil(bmax)} · 预计抵墙 ${eta.toFixed(0)}s</span>
      `;
    } else {
      this.bossBarEl.style.display = 'none';
    }

    // Update live CD & haste bars on own deck cards
    const myIdx = this.view?.my_seat_idx;
    if (typeof myIdx === 'number' && Array.isArray(frame.turrets)) {
      const myRt = frame.turrets.find((t: any) => t.seat === myIdx);
      if (myRt && Array.isArray(myRt.b_state)) {
        const cards = this.deckBarEl.querySelectorAll<HTMLElement>('[data-deck-idx]');
        cards.forEach((card) => {
          const idx = Number(card.dataset.deckIdx);
          const st = myRt.b_state[idx];
          if (!st) return;
          const [cdRatio, hasteRem, counter, queued] = st;
          const cdBar = card.querySelector<HTMLElement>('.fp-cd-fill');
          if (cdBar) cdBar.style.width = `${Math.round(cdRatio * 100)}%`;
          const hBar = card.querySelector<HTMLElement>('.fp-haste-fill');
          if (hBar) hBar.style.width = `${Math.min(100, Math.round((hasteRem / 2) * 100))}%`;
          const cntEl = card.querySelector<HTMLElement>('.fp-rt-badge');
          if (cntEl) {
            if (queued > 0) cntEl.textContent = `待发 ${queued > 99 ? '99+' : queued}`;
            else if (counter > 0) cntEl.textContent = `计数 ${counter}`;
            else cntEl.textContent = '';
          }
        });
      }
    }
  }

  private mySeat(): any | null {
    const idx = this.view?.my_seat_idx;
    if (typeof idx !== 'number') return null;
    return this.view?.seats?.[idx] || null;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.view) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && this.view.stage === 'Prep') {
      e.preventDefault();
      this.cb.sendAction('Undo');
    } else if (e.key === 'Escape') {
      if (this.selectedBuildingId !== null) {
        this.selectedBuildingId = null;
        this.renderPanels();
      } else if (this.drawerOpen && this.view.stage === 'Battle') {
        this.drawerOpen = false;
        this.renderPanels();
      }
    }
  };

  private onClick = (e: MouseEvent) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-fp]');
    if (!btn) return;
    const act = btn.dataset.fp!;
    const v1 = btn.dataset.v1 || '';
    const v2 = btn.dataset.v2 || '';

    switch (act) {
      case 'pick-starter':
        this.cb.sendAction({ PickStarter: { kind: v1 } });
        break;
      case 'pick-elite-mat':
        this.cb.sendAction({ PickEliteMat: { mat: v1 } });
        break;
      case 'shop-pref':
        this.cb.sendAction({ SetShopPref: { pref: v1 } });
        break;
      case 'buy-offer':
        this.cb.sendAction({ BuyOffer: { idx: Number(v1) } });
        break;
      case 'lock-offer':
        this.cb.sendAction({ ToggleLockOffer: { idx: Number(v1) } });
        break;
      case 'reroll-offer':
        this.cb.sendAction({ RerollOffer: { idx: Number(v1) } });
        break;
      case 'buy-slot':
        this.cb.sendAction('BuyDeckSlot');
        break;
      case 'select-building': {
        const id = Number(v1);
        this.selectedBuildingId = this.selectedBuildingId === id ? null : id;
        this.renderPanels();
        break;
      }
      case 'move-building': {
        const id = Number(v1);
        const slotPos = Math.max(0, Number(v2));
        this.cb.sendAction({ MoveBuilding: { building_id: id, slot_pos: slotPos } });
        break;
      }
      case 'deploy-building':
        this.cb.sendAction({ DeployBuilding: { building_id: Number(v1), slot_pos: null } });
        break;
      case 'store-building':
        this.cb.sendAction({ StoreBuilding: { building_id: Number(v1) } });
        this.selectedBuildingId = null;
        break;
      case 'sell-building':
        this.cb.sendAction({ SellBuilding: { building_id: Number(v1) } });
        this.selectedBuildingId = null;
        break;
      case 'craft-module':
        this.cb.sendAction({
          CraftModule: {
            kind: v1,
            target_building_id: this.selectedBuildingId,
            side: null,
          },
        });
        break;
      case 'craft-building':
        this.cb.sendAction({ CraftBuilding: { kind: v1 } });
        break;
      case 'craft-enchant':
        if (this.selectedBuildingId !== null) {
          this.cb.sendAction({ CraftEnchant: { enchant: v1, target_building_id: this.selectedBuildingId } });
        }
        break;
      case 'dismantle-mat':
        this.cb.sendAction({ DismantleMat: { mat: v1 } });
        break;
      case 'equip-module':
        if (this.selectedBuildingId !== null) {
          this.cb.sendAction({ EquipModule: { module_id: Number(v1), building_id: this.selectedBuildingId, side: null } });
        }
        break;
      case 'unequip-module':
        this.cb.sendAction({ UnequipModule: { building_id: Number(v1) } });
        break;
      case 'set-mod-side':
        this.cb.sendAction({ SetModuleSide: { building_id: Number(v1), side: v2 } });
        break;
      case 'dismantle-module':
        this.cb.sendAction({ DismantleModule: { module_id: Number(v1) } });
        break;
      case 'undo':
        this.cb.sendAction('Undo');
        break;
      case 'ready':
        this.cb.sendAction({ SetReady: { ready: v1 === '1' } });
        break;
      case 'extend-prep':
        this.cb.sendAction('ExtendPrep');
        break;
      case 'pause':
        this.cb.sendAction('TogglePause');
        break;
      case 'abandon':
        this.cb.sendAction('VoteAbandon');
        break;
      case 'continue-report':
        this.cb.sendAction('ContinueReport');
        break;
      case 'toggle-drawer':
        this.drawerOpen = !this.drawerOpen;
        this.renderPanels();
        break;
      case 'tab':
        this.drawerTab = v1 as DrawerTab;
        this.drawerOpen = true;
        this.renderPanels();
        break;
      case 'toggle-route':
        if (this.renderer) this.renderer.showRoutes = !this.renderer.showRoutes;
        this.renderPanels();
        break;
      case 'toggle-grid':
        if (this.renderer) this.renderer.showGrid = !this.renderer.showGrid;
        this.renderPanels();
        break;
      case 'toggle-aim':
        if (this.renderer) this.renderer.showAimLines = !this.renderer.showAimLines;
        this.renderPanels();
        break;
      case 'cycle-gfx':
        if (this.renderer) {
          const order: GraphicsMode[] = ['standard', 'lite', 'comfort'];
          const next = order[(order.indexOf(this.renderer.graphicsMode) + 1) % order.length];
          this.renderer.graphicsMode = next;
        }
        this.renderPanels();
        break;
      case 'copy-seed':
        if (this.view?.seed) navigator.clipboard?.writeText(String(this.view.seed));
        break;
      case 'return-hall':
        this.cb.onReturnToHall();
        break;
    }
  };

  private renderPanels() {
    if (!this.view) return;
    this.renderTopBar();
    this.renderOverlay();
    this.renderDeckBar();
  }

  private renderTopBar() {
    const v = this.view;
    const intel = v.current_intel;
    const wallPct = Math.max(0, Math.min(100, (v.wall_hp / Math.max(1, v.wall_max_hp)) * 100));
    const gfxLabel = this.renderer?.graphicsMode === 'lite' ? '精简弹幕' : this.renderer?.graphicsMode === 'comfort' ? '舒适无震' : '标准特效';
    const actRoman = ['I', 'II', 'III'][Math.min(2, (v.act || 1) - 1)];
    const kindLabel = intel?.kind === 'Boss' ? '首领' : intel?.kind === 'Elite' ? '精英' : '普通';

    const timerHtml = v.lock_countdown
      ? `<span class="fp-pill fp-pill-warn">锁定开战 ${Math.ceil(v.lock_countdown)}s</span>`
      : v.stage === 'Prep' || v.stage === 'StarterPick' || v.stage === 'Intermission'
        ? `<span class="fp-pill fp-pill-gold">${v.stage === 'StarterPick' ? '起手' : v.stage === 'Intermission' ? '幕间' : '整备'} ${Math.ceil(v.phase_secs_left)}s</span>`
        : `<span class="fp-pill fp-pill-live" data-fp-wave>波次 ${this.lastFrame?.waves_spawned ?? 0}/${intel?.wave_count ?? 1}</span>`;

    this.topBarEl.innerHTML = `
      <div class="fp-top-left">
        <span class="fp-brand">⚔ 火力过载</span>
        <span class="fp-pill">第 ${v.battle_num}/18 战 · 幕${actRoman}</span>
        <span class="fp-pill fp-pill-sub">${esc(intel?.card_code || '')} ${esc(intel?.title || '')} (${kindLabel})</span>
        ${timerHtml}
      </div>
      <div class="fp-wall-box">
        <span class="fp-wall-lbl">城墙</span>
        <div class="fp-wall-track"><div class="fp-wall-fill" data-fp-wall-fill style="width:${wallPct}%"></div></div>
        <span class="fp-wall-num" data-fp-wall>${v.wall_hp}/${v.wall_max_hp}</span>
      </div>
      <div class="fp-top-right">
        <button class="fp-btn sm ${this.renderer?.showRoutes ? 'on' : ''}" data-fp="toggle-route">路线</button>
        <button class="fp-btn sm ${this.renderer?.showAimLines ? 'on' : ''}" data-fp="toggle-aim">准星线</button>
        <button class="fp-btn sm ${this.renderer?.showGrid ? 'on' : ''}" data-fp="toggle-grid">格网</button>
        <button class="fp-btn sm" data-fp="cycle-gfx">${gfxLabel}</button>
        ${(v.stage === 'Prep' || v.stage === 'Intermission') ? `<button class="fp-btn sm ${this.drawerOpen ? 'on' : ''}" data-fp="toggle-drawer">${this.drawerOpen ? '收起整备面板' : '打开商店/加工'}</button>` : ''}
        ${(v.stage === 'Prep' || v.stage === 'Battle') ? `<button class="fp-btn sm ${v.paused ? 'warn' : ''}" data-fp="pause">${v.paused ? `恢复 (${Math.ceil(v.pause_secs_left)}s)` : '暂停'}</button>` : ''}
        ${v.stage === 'Battle' ? `<button class="fp-btn sm danger" data-fp="abandon">${v.abandon_vote_secs ? `弃局 ${v.abandon_yes_count}/${v.abandon_needed}` : '弃局'}</button>` : ''}
        <button class="fp-btn sm danger" data-fp="return-hall">回大厅</button>
      </div>
    `;
  }

  private renderOverlay() {
    const v = this.view;
    const me = this.mySeat();

    // 1. StarterPick modal
    if (v.stage === 'StarterPick') {
      const starters = ['MachineGun', 'Repeater', 'HeavyCannon'];
      const picked = me?.starter_picked;
      this.overlayEl.innerHTML = `
        <div class="fp-modal-backdrop">
          <div class="fp-modal fp-starter-modal">
            <div class="fp-modal-title">起手装备领取 · 免费选择一把初始武器</div>
            <div class="fp-modal-sub">${esc(v.act_boss_brief)}</div>
            <div class="fp-starter-grid">
              ${starters.map((k) => {
                const m = BUILDING_BY_KIND[k];
                return `
                  <div class="fp-starter-card">
                    <div class="fp-sc-head" style="color:${m.color}">${String(m.code).padStart(2, '0')} ${m.name}</div>
                    <div class="fp-sc-meta">${m.slots} 格 · 冷却 ${m.baseCd}s</div>
                    <div class="fp-sc-desc">${m.shortDesc}</div>
                    <button class="fp-btn primary" data-fp="pick-starter" data-v1="${k}" ${picked ? 'disabled' : ''}>${picked ? '等待队友...' : '领取开局'}</button>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="fp-starter-team">
              ${(v.seats || []).map((s: any) => `<span class="fp-pill ${s.starter_picked ? 'fp-pill-live' : ''}">${SEAT_LABELS[s.seat_idx]}·${esc(s.name)} ${s.starter_picked ? '✓已领' : '选择中'}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
      return;
    }

    // 2. BattleReport / Victory / Defeat / Abandoned modal
    if (v.stage === 'BattleReport' || v.stage === 'Victory' || v.stage === 'Defeat' || v.stage === 'Abandoned') {
      const rep = v.last_report;
      const isEnd = v.stage !== 'BattleReport';
      const title = v.stage === 'Victory' ? '🏆 全员凯旋 · 守卫成功！'
        : v.stage === 'Defeat' ? '💥 城墙陷落 · 防线失守'
        : v.stage === 'Abandoned' ? '🏳 全队提前结束本局'
        : `✅ 第 ${rep?.battle_num ?? v.battle_num} 战守卫成功`;
      const dropMod = rep?.dropped_module ? MODULE_BY_KIND[rep.dropped_module] : null;
      this.overlayEl.innerHTML = `
        <div class="fp-modal-backdrop">
          <div class="fp-modal fp-report-modal">
            <div class="fp-modal-title">${title}</div>
            <div class="fp-report-kpis">
              <div class="fp-kpi"><span>到达战次</span><b>${v.battle_num}/18</b></div>
              <div class="fp-kpi"><span>剩余城墙</span><b>${v.wall_hp}/100</b></div>
              <div class="fp-kpi"><span>本战漏怪</span><b>${rep?.leaks_total ?? 0}</b></div>
              <div class="fp-kpi"><span>用时</span><b>${(rep?.duration_secs ?? 0).toFixed(1)}s</b></div>
            </div>
            ${dropMod ? `<div class="fp-drop-banner">🎁 携带者掉落成品模块：<b>${dropMod.name}</b>（已自动存入个人背包）— ${dropMod.shortDesc}</div>` : ''}
            ${(rep?.notes?.length) ? `<div class="fp-notes">${rep.notes.map((n: string) => `<div>• ${esc(n)}</div>`).join('')}</div>` : ''}
            <div class="fp-team-stats">
              ${(v.seats || []).map((s: any) => `
                <div class="fp-tstat-row" style="border-left:3px solid ${SEAT_COLORS[s.seat_idx]}">
                  <b>${SEAT_LABELS[s.seat_idx]}·${esc(s.name)}</b>
                  <span>实伤 ${s.damage_dealt}</span>
                  <span>破盾 ${s.shield_damage}</span>
                  <span>控制 ${s.control_secs.toFixed(1)}s</span>
                  <span>铺设 ${s.reactions_provided} / 触发 ${s.reactions_triggered}</span>
                </div>
              `).join('')}
            </div>
            ${isEnd && v.key_moments?.length ? `
              <div class="fp-moments">
                <div class="fp-sub-h">本局关键时刻</div>
                ${v.key_moments.map((km: any) => `<div class="fp-moment-row"><b>${esc(km.title)}</b>：${esc(km.detail)}</div>`).join('')}
              </div>
            ` : ''}
            <div class="fp-modal-actions">
              ${isEnd
                ? `<button class="fp-btn" data-fp="copy-seed">复制种子 ${v.seed}</button><button class="fp-btn primary" data-fp="return-hall">返回酒馆大厅</button>`
                : `<button class="fp-btn primary" data-fp="continue-report">进入下一阶段</button>`}
            </div>
          </div>
        </div>
      `;
      return;
    }

    // 3. Battle pause banner or compact manual-aim hint
    if (v.stage === 'Battle') {
      if (v.paused) {
        this.overlayEl.innerHTML = `
          <div class="fp-modal-backdrop">
            <div class="fp-modal" style="max-width:360px;text-align:center">
              <div class="fp-modal-title">⏸ 全队已暂停</div>
              <div class="fp-modal-sub">剩余暂停时间 ${Math.ceil(v.pause_secs_left)} 秒</div>
              <button class="fp-btn primary" data-fp="pause">立即恢复战斗</button>
            </div>
          </div>
        `;
      } else {
        this.overlayEl.innerHTML = `<div class="fp-battle-tip">按住战场左键接管本人炮台瞄准 · 松开立即恢复自动瞄准</div>`;
      }
      return;
    }

    // 4. Prep / Intermission floating drawer (collapsible so player can inspect routes on canvas!)
    if (!this.drawerOpen) {
      this.overlayEl.innerHTML = '';
      return;
    }

    const bodyHtml = this.drawerTab === 'shop' ? this.renderShopTab(me)
      : this.drawerTab === 'craft' ? this.renderCraftTab(me)
      : this.drawerTab === 'intel' ? this.renderIntelTab()
      : this.renderTeamTab();

    this.overlayEl.innerHTML = `
      <div class="fp-drawer">
        <div class="fp-drawer-tabs">
          <button class="fp-dtab ${this.drawerTab === 'shop' ? 'active' : ''}" data-fp="tab" data-v1="shop">🛒 现货商店</button>
          <button class="fp-dtab ${this.drawerTab === 'craft' ? 'active' : ''}" data-fp="tab" data-v1="craft">🔧 加工台 (20模块/附魔/特殊塔)</button>
          <button class="fp-dtab ${this.drawerTab === 'intel' ? 'active' : ''}" data-fp="tab" data-v1="intel">📋 本战敌情</button>
          <button class="fp-dtab ${this.drawerTab === 'team' ? 'active' : ''}" data-fp="tab" data-v1="team">👥 队友阵容</button>
          <div class="fp-drawer-spacer"></div>
          ${me?.can_undo ? `<button class="fp-btn sm" data-fp="undo">↩ 撤销 (Ctrl+Z)</button>` : ''}
          ${v.stage === 'Prep' && !me?.extend_used_this_act ? `<button class="fp-btn sm" data-fp="extend-prep">+15s延期</button>` : ''}
          <button class="fp-btn sm" data-fp="toggle-drawer">隐藏面板看路线</button>
        </div>
        ${me?.pending_elite_mat_pick ? `
          <div class="fp-elite-pick">
            <span>🌟 精英战奖励：任选 1 份专材 →</span>
            ${(['Oil', 'Flame', 'Water', 'Volt'] as const).map((m) => `<button class="fp-btn sm primary" data-fp="pick-elite-mat" data-v1="${m}">${SPECIAL_MAT_META[m].name}</button>`).join('')}
          </div>
        ` : ''}
        <div class="fp-drawer-body">${bodyHtml}</div>
      </div>
    `;
  }

  private renderShopTab(me: any): string {
    if (!me) return '<div class="fp-empty">观战模式中</div>';
    if (this.view.stage === 'Intermission') {
      return `<div class="fp-empty">幕间休整：城墙已修复 +15（当前 ${this.view.wall_hp}/100）。可以整理布局、加工合成或查看敌情，点击右下角「准备就绪」进入下一幕整备。</div>`;
    }
    const pref = me.shop_pref || 'Weapon';
    const offers: any[] = me.shop || [];
    const nextSlot = me.next_slot_cost;

    return `
      <div class="fp-shop-toolbar">
        <div class="fp-pref-group">
          <span>下轮进货偏好：</span>
          <button class="fp-btn sm ${pref === 'Weapon' ? 'on' : ''}" data-fp="shop-pref" data-v1="Weapon">武器优先</button>
          <button class="fp-btn sm ${pref === 'Device' ? 'on' : ''}" data-fp="shop-pref" data-v1="Device">装置优先</button>
        </div>
        <div class="fp-slot-buy">
          <span>卡组容量 ${me.deck_used}/${me.deck_capacity} 格（上限 12）</span>
          ${nextSlot ? `<button class="fp-btn sm gold" data-fp="buy-slot" ${me.gold < nextSlot ? 'disabled' : ''}>扩建 +1 格（${nextSlot} 金）</button>` : `<span class="fp-muted">本幕扩格已满</span>`}
        </div>
      </div>
      <div class="fp-shop-grid">
        ${offers.map((o: any, idx: number) => {
          const m = BUILDING_BY_KIND[o.kind];
          if (!m) return '';
          const canAfford = (me.gold ?? 0) >= m.gold;
          return `
            <div class="fp-offer-card ${o.bought ? 'bought' : ''} ${o.locked ? 'locked' : ''}">
              <div class="fp-oc-top">
                <span class="fp-oc-code" style="color:${m.color}">${String(m.code).padStart(2, '0')} ${m.name}</span>
                <span class="fp-oc-cost">${m.slots}格 · ${m.gold}金</span>
              </div>
              <div class="fp-oc-desc">${m.shortDesc}</div>
              <div class="fp-oc-actions">
                <button class="fp-btn sm primary" data-fp="buy-offer" data-v1="${idx}" ${o.bought || !canAfford ? 'disabled' : ''}>${o.bought ? '已购' : '购买'}</button>
                <button class="fp-btn sm ${o.locked ? 'on' : ''}" data-fp="lock-offer" data-v1="${idx}" ${o.bought ? 'disabled' : ''}>${o.locked ? '已锁' : '锁'}</button>
                <button class="fp-btn sm" data-fp="reroll-offer" data-v1="${idx}" ${o.bought || o.locked || me.rerolled_this_round || me.gold < 1 ? 'disabled' : ''}>换(1金)</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  private renderCraftTab(me: any): string {
    if (!me) return '<div class="fp-empty">观战模式中</div>';
    const mats = me.materials || { parts: 0, oil: 0, flame: 0, water: 0, volt: 0 };
    const selB = this.findSelectedBuilding(me);
    const selMeta = selB ? BUILDING_BY_KIND[selB.kind] : null;

    const filteredMods = selMeta
      ? MODULES.filter((m) => m.fitsCodes.includes(selMeta.code))
      : MODULES;

    return `
      <div class="fp-craft-top">
        <div class="fp-mat-strip">
          <span class="fp-mat-chip">⚙ 零件 <b>${mats.parts}</b></span>
          ${(['Oil', 'Flame', 'Water', 'Volt'] as const).map((k) => {
            const cnt = mats[k.toLowerCase()] || 0;
            const info = SPECIAL_MAT_META[k];
            return `
              <span class="fp-mat-chip" style="border-color:${info.color}">
                <span style="color:${info.color}">${info.name}</span> <b>${cnt}</b>
                ${cnt > 0 ? `<button class="fp-mini-x" title="拆成 1 零件" data-fp="dismantle-mat" data-v1="${k}">拆</button>` : ''}
              </span>
            `;
          }).join('')}
          <span class="fp-muted">（缺 1 专材自动用 3 零件替代）</span>
        </div>
        <div class="fp-special-craft">
          <button class="fp-btn sm" data-fp="craft-building" data-v1="ArcCoil">合成 14 电弧线圈 (电核×2+零件×2)</button>
          <button class="fp-btn sm" data-fp="craft-building" data-v1="TarSprayer">合成 15 沥青喷射器 (油脂×2+零件×2)</button>
          ${selMeta?.canEnchant ? `
            <button class="fp-btn sm warn" data-fp="craft-enchant" data-v1="Fire">🔥 给「${selMeta.name}」火附魔 (炽芯1+零件1)</button>
            <button class="fp-btn sm on" data-fp="craft-enchant" data-v1="Lightning">⚡ 给「${selMeta.name}」雷附魔 (电核1+零件1)</button>
          ` : `<span class="fp-muted">点下方 01~04 武器可附魔火/雷，点任意建筑可筛选适配模块</span>`}
        </div>
      </div>
      <div class="fp-mod-grid">
        ${filteredMods.map((m) => {
          const spLabel = m.special ? ` + ${SPECIAL_MAT_META[m.special].name}×${m.specialQty}` : '';
          return `
            <div class="fp-mod-card">
              <div class="fp-mc-head"><b>M${String(m.code).padStart(2, '0')} ${m.name}</b><span>${m.parts}零件${spLabel}</span></div>
              <div class="fp-mc-desc">${m.shortDesc}</div>
              <button class="fp-btn sm primary" data-fp="craft-module" data-v1="${m.kind}">${selMeta ? `制作并装到${selMeta.name}` : '制作入背包'}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  private renderIntelTab(): string {
    const intel = this.view.current_intel;
    if (!intel) return '';
    const carrier = intel.carrier_group ? CARRIER_NAMES[intel.carrier_group] : null;
    return `
      <div class="fp-intel-grid">
        <div class="fp-intel-card">
          <div class="fp-ic-title">本战编制：${esc(intel.card_code)} ${esc(intel.title)} · ${ROUTE_NAMES[intel.route] || intel.route}${intel.mirrored ? ' (镜像)' : ''}</div>
          <div class="fp-ic-tip">${esc(intel.tip)}</div>
          <div class="fp-enemy-chips">
            ${(intel.enemy_summary || []).map(([ek, cnt]: [string, number]) => {
              const em = ENEMY_META[ek] || { name: ek, color: '#ccc' };
              return `<span class="fp-echip" style="border-color:${em.color}">${em.name} ×${cnt}</span>`;
            }).join('')}
          </div>
          ${intel.affixes?.length ? `
            <div class="fp-affix-list">
              ${intel.affixes.map((a: string) => {
                const am = AFFIX_NAMES[a] || { label: a, desc: '' };
                return `<span class="fp-affix-tag">★ ${am.label}：${am.desc}</span>`;
              }).join('')}
            </div>
          ` : '<div class="fp-muted">本战无金边词条</div>'}
        </div>
        <div class="fp-intel-card">
          <div class="fp-ic-title">本战奖励与携带者掉落</div>
          <div>通关每人得：<b>${intel.reward_gold} 金币</b> · <b>${intel.reward_parts} 零件</b>${intel.reward_special_mat ? ` · <b>${SPECIAL_MAT_META[intel.reward_special_mat]?.name}×1</b>` : ''}${intel.elite_mat_choice ? ' · <b>自选专材×1</b>' : ''}</div>
          ${carrier ? `<div class="fp-carrier-box">🎁 携带者：<b>${carrier[0]} / ${carrier[1]}</b> → 过关每人随机得 <b>${carrier[2]}</b> 或 <b>${carrier[3]}</b></div>` : '<div class="fp-muted">本战无模块携带者</div>'}
          ${this.view.next_intel_brief ? `<div class="fp-next-brief">${esc(this.view.next_intel_brief)}</div>` : ''}
          <div class="fp-boss-brief">☠ ${esc(this.view.act_boss_brief)}</div>
        </div>
      </div>
    `;
  }

  private renderTeamTab(): string {
    const seats: any[] = this.view.seats || [];
    return `
      <div class="fp-team-grid">
        ${seats.map((s) => `
          <div class="fp-team-card ${this.inspectSeatIdx === s.seat_idx ? 'focused' : ''}" style="border-top:3px solid ${SEAT_COLORS[s.seat_idx]}">
            <div class="fp-tc-head">
              <b>${SEAT_LABELS[s.seat_idx]}·${esc(s.name)} ${s.is_bot ? '(AI)' : ''}</b>
              <span>${s.deck_used}/${s.deck_capacity}格 · ${s.ready ? '✓就绪' : '整备中'}</span>
            </div>
            <div class="fp-tc-elems">元素：${s.provided_elements?.length ? s.provided_elements.join(' / ') : '无'}</div>
            <div class="fp-tc-deck">
              ${(s.deck || []).map((b: any) => {
                const m = BUILDING_BY_KIND[b.kind];
                const mm = b.module ? MODULE_BY_KIND[b.module.kind] : null;
                return `<span class="fp-mini-b" style="border-color:${m?.color || '#666'}">${m?.name || b.kind}${mm ? `[${mm.name}]` : ''}${b.enchant === 'Fire' ? '🔥' : b.enchant === 'Lightning' ? '⚡' : ''}</span>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  private findSelectedBuilding(me: any): any | null {
    if (!me || this.selectedBuildingId === null) return null;
    return (me.deck || []).find((b: any) => b.id === this.selectedBuildingId)
      || (me.warehouse || []).find((b: any) => b.id === this.selectedBuildingId)
      || null;
  }

  private renderDeckBar() {
    const v = this.view;
    const me = this.mySeat();
    if (!me) {
      this.deckBarEl.innerHTML = `<div class="fp-spectate-bar">观战视角 · 点击左墙炮位可查看对应玩家阵容</div>`;
      return;
    }

    const mats = me.materials || { parts: 0, oil: 0, flame: 0, water: 0, volt: 0 };
    const isEditable = (v.stage === 'Prep' || v.stage === 'Intermission') && !v.lock_countdown;
    const selB = this.findSelectedBuilding(me);
    const selMeta = selB ? BUILDING_BY_KIND[selB.kind] : null;
    const inDeck = selB && (me.deck || []).some((b: any) => b.id === selB.id);

    // Inspector action strip for selected building
    let inspectorHtml = '';
    if (selB && selMeta && isEditable) {
      const fitsBag = (me.module_bag || []).filter((mi: any) => {
        const mm = MODULE_BY_KIND[mi.kind];
        return mm && mm.fitsCodes.includes(selMeta.code);
      });
      const sellLabel = selMeta.craftText ? '拆除(返1专材)' : selB.is_starter ? '移除(0金)' : `出售(+${Math.floor((selMeta.gold * 7) / 10)}金)`;
      inspectorHtml = `
        <div class="fp-inspector">
          <span class="fp-insp-name" style="color:${selMeta.color}">${String(selMeta.code).padStart(2, '0')} ${selMeta.name}</span>
          <span class="fp-insp-desc">${selMeta.shortDesc}</span>
          ${inDeck ? `
            <button class="fp-btn sm" data-fp="move-building" data-v1="${selB.id}" data-v2="${Math.max(0, (selB.slot_pos ?? 0) - 1)}">◀ 左移</button>
            <button class="fp-btn sm" data-fp="move-building" data-v1="${selB.id}" data-v2="${(selB.slot_pos ?? 0) + 1}">右移 ▶</button>
            <button class="fp-btn sm" data-fp="store-building" data-v1="${selB.id}">存仓库</button>
          ` : `
            <button class="fp-btn sm primary" data-fp="deploy-building" data-v1="${selB.id}">上阵</button>
          `}
          ${selB.module ? `<button class="fp-btn sm" data-fp="unequip-module" data-v1="${selB.id}">卸下[${MODULE_BY_KIND[selB.module.kind]?.name}]</button>` : ''}
          ${selB.module && MODULE_BY_KIND[selB.module.kind]?.needsSide ? `
            <button class="fp-btn sm on" data-fp="set-mod-side" data-v1="${selB.id}" data-v2="${selB.module.side === 'Left' ? 'Right' : 'Left'}">方向:${selB.module.side === 'Left' ? '←左' : '右→'}</button>
          ` : ''}
          ${fitsBag.map((mi: any) => `<button class="fp-btn sm on" data-fp="equip-module" data-v1="${mi.id}">装[${MODULE_BY_KIND[mi.kind]?.name}]</button>`).join('')}
          <button class="fp-btn sm danger" data-fp="sell-building" data-v1="${selB.id}">${sellLabel}</button>
        </div>
      `;
    }

    // Build ordered visual slots for the 12-slot deck strip
    const deck: any[] = [...(me.deck || [])].sort((a, b) => (a.slot_pos ?? 99) - (b.slot_pos ?? 99));
    const slotCells: string[] = [];
    let cursor = 0;
    for (let di = 0; di < deck.length; di++) {
      const b = deck[di];
      const pos = b.slot_pos ?? cursor;
      while (cursor < pos && cursor < me.deck_capacity) {
        slotCells.push(`<div class="fp-slot-empty">空 ${cursor + 1}</div>`);
        cursor++;
      }
      const m = BUILDING_BY_KIND[b.kind] || BUILDINGS[0];
      const mm = b.module ? MODULE_BY_KIND[b.module.kind] : null;
      const isSel = this.selectedBuildingId === b.id;
      slotCells.push(`
        <div class="fp-deck-card ${isSel ? 'selected' : ''}" style="flex:${m.slots};border-color:${isSel ? '#ffe066' : m.color}" data-fp="select-building" data-v1="${b.id}" data-deck-idx="${di}">
          <div class="fp-dc-top">
            <span class="fp-dc-name" style="color:${m.color}">${m.name}</span>
            ${m.slots > 1 ? `<span class="fp-dc-sz">${m.slots}格</span>` : m.dirHint ? `<span class="fp-dc-sz">${m.dirHint}</span>` : ''}
          </div>
          <div class="fp-dc-badges">
            ${mm ? `<span class="fp-tag-mod">${mm.name}${b.module.side ? (b.module.side === 'Left' ? '←' : '→') : ''}</span>` : ''}
            ${b.enchant === 'Fire' ? `<span class="fp-tag-fire">🔥火</span>` : ''}
            ${b.enchant === 'Lightning' ? `<span class="fp-tag-volt">⚡雷</span>` : ''}
            <span class="fp-rt-badge"></span>
          </div>
          <div class="fp-cd-track"><div class="fp-cd-fill"></div><div class="fp-haste-fill"></div></div>
        </div>
      `);
      cursor = pos + m.slots;
    }
    while (cursor < me.deck_capacity) {
      slotCells.push(`<div class="fp-slot-empty">空 ${cursor + 1}</div>`);
      cursor++;
    }
    for (let k = me.deck_capacity; k < 12; k++) {
      slotCells.push(`<div class="fp-slot-locked">🔒</div>`);
    }

    // Warehouse + Module Bag mini strip
    const whHtml = (me.warehouse || []).map((b: any) => {
      const m = BUILDING_BY_KIND[b.kind];
      return `<button class="fp-wh-item ${this.selectedBuildingId === b.id ? 'selected' : ''}" data-fp="select-building" data-v1="${b.id}">${m?.name || b.kind}(${m?.slots}格)</button>`;
    }).join('');

    const bagHtml = (me.module_bag || []).map((mi: any) => {
      const mm = MODULE_BY_KIND[mi.kind];
      return `
        <span class="fp-bag-chip" title="${esc(mm?.shortDesc || '')}">
          ${mm?.name || mi.kind}
          ${isEditable && mi.dropped ? `<button class="fp-mini-x" data-fp="dismantle-module" data-v1="${mi.id}">拆+1件</button>` : ''}
        </span>
      `;
    }).join('');

    const warnHtml = (me.deck_warnings || []).length
      ? `<span class="fp-warn-txt">⚠ ${esc(me.deck_warnings[0])}</span>`
      : '';

    this.deckBarEl.innerHTML = `
      ${inspectorHtml}
      <div class="fp-deck-head">
        <div class="fp-dh-left">
          <b style="color:${SEAT_COLORS[me.seat_idx]}">${SEAT_LABELS[me.seat_idx]}·我的卡组</b>
          <span>${me.deck_used}/${me.deck_capacity} 格</span>
          <span class="fp-res-gold">💰 ${me.gold ?? 0}金</span>
          <span class="fp-res-parts">⚙ ${mats.parts}零件</span>
          <span class="fp-res-mats">油${mats.oil} 火${mats.flame} 水${mats.water} 电${mats.volt}</span>
          ${warnHtml}
        </div>
        <div class="fp-dh-right">
          ${(v.stage === 'Prep' || v.stage === 'Intermission') ? `
            <button class="fp-btn ${me.ready ? 'warn' : 'primary'}" data-fp="ready" data-v1="${me.ready ? '0' : '1'}" ${!me.legal_deck && !me.ready ? 'disabled' : ''}>
              ${me.ready ? '取消准备' : v.stage === 'Intermission' ? '准备进入下一幕' : '准备开战'}
            </button>
          ` : ''}
        </div>
      </div>
      <div class="fp-deck-slots">${slotCells.join('')}</div>
      <div class="fp-deck-foot">
        <div class="fp-wh-row"><span>仓库(${(me.warehouse || []).length}/4):</span> ${whHtml || '<span class="fp-muted">空</span>'}</div>
        <div class="fp-bag-row"><span>模块包(${(me.module_bag || []).length}):</span> ${bagHtml || '<span class="fp-muted">空</span>'}</div>
      </div>
    `;
  }
}
