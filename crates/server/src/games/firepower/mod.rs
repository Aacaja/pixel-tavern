//! A table has one shared night simulation. During the day only the owner can see
//! offers, storage, or rewards. A rejected command never partially spends resources.
mod data;
mod inventory;
mod shop;
mod sim;
#[cfg(test)]
mod tests;

use protocol::{
    ActionOutcome, EnginePlayer, FirepowerView, FpAction, FpBattleFrame, FpItem, FpPersonal,
    FpRank, FpSeatView, FpStage, GameAction, GameEngine, GameMode, GameView, FP_WALL_MAX_HP,
};
use rand::{rngs::StdRng, seq::SliceRandom, Rng, SeedableRng};
use sim::BattleSim;
use std::time::Duration;

#[derive(Clone)]
struct Player {
    id: String,
    seat: FpSeatView,
    personal: FpPersonal,
    day: u8,
    serial: u32,
    rng: StdRng,
    altars: [u8; 2],
    contracts: Vec<&'static str>,
    stops: [u8; 5],
    recent: Vec<String>,
    stock_shop: String,
    forged: bool,
    scrap: u8,
}

impl Player {
    fn new(idx: u8, p: EnginePlayer, mut rng: StdRng) -> Self {
        let mut contracts = vec!["F01", "F02", "F03"];
        contracts.shuffle(&mut rng);
        let mut player = Self {
            id: p.device_id,
            seat: FpSeatView {
                seat_idx: idx,
                name: p.name,
                avatar: p.avatar,
                online: p.online,
                deck: vec![FpItem {
                    id: 1,
                    code: "B01".into(),
                    sale: 2,
                    ..Default::default()
                }],
                ..Default::default()
            },
            personal: FpPersonal::default(),
            day: 1,
            serial: 1,
            altars: [rng.gen_range(4..=6), rng.gen_range(8..=10)],
            contracts,
            stops: [1, 2, 3, 4, 5],
            rng,
            recent: vec![],
            stock_shop: String::new(),
            forged: false,
            scrap: 0,
        };
        player.begin_day(1);
        player
    }
    fn skill(&self, code: &str) -> Option<u8> {
        self.seat
            .skills
            .iter()
            .find(|s| s.code == code)
            .map(|s| s.rank)
    }

    fn public_seat(&self) -> FpSeatView {
        let mut seat = self.seat.clone();
        sim::preview_ultimates(&mut seat);
        seat
    }
    fn prep(&mut self, action: FpAction) -> Result<(), String> {
        if self.seat.ready && !matches!(action, FpAction::Ready { ready: false }) {
            return Err("先取消准备".into());
        }
        match action {
            FpAction::Visit { index } => self.visit(index)?,
            FpAction::Reroll => self.reroll()?,
            FpAction::Buy {
                id,
                bag,
                slot,
                target,
            } => self.buy(id, bag, slot, target)?,
            FpAction::Move { id, bag, slot } => self.move_item(id, bag, slot)?,
            FpAction::Apply { id, target } => self.combine(id, target, self.day)?,
            FpAction::Sell { id } => {
                let (item, _) = self.take(id)?;
                self.seat.gold += item.sale;
            }
            FpAction::Next if self.seat.stop <= 5 => {
                self.seat.stop += 1;
                self.routes(self.day);
            }
            FpAction::Ready { ready } if self.seat.stop == 6 => {
                if ready && !self.personal.tray.is_empty() {
                    return Err("战利品托盘还有物品".into());
                }
                self.seat.ready = ready;
            }
            _ => return Err("请先完成今天的行程".into()),
        }
        if !self.seat.deck.iter().any(|b| data::gun(&b.code)) {
            return Err("至少保留一把读条武器".into());
        }
        self.refresh_targets();
        Ok(())
    }
}

pub struct FirepowerEngine {
    starter: usize,
    advanced: bool,
    players: Vec<Player>,
    day: u8,
    seed: u64,
    stage: FpStage,
    wall: i32,
    sim: Option<BattleSim>,
    ranges: [Option<BattleSim>; 4],
    practice_frames: Vec<(String, FpBattleFrame)>,
    report: Option<FpBattleFrame>,
    repaired: i32,
    lost: i32,
    sequence: u64,
}
impl FirepowerEngine {
    pub fn new(participants: Vec<EnginePlayer>, starter: usize) -> Self {
        Self {
            starter,
            ..Self::new_with_seed(participants, rand::random())
        }
    }
    pub fn new_with_seed(participants: Vec<EnginePlayer>, seed: u64) -> Self {
        let mut rng = StdRng::seed_from_u64(seed);
        let players = participants
            .into_iter()
            .take(4)
            .enumerate()
            .map(|(i, p)| Player::new(i as u8, p, StdRng::from_rng(&mut rng).unwrap()))
            .collect();
        Self {
            players,
            starter: 0,
            advanced: false,
            day: 1,
            seed,
            stage: FpStage::Prep,
            wall: FP_WALL_MAX_HP,
            sim: None,
            ranges: Default::default(),
            practice_frames: vec![],
            report: None,
            repaired: 0,
            lost: 0,
            sequence: 0,
        }
    }
    fn index(&self, id: &str) -> Option<usize> {
        self.players.iter().position(|p| p.id == id)
    }
    fn can_set_difficulty(&self, i: usize) -> bool {
        let starter = self
            .players
            .get(self.starter)
            .filter(|p| p.seat.online)
            .map(|_| self.starter)
            .or_else(|| self.players.iter().position(|p| p.seat.online));
        self.day == 1
            && self.stage == FpStage::Prep
            && starter == Some(i)
            && self.ranges[i].is_none()
            && !self.players.iter().any(|p| p.seat.ready)
    }

    fn seats(&self) -> Vec<FpSeatView> {
        self.players.iter().map(Player::public_seat).collect()
    }

    // Disconnected friends retain their builds. They neither block the table nor
    // get an AI shopping for them. The composition is frozen until daybreak.
    fn advance_if_ready(&mut self) -> bool {
        if !self.players.iter().any(|p| p.seat.online)
            || self.players.iter().any(|p| p.seat.online && !p.seat.ready)
        {
            return false;
        }
        match self.stage {
            FpStage::Prep => {
                self.sim = Some(BattleSim::for_night(
                    self.day,
                    self.wall,
                    &self.seats(),
                    self.seed,
                    self.advanced,
                ));
                self.stage = FpStage::Battle;
                for p in &mut self.players {
                    p.seat.ready = false;
                    p.personal.reward.clear()
                }
            }
            FpStage::Report => {
                self.day += 1;
                self.stage = FpStage::Prep;
                self.report = None;
                self.lost = 0;
                self.repaired = 0;
                for p in &mut self.players {
                    p.begin_day(self.day)
                }
            }
            _ => return false,
        }
        self.sequence += 1;
        true
    }

    fn finish_night(&mut self, mut frame: FpBattleFrame, elite: Option<u8>) {
        self.lost = self.wall - frame.wall;
        self.wall = frame.wall;
        self.repaired = 0;
        for (p, t) in self.players.iter_mut().zip(&frame.turrets) {
            p.seat.damage += t.damage;
            p.seat.ready = false;
        }
        self.stage = if self.wall == 0 || self.day == 12 {
            FpStage::Finished
        } else {
            FpStage::Report
        };
        if self.wall > 0 {
            for p in &mut self.players {
                self.repaired += p.after_night(self.day);
                if let Some(kind) = elite {
                    let code = data::legacy(kind);
                    let q = if self.day == 3 { 1 } else { 2 };
                    if let Ok(rank) = p.learn(code, q, self.day) {
                        p.personal.reward.push(FpRank {
                            code: code.into(),
                            rank,
                        })
                    } else {
                        p.seat.gold += 2;
                    }
                    let loot = data::quality(self.day, &mut p.rng);
                    p.gift(self.day, loot);
                }
            }
            self.repaired = self.repaired.min(self.lost);
            self.wall += self.repaired;
        }
        frame.fx.clear();
        frame.enemies.clear();
        self.report = Some(frame);
        self.sequence += 1;
    }
}

impl GameEngine for FirepowerEngine {
    fn mode(&self) -> GameMode {
        GameMode::Firepower
    }
    fn handle_action(&mut self, id: &str, action: GameAction) -> Result<ActionOutcome, String> {
        let i = self.index(id).ok_or("观战中")?;
        let GameAction::Firepower(action) = action else {
            return Err("无效操作".into());
        };
        if let FpAction::Difficulty { advanced } = action {
            if !self.can_set_difficulty(i) {
                return Err("仅开局者可在首日全员未就绪时调整难度".into());
            }
            self.advanced = advanced;
            self.sequence += 1;
            return Ok(ActionOutcome::default());
        }
        if let FpAction::Practice { active } = action {
            if self.stage != FpStage::Prep || self.players[i].seat.ready {
                return Err("仅整备时可以试射".into());
            }
            self.ranges[i] = active.then(|| {
                let mut seat = self.players[i].seat.clone();
                seat.seat_idx = 0;
                BattleSim::new(0, self.wall, &[seat], self.seed)
            });
            return Ok(ActionOutcome::default());
        }
        if self.ranges[i].is_some() {
            return Err("请先结束试射".into());
        }
        match self.stage {
            FpStage::Prep => {
                let mut next = self.players[i].clone();
                next.prep(action)?;
                self.players[i] = next;
            }
            FpStage::Battle => {
                let FpAction::Focus { id } = action else {
                    return Err("战斗中无法整备".into());
                };
                if let Some(sim) = &mut self.sim {
                    sim.focus(i as u8, id)
                }
            }
            FpStage::Report if matches!(action, FpAction::Continue) => {
                self.players[i].seat.ready = true
            }
            _ => return Err("本夜已结算".into()),
        }
        self.sequence += 1;
        self.advance_if_ready();
        Ok(ActionOutcome::default())
    }
    fn set_player_online(&mut self, id: &str, online: bool) {
        if let Some(i) = self.index(id) {
            self.players[i].seat.online = online;
            if !online {
                self.ranges[i] = None;
                if let Some(sim) = &mut self.sim {
                    sim.aim(i as u8, false, 0., 0.)
                }
            }
        }
    }
    fn update_player_profile(&mut self, id: &str, name: String, avatar: u8, _: String) {
        if let Some(i) = self.index(id) {
            self.players[i].seat.name = name;
            self.players[i].seat.avatar = avatar;
        }
    }
    fn view_for(&self, id: &str) -> GameView {
        let me = self.index(id);
        if let Some(i) = me.filter(|&i| self.ranges[i].is_some()) {
            let mut seat = self.players[i].public_seat();
            seat.seat_idx = 0;
            return GameView::Firepower(FirepowerView {
                stage: FpStage::Practice,
                advanced: self.advanced,
                day: self.day,
                wall: self.wall,
                me: Some(0),
                seats: vec![seat],
                wave: vec![0; 9],
                ..Default::default()
            });
        }
        GameView::Firepower(FirepowerView {
            stage: self.stage.clone(),
            day: self.day,
            wall: self.wall,
            me: me.map(|i| i as u8),
            seats: self.seats(),
            personal: me.map(|i| self.players[i].personal.clone()),
            advanced: self.advanced,
            can_set_difficulty: me.is_some_and(|i| self.can_set_difficulty(i)),
            wave: data::wave(self.day, self.seed, self.advanced).to_vec(),
            wave_hp: data::wave_hp(self.day, self.players.len(), self.advanced).to_vec(),
            elite: data::elite(self.day, self.seed),
            report: self.report.clone(),
            lost: self.lost,
            repaired: self.repaired,
            won: self.is_finished() && self.wall > 0,
        })
    }
    fn is_finished(&self) -> bool {
        self.stage == FpStage::Finished
    }
    fn event_seq(&self) -> u64 {
        self.sequence
    }
    fn realtime_tick_interval(&self) -> Option<Duration> {
        (!self.is_finished()).then_some(Duration::from_millis(50))
    }
    fn handle_aim(&mut self, id: &str, active: bool, x: f32, y: f32) {
        if let Some(i) = self.index(id) {
            if let Some(sim) = &mut self.ranges[i] {
                sim.aim(0, true, x, y)
            }
            if let Some(sim) = &mut self.sim {
                sim.aim(i as u8, active, x, y)
            }
        }
    }
    fn take_practice_frames(&mut self) -> Vec<(String, FpBattleFrame)> {
        std::mem::take(&mut self.practice_frames)
    }
    fn tick_realtime(&mut self, _: f32) -> (bool, Option<FpBattleFrame>, Option<ActionOutcome>) {
        let Some(sim) = &mut self.sim else {
            let mut ended = false;
            for (slot, player) in self.ranges.iter_mut().zip(&self.players) {
                if let Some(range) = slot {
                    let frame = range.step();
                    if frame.done {
                        *slot = None;
                        ended = true
                    } else {
                        self.practice_frames.push((player.id.clone(), frame))
                    }
                }
            }
            return (self.advance_if_ready() || ended, None, None);
        };
        let frame = sim.step();
        if !frame.done {
            return (false, Some(frame), None);
        }
        let elite = sim.elite_killed();
        self.sim = None;
        self.finish_night(frame.clone(), elite);
        let outcome = self.is_finished().then(|| ActionOutcome {
            match_finished: true,
            ..Default::default()
        });
        (true, Some(frame), outcome)
    }
}
