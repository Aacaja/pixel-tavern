//! 斗地主 (Doudizhu) game cartridge for the extensible Pixel Tavern.
//!
//! Implements the same `GameEngine` trait as `LiarsDeckEngine`, so the room layer
//! only ever holds a `Box<dyn GameEngine>`. All real cards stay on the server;
//! `view_for` rotates & sanitizes a per-player view.

use std::collections::BTreeMap;

use protocol::{
    ActionOutcome, ComboType, DoudizhuCard, DoudizhuCombo, DoudizhuEventKind, DoudizhuPlayerView,
    DoudizhuResultView, DoudizhuStage, DoudizhuView, EnginePlayer, GameAction, GameEngine, GameMode,
    GameView, LastPlayView, LogEntry, LogKind, RevolverMode, StatDelta,
};
use rand::seq::SliceRandom;
use rand::Rng;

/// Milliseconds before an offline player's turn is auto-played by the server.
/// Player decision turns are NEVER timed while the player is online.
const AUTOPLAY_DELAY_MS: u64 = 6000;

struct PlayerState {
    device_id: String,
    name: String,
    avatar: u8,
    title: String,
    online: bool,
    hand: Vec<DoudizhuCard>,
    bid: i8,
    plays: u32,
}

struct MatchResult {
    winner: usize,
    landlord_win: bool,
    spring: String,
    unit: i32,
    deltas: [i32; 3],
}

pub struct DoudizhuEngine {
    players: Vec<PlayerState>,
    bottom: Vec<DoudizhuCard>,
    stage: DoudizhuStage,
    hand_number: u32,
    bid_start: usize,
    bid_turn: usize,
    bid_step: u8,
    highest_bid: u8,
    bid_leader: i8,
    landlord: i8,
    turn_idx: usize,
    last_play: Option<(usize, DoudizhuCombo)>,
    pass_count: u8,
    base: u8,
    mult: u32,
    result: Option<MatchResult>,
    banner_text: String,
    event_log: Vec<LogEntry>,
    log_seq: u64,
    event_seq: u64,
    last_event: Option<DoudizhuEventKind>,
}

/* ==========================================================================
   PURE RULE ENGINE (shared semantics with the web client's rules.js)
   ========================================================================== */

fn make_deck() -> Vec<DoudizhuCard> {
    let mut deck = Vec::with_capacity(54);
    let mut id = 0u8;
    for rank in 3u8..=15 {
        for suit in 0i8..4 {
            deck.push(DoudizhuCard { id, rank, suit });
            id += 1;
        }
    }
    deck.push(DoudizhuCard { id, rank: 16, suit: -1 });
    id += 1;
    deck.push(DoudizhuCard { id, rank: 17, suit: -1 });
    deck
}

fn sort_hand(hand: &mut [DoudizhuCard]) {
    hand.sort_by(|a, b| b.rank.cmp(&a.rank).then_with(|| a.suit.cmp(&b.suit)));
}

fn combo(cards: &[DoudizhuCard], combo_type: ComboType, main: u8) -> DoudizhuCombo {
    DoudizhuCombo {
        combo_type,
        main,
        len: cards.len(),
        cards: cards.to_vec(),
    }
}

/// Identify a set of selected cards into a combo descriptor, or `None` if illegal.
pub fn identify(cards: &[DoudizhuCard]) -> Option<DoudizhuCombo> {
    let n = cards.len();
    if n == 0 {
        return None;
    }
    let mut count: BTreeMap<u8, usize> = BTreeMap::new();
    for c in cards {
        *count.entry(c.rank).or_insert(0) += 1;
    }
    let groups: Vec<(u8, usize)> = count.iter().map(|(&r, &c)| (r, c)).collect();
    let by_count = |k: usize| -> Vec<u8> {
        groups
            .iter()
            .filter(|(_, c)| *c == k)
            .map(|(r, _)| *r)
            .collect()
    };
    let c1 = by_count(1);
    let c2 = by_count(2);
    let c3 = by_count(3);
    let c4 = by_count(4);
    let is_consecutive = |arr: &[u8]| -> bool {
        arr.len() >= 2
            && arr.iter().enumerate().all(|(i, r)| i == 0 || *r == arr[i - 1] + 1)
            && *arr.last().unwrap() <= 14
    };
    let mut ranks: Vec<u8> = cards.iter().map(|c| c.rank).collect();
    ranks.sort_unstable();

    if n == 2 && count.contains_key(&16) && count.contains_key(&17) {
        return Some(combo(cards, ComboType::Rocket, 17));
    }
    if n == 1 {
        return Some(combo(cards, ComboType::Single, ranks[0]));
    }
    if n == 2 && c2.len() == 1 {
        return Some(combo(cards, ComboType::Pair, c2[0]));
    }
    if n == 3 && c3.len() == 1 {
        return Some(combo(cards, ComboType::Triple, c3[0]));
    }
    if n == 4 && c4.len() == 1 {
        return Some(combo(cards, ComboType::Bomb, c4[0]));
    }
    if n == 4 && c3.len() == 1 && c1.len() == 1 {
        return Some(combo(cards, ComboType::TripleOne, c3[0]));
    }
    if n == 5 && c3.len() == 1 && c2.len() == 1 {
        return Some(combo(cards, ComboType::TriplePair, c3[0]));
    }
    if n == 6 && c4.len() == 1 && c1.len() == 2 {
        return Some(combo(cards, ComboType::FourTwo, c4[0]));
    }
    if n == 6 && c4.len() == 1 && c2.len() == 1 {
        return Some(combo(cards, ComboType::FourTwo, c4[0]));
    }
    if n == 8 && c4.len() == 1 && c2.len() == 2 {
        return Some(combo(cards, ComboType::FourTwoPair, c4[0]));
    }

    if n >= 5 && c1.len() == n && is_consecutive(&ranks) && groups.iter().all(|(r, _)| *r <= 14) {
        return Some(combo(cards, ComboType::Straight, *ranks.last().unwrap()));
    }
    if n >= 6
        && n % 2 == 0
        && c2.len() == n / 2
        && is_consecutive(&c2)
        && c2.iter().all(|r| *r <= 14)
    {
        return Some(combo(cards, ComboType::PairStraight, *c2.last().unwrap()));
    }
    if n >= 6
        && n % 3 == 0
        && c3.len() == n / 3
        && is_consecutive(&c3)
        && c3.iter().all(|r| *r <= 14)
    {
        return Some(combo(cards, ComboType::Plane, *c3.last().unwrap()));
    }
    if n >= 8 && n % 4 == 0 {
        let k = n / 4;
        if c3.len() >= k {
            for start in 0..=(c3.len() - k) {
                let tri = &c3[start..start + k];
                if !is_consecutive(tri) {
                    continue;
                }
                let used: Vec<u8> = tri.to_vec();
                let rest: Vec<(u8, usize)> = groups
                    .iter()
                    .filter(|(r, _)| !used.contains(r))
                    .map(|(r, c)| (*r, *c))
                    .collect();
                if rest.iter().map(|(_, c)| *c).sum::<usize>() == k
                    && rest.iter().all(|(_, c)| *c <= 2)
                {
                    return Some(combo(cards, ComboType::PlaneOne, *tri.last().unwrap()));
                }
            }
        }
    }
    if n >= 10 && n % 5 == 0 {
        let k = n / 5;
        if c3.len() >= k {
            for start in 0..=(c3.len() - k) {
                let tri = &c3[start..start + k];
                if !is_consecutive(tri) {
                    continue;
                }
                let used: Vec<u8> = tri.to_vec();
                let rest: Vec<(u8, usize)> = groups
                    .iter()
                    .filter(|(r, _)| !used.contains(r))
                    .map(|(r, c)| (*r, *c))
                    .collect();
                if rest.len() == k && rest.iter().all(|(_, c)| *c == 2) {
                    return Some(combo(cards, ComboType::PlanePair, *tri.last().unwrap()));
                }
            }
        }
    }
    None
}

pub fn beats(a: &DoudizhuCombo, b: Option<&DoudizhuCombo>) -> bool {
    let Some(b) = b else { return true };
    if a.combo_type == ComboType::Rocket {
        return true;
    }
    if b.combo_type == ComboType::Rocket {
        return false;
    }
    if a.combo_type == ComboType::Bomb && b.combo_type != ComboType::Bomb {
        return true;
    }
    if b.combo_type == ComboType::Bomb && a.combo_type != ComboType::Bomb {
        return false;
    }
    a.combo_type == b.combo_type && a.len == b.len && a.main > b.main
}

/// Enumerate a bounded set of reasonable candidate plays from a hand.
pub fn gen_candidates(hand: &[DoudizhuCard]) -> Vec<DoudizhuCombo> {
    let mut by_rank: BTreeMap<u8, Vec<DoudizhuCard>> = BTreeMap::new();
    for c in hand {
        by_rank.entry(c.rank).or_default().push(*c);
    }
    let ranks: Vec<u8> = by_rank.keys().copied().collect();
    let take = |r: u8, n: usize| -> Vec<DoudizhuCard> {
        by_rank.get(&r).map(|v| v[..n.min(v.len())].to_vec()).unwrap_or_default()
    };
    let mut out = Vec::new();
    let mut add = |cards: Vec<DoudizhuCard>| {
        if let Some(cb) = identify(&cards) {
            out.push(cb);
        }
    };

    for &r in &ranks {
        add(take(r, 1));
        if by_rank[&r].len() >= 2 {
            add(take(r, 2));
        }
        if by_rank[&r].len() >= 3 {
            add(take(r, 3));
        }
        if by_rank[&r].len() >= 4 {
            add(take(r, 4));
        }
    }
    if by_rank.contains_key(&16) && by_rank.contains_key(&17) {
        add(vec![take(16, 1)[0], take(17, 1)[0]]);
    }
    for &r in &ranks {
        if by_rank[&r].len() < 3 {
            continue;
        }
        if let Some(&w) = ranks.iter().find(|&&x| x != r) {
            let mut c = take(r, 3);
            c.extend(take(w, 1));
            add(c);
        }
        if let Some(&w) = ranks.iter().find(|&&x| x != r && by_rank[&x].len() >= 2) {
            let mut c = take(r, 3);
            c.extend(take(w, 2));
            add(c);
        }
    }
    for &r in &ranks {
        if by_rank[&r].len() < 4 {
            continue;
        }
        let others: Vec<u8> = ranks.iter().copied().filter(|&x| x != r).collect();
        if others.len() >= 2 {
            let mut c = take(r, 4);
            c.extend(take(others[0], 1));
            c.extend(take(others[1], 1));
            add(c);
        } else if others.len() == 1 && by_rank[&others[0]].len() >= 2 {
            let mut c = take(r, 4);
            c.extend(take(others[0], 2));
            add(c);
        }
        let pairs: Vec<u8> = others
            .iter()
            .copied()
            .filter(|&x| by_rank[&x].len() >= 2)
            .collect();
        if pairs.len() >= 2 {
            let mut c = take(r, 4);
            c.extend(take(pairs[0], 2));
            c.extend(take(pairs[1], 2));
            add(c);
        }
    }
    let singles: Vec<u8> = ranks.iter().copied().filter(|&r| r <= 14).collect();
    for i in 0..singles.len() {
        let mut run = Vec::new();
        for j in i..singles.len() {
            if j > i && singles[j] != singles[j - 1] + 1 {
                break;
            }
            run.push(singles[j]);
            if run.len() >= 5 {
                let mut c = Vec::new();
                for &r in &run {
                    c.extend(take(r, 1));
                }
                add(c);
            }
        }
    }
    let pair_ranks: Vec<u8> = ranks
        .iter()
        .copied()
        .filter(|&r| r <= 14 && by_rank[&r].len() >= 2)
        .collect();
    for i in 0..pair_ranks.len() {
        let mut run = Vec::new();
        for j in i..pair_ranks.len() {
            if j > i && pair_ranks[j] != pair_ranks[j - 1] + 1 {
                break;
            }
            run.push(pair_ranks[j]);
            if run.len() >= 3 {
                let mut c = Vec::new();
                for &r in &run {
                    c.extend(take(r, 2));
                }
                add(c);
            }
        }
    }
    let tri_ranks: Vec<u8> = ranks
        .iter()
        .copied()
        .filter(|&r| r <= 14 && by_rank[&r].len() >= 3)
        .collect();
    for i in 0..tri_ranks.len() {
        let mut run = Vec::new();
        for j in i..tri_ranks.len() {
            if j > i && tri_ranks[j] != tri_ranks[j - 1] + 1 {
                break;
            }
            run.push(tri_ranks[j]);
            if run.len() < 2 {
                continue;
            }
            let k = run.len();
            let mut bare = Vec::new();
            for &r in &run {
                bare.extend(take(r, 3));
            }
            add(bare.clone());
            let wing_singles: Vec<u8> = ranks
                .iter()
                .copied()
                .filter(|r| !run.contains(r))
                .take(k)
                .collect();
            if wing_singles.len() == k {
                let mut c = bare.clone();
                for &r in &wing_singles {
                    c.extend(take(r, 1));
                }
                add(c);
            }
            let wing_pairs: Vec<u8> = ranks
                .iter()
                .copied()
                .filter(|&r| !run.contains(&r) && by_rank[&r].len() >= 2)
                .take(k)
                .collect();
            if wing_pairs.len() == k {
                let mut c = bare.clone();
                for &r in &wing_pairs {
                    c.extend(take(r, 2));
                }
                add(c);
            }
        }
    }
    out
}

/* ==========================================================================
   ENGINE
   ========================================================================== */

impl DoudizhuEngine {
    pub fn new(players: Vec<EnginePlayer>) -> Self {
        let state_players: Vec<PlayerState> = players
            .into_iter()
            .take(3)
            .map(|p| PlayerState {
                device_id: p.device_id,
                name: p.name,
                avatar: p.avatar,
                title: p.title,
                online: p.online,
                hand: Vec::new(),
                bid: -1,
                plays: 0,
            })
            .collect();
        let mut eng = Self {
            players: state_players,
            bottom: Vec::new(),
            stage: DoudizhuStage::Bidding,
            hand_number: 1,
            bid_start: 0,
            bid_turn: 0,
            bid_step: 0,
            highest_bid: 0,
            bid_leader: -1,
            landlord: -1,
            turn_idx: 0,
            last_play: None,
            pass_count: 0,
            base: 1,
            mult: 1,
            result: None,
            banner_text: String::new(),
            event_log: Vec::new(),
            log_seq: 0,
            event_seq: 0,
            last_event: None,
        };
        eng.deal();
        eng
    }

    fn deal(&mut self) {
        let mut rng = rand::thread_rng();
        let mut deck = make_deck();
        deck.shuffle(&mut rng);
        for i in 0..3 {
            let mut h = deck[i * 17..(i + 1) * 17].to_vec();
            sort_hand(&mut h);
            self.players[i].hand = h;
            self.players[i].bid = -1;
            self.players[i].plays = 0;
        }
        self.bottom = deck[51..54].to_vec();
        self.stage = DoudizhuStage::Bidding;
        self.bid_start = rng.gen_range(0..3);
        self.bid_turn = self.bid_start;
        self.bid_step = 0;
        self.highest_bid = 0;
        self.bid_leader = -1;
        self.landlord = -1;
        self.turn_idx = 0;
        self.last_play = None;
        self.pass_count = 0;
        self.base = 1;
        self.mult = 1;
        self.result = None;
        self.banner_text = format!("第 {} 局 · 叫分抢地主", self.hand_number);
        self.push_log(
            LogKind::System,
            format!("第 {} 局发牌，每人 17 张，底牌 3 张", self.hand_number),
        );
        self.bump_event(DoudizhuEventKind::Dealt);
    }

    fn bump_event(&mut self, kind: DoudizhuEventKind) {
        self.event_seq += 1;
        self.last_event = Some(kind);
    }

    fn push_log(&mut self, kind: LogKind, text: impl Into<String>) {
        self.log_seq += 1;
        self.event_log.push(LogEntry {
            seq: self.log_seq,
            kind,
            text: text.into(),
        });
        if self.event_log.len() > 24 {
            let excess = self.event_log.len() - 24;
            self.event_log.drain(0..excess);
        }
    }

    fn current_idx(&self) -> usize {
        if self.stage == DoudizhuStage::Bidding {
            self.bid_turn
        } else {
            self.turn_idx
        }
    }

    fn actor_idx(&self, actor_id: &str) -> Option<usize> {
        self.players.iter().position(|p| p.device_id == actor_id)
    }

    /* ---------------- actions (validated) ---------------- */
    fn handle_bid(&mut self, actor_id: &str, score: u8) -> Result<ActionOutcome, String> {
        if self.stage != DoudizhuStage::Bidding {
            return Err("当前不是叫分阶段".into());
        }
        let idx = self.actor_idx(actor_id).ok_or("你不在本局座位上")?;
        if idx != self.bid_turn {
            return Err("还没轮到你叫分".into());
        }
        if score > 3 {
            return Err("叫分只能是 0~3".into());
        }
        self.do_bid(idx, score);
        Ok(ActionOutcome::default())
    }

    fn handle_play(&mut self, actor_id: &str, card_ids: Vec<u8>) -> Result<ActionOutcome, String> {
        if self.stage != DoudizhuStage::Playing {
            return Err("当前不是出牌阶段".into());
        }
        let idx = self.actor_idx(actor_id).ok_or("你不在本局座位上")?;
        if idx != self.turn_idx {
            return Err("还没轮到你出牌".into());
        }
        if card_ids.is_empty() || card_ids.len() > 20 {
            return Err("选牌数量不合法".into());
        }
        let mut ids = card_ids.clone();
        ids.sort_unstable();
        let before = ids.len();
        ids.dedup();
        if ids.len() != before {
            return Err("选牌重复".into());
        }
        let hand = &self.players[idx].hand;
        let mut cards = Vec::with_capacity(ids.len());
        for id in &ids {
            match hand.iter().find(|c| c.id == *id) {
                Some(c) => cards.push(*c),
                None => return Err("出了不属于你的牌".into()),
            }
        }
        let cb = identify(&cards).ok_or("牌型不合法")?;
        if let Some((_, last)) = &self.last_play {
            if !beats(&cb, Some(last)) {
                return Err(format!("压不过 {}", last.combo_type.label()));
            }
        }
        let outcome = self.do_play(idx, &cards, cb);
        Ok(outcome)
    }

    fn handle_pass(&mut self, actor_id: &str) -> Result<ActionOutcome, String> {
        if self.stage != DoudizhuStage::Playing {
            return Err("当前不是出牌阶段".into());
        }
        let idx = self.actor_idx(actor_id).ok_or("你不在本局座位上")?;
        if idx != self.turn_idx {
            return Err("还没轮到你".into());
        }
        if self.last_play.as_ref().map(|(p, _)| *p) == Some(idx) || self.last_play.is_none() {
            return Err("本轮由你先出，不能不出".into());
        }
        self.do_pass(idx);
        Ok(ActionOutcome::default())
    }

    /* ---------------- state transitions (internal) ---------------- */
    fn do_bid(&mut self, idx: usize, score: u8) {
        let valid = if score > self.highest_bid { score } else { 0 };
        self.players[idx].bid = valid as i8;
        if valid > 0 {
            self.highest_bid = valid;
            self.bid_leader = idx as i8;
        }
        self.push_log(
            LogKind::Bid,
            if valid > 0 {
                format!("{} 叫 {} 分", self.players[idx].name, valid)
            } else {
                format!("{} 不叫", self.players[idx].name)
            },
        );
        self.bump_event(DoudizhuEventKind::Bid);
        self.bid_step += 1;
        if valid == 3 || self.bid_step >= 3 {
            self.finish_bidding();
        } else {
            self.bid_turn = (idx + 1) % 3;
            self.banner_text = format!("轮到 {} 叫分", self.players[self.bid_turn].name);
        }
    }

    fn finish_bidding(&mut self) {
        if self.highest_bid == 0 {
            self.push_log(LogKind::System, "无人叫地主，重新发牌");
            self.banner_text = "无人叫分，重新发牌".into();
            self.bump_event(DoudizhuEventKind::Redeal);
            self.hand_number += 1;
            self.deal();
            return;
        }
        let lord = self.bid_leader as usize;
        self.landlord = self.bid_leader;
        self.base = self.highest_bid;
        self.mult = 1;
        let mut h = self.players[lord].hand.clone();
        h.extend(self.bottom.iter().copied());
        sort_hand(&mut h);
        self.players[lord].hand = h;
        self.stage = DoudizhuStage::Playing;
        self.turn_idx = lord;
        self.last_play = None;
        self.pass_count = 0;
        self.push_log(
            LogKind::System,
            format!(
                "{} 以 {} 分成为地主，拿下底牌 [{}]",
                self.players[lord].name,
                self.base,
                self.bottom.iter().map(|c| c.label()).collect::<Vec<_>>().join(" ")
            ),
        );
        self.push_log(LogKind::System, "地主先出牌 · 炸弹/王炸翻倍 · 春天翻倍");
        self.banner_text = format!("{} 当地主，请先出牌", self.players[lord].name);
        self.bump_event(DoudizhuEventKind::Landlord);
    }

    fn do_play(&mut self, idx: usize, cards: &[DoudizhuCard], cb: DoudizhuCombo) -> ActionOutcome {
        let ids: Vec<u8> = cards.iter().map(|c| c.id).collect();
        self.players[idx].hand.retain(|c| !ids.contains(&c.id));
        self.players[idx].plays += 1;
        self.pass_count = 0;
        if cb.combo_type.is_bomb() {
            self.mult *= 2;
        }
        let kind = match cb.combo_type {
            ComboType::Bomb => LogKind::Bomb,
            ComboType::Rocket => LogKind::Rocket,
            _ => LogKind::Play,
        };
        self.push_log(
            kind,
            format!(
                "{} 出 {} [{}]{}",
                self.players[idx].name,
                cb.combo_type.label(),
                cb.cards.iter().map(|c| c.label()).collect::<Vec<_>>().join(" "),
                if cb.combo_type.is_bomb() {
                    format!("! 倍数 ×{}", self.mult)
                } else {
                    String::new()
                }
            ),
        );
        self.bump_event(match cb.combo_type {
            ComboType::Bomb => DoudizhuEventKind::Bomb,
            ComboType::Rocket => DoudizhuEventKind::Rocket,
            _ => DoudizhuEventKind::Play,
        });
        self.last_play = Some((idx, cb));
        self.banner_text = format!("{} 打出，请应牌", self.players[idx].name);
        if self.players[idx].hand.is_empty() {
            return self.finish(idx);
        }
        self.turn_idx = (idx + 1) % 3;
        ActionOutcome::default()
    }

    fn do_pass(&mut self, idx: usize) {
        self.pass_count += 1;
        self.push_log(LogKind::Pass, format!("{} 不要", self.players[idx].name));
        self.bump_event(DoudizhuEventKind::Pass);
        if self.pass_count >= 2 {
            let leader = self.last_play.as_ref().map(|(p, _)| *p).unwrap_or(idx);
            self.turn_idx = leader;
            self.last_play = None;
            self.pass_count = 0;
            self.push_log(
                LogKind::System,
                format!("无人应牌，{} 重新领出", self.players[self.turn_idx].name),
            );
            self.banner_text = format!("{} 自由领出", self.players[self.turn_idx].name);
        } else {
            self.turn_idx = (idx + 1) % 3;
        }
    }

    fn finish(&mut self, winner: usize) -> ActionOutcome {
        let lord = self.landlord as usize;
        let landlord_win = winner == lord;
        let mut spring = String::new();
        let farmers: Vec<usize> = (0..3).filter(|&i| i != lord).collect();
        if landlord_win && farmers.iter().all(|&i| self.players[i].plays == 0) {
            self.mult *= 2;
            spring = "春天".into();
        } else if !landlord_win && self.players[lord].plays == 1 {
            self.mult *= 2;
            spring = "反春天".into();
        }
        if !spring.is_empty() {
            self.push_log(LogKind::Bomb, format!("{}! 倍数 ×{}", spring, self.mult));
        }
        let unit = (self.base as i32) * (self.mult as i32);
        let mut deltas = [0i32; 3];
        for i in 0..3 {
            deltas[i] = if i == lord {
                if landlord_win { unit * 2 } else { -unit * 2 }
            } else if landlord_win {
                -unit
            } else {
                unit
            };
        }
        self.push_log(
            LogKind::Win,
            format!(
                "{} 获胜 · 底分 {} × 倍数 {}",
                self.players[winner].name, self.base, self.mult
            ),
        );
        self.banner_text = format!("{} 赢得本局", self.players[winner].name);
        self.result = Some(MatchResult {
            winner,
            landlord_win,
            spring,
            unit,
            deltas,
        });
        self.stage = DoudizhuStage::MatchOver;
        self.bump_event(DoudizhuEventKind::MatchWon);

        let wins = |i: usize| -> bool {
            if landlord_win { i == lord } else { i != lord }
        };
        let mut outcome = ActionOutcome::default();
        for i in 0..3 {
            outcome.stat_deltas.push(StatDelta {
                device_id: self.players[i].device_id.clone(),
                games_played: 1,
                wins: if wins(i) { 1 } else { 0 },
                lost_match: !wins(i),
                score_delta: deltas[i] as i64,
            });
        }
        outcome.match_finished = true;
        outcome
    }

    /* ---------------- AI (offline takeover) ---------------- */
    fn ai_act(&mut self, idx: usize) {
        if self.stage == DoudizhuStage::Bidding {
            self.ai_bid(idx);
        } else if self.stage == DoudizhuStage::Playing {
            self.ai_move(idx);
        }
    }

    fn ai_bid(&mut self, idx: usize) {
        let mut cnt: BTreeMap<u8, usize> = BTreeMap::new();
        for c in &self.players[idx].hand {
            *cnt.entry(c.rank).or_insert(0) += 1;
        }
        let mut power = 0.0;
        if cnt.contains_key(&17) {
            power += 1.4;
        }
        if cnt.contains_key(&16) {
            power += 1.1;
        }
        if cnt.contains_key(&16) && cnt.contains_key(&17) {
            power += 2.0;
        }
        power += *cnt.get(&15).unwrap_or(&0) as f64 * 0.8;
        power += *cnt.get(&14).unwrap_or(&0) as f64 * 0.45;
        for (_, n) in &cnt {
            if *n == 4 {
                power += 2.2;
            }
        }
        let mut want = if power >= 5.2 {
            3
        } else if power >= 3.3 {
            2
        } else if power >= 1.9 {
            1
        } else {
            0
        };
        if (want as u8) <= self.highest_bid {
            want = 0;
        }
        self.do_bid(idx, want as u8);
    }

    fn ai_move(&mut self, idx: usize) {
        let hand = self.players[idx].hand.clone();
        let cands = gen_candidates(&hand);
        if cands.is_empty() {
            self.do_pass(idx);
            return;
        }
        let last = self.last_play.as_ref().map(|(_, c)| c.clone());
        let ok: Vec<DoudizhuCombo> = match &last {
            None => cands,
            Some(l) => cands.into_iter().filter(|c| beats(c, Some(l))).collect(),
        };
        if ok.is_empty() {
            self.do_pass(idx);
            return;
        }
        let best = if last.is_none() {
            let mut best: Option<DoudizhuCombo> = None;
            let mut score = -1e9f64;
            for cb in &ok {
                let mut s = cb.cards.len() as f64 * 2.2 - cb.main as f64 * 0.06;
                if cb.combo_type == ComboType::Bomb {
                    s -= 70.0;
                }
                if cb.combo_type == ComboType::Rocket {
                    s -= 100.0;
                }
                if matches!(
                    cb.combo_type,
                    ComboType::Straight | ComboType::PairStraight | ComboType::Plane | ComboType::PlaneOne | ComboType::PlanePair
                ) {
                    s += 3.0;
                }
                if cb.cards.len() == hand.len() {
                    s += 1000.0;
                }
                if s > score {
                    score = s;
                    best = Some(cb.clone());
                }
            }
            best
        } else {
            let danger = last
                .as_ref()
                .and_then(|_| self.last_play.as_ref())
                .map(|(p, _)| self.players[*p].hand.len() <= 2)
                .unwrap_or(false);
            let non_bomb: Vec<DoudizhuCombo> = ok
                .iter()
                .filter(|c| !c.combo_type.is_bomb())
                .cloned()
                .collect();
            let mut pool = if danger || non_bomb.is_empty() {
                ok
            } else {
                non_bomb
            };
            pool.sort_by(|a, b| a.main.cmp(&b.main).then_with(|| a.cards.len().cmp(&b.cards.len())));
            pool.first().cloned()
        };
        if let Some(cb) = best {
            let _ = self.do_play(idx, &cb.cards.clone(), cb);
        }
    }
}

impl GameEngine for DoudizhuEngine {
    fn mode(&self) -> GameMode {
        GameMode::Doudizhu
    }

    fn revolver_mode(&self) -> RevolverMode {
        RevolverMode::Classic6
    }

    fn handle_action(&mut self, actor_id: &str, action: GameAction) -> Result<ActionOutcome, String> {
        match action {
            GameAction::DoudizhuBid { score } => self.handle_bid(actor_id, score),
            GameAction::DoudizhuPlay { card_ids } => self.handle_play(actor_id, card_ids),
            GameAction::DoudizhuPass => self.handle_pass(actor_id),
            GameAction::DoudizhuNextGame => {
                if self.stage == DoudizhuStage::MatchOver {
                    self.hand_number += 1;
                    self.deal();
                    Ok(ActionOutcome::default())
                } else {
                    Err("本局尚未结束".into())
                }
            }
            _ => Err("当前不是斗地主牌局".into()),
        }
    }

    fn set_player_online(&mut self, device_id: &str, online: bool) {
        if let Some(p) = self.players.iter_mut().find(|p| p.device_id == device_id) {
            p.online = online;
        }
    }

    fn update_player_profile(&mut self, device_id: &str, name: String, avatar: u8, title: String) {
        if let Some(p) = self.players.iter_mut().find(|p| p.device_id == device_id) {
            p.name = name;
            p.avatar = avatar;
            p.title = title;
        }
    }

    fn view_for(&self, viewer_id: &str) -> GameView {
        let base = self.actor_idx(viewer_id).unwrap_or(0);
        let is_spectator = self.actor_idx(viewer_id).is_none();
        let at = |i: usize| (i + 3 - base) % 3;
        let inv = |d: usize| (d + base) % 3;

        let players = (0..3)
            .map(|d| {
                let i = inv(d);
                let p = &self.players[i];
                DoudizhuPlayerView {
                    device_id: p.device_id.clone(),
                    name: p.name.clone(),
                    avatar: p.avatar,
                    title: p.title.clone(),
                    online: p.online,
                    card_count: p.hand.len() as u8,
                    is_landlord: self.landlord >= 0 && at(self.landlord as usize) == d,
                    bid: p.bid,
                    is_turn: if self.stage == DoudizhuStage::Bidding {
                        at(self.bid_turn) == d
                    } else {
                        self.stage == DoudizhuStage::Playing && at(self.turn_idx) == d
                    },
                }
            })
            .collect();

        let your_hand = if is_spectator {
            Vec::new()
        } else {
            self.players[base].hand.clone()
        };
        let bottom_revealed = self.stage != DoudizhuStage::Bidding;
        let bottom = if bottom_revealed {
            self.bottom.clone()
        } else {
            Vec::new()
        };
        let last_play = self.last_play.as_ref().map(|(idx, cb)| LastPlayView {
            player_idx: at(*idx),
            player_name: self.players[*idx].name.clone(),
            combo: cb.clone(),
        });
        let result = self.result.as_ref().map(|r| DoudizhuResultView {
            winner_idx: at(r.winner),
            winner_name: self.players[r.winner].name.clone(),
            landlord_win: r.landlord_win,
            spring: r.spring.clone(),
            base: self.base,
            mult: self.mult,
            unit: r.unit,
            your_delta: if is_spectator { 0 } else { r.deltas[base] },
        });

        GameView::Doudizhu(DoudizhuView {
            stage: self.stage,
            players,
            your_hand,
            bottom,
            bottom_revealed,
            landlord_idx: if self.landlord < 0 {
                -1
            } else {
                at(self.landlord as usize) as i8
            },
            bid_turn: at(self.bid_turn),
            highest_bid: self.highest_bid,
            turn_idx: at(self.turn_idx),
            last_play,
            base: self.base,
            mult: self.mult,
            result,
            banner_text: self.banner_text.clone(),
            event_log: self.event_log.clone(),
            event_seq: self.event_seq,
            last_event: self.last_event,
            is_spectator,
        })
    }

    fn is_finished(&self) -> bool {
        self.stage == DoudizhuStage::MatchOver
    }

    fn event_seq(&self) -> u64 {
        self.event_seq
    }

    /// The ONLY timed beat: an offline player's turn gets taken over by the AI.
    /// Online decision turns are never timed, matching the tavern's design.
    fn auto_beat(&self) -> Option<(u64, u64)> {
        if self.stage == DoudizhuStage::MatchOver {
            return None;
        }
        let cur = self.current_idx();
        if !self.players[cur].online {
            Some((self.event_seq, AUTOPLAY_DELAY_MS))
        } else {
            None
        }
    }

    fn auto_advance_if_seq(&mut self, expected_seq: u64) -> bool {
        if self.event_seq != expected_seq || self.stage == DoudizhuStage::MatchOver {
            return false;
        }
        let cur = self.current_idx();
        if self.players[cur].online {
            return false; // reconnected before the timer fired
        }
        self.ai_act(cur);
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn c(id: u8, rank: u8, suit: i8) -> DoudizhuCard {
        DoudizhuCard { id, rank, suit }
    }
    fn cards(ranks: &[u8]) -> Vec<DoudizhuCard> {
        ranks
            .iter()
            .enumerate()
            .map(|(i, &r)| c(i as u8, r, (i % 4) as i8))
            .collect()
    }
    fn ty(cs: &[DoudizhuCard]) -> Option<ComboType> {
        identify(cs).map(|x| x.combo_type)
    }
    fn mk_players(n: usize) -> Vec<EnginePlayer> {
        (0..n)
            .map(|i| EnginePlayer {
                device_id: format!("dev-{i}"),
                name: format!("P{i}"),
                avatar: i as u8,
                title: "新来的".into(),
                online: true,
            })
            .collect()
    }

    #[test]
    fn identifies_all_combo_types() {
        assert_eq!(ty(&cards(&[3])), Some(ComboType::Single));
        assert_eq!(ty(&cards(&[5, 5])), Some(ComboType::Pair));
        assert_eq!(ty(&cards(&[7, 7, 7])), Some(ComboType::Triple));
        assert_eq!(ty(&cards(&[7, 7, 7, 9])), Some(ComboType::TripleOne));
        assert_eq!(ty(&cards(&[7, 7, 7, 9, 9])), Some(ComboType::TriplePair));
        assert_eq!(ty(&cards(&[3, 4, 5, 6, 7])), Some(ComboType::Straight));
        assert_eq!(ty(&cards(&[3, 3, 4, 4, 5, 5])), Some(ComboType::PairStraight));
        assert_eq!(ty(&cards(&[3, 3, 3, 4, 4, 4])), Some(ComboType::Plane));
        assert_eq!(ty(&cards(&[3, 3, 3, 4, 4, 4, 5, 6])), Some(ComboType::PlaneOne));
        assert_eq!(ty(&cards(&[3, 3, 3, 4, 4, 4, 5, 5, 6, 6])), Some(ComboType::PlanePair));
        assert_eq!(ty(&cards(&[3, 3, 3, 3, 5, 6])), Some(ComboType::FourTwo));
        assert_eq!(ty(&cards(&[3, 3, 3, 3, 5, 5, 6, 6])), Some(ComboType::FourTwoPair));
        assert_eq!(ty(&cards(&[3, 3, 3, 3])), Some(ComboType::Bomb));
        assert_eq!(ty(&[c(52, 16, -1), c(53, 17, -1)]), Some(ComboType::Rocket));
        assert_eq!(ty(&cards(&[3, 5])), None);
        // 2 and jokers cannot be part of a straight
        assert_eq!(ty(&cards(&[11, 12, 13, 14, 15])), None);
        assert_eq!(ty(&cards(&[3, 3, 4, 4])), None);
    }

    #[test]
    fn comparison_respects_bombs_and_shape() {
        let a = identify(&cards(&[5])).unwrap();
        let b = identify(&cards(&[3])).unwrap();
        assert!(beats(&a, Some(&b)));
        assert!(!beats(&b, Some(&a)));
        assert!(beats(&a, None));
        let bomb = identify(&cards(&[4, 4, 4, 4])).unwrap();
        assert!(beats(&bomb, Some(&a)));
        let rocket = identify(&[c(52, 16, -1), c(53, 17, -1)]).unwrap();
        assert!(beats(&rocket, Some(&bomb)));
        assert!(!beats(&bomb, Some(&rocket)));
        let s6 = identify(&cards(&[4, 5, 6, 7, 8, 9])).unwrap();
        let s5 = identify(&cards(&[3, 4, 5, 6, 7])).unwrap();
        assert!(!beats(&s6, Some(&s5))); // different length -> not comparable
    }

    #[test]
    fn candidates_are_always_legal_subsets() {
        let mut deck = make_deck();
        let mut rng = rand::thread_rng();
        for _ in 0..60 {
            deck.shuffle(&mut rng);
            let hand = deck[..17].to_vec();
            let ids: Vec<u8> = hand.iter().map(|c| c.id).collect();
            for cb in gen_candidates(&hand) {
                assert!(cb.cards.iter().all(|c| ids.contains(&c.id)));
                let again = identify(&cb.cards).unwrap();
                assert_eq!(again.combo_type, cb.combo_type);
            }
        }
    }

    #[test]
    fn view_never_leaks_other_hands() {
        let eng = DoudizhuEngine::new(mk_players(3));
        for i in 0..3 {
            let GameView::Doudizhu(v) = eng.view_for(&format!("dev-{i}")) else {
                panic!("wrong view variant");
            };
            assert_eq!(v.your_hand.len(), 17);
            assert_eq!(v.players.len(), 3);
            assert!(!v.is_spectator);
            assert_eq!(v.players[0].device_id, format!("dev-{i}"));
            assert!(v.bottom.is_empty(), "bottom must stay hidden while bidding");
            assert_eq!(v.players.iter().map(|p| p.card_count as usize).sum::<usize>(), 51);
        }
        let GameView::Doudizhu(v) = eng.view_for("spectator") else {
            panic!("wrong view variant");
        };
        assert!(v.your_hand.is_empty());
        assert!(v.is_spectator);
    }

    #[test]
    fn offline_takeover_does_not_time_online_turns() {
        let mut eng = DoudizhuEngine::new(mk_players(3));
        assert!(eng.auto_beat().is_none(), "online turns must never be timed");
        let offline_id = eng.players[eng.current_idx()].device_id.clone();
        eng.set_player_online(&offline_id, false);
        let (seq, delay) = eng.auto_beat().expect("offline turn should schedule takeover");
        assert_eq!(delay, AUTOPLAY_DELAY_MS);
        assert!(eng.auto_advance_if_seq(seq), "takeover should advance");
        assert_ne!(eng.event_seq(), seq, "takeover must bump event seq");
    }

    #[test]
    fn wrong_mode_action_is_rejected() {
        let mut eng = DoudizhuEngine::new(mk_players(3));
        assert!(eng
            .handle_action("dev-0", protocol::GameAction::LiarsChallenge)
            .is_err());
    }
}
