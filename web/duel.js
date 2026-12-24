// Energy Duel cartridge — bundled into the unified Queue shell for both HTTP and Queue.html.
const roleBook = {
  Sword: ['剑客','剑意','命中两次回 1 能，含重击。','#ff9976',3],
  Assassin: ['刺客','背刺','重击破防造成 6 点伤害。','#d9a1ff',4],
  Knight: ['骑士','坚守','成功格挡普攻，回复 1 能。','#87d3ff',3],
  Traveler: ['时间旅者','共鸣','同招两次回 1 能，储能除外。','#80f2ce',3],
};
const moveBook = {
  Charge:['储能','+1 能','受击仍能储能','#86ecc1'],
  Strike:['普攻','-1 能','击中储能打 2 点','#f8db92'],
  Guard:['防御','免费','抵挡本轮普攻','#93ccff'],
  Heavy:['重击','-3 能','穿防 4 点 · 压制 3 点','#ff8386'],
};
const artCache = {};
function bitmap(id) {
  if (artCache[id]) return artCache[id];
  const rows = duelArt[id], c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length;
  const ctx = c.getContext('2d');
  rows.forEach((line, y) => line.forEach((v, x) => {
    if (!v) return;
    ctx.fillStyle = '#' + duelArt.colors[v].toString(16).padStart(6, '0');
    ctx.fillRect(x, y, 1, 1);
  }));
  return artCache[id] = c.toDataURL();
}
const portrait = (id) => `<img class="duel-sprite" src="${bitmap(id)}" alt="${roleBook[id][0]}">`;
const bridge = () => `style="--bridge:url('${bitmap('Bridge')}')"`;

function duelLobby(snap) {
  const seats = snap.seats.filter(s => s.online);
  const ready = seats.filter(s => s.join_next_round).slice(0, 2);
  const eligible = ready.some(s => s.device_id === State.deviceId);
  const me = seats.find(s => s.device_id === State.deviceId);
  const place = (s, i) => `<div class="dl-seat">${s ? PixelArt.avatarImg(s.avatar, 32, false) : '◇'}<div>${s ? esc(s.name) : '等待入座'}<small>${i ? '右侧' : '左侧'}对战席 ${s?.device_id === State.deviceId ? '· 你' : ''}</small></div></div>`;
  return renderTopbar('#' + State.roomId + ' · 蓄能对决 · ' + ready.length + '/2', '', false) + `
  <div class="main-view duel-lobby">
    <div class="lobby-left">${renderCartridgeBar(snap)}
      <div class="px-panel dl-banner" ${bridge()}>
        <div class="dl-banner-title"><small>◆　 1 V 1 　◆</small><h1>蓄能对决</h1>盲选角色 · 同时出招</div>
        ${portrait('Sword')}${portrait('Traveler')}
      </div>
      <div class="px-panel dl-seats">${place(ready[0], 0)}<b>VS</b>${place(ready[1], 1)}</div>
    </div>
    <aside class="sidebar">
      <div class="px-panel dl-info"><b>对战准备</b><p>每人 6 点生命，2 点初始能量。第 30 回合按剩余生命判胜。</p>
      <div class="dl-thumbs">${Object.keys(roleBook).map(portrait).join('')}</div>
      <small>观战席 · ${seats.filter(s => !ready.includes(s)).map(s => esc(s.name)).join('、') || '暂无观众'}</small></div>
      <button class="px-btn primary" data-act="${seats.length === 1 ? 'practice' : 'start-game'}" ${!eligible || (!ready[1] && seats.length > 1) ? 'disabled' : ''}>${seats.length === 1 ? '单人陪练' : (!eligible ? '等待对战席开局' : ready[1] ? '开始对决' : '等待对手')}</button>
      ${seats.length > 1 || !me?.join_next_round ? `<button class="px-btn" data-act="toggle-join-next">${me?.join_next_round ? '让出席位 · 观战' : '申请入座'}</button>` : ''}
      ${renderChronicle('房间动态', snap.room_log || [])}
    </aside>
  </div>`;
}

function duelPick(v, me) {
  const locked = me?.locked || !me;
  return `<div class="dl-draft px-panel">
    <div class="dl-intro"><small>◆　 蓄 能 对 决 　◆</small><h2>${!me ? '双方正在盲选' : me.locked ? '已锁定 · ' + roleBook[me.hero][0] : '选择你的角色'}</h2>
    ${locked ? '双方锁定后同时揭晓' : '点击角色锁定 · 允许选择相同角色'}</div>
    <div class="dl-picks">${Object.entries(roleBook).map(([id, [name, passive, desc, color, cap]]) => `
      <button style="--hero:${color}" class="dl-pick ${me?.hero === id ? 'picked' : ''}" data-act="hero" data-val="${id}" ${locked ? 'disabled' : ''}>
        <div class="dl-portrait">${portrait(id)}</div><strong>${name}</strong>
        <small>生命 6　能量 2/${cap}</small>
        <span>${passive}</span><p>${desc}</p>
      </button>`).join('')}</div>
    <div class="dl-draft-status">${v.players.map(p => `<span>${esc(p.name)} · ${!p.online ? '离线' : p.locked ? '已锁定' : '选择中'}</span>`).join('<b>VS</b>')}</div>
  </div>`;
}

function duelHud(p, done) {
  const [n, passive, desc, color, cap] = roleBook[p.hero];
  const bar = (n, max, cls) => `<div class="dl-gauge ${cls}">${Array.from({ length: max }, (_, k) => `<i class="${k < n ? 'lit' : ''}"></i>`).join('')}</div>`;
  return `<div class="dl-hud" style="--hero:${color}">
    <div class="dl-name"><b>${n}</b> <span>${esc(p.name)}</span> ${p.device_id === State.deviceId ? '<em>你</em>' : ''}</div>
    <div class="dl-meter">生命 ${bar(p.hp, 6, 'life')} <b>${p.hp}/6</b></div>
    <div class="dl-meter">能量 ${bar(p.energy, cap, 'power')} <b>${p.energy}/${cap}</b></div>
    <small title="${desc}">${passive}${['Sword', 'Traveler'].includes(p.hero) ? ' ' + p.progress + '/2' : ''} · ${done ? (p.hp ? '已结算' : '已倒下') : !p.online ? '已离线' : p.locked ? '已锁定' : '待命'}</small></div>`;
}

function duelGame(v, snap) {
  const me = v.players.find(p => p.device_id === State.deviceId);
  const top = renderTopbar((v.practice ? '陪练' : me ? '对决' : '观战') + ' · ' + (v.round ? '第 ' + v.round + ' / 30 回合' : '盲选角色'), me && !me.locked && !v.result ? 'turn' : '', true);
  if (!v.round) return top + duelPick(v, me);
  const last = v.last, done = !!v.result;
  const note = !me ? '观战中 · 双方锁定后揭晓' : me.locked ? '已锁定「' + moveBook[v.own_move][0] + '」 · 等待对方' : '选择行动 · 点击锁定';
  const status = State.netStatus !== 'connected' ? '连接中断 · 正在重连' : v.players.some(p => !p.online) ? '玩家离线 · 等待重连' : note;
  const fighter = (p, i) => `<div class="dl-unit side-${i} ${!p.hp ? 'down' : ''}"><div class="dl-shadow"></div>
    <div class="dl-body">${portrait(p.hero)}</div>
    ${last ? `<div class="dl-bubble">${moveBook[last.moves[i]][0]}${last.passive[i] ? ' · ' + roleBook[p.hero][1] : ''}</div>` : ''}
    ${last?.damage[1 - i] ? `<div class="dl-hit">−${last.damage[1 - i]}</div>` : ''}</div>`;
  return top + `<div class="main-view dl-main"><div class="dl-left">
    <div class="px-panel dl-stage">
      <div class="dl-huds">${duelHud(v.players[0], done)}<div class="dl-vs">VS</div>${duelHud(v.players[1], done)}</div>
      <div class="dl-arena" ${bridge()}>${v.players.map(fighter).join('')}</div>
      <div class="dl-notice" role="status">${esc(v.result || status)}</div>
    </div>
    ${done ? `<div class="dl-end">
      ${me ? `<button class="px-btn primary" data-act="${v.practice && snap.seats.filter(p => p.online).length === 1 ? 'practice' : 'start-game'}">再来一局</button><button class="px-btn" data-act="restart">返回大厅</button>` : '本局已结束 · 等待对战双方返回大厅'}
    </div>` : me ? `<div class="dl-actions">${Object.entries(moveBook).map(([id, [name, cost, hint, color]], i) => {
      const disabled = me.locked || me.energy < (id === 'Heavy' ? 3 : id === 'Strike' ? 1 : 0) || State.netStatus !== 'connected';
      return `<button class="px-btn ${v.own_move === id ? 'gold-active' : ''}" data-act="duel-move" data-val="${id}" style="--tone:${color}" ${disabled ? 'disabled' : ''}>
        <span><kbd>${i + 1}</kbd>${name} <b>${cost}</b></span><small>${id === 'Heavy' && me.hero === 'Assassin' ? '破防 6 点 · 压制 3 点' : hint}</small></button>`;
    }).join('')}</div>` : ''}
    </div><aside class="sidebar">
      <div class="px-panel dl-info"><b>被动技能</b>${v.players.map(p => `<p><span style="color:${roleBook[p.hero][3]}">${roleBook[p.hero][0]} · ${roleBook[p.hero][1]}</span><br>${roleBook[p.hero][2]}</p>`).join('')}</div>
      ${renderChronicle('战报 · 左 / 右', v.log)}
    </aside>
  </div>`;
}

function duelRules() {
  return `<div class="modal-backdrop" data-act="close-modals"><div class="px-panel accent-gold modal-box dl-rules">
  <div class="modal-head"><h2>${PixelArt.iconImg('scroll', 18)}游戏规则 · 蓄能对决</h2><button class="px-btn" data-act="close-modals">关闭</button></div>
  <div class="rules-cols"><div>
  <div class="rule-block"><h4>盲选与出招</h4><p>两人可选同一角色。每局 6 血、2 攻、初始 2 能。数字键 1 至 4 或点击行动直接锁定，双方锁定后同时揭晓。</p></div>
  <div class="rule-block"><h4>储能与防御</h4><p>储能 +1，受击仍生效，满能可选。防御免费，抵挡普攻。防御落空无惩罚。</p></div>
  <div class="rule-block"><h4>普攻与重击</h4><p>普攻耗 1，打储能造成 2 点。重击耗 3，打储能或防御造成 4 点，遇到普攻造成 3 点且压制对方。相同攻击对消，费用照付。</p></div></div>
  <div><div class="rule-block"><h4>专属被动 · 可跨回合累计</h4>${Object.values(roleBook).map(([n, , t]) => `<p>${n}　${t}</p>`).join('')}</div>
  <div class="rule-block"><h4>终局</h4><p>生命归零落败。第 30 回合结束仍未击倒，剩余生命更多者获胜，同血平局。对决不计入牌局排行。</p></div></div></div></div></div>`;
}

function duelEffects(v) {
  if (!v?.last) return;
  if (v.result) Sound.victory(); else if (v.last.damage.some(Boolean)) Sound.cardPlay(); else Sound.flipCard();
  const units = document.querySelectorAll('.dl-unit');
  units.forEach((el, i) => {
    const action = v.last.moves[i], hit = v.last.damage[1 - i], dir = i ? -1 : 1;
    const [gx, gy] = PixelVFX.elementCenter(el);
    const other = units[1 - i];
    const [tx, ty] = other ? PixelVFX.elementCenter(other) : [gx + 40 * dir, gy];
    if (action === 'Charge') PixelVFX.chargeAura(gx, gy, '#66f0b0');
    else if (action === 'Guard') PixelVFX.shieldRing(gx, gy);
    else if (action === 'Strike') PixelVFX.swordSlash(tx, ty, false);
    else if (action === 'Heavy') {
      PixelVFX.swordSlash(tx, ty, true);
      PixelVFX.fireBurst(tx, ty, 1.0);
    }
    if (hit) PixelVFX.floatText(gx, Math.max(20, gy - 18), `-${hit}!`, hit >= 4 ? '#ff6454' : '#ffe082');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const body = el.querySelector('.dl-body');
    const shift = action === 'Heavy' ? 48 : action === 'Strike' ? 26 : 0;
    body.animate([{ transform: 'none' }, { transform: 'translateX(' + shift * dir + 'px) translateY(-5px)', filter: action === 'Charge' ? 'brightness(2) drop-shadow(0 0 12px #76fdd3)' : 'brightness(1.5)' }, { transform: 'none' }], { duration: 350, easing: 'steps(8)' });
    if (action === 'Guard' || action === 'Heavy' || action === 'Strike') {
      const fx = document.createElement('i');
      fx.className = 'dl-spark fx-' + action;
      el.appendChild(fx);
      fx.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 390, easing: 'steps(6)' }).onfinish = () => fx.remove();
    }
    if (hit) {
      el.querySelector('.dl-hit').animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-46px)' }], { duration: 900, delay: 110 });
      body.animate([{ filter: 'brightness(3)', transform: 'translateX(' + (-20 * dir) + 'px)' }, { filter: 'none', transform: 'none' }], { delay: 180, duration: 230 });
    }
  });
  if (v.result) {
    PixelVFX.magicCircle(PixelVFX.W >> 1, 76, '#f5d27a');
    PixelVFX.confetti(PixelVFX.W >> 1, 72);
  }
}

function makeMockDuelSnapshot(round = 2) {
  return {
    room_id: 'tavern', game_mode: 'Duel', phase: 'InGame',
    revolver_mode: 'Classic6', gun_rule: 'SharedTable',
    seats: [
      { device_id: State.deviceId, name: '老王', avatar: 0, online: true, title: '老影帝', is_spectator: false, join_next_round: true },
      { device_id: 'dev-b', name: '阿强', avatar: 5, online: true, title: '大冤种', is_spectator: false, join_next_round: true },
      { device_id: 'dev-c', name: '小白', avatar: 1, online: true, title: '防弹衣', is_spectator: true, join_next_round: true },
    ],
    room_log: [{ kind: 'System', text: '蓄能对决 · 双人盲选，其余观战' }],
    leaderboard: [],
    game_view: {
      Duel: {
        match_id: 1, practice: false, round, own_move: null,
        players: [
          { device_id: State.deviceId, name: '老王', online: true, hero: round ? 'Assassin' : null, hp: 6, energy: round ? 3 : 2, progress: 0, locked: false },
          { device_id: 'dev-b', name: '阿强', online: true, hero: round ? 'Knight' : null, hp: 4, energy: round ? 2 : 2, progress: 0, locked: false },
        ],
        last: round ? { round: 1, moves: ['Strike', 'Charge'], damage: [2, 0], passive: [false, false] } : null,
        result: null,
        log: round ? [
          { seq: 1, kind: 'System', text: '双方亮相 · 左侧 / 右侧' },
          { seq: 2, kind: 'Play', text: '01  普攻 / 储能 · 右侧 -2' },
        ] : []
      }
    }
  };
}
