//! The three doors and their contents are rolled independently for each player.
use super::{data::*, Player};
use protocol::{FpItem, FpOffer, FpRank, FpRoute};
use rand::{seq::SliceRandom, Rng};

pub const SHOPS:[&str;10]=["全物品店","小型店","中型店","武器店","化工店","机械店","战利品店","黑市军火商","传奇商人","遗迹收藏家"];
pub const REGULAR:usize=7;
fn in_shop(shop:&str,code:&str,card:&Card)->bool{
    if shop=="战利品店"{return card.source=="战利品";}
    card.source=="建筑" && match shop{
        "武器"=>gun(code),
        "武器店"=>weapon(code),
        "小型店"=>card.size==1,
        "中型店"=>card.size==2,
        "化工店"=>matches!(code,"B11"|"B12"|"B13"|"B15"|"B28"|"B29"|"B30"|"B31"|"B32"|"B33"|"B34"|"B35"|"B38"|"B72"|"B74"|"B75"|"B76"|"B36"|"B78"|"B81"|"B88"|"B95"|"B96"|"B97"|"B100"|"B101"|"B102"|"B103"|"B104"),
        "机械店"=>matches!(code,"B01"|"B04"|"B08"|"B09"|"B14"|"B16"|"B17"|"B18"|"B20"|"B22"|"B25"|"B27"|"B39"|"B46"|"B65"|"B68"|"B69"|"B70"|"B71"|"B73"|"B77"|"B80"|"B83"|"B85"|"B86"|"B87"|"B91"|"B92"|"B93"|"B94"|"B98"|"B100"|"B101"),
        _=>true
    }
}
impl Player {
    pub fn draft(&mut self){
        let earned=1+usize::from(self.day>=6)+usize::from(self.day>=11);
        if self.seat.skills.len()>=earned || !self.seat.choices.is_empty(){return;}
        let mut options:Vec<_>=pool().iter().filter(|(code,c)|c.source=="技能" && self.skill(code).is_none() && (code.as_str()!="K23"||self.day<=6)).map(|(k,_)|k).collect();
        options.shuffle(&mut self.rng);
        if self.day>1 {
            let fits=|k:&&String|self.owned().any(|b|match k.as_str(){
                "K02"=>b.code.starts_with('B') && width(b)==1,
                "K03"=>width(b)==3,
                "K13"=>matches!(b.code.as_str(),"B12"|"B28"|"B30"|"B72"|"B81"|"B95")||b.enchant=="E01",
                "K14"|"K17"=>matches!(b.code.as_str(),"B32"|"B33"|"B74"|"B88"|"B96")||b.enchant=="E02",
                "K15"|"K16"|"K18"=>matches!(b.code.as_str(),"B13"|"B36"|"B38"|"B75"|"B76"|"B97"|"B101"|"B102"|"B103"|"B104")||b.enchant=="E06",
                "K21"=>matches!(b.code.as_str(),"B16"|"B18"|"B22")||b.enchant=="E09",
                "K07"|"K09"|"K10"|"K11"|"K12"=>gun(&b.code),
                _=>false,
            });
            if let Some(i)=options.iter().position(fits){ options.swap(0,i); }
        }
        self.seat.choices=options.into_iter().take(3).map(|code|FpRank{code:code.clone(),rank:0}).collect();
    }
    pub fn id(&mut self) -> u32 {
        self.serial += 1;
        self.serial
    }
    pub fn begin_day(&mut self, day: u8) {
        self.day = day;
        self.seat.ready = false;
        self.seat.stop = 1;
        self.seat.capacity = capacity(day);
        self.seat.gold += match day {
            1 => 10,
            2..=4 => 12,
            5..=7 => 17,
            8..=10 => 22,
            _ => 28,
        };
        self.seat.gold=self.seat.gold.saturating_add_signed(self.seat.income);
        self.seen.clear();
        self.special_shown=false;
        self.reserved=None;
        self.personal.order.clear();
        self.enchant_stop=self.rng.gen_range(1..=5);
        self.draft();
        self.routes(day);
    }
    pub fn routes(&mut self, day: u8) {
        let stop = self.seat.stop;
        self.personal.routes.clear();
        self.personal.location.clear();
        self.personal.offers.clear();
        self.personal.bought = 0;
        self.personal.reroll = false;
        self.personal.reward.clear();
        self.personal.event_options.clear();
        self.personal.event_targets.clear();
        self.personal.event_source=None;
        if stop > 5 || !self.seat.choices.is_empty() {
            return;
        }
        if day == 1 && stop == 1 {
            self.personal.location = "武器".into();
            self.personal.reroll = true;
            self.refill();
            return;
        }
        let route = |name: &str, quality: u8| FpRoute {
            name: name.into(),
            quality,
            ..Default::default()
        };
        let stores:Vec<_>=SHOPS[..REGULAR].iter().filter(|shop| self.candidates(shop,0,true).len()>=4).collect();
        let reserved = self.reserved.take();
        let (store, grade) = if let Some(name) = reserved.as_deref() {
            (name, 0)
        } else if day >= 8 && !self.special_shown && self.rng.gen_bool(0.1) {
            self.special_shown = true;
            let mut special = vec![("黑市军火商", 2), ("遗迹收藏家", 2)];
            if day >= 10 { special.push(("传奇商人", 3)); }
            *special.choose(&mut self.rng).unwrap()
        } else {
            (stores.choose(&mut self.rng).map_or("全物品店", |s| **s), 0)
        };
        let mut event=self.roll_event(day);
        // At most one enchantment roll per day. Echo occupies only the
        // rare diamond outcome, including when there is just one target.
        if day >= 6 && stop == self.enchant_stop && self.rng.gen_bool(0.20) {
            let echo = day >= 9 && self.rng.gen_bool(0.05);
            let eligible: Vec<_> = pool()
                .iter()
                .filter(|(code, c)| {
                    c.source == "附魔"
                        && c.day <= day
                        && (code.as_str() == "E12") == echo
                        && !self.targets(code, 0, day).is_empty()
                })
                .map(|(code, _)| code.clone())
                .collect();
            if let Some(code) = eligible.choose(&mut self.rng) {
                event = route("附魔", if echo { 3 } else { 2 });
                event.preview.push(FpRank {
                    code: code.clone(),
                    rank: 0,
                });
            }
        }
        self.seen.push(event.name.clone());
        let second=self.roll_event(day);
        self.seen.push(second.name.clone());
        if event.name=="微型化技术"||second.name=="微型化技术"{self.mini_shown=true;}
        let mut choices=vec![route(store,grade),second,event];
        choices.shuffle(&mut self.rng);
        self.personal.routes = choices;
    }

    fn stock(&mut self,code:String,rank:u8){
        let price=price(&code,rank);
        let enchant=if code.starts_with('B') && (self.personal.location=="遗迹收藏家" || self.rng.gen_bool(0.01)){
            if self.day>=7 && self.rng.gen_bool(0.05) {"E12".into()} else {
                (*["E01","E02","E03","E06","E07","E09","E13","E14","E15"].choose(&mut self.rng).unwrap()).into()
            }
        } else {String::new()};
        let id = self.id();
        let targets = self.targets(&code, rank, self.day);
        self.personal.offers.push(FpOffer {
            shelf: self.personal.offers.len() as u8,
            id,
            code,
            rank,
            price,enchant,targets,
        })
    }
    pub fn visit(&mut self, index: u8) -> Result<(), String> {
        let route = self
            .personal
            .routes
            .get(index as usize)
            .cloned()
            .ok_or("路线已变化")?;
        self.personal.routes.clear();
        self.personal.offers.clear();
        self.personal.reroll = false;
        self.personal.location = route.name;
        match self.personal.location.as_str() {
            "附魔" => {
                for item in route.preview {
                    self.stock(item.code, item.rank);
                }
            }
            name if !SHOPS.contains(&name)=>self.start_event(route.quality)?,
            _ => {
                self.personal.reroll = true;
                self.refill();
            }
        }
        Ok(())
    }

    pub fn candidates(&self,shop:&str,rank:u8,fallback:bool)->Vec<(String,u8)>{
        pool().iter().filter_map(|(code,c)|{
            if self.personal.tray.iter().any(|b| b.code==*code && code.starts_with('B')) {return None;}
            if c.day>self.day || !available(code,self.day) || !in_shop(shop,code,c) || self.personal.offers.iter().any(|o|o.code==*code){return None}
            let owned=self.owned().find(|b|b.code==*code && code.starts_with('B'));
            let q=owned.map_or(if fallback{rank.clamp(c.min,c.max)}else{rank},|b|b.rank);
            if (shop=="黑市军火商" && q<2) || (shop=="传奇商人" && q<3){return None;}
            if q<c.min || q>c.max || owned.is_some() && q==c.max{return None;}
            Some((code.clone(),q))
        }).collect()
    }
    fn refill(&mut self) {
        self.personal.offers.clear();
        let mut best = 0;
        for i in 0..4 {
            let mut rank = quality(self.day, &mut self.rng);
            match self.personal.location.as_str() {
                "黑市军火商"=>rank=rank.max(2),
                "传奇商人"=>rank=3,
                _=>{}
            }
            if i == 3 {
                let floor = match self.day {
                    10.. => 3,
                    7..=9 => 2,
                    _ => 0,
                };
                if best < floor {
                    rank = rank.max(floor);
                }
            }
            let mut candidates=self.candidates(&self.personal.location,rank,false);
            if candidates.is_empty(){candidates=self.candidates(&self.personal.location,rank,true);}
            if i == 3 && best < rank && candidates.iter().any(|(_, q)| *q >= rank) {
                candidates.retain(|(_, q)| *q >= rank);
            }
            if let Some((code, q)) = candidates.choose(&mut self.rng) {
                best = best.max(*q);
                self.stock(code.clone(), *q);
            }
        }
    }
    pub fn reroll(&mut self) -> Result<(), String> {
        if !self.personal.reroll {
            return Err("已换过货".into());
        }
        self.seat.gold = self.seat.gold.checked_sub(2).ok_or("金币不足")?;
        self.personal.reroll = false;
        self.refill();
        Ok(())
    }
    pub fn gift(&mut self, day: u8, rank: u8) {
        let mut options: Vec<_> = pool()
            .iter()
            .filter(|(_, c)| c.source == "战利品" && c.day <= day && c.min <= rank)
            .map(|(code, _)| code)
            .collect();
        options.shuffle(&mut self.rng);
        self.grant(options[0].clone(),rank);
    }
    pub fn grant(&mut self, code:String, rank:u8) {
        let item = FpItem {
            id: self.id(),
            rank,
            sale: price(&code, rank) / 2,
            code: code.clone(),
            ..Default::default()
        };
        self.personal.reward.push(FpRank { code, rank });
        if self.add(item.clone(), true, None).is_err() {
            self.personal.tray.push(item);
        }
    }
    // The engine commits the cloned player only if both the sale and purchase succeed.
    pub fn trade_in(&mut self, id:u32, slot:u8, mut sell:Vec<u32>) -> Result<(),String> {
        let offer=self.personal.offers.iter().find(|o| o.id==id && o.code.starts_with('B'))
            .ok_or("商店已变化")?;
        if self.owned().any(|b| b.code==offer.code) {
            return Err("已有同名建筑，请直接升品".into());
        }
        let end=slot.checked_add(size(&offer.code)).filter(|&end|end<=self.seat.capacity)
            .ok_or("超出炮架范围")?;
        let mut occupied:Vec<_>=self.seat.deck.iter()
            .filter(|b| b.slot<end && b.slot+width(b)>slot).map(|b|b.id).collect();
        occupied.sort_unstable();
        sell.sort_unstable();
        if occupied!=sell || occupied.is_empty(){return Err("阵容已变化，请重新试摆".into());}
        for item in occupied {
            let (old,_)=self.take(item)?;
            self.seat.gold+=old.sale;
        }
        self.buy(id,false,Some(slot),None)
    }
    pub fn buy(
        &mut self,
        id: u32,
        bag: bool,
        slot: Option<u8>,
        target: Option<u32>,
    ) -> Result<(), String> {
        let i = self
            .personal
            .offers
            .iter()
            .position(|o| o.id == id)
            .ok_or("已售出")?;
        let o = self.personal.offers.remove(i);
        self.seat.gold = self.seat.gold.checked_sub(o.price).ok_or("金币不足")?;
        let code = o.code;
        let rank = o.rank;
        if code.starts_with('B') {
            let existing = self
                .owned()
                .find(|item| item.code == code)
                .map(|item| item.id);
            if let Some(id) = existing {
                self.boost(FpRank { code, rank }, id, self.day)?;
                if !o.enchant.is_empty(){
                    let b=self.item_mut(id)?;
                    if b.enchant.is_empty(){b.enchant=o.enchant;}
                }
                return Ok(());
            }
        }
        match pool()[&code].source.as_str() {
            "建筑" => {
                if let Some(target) = target {
                    self.boost(FpRank { code, rank }, target, self.day)?
                } else {
                    let stash = bag;
                    let item = FpItem {
                        id,
                        code,
                        rank,
                        sale: o.price / 2,enchant:o.enchant,
                        ..Default::default()
                    };
                    if !stash && slot.is_none() && self.add(item.clone(), false, None).is_ok() {
                        return Ok(());
                    }
                    self.add(item, stash || slot.is_none(), slot)?
                }
            }
            "附魔" => {
                self.boost(FpRank { code, rank }, target.ok_or("请选择装备")?, self.day)?;
                self.personal.offers.clear();
            }
            "战利品"=> if let Some(target)=target{
                self.boost(FpRank{code,rank},target,self.day)?
            }else{ self.add(FpItem{id,code,rank,sale:o.price/2,..Default::default()},true,slot)? },
            _=>return Err("无效商品".into()),
        }
        Ok(())
    }
    pub fn refresh_targets(&mut self) {
        for i in 0..self.personal.offers.len() {
            let o = &self.personal.offers[i];
            self.personal.offers[i].targets = self.targets(&o.code, o.rank, self.day);
        }
    }
}
