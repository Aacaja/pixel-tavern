/* ============================================================================
   QUEUE GAME HALL (前置酒馆游戏大厅) + TAVERN CHAT / STICKERS / VFX CONTROLLER
   ============================================================================ */

const HallState = {
  tray: 'none',        // 'none' | 'stickers' | 'vfx'
  targetId: null,      // optional targeted online player for VFX spells
  draft: '',           // preserved chat input text across re-renders
  showChatModal: false,
  lolOpen: false,      // League-of-Legends style Enter-to-open chat input
  lolFeedVisible: false,
  lolFadeTimer: null,
  unreadCount: 0,
  lastSeenChatSeq: 0,
  loungeBubbles: {},   // device_id -> { text, sticker, until }
  useCardFallback: false,
};

function wakeLolFeed(durationMs = 8000) {
  HallState.lolFeedVisible = true;
  clearTimeout(HallState.lolFadeTimer);
  HallState.lolFadeTimer = setTimeout(() => {
    if (!HallState.lolOpen) {
      HallState.lolFeedVisible = false;
      const feed = document.getElementById('lol-chat-feed');
      if (feed) feed.classList.add('is-faded');
    }
  }, durationMs);
}

function openLolChat(tray = 'none') {
  HallState.lolOpen = true;
  HallState.tray = tray;
  HallState.lolFeedVisible = true;
  clearTimeout(HallState.lolFadeTimer);
  render();
  setTimeout(() => {
    const inp = document.getElementById('hall-chat-inp');
    if (inp) inp.focus();
  }, 10);
}

function closeLolChat() {
  if (!HallState.lolOpen) return;
  HallState.lolOpen = false;
  HallState.tray = 'none';
  const inp = document.getElementById('hall-chat-inp');
  if (inp) {
    HallState.draft = inp.value;
    inp.blur();
  }
  wakeLolFeed(8000);
  render();
}

function getTableById(snap, tableId) {
  if (!snap || !Array.isArray(snap.tables)) return null;
  return snap.tables.find((t) => t.table_id === tableId) || null;
}

function getMyWaitingTable(snap) {
  if (!snap || snap.game_view || !snap.my_table_id) return null;
  return getTableById(snap, snap.my_table_id);
}

function tableIdForGameMode(mode) {
  if (mode === 'Doudizhu') return 'doudizhu';
  if (mode === 'Duel') return 'duel';
  if (mode === 'Firepower') return 'firepower';
  return 'liars';
}

function sitAtHallTable(tableId, seatIdx = null) {
  Sound.cardSelect();
  if (DEMO_MODE) {
    const snap = State.snapshot;
    if (!snap) return;
    snap.tables = snap.tables || makeMockTables();
    // Clear previous mock seat for local user
    for (const t of snap.tables) {
      t.seats = (t.seats || []).filter((s) => s.device_id !== State.deviceId);
    }
    const target = getTableById(snap, tableId);
    if (!target) return;
    if (target.phase === 'InGame') {
      if (tableId === 'doudizhu') loadDemo('doudizhu');
      else if (tableId === 'duel') loadDemo('duel');
      else loadDemo('ingame');
      return;
    }
    const used = new Set((target.seats || []).map((s) => s.seat_idx));
    let slot = seatIdx !== null && !used.has(seatIdx) ? seatIdx : 0;
    if (seatIdx === null || used.has(seatIdx)) {
      for (let i = 0; i < target.max_seats; i++) {
        if (!used.has(i)) { slot = i; break; }
      }
    }
    target.seats.push({
      seat_idx: slot,
      device_id: State.deviceId,
      name: State.name || '老王',
      avatar: State.avatar || 0,
      title: '老影帝',
      online: true,
    });
    target.seats.sort((a, b) => a.seat_idx - b.seat_idx);
    snap.my_table_id = tableId;
    snap.my_seat_idx = slot;
    snap.game_mode = target.game_mode;
    render();
    return;
  }
  sendMsg({ SitAtTable: { table_id: tableId, seat_idx: seatIdx } });
}

function leaveHallTable() {
  Sound.click();
  if (DEMO_MODE) {
    const snap = State.snapshot;
    if (!snap) return;
    for (const t of snap.tables || []) {
      t.seats = (t.seats || []).filter((s) => s.device_id !== State.deviceId);
    }
    snap.my_table_id = null;
    snap.my_seat_idx = null;
    render();
    return;
  }
  sendMsg('LeaveTable');
}

function configureHallTable(tableId, revolverMode, gunRule) {
  Sound.click();
  if (DEMO_MODE) {
    const t = getTableById(State.snapshot, tableId);
    if (t) {
      t.revolver_mode = revolverMode;
      t.gun_rule = gunRule;
      render();
    }
    return;
  }
  sendMsg({ ConfigureTable: { table_id: tableId, revolver_mode: revolverMode, gun_rule: gunRule } });
}

function startHallTable(tableId, practice = false) {
  Sound.cardPlay();
  if (DEMO_MODE) {
    if (tableId === 'doudizhu') loadDemo('doudizhu');
    else if (tableId === 'duel') loadDemo('duel');
    else loadDemo('ingame');
    return;
  }
  const ascension = tableId === 'firepower' ? (State.firepowerLevel || 0) : 0;
  sendMsg({ StartTable: { table_id: tableId, practice, ascension } });
}

function syncFirepowerHost() {
  const host = document.getElementById('firepower-persistent-host');
  if (!host) return;
  const fpView = State.screen === 'game' ? State.snapshot?.game_view?.Firepower : null;
  if (fpView && typeof window.QueueHD2D?.mountFirepower === 'function') {
    if (!host.classList.contains('active')) {
      host.classList.add('active');
      fitStage16x9();
    }
    window.QueueHD2D.mountFirepower(host, {
      sendAction: (fpAct) => sendMsg({ Action: { Firepower: fpAct } }),
      sendAim: (active, x, y) => sendMsg({ FirepowerAim: { active, x, y } }),
      onReturnToHall: () => sendMsg('RestartToLobby'),
    });
    window.QueueHD2D.syncFirepowerView(fpView);
  } else {
    if (host.classList.contains('active')) {
      host.classList.remove('active');
      fitStage16x9();
      window.QueueHD2D?.unmountFirepower?.();
    }
  }
}

function syncHD2DHost() {
  const host = document.getElementById('hd2d-persistent-host');
  const mountEl = document.getElementById('hd2d-world-mount');
  if (!host || !mountEl) return;
  const wantHD2D = State.screen === 'hall' && !HallState.useCardFallback && typeof window.QueueHD2D !== 'undefined';
  if (!wantHD2D) {
    host.classList.remove('visible', 'is-seated');
    if (typeof window.QueueHD2D !== 'undefined') window.QueueHD2D.unmount();
    return;
  }
  host.classList.add('visible');
  host.classList.toggle('is-seated', !!getMyWaitingTable(State.snapshot));
  try {
    window.QueueHD2D.mount(mountEl, {
      onMove: (p) => {
        if (!DEMO_MODE) sendMsg({ HallMove: p });
      },
      onAction: (kind, x, z) => {
        if (!DEMO_MODE) sendMsg({ HallAction: { kind, x, z } });
      },
      onSitTable: (tableId, seatIdx) => {
        sitAtHallTable(tableId, seatIdx ?? null);
      },
      onLeaveTable: () => {
        leaveHallTable();
      },
      onEnterGame: (gameMode) => {
        sitAtHallTable(tableIdForGameMode(gameMode));
      },
      onOpenLeaderboard: () => {
        Sound.click();
        State.showLeaderboard = true;
        State.showRules = false;
        render();
      },
      onOpenProfile: () => {
        Sound.click();
        State.screen = 'onboarding';
        render();
      },
      onPokePlayer: (targetId) => {
        HallState.targetId = targetId;
        const cycle = ['FireBurst', 'Lightning', 'FrostNova', 'SwordSlash', 'CoinRain', 'Confetti'];
        sendHallVfx(cycle[Math.floor(Math.random() * cycle.length)], targetId);
      },
      onToast: (msg) => showToast(msg),
      onSound: (kind) => {
        if (kind === 'slam') Sound.bomb();
        else if (kind === 'spell') Sound.victory();
        else if (kind === 'dash' || kind === 'interact') Sound.cardPlay();
        else if (kind === 'hop') Sound.flipCard();
        else Sound.click();
      },
      getStickerHtml: (id) => PixelStickers.imgHtml(id, 22),
    });
    if (State.snapshot) {
      window.QueueHD2D.syncSnapshot(State.snapshot, State.deviceId);
    }
  } catch (err) {
    console.warn('HD-2D WebGL2 unavailable, falling back to card Hall:', err);
    HallState.useCardFallback = true;
    host.classList.remove('visible', 'is-seated');
    render();
  }
}

function initHD2DTouchControls() {
  const base = document.getElementById('hd2d-joy-base');
  const knob = document.getElementById('hd2d-joy-knob');
  if (!base || !knob || base.dataset.bound) return;
  base.dataset.bound = '1';
  let activeId = null;

  const updateStick = (clientX, clientY) => {
    const r = base.getBoundingClientRect();
    const scaler = document.getElementById('stage-scaler');
    const rotated = scaler?.classList.contains('is-rotated');
    let dx, dy;
    if (rotated) {
      dx = (clientY - (r.top + r.height / 2)) / (r.height * 0.42);
      dy = -((clientX - (r.left + r.width / 2)) / (r.width * 0.42));
    } else {
      dx = (clientX - (r.left + r.width / 2)) / (r.width * 0.42);
      dy = (clientY - (r.top + r.height / 2)) / (r.height * 0.42);
    }
    const mag = Math.hypot(dx, dy);
    if (mag > 1) { dx /= mag; dy /= mag; }
    knob.style.transform = `translate(${(dx * 26).toFixed(1)}px, ${(dy * 26).toFixed(1)}px)`;
    window.QueueHD2D?.setJoystick(dx, dy);
  };

  base.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    activeId = e.pointerId;
    base.setPointerCapture?.(e.pointerId);
    updateStick(e.clientX, e.clientY);
  });
  base.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activeId) return;
    updateStick(e.clientX, e.clientY);
  });
  const endStick = (e) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    knob.style.transform = '';
    window.QueueHD2D?.setJoystick(0, 0);
  };
  base.addEventListener('pointerup', endStick);
  base.addEventListener('pointercancel', endStick);
}

function hallBubbleFor(deviceId, payload) {
  HallState.loungeBubbles[deviceId] = { ...payload, until: Date.now() + 3400 };
  setTimeout(() => {
    const cur = HallState.loungeBubbles[deviceId];
    if (cur && cur.until <= Date.now()) {
      delete HallState.loungeBubbles[deviceId];
      if (State.screen === 'hall') render();
    }
  }, 3500);
}

function hallOnSnapshotChat(snap) {
  const list = snap.chat_log || [];
  if (!list.length) return;
  const latest = list[list.length - 1];
  if (latest.seq > HallState.lastSeenChatSeq) {
    wakeLolFeed(8000);
    // Pop bubble in hall for newly received text messages
    if (latest.text) {
      hallBubbleFor(latest.device_id, { text: latest.text, sticker: null });
      window.QueueHD2D?.onChatBubble(latest.device_id, latest.text, null);
    }
    if (State.screen !== 'hall' && !HallState.showChatModal && latest.device_id !== State.deviceId) {
      HallState.unreadCount += 1;
    }
    if (State.screen === 'hall' || HallState.showChatModal) {
      HallState.unreadCount = 0;
    }
    HallState.lastSeenChatSeq = latest.seq;
  }
}

function hallOnStickerBurst(ev) {
  wakeLolFeed(8000);
  const meta = PixelStickers.meta(ev.sticker);
  hallBubbleFor(ev.device_id, { text: meta.label, sticker: ev.sticker });
  if (State.screen === 'hall' && !HallState.useCardFallback && window.QueueHD2D) {
    window.QueueHD2D.onStickerBurst({ device_id: ev.device_id, sticker: ev.sticker, vfxKind: meta.vfx, label: meta.label });
  } else {
    const [gx, gy] = PixelVFX.elementCenter(`[data-seat-id="${ev.device_id}"]`);
    PixelVFX.cast(meta.vfx, gx, gy);
    PixelVFX.floatText(gx, Math.max(18, gy - 16), meta.label, meta.color);
  }
  Sound.cardPlay();
  if (State.screen !== 'hall' && !HallState.showChatModal) {
    showToast(`${ev.name} 发送表情「${meta.label}」`);
  }
}

function hallOnVfxBurst(ev) {
  wakeLolFeed(8000);
  if (State.screen === 'hall' && !HallState.useCardFallback && window.QueueHD2D) {
    window.QueueHD2D.onVfxBurst(ev);
  } else {
    const targetSel = ev.target_id ? `[data-seat-id="${ev.target_id}"]` : `[data-seat-id="${ev.from_id}"]`;
    const hasTargetEl = !!document.querySelector(targetSel);
    const [gx, gy] = hasTargetEl ? PixelVFX.elementCenter(targetSel) : [PixelVFX.W >> 1, PixelVFX.H >> 1];
    PixelVFX.cast(ev.kind, gx, gy);
    const sp = VFX_SPELLS.find((s) => s.id === ev.kind);
    if (sp) PixelVFX.floatText(gx, Math.max(18, gy - 18), sp.label + '!', sp.color);
  }
  if (ev.kind === 'PixelNuke' || ev.kind === 'Lightning') Sound.bang();
  else if (ev.kind === 'SwordSlash' || ev.kind === 'FireBurst') Sound.challenge();
  else Sound.victory();
}

function sendHallChat(closeAfter = false) {
  const inp = document.getElementById('hall-chat-inp');
  const raw = (inp ? inp.value : HallState.draft).trim();
  if (!raw) {
    if (closeAfter) closeLolChat();
    return;
  }
  HallState.draft = '';
  if (inp) inp.value = '';
  wakeLolFeed(8000);
  if (DEMO_MODE) {
    const snap = State.snapshot;
    if (snap) {
      snap.chat_log = snap.chat_log || [];
      const seq = (snap.chat_log.length ? snap.chat_log[snap.chat_log.length - 1].seq : 0) + 1;
      snap.chat_log.push({ seq, device_id: State.deviceId, name: State.name || '老王', avatar: State.avatar, text: raw });
      hallOnSnapshotChat(snap);
      if (closeAfter) HallState.lolOpen = false;
      render();
    }
    return;
  }
  sendMsg({ SendChat: { text: raw } });
  Sound.click();
  if (closeAfter) closeLolChat();
}

function sendHallSticker(stickerId) {
  HallState.tray = 'none';
  if (HallState.lolOpen) closeLolChat();
  if (DEMO_MODE) {
    const snap = State.snapshot;
    if (snap) {
      snap.chat_log = snap.chat_log || [];
      const seq = (snap.chat_log.length ? snap.chat_log[snap.chat_log.length - 1].seq : 0) + 1;
      snap.chat_log.push({ seq, device_id: State.deviceId, name: State.name || '老王', avatar: State.avatar, sticker: stickerId });
      hallOnStickerBurst({ device_id: State.deviceId, name: State.name || '老王', avatar: State.avatar, sticker: stickerId });
      render();
    }
    return;
  }
  sendMsg({ SendSticker: stickerId });
}

function sendHallVfx(vfxKind, explicitTargetId = null) {
  const targetId = explicitTargetId || HallState.targetId || null;
  if (DEMO_MODE) {
    const snap = State.snapshot;
    if (snap) {
      snap.chat_log = snap.chat_log || [];
      const seq = (snap.chat_log.length ? snap.chat_log[snap.chat_log.length - 1].seq : 0) + 1;
      const tName = targetId ? (snap.seats || []).find((s) => s.device_id === targetId)?.name : null;
      snap.chat_log.push({ seq, device_id: State.deviceId, name: State.name || '老王', avatar: State.avatar, vfx: vfxKind, target_name: tName });
      hallOnVfxBurst({ from_id: State.deviceId, from_name: State.name || '老王', target_id: targetId, kind: vfxKind });
      render();
    }
    return;
  }
  sendMsg({ CastVfx: { kind: vfxKind, target_device_id: targetId } });
}

function renderChatDockContent(snap, isModal = false) {
  const chat = snap.chat_log || [];
  const targetSeat = HallState.targetId && (snap.seats || []).find((s) => s.device_id === HallState.targetId && s.online);

  const feedHtml = chat.length
    ? chat.map((m) => {
        const isMe = m.device_id === State.deviceId;
        let inner = '';
        if (m.sticker) {
          const meta = PixelStickers.meta(m.sticker);
          inner = `<div class="chat-sticker-card">${PixelStickers.imgHtml(m.sticker, 34)}<span class="chat-sticker-label">${meta.label}</span></div>`;
        } else if (m.vfx) {
          const sp = VFX_SPELLS.find((s) => s.id === m.vfx) || { label: m.vfx, color: '#c88cff' };
          const tgt = m.target_name ? ` → ${esc(m.target_name)}` : '';
          inner = `<div class="chat-vfx-pill" style="border-color:${sp.color};color:${sp.color}">✦ 释放「${sp.label}」${tgt}</div>`;
        } else {
          inner = `<div class="chat-text">${esc(m.text || '')}</div>`;
        }
        return `
          <div class="chat-row ${isMe ? 'me' : ''}">
            <div class="avatar-box" style="width:28px;height:28px;flex-shrink:0">${PixelArt.avatarImg(m.avatar, 22, false)}</div>
            <div class="chat-body">
              <div class="chat-sender">${esc(m.name)}</div>
              ${inner}
            </div>
          </div>
        `;
      }).join('')
    : `<div class="chat-empty">酒馆很安静…<br>发句话吹吹牛，或点上方「表情 / 特效」整点动静！</div>`;

  const trayHtml = HallState.tray === 'stickers'
    ? `<div class="sticker-tray">${STICKER_META.map((st) => `
        <button class="sticker-btn" data-act="hall-sticker" data-val="${st.id}">
          ${PixelStickers.imgHtml(st.id, 28)}
          <span>${st.label}</span>
        </button>`).join('')}</div>`
    : HallState.tray === 'vfx'
      ? `<div class="vfx-tray">${VFX_SPELLS.map((sp) => `
          <button class="vfx-spell-btn" style="--spell-color:${sp.color}" data-act="hall-vfx" data-val="${sp.id}">
            ${sp.label}
          </button>`).join('')}</div>`
      : '';

  return `
    <div class="chat-head">
      <div class="chat-head-title">
        <span>酒馆吹牛区</span>
        ${targetSeat ? `<span style="font-size:11px;color:var(--mint)">锁定:${esc(targetSeat.name)}</span>` : ''}
      </div>
      <div class="chat-tabs">
        <button class="chat-tab-btn ${HallState.tray === 'stickers' ? 'active' : ''}" data-act="hall-tray" data-val="stickers">表情</button>
        <button class="chat-tab-btn ${HallState.tray === 'vfx' ? 'active' : ''}" data-act="hall-tray" data-val="vfx">特效</button>
        ${isModal ? `<button class="chat-tab-btn" data-act="toggle-chat-modal">关闭</button>` : ''}
      </div>
    </div>
    <div class="chat-feed" id="hall-chat-feed">${feedHtml}</div>
    ${trayHtml}
    <div class="chat-input-row">
      <input class="px-input" id="hall-chat-inp" type="text" maxlength="80" placeholder="吹句牛，Enter 发送..." value="${esc(HallState.draft)}">
      <button class="px-btn primary" data-act="hall-send-chat">发送</button>
    </div>
  `;
}

function renderLolChatOverlay(snap, isSeated = false) {
  const chat = (snap.chat_log || []).slice(-6);
  const showFeed = HallState.lolOpen || (HallState.lolFeedVisible && chat.length > 0);
  const feedLines = chat.map((m) => {
    if (m.sticker) {
      const meta = PixelStickers.meta(m.sticker);
      return `<div class="lol-chat-line"><span class="lol-name">${esc(m.name)}:</span>${PixelStickers.imgHtml(m.sticker, 22)}<span>${meta.label}</span></div>`;
    }
    if (m.vfx) {
      const sp = VFX_SPELLS.find((s) => s.id === m.vfx) || { label: m.vfx, color: '#c88cff' };
      const tgt = m.target_name ? ` → ${esc(m.target_name)}` : '';
      return `<div class="lol-chat-line is-vfx" style="color:${sp.color}">✦ ${esc(m.name)} 释放「${sp.label}」${tgt}</div>`;
    }
    return `<div class="lol-chat-line"><span class="lol-name">${esc(m.name)}:</span><span>${esc(m.text || '')}</span></div>`;
  }).join('');

  const trayHtml = HallState.tray === 'stickers'
    ? `<div class="sticker-tray">${STICKER_META.map((st) => `
        <button class="sticker-btn" data-act="hall-sticker" data-val="${st.id}">
          ${PixelStickers.imgHtml(st.id, 24)}<span>${st.label}</span>
        </button>`).join('')}</div>`
    : HallState.tray === 'vfx'
      ? `<div class="vfx-tray">${VFX_SPELLS.map((sp) => `
          <button class="vfx-spell-btn" style="--spell-color:${sp.color}" data-act="hall-vfx" data-val="${sp.id}">
            ${sp.label}
          </button>`).join('')}</div>`
      : '';

  const inputPanel = HallState.lolOpen ? `
    <div class="lol-chat-panel">
      <div class="lol-chat-toolbar">
        <span>按 Enter 发送并收起 · Esc 关闭</span>
        <div class="chat-tabs">
          <button class="chat-tab-btn ${HallState.tray === 'stickers' ? 'active' : ''}" data-act="hall-tray" data-val="stickers">表情</button>
          <button class="chat-tab-btn ${HallState.tray === 'vfx' ? 'active' : ''}" data-act="hall-tray" data-val="vfx">特效</button>
          <button class="chat-tab-btn" data-act="hall-close-lol">收起</button>
        </div>
      </div>
      ${trayHtml}
      <div class="chat-input-row">
        <input class="px-input" id="hall-chat-inp" type="text" maxlength="80" placeholder="吹句牛，Enter 发送..." value="${esc(HallState.draft)}">
        <button class="px-btn primary" data-act="hall-send-chat">发送</button>
      </div>
    </div>
  ` : '';

  if (!showFeed && !HallState.lolOpen) return '';
  return `
    <div class="lol-chat-wrap ${HallState.lolOpen ? 'is-open' : ''} ${isSeated ? 'is-seated' : ''}">
      ${chat.length ? `<div class="lol-chat-feed ${showFeed ? '' : 'is-faded'}" id="lol-chat-feed">${feedLines}</div>` : ''}
      ${inputPanel}
    </div>
  `;
}

function renderSeatedTableHud(snap, table) {
  const names = {
    liars: '骗子酒馆赌桌',
    doudizhu: '欢乐斗地主方桌',
    duel: '蓄能对决街机',
    firepower: '火力过载防线战台',
  };
  const title = names[table.table_id] || table.table_id;
  const seats = table.seats || [];
  const count = seats.length;
  const defense = table.table_id === 'firepower';
  const waitingForHost = defense && snap.firepower_host === false;
  const ready = count >= table.min_players && !waitingForHost;
  const need = Math.max(0, table.min_players - count);
  const bySlot = new Map(seats.map((s) => [s.seat_idx, s]));

  let optsHtml = '';
  if (table.table_id === 'liars') {
    optsHtml = `
      <div class="table-dock-opts">
        <button class="table-opt-pill ${table.gun_rule === 'SharedTable' ? 'active' : ''}" data-act="table-gun-rule" data-val="SharedTable">桌面共枪</button>
        <button class="table-opt-pill ${table.gun_rule === 'Individual' ? 'active' : ''}" data-act="table-gun-rule" data-val="Individual">各自持枪</button>
        <button class="table-opt-pill ${table.revolver_mode === 'Classic6' ? 'active' : ''}" data-act="table-rev-mode" data-val="Classic6">6发弹仓</button>
        <button class="table-opt-pill ${table.revolver_mode === 'Fast4' ? 'active' : ''}" data-act="table-rev-mode" data-val="Fast4">4发快局</button>
      </div>
    `;
  } else if (table.table_id === 'doudizhu') {
    optsHtml = `<div class="table-dock-opts"><span class="table-opt-pill active">欢乐斗地主 · 叫抢翻倍 · 3人开局</span></div>`;
  } else if (table.table_id === 'duel') {
    optsHtml = `<div class="table-dock-opts"><span class="table-opt-pill active">1V1 盲选对决 · 支持单人练手AI</span></div>`;
  } else if (table.table_id === 'firepower') {
    const unlocked = snap.firepower_unlocked || 0;
    const level = State.firepowerLevel = Math.min(State.firepowerLevel || 0, unlocked);
    const label = n => n ? '进阶 ' + n : '普通';
    const controls = waitingForHost ? '' : `
      <button class="table-opt-pill" data-act="fp-level" data-val="-1" aria-label="降低进阶" ${level ? '' : 'disabled'}>−</button>
      <span class="table-opt-pill active">${label(level)}</span>
      <button class="table-opt-pill" data-act="fp-level" data-val="1" aria-label="提高进阶" ${level < unlocked ? '' : 'disabled'}>＋</button>`;
    optsHtml = `<div class="table-dock-opts" title="通关个人最高档解锁下一档。每阶生命 +3%、移速 +1%。2、7 阶各减 1 日收，3、8 阶增加工虫，5 阶起后期护卫，10 阶双首领。">
      ${controls}<span class="table-opt-pill active">个人进度 ${unlocked} / 10</span></div>`;
  }

  let seatsHtml = '';
  for (let i = 0; i < table.max_seats; i++) {
    const s = bySlot.get(i);
    if (s) {
      const isMe = s.device_id === State.deviceId;
      seatsHtml += `
        <div class="table-seat-chip occupied ${isMe ? 'me' : ''}">
          <div class="avatar-box ${isMe ? 'gold' : ''}" style="width:28px;height:28px;flex-shrink:0">
            ${PixelArt.avatarImg(s.avatar, 22, false)}
          </div>
          <div class="table-seat-meta">
            <span class="table-seat-name">${esc(s.name)}${isMe ? ' (你)' : ''}</span>
            <span class="table-seat-slot">${i + 1}号席 · ${esc(s.title || '酒馆常客')}</span>
          </div>
        </div>
      `;
    } else {
      seatsHtml += `
        <button class="table-seat-chip empty" data-act="table-sit-slot" data-val="${table.table_id}:${i}" title="点击换到 ${i + 1} 号位">
          + ${i + 1}号空位
        </button>
      `;
    }
  }

  const practiceBtn = table.table_id === 'duel' && count === 1
    ? `<button class="px-btn primary" data-act="table-practice" data-val="${table.table_id}">单人打 AI 练手</button>`
    : '';
  const startLabel = waitingForHost ? "等待房主开局" : ready
    ? `开始对局 (${count}/${table.max_seats})`
    : `等待入座 (还差 ${need} 人)`;

  return `
    <div class="hd2d-table-dock">
      <div class="table-dock-head">
        <div class="table-dock-title-wrap">
          <span class="table-dock-title">◆ ${title}</span>
          <span class="table-dock-badge ${ready ? '' : 'waiting'}">
            ${defense ? (waitingForHost ? "跟随房主选档" : "你是房主 · 通关最高档解锁下一阶") : ready ? `${count}/${table.max_seats} 已就座 · 任意人可开局` : `${count}/${table.max_seats} 已入座 · 等队友中`}
          </span>
        </div>
        ${optsHtml}
        <button class="px-btn" data-act="table-leave">离开座位 (Esc)</button>
      </div>
      <div class="table-dock-seats">${seatsHtml}</div>
      <div class="table-dock-actions">
        <div class="table-emote-row">
          <button class="table-act-btn" data-act="table-emote" data-val="Wave">招手呼人</button>
          <button class="table-act-btn" data-act="table-emote" data-val="TableSlam">拍桌催促</button>
          <button class="table-act-btn" data-act="table-emote" data-val="Toast">举杯干杯</button>
          <button class="table-act-btn" data-act="table-open-chat">表情 / 聊天</button>
        </div>
        <div class="table-launch-row">
          ${practiceBtn}
          <button class="px-btn ${ready ? 'primary' : ''}" ${ready ? '' : 'disabled'} data-act="table-start" data-val="${table.table_id}">
            ${startLabel}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderGameHallScreen() {
  const snap = State.snapshot || {
    room_id: State.roomId, game_mode: 'LiarsDeck', phase: 'Lobby',
    seats: [], chat_log: [], room_log: [], tables: [],
  };
  const onlineSeats = (snap.seats || []).filter((s) => s.online);
  const myTable = getMyWaitingTable(snap);
  const playingTables = (snap.tables || []).filter((t) => t.phase === 'InGame').length;

  const islandText = State.netStatus === 'connected'
    ? (myTable
        ? `#${State.roomId} · 已入座 ${myTable.table_id === 'liars' ? '骗子酒馆' : myTable.table_id === 'doudizhu' ? '欢乐斗地主' : myTable.table_id === 'firepower' ? '火力过载' : '蓄能对决'} · ${(myTable.seats || []).length}/${myTable.max_seats} 人`
        : `#${State.roomId} · HD-2D 游戏大厅 · ${onlineSeats.length} 人在线${playingTables ? ` · ${playingTables} 桌对局中` : ''}`)
    : (State.netStatus === 'connecting' ? `正在连接 ${State.serverHost}...` : '连接已断开，点击重连');

  if (!HallState.useCardFallback && typeof window.QueueHD2D !== 'undefined') {
    return `
      ${renderTopbar(islandText, myTable ? 'turn' : '', false)}
      ${renderLolChatOverlay(snap, !!myTable)}
      ${myTable ? renderSeatedTableHud(snap, myTable) : ''}
    `;
  }

  const cardSpecs = [
    {
      id: 'LiarsDeck',
      tableId: 'liars',
      name: '骗子酒馆',
      tag: '2-6人',
      accent: '#f0c46c',
      glow: 'rgba(240, 196, 108, 0.22)',
      stageCls: '',
      desc: '真话假话随口胡扯，被抓包就扣左轮扳机。',
      pills: ['桌面共枪', '各自持枪', '6发/4发'],
      art: `<canvas class="px" data-revolver="idle" data-chambers="6" data-fired="1" width="64" height="64" style="width:92px;height:92px;"></canvas>`,
    },
    {
      id: 'Doudizhu',
      tableId: 'doudizhu',
      name: '欢乐斗地主',
      tag: '3人',
      accent: '#5ce09e',
      glow: 'rgba(92, 224, 158, 0.22)',
      stageCls: 'felt-dz',
      desc: '叫抢地主翻倍、底牌加成、实时记牌器与划牌出牌。',
      pills: ['叫/抢地主', '底牌翻倍', '实时记牌'],
      art: `<div style="display:flex;align-items:center">${PokerArt.cardImg({ id: 53, rank: 17, suit: -1 }, 52, 74)}${PokerArt.cardImg({ id: 52, rank: 16, suit: -1 }, 52, 74)}</div>`,
    },
    {
      id: 'Duel',
      tableId: 'duel',
      name: '蓄能对决',
      tag: '1V1',
      accent: '#c592ff',
      glow: 'rgba(197, 146, 255, 0.24)',
      stageCls: 'bridge-dl',
      desc: '四位英雄盲选心理战，蓄能普攻破防重击连招对轰。',
      pills: ['1V1 盲选', '单人打Bot', '像素连招'],
      art: `<div style="display:flex;align-items:center;gap:6px">${portrait('Sword')}${portrait('Assassin')}</div>`,
    },
    {
      id: 'Firepower',
      tableId: 'firepower',
      name: '火力过载',
      tag: '1-4人',
      accent: '#ff9f43',
      glow: 'rgba(255, 159, 67, 0.24)',
      stageCls: '',
      desc: '白天组装炮台，夜晚合力抵御虫潮。',
      pills: ['自由构筑', '元素联动', '合作守城'],
      art: `<div style="font-size:28px;color:#ff9f43;font-weight:bold;letter-spacing:2px">⚔ 十二夜</div>`,
    },
  ];

  const cardsHtml = cardSpecs.map((c) => {
    const tbl = getTableById(snap, c.tableId);
    const seatCount = tbl ? (tbl.seats || []).length : 0;
    const isPlaying = tbl ? tbl.phase === 'InGame' : false;
    const isSeatedHere = snap.my_table_id === c.tableId;
    const liveBadge = isPlaying
      ? `<span class="hall-card-live playing">对局中 · ${seatCount}人</span>`
      : (seatCount > 0 ? `<span class="hall-card-live">等开局 · ${seatCount}/${tbl.max_seats}</span>` : '');
    const btnLabel = isPlaying ? '进入观战' : (isSeatedHere ? '已入座 (点击离座)' : '入座等开局');
    return `
      <div class="hall-card ${isSeatedHere ? 'current-room' : ''}" style="--card-accent:${c.accent};--card-glow:${c.glow}">
        <div>
          <div class="hall-card-stage ${c.stageCls}">
            <span class="hall-card-badge">${c.tag}</span>
            ${liveBadge}
            <div class="hall-card-art">${c.art}</div>
          </div>
          <div class="hall-card-name">${c.name}</div>
          <div class="hall-card-desc">${c.desc}</div>
          <div class="hall-card-tags">${c.pills.map((p) => `<span class="hall-tag">${p}</span>`).join('')}</div>
        </div>
        <button class="px-btn ${isSeatedHere || seatCount > 0 ? 'primary' : ''}" data-act="${isSeatedHere ? 'table-leave' : 'table-sit'}" data-val="${c.tableId}">
          ${btnLabel}
        </button>
      </div>
    `;
  }).join('');

  const loungeHtml = onlineSeats.length
    ? onlineSeats.map((s) => {
        const isMe = s.device_id === State.deviceId;
        const isTargeted = HallState.targetId === s.device_id;
        const bubble = HallState.loungeBubbles[s.device_id];
        const bubbleHtml = bubble
          ? `<div class="lounge-bubble">${bubble.sticker ? PixelStickers.imgHtml(bubble.sticker, 22) : ''}<span>${esc(bubble.text)}</span></div>`
          : '';
        return `
          <div class="lounge-seat ${isMe ? 'me' : ''} ${isTargeted ? 'targeted' : ''}" data-seat-id="${esc(s.device_id)}" data-act="hall-poke-seat" data-val="${esc(s.device_id)}" title="点击向 ${esc(s.name)} 施放像素特效">
            ${bubbleHtml}
            <div class="avatar-box ${isMe ? 'gold' : ''}" style="width:36px;height:36px;flex-shrink:0">
              ${PixelArt.avatarImg(s.avatar, 28, false)}
            </div>
            <div class="lounge-meta">
              <span class="lounge-name">${esc(s.name)}${isMe ? ' (你)' : ''}</span>
              <span class="lounge-title">${esc(s.title || '酒馆常客')}</span>
            </div>
          </div>
        `;
      }).join('')
    : `<div style="font-size:12px;color:var(--text-dim);padding:10px">等待牌友入座…</div>`;

  return `
    ${renderTopbar(islandText, myTable ? 'turn' : '', false)}
    <div class="hall-layout">
      <div class="hall-left">
        <div class="hall-hero-bar">
          <div class="hall-hero-title">◆ 酒馆大厅 · 选一款开黑</div>
          <div class="hall-hero-sub">
            ${typeof window.QueueHD2D !== 'undefined' ? `<button class="hd2d-mini-btn" data-act="hall-toggle-hd2d">切回 HD-2D 漫游大厅</button>` : '排队间隙先吹牛整活，点下方头像直接砸像素特效'}
          </div>
        </div>
        <div class="hall-games-grid">${cardsHtml}</div>
        <div class="hall-lounge">
          <div class="hall-lounge-head">
            <span>在线酒客（${onlineSeats.length} 人）</span>
            <span>点击任意头像即可向 TA 释放像素特效 ✦</span>
          </div>
          <div class="hall-lounge-row">${loungeHtml}</div>
        </div>
      </div>
      <aside class="hall-chat-dock">${renderChatDockContent(snap, false)}</aside>
    </div>
    ${myTable ? renderSeatedTableHud(snap, myTable) : ''}
  `;
}

function renderChatModalOverlay() {
  if (!HallState.showChatModal || State.screen === 'hall') return '';
  const snap = State.snapshot || { seats: [], chat_log: [] };
  return `
    <div class="modal-backdrop" data-act="toggle-chat-modal">
      <div class="px-panel accent-gold modal-box chat-modal-box" onclick="event.stopPropagation()">
        ${renderChatDockContent(snap, true)}
      </div>
    </div>
  `;
}

function makeMockTables(seatedTableId = null) {
  const meSeat = { seat_idx: 0, device_id: State.deviceId, name: '老王', avatar: 0, title: '老影帝', online: true };
  const bSeat = { seat_idx: 1, device_id: 'dev-b', name: '阿强', avatar: 5, title: '大冤种', online: true };
  const cSeat = { seat_idx: 0, device_id: 'dev-c', name: '小白', avatar: 1, title: '防弹衣', online: true };
  return [
    {
      table_id: 'liars',
      game_mode: 'LiarsDeck',
      phase: 'Lobby',
      max_seats: 6,
      min_players: 2,
      revolver_mode: 'Classic6',
      gun_rule: 'SharedTable',
      seats: seatedTableId === 'liars' ? [meSeat, bSeat] : [bSeat],
      spectators: [],
    },
    {
      table_id: 'doudizhu',
      game_mode: 'Doudizhu',
      phase: 'Lobby',
      max_seats: 3,
      min_players: 3,
      revolver_mode: 'Classic6',
      gun_rule: 'SharedTable',
      seats: seatedTableId === 'doudizhu' ? [meSeat, { ...cSeat, seat_idx: 1 }] : [cSeat],
      spectators: [],
    },
    {
      table_id: 'duel',
      game_mode: 'Duel',
      phase: 'Lobby',
      max_seats: 2,
      min_players: 2,
      revolver_mode: 'Classic6',
      gun_rule: 'SharedTable',
      seats: seatedTableId === 'duel' ? [meSeat] : [],
      spectators: [],
    },
    {
      table_id: 'firepower',
      game_mode: 'Firepower',
      phase: 'Lobby',
      max_seats: 4,
      min_players: 1,
      revolver_mode: 'Classic6',
      gun_rule: 'SharedTable',
      seats: seatedTableId === 'firepower' ? [meSeat, bSeat] : [],
      spectators: [],
    },
  ];
}

function makeMockHallSnapshot(seatedTableId = null) {
  return {
    room_id: 'tavern',
    game_mode: seatedTableId === 'doudizhu' ? 'Doudizhu' : seatedTableId === 'duel' ? 'Duel' : seatedTableId === 'firepower' ? 'Firepower' : 'LiarsDeck',
    phase: 'Lobby',
    revolver_mode: 'Classic6',
    gun_rule: 'SharedTable',
    my_table_id: seatedTableId,
    my_seat_idx: seatedTableId ? 0 : null,
    tables: makeMockTables(seatedTableId),
    seats: [
      { device_id: State.deviceId, name: '老王', avatar: 0, online: true, title: '老影帝', is_spectator: false, join_next_round: true },
      { device_id: 'dev-b', name: '阿强', avatar: 5, online: true, title: '大冤种', is_spectator: false, join_next_round: true },
      { device_id: 'dev-c', name: '小白', avatar: 1, online: true, title: '防弹衣', is_spectator: false, join_next_round: true },
    ],
    leaderboard: [],
    room_log: [{ seq: 1, kind: 'System', text: '欢迎来到 Queue 游戏大厅' }],
    chat_log: [
      { seq: 1, device_id: 'dev-b', name: '阿强', avatar: 5, text: '新游戏《火力过载》战台上线了，中间桌子可坐4人！' },
      { seq: 2, device_id: 'dev-c', name: '小白', avatar: 1, sticker: 'Laugh' },
      { seq: 3, device_id: State.deviceId, name: '老王', avatar: 0, vfx: 'Lightning', target_name: '阿强' },
      { seq: 4, device_id: 'dev-b', name: '阿强', avatar: 5, text: '快坐下点开局，守住 100 血城墙！' },
    ],
    hall_actors: [
      { device_id: State.deviceId, name: '老王', avatar: 0, title: '老影帝', x: seatedTableId === 'firepower' ? -1.45 : seatedTableId === 'liars' ? -6.4 : 0.0, z: seatedTableId === 'firepower' ? -0.35 : seatedTableId === 'liars' ? -0.25 : 2.1, vx: 0, vz: 0, facing: seatedTableId ? 3 : 1, anim: seatedTableId ? 'Sit' : 'Idle', station: seatedTableId },
      { device_id: 'dev-b', name: '阿强', avatar: 5, title: '大冤种', x: seatedTableId === 'firepower' ? 1.45 : -3.2, z: seatedTableId === 'firepower' ? -0.35 : -0.25, vx: 0, vz: 0, facing: 2, anim: 'Sit', station: seatedTableId === 'firepower' ? 'firepower' : 'liars' },
      { device_id: 'dev-c', name: '小白', avatar: 1, title: '防弹衣', x: 3.25, z: 0.0, vx: 0, vz: 0, facing: 3, anim: 'Sit', station: 'doudizhu' },
    ],
    game_view: null,
  };
}
