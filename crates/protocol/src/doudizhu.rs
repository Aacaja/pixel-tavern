use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::model::LogEntry;

/* ============================================================================
   DOUDIZHU (斗地主) — Protocol Types & Shared Pure Rule Engine
   Views are rotated so `players[0]` is always the viewer; `your_hand` is the
   ONLY place real cards appear, and it is empty for spectators.
   ============================================================================ */

/// 54-card deck: rank 3..=15 (15 = "2"), 16 = small joker, 17 = big joker.
/// suit 0..=3 = ♠♥♣♦, -1 = joker.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct DoudizhuCard {
    pub id: u8,
    pub rank: u8,
    pub suit: i8,
}

impl DoudizhuCard {
    pub fn is_joker(&self) -> bool {
        self.rank >= 16
    }

    pub fn rank_str(&self) -> &'static str {
        match self.rank {
            3 => "3",
            4 => "4",
            5 => "5",
            6 => "6",
            7 => "7",
            8 => "8",
            9 => "9",
            10 => "10",
            11 => "J",
            12 => "Q",
            13 => "K",
            14 => "A",
            15 => "2",
            16 => "小王",
            17 => "大王",
            _ => "?",
        }
    }

    pub fn label(&self) -> String {
        if self.is_joker() {
            self.rank_str().to_string()
        } else {
            let s = match self.suit {
                0 => '♠',
                1 => '♥',
                2 => '♣',
                _ => '♦',
            };
            format!("{}{s}", self.rank_str())
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ComboType {
    Single,
    Pair,
    Triple,
    TripleOne,
    TriplePair,
    Straight,
    PairStraight,
    Plane,
    PlaneOne,
    PlanePair,
    FourTwo,
    FourTwoPair,
    Bomb,
    Rocket,
}

impl ComboType {
    pub fn label(&self) -> &'static str {
        match self {
            ComboType::Single => "单张",
            ComboType::Pair => "对子",
            ComboType::Triple => "三张",
            ComboType::TripleOne => "三带一",
            ComboType::TriplePair => "三带二",
            ComboType::Straight => "顺子",
            ComboType::PairStraight => "连对",
            ComboType::Plane => "飞机",
            ComboType::PlaneOne => "飞机带单",
            ComboType::PlanePair => "飞机带对",
            ComboType::FourTwo => "四带二",
            ComboType::FourTwoPair => "四带两对",
            ComboType::Bomb => "炸弹",
            ComboType::Rocket => "王炸",
        }
    }

    pub fn is_bomb(&self) -> bool {
        matches!(self, ComboType::Bomb | ComboType::Rocket)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuCombo {
    pub combo_type: ComboType,
    pub main: u8,
    pub len: usize,
    pub cards: Vec<DoudizhuCard>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum DoudizhuStage {
    Bidding,
    Playing,
    MatchOver,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuPlayerView {
    pub device_id: String,
    pub name: String,
    pub avatar: u8,
    pub title: String,
    pub online: bool,
    pub card_count: u8,
    pub is_landlord: bool,
    /// -1 = not bid yet, 0 = pass, 1..=3 = score.
    pub bid: i8,
    pub is_turn: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LastPlayView {
    pub player_idx: usize,
    pub player_name: String,
    pub combo: DoudizhuCombo,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuResultView {
    pub winner_idx: usize,
    pub winner_name: String,
    pub landlord_win: bool,
    pub spring: String,
    pub base: u8,
    pub mult: u32,
    pub unit: i32,
    pub your_delta: i32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum DoudizhuEventKind {
    Dealt,
    Bid,
    Landlord,
    Play,
    Bomb,
    Rocket,
    Pass,
    Redeal,
    MatchWon,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DoudizhuView {
    pub stage: DoudizhuStage,
    /// Rotated: index 0 is the viewer (or seat 0 for spectators).
    pub players: Vec<DoudizhuPlayerView>,
    /// Real cards ONLY for the viewer, empty for spectators.
    pub your_hand: Vec<DoudizhuCard>,
    /// Real bottom cards only after the landlord is decided; empty while bidding.
    pub bottom: Vec<DoudizhuCard>,
    pub bottom_revealed: bool,
    pub landlord_idx: i8,
    pub bid_turn: usize,
    pub highest_bid: u8,
    pub turn_idx: usize,
    pub last_play: Option<LastPlayView>,
    pub base: u8,
    pub mult: u32,
    pub result: Option<DoudizhuResultView>,
    pub banner_text: String,
    #[serde(default)]
    pub event_log: Vec<LogEntry>,
    /// Monotonic event counter so the client knows when to fire animations & SFX.
    pub event_seq: u64,
    pub last_event: Option<DoudizhuEventKind>,
    pub is_spectator: bool,
}

/* ============================================================================
   SHARED PURE RULE ENGINE (used by both server validation and native client hints)
   ============================================================================ */

fn make_combo(cards: &[DoudizhuCard], combo_type: ComboType, main: u8) -> DoudizhuCombo {
    DoudizhuCombo {
        combo_type,
        main,
        len: cards.len(),
        cards: cards.to_vec(),
    }
}

/// Identify a set of selected cards into a combo descriptor, or `None` if illegal.
pub fn identify_combo(cards: &[DoudizhuCard]) -> Option<DoudizhuCombo> {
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
            && arr
                .iter()
                .enumerate()
                .all(|(i, r)| i == 0 || *r == arr[i - 1] + 1)
            && *arr.last().unwrap() <= 14
    };
    let mut ranks: Vec<u8> = cards.iter().map(|c| c.rank).collect();
    ranks.sort_unstable();

    if n == 2 && count.contains_key(&16) && count.contains_key(&17) {
        return Some(make_combo(cards, ComboType::Rocket, 17));
    }
    if n == 1 {
        return Some(make_combo(cards, ComboType::Single, ranks[0]));
    }
    if n == 2 && c2.len() == 1 {
        return Some(make_combo(cards, ComboType::Pair, c2[0]));
    }
    if n == 3 && c3.len() == 1 {
        return Some(make_combo(cards, ComboType::Triple, c3[0]));
    }
    if n == 4 && c4.len() == 1 {
        return Some(make_combo(cards, ComboType::Bomb, c4[0]));
    }
    if n == 4 && c3.len() == 1 && c1.len() == 1 {
        return Some(make_combo(cards, ComboType::TripleOne, c3[0]));
    }
    if n == 5 && c3.len() == 1 && c2.len() == 1 {
        return Some(make_combo(cards, ComboType::TriplePair, c3[0]));
    }
    if n == 6 && c4.len() == 1 && (c1.len() == 2 || c2.len() == 1) {
        return Some(make_combo(cards, ComboType::FourTwo, c4[0]));
    }
    if n == 8 && c4.len() == 1 && c2.len() == 2 {
        return Some(make_combo(cards, ComboType::FourTwoPair, c4[0]));
    }

    if n >= 5 && c1.len() == n && is_consecutive(&ranks) && groups.iter().all(|(r, _)| *r <= 14) {
        return Some(make_combo(
            cards,
            ComboType::Straight,
            *ranks.last().unwrap(),
        ));
    }
    if n >= 6
        && n % 2 == 0
        && c2.len() == n / 2
        && is_consecutive(&c2)
        && c2.iter().all(|r| *r <= 14)
    {
        return Some(make_combo(
            cards,
            ComboType::PairStraight,
            *c2.last().unwrap(),
        ));
    }
    if n >= 6
        && n % 3 == 0
        && c3.len() == n / 3
        && is_consecutive(&c3)
        && c3.iter().all(|r| *r <= 14)
    {
        return Some(make_combo(cards, ComboType::Plane, *c3.last().unwrap()));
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
                    return Some(make_combo(cards, ComboType::PlaneOne, *tri.last().unwrap()));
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
                    return Some(make_combo(
                        cards,
                        ComboType::PlanePair,
                        *tri.last().unwrap(),
                    ));
                }
            }
        }
    }
    None
}

pub fn combo_beats(a: &DoudizhuCombo, b: Option<&DoudizhuCombo>) -> bool {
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

/// Enumerate a bounded set of legal candidate plays from a hand (for AI and client hints).
pub fn gen_candidates(hand: &[DoudizhuCard]) -> Vec<DoudizhuCombo> {
    let mut by_rank: BTreeMap<u8, Vec<DoudizhuCard>> = BTreeMap::new();
    for c in hand {
        by_rank.entry(c.rank).or_default().push(*c);
    }
    let ranks: Vec<u8> = by_rank.keys().copied().collect();
    let take = |r: u8, n: usize| -> Vec<DoudizhuCard> {
        by_rank
            .get(&r)
            .map(|v| v[..n.min(v.len())].to_vec())
            .unwrap_or_default()
    };
    let mut out = Vec::new();
    let mut add = |cards: Vec<DoudizhuCard>| {
        if let Some(cb) = identify_combo(&cards) {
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
