//! Resolve contact, secondary damage and shared reactions without recursively
//! invoking another weapon. Generated shots always go through a queue.
use super::*;

impl BattleSim {
    pub(super) fn freeze(&mut self, u: usize, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        if !m.live() {
            return;
        }
        let end = self.tick + duration;
        if m.boss() {
            m.slow_by(30, end);
            return;
        }
        // Simultaneous freezes use the longest duration. Later applications
        // cannot refresh an active freeze or skip the one-second immunity.
        if m.frozen_at == self.tick {
            m.freeze = m.freeze.max(end);
            return;
        }
        if m.freeze + 20 > self.tick {
            return;
        }
        m.freeze = end;
        m.frozen_at=self.tick;
        m.shatter=self.players[u].skills.has("K18").then_some((u,m.hp));
        self.ice_worm(u);
        self.players[u].event(Event::Freeze, self.tick);
        self.fx_at(u, 38, 1, i, 0, false);
    }

    fn ice_worm(&mut self, u: usize) {
        let deck = &mut self.players[u].deck;
        for i in 0..deck.len() {
            let a = deck[i].spec;
            if a.id != 75 {
                continue;
            }
            deck[i].last = self.tick;
            for j in [a.left, a.right].into_iter().flatten() {
                let b = &mut deck[j].spec;
                if b.poison > 0 || b.enchant == 2 {
                    b.extra_poison += 2 * a.q;
                }
            }
        }
    }

    pub(super) fn wet(&mut self, u: usize, i: usize, duration: i32) {
        self.mobs[i].wet = self.mobs[i].wet.max(self.tick + duration);
        self.ice_worm(u);
        let p=&mut self.players[u];
        p.wet_count+=1;
        if p.skills.has("K15") && p.wet_count%5==0 {
            let targets:Vec<_>=self.alive.iter().copied().filter(|&k|self.mobs[k].live()&&self.mobs[k].wet>self.tick).take(2).collect();
            for k in targets{self.freeze(u,k,20);}
        }
    }

    fn toxin(&mut self,u:usize,i:usize,amount:i32){
        if amount<=0{return;}
        let double=self.players[u].skills.has("K14")&&self.alive.iter().filter(|&&k|self.mobs[k].live()).count()==1;
        self.mobs[i].poison[u]=(self.mobs[i].poison[u]+amount*if double{2}else{1}).min(10_000_000);
    }
    fn elements(&mut self,u:usize,i:usize,a:Stats,primary:bool){
        match a.enchant{
            6=>{self.wet(u,i,a.wet);self.mobs[i].slow_by(20,self.tick+20);}
            7=>{self.oil(u,i,a.oil);self.mobs[i].slow_by(20,self.tick+20);}
            _=>()
        }
        let convert=self.players[u].skills.has("K17");
        let poison=if a.poison>0 && (primary||a.enchant==2){a.poison+self.players[u].poison}else{0};
        let fire=if a.fire>0 && (primary||a.enchant==1){a.fire+self.players[u].fire}else{0};
        self.toxin(u,i,poison+if convert{fire}else{0});
        let amount=fire+if convert{poison}else{0};
        if amount>0 {self.ignite(u,i,a,amount);}
    }
    pub(super) fn apply_elements(&mut self, u: usize, i: usize, a: Stats) {
        self.elements(u,i,a,true);
        if a.effect_damage > 0 && self.mobs[i].live() {
            self.hurt(u, a.id, i, a.effect_damage, 1, false);
        }
    }

    pub(super) fn tick_zones(&mut self) {
        for index in 0..self.zones.len() {
            let zone = &self.zones[index];
            let age = self.tick - zone.created;
            if age == 0 || age % 10 != 0 {
                continue;
            }
            let u = zone.owner;
            let a = self.players[u].firing_stats(zone.card);
            let targets: Vec<_> = self
                .alive
                .iter()
                .copied()
                .filter(|&j| {
                    let m = &self.mobs[j];
                    m.live() && (m.x - zone.x).hypot(m.y - zone.y) <= zone.radius
                })
                .collect();
            for j in targets {
                self.apply_elements(u, j, a);
            }
        }
        self.zones.retain(|z| self.tick - z.created < 60);
    }

    fn oil(&mut self, _u: usize, i: usize, duration: i32) {
        let m = &mut self.mobs[i];
        let n = 20;
        m.viscosity = if m.oil > self.tick {
            m.viscosity.max(n)
        } else {
            n
        };
        m.oil = m.oil.max(self.tick + duration);
    }

    fn ignite(&mut self, u: usize, i: usize, a: Stats,amount:i32) {
        self.mobs[i].ignite(u, amount);
        let p = &mut self.players[u];
        p.event(Event::Ignite, self.tick);
        if self.mobs[i].oil <= self.tick {
            return;
        }
        self.mobs[i].oil = 0;
        let explosion = 12;
        p.event(Event::Explosion, self.tick);
        for j in 0..p.deck.len() {
            if p.deck[j].spec.id == 30 {
                p.deck[j].spec.fire += p.deck[j].spec.q + 1;
                p.buff(j, false, 20, self.tick);
            }
        }
        p.reactions += 1;
        for c in &mut p.deck {
            if c.spec.id == 35 {
                c.queue(self.tick + 1, Proc::Fire(Some(i)));
            }
        }
        let spread=p.skills.has("K13");
        self.fx_at(u,a.id,2,i,0,false);
        for j in self.near(i,1.){
            self.hurt(u,a.id,j,explosion,1,false);
            if spread && !self.mobs[j].live(){
                let layers=self.mobs[j].fire.iter().sum();
                for k in self.near(j,2.75){self.mobs[k].ignite(u,layers);}
            }
        }
    }

    /// Count a direct hit, including bounces, exactly once. Indirect damage never
    /// traverses this path. The next-tick queue breaks trigger cycles.
    fn record_hit(&mut self, u: usize, source: Option<usize>, crit: bool) {
        let p = &mut self.players[u];
        p.hits += 1;
        p.event(Event::Hit, self.tick);
        if crit {
            p.crits += 1;
            p.event(Event::Crit, self.tick)
        }
        let firework = source.is_some_and(|i| p.deck[i].spec.id == 43);
        for (j, c) in p.deck.iter_mut().enumerate() {
            if Some(j) == source {
                continue;
            }
            match c.spec.id {
                8 => {
                    c.counter += 1;
                    if c.counter >= if c.spec.q == 2 { 12 } else { 8 } {
                        c.counter = 0;
                        c.queue(self.tick + 1, Proc::Fire(None));
                    }
                }
                43 if crit && !firework => c.queue(self.tick + 1, Proc::Fire(None)),
                _ => (),
            }
        }
    }

    /// Return the unamplified, non-critical main damage for splash and conduction.
    fn direct(&mut self, s: Shot, i: usize, crit: bool, primary: bool) -> i32 {
        let Shot {
            u,
            spec: a,
            card,
            round,
            ..
        } = s;
        let p = &mut self.players[u];
        let source = &mut p.deck[card];
        let first = round > source.first_hit;
        source.first_hit = source.first_hit.max(round);
        let m = &self.mobs[i];
        let protected = m
            .guard
            .is_some_and(|j| self.mobs[j].live() && self.mobs[j].freeze <= self.tick);
        let wet = m.wet > self.tick;
        let base = a.damage + p.bonus;
        let mut damage = base;
        if first {
            damage += a.opening
        }
        let poison = m.poison.iter().sum::<i32>();
        if a.poisoned > 0 && poison > 0 {
            damage += a.poisoned + poison.min(a.poisoned * 2);
        }
        let mut multiplier = if a.id == 40 { (a.q * 5) as f32 } else { 1. };
        if p.skills.has("K01")&&p.deck.iter().filter(|c|c.spec.weapon()).count()==1{multiplier*=2.;}
        if p.skills.has("K08")&&a.base_cd>=80{multiplier*=1.+a.base_cd as f32*0.01;}
        if crit {multiplier*=2.+if p.skills.has("K10"){(a.crit+p.crit-100).max(0) as f32*0.02}else{0.};}
        if a.id==54 && m.x<=3.{multiplier*=2.;}
        if !primary && a.pierce>1{multiplier*=1.5;}
        if wet {
            multiplier *= 1.1
        }
        if protected {
            multiplier*=0.6;
        }
        let piercing=p.skills.has("K11");
        if piercing && m.armor==0{multiplier*=1.3;}
        let armor=if piercing{m.armor/2}else{m.armor};
        damage=((damage as f32*multiplier).round() as i32-(armor-a.ignore).max(0)).max(1);
        let m=&mut self.mobs[i];
        if piercing{m.armor=(m.armor-1).max(0);}
        if a.id == 36 {
            m.slow_by(40, self.tick + 40)
        }
        self.record_hit(u, Some(card), crit);
        self.hurt(u, a.id, i, damage, 1, crit);

        if a.id == 14 && wet {
            let count = a.arcs as usize;
            let targets: Vec<_> = self
                .near(i, 2.75)
                .into_iter()
                .filter(|&j| j != i && self.mobs[j].wet > self.tick)
                .take(count)
                .collect();
            if !targets.is_empty() {
                self.players[u].reactions += 1;
                for j in targets {
                    self.hurt(u, a.id, j, base, 3, false);
                }
            }
        }

        self.elements(u,i,a,primary);
        if wet && self.players[u].skills.has("K16"){
            let targets:Vec<_>=self.near(i,3.5).into_iter().filter(|&j|j!=i && self.mobs[j].wet>self.tick).take(2).collect();
            if targets.is_empty(){self.hurt(u,a.id,i,(damage+1)/2,3,false);}
            for j in targets{self.hurt(u,a.id,j,damage*4/5,3,false);}
        }
        if primary && self.players[u].skills.has("K12"){
            let other=self.near(i,30.).into_iter().find(|&j|j!=i);
            if let Some(j)=other{
                self.record_hit(u,None,false);
                self.hurt(u,a.id,j,damage,3,false);
            }else if self.mobs[i].live(){
                self.record_hit(u,None,false);
                self.hurt(u,a.id,i,(damage+1)/2,3,false);
            }
        }
        base
    }

    fn continue_bounce(&mut self, s: Shot, i: usize, crit: bool, visited: u128) {
        let visited = visited | (1u128 << i);
        if visited.count_ones() >= 4 {
            return;
        }
        if let Some(j) = self
            .near(i, 30.)
            .into_iter()
            .find(|&j| visited & (1u128 << j) == 0)
        {
            self.fx_at(s.u, s.spec.id, 3, j, 0, false);
            self.shots.push(Shot {
                flight: Flight::Bounce { crit, visited },
                target: Some(j),
                ray: None,
                start: self.tick,
                due: self.tick + 2,
                ..s
            });
        }
    }

    pub(super) fn impact(&mut self, s: Shot, i: usize) {
        let Shot {
            u, card, spec: a, ..
        } = s;
        let rank = |v: [i32; 4]| v[a.q as usize];
        if let Flight::Return { crit } = s.flight {
            self.direct(s, i, crit, false);
            return;
        }
        if let Flight::Bounce { crit, visited } = s.flight {
            self.direct(s, i, crit, false);
            self.continue_bounce(s, i, crit, visited);
            return;
        }
        if !a.weapon() {
            self.fx_at(u, a.id, if a.radius > 0. { 2 } else { 1 }, i, 0, false);
            match a.id {
                11 => {
                    for j in self.near(i, a.radius) {
                        self.oil(u, j, a.oil);self.apply_elements(u,j,a);
                    }
                }
                12 | 30 => self.apply_elements(u, i, a),
                13 => {
                    let y = self.mobs[i].y;
                    let width = if a.q >= 2 { 2.5 } else { 1. };
                    let mut remaining = rank([4, 6, 9, 12]);
                    for index in 0..self.alive.len() {
                        let j = self.alive[index];
                        if (self.mobs[j].y - y).abs() < width && self.mobs[j].live() {
                            self.wet(u, j, a.wet);
                            if a.enchant!=6{self.apply_elements(u,j,a);}else{self.mobs[j].slow_by(20,self.tick+20);}
                            remaining -= 1;
                            if remaining == 0 {
                                break;
                            }
                        }
                    }
                }
                15 => {self.oil(u,i,a.oil);self.apply_elements(u,i,a);},
                28 => {
                    let cap = 5;
                    let targets: Vec<_> = if s.ray.is_some() {
                        self.near(i, 3.).into_iter().take(cap).collect()
                    } else {
                        self.alive
                            .iter()
                            .copied()
                            .filter(|&j| self.mobs[j].live())
                            .take(cap)
                            .collect()
                    };
                    for j in targets {
                        self.apply_elements(u, j, a)
                    }
                }
                33 => {
                    let m = &self.mobs[i];
                    self.zones.push(PoisonZone {
                        x: m.x,
                        y: m.y,
                        radius: a.radius,
                        owner: u,
                        card,
                        created: self.tick,
                    });
                }
                35 => {
                    for j in self.near(i, a.radius) {
                        self.apply_elements(u,j,a)
                    }
                }
                _ => (),
            }
            return;
        }
        let p = &self.players[u];
        let crit=s.roll<a.crit+p.crit;
        let y = p.y;
        let base = self.direct(s, i, crit, true);
        if a.radius > 0. {
            self.fx_at(u, a.id, 2, i, 0, false);
            for j in self.near(i, a.radius) {
                if j != i {
                    self.hurt(
                        u,
                        a.id,
                        j,
                        if matches!(a.id, 3 | 4) {
                            (base + 1) / 2
                        } else {
                            base
                        },
                        1,
                        false,
                    );
                }
            }
        }
        if a.pierce > 1 {
            let m = &self.mobs[i];
            let len = m.x.hypot(m.y - y).max(0.001);
            let (dx, dy) = s.ray.unwrap_or((m.x / len, (m.y - y) / len));
            let targets: Vec<_> = self
                .alive
                .iter()
                .copied()
                .filter(|&j| {
                    let m = &self.mobs[j];
                    j != i
                        && m.live()
                        && m.x >= self.mobs[i].x
                        && ((m.y - y) * dx - m.x * dy).abs() < 1.15
                })
                .take((a.pierce - 1) as usize)
                .collect();
            for j in targets {
                self.direct(s, j, crit, false);
            }
        }
        if a.id == 7 && self.mobs[i].live() {
            self.shots.push(Shot {
                flight: Flight::Return { crit },
                target: Some(i),
                ray: None,
                start: self.tick,
                due: self.tick + 4,
                ..s
            });
        }
        if a.id == 53 {
            self.continue_bounce(s, i, crit, 0)
        }
    }
}
