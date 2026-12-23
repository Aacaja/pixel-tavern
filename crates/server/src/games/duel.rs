use protocol::*;
use rand::Rng;

pub struct Duel {
    state: DuelView,
    pending: [Option<Move>; 2],
}

fn damage(hero: Hero, a: Move, b: Move) -> u8 {
    use Move::*;
    match (a, b) {
        (Strike, Charge) => 2,
        (Heavy, Heavy) => 0,
        (Heavy, Strike) => 3,
        (Heavy, Guard) if hero == Hero::Assassin => 6,
        (Heavy, _) => 4,
        _ => 0,
    }
}

impl Duel {
    pub fn new(players: Vec<EnginePlayer>) -> Self {
        let practice = players.len() == 1;
        let mut it = players.into_iter();
        let mut fighter = || {
            let (device_id, name) = it
                .next()
                .map(|p| (p.device_id, p.name))
                .unwrap_or_else(|| (String::new(), "酒馆陪练".into()));
            Fighter {
                device_id,
                name,
                hero: None,
                hp: 6,
                energy: 2,
                progress: 0,
                online: true,
                locked: false,
            }
        };
        let mut pair = [fighter(), fighter()];
        if practice {
            pair[1].hero = Some(Hero::ALL[rand::thread_rng().gen_range(0..4)]);
            pair[1].locked = true;
        }
        Self {
            state: DuelView {
                match_id: rand::random(),
                practice,
                players: pair,
                round: 0,
                own_move: None,
                last: None,
                result: None,
                log: vec![],
            },
            pending: [None; 2],
        }
    }

    fn index(&self, id: &str) -> Option<usize> {
        self.state
            .players
            .iter()
            .take(if self.state.practice { 1 } else { 2 })
            .position(|p| p.device_id == id)
    }

    fn log(&mut self, kind: LogKind, text: String) {
        let seq = self.state.log.len() as u64;
        self.state.log.push(LogEntry { seq, kind, text });
    }

    // Pick the bot's move before a human can submit, based exclusively on public information.
    fn begin(&mut self) {
        self.state.round += 1;
        self.pending = [None; 2];
        for p in &mut self.state.players {
            p.locked = false;
        }
        if self.state.practice {
            use Move::*;
            let [human, bot] = &self.state.players;
            let e = bot.energy;
            let cap = bot.hero.map(Hero::cap).unwrap_or(3);
            let hero = bot.hero.unwrap_or(Hero::Sword);
            let last_bot_move = self.state.last.as_ref().map(|c| c.moves[1]);

            let mut weighted: Vec<(Move, u32)> = Vec::new();
            // Charge only makes sense below energy cap (avoid wasting full-energy turns).
            if e < cap {
                let w = if e == 0 {
                    5
                } else if e == 2 && human.hp > 2 {
                    3
                } else {
                    2
                };
                weighted.push((Charge, w));
            }
            // Guard blocks human Strike (especially valuable for Knight or when human can Strike).
            if human.energy > 0 {
                let mut w = if human.energy < 3 { 3 } else { 1 };
                if hero == Hero::Knight && human.energy < 3 {
                    w += 2;
                }
                weighted.push((Guard, w));
            } else if e == 0 {
                // Tiny mixup when both are at 0 energy so bot isn't 100% deterministic.
                weighted.push((Guard, 1));
            }
            // Strike threatens Charge & finishes low-HP opponents.
            if e >= 1 {
                let mut w = 3;
                if human.energy == 0 || human.hp <= 2 {
                    w += 3;
                }
                if hero == Hero::Sword {
                    w += 1;
                }
                weighted.push((Strike, w));
            }
            // Heavy is strong at 3+ energy, but shouldn't drown out all mind-games.
            if e >= 3 {
                let mut w = 4;
                if hero == Hero::Assassin && human.energy > 0 && human.energy < 3 {
                    w += 2;
                }
                if human.hp <= 4 {
                    w += 2;
                }
                weighted.push((Heavy, w));
            }

            // Soft anti-repetition: halve weight of repeating the exact same move back-to-back
            // when multiple tactical options exist (keeps mind-games lively and unpredictable!).
            if let Some(prev) = last_bot_move {
                if weighted.len() > 1 {
                    for (mv, w) in &mut weighted {
                        if *mv == prev {
                            *w = (*w / 2).max(1);
                        }
                    }
                }
            }

            let total: u32 = weighted.iter().map(|(_, w)| *w).sum();
            let mut roll = rand::thread_rng().gen_range(0..total);
            let mut chosen = weighted[0].0;
            for (mv, w) in weighted {
                if roll < w {
                    chosen = mv;
                    break;
                }
                roll -= w;
            }
            self.pending[1] = Some(chosen);
            self.state.players[1].locked = true;
        }
    }

    fn settle(&mut self, moves: [Move; 2]) {
        use Move::*;
        let round = self.state.round;
        let damage: [u8; 2] = std::array::from_fn(|i| {
            damage(self.state.players[i].hero.unwrap(), moves[i], moves[1 - i])
        });
        let mut passive = [false; 2];
        for (i, p) in self.state.players.iter_mut().enumerate() {
            let (a, b) = (moves[i], moves[1 - i]);
            let hero = p.hero.unwrap();
            p.hp = p.hp.saturating_sub(damage[1 - i]);
            p.energy = p.energy - a.cost() + u8::from(a == Charge);
            if (hero == Hero::Sword && damage[i] > 0)
                || (hero == Hero::Traveler && a == b && a != Charge)
            {
                p.progress += 1;
            }
            if p.progress == 2 || (hero == Hero::Knight && a == Guard && b == Strike) {
                p.progress = 0;
                passive[i] = true;
                p.energy += 1;
            }
            if hero == Hero::Assassin && a == Heavy && b == Guard {
                passive[i] = true;
            }
            p.energy = p.energy.min(hero.cap());
            p.locked = false;
        }
        self.pending = [None; 2];
        self.state.last = Some(Clash {
            round,
            moves,
            damage,
            passive,
        });
        let effect = if damage[0] > 0 {
            format!("右侧 -{}", damage[0])
        } else if damage[1] > 0 {
            format!("左侧 -{}", damage[1])
        } else if moves[0] == moves[1] && moves[0].cost() > 0 {
            "相互抵消".into()
        } else if moves.contains(&Strike) && moves.contains(&Guard) {
            "格挡".into()
        } else {
            "无伤".into()
        };
        self.log(
            LogKind::Play,
            format!(
                "{round:02}  {} / {} · {effect}",
                moves[0].name(),
                moves[1].name()
            ),
        );
        for i in 0..2 {
            if passive[i] {
                let p = &self.state.players[i];
                let label = match p.hero.unwrap() {
                    Hero::Sword => "剑意",
                    Hero::Assassin => "背刺",
                    Hero::Knight => "坚守",
                    Hero::Traveler => "共鸣",
                };
                self.log(LogKind::VerdictGood, format!("{} 触发{label}", p.name));
            }
        }
        let [a, b] = &self.state.players;
        if a.hp == 0 || b.hp == 0 || round == ROUND_LIMIT {
            let reason = if a.hp == 0 || b.hp == 0 {
                "击倒"
            } else {
                "血量裁决"
            };
            let result = if a.hp == b.hp {
                "同血 · 平局".to_string()
            } else {
                format!(
                    "{} 获胜 · {reason}",
                    if a.hp > b.hp { &a.name } else { &b.name }
                )
            };
            self.log(LogKind::Win, result.clone());
            self.state.result = Some(result);
        } else {
            self.begin();
        }
    }
}

impl GameEngine for Duel {
    fn mode(&self) -> GameMode {
        GameMode::Duel
    }

    fn handle_action(&mut self, id: &str, action: GameAction) -> Result<ActionOutcome, String> {
        let i = self.index(id).ok_or("观战席不能操作")?;
        if self.is_finished() {
            return Err("本局已结束".into());
        }
        let p = &mut self.state.players[i];
        if p.locked {
            return Err("已锁定，请等待对方".into());
        }
        match action {
            GameAction::DuelPick { match_id, hero }
                if match_id == self.state.match_id && self.state.round == 0 =>
            {
                p.hero = Some(hero);
                p.locked = true;
                if self.state.players.iter().all(|p| p.hero.is_some()) {
                    self.log(LogKind::System, "双方亮相 · 左侧 / 右侧".into());
                    self.begin()
                }
            }
            GameAction::DuelMove {
                match_id,
                round,
                choice,
            } if match_id == self.state.match_id && round > 0 && round == self.state.round => {
                if p.energy < choice.cost() {
                    return Err("能量不足".into());
                }
                self.pending[i] = Some(choice);
                p.locked = true;
                if let [Some(a), Some(b)] = self.pending {
                    self.settle([a, b]);
                }
            }
            _ => return Err("当前阶段不能使用该操作".into()),
        }
        Ok(ActionOutcome {
            match_finished: self.is_finished(),
            ..Default::default()
        })
    }

    fn set_player_online(&mut self, id: &str, online: bool) {
        if let Some(i) = self.index(id) {
            self.state.players[i].online = online;
        }
    }

    fn update_player_profile(&mut self, id: &str, name: String, _: u8, _: String) {
        if let Some(i) = self.index(id) {
            self.state.players[i].name = name;
        }
    }

    fn view_for(&self, id: &str) -> GameView {
        let mut v = self.state.clone();
        let me = self.index(id);
        if v.round == 0 {
            for (i, p) in v.players.iter_mut().enumerate() {
                if Some(i) != me {
                    p.hero = None;
                }
            }
        }
        v.own_move = me.and_then(|i| self.pending[i]);
        GameView::Duel(v)
    }

    fn is_finished(&self) -> bool {
        self.state.result.is_some()
    }
}

#[cfg(test)]
mod tests;
