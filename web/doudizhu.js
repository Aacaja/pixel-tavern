/* ============================================================================
   HAPPY DOUDIZHU (欢乐斗地主) CARTRIDGE (game_mode = 'Doudizhu')
   Classic 3-player table, crystal-clear corner-indexed pixel cards,
   Call/Rob Landlord, Bottom Bonus, Card Counter (记牌器), Drag-to-Select (划牌).
   ============================================================================ */

State.dzSelected = [];
State.lastDzSeq = 0;
State.dzHintList = [];
State.dzHintIdx = 0;
State.dzShowLog = false;

const DZ_RANK = {3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9',10:'10',11:'J',12:'Q',13:'K',14:'A',15:'2',16:'小王',17:'大王'};
const DZ_COUNTER_LABELS = ['大','小','2','A','K','Q','J','10','9','8','7','6','5','4','3'];
const DZ_COMBO = {
  SINGLE:'单张', PAIR:'对子', TRIPLE:'三张', TRIPLE_ONE:'三带一', TRIPLE_PAIR:'三带二',
  STRAIGHT:'顺子', PAIR_STRAIGHT:'连对', PLANE:'飞机', PLANE_ONE:'飞机带单', PLANE_PAIR:'飞机带对',
  FOUR_TWO:'四带二', FOUR_TWO_PAIR:'四带两对', BOMB:'炸弹', ROCKET:'王炸'
};
const DZ_SUIT = ['♠','♥','♣','♦'];

function dzCardName(c) { return c.rank >= 16 ? DZ_RANK[c.rank] : DZ_RANK[c.rank] + DZ_SUIT[c.suit]; }

/* ---------- Ultra-Legible 54x78 Hi-Bit Pixel Poker Cards (Happy Doudizhu Corner Index!) ---------- */
const PokerArt = (() => {
  const cache = new Map();
  // Bold 6x9 pixel numerals & letters so the left corner strip is razor-sharp even in a 20-card hand!
  const FONT = {
    '0':['.1111.','11..11','11..11','11..11','11..11','11..11','11..11','11..11','.1111.'],
    '1':['..11..','.111..','..11..','..11..','..11..','..11..','..11..','..11..','111111'],
    '2':['.1111.','11..11','....11','...11.','..11..','.11...','11....','11....','111111'],
    '3':['.1111.','11..11','....11','..111.','....11','....11','....11','11..11','.1111.'],
    '4':['...11.','..111.','.1111.','11.11.','11.11.','111111','...11.','...11.','...11.'],
    '5':['111111','11....','11....','11111.','....11','....11','....11','11..11','.1111.'],
    '6':['.1111.','11..11','11....','11111.','11..11','11..11','11..11','11..11','.1111.'],
    '7':['111111','11..11','....11','...11.','..11..','..11..','..11..','..11..','..11..'],
    '8':['.1111.','11..11','11..11','.1111.','11..11','11..11','11..11','11..11','.1111.'],
    '9':['.1111.','11..11','11..11','11..11','.11111','....11','....11','11..11','.1111.'],
    'J':['..1111','....11','....11','....11','....11','....11','11..11','11..11','.1111.'],
    'Q':['.1111.','11..11','11..11','11..11','11..11','11..11','11.111','11..11','.111.1'],
    'K':['11..11','11..11','11.11.','1111..','1111..','11.11.','11..11','11..11','11..11'],
    'A':['..11..','.1111.','11..11','11..11','111111','11..11','11..11','11..11','11..11'],
    // Compact crisp 7x7 CJK glyphs for 大 / 小 / 王 on Joker corner strip!
    '大':['...1...','...1...','1111111','...1...','..1.1..','.1...1.','1.....1'],
    '小':['...1...','...1...','.1.1.1.','.1.1.1.','1..1..1','...1...','..11...'],
    '王':['1111111','...1...','...1...','.11111.','...1...','...1...','1111111'],
  };
  const SUIT = [
    ['....1....','...111...','..11111..','.1111111.','111111111','111111111','...111...','..11111..','.........'],
    ['.11...11.','1111.1111','111111111','111111111','.1111111.','..11111..','...111...','....1....','.........'],
    ['...111...','..11111..','...111...','111111111','111111111','.1111111.','...111...','..11111..','.........'],
    ['....1....','...111...','..11111..','.1111111.','111111111','.1111111.','..11111..','...111...','....1....']
  ];
  const CROWN = [
    '1....1....1',
    '11..111..11',
    '11111111111',
    '11111111111',
    '.111111111.',
    '.111111111.',
  ];
  function drawGlyph(ctx, ch, x, y, col, s = 1) {
    const g = FONT[ch]; if (!g) return;
    ctx.fillStyle = col;
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++)
      if (g[r][c] === '1') ctx.fillRect(x + c * s, y + r * s, s, s);
  }
  function drawSuit(ctx, suit, x, y, col, s = 1) {
    const g = SUIT[suit] || SUIT[0];
    ctx.fillStyle = col;
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++)
      if (g[r][c] === '1') ctx.fillRect(x + c * s, y + r * s, s, s);
  }
  function drawCrown(ctx, x, y, col, s = 2) {
    ctx.fillStyle = col;
    for (let r = 0; r < CROWN.length; r++) for (let c = 0; c < CROWN[r].length; c++)
      if (CROWN[r][c] === '1') ctx.fillRect(x + c * s, y + r * s, s, s);
  }

  function cardDataUrl(card) {
    if (!card) return PixelArt.cardDataUrl(null);
    const key = 'hdz2:' + card.rank + ':' + card.suit;
    if (cache.has(key)) return cache.get(key);
    const W = 54, H = 78;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;

    // Crisp outer dark border + warm bright ivory parchment face
    ctx.fillStyle = '#140F12'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FBF4E4'; ctx.fillRect(2, 2, W - 4, H - 4);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(2, 2, W - 4, 2);
    ctx.fillStyle = '#E5D5B5'; ctx.fillRect(2, H - 6, W - 4, 4);
    // Subtle crisp left separator highlight so stacked cards pop sharply apart!
    ctx.fillStyle = '#DFCDAE'; ctx.fillRect(2, 2, 1, H - 4);

    const joker = card.rank >= 16;
    const red = card.suit === 1 || card.suit === 3;

    if (joker) {
      const isBig = card.rank === 17;
      const col = isBig ? '#C81D32' : '#1E6B52';
      const accent = isBig ? '#F2C15A' : '#47B87D';
      // Vertical 大王 / 小王 cleanly in the left 16px strip so it's 100% readable when overlapped!
      drawGlyph(ctx, isBig ? '大' : '小', 5, 6, col, 1);
      drawGlyph(ctx, '王', 5, 16, col, 1);
      // Center medallion + crown
      ctx.fillStyle = accent;
      for (let dy = -13; dy <= 13; dy++) {
        const sp = 13 - Math.abs(dy);
        ctx.fillRect(30 - sp, 44 + dy, sp * 2, 1);
      }
      ctx.fillStyle = isBig ? '#FCE29C' : '#B8F2D6';
      for (let dy = -9; dy <= 9; dy++) {
        const sp = 9 - Math.abs(dy);
        ctx.fillRect(30 - sp, 44 + dy, sp * 2, 1);
      }
      drawCrown(ctx, 19, 38, col, 2);
    } else {
      const col = red ? '#D12438' : '#141016';
      const label = DZ_RANK[card.rank];
      // Bold top-left rank + suit inside the left 18px strip!
      if (label === '10') {
        drawGlyph(ctx, '1', 3, 6, col, 1);
        drawGlyph(ctx, '0', 10, 6, col, 1);
      } else {
        drawGlyph(ctx, label, 6, 6, col, 1);
      }
      drawSuit(ctx, card.suit, 5, 18, col, 1);

      // Large center-right suit emblem
      drawSuit(ctx, card.suit, 21, 35, col, 3);
    }

    const url = c.toDataURL();
    cache.set(key, url);
    return url;
  }

  function cardImg(card, w = 86, h = 124, cls = '') {
    return `<img class="px ${cls}" src="${cardDataUrl(card)}" width="${w}" height="${h}" alt="" style="image-rendering:pixelated;display:block;">`;
  }
  return { cardDataUrl, cardImg };
})();

/* ---------- Happy Doudizhu local combo helpers (matches Rust protocol::doudizhu) ---------- */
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
  if (n === 6 && c4.length === 1 && !(cnt.has(16) && cnt.has(17))) return mk('FOUR_TWO', c4[0]);
  if (n === 8 && c4.length >= 1) {
    const main = c4[c4.length - 1];
    if (groups.every(([r, c]) => (r === main ? c === 4 : c % 2 === 0))) return mk('FOUR_TWO_PAIR', main);
  }
  const rs = cards.map(c => c.rank).sort((a, b) => a - b);
  if (n >= 5 && c1.length === n && cons(rs)) return mk('STRAIGHT', rs[rs.length - 1]);
  if (n >= 6 && n % 2 === 0 && c2.length === n / 2 && cons(c2)) return mk('PAIR_STRAIGHT', c2[c2.length - 1]);
  if (n >= 6 && n % 3 === 0 && c3.length === n / 3 && cons(c3)) return mk('PLANE', c3[c3.length - 1]);

  const triPlus = groups.filter(([r, c]) => c >= 3 && r <= 14).map(([r]) => r);
  if (n >= 8 && n % 4 === 0) {
    const k = n / 4;
    for (let s = triPlus.length - k; s >= 0; s--) {
      const tri = triPlus.slice(s, s + k);
      if (!cons(tri)) continue;
      const rem = new Map(cnt);
      for (const r of tri) { const v = rem.get(r) - 3; if (v === 0) rem.delete(r); else rem.set(r, v); }
      let sum = 0; rem.forEach(v => sum += v);
      if (sum === k && !(rem.has(16) && rem.has(17))) return mk('PLANE_ONE', tri[tri.length - 1]);
    }
  }
  if (n >= 10 && n % 5 === 0) {
    const k = n / 5;
    for (let s = triPlus.length - k; s >= 0; s--) {
      const tri = triPlus.slice(s, s + k);
      if (!cons(tri)) continue;
      const rem = new Map(cnt);
      for (const r of tri) { const v = rem.get(r) - 3; if (v === 0) rem.delete(r); else rem.set(r, v); }
      let sum = 0, even = true;
      rem.forEach(v => { sum += v; if (v % 2 !== 0) even = false; });
      if (even && sum === k * 2) return mk('PLANE_PAIR', tri[tri.length - 1]);
    }
  }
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
    case 'DEALT': for (let i = 0; i < 4; i++) setTimeout(() => Sound.deal && Sound.deal(), i * 80); break;
    case 'BID': Sound.bid && Sound.bid();
      PixelVFX.floatText(PixelVFX.W >> 1, 58, view.has_caller ? '抢地主 ×2!' : '叫地主!', '#ffe082');
      break;
    case 'LANDLORD': Sound.challenge && Sound.challenge();
      PixelVFX.magicCircle(PixelVFX.W >> 1, 74, '#f5d27a');
      PixelVFX.floatText(PixelVFX.W >> 1, 52, '地主诞生!', '#ffe082');
      showStampLocal('地 主'); break;
    case 'PLAY': Sound.cardPlay(); screenRecoil(3, 140); break;
    case 'BOMB': Sound.bomb ? Sound.bomb() : Sound.cardPlay(); screenRecoil(12, 420);
      flashScreen('radial-gradient(circle, rgba(255,244,210,0.75) 0%, rgba(217,59,73,0.7) 55%, rgba(60,8,14,0.85) 100%)', 0.85, 500);
      PixelVFX.pixelNuke(PixelVFX.W >> 1, 76);
      PixelVFX.floatText(PixelVFX.W >> 1, 46, '炸弹 ×2!', '#ff9248');
      showStampLocal('炸 弹'); break;
    case 'ROCKET': Sound.bomb ? Sound.bomb() : Sound.cardPlay(); screenRecoil(16, 460);
      flashScreen('radial-gradient(circle, rgba(255,244,210,0.8) 0%, rgba(242,193,90,0.6) 55%, rgba(60,40,10,0.8) 100%)', 0.85, 520);
      PixelVFX.lightning(PixelVFX.W >> 1, 76);
      PixelVFX.pixelNuke(PixelVFX.W >> 1, 76);
      PixelVFX.floatText(PixelVFX.W >> 1, 44, '王炸 ×2!!', '#ffe885');
      showStampLocal('王 炸'); break;
    case 'PASS': Sound.pass ? Sound.pass() : Sound.click(); break;
    case 'REDEAL': showToast('无人叫地主，重新发牌'); break;
    case 'MATCH_WON': Sound.victory ? Sound.victory() : Sound.challenge();
      PixelVFX.coinRain(PixelVFX.W >> 1, 68);
      PixelVFX.confetti(PixelVFX.W >> 1, 74);
      PixelVFX.magicCircle(PixelVFX.W >> 1, 78, '#f5d27a');
      break;
  }
}

function showStampLocal(text) {
  const old = document.querySelector('.dz-stamp'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'dz-stamp'; el.textContent = text;
  document.getElementById('vfx-layer').appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

/* ---------- Full-Width 16:9 Happy Doudizhu Game Screen ---------- */
function renderDzSeatPlay(p) {
  if (p.last_cards && p.last_cards.length) {
    return `<div class="dz-played-fan">${p.last_cards.map(c =>
      `<img class="px dz-play-card" src="${PokerArt.cardDataUrl(c)}" alt="">`
    ).join('')}</div>`;
  }
  if (p.last_action) {
    const cls = p.last_action.includes('抢') ? 'rob' : (p.last_action.includes('不') ? 'pass' : '');
    return `<div class="dz-act-bubble ${cls}">${esc(p.last_action)}</div>`;
  }
  return '';
}

function renderDzSideSeat(p, view, side) {
  const em = State.emotes.find(e => e.device_id === p.device_id);
  const role = p.is_landlord
    ? '<span class="pill-tag gold">地主</span>'
    : (view.landlord_idx >= 0 ? '<span class="pill-tag jade">农民</span>' : '');
  const autoTag = !p.online ? '<span class="pill-tag crimson">离线</span>' : (p.is_auto ? '<span class="pill-tag gold">托管</span>' : '');
  const alarm = view.stage === 'PLAYING' && p.card_count > 0 && p.card_count <= 2;
  const remainTxt = alarm ? `仅剩 ${p.card_count} 张!` : `剩 ${p.card_count} 张`;

  return `
    <div class="dz-side ${side}">
      <div class="dz-seat-box ${p.is_turn ? 'turn' : ''}">
        ${em ? `<div class="emote-bubble" style="top:-14px;bottom:auto;">${esc(em.text)}</div>` : ''}
        <div class="avatar-box ${p.is_landlord ? 'gold' : ''} ${!p.online ? 'dead' : ''}" style="width:44px;height:44px;">
          ${PixelArt.avatarImg(p.avatar, 34, !p.online)}
        </div>
        <div class="dz-seat-name">${esc(p.name)}</div>
        <div class="dz-seat-badges">${role}${autoTag}</div>
        <div class="dz-remain-badge ${alarm ? 'alarm' : ''}">${remainTxt}</div>
      </div>
      <div class="dz-seat-play">${renderDzSeatPlay(p)}</div>
    </div>`;
}

function renderDoudizhuScreen(view, snap) {
  const me = view.players[0];
  // Classic Happy Doudizhu: prev seat (players[2]) on LEFT, next seat (players[1]) on RIGHT!
  const leftOpp = view.players[2];
  const rightOpp = view.players[1];
  const isMyTurn = view.stage === 'PLAYING' && view.turn_idx === 0 && !view.is_spectator;
  const isMyBid = view.stage === 'BIDDING' && view.bid_turn === 0 && !view.is_spectator;
  const stageName = view.stage === 'BIDDING' ? (view.has_caller ? '抢地主' : '叫地主') : (view.stage === 'MATCH_OVER' ? '本局结束' : '出牌中');
  const islandText = `欢乐斗地主 · 倍数 ×${view.mult} · ${stageName}`;
  const islandCls = isMyTurn || isMyBid ? 'turn' : '';

  const bottomCardsHtml = (view.bottom_revealed ? view.bottom : [null, null, null]).map(c =>
    `<img class="px dz-mini-card" src="${PokerArt.cardDataUrl(c)}" alt="">`
  ).join('');

  // Live Happy Doudizhu Card Counter (记牌器)
  const counts = view.remaining_counts || new Array(15).fill(0);
  const counterHtml = `<div class="dz-counter" title="剩余未出牌记牌器">${DZ_COUNTER_LABELS.map((lbl, i) => {
    const n = counts[i] || 0;
    const cls = (i < 2 ? 'jk' : (i === 2 ? 'hi' : '')) + (n === 0 ? ' zero' : '');
    return `<div class="dz-cnt-cell ${cls}"><span class="dz-cnt-r">${lbl}</span><span class="dz-cnt-n">${n}</span></div>`;
  }).join('')}</div>`;

  // Center table status / result
  let centerHtml = '';
  if (view.stage === 'MATCH_OVER' && view.result) {
    const r = view.result;
    const win = r.your_delta > 0;
    centerHtml = `<div class="dz-result">
      <div class="winner-title ${win ? '' : 'lose'}">${view.is_spectator ? '对局结束' : (win ? '胜 利' : '惜 败')}</div>
      <div style="font-family:var(--px-12);font-size:12px;color:var(--text-sub);">${esc(r.winner_name)} 率先出完 · 倍数 ×${r.mult}${r.spring ? ' · ' + esc(r.spring) : ''}</div>
      ${view.is_spectator ? '' : `<div class="winner-score ${win ? '' : 'minus'}">${r.your_delta > 0 ? '+' : ''}${r.your_delta} 分</div>`}
      <div style="display:flex;gap:10px;margin-top:4px;">
        <button class="px-btn primary" data-act="dz-next">再来一局</button>
        <button class="px-btn" data-act="restart">返回大厅</button>
      </div>
    </div>`;
  } else {
    const lp = view.last_play;
    const myPlayHtml = renderDzSeatPlay(me);
    const comboBadge = lp
      ? `<div class="dz-combo-pill ${lp.combo.combo_type === 'BOMB' || lp.combo.combo_type === 'ROCKET' ? 'boom' : ''}">${esc(lp.player_name)} · ${DZ_COMBO[lp.combo.combo_type] || lp.combo.combo_type}</div>`
      : `<div class="dz-combo-pill">${esc(view.banner_text || '叫/抢地主中…')}</div>`;
    centerHtml = `${comboBadge}<div class="dz-my-play">${myPlayHtml}</div>`;
  }

  // Action bar floating right above hand
  const sel = view.your_hand.filter(c => State.dzSelected.includes(c.id));
  const cb = sel.length ? dzIdentify(sel) : null;
  let selHint = isMyTurn ? '划牌或点选 · <b>H</b> 提示' : esc(view.banner_text || '');
  if (sel.length) {
    const ok = cb && (!view.last_play || dzBeats(cb, view.last_play.combo));
    selHint = cb
      ? `已选 ${sel.length} 张 · <span class="${ok ? 'good' : 'bad'}">${DZ_COMBO[cb.combo_type] || cb.combo_type}${view.last_play ? (ok ? ' · 可压' : ' · 压不过') : ''}</span>`
      : `已选 ${sel.length} 张 · <span class="bad">牌型不合法</span>`;
  }

  let controlsHtml = '';
  if (view.stage === 'BIDDING' && isMyBid) {
    const wantLabel = view.has_caller ? '抢地主 ×2' : '叫地主';
    const passLabel = view.has_caller ? '不 抢' : '不 叫';
    controlsHtml = `
      <button class="px-btn" data-act="dz-bid" data-val="0">${passLabel}</button>
      <button class="px-btn primary" data-act="dz-bid" data-val="1">${wantLabel}</button>`;
  } else if (view.stage === 'PLAYING' && isMyTurn) {
    const canPass = view.last_play && view.last_play.player_idx !== 0;
    const canPlay = sel.length > 0 && cb && (!view.last_play || dzBeats(cb, view.last_play.combo));
    controlsHtml = `
      <button class="px-btn" data-act="dz-pass" ${canPass ? '' : 'disabled'}>不出 Q</button>
      <button class="px-btn" data-act="dz-clear" ${sel.length ? '' : 'disabled'}>重选</button>
      <button class="px-btn gold-active" data-act="dz-hint">提示 H</button>
      <button class="px-btn primary" data-act="dz-play" ${canPlay ? '' : 'disabled'}>出 牌</button>`;
  } else if (view.stage !== 'MATCH_OVER' && !view.is_spectator) {
    const who = view.stage === 'BIDDING' ? view.players[view.bid_turn]?.name : view.players[view.turn_idx]?.name;
    controlsHtml = `<div class="dz-combo-pill">等待 ${esc(who || '')} 操作…</div>`;
  }

  // Full-width crisp horizontal hand: calculate exact safe overlap for 1010px available width!
  const n = view.your_hand.length;
  const CARD_W = 86;
  const AVAIL_W = 1004;
  // Minimum visible strip per card is ALWAYS >= 47px even with 20 cards!
  const step = n > 1 ? Math.min(54, Math.floor((AVAIL_W - CARD_W) / (n - 1))) : CARD_W;
  const negMargin = n > 1 ? -(CARD_W - step) : 0;

  const handHtml = view.is_spectator
    ? `<div style="margin:auto;font-size:16px;color:var(--gold-hi);">观战视角 · 等待下局入座</div>`
    : view.your_hand.map((c, idx) => {
        const isSel = State.dzSelected.includes(c.id);
        return `<button class="dz-hand-card ${isSel ? 'selected' : ''}" data-dz-card="${c.id}"
          style="z-index:${idx + 1};${idx > 0 ? `margin-left:${negMargin}px;` : ''}">
          ${PokerArt.cardImg(c, CARD_W, 124)}<span class="sel-frame"></span>
        </button>`;
      }).join('');

  const myRole = view.landlord_idx === 0 ? '地主' : (view.landlord_idx >= 0 ? '农民' : '叫地主');
  const myEm = State.emotes.find(e => e.device_id === me.device_id);

  return `
    ${renderTopbar(islandText, islandCls, true)}
    <div class="dz-board">
      <div class="tabletop dz-table">
        <div class="tabletop-felt">
          <div class="tabletop-track"></div>
          <div class="dz-table-inner">
            <div class="dz-top-strip">
              <div class="dz-bottom-box">
                <div class="dz-mini-row">${bottomCardsHtml}</div>
                <div class="dz-bottom-meta">
                  <span class="dz-mult-pill">倍数 ×${view.mult}</span>
                  ${view.bottom_bonus ? `<span class="dz-bonus-tag">${esc(view.bottom_bonus)}</span>` : `<span style="font-family:var(--px-12);font-size:12px;color:var(--text-dim);">底牌 3 张</span>`}
                </div>
              </div>
              ${counterHtml}
              <div class="dz-top-tools">
                ${!view.is_spectator && view.stage !== 'MATCH_OVER'
                  ? `<button class="px-btn ${me.is_auto ? 'gold-active' : ''}" data-act="dz-toggle-auto">${me.is_auto ? '取消托管' : '托管'}</button>`
                  : ''}
              </div>
            </div>

            <div class="dz-mid-grid">
              ${renderDzSideSeat(leftOpp, view, 'left')}
              <div class="dz-center-stage">${centerHtml}</div>
              ${renderDzSideSeat(rightOpp, view, 'right')}
            </div>

            <div class="dz-controls-bar">
              <div class="dz-sel-status">${selHint}</div>
              ${controlsHtml}
              <div class="dz-emote-strip">
                <button class="px-btn" data-act="emote" data-val="Sus">在演</button>
                <button class="px-btn" data-act="emote" data-val="Smug">稳了</button>
                <button class="px-btn" data-act="emote" data-val="Gg">寄了</button>
                <button class="px-btn" data-act="emote" data-val="Fire">快点</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="dz-hand-dock">
        <div class="px-panel dz-my-badge ${isMyTurn || isMyBid ? 'accent-gold' : ''}">
          ${myEm ? `<div class="emote-bubble" style="top:-14px;bottom:auto;">${esc(myEm.text)}</div>` : ''}
          <div class="avatar-box ${view.landlord_idx === 0 ? 'gold' : ''}" style="width:46px;height:46px;">${PixelArt.avatarImg(me.avatar, 34, false)}</div>
          <div class="dz-seat-name" style="color:var(--gold-hi);">${esc(me.name)}</div>
          <span class="pill-tag ${view.landlord_idx === 0 ? 'gold' : 'jade'}">${myRole}${me.is_auto ? '·托管' : ''}</span>
        </div>
        <div class="dz-hand-row" id="dz-hand-row">${handHtml}</div>
      </div>
    </div>`;
}

function makeMockDoudizhuSnapshot() {
  const H = [];
  let id = 0;
  // 20-card landlord hand to stress-test full legibility!
  for (const r of [17,16,15,15,14,14,13,12,11,10,10,9,8,7,6,5,5,4,3,3]) {
    H.push({ id: id++, rank: r, suit: r >= 16 ? -1 : (id % 4) });
  }
  return {
    room_id: 'tavern', game_mode: 'Doudizhu', phase: 'InGame',
    revolver_mode: 'Classic6', gun_rule: 'SharedTable',
    seats: [
      { device_id: State.deviceId, name: '老王', avatar: 0, online: true, title: '酒馆霸主', is_spectator: false, join_next_round: true },
      { device_id: 'dev-b', name: '阿强', avatar: 5, online: true, title: '大冤种', is_spectator: false, join_next_round: true },
      { device_id: 'dev-c', name: '小白', avatar: 1, online: true, title: '防弹衣', is_spectator: false, join_next_round: true },
    ],
    room_log: [{ kind: 'System', text: '欢乐斗地主 · 3 人同房 · 叫/抢地主' }],
    leaderboard: [],
    game_view: {
      Doudizhu: {
        stage: 'PLAYING',
        players: [
          { device_id: State.deviceId, name: '老王', avatar: 0, title: '酒馆霸主', online: true, card_count: 20, is_landlord: true, bid: 2, is_turn: true, is_auto: false, last_action: null, last_cards: [] },
          { device_id: 'dev-b', name: '阿强', avatar: 5, title: '大冤种', online: true, card_count: 15, is_landlord: false, bid: 1, is_turn: false, is_auto: false, last_action: null, last_cards: [{ id: 40, rank: 13, suit: 0 }, { id: 41, rank: 13, suit: 1 }] },
          { device_id: 'dev-c', name: '小白', avatar: 1, title: '防弹衣', online: true, card_count: 2, is_landlord: false, bid: 0, is_turn: false, is_auto: false, last_action: '不出', last_cards: [] },
        ],
        your_hand: H,
        bottom: [{ id: 51, rank: 17, suit: -1 }, { id: 52, rank: 14, suit: 1 }, { id: 53, rank: 14, suit: 0 }],
        bottom_revealed: true,
        bottom_bonus: '大王底牌 ×2',
        landlord_idx: 0, bid_turn: 0, has_caller: true, highest_bid: 1, turn_idx: 0,
        last_play: { player_idx: 1, player_name: '阿强', combo: { combo_type: 'PAIR', main: 13, len: 2, cards: [{ id: 40, rank: 13, suit: 0 }, { id: 41, rank: 13, suit: 1 }] } },
        base: 1, mult: 4, result: null,
        banner_text: '轮到 老王 应牌',
        event_log: [
          { kind: 'Bid', text: '老王 叫地主 · 阿强 抢地主 ×2' },
          { kind: 'Play', text: '阿强 出 对子 [K♠ K♥]' },
        ],
        event_seq: 4, last_event: 'PLAY', is_spectator: false,
        remaining_counts: [0,0,2,2,1,3,3,2,3,3,3,3,2,3,2]
      }
    }
  };
}

function renderDoudizhuRulesModal() {
  const blocks = [
    ['叫地主与抢地主', '3 人各 17 张 + 3 张底牌。先叫地主，其余玩家可抢地主（每次抢地主倍数 ×2），原叫地主者有最后一次再抢机会。'],
    ['底牌彩蛋翻倍', '双王底牌 ×4 · 同花顺/三条底牌 ×3 · 单王/同花/顺子/对子底牌 ×2，亮底牌自动触发！'],
    ['完整牌型', '单张 · 对子 · 三张 · 三带一/二 · 顺子(5+不含2王) · 连对(3+) · 飞机(支持拆单/拆对翅膀) · 四带二/两对。'],
    ['炸弹与春天', '炸弹 ×2 · 王炸最大 ×2 · 春天/反春天 ×2。顶部内置实时记牌器，剩 1~2 张自动红灯报单/报双。'],
    ['划牌与托管', '支持手指/鼠标按住滑动批量选牌！随时可点「托管」由 AI 接管，掉线 6 秒也会自动托管不卡局。'],
    ['快捷键', '数字 1-9 选牌 · Space 出牌 · Q 不出 · H 智能提示。']
  ];
  return `
    <div class="modal-backdrop" data-act="close-modals">
      <div class="px-panel accent-gold modal-box">
        <div class="modal-head">
          <h2>${PixelArt.iconImg('scroll', 18)}游戏规则 · 欢乐斗地主</h2>
          <button class="px-btn" data-act="close-modals">关闭</button>
        </div>
        <div class="rules-cols">
          ${blocks.map(([h, p]) => `<div class="rule-block"><h4>${h}</h4><p>${p}</p></div>`).join('')}
        </div>
      </div>
    </div>`;
}
