/* ============================================================================
   DOUDIZHU CARTRIDGE (game_mode = 'Doudizhu')
   Bundled into the unified Queue shell for both HTTP and standalone Queue.html.
   ============================================================================ */

State.dzSelected = [];
State.lastDzSeq = 0;
State.dzHintList = [];
State.dzHintIdx = 0;

const DZ_RANK = {3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9',10:'10',11:'J',12:'Q',13:'K',14:'A',15:'2',16:'小王',17:'大王'};
const DZ_COMBO = {
  SINGLE:'单张', PAIR:'对子', TRIPLE:'三张', TRIPLE_ONE:'三带一', TRIPLE_PAIR:'三带二',
  STRAIGHT:'顺子', PAIR_STRAIGHT:'连对', PLANE:'飞机', PLANE_ONE:'飞机带单', PLANE_PAIR:'飞机带对',
  FOUR_TWO:'四带二', FOUR_TWO_PAIR:'四带两对', BOMB:'炸弹', ROCKET:'王炸'
};
const DZ_SUIT = ['♠','♥','♣','♦'];

function dzCardName(c) { return c.rank >= 16 ? DZ_RANK[c.rank] : DZ_RANK[c.rank] + DZ_SUIT[c.suit]; }
function dzCardsName(cs) { return cs.map(dzCardName).join(' '); }

/* ---------- 48x68 Hi-Bit pixel poker cards ---------- */
const PokerArt = (() => {
  const cache = new Map();
  const FONT = {
    '0':['01110','10001','10011','10101','11001','10001','01110'],
    '1':['00100','01100','00100','00100','00100','00100','01110'],
    '2':['01110','10001','00001','00010','00100','01000','11111'],
    '3':['11110','00001','00001','01110','00001','00001','11110'],
    '4':['00010','00110','01010','10010','11111','00010','00010'],
    '5':['11111','10000','11110','00001','00001','10001','01110'],
    '6':['00110','01000','10000','11110','10001','10001','01110'],
    '7':['11111','00001','00010','00100','01000','01000','01000'],
    '8':['01110','10001','10001','01110','10001','10001','01110'],
    '9':['01110','10001','10001','01111','00001','00010','01100'],
    'J':['00111','00010','00010','00010','10010','10010','01100'],
    'Q':['01110','10001','10001','10001','10101','10010','01101'],
    'K':['10001','10010','10100','11000','10100','10010','10001'],
    'A':['01110','10001','10001','11111','10001','10001','10001'],
    'S':['01111','10000','01110','00001','00001','10001','01110'],
    'B':['11110','10001','10001','11110','10001','10001','11110']
  };
  const SUIT = [
    ['....1....','...111...','..11111..','.1111111.','111111111','...111...','...111...','..11111..','..11111..'],
    ['.11...11.','1111.1111','111111111','111111111','.1111111.','..11111..','...111...','....1....','.........'],
    ['...111...','..11111..','...111...','111111111','111111111','...111...','..11111..','..11111..','.........'],
    ['....1....','...111...','..11111..','.1111111.','..11111..','...111...','....1....','.........','.........']
  ];
  function drawChar(ctx, ch, x, y, col, s) {
    const g = FONT[ch]; if (!g) return;
    ctx.fillStyle = col;
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++)
      if (g[r][c] === '1') ctx.fillRect(x + c * s, y + r * s, s, s);
  }
  function drawLabel(ctx, s, x, y, col, sc) {
    for (let i = 0; i < s.length; i++) drawChar(ctx, s[i], x + i * 6 * sc, y, col, sc);
  }
  function drawSuit(ctx, suit, x, y, col, sc) {
    const g = SUIT[suit] || SUIT[0];
    ctx.fillStyle = col;
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++)
      if (g[r][c] === '1') ctx.fillRect(x + c * sc, y + r * sc, sc, sc);
  }
  function cardDataUrl(card) {
    if (!card) return PixelArt.cardDataUrl(null);
    const key = 'dz:' + card.rank + ':' + card.suit;
    if (cache.has(key)) return cache.get(key);
    const W = 48, H = 68;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#140F12'; ctx.fillRect(0, 0, W, H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      let col = '#F5EAD4';
      if (y === 1) col = '#FFF8EB';
      else if (y > H - 10 && ((x + y) & 1) === 0) col = '#E4D0AE';
      else if (y > H - 5) col = '#D8C098';
      ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1);
    }
    ctx.fillStyle = '#C9B18A';
    ctx.fillRect(3, 3, W - 6, 1); ctx.fillRect(3, H - 4, W - 6, 1);
    ctx.fillRect(3, 3, 1, H - 6); ctx.fillRect(W - 4, 3, 1, H - 6);
    [[5,5],[W-6,5],[5,H-6],[W-6,H-6]].forEach(([x,y]) => { ctx.fillStyle = '#A67B2E'; ctx.fillRect(x, y, 1, 1); });

    const joker = card.rank >= 16;
    const red = card.suit === 1 || card.suit === 3;
    const col = joker ? (card.rank === 17 ? '#A67B2E' : '#B82534') : (red ? '#B82534' : '#140F12');
    const label = joker ? (card.rank === 17 ? 'B' : 'S') : DZ_RANK[card.rank];
    drawLabel(ctx, label, 5, 5, col, 1);
    if (joker) {
      ctx.fillStyle = card.rank === 17 ? '#F2C15A' : '#D93B49';
      for (let dy = -12; dy <= 12; dy++) {
        const sp = 12 - Math.abs(dy);
        ctx.fillRect(24 - sp, 34 + dy, sp * 2, 1);
      }
      ctx.fillStyle = '#FCE29C';
      for (let dy = -9; dy <= 9; dy++) {
        const sp = 9 - Math.abs(dy);
        ctx.fillRect(24 - sp, 34 + dy, sp * 2, 1);
      }
      drawChar(ctx, label, 17, 28, '#140F12', 3);
    } else {
      drawSuit(ctx, card.suit, 5, 15, col, 1);
      drawSuit(ctx, card.suit, 10, 24, col, 3);
      drawLabel(ctx, label, W - 6 - label.length * 6, H - 12, col, 1);
    }
    const url = c.toDataURL();
    cache.set(key, url);
    return url;
  }
  function cardImg(card, w = 96, h = 136, cls = '') {
    return `<img class="px ${cls}" src="${cardDataUrl(card)}" width="${w}" height="${h}" alt="" style="image-rendering:pixelated;display:block;">`;
  }
  return { cardDataUrl, cardImg };
})();

/* ---------- local combo helpers for hint / selection preview ---------- */
function dzIdentify(cards) {
  const n = cards.length; if (!n) return null;
  const cnt = new Map();
  for (const c of cards) cnt.set(c.rank, (cnt.get(c.rank) || 0) + 1);
  const groups = [...cnt.entries()].sort((a, b) => a[0] - b[0]);
  const bc = k => groups.filter(g => g[1] === k).map(g => g[0]);
  const c1 = bc(1), c2 = bc(2), c3 = bc(3), c4 = bc(4);
  const cons = a => a.length >= 2 && a.every((r, i) => i === 0 || r === a[i - 1] + 1) && a[a.length - 1] <= 14;
  const mk = (t, main) => ({ combo_type: t, main, len: n, cards: cards.slice() });
  if (n === 2 && cnt.has(16) && cnt.has(17)) return mk('ROCKET', 17);
  if (n === 1) return mk('SINGLE', cards[0].rank);
  if (n === 2 && c2.length === 1) return mk('PAIR', c2[0]);
  if (n === 3 && c3.length === 1) return mk('TRIPLE', c3[0]);
  if (n === 4 && c4.length === 1) return mk('BOMB', c4[0]);
  if (n === 4 && c3.length === 1 && c1.length === 1) return mk('TRIPLE_ONE', c3[0]);
  if (n === 5 && c3.length === 1 && c2.length === 1) return mk('TRIPLE_PAIR', c3[0]);
  if (n === 6 && c4.length === 1 && (c1.length === 2 || c2.length === 1)) return mk('FOUR_TWO', c4[0]);
  if (n === 8 && c4.length === 1 && c2.length === 2) return mk('FOUR_TWO_PAIR', c4[0]);
  const rs = cards.map(c => c.rank).sort((a, b) => a - b);
  if (n >= 5 && c1.length === n && cons(rs)) return mk('STRAIGHT', rs[rs.length - 1]);
  if (n >= 6 && n % 2 === 0 && c2.length === n / 2 && cons(c2)) return mk('PAIR_STRAIGHT', c2[c2.length - 1]);
  if (n >= 6 && n % 3 === 0 && c3.length === n / 3 && cons(c3)) return mk('PLANE', c3[c3.length - 1]);
  return null;
}
function dzBeats(a, b) {
  if (!b) return true;
  if (a.combo_type === 'ROCKET') return true;
  if (b.combo_type === 'ROCKET') return false;
  if (a.combo_type === 'BOMB' && b.combo_type !== 'BOMB') return true;
  if (b.combo_type === 'BOMB' && a.combo_type !== 'BOMB') return false;
  return a.combo_type === b.combo_type && a.len === b.len && a.main > b.main;
}
function dzCandidates(hand) {
  const by = new Map();
  for (const c of hand) { if (!by.has(c.rank)) by.set(c.rank, []); by.get(c.rank).push(c); }
  const ranks = [...by.keys()].sort((a, b) => a - b), out = [];
  const add = cs => { const cb = dzIdentify(cs); if (cb) out.push(cb); };
  for (const r of ranks) {
    add(by.get(r).slice(0, 1));
    if (by.get(r).length >= 2) add(by.get(r).slice(0, 2));
    if (by.get(r).length >= 3) add(by.get(r).slice(0, 3));
    if (by.get(r).length >= 4) add(by.get(r).slice(0, 4));
  }
  if (by.has(16) && by.has(17)) add([by.get(16)[0], by.get(17)[0]]);
  for (const r of ranks) if (by.get(r).length >= 3) {
    const w = ranks.find(x => x !== r); if (w !== undefined) add([...by.get(r).slice(0, 3), ...by.get(w).slice(0, 1)]);
    const w2 = ranks.find(x => x !== r && by.get(x).length >= 2); if (w2 !== undefined) add([...by.get(r).slice(0, 3), ...by.get(w2).slice(0, 2)]);
  }
  const s = ranks.filter(r => r <= 14);
  for (let i = 0; i < s.length; i++) {
    let run = [];
    for (let j = i; j < s.length; j++) {
      if (j > i && s[j] !== s[j - 1] + 1) break;
      run.push(s[j]);
      if (run.length >= 5) add(run.flatMap(r => by.get(r).slice(0, 1)));
    }
  }
  const p = ranks.filter(r => r <= 14 && by.get(r).length >= 2);
  for (let i = 0; i < p.length; i++) {
    let run = [];
    for (let j = i; j < p.length; j++) {
      if (j > i && p[j] !== p[j - 1] + 1) break;
      run.push(p[j]);
      if (run.length >= 3) add(run.flatMap(r => by.get(r).slice(0, 2)));
    }
  }
  return out;
}
function dzSend(action) { sendMsg({ Action: action }); }

/* ---------- event_seq driven juicy feedback ---------- */
function applyDoudizhuSnapshot(view) {
  const ids = new Set(view.your_hand.map(c => c.id));
  State.dzSelected = State.dzSelected.filter(id => ids.has(id));
  if (view.stage !== 'PLAYING' || view.turn_idx !== 0 || view.is_spectator) State.dzSelected = [];
  State.dzHintList = [];
  if (view.event_seq === State.lastDzSeq) return;
  State.lastDzSeq = view.event_seq;
  const e = view.last_event;
  if (!e) return;
  switch (e) {
    case 'DEALT': for (let i = 0; i < 5; i++) setTimeout(() => Sound.deal && Sound.deal(), i * 90); Sound.cardPlay(); spawnFlyingCards(3); break;
    case 'BID': Sound.bid && Sound.bid(); Sound.click(); break;
    case 'LANDLORD': Sound.challenge && Sound.challenge(); showStampLocal('地 主'); break;
    case 'PLAY': Sound.cardPlay(); screenRecoil(3, 160); spawnFlyingCards(2); break;
    case 'BOMB': Sound.bomb ? Sound.bomb() : Sound.cardPlay(); screenRecoil(12, 460);
      flashScreen('radial-gradient(circle, rgba(255,244,210,0.75) 0%, rgba(217,59,73,0.7) 55%, rgba(60,8,14,0.85) 100%)', 0.85, 520);
      showStampLocal('炸 弹'); break;
    case 'ROCKET': Sound.bomb ? Sound.bomb() : Sound.cardPlay(); screenRecoil(16, 460);
      flashScreen('radial-gradient(circle, rgba(255,244,210,0.8) 0%, rgba(242,193,90,0.6) 55%, rgba(60,40,10,0.8) 100%)', 0.85, 520);
      showStampLocal('王 炸'); break;
    case 'PASS': Sound.pass ? Sound.pass() : Sound.click(); break;
    case 'REDEAL': showToast('无人叫分，重新发牌'); break;
    case 'MATCH_WON': Sound.victory ? Sound.victory() : Sound.challenge(); break;
  }
}
function showStampLocal(text) {
  const old = document.querySelector('.dz-stamp'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'dz-stamp'; el.textContent = text;
  document.getElementById('vfx-layer').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

/* ---------- full game screen ---------- */
function renderDoudizhuScreen(view, snap) {
  const me = view.players[0];
  const opps = view.players.slice(1);
  const isMyTurn = view.stage === 'PLAYING' && view.turn_idx === 0 && !view.is_spectator;
  const isMyBid = view.stage === 'BIDDING' && view.bid_turn === 0 && !view.is_spectator;
  const islandText = `斗地主 · 底分 ${view.base} · 倍数 ×${view.mult} · ${view.stage === 'BIDDING' ? '叫分阶段' : (view.stage === 'MATCH_OVER' ? '本局结束' : '出牌阶段')}`;
  const islandCls = isMyTurn || isMyBid ? 'turn' : '';

  const oppsHtml = opps.map((o) => {
    const em = State.emotes.find(e => e.device_id === o.device_id);
    const pips = Array.from({ length: Math.min(o.card_count, 7) }, () => '<span class="mini-card-pip"></span>').join('');
    const role = o.is_landlord ? '<span class="pill-tag gold">地主</span>' : (view.landlord_idx >= 0 ? '<span class="pill-tag jade">农民</span>' : '');
    const bid = view.stage === 'BIDDING' && o.bid >= 0 ? `<span class="pill-tag">${o.bid === 0 ? '不叫' : '叫' + o.bid}</span>` : '';
    return `<div class="opp-card ${o.is_turn ? 'turn' : ''}" style="position:relative">
      ${em ? `<div class="emote-bubble" style="top:-12px;bottom:auto;">${esc(em.text)}</div>` : ''}
      <div class="avatar-box ${o.is_landlord ? 'gold' : (view.landlord_idx >= 0 ? 'crimson' : '')} ${!o.online ? 'dead' : ''}">
        ${PixelArt.avatarImg(o.avatar, 36, !o.online)}
      </div>
      <div class="opp-info">
        <div class="opp-name-line"><span class="opp-name">${esc(o.name)}</span>${role}${bid}${!o.online ? '<span class="pill-tag crimson">离线·托管</span>' : ''}</div>
        <div class="mini-cards">${pips}<span class="card-count">${o.card_count} 张</span></div>
      </div>
    </div>`;
  }).join('');

  const bottomCardsHtml = (view.bottom_revealed ? view.bottom : [null, null, null]).map(c =>
    `<img class="px dz-mini-card" src="${PokerArt.cardDataUrl(c)}" alt="">`).join('');
  let centerHtml = '';
  if (view.last_play) {
    const lp = view.last_play;
    const boom = lp.combo.combo_type === 'BOMB' || lp.combo.combo_type === 'ROCKET';
    centerHtml = `<div class="play-caption">${esc(lp.player_name)} 打出 · 请应牌</div>
      <div class="dz-play-row">${lp.combo.cards.map(c => `<img class="px dz-play-card" src="${PokerArt.cardDataUrl(c)}" alt="">`).join('')}</div>
      <div class="dz-combo ${boom ? 'boom' : ''}">${DZ_COMBO[lp.combo.combo_type] || lp.combo.combo_type} · ${dzCardsName(lp.combo.cards.slice(0, 3))}${lp.combo.cards.length > 3 ? ' …' : ''}</div>`;
  } else if (view.stage === 'PLAYING') {
    centerHtml = `<div class="play-caption">${esc(view.players[view.turn_idx]?.name || '')} 领出 · 任意合法牌型</div>
      <div class="dz-play-row"></div><div class="arena-hint">本轮无人出牌，自由领出</div>`;
  } else if (view.stage === 'BIDDING') {
    centerHtml = `<div class="play-caption">叫 分 阶 段</div><div class="dz-play-row"></div>
      <div class="arena-hint">叫分最高者当地主，拿走 3 张底牌</div>`;
  } else {
    centerHtml = `<div class="play-caption">本 局 结 束</div><div class="dz-play-row"></div>`;
  }

  let bidBar = '';
  if (view.stage === 'BIDDING') {
    if (isMyBid) {
      const opts = [0, 1, 2, 3].map(v => {
        const ok = v === 0 || v > view.highest_bid;
        return `<button class="px-btn bid-btn ${v === 3 ? 'danger' : (v > 0 ? 'primary' : '')}" data-act="dz-bid" data-val="${v}" ${ok ? '' : 'disabled'}>${v === 0 ? '不叫' : v + ' 分'}</button>`;
      }).join('');
      bidBar = `<div class="dz-bid-bar"><span class="bid-title">轮到你叫分</span>${opts}</div>`;
    } else {
      bidBar = `<div class="dz-bid-bar"><span class="bid-title">${esc(view.players[view.bid_turn]?.name || '')} 正在叫分…</span><span class="arena-hint">当前最高 ${view.highest_bid} 分</span></div>`;
    }
  }
  if (view.stage === 'MATCH_OVER' && view.result) {
    const r = view.result;
    const win = r.your_delta > 0;
    centerHtml = `<div class="dz-result">
      <div class="winner-title ${win ? '' : 'lose'}">${view.is_spectator ? '对 局 结 束' : (win ? '胜 利' : '惜 败')}</div>
      <div style="font-size:12px;color:var(--text-sub);">${esc(r.winner_name)} 率先出完 · 底分 ${r.base} × 倍数 ${r.mult}${r.spring ? ' · ' + esc(r.spring) : ''}</div>
      ${view.is_spectator ? '' : `<div class="winner-score ${win ? '' : 'minus'}">${r.your_delta > 0 ? '+' : ''}${r.your_delta} 分</div>`}
      <div style="display:flex;gap:10px;margin-top:6px;justify-content:center;">
        <button class="px-btn primary" data-act="dz-next">再 来 一 局</button>
        <button class="px-btn" data-act="restart">返回大厅</button>
      </div></div>`;
  }

  const n = view.your_hand.length;
  const m = n > 1 ? Math.max(-56, Math.min(-26, Math.round((720 - n * 96) / (n - 1)))) : 0;
  const handHtml = view.is_spectator
    ? `<div style="margin:auto;font-size:16px;color:var(--gold-hi);">观 战 中 · 不 可 操 作</div>`
    : view.your_hand.map((c, idx) => {
        const sel = State.dzSelected.includes(c.id);
        const mid = (n - 1) / 2, rel = idx - mid;
        return `<button class="dz-hand-card ${sel ? 'selected' : ''}" data-act="dz-toggle-card" data-val="${c.id}"
          style="z-index:${idx + 1};margin:0 ${m / 2}px;transform:translate3d(0,${sel ? -26 : Math.abs(rel) * 3}px,0) rotate(${sel ? 0 : rel * 1.2}deg)">
          ${PokerArt.cardImg(c, 96, 136)}<span class="sel-frame"></span></button>`;
      }).join('');
  const myRole = view.landlord_idx === 0 ? '地主' : (view.landlord_idx >= 0 ? '农民' : '等待叫分');
  const bottomDeckHtml = `<div class="px-panel my-crest ${isMyTurn || isMyBid ? 'accent-gold' : ''}">
      <div class="avatar-box ${view.landlord_idx === 0 ? 'gold' : ''}" style="width:52px;height:52px;">${PixelArt.avatarImg(me.avatar, 38, false)}</div>
      <div style="font-family:var(--px-16);font-size:16px;color:var(--gold-hi);">${esc(me.name)}</div>
      <span class="pill-tag ${view.landlord_idx === 0 ? 'gold' : 'jade'}">${myRole}</span>
      <span style="height:20px;"></span>
    </div><div class="hand-fan">${handHtml}</div>`;

  const sel = view.your_hand.filter(c => State.dzSelected.includes(c.id));
  const cb = sel.length ? dzIdentify(sel) : null;
  let hint = '点选手牌组成牌型 · <b>H</b> 提示 · <b>Space</b> 出牌';
  if (sel.length) hint = cb
    ? `已选 <b>${sel.length}</b> 张 · <b>${DZ_COMBO[cb.combo_type] || cb.combo_type}</b>${view.last_play ? (dzBeats(cb, view.last_play.combo) ? ' · 可压' : ' · <span class="bad">压不过</span>') : ''}`
    : `已选 <b>${sel.length}</b> 张 · <span class="bad">牌型不合法</span>`;
  const canAct = isMyTurn;
  const canPass = canAct && view.last_play && view.last_play.player_idx !== 0;
  const waiting = view.is_spectator ? '观战视角' : (view.stage === 'BIDDING' ? '叫分中…' : (isMyTurn ? '轮到你出牌' : (view.stage === 'MATCH_OVER' ? '本局结束' : `${esc(view.players[view.turn_idx]?.name || '')} 出牌中…`)));

  return `
    ${renderTopbar(islandText, islandCls, true)}
    <div class="main-view">
      <div class="game-left">
        <div class="opponents-row">${oppsHtml}</div>
        <div class="tabletop center-arena">
          <div class="tabletop-felt">
            <div class="tabletop-track"></div>
            <div class="arena-grid">
              <div class="arena-wing">
                <div class="dz-bottom-cards"><span class="wing-caption">底 牌</span>${bottomCardsHtml}</div>
                <div class="dz-mult"><span class="wing-caption">本局倍数</span><span class="mult-val">×${view.mult}</span></div>
              </div>
              <div class="arena-center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;">
                ${centerHtml}${bidBar}
                ${!bidBar ? `<div class="arena-hint" style="margin-top:6px;">${esc(view.banner_text || '')}</div>` : ''}
              </div>
              <div class="arena-wing"></div>
            </div>
          </div>
        </div>
        <div class="bottom-deck">${bottomDeckHtml}</div>
      </div>
      <aside class="sidebar">
        ${renderChronicle('牌局记录', view.event_log || [])}
        <div class="taunts-grid">
          <button class="px-btn" data-act="emote" data-val="Sus">在演!</button>
          <button class="px-btn" data-act="emote" data-val="Smug">稳了</button>
          <button class="px-btn" data-act="emote" data-val="Gg">寄了</button>
          <button class="px-btn" data-act="emote" data-val="Fire">搞快点</button>
        </div>
        <div class="px-panel" style="padding:8px 10px;font-family:var(--px-12);font-size:12px;color:var(--text-sub);line-height:1.9;">
          ${hint}<br><b style="color:var(--gold-hi);">${waiting}</b>
        </div>
        <div class="action-stack">
          <button class="px-btn primary" data-act="dz-play" ${canAct ? '' : 'disabled'}>出 牌　Space</button>
          <div class="action-row" style="display:flex;gap:8px;">
            <button class="px-btn" data-act="dz-pass" style="flex:1;" ${canPass ? '' : 'disabled'}>不 出　Q</button>
            <button class="px-btn" data-act="dz-hint" style="flex:1;" ${canAct ? '' : 'disabled'}>提 示　H</button>
          </div>
        </div>
      </aside>
    </div>`;
}

function makeMockDoudizhuSnapshot() {
  const H = [];
  let id = 0;
  for (const r of [17,15,15,14,13,12,11,10,10,9,8,7,6,5,4,3,3]) H.push({ id: id++, rank: r, suit: r >= 16 ? -1 : (r % 4) });
  return {
    room_id: 'tavern', game_mode: 'Doudizhu', phase: 'InGame',
    revolver_mode: 'Classic6', gun_rule: 'SharedTable',
    seats: [
      { device_id: State.deviceId, name: '老王', avatar: 0, online: true, title: '酒馆霸主', is_spectator: false, join_next_round: true },
      { device_id: 'dev-b', name: '阿强', avatar: 5, online: true, title: '大冤种', is_spectator: false, join_next_round: true },
      { device_id: 'dev-c', name: '小白', avatar: 1, online: true, title: '防弹衣', is_spectator: false, join_next_round: true },
    ],
    room_log: [{ kind: 'System', text: '斗地主 · 3 人同房 · 叫分抢地主' }],
    leaderboard: [],
    game_view: {
      Doudizhu: {
        stage: 'PLAYING',
        players: [
          { device_id: State.deviceId, name: '老王', avatar: 0, title: '酒馆霸主', online: true, card_count: 17, is_landlord: true, bid: 3, is_turn: true },
          { device_id: 'dev-b', name: '阿强', avatar: 5, title: '大冤种', online: true, card_count: 17, is_landlord: false, bid: 0, is_turn: false },
          { device_id: 'dev-c', name: '小白', avatar: 1, title: '防弹衣', online: true, card_count: 17, is_landlord: false, bid: 0, is_turn: false },
        ],
        your_hand: H,
        bottom: [{ id: 51, rank: 14, suit: 0 }, { id: 52, rank: 9, suit: 2 }, { id: 53, rank: 5, suit: 1 }],
        bottom_revealed: true,
        landlord_idx: 0, bid_turn: 0, highest_bid: 3, turn_idx: 0,
        last_play: null, base: 3, mult: 1, result: null,
        banner_text: '老王 当地主，请先出牌',
        event_log: [
          { kind: 'System', text: '第 1 局发牌，每人 17 张，底牌 3 张' },
          { kind: 'Bid', text: '老王 叫 3 分' },
          { kind: 'System', text: '老王 以 3 分成为地主，拿下底牌 [A♠ 9♣ 5♥]' },
          { kind: 'System', text: '地主先出牌 · 炸弹/王炸翻倍 · 春天翻倍' },
        ],
        event_seq: 4, last_event: 'LANDLORD', is_spectator: false
      }
    }
  };
}

function renderDoudizhuRulesModal() {
  const blocks = [
    ['基本牌型', '单张 · 对子 · 三张 · 三带一 · 三带二'],
    ['顺子', '5 张以上连续单牌，不含 2 与王'],
    ['连对', '3 对以上连续对子，不含 2 与王'],
    ['飞机', '2 组以上连续三张，可带等量单牌或对子'],
    ['四带二', '四张 + 两张单牌 / 两对，不算炸弹'],
    ['炸弹', '四张同点，压一切普通牌型，倍数 ×2'],
    ['王炸', '小王 + 大王，最大牌型，倍数 ×2'],
    ['叫分与胜负', '3 人各 17 张 + 3 张底牌；叫分最高者当地主并先出，先出完者胜'],
    ['计分与托管', '底分 × 倍数；炸弹/王炸/春天/反春天翻倍；掉线回合自动托管不卡局']
  ];
  return `
    <div class="modal-backdrop" data-act="close-modals">
      <div class="px-panel accent-gold modal-box">
        <div class="modal-head">
          <h2>${PixelArt.iconImg('scroll', 18)}游戏规则 · 斗地主</h2>
          <button class="px-btn" data-act="close-modals">关闭</button>
        </div>
        <div class="rules-cols">
          ${blocks.map(([h, p]) => `<div class="rule-block"><h4>${h}</h4><p>${p}</p></div>`).join('')}
        </div>
        <p style="font-family:var(--px-12);font-size:12px;color:var(--text-dim);margin-top:10px;line-height:1.9">
          服务端权威发牌，只向你下发自己的手牌。快捷键 <b>1-9</b> 选牌、<b>Space</b> 出牌、<b>Q</b> 不出、<b>H</b> 提示。
        </p>
      </div>
    </div>`;
}
