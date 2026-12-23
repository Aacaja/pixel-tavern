use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::model::LogEntry;

/* ============================================================================
   HAPPY DOUDIZHU (欢乐斗地主) — Protocol Types & Shared Pure Rule Engine
   Views are rotated so `players[0]` is always the viewer (bottom seat),
   `players[1]` is the right seat (next turn), `players[2]` is the left seat (prev turn).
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
    /// -1 = not acted, 0 = pass/no-call/no-rob, 1 = call, 2 = rob.
    pub bid: i8,
    pub is_turn: bool,
    /// Whether this seat is currently controlled by AI auto-play (offline or user-toggled).
    #[serde(default)]
    pub is_auto: bool,
    /// Per-seat visible status bubble in current trick/bidding (e.g. "叫地主", "抢地主", "不出").
    #[serde(default)]
    pub last_action: Option<String>,
    /// Per-seat played cards in the current trick (rendered right in front of that seat!).
    #[serde(default)]
    pub last_cards: Vec<DoudizhuCard>,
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
    /// Rotated: index 0 = viewer (bottom), index 1 = next seat (right), index 2 = prev seat (left).
    pub players: Vec<DoudizhuPlayerView>,
    /// Real cards ONLY for the viewer, empty for spectators.
    pub your_hand: Vec<DoudizhuCard>,
    /// Real bottom cards only after the landlord is decided; empty while bidding.
    pub bottom: Vec<DoudizhuCard>,
    pub bottom_revealed: bool,
    /// Happy Doudizhu bottom bonus label (e.g. "双王底牌 ×4", "同花底牌 ×2").
    #[serde(default)]
    pub bottom_bonus: Option<String>,
    pub landlord_idx: i8,
    pub bid_turn: usize,
    /// True once someone has called landlord (switches UI from 叫地主/不叫 -> 抢地主/不抢!).
    #[serde(default)]
    pub has_caller: bool,
    pub highest_bid: u8,
    pub turn_idx: usize,
    pub last_play: Option<LastPlayView>,
    pub base: u8,
    pub mult: u32,
    pub result: Option<DoudizhuResultView>,
    pub banner_text: String,
    #[serde(default)]
    pub event_log: Vec<LogEntry>,
    pub event_seq: u64,
    pub last_event: Option<DoudizhuEventKind>,
    pub is_spectator: bool,
    /// Happy Doudizhu card counter: remaining unseen cards for ranks [17(大王), 16(小王), 15(2), 14(A), ..., 3(3)].
    #[serde(default)]
    pub remaining_counts: [u8; 15],
}

/* ============================================================================
   SHARED PURE RULE ENGINE (Happy Doudizhu standard)
   ============================================================================ */

fn make_combo(cards: &[DoudizhuCard], combo_type: ComboType, main: u8) -> DoudizhuCombo {
    let mut sorted = cards.to_vec();
    sorted.sort_by(|a, b| b.rank.cmp(&a.rank).then_with(|| a.suit.cmp(&b.suit)));
    DoudizhuCombo {
        combo_type,
        main,
        len: sorted.len(),
        cards: sorted,
    }
}

/// Evaluate Happy Doudizhu 3-card bottom bonus multiplier and display label.
pub fn eval_bottom_bonus(bottom: &[DoudizhuCard]) -> Option<(u32, &'static str)> {
    if bottom.len() != 3 {
        return None;
    }
    let has_big = bottom.iter().any(|c| c.rank == 17);
    let has_small = bottom.iter().any(|c| c.rank == 16);
    if has_big && has_small {
        return Some((4, "双王底牌 ×4"));
    }
    if has_big {
        return Some((2, "大王底牌 ×2"));
    }
    if has_small {
        return Some((2, "小王底牌 ×2"));
    }
    let mut r = [bottom[0].rank, bottom[1].rank, bottom[2].rank];
    r.sort_unstable();
    let same_suit = bottom[0].suit == bottom[1].suit && bottom[1].suit == bottom[2].suit;
    let is_straight = r[2] <= 14 && r[0] + 1 == r[1] && r[1] + 1 == r[2];
    if r[0] == r[2] {
        return Some((3, "三条底牌 ×3"));
    }
    if same_suit && is_straight {
        return Some((3, "同花顺底牌 ×3"));
    }
    if same_suit {
        return Some((2, "同花底牌 ×2"));
    }
    if is_straight {
        return Some((2, "顺子底牌 ×2"));
    }
    if r[0] == r[1] || r[1] == r[2] {
        return Some((2, "对子底牌 ×2"));
    }
    None
}

/// Identify a set of selected cards into a Happy Doudizhu combo descriptor, or `None` if illegal.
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

    // 1. Rocket (King Bomb)
    if n == 2 && count.contains_key(&16) && count.contains_key(&17) {
        return Some(make_combo(cards, ComboType::Rocket, 17));
    }
    // 2. Single / Pair / Triple / Bomb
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
    // 3. Triple + 1 / Triple + Pair
    if n == 4 && c3.len() == 1 && c1.len() == 1 {
        return Some(make_combo(cards, ComboType::TripleOne, c3[0]));
    }
    if n == 5 && c3.len() == 1 && c2.len() == 1 {
        return Some(make_combo(cards, ComboType::TriplePair, c3[0]));
    }
    // 4. Four + 2 singles (not Rocket) / Four + 2 pairs (including two quads split)
    if n == 6 && c4.len() == 1 {
        let has_rocket_wings = count.contains_key(&16) && count.contains_key(&17);
        if !has_rocket_wings {
            return Some(make_combo(cards, ComboType::FourTwo, c4[0]));
        }
    }
    if n == 8 && !c4.is_empty() {
        // Choose highest quad as main; remaining cards must all be pairs (or another quad).
        let main = *c4.last().unwrap();
        let all_pairs = groups
            .iter()
            .all(|(r, c)| if *r == main { *c == 4 } else { *c % 2 == 0 });
        if all_pairs {
            return Some(make_combo(cards, ComboType::FourTwoPair, main));
        }
    }
    // 5. Straight (5..=12 consecutive singles, <= A)
    if n >= 5 && c1.len() == n && is_consecutive(&ranks) {
        return Some(make_combo(
            cards,
            ComboType::Straight,
            *ranks.last().unwrap(),
        ));
    }
    // 6. Pair Straight (3+ consecutive pairs, <= A)
    if n >= 6 && n % 2 == 0 && c2.len() == n / 2 && is_consecutive(&c2) {
        return Some(make_combo(
            cards,
            ComboType::PairStraight,
            *c2.last().unwrap(),
        ));
    }
    // 7. Bare Plane (2+ consecutive triples, <= A)
    if n >= 6 && n % 3 == 0 && c3.len() == n / 3 && is_consecutive(&c3) {
        return Some(make_combo(cards, ComboType::Plane, *c3.last().unwrap()));
    }

    // Ranks eligible as plane body (count >= 3 and <= A)
    let tri_plus: Vec<u8> = groups
        .iter()
        .filter(|(r, c)| *c >= 3 && *r <= 14)
        .map(|(r, _)| *r)
        .collect();

    // 8. Plane + k singles (Happy Doudizhu: allows quad/triple split into wings, no Rocket wing)
    if n >= 8 && n % 4 == 0 {
        let k = n / 4;
        if tri_plus.len() >= k {
            // Check from highest run downward so e.g. 333 444 555 666 picks 4-5-6 main!
            for start in (0..=(tri_plus.len() - k)).rev() {
                let tri = &tri_plus[start..start + k];
                if !is_consecutive(tri) {
                    continue;
                }
                let mut wing_rem: BTreeMap<u8, usize> = count.clone();
                for &r in tri {
                    let e = wing_rem.get_mut(&r).unwrap();
                    *e -= 3;
                    if *e == 0 {
                        wing_rem.remove(&r);
                    }
                }
                let wing_cards: usize = wing_rem.values().sum();
                let rocket_wing = wing_rem.contains_key(&16) && wing_rem.contains_key(&17);
                if wing_cards == k && !rocket_wing {
                    return Some(make_combo(cards, ComboType::PlaneOne, *tri.last().unwrap()));
                }
            }
        }
    }

    // 9. Plane + k pairs (remaining after removing k triples must be k pairs, quads count as 2 pairs)
    if n >= 10 && n % 5 == 0 {
        let k = n / 5;
        if tri_plus.len() >= k {
            for start in (0..=(tri_plus.len() - k)).rev() {
                let tri = &tri_plus[start..start + k];
                if !is_consecutive(tri) {
                    continue;
                }
                let mut wing_rem: BTreeMap<u8, usize> = count.clone();
                for &r in tri {
                    let e = wing_rem.get_mut(&r).unwrap();
                    *e -= 3;
                    if *e == 0 {
                        wing_rem.remove(&r);
                    }
                }
                let all_even = wing_rem.values().all(|&c| c % 2 == 0);
                let wing_cards: usize = wing_rem.values().sum();
                if all_even && wing_cards == k * 2 {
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

/// Enumerate legal candidate plays from a hand (used by AI and client smart-hint `H`).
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
