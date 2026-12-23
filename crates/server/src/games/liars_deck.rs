use protocol::{
    ActionOutcome, CardRank, EnginePlayer, GameAction, GameEngine, GameMode, GameView, GunRule,
    LastClaimView, LiarsDeckView, LiarsEventKind, LiarsPlayerView, LiarsStage, LogEntry, LogKind,
    MatchSummaryView, RevealView, RevolverMode, ShotOutcomeView, StatDelta,
};
use rand::seq::SliceRandom;
use rand::Rng;

struct PlayerState {
    device_id: String,
    name: String,
    avatar: u8,
    title: String,
    online: bool,
    alive: bool,
    hand: Vec<CardRank>,
    bullet_slot: u8,
    shots_fired: u8,
    // Match-local counters for end-of-match roast line
    match_bluffs_survived: u32,
    match_liars_caught: u32,
    match_false_challenges: u32,
    match_shots_survived: u32,
}

struct PlayedBatch {
    player_idx: usize,
    cards: Vec<CardRank>,
}

struct PendingReveal {
    challenger_idx: usize,
    accused_idx: usize,
    cards: Vec<CardRank>,
    was_liar: bool,
    victim_idx: usize,
}

struct PendingShotOutcome {
    victim_idx: usize,
    shot_number: u8,
    was_lethal: bool,
}

pub struct LiarsDeckEngine {
    revolver_mode: RevolverMode,
    gun_rule: GunRule,
    table_bullet_slot: u8,
    table_shots_fired: u8,
    players: Vec<PlayerState>,
    hand_number: u32,
    deck_size: u8,
    target_rank: CardRank,
    stage: LiarsStage,
    turn_idx: usize,
    next_starter_idx: usize,
    table_pile_count: u8,
    last_play: Option<PlayedBatch>,
    reveal: Option<PendingReveal>,
    shot_outcome: Option<PendingShotOutcome>,
    summary: Option<MatchSummaryView>,
    banner_text: String,
    event_log: Vec<LogEntry>,
    log_seq: u64,
    event_seq: u64,
    last_event: Option<LiarsEventKind>,
}

impl LiarsDeckEngine {
    pub fn new(
        players: Vec<EnginePlayer>,
        revolver_mode: RevolverMode,
        gun_rule: GunRule,
    ) -> Self {
        let mut rng = rand::thread_rng();
        let chambers = revolver_mode.chambers();
        let state_players: Vec<PlayerState> = players
            .into_iter()
            .map(|p| PlayerState {
                device_id: p.device_id,
                name: p.name,
                avatar: p.avatar,
                title: p.title,
                online: p.online,
                alive: true,
                hand: Vec::new(),
                bullet_slot: rng.gen_range(0..chambers),
                shots_fired: 0,
                match_bluffs_survived: 0,
                match_liars_caught: 0,
                match_false_challenges: 0,
                match_shots_survived: 0,
            })
            .collect();

        let starter = rng.gen_range(0..state_players.len());
        let mut engine = Self {
            revolver_mode,
            gun_rule,
            table_bullet_slot: rng.gen_range(0..chambers),
            table_shots_fired: 0,
            players: state_players,
            hand_number: 0,
            deck_size: 20,
            target_rank: CardRank::Queen,
            stage: LiarsStage::Playing,
            turn_idx: starter,
            next_starter_idx: starter,
            table_pile_count: 0,
            last_play: None,
            reveal: None,
            shot_outcome: None,
            summary: None,
            banner_text: String::new(),
            event_log: Vec::new(),
            log_seq: 0,
            event_seq: 0,
            last_event: None,
        };
        engine.deal_new_hand(starter);
        engine
    }

    pub fn stage(&self) -> LiarsStage {
        self.stage
    }

    pub fn event_seq(&self) -> u64 {
        self.event_seq
    }

    /// Server-side timed auto-advance for short visual beats (Reveal -> Revolver, ShotResult -> NextHand).
    /// Returns true if state changed.
    pub fn auto_advance_if_seq(&mut self, expected_seq: u64) -> bool {
        if self.event_seq != expected_seq {
            return false;
        }
        match self.stage {
            LiarsStage::Reveal => {
                self.enter_revolver_stage();
                true
            }
            LiarsStage::ShotResult => {
                let starter = self.next_starter_idx;
                self.deal_new_hand(starter);
                true
            }
            _ => false,
        }
    }

    fn bump_event(&mut self, kind: LiarsEventKind) {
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

    fn deal_new_hand(&mut self, preferred_starter: usize) {
        let mut rng = rand::thread_rng();
        let alive_count = self.players.iter().filter(|p| p.alive).count();
        let use_big_deck = alive_count >= 5;
        let copies_per_rank = if use_big_deck { 9 } else { 6 };
        let jokers = if use_big_deck { 3 } else { 2 };

        let mut deck = Vec::with_capacity(copies_per_rank * 3 + jokers);
        for _ in 0..copies_per_rank {
            deck.push(CardRank::Queen);
            deck.push(CardRank::King);
            deck.push(CardRank::Ace);
        }
        for _ in 0..jokers {
            deck.push(CardRank::Joker);
        }
        deck.shuffle(&mut rng);
        self.deck_size = deck.len() as u8;

        let target_choices = [CardRank::Queen, CardRank::King, CardRank::Ace];
        self.target_rank = *target_choices.choose(&mut rng).unwrap();
        self.hand_number += 1;

        for p in &mut self.players {
            p.hand.clear();
            if p.alive {
                for _ in 0..5 {
                    if let Some(card) = deck.pop() {
                        p.hand.push(card);
                    }
                }
                // Sort hand cleanly for readable display: Target first, Joker, then Q/K/A
                let target = self.target_rank;
                p.hand.sort_by_key(|c| card_sort_key(*c, target));
            }
        }

        let starter = self.find_alive_with_cards_from(preferred_starter);
        self.turn_idx = starter;
        self.stage = LiarsStage::Playing;
        self.table_pile_count = 0;
        self.last_play = None;
        self.reveal = None;
        self.shot_outcome = None;
        let starter_name = self.players[starter].name.clone();
        self.banner_text = format!(
            "第{}轮 目标[{}] 轮到 {}",
            self.hand_number,
            self.target_rank.short_label(),
            starter_name
        );
        self.push_log(
            LogKind::System,
            format!(
                "第{}轮发牌({}张)，本轮真牌为 [{}]，{} 先手",
                self.hand_number,
                self.deck_size,
                self.target_rank.short_label(),
                starter_name
            ),
        );
        self.bump_event(LiarsEventKind::HandDealt);
    }

    fn find_alive_with_cards_from(&self, start_idx: usize) -> usize {
        let n = self.players.len();
        for offset in 0..n {
            let idx = (start_idx + offset) % n;
            if self.players[idx].alive && !self.players[idx].hand.is_empty() {
                return idx;
            }
        }
        start_idx % n
    }

    fn find_next_alive_with_cards_after(&self, current_idx: usize) -> Option<usize> {
        let n = self.players.len();
        for offset in 1..=n {
            let idx = (current_idx + offset) % n;
            if self.players[idx].alive && !self.players[idx].hand.is_empty() {
                return Some(idx);
            }
        }
        None
    }

    fn alive_with_cards_count(&self) -> usize {
        self.players
            .iter()
            .filter(|p| p.alive && !p.hand.is_empty())
            .count()
    }

    fn is_must_challenge(&self) -> bool {
        self.stage == LiarsStage::Playing
            && self.last_play.is_some()
            && self.alive_with_cards_count() <= 1
    }

    fn enter_revolver_stage(&mut self) {
        if let Some(rev) = &self.reveal {
            let victim_name = self.players[rev.victim_idx].name.clone();
            let chambers = self.revolver_mode.chambers();
            let shot_no = match self.gun_rule {
                GunRule::Individual => self.players[rev.victim_idx].shots_fired + 1,
                GunRule::SharedTable => self.table_shots_fired + 1,
            };
            self.stage = LiarsStage::Revolver;
            self.turn_idx = rev.victim_idx;
            let gun_label = match self.gun_rule {
                GunRule::Individual => "左轮",
                GunRule::SharedTable => "桌面共枪",
            };
            self.banner_text = format!("{} 扣动{} ({}/{})", victim_name, gun_label, shot_no, chambers);
            self.push_log(
                LogKind::System,
                format!("{} 拿起{} (第 {}/{} 发)", victim_name, gun_label, shot_no, chambers),
            );
            self.bump_event(LiarsEventKind::TriggerReady);
        }
    }

    fn handle_play_cards(
        &mut self,
        actor_id: &str,
        mut card_indices: Vec<usize>,
    ) -> Result<ActionOutcome, String> {
        if self.stage != LiarsStage::Playing {
            return Err("当前不是出牌阶段".into());
        }
        if self.players[self.turn_idx].device_id != actor_id {
            return Err("还没轮到你出牌".into());
        }
        if self.is_must_challenge() {
            return Err("场上只剩你有牌，必须先质疑上家！".into());
        }
        if card_indices.is_empty() || card_indices.len() > 3 {
            return Err("每次只能出 1~3 张牌".into());
        }

        card_indices.sort_unstable();
        card_indices.dedup();
        let hand_len = self.players[self.turn_idx].hand.len();
        if card_indices.iter().any(|&i| i >= hand_len) {
            return Err("选中的牌无效".into());
        }

        let mut outcome = ActionOutcome::default();

        // If the previous claim had at least one lie and this player chose NOT to challenge,
        // credit the previous player with a survived bluff!
        if let Some(prev) = &self.last_play {
            let prev_was_lie = prev
                .cards
                .iter()
                .any(|c| !c.is_valid_for(self.target_rank));
            if prev_was_lie {
                let prev_player = &mut self.players[prev.player_idx];
                prev_player.match_bluffs_survived += 1;
                outcome.stat_deltas.push(StatDelta {
                    device_id: prev_player.device_id.clone(),
                    bluffs_survived: 1,
                    ..Default::default()
                });
            }
        }

        // Remove chosen cards from highest index down to preserve indices.
        let mut played = Vec::with_capacity(card_indices.len());
        for &idx in card_indices.iter().rev() {
            played.push(self.players[self.turn_idx].hand.remove(idx));
        }
        played.reverse();

        let count = played.len() as u8;
        let actor_name = self.players[self.turn_idx].name.clone();
        self.table_pile_count += count;
        self.last_play = Some(PlayedBatch {
            player_idx: self.turn_idx,
            cards: played,
        });

        let next_idx = self
            .find_next_alive_with_cards_after(self.turn_idx)
            .unwrap_or(self.turn_idx);
        self.turn_idx = next_idx;
        let next_name = self.players[next_idx].name.clone();

        if self.is_must_challenge() {
            self.banner_text = format!(
                "{} 出{}张[{}]打空手牌，{} 必须开牌",
                actor_name,
                count,
                self.target_rank.short_label(),
                next_name
            );
            self.push_log(
                LogKind::Play,
                format!(
                    "{} 打出最后 {} 张声称 [{}]，{} 必须质疑开牌",
                    actor_name,
                    count,
                    self.target_rank.short_label(),
                    next_name
                ),
            );
        } else {
            self.banner_text = format!(
                "{} 宣称 {}张[{}]，轮到 {}",
                actor_name,
                count,
                self.target_rank.short_label(),
                next_name
            );
            self.push_log(
                LogKind::Play,
                format!(
                    "{} 扣出 {} 张牌声称全为 [{}] (桌共{}张)，轮到 {}",
                    actor_name,
                    count,
                    self.target_rank.short_label(),
                    self.table_pile_count,
                    next_name
                ),
            );
        }

        self.bump_event(LiarsEventKind::CardsPlayed);
        Ok(outcome)
    }

    fn handle_challenge(&mut self, actor_id: &str) -> Result<ActionOutcome, String> {
        if self.stage != LiarsStage::Playing {
            return Err("当前不能质疑".into());
        }
        if self.players[self.turn_idx].device_id != actor_id {
            return Err("还没轮到你行动".into());
        }
        let last = self
            .last_play
            .take()
            .ok_or_else(|| "桌上还没有牌可质疑".to_string())?;

        let challenger_idx = self.turn_idx;
        let accused_idx = last.player_idx;
        let was_liar = last.cards.iter().any(|c| !c.is_valid_for(self.target_rank));
        let victim_idx = if was_liar { accused_idx } else { challenger_idx };

        let mut outcome = ActionOutcome::default();
        let challenger_name = self.players[challenger_idx].name.clone();
        let accused_name = self.players[accused_idx].name.clone();
        let cards_str: String = last
            .cards
            .iter()
            .map(|c| c.short_label())
            .collect::<Vec<_>>()
            .join("/");
        self.push_log(
            LogKind::Challenge,
            format!("{} 质疑 {}，翻出 [{}]", challenger_name, accused_name, cards_str),
        );

        if was_liar {
            self.players[challenger_idx].match_liars_caught += 1;
            outcome.stat_deltas.push(StatDelta {
                device_id: self.players[challenger_idx].device_id.clone(),
                liars_caught: 1,
                ..Default::default()
            });
            outcome.stat_deltas.push(StatDelta {
                device_id: self.players[accused_idx].device_id.clone(),
                bluffs_caught: 1,
                ..Default::default()
            });
            self.banner_text = format!("识破谎言! {} 上左轮", accused_name);
            self.push_log(
                LogKind::VerdictBad,
                format!("有假牌! {} 撒谎被抓，接受左轮惩罚", accused_name),
            );
        } else {
            self.players[challenger_idx].match_false_challenges += 1;
            outcome.stat_deltas.push(StatDelta {
                device_id: self.players[challenger_idx].device_id.clone(),
                false_challenges: 1,
                ..Default::default()
            });
            self.banner_text = format!("全为真牌! {} 质疑失败上左轮", challenger_name);
            self.push_log(
                LogKind::VerdictGood,
                format!("全是真的! {} 质疑失败，自己上左轮", challenger_name),
            );
        }

        self.reveal = Some(PendingReveal {
            challenger_idx,
            accused_idx,
            cards: last.cards,
            was_liar,
            victim_idx,
        });
        self.stage = LiarsStage::Reveal;
        self.bump_event(LiarsEventKind::ChallengeReveal);
        Ok(outcome)
    }

    fn handle_pull_trigger(&mut self, actor_id: &str) -> Result<ActionOutcome, String> {
        if self.stage != LiarsStage::Revolver {
            return Err("当前不是扣扳机阶段".into());
        }
        let victim_idx = self
            .reveal
            .as_ref()
            .map(|r| r.victim_idx)
            .ok_or_else(|| "没有待开枪玩家".to_string())?;
        if self.players[victim_idx].device_id != actor_id {
            return Err("不是你扣扳机！".into());
        }

        let chambers = self.revolver_mode.chambers();
        let (shot_number, was_lethal) = match self.gun_rule {
            GunRule::Individual => {
                let victim = &mut self.players[victim_idx];
                let n = victim.shots_fired + 1;
                let lethal = victim.shots_fired == victim.bullet_slot || n >= chambers;
                victim.shots_fired = n;
                (n, lethal)
            }
            GunRule::SharedTable => {
                let n = self.table_shots_fired + 1;
                let lethal = self.table_shots_fired == self.table_bullet_slot || n >= chambers;
                self.table_shots_fired = n;
                // Also record how many trigger pulls this player personally survived/took
                self.players[victim_idx].shots_fired = self.players[victim_idx].shots_fired.saturating_add(1);
                (n, lethal)
            }
        };

        let victim = &mut self.players[victim_idx];
        let victim_id = victim.device_id.clone();
        let victim_name = victim.name.clone();

        let mut outcome = ActionOutcome::default();

        if was_lethal {
            victim.alive = false;
            outcome.stat_deltas.push(StatDelta {
                device_id: victim_id.clone(),
                shots_eliminated: 1,
                ..Default::default()
            });
            self.shot_outcome = Some(PendingShotOutcome {
                victim_idx,
                shot_number,
                was_lethal: true,
            });

            let alive_indices: Vec<usize> = self
                .players
                .iter()
                .enumerate()
                .filter(|(_, p)| p.alive)
                .map(|(i, _)| i)
                .collect();

            if alive_indices.len() <= 1 {
                let winner_idx = alive_indices.first().copied().unwrap_or(0);
                for (i, p) in self.players.iter().enumerate() {
                    outcome.stat_deltas.push(StatDelta {
                        device_id: p.device_id.clone(),
                        games_played: 1,
                        wins: if i == winner_idx { 1 } else { 0 },
                        lost_match: i != winner_idx,
                        ..Default::default()
                    });
                }
                let roast = self.build_roast_line(winner_idx);
                let winner = &self.players[winner_idx];
                let winner_name = winner.name.clone();
                self.summary = Some(MatchSummaryView {
                    winner_id: winner.device_id.clone(),
                    winner_name: winner_name.clone(),
                    winner_avatar: winner.avatar,
                    roast_line: roast,
                });
                self.banner_text = format!("砰! {} 出局 / {} 获胜", victim_name, winner_name);
                self.push_log(
                    LogKind::ShotLethal,
                    format!("砰! {} 中弹淘汰 (第{}/{}发)", victim_name, shot_number, chambers),
                );
                self.push_log(LogKind::Win, format!("{} 成为最后幸存者，赢得本局!", winner_name));
                self.stage = LiarsStage::MatchOver;
                outcome.match_finished = true;
                self.bump_event(LiarsEventKind::MatchWon);
            } else {
                // In SharedTable mode, reload the single table revolver for the remaining survivors!
                if self.gun_rule == GunRule::SharedTable {
                    let mut rng = rand::thread_rng();
                    self.table_shots_fired = 0;
                    self.table_bullet_slot = rng.gen_range(0..chambers);
                    self.push_log(
                        LogKind::System,
                        format!("桌面共枪已重新装填 1 发实弹 (0/{})", chambers),
                    );
                }
                // Next hand starts from the next alive player after the eliminated player.
                self.next_starter_idx = self.find_next_alive_after(victim_idx);
                self.banner_text = format!("砰! {} 淘汰 ({}/{})", victim_name, shot_number, chambers);
                self.push_log(
                    LogKind::ShotLethal,
                    format!("砰! {} 中弹淘汰 (第{}/{}发)", victim_name, shot_number, chambers),
                );
                self.stage = LiarsStage::ShotResult;
                self.bump_event(LiarsEventKind::ShotBang);
            }
        } else {
            victim.match_shots_survived += 1;
            outcome.stat_deltas.push(StatDelta {
                device_id: victim_id,
                shots_survived: 1,
                ..Default::default()
            });
            self.shot_outcome = Some(PendingShotOutcome {
                victim_idx,
                shot_number,
                was_lethal: false,
            });
            // Survivor starts the next hand!
            self.next_starter_idx = victim_idx;
            let extra = if self.gun_rule == GunRule::SharedTable {
                format!(" • 共枪压力 {}/{}", shot_number, chambers)
            } else {
                String::new()
            };
            self.banner_text = format!("咔哒 空枪! {} 存活 ({}/{}){}", victim_name, shot_number, chambers, extra);
            self.push_log(
                LogKind::ShotSafe,
                format!("咔哒! 空枪，{} 存活 ({}/{}){}", victim_name, shot_number, chambers, extra),
            );
            self.stage = LiarsStage::ShotResult;
            self.bump_event(LiarsEventKind::ShotClick);
        }

        Ok(outcome)
    }

    fn find_next_alive_after(&self, current_idx: usize) -> usize {
        let n = self.players.len();
        for offset in 1..=n {
            let idx = (current_idx + offset) % n;
            if self.players[idx].alive {
                return idx;
            }
        }
        0
    }

    fn build_roast_line(&self, winner_idx: usize) -> String {
        let winner = &self.players[winner_idx];
        if let Some(p) = self
            .players
            .iter()
            .filter(|p| p.match_false_challenges > 0)
            .max_by_key(|p| p.match_false_challenges)
        {
            return format!("本局冤种: {} 冤枉好人{}次", p.name, p.match_false_challenges);
        }
        if winner.match_bluffs_survived >= 2 {
            return format!("{} 靠瞎演成功{}次硬生生苟赢!", winner.name, winner.match_bluffs_survived);
        }
        if winner.match_shots_survived >= 2 {
            return format!("{} 连吃{}发空枪不死，纯属开挂!", winner.name, winner.match_shots_survived);
        }
        if let Some(p) = self
            .players
            .iter()
            .filter(|p| p.match_liars_caught > 0)
            .max_by_key(|p| p.match_liars_caught)
        {
            return format!("本局神探: {} 精准抓谎{}次!", p.name, p.match_liars_caught);
        }
        format!("{} 笑到了最后，快催下把排位!", winner.name)
    }
}

fn card_sort_key(card: CardRank, target: CardRank) -> u8 {
    if card == target {
        0
    } else if card == CardRank::Joker {
        1
    } else {
        match card {
            CardRank::Ace => 2,
            CardRank::King => 3,
            CardRank::Queen => 4,
            CardRank::Joker => 1,
        }
    }
}

impl GameEngine for LiarsDeckEngine {
    fn mode(&self) -> GameMode {
        GameMode::LiarsDeck
    }

    fn revolver_mode(&self) -> RevolverMode {
        self.revolver_mode
    }

    fn handle_action(
        &mut self,
        actor_id: &str,
        action: GameAction,
    ) -> Result<ActionOutcome, String> {
        match action {
            GameAction::LiarsPlayCards { card_indices } => {
                self.handle_play_cards(actor_id, card_indices)
            }
            GameAction::LiarsChallenge => self.handle_challenge(actor_id),
            GameAction::LiarsProceedToRevolver => {
                if self.stage == LiarsStage::Reveal {
                    self.enter_revolver_stage();
                    Ok(ActionOutcome::default())
                } else {
                    Err("当前无需推进".into())
                }
            }
            GameAction::LiarsPullTrigger => self.handle_pull_trigger(actor_id),
            GameAction::LiarsNextHand => {
                if self.stage == LiarsStage::ShotResult {
                    let starter = self.next_starter_idx;
                    self.deal_new_hand(starter);
                    Ok(ActionOutcome::default())
                } else {
                    Err("当前不能发下一轮".into())
                }
            }
            // Actions belonging to the other game cartridge.
            _ => Err("当前牌局不支持该操作".into()),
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
        let chambers = self.revolver_mode.chambers();
        let your_hand = self
            .players
            .iter()
            .find(|p| p.device_id == viewer_id)
            .map(|p| p.hand.clone())
            .unwrap_or_default();

        let players = self
            .players
            .iter()
            .map(|p| LiarsPlayerView {
                device_id: p.device_id.clone(),
                name: p.name.clone(),
                avatar: p.avatar,
                title: p.title.clone(),
                online: p.online,
                alive: p.alive,
                card_count: p.hand.len() as u8,
                shots_fired: p.shots_fired,
                max_chambers: chambers,
            })
            .collect();

        let turn_player_id = match self.stage {
            LiarsStage::Playing => self.players.get(self.turn_idx).map(|p| p.device_id.clone()),
            LiarsStage::Revolver => self
                .reveal
                .as_ref()
                .map(|r| self.players[r.victim_idx].device_id.clone()),
            _ => None,
        };

        let last_claim = self.last_play.as_ref().map(|lp| LastClaimView {
            player_id: self.players[lp.player_idx].device_id.clone(),
            player_name: self.players[lp.player_idx].name.clone(),
            count: lp.cards.len() as u8,
        });

        let reveal = self.reveal.as_ref().map(|r| RevealView {
            challenger_id: self.players[r.challenger_idx].device_id.clone(),
            challenger_name: self.players[r.challenger_idx].name.clone(),
            accused_id: self.players[r.accused_idx].device_id.clone(),
            accused_name: self.players[r.accused_idx].name.clone(),
            revealed_cards: r.cards.clone(),
            was_liar: r.was_liar,
            victim_id: self.players[r.victim_idx].device_id.clone(),
            victim_name: self.players[r.victim_idx].name.clone(),
        });

        let shot_outcome = self.shot_outcome.as_ref().map(|s| ShotOutcomeView {
            victim_id: self.players[s.victim_idx].device_id.clone(),
            victim_name: self.players[s.victim_idx].name.clone(),
            shot_number: s.shot_number,
            max_chambers: chambers,
            was_lethal: s.was_lethal,
        });

        GameView::LiarsDeck(LiarsDeckView {
            hand_number: self.hand_number,
            deck_size: self.deck_size,
            target_rank: self.target_rank,
            stage: self.stage,
            gun_rule: self.gun_rule,
            table_shots_fired: self.table_shots_fired,
            table_max_chambers: chambers,
            players,
            turn_player_id,
            must_challenge: self.is_must_challenge(),
            your_hand,
            table_pile_count: self.table_pile_count,
            last_claim,
            reveal,
            shot_outcome,
            summary: self.summary.clone(),
            banner_text: self.banner_text.clone(),
            event_log: self.event_log.clone(),
            event_seq: self.event_seq,
            last_event: self.last_event,
        })
    }

    fn is_finished(&self) -> bool {
        self.stage == LiarsStage::MatchOver
    }

    fn event_seq(&self) -> u64 {
        self.event_seq
    }

    fn auto_beat(&self) -> Option<(u64, u64)> {
        match self.stage {
            LiarsStage::Reveal => Some((self.event_seq, 2400)),
            LiarsStage::ShotResult => Some((self.event_seq, 2100)),
            _ => None,
        }
    }

    fn auto_advance_if_seq(&mut self, expected_seq: u64) -> bool {
        if self.event_seq != expected_seq {
            return false;
        }
        match self.stage {
            LiarsStage::Reveal => {
                self.enter_revolver_stage();
                true
            }
            LiarsStage::ShotResult => {
                let starter = self.next_starter_idx;
                self.deal_new_hand(starter);
                true
            }
            _ => false,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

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
    fn dynamic_deck_scaling_for_2_to_6_players() {
        let e3 = LiarsDeckEngine::new(mk_players(3), RevolverMode::Fast4, GunRule::Individual);
        assert_eq!(e3.deck_size, 20);
        assert!(e3.players.iter().all(|p| p.hand.len() == 5));

        let e5 = LiarsDeckEngine::new(mk_players(5), RevolverMode::Fast4, GunRule::Individual);
        assert_eq!(e5.deck_size, 30);
        assert!(e5.players.iter().all(|p| p.hand.len() == 5));

        let e6 = LiarsDeckEngine::new(mk_players(6), RevolverMode::Classic6, GunRule::SharedTable);
        assert_eq!(e6.deck_size, 30);
        assert!(e6.players.iter().all(|p| p.hand.len() == 5));
    }

    #[test]
    fn two_player_empty_hand_forces_challenge() {
        let mut engine = LiarsDeckEngine::new(mk_players(2), RevolverMode::Fast4, GunRule::Individual);
        let first_id = engine.players[engine.turn_idx].device_id.clone();
        engine
            .handle_action(&first_id, GameAction::LiarsPlayCards { card_indices: vec![0, 1, 2] })
            .unwrap();
        let second_id = engine.players[engine.turn_idx].device_id.clone();
        engine
            .handle_action(&second_id, GameAction::LiarsPlayCards { card_indices: vec![0] })
            .unwrap();
        engine
            .handle_action(&first_id, GameAction::LiarsPlayCards { card_indices: vec![0, 1] })
            .unwrap();
        assert!(engine.is_must_challenge());
        assert!(engine
            .handle_action(&second_id, GameAction::LiarsPlayCards { card_indices: vec![0] })
            .is_err());
        engine
            .handle_action(&second_id, GameAction::LiarsChallenge)
            .unwrap();
        assert_eq!(engine.stage(), LiarsStage::Reveal);
    }

    #[test]
    fn full_match_completes_within_revolver_chambers() {
        for rule in [GunRule::Individual, GunRule::SharedTable] {
            let mut engine = LiarsDeckEngine::new(mk_players(3), RevolverMode::Fast4, rule);
            let mut loops = 0;
            while !engine.is_finished() && loops < 30 {
                loops += 1;
                let cur = engine.players[engine.turn_idx].device_id.clone();
                engine
                    .handle_action(&cur, GameAction::LiarsPlayCards { card_indices: vec![0] })
                    .unwrap();
                let challenger = engine.players[engine.turn_idx].device_id.clone();
                engine
                    .handle_action(&challenger, GameAction::LiarsChallenge)
                    .unwrap();
                let seq = engine.event_seq();
                assert!(engine.auto_advance_if_seq(seq));
                assert_eq!(engine.stage(), LiarsStage::Revolver);
                let victim = engine.players[engine.turn_idx].device_id.clone();
                engine
                    .handle_action(&victim, GameAction::LiarsPullTrigger)
                    .unwrap();
                if engine.stage() == LiarsStage::ShotResult {
                    let seq2 = engine.event_seq();
                    assert!(engine.auto_advance_if_seq(seq2));
                }
            }
            assert!(engine.is_finished());
            if rule == GunRule::SharedTable {
                // With 3 players & 4-chamber shared gun, 2 eliminations take at most 8 trigger pulls.
                assert!(loops <= 8);
            }
        }
    }
}
