//! 欢乐斗地主 (Happy Doudizhu) game cartridge for the Queue multi-game framework.
//!
//! Features:
//! - Authentic Call/Rob Landlord (叫地主 / 抢地主 ×2 / 再抢 ×2)
//! - Bottom card bonus multipliers (双王×4 / 同花顺×3 / 三条×3 / 单王·同花·顺子·对子×2)
//! - Full 14 combo types (including quad/triple-split Plane wings)
//! - Live card counter (`remaining_counts`) & per-seat table play bubbles (`last_cards`/`last_action`)
//! - Manual & offline AI auto-play (`DoudizhuToggleAuto` + offline takeover)

use std::collections::BTreeMap;
use std::time::Duration;

use protocol::{
    combo_beats, eval_bottom_bonus, gen_candidates, identify_combo, ActionOutcome, ComboType,
    DoudizhuCard, DoudizhuCombo, DoudizhuEventKind, DoudizhuPlayerView, DoudizhuResultView,
    DoudizhuStage, DoudizhuView, EnginePlayer, GameAction, GameEngine, GameMode, GameView,
    LastPlayView, LogEntry, LogKind, StatDelta,
};
use rand::seq::SliceRandom;
use rand::Rng;

/// Grace delay before an offline player's turn is auto-played by the server.
const OFFLINE_AUTOPLAY_MS: u64 = 6000;
/// Fast snappy delay when a player manually enables 托管.
const MANUAL_AUTOPLAY_MS: u64 = 1100;

struct PlayerState {
    device_id: String,
    name: String,
    avatar: u8,
    title: String,
    online: bool,
    manual_auto: bool,
    hand: Vec<DoudizhuCard>,
    bid: i8,
    plays: u32,
    last_action: Option<String>,
    last_cards: Vec<DoudizhuCard>,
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
    bottom_bonus: Option<String>,
    stage: DoudizhuStage,
    hand_number: u32,
    // Happy Doudizhu Call/Rob state
    bid_start: usize,
    bid_turn: usize,
    bid_steps_done: u8,
    first_caller: Option<usize>,
    last_claimant: Option<usize>,
    rob_count: u8,
    final_re_rob_pending: bool,
    // Play state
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

fn make_deck() -> Vec<DoudizhuCard> {
    let mut deck = Vec::with_capacity(54);
    let mut id = 0u8;
    for rank in 3u8..=15 {
        for suit in 0i8..4 {
            deck.push(DoudizhuCard { id, rank, suit });
            id += 1;
        }
    }
    deck.push(DoudizhuCard {
        id,
        rank: 16,
        suit: -1,
    });
    id += 1;
    deck.push(DoudizhuCard {
        id,
        rank: 17,
        suit: -1,
    });
    deck
}

fn sort_hand(hand: &mut [DoudizhuCard]) {
    hand.sort_by(|a, b| b.rank.cmp(&a.rank).then_with(|| a.suit.cmp(&b.suit)));
}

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
                manual_auto: false,
                hand: Vec::new(),
                bid: -1,
                plays: 0,
                last_action: None,
                last_cards: Vec::new(),
            })
            .collect();
        let mut eng = Self {
            players: state_players,
            bottom: Vec::new(),
            bottom_bonus: None,
            stage: DoudizhuStage::Bidding,
            hand_number: 1,
            bid_start: 0,
            bid_turn: 0,
            bid_steps_done: 0,
            first_caller: None,
            last_claimant: None,
            rob_count: 0,
            final_re_rob_pending: false,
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
            self.players[i].last_action = None;
            self.players[i].last_cards.clear();
        }
        self.bottom = deck[51..54].to_vec();
        sort_hand(&mut self.bottom);
        self.bottom_bonus = None;
        self.stage = DoudizhuStage::Bidding;
        self.bid_start = rng.gen_range(0..3);
        self.bid_turn = self.bid_start;
        self.bid_steps_done = 0;
        self.first_caller = None;
        self.last_claimant = None;
        self.rob_count = 0;
        self.final_re_rob_pending = false;
        self.landlord = -1;
        self.turn_idx = 0;
        self.last_play = None;
        self.pass_count = 0;
        self.base = 1;
        self.mult = 1;
        self.result = None;
        self.banner_text = format!(
            "第 {} 局 · 轮到 {} 叫地主",
            self.hand_number, self.players[self.bid_turn].name
        );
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

    fn clear_table_actions(&mut self) {
        for p in &mut self.players {
            p.last_action = None;
            p.last_cards.clear();
        }
    }

    fn handle_bid(&mut self, actor_id: &str, score: u8) -> Result<ActionOutcome, String> {
        if self.stage != DoudizhuStage::Bidding {
            return Err("当前不是叫/抢地主阶段".into());
        }
        let idx = self.actor_idx(actor_id).ok_or("你不在本局座位上")?;
        if idx != self.bid_turn {
            return Err("还没轮到你叫/抢地主".into());
        }
        self.players[idx].manual_auto = false;
        self.do_bid(idx, score > 0);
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
        let mut ids = card_ids;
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
        let cb = identify_combo(&cards).ok_or("牌型不合法")?;
        if let Some((_, last)) = &self.last_play {
            if !combo_beats(&cb, Some(last)) {
                return Err(format!("压不过 {}", last.combo_type.label()));
            }
        }
        self.players[idx].manual_auto = false;
        Ok(self.do_play(idx, &cards, cb))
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
        self.players[idx].manual_auto = false;
        self.do_pass(idx);
        Ok(ActionOutcome::default())
    }

    fn handle_toggle_auto(&mut self, actor_id: &str) -> Result<ActionOutcome, String> {
        let idx = self.actor_idx(actor_id).ok_or("观战席无法切换托管")?;
        if self.stage == DoudizhuStage::MatchOver {
            return Err("本局已结束".into());
        }
        let next = !self.players[idx].manual_auto;
        self.players[idx].manual_auto = next;
        self.push_log(
            LogKind::System,
            format!(
                "{} {}",
                self.players[idx].name,
                if next { "开启了托管" } else { "取消了托管" }
            ),
        );
        self.bump_event(DoudizhuEventKind::Pass);
        Ok(ActionOutcome::default())
    }

    /// Happy Doudizhu Call/Rob state machine.
    fn do_bid(&mut self, idx: usize, want: bool) {
        if self.final_re_rob_pending {
            // Original caller's final chance to re-rob!
            if want {
                self.last_claimant = Some(idx);
                self.rob_count += 1;
                self.mult *= 2;
                self.players[idx].bid = 2;
                self.players[idx].last_action = Some("抢地主!".into());
                self.push_log(
                    LogKind::Bid,
                    format!("{} 再抢地主! 倍数 ×{}", self.players[idx].name, self.mult),
                );
            } else {
                self.players[idx].bid = 0;
                self.players[idx].last_action = Some("不抢".into());
                self.push_log(LogKind::Pass, format!("{} 不抢", self.players[idx].name));
            }
            self.bump_event(DoudizhuEventKind::Bid);
            self.finish_bidding();
            return;
        }

        self.bid_steps_done += 1;
        if self.first_caller.is_none() {
            // Nobody has called yet -> Call Landlord phase
            if want {
                self.first_caller = Some(idx);
                self.last_claimant = Some(idx);
                self.players[idx].bid = 1;
                self.players[idx].last_action = Some("叫地主".into());
                self.push_log(LogKind::Bid, format!("{} 叫地主", self.players[idx].name));
            } else {
                self.players[idx].bid = 0;
                self.players[idx].last_action = Some("不叫".into());
                self.push_log(LogKind::Pass, format!("{} 不叫", self.players[idx].name));
            }
        } else {
            // Someone already called -> Rob Landlord phase (each rob doubles mult!)
            if want {
                self.last_claimant = Some(idx);
                self.rob_count += 1;
                self.mult *= 2;
                self.players[idx].bid = 2;
                self.players[idx].last_action = Some("抢地主!".into());
                self.push_log(
                    LogKind::Bid,
                    format!("{} 抢地主! 倍数 ×{}", self.players[idx].name, self.mult),
                );
            } else {
                self.players[idx].bid = 0;
                self.players[idx].last_action = Some("不抢".into());
                self.push_log(LogKind::Pass, format!("{} 不抢", self.players[idx].name));
            }
        }
        self.bump_event(DoudizhuEventKind::Bid);

        // Have all 3 players had their initial turn?
        if self.bid_steps_done >= 3 {
            match self.first_caller {
                None => {
                    // Nobody called -> Redeal
                    self.finish_bidding();
                }
                Some(caller) if self.rob_count > 0 && self.last_claimant != Some(caller) => {
                    // Someone else robbed -> give original caller final re-rob chance!
                    self.final_re_rob_pending = true;
                    self.bid_turn = caller;
                    self.banner_text =
                        format!("轮到 {} 决定是否再抢地主", self.players[caller].name);
                }
                Some(_) => {
                    self.finish_bidding();
                }
            }
        } else {
            self.bid_turn = (idx + 1) % 3;
            let verb = if self.first_caller.is_some() {
                "抢地主"
            } else {
                "叫地主"
            };
            self.banner_text = format!("轮到 {} {}", self.players[self.bid_turn].name, verb);
        }
    }

    fn finish_bidding(&mut self) {
        let Some(lord) = self.last_claimant else {
            self.push_log(LogKind::System, "无人叫地主，重新发牌");
            self.banner_text = "无人叫地主，重新发牌".into();
            self.bump_event(DoudizhuEventKind::Redeal);
            self.hand_number += 1;
            self.deal();
            return;
        };

        self.landlord = lord as i8;
        self.base = 1;
        if let Some((bonus_mul, bonus_lbl)) = eval_bottom_bonus(&self.bottom) {
            self.mult *= bonus_mul;
            self.bottom_bonus = Some(bonus_lbl.to_string());
        }

        let mut h = self.players[lord].hand.clone();
        h.extend(self.bottom.iter().copied());
        sort_hand(&mut h);
        self.players[lord].hand = h;

        self.clear_table_actions();
        self.stage = DoudizhuStage::Playing;
        self.turn_idx = lord;
        self.last_play = None;
        self.pass_count = 0;

        let bonus_suffix = self
            .bottom_bonus
            .as_ref()
            .map(|b| format!(" · {b}"))
            .unwrap_or_default();
        self.push_log(
            LogKind::System,
            format!(
                "{} 成为地主，拿下底牌 [{}]{bonus_suffix}（倍数 ×{}）",
                self.players[lord].name,
                self.bottom
                    .iter()
                    .map(|c| c.label())
                    .collect::<Vec<_>>()
                    .join(" "),
                self.mult
            ),
        );
        self.banner_text = format!("{} 当地主，请先出牌", self.players[lord].name);
        self.bump_event(DoudizhuEventKind::Landlord);
    }

    fn do_play(&mut self, idx: usize, cards: &[DoudizhuCard], cb: DoudizhuCombo) -> ActionOutcome {
        // If starting a fresh trick, clear everyone's previous trick visuals first.
        if self.last_play.is_none() {
            self.clear_table_actions();
        }
        let ids: Vec<u8> = cards.iter().map(|c| c.id).collect();
        self.players[idx].hand.retain(|c| !ids.contains(&c.id));
        self.players[idx].plays += 1;
        self.players[idx].last_action = None;
        self.players[idx].last_cards = cb.cards.clone();
        self.pass_count = 0;

        if cb.combo_type.is_bomb() {
            self.mult *= 2;
        }
        let kind = match cb.combo_type {
            ComboType::Bomb => LogKind::Bomb,
            ComboType::Rocket => LogKind::Rocket,
            _ => LogKind::Play,
        };
        let left_cnt = self.players[idx].hand.len();
        let warn_suffix = match left_cnt {
            1 => " · 报单!",
            2 => " · 报双!",
            _ => "",
        };
        self.push_log(
            kind,
            format!(
                "{} 出 {} [{}]{}{}",
                self.players[idx].name,
                cb.combo_type.label(),
                cb.cards
                    .iter()
                    .map(|c| c.label())
                    .collect::<Vec<_>>()
                    .join(" "),
                if cb.combo_type.is_bomb() {
                    format!("! 倍数 ×{}", self.mult)
                } else {
                    String::new()
                },
                warn_suffix
            ),
        );
        self.bump_event(match cb.combo_type {
            ComboType::Bomb => DoudizhuEventKind::Bomb,
            ComboType::Rocket => DoudizhuEventKind::Rocket,
            _ => DoudizhuEventKind::Play,
        });
        self.last_play = Some((idx, cb));
        if left_cnt == 0 {
            return self.finish(idx);
        }
        self.turn_idx = (idx + 1) % 3;
        // Clear the next player's stale trick bubble so their seat looks ready to act
        self.players[self.turn_idx].last_action = None;
        self.players[self.turn_idx].last_cards.clear();
        self.banner_text = format!("轮到 {} 应牌", self.players[self.turn_idx].name);
        ActionOutcome::default()
    }

    fn do_pass(&mut self, idx: usize) {
        self.pass_count += 1;
        self.players[idx].last_cards.clear();
        self.players[idx].last_action = Some("不出".into());
        self.push_log(LogKind::Pass, format!("{} 不出", self.players[idx].name));
        self.bump_event(DoudizhuEventKind::Pass);
        if self.pass_count >= 2 {
            let leader = self.last_play.as_ref().map(|(p, _)| *p).unwrap_or(idx);
            self.turn_idx = leader;
            self.last_play = None;
            self.pass_count = 0;
            self.clear_table_actions();
            self.push_log(
                LogKind::System,
                format!("无人压牌，{} 重新领出", self.players[self.turn_idx].name),
            );
            self.banner_text = format!("{} 自由领出", self.players[self.turn_idx].name);
        } else {
            self.turn_idx = (idx + 1) % 3;
            self.players[self.turn_idx].last_action = None;
            self.players[self.turn_idx].last_cards.clear();
            self.banner_text = format!("轮到 {} 应牌", self.players[self.turn_idx].name);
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
                "{} 获胜 · 总倍数 ×{}",
                self.players[winner].name, self.mult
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
            if landlord_win {
                i == lord
            } else {
                i != lord
            }
        };
        let mut outcome = ActionOutcome::default();
        for i in 0..3 {
            outcome.stat_deltas.push(StatDelta {
                device_id: self.players[i].device_id.clone(),
                games_played: 1,
                wins: if wins(i) { 1 } else { 0 },
                lost_match: !wins(i),
                score_delta: deltas[i] as i64,
                ..Default::default()
            });
        }
        outcome.match_finished = true;
        outcome
    }

    fn ai_act(&mut self, idx: usize) -> ActionOutcome {
        if self.stage == DoudizhuStage::Bidding {
            self.ai_bid(idx);
            ActionOutcome::default()
        } else if self.stage == DoudizhuStage::Playing {
            self.ai_move(idx)
        } else {
            ActionOutcome::default()
        }
    }

    fn ai_bid(&mut self, idx: usize) {
        let mut cnt: BTreeMap<u8, usize> = BTreeMap::new();
        for c in &self.players[idx].hand {
            *cnt.entry(c.rank).or_insert(0) += 1;
        }
        let mut power = 0.0;
        if cnt.contains_key(&17) {
            power += 1.5;
        }
        if cnt.contains_key(&16) {
            power += 1.1;
        }
        if cnt.contains_key(&16) && cnt.contains_key(&17) {
            power += 2.0;
        }
        power += *cnt.get(&15).unwrap_or(&0) as f64 * 0.85;
        power += *cnt.get(&14).unwrap_or(&0) as f64 * 0.45;
        for n in cnt.values() {
            if *n == 4 {
                power += 2.2;
            }
        }
        let threshold = if self.first_caller.is_some() { 3.5 } else { 2.4 };
        self.do_bid(idx, power >= threshold);
    }

    fn ai_move(&mut self, idx: usize) -> ActionOutcome {
        let hand = self.players[idx].hand.clone();
        let cands = gen_candidates(&hand);
        if cands.is_empty() {
            self.do_pass(idx);
            return ActionOutcome::default();
        }
        let last = self.last_play.as_ref().map(|(_, c)| c.clone());
        let ok: Vec<DoudizhuCombo> = match &last {
            None => cands,
            Some(l) => cands
                .into_iter()
                .filter(|c| combo_beats(c, Some(l)))
                .collect(),
        };
        if ok.is_empty() {
            self.do_pass(idx);
            return ActionOutcome::default();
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
                    ComboType::Straight
                        | ComboType::PairStraight
                        | ComboType::Plane
                        | ComboType::PlaneOne
                        | ComboType::PlanePair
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
            let danger = self
                .last_play
                .as_ref()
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
            pool.sort_by(|a, b| {
                a.main
                    .cmp(&b.main)
                    .then_with(|| a.cards.len().cmp(&b.cards.len()))
            });
            pool.first().cloned()
        };
        if let Some(cb) = best {
            let cards = cb.cards.clone();
            self.do_play(idx, &cards, cb)
        } else {
            ActionOutcome::default()
        }
    }

    /// Compute Happy Doudizhu remaining unseen card counts (17=大王 down to 3=3) for a viewer.
    fn remaining_counts_for(&self, viewer_idx: Option<usize>) -> [u8; 15] {
        let mut counts = [0u8; 15];
        for (i, p) in self.players.iter().enumerate() {
            if viewer_idx == Some(i) {
                continue;
            }
            for c in &p.hand {
                if (3..=17).contains(&c.rank) {
                    counts[(17 - c.rank) as usize] += 1;
                }
            }
        }
        if self.stage == DoudizhuStage::Bidding {
            for c in &self.bottom {
                if (3..=17).contains(&c.rank) {
                    counts[(17 - c.rank) as usize] += 1;
                }
            }
        }
        counts
    }
}

impl GameEngine for DoudizhuEngine {
    fn mode(&self) -> GameMode {
        GameMode::Doudizhu
    }

    fn handle_action(
        &mut self,
        actor_id: &str,
        action: GameAction,
    ) -> Result<ActionOutcome, String> {
        match action {
            GameAction::DoudizhuBid { score } => self.handle_bid(actor_id, score),
            GameAction::DoudizhuPlay { card_ids } => self.handle_play(actor_id, card_ids),
            GameAction::DoudizhuPass => self.handle_pass(actor_id),
            GameAction::DoudizhuToggleAuto => self.handle_toggle_auto(actor_id),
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
        let viewer_opt = self.actor_idx(viewer_id);
        let base = viewer_opt.unwrap_or(0);
        let is_spectator = viewer_opt.is_none();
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
                    is_auto: p.manual_auto || !p.online,
                    last_action: p.last_action.clone(),
                    last_cards: p.last_cards.clone(),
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
            bottom_bonus: if bottom_revealed {
                self.bottom_bonus.clone()
            } else {
                None
            },
            landlord_idx: if self.landlord < 0 {
                -1
            } else {
                at(self.landlord as usize) as i8
            },
            bid_turn: at(self.bid_turn),
            has_caller: self.first_caller.is_some(),
            highest_bid: if self.first_caller.is_some() { 1 } else { 0 },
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
            remaining_counts: self.remaining_counts_for(viewer_opt),
        })
    }

    fn is_finished(&self) -> bool {
        self.stage == DoudizhuStage::MatchOver
    }

    fn event_seq(&self) -> u64 {
        self.event_seq
    }

    fn auto_beat(&self) -> Option<(u64, Duration)> {
        if self.stage == DoudizhuStage::MatchOver {
            return None;
        }
        let cur = &self.players[self.current_idx()];
        if cur.manual_auto {
            Some((self.event_seq, Duration::from_millis(MANUAL_AUTOPLAY_MS)))
        } else if !cur.online {
            Some((self.event_seq, Duration::from_millis(OFFLINE_AUTOPLAY_MS)))
        } else {
            None
        }
    }

    fn auto_advance_if_seq(&mut self, expected_seq: u64) -> Option<ActionOutcome> {
        if self.event_seq != expected_seq || self.stage == DoudizhuStage::MatchOver {
            return None;
        }
        let cur_idx = self.current_idx();
        let cur = &self.players[cur_idx];
        if cur.online && !cur.manual_auto {
            return None;
        }
        Some(self.ai_act(cur_idx))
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
        identify_combo(cs).map(|x| x.combo_type)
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
    fn identifies_all_happy_doudizhu_combos() {
        assert_eq!(ty(&cards(&[3])), Some(ComboType::Single));
        assert_eq!(ty(&cards(&[5, 5])), Some(ComboType::Pair));
        assert_eq!(ty(&cards(&[7, 7, 7])), Some(ComboType::Triple));
        assert_eq!(ty(&cards(&[7, 7, 7, 9])), Some(ComboType::TripleOne));
        assert_eq!(ty(&cards(&[7, 7, 7, 9, 9])), Some(ComboType::TriplePair));
        assert_eq!(ty(&cards(&[3, 4, 5, 6, 7])), Some(ComboType::Straight));
        assert_eq!(
            ty(&cards(&[3, 3, 4, 4, 5, 5])),
            Some(ComboType::PairStraight)
        );
        assert_eq!(ty(&cards(&[3, 3, 3, 4, 4, 4])), Some(ComboType::Plane));
        assert_eq!(
            ty(&cards(&[3, 3, 3, 4, 4, 4, 5, 6])),
            Some(ComboType::PlaneOne)
        );
        // Happy Doudizhu: plane + quad split into triple + single!
        assert_eq!(
            ty(&cards(&[3, 3, 3, 4, 4, 4, 4, 5])),
            Some(ComboType::PlaneOne)
        );
        // Happy Doudizhu: 333 444 555 666 is a 4-body bare Plane (main=6);
        // 333 444 555 999 splits triple 999 into 3 single wings -> PlaneOne (main=5)!
        let bare4 = identify_combo(&cards(&[3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6])).unwrap();
        assert_eq!(bare4.combo_type, ComboType::Plane);
        assert_eq!(bare4.main, 6);
        let split_tri = identify_combo(&cards(&[3, 3, 3, 4, 4, 4, 5, 5, 5, 9, 9, 9])).unwrap();
        assert_eq!(split_tri.combo_type, ComboType::PlaneOne);
        assert_eq!(split_tri.main, 5);
        assert_eq!(
            ty(&cards(&[3, 3, 3, 4, 4, 4, 5, 5, 6, 6])),
            Some(ComboType::PlanePair)
        );
        assert_eq!(ty(&cards(&[3, 3, 3, 3, 5, 6])), Some(ComboType::FourTwo));
        assert_eq!(
            ty(&cards(&[3, 3, 3, 3, 5, 5, 6, 6])),
            Some(ComboType::FourTwoPair)
        );
        assert_eq!(ty(&cards(&[3, 3, 3, 3])), Some(ComboType::Bomb));
        assert_eq!(
            ty(&[c(52, 16, -1), c(53, 17, -1)]),
            Some(ComboType::Rocket)
        );
        assert_eq!(ty(&cards(&[3, 5])), None);
        assert_eq!(ty(&cards(&[11, 12, 13, 14, 15])), None);
    }

    #[test]
    fn call_rob_and_re_rob_flow_doubles_multiplier() {
        let mut eng = DoudizhuEngine::new(mk_players(3));
        let p0 = eng.players[eng.bid_turn].device_id.clone();
        let p1 = eng.players[(eng.bid_turn + 1) % 3].device_id.clone();
        let p2 = eng.players[(eng.bid_turn + 2) % 3].device_id.clone();

        // P0 calls landlord -> mult stays 1
        eng.handle_action(&p0, GameAction::DoudizhuBid { score: 1 })
            .unwrap();
        // P1 robs -> mult becomes 2
        eng.handle_action(&p1, GameAction::DoudizhuBid { score: 1 })
            .unwrap();
        // P2 passes -> back to P0 for final re-rob!
        eng.handle_action(&p2, GameAction::DoudizhuBid { score: 0 })
            .unwrap();
        assert_eq!(eng.stage, DoudizhuStage::Bidding);
        assert_eq!(eng.players[eng.bid_turn].device_id, p0);
        // P0 re-robs -> becomes landlord with 20 cards and mult >= 4!
        eng.handle_action(&p0, GameAction::DoudizhuBid { score: 1 })
            .unwrap();
        assert_eq!(eng.stage, DoudizhuStage::Playing);
        assert!(eng.mult >= 4);
        assert_eq!(eng.players[eng.landlord as usize].hand.len(), 20);
    }

    #[test]
    fn view_never_leaks_other_hands_and_counts_unseen_cards() {
        let eng = DoudizhuEngine::new(mk_players(3));
        for i in 0..3 {
            let GameView::Doudizhu(v) = eng.view_for(&format!("dev-{i}")) else {
                panic!("wrong view variant");
            };
            assert_eq!(v.your_hand.len(), 17);
            assert_eq!(v.remaining_counts.iter().map(|&x| x as usize).sum::<usize>(), 37);
        }
    }

    #[test]
    fn offline_takeover_does_not_time_online_turns() {
        let mut eng = DoudizhuEngine::new(mk_players(3));
        assert!(eng.auto_beat().is_none(), "online turns must never be timed");
        let offline_id = eng.players[eng.current_idx()].device_id.clone();
        eng.set_player_online(&offline_id, false);
        let (seq, delay) = eng
            .auto_beat()
            .expect("offline turn should schedule takeover");
        assert_eq!(delay, Duration::from_millis(OFFLINE_AUTOPLAY_MS));
        assert!(eng.auto_advance_if_seq(seq).is_some());
    }
}
