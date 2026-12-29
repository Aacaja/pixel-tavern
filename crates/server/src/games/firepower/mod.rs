//! A table has one shared night simulation. During the day only the owner can see
//! offers, storage, or rewards. A rejected command never partially spends resources.
mod data;
mod events;
mod inventory;
mod shop;
mod sim;
#[cfg(test)]
mod tests;

use protocol::{
    ActionOutcome, EnginePlayer, FirepowerView, FpAction, FpBattleFrame, FpPersonal,
    FpSeatView, FpStage, GameAction, GameEngine, GameMode, GameView, FP_WALL_MAX_HP,
};
use rand::{rngs::StdRng, SeedableRng};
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
    seen: Vec<String>,
    mini_shown: bool,
    special_shown: bool,
    reserved: Option<String>,
    enchant_stop: u8,
    repair: i32,
}

impl Player {
    fn new(idx: u8, p: EnginePlayer, rng: StdRng) -> Self {
        let mut player = Self {
            id: p.device_id,
            seat: FpSeatView {
                seat_idx: idx,
                name: p.name,
                avatar: p.avatar,
                online: p.online,
                ..Default::default()
            },
            personal: FpPersonal::default(),
            day: 1,
            serial: 0,
            seen: vec![], mini_shown:false, special_shown:false, reserved:None, enchant_stop:0, repair:0, rng,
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
        sim::preview_combat_stats(&mut seat);
        seat
    }
    fn prep(&mut self, action: FpAction) -> Result<(), String> {
        if self.seat.ready && !matches!(action, FpAction::Ready { ready: false }) {
            return Err("先取消准备".into());
        }
        if self.personal.event_source.is_some() && !matches!(action,FpAction::Event{..}|FpAction::Next){
            return Err("请先完成改造或离开".into());
        }
        if !self.seat.choices.is_empty() {
            let FpAction::Event{choice,..}=action else {return Err("请先选择技能".into())};
            let pick=self.seat.choices.get(choice as usize).cloned().ok_or("请选择一项技能")?;
            self.seat.skills.push(pick);
            self.seat.choices.clear();
            self.draft();
            if self.seat.choices.is_empty(){self.routes(self.day);}
            return Ok(());
        }
        match action {
            FpAction::Event{choice,target}=>self.resolve_event(choice,target)?,
            FpAction::Visit { index } => self.visit(index)?,
            FpAction::Reroll => self.reroll()?,
            FpAction::TradeIn { id, slot, sell } => self.trade_in(id,slot,sell)?,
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
        self.refresh_targets();
        self.refresh_event();
        Ok(())
    }
}

pub struct FirepowerEngine {
    ascension: u8,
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
    pub fn new(participants: Vec<EnginePlayer>, ascension: u8) -> Self {
        Self {
            ascension,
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
            ascension: 0,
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
                for p in &mut self.players {
                    self.wall=(self.wall+std::mem::take(&mut p.repair)).min(FP_WALL_MAX_HP);
                }
                self.ranges.iter_mut().for_each(|range| *range = None);
                self.practice_frames.clear();
                self.sim = Some(BattleSim::at_level(
                    self.day,
                    self.wall,
                    &self.seats(),
                    self.seed,
                    self.ascension,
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
                    p.begin_day(self.day);
                    let tax=u16::from(self.ascension>=2)+u16::from(self.ascension>=7);
                    p.seat.gold=p.seat.gold.saturating_sub(tax);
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
            for (idx,p) in self.players.iter_mut().enumerate() {
                let turret=&frame.turrets[idx];
                if (p.personal.order=="直击" && turret.hits>=30) || (p.personal.order=="加速" && turret.hastes>=10) {
                    p.seat.gold+=8;
                }
                if p.seat.hunt && frame.hunts.get(idx)==Some(&true) {
                    p.reward_building("旧城遗产",2);
                }
                p.seat.hunt=false;
                self.repaired += p.after_night(self.day);
                if elite.is_some() {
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
        if matches!(action, FpAction::Difficulty { .. }) {
            return Err("仅可在开局前选择进阶".into());
        }
        if let FpAction::Range { group, armor } = action {
            let sim = self.ranges[i].as_mut().ok_or("请先进入试射")?;
            let mut seat = self.players[i].seat.clone();
            seat.seat_idx = 0;
            *sim = BattleSim::new(0, self.wall, &[seat], self.seed);
            sim.practice_targets(group, armor);
            return Ok(ActionOutcome::default());
        }
        if let FpAction::Practice { active } = action {
            if self.stage != FpStage::Prep
                || self.players[i].seat.deck.is_empty()
            {
                return Err("仅整备时可以试射".into());
            }
            self.ranges[i] = active.then(|| {
                let mut seat = self.players[i].seat.clone();
                seat.seat_idx = 0;
                let mut sim = BattleSim::new(0, self.wall, &[seat], self.seed);
                sim.practice_targets(false, 0);
                sim
            });
            return Ok(ActionOutcome::default());
        }
        if let Some(sim) = &mut self.ranges[i] {
            if let FpAction::Focus { id } = action {
                sim.focus(0,id);
                return Ok(ActionOutcome::default());
            }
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
                advanced: self.ascension > 0,
                ascension: self.ascension,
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
            armor:data::armor(self.day,self.seed).to_vec(),
            alternate: data::alternate(self.day,self.seed),
            forecast: [(4,5),(7,6),(10,7),(12,8)].into_iter()
                .find(|(day,_)| *day >= self.day)
                .map(|(day,kind)| (day,kind,data::alternate(day,self.seed))),
            wall:(self.wall+self.players.iter().map(|p|p.repair).sum::<i32>()).min(FP_WALL_MAX_HP),
            me: me.map(|i| i as u8),
            seats: self.seats(),
            personal: me.map(|i|{
                let player=&self.players[i];
                let mut personal=player.personal.clone();
                if self.stage==FpStage::Prep{personal.previews=player.previews();}
                personal
            }),
            advanced: self.ascension > 0,
            ascension: self.ascension,
            can_set_difficulty: false,
            wave: {
                let mut wave=data::encounter(self.day,self.seed,self.ascension);
                if self.stage!=FpStage::Report {wave[4]+=self.players.iter().filter(|p|p.seat.hunt).count() as u8;}
                wave.to_vec()
            },
            wave_hp: data::level_hp(self.day, self.players.len(), self.ascension).to_vec(),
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
                sim.aim(0, active, x, y)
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
            stat_deltas: self
                .players
                .iter()
                .filter(|_| self.wall > 0)
                .map(|p| protocol::StatDelta {
                    device_id: p.id.clone(),
                    firepower_clear: Some(self.ascension),
                    ..Default::default()
                })
                .collect(),
        });
        (true, Some(frame), outcome)
    }
}
