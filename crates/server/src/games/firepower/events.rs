//! Personal routes. A service checks the live inventory again when it is redeemed.
use super::{data::*,Player};
use protocol::{FpItem,FpRank,FpRoute};
use rand::{seq::SliceRandom,Rng};

fn eligible(name:&str,b:&FpItem)->bool{
    if !b.code.starts_with('B'){return false;}
    match name{
        "废品回收站"|"武器重铸"=>true,
        "熟练铁匠"=>b.rank==0,
        "军工流水线"=>b.rank<2,
        "精密车床"=>timed(&b.code)&& !b.machined && b.code!="B69",
        "微型化技术"=>width(b)>1&&!b.compact,
        "弹道研究所"=>weapon(&b.code),
        "零件拆解"=>!b.loot.is_empty(),
        _=>false,
    }
}
fn building(name:&str,k:&str)->bool{
    match name {
        "极寒仓库"=>matches!(k,"B13"|"B36"|"B38"|"B75"|"B76"),
        "燃料仓库"=>matches!(k,"B11"|"B12"|"B15"|"B28"|"B30"|"B31"|"B35"|"B72"|"B81"),
        "军械仓库"=>weapon(k),
        _=>true
    }
}
impl Player {
    pub fn item_mut(&mut self,id:u32)->Result<&mut FpItem,String>{
        self.seat.deck.iter_mut().chain(&mut self.personal.bag).find(|b|b.id==id).ok_or("未找到装备".into())
    }
    fn rewards(&self,name:&str,rank:u8)->Vec<String>{
        pool().iter().filter(|(k,c)| c.source=="建筑" && c.min<=rank && c.max>=rank && c.day<=self.day &&
            building(name,k) && !self.owned().chain(&self.personal.tray).any(|b|b.code==**k))
            .map(|(k,_)|k.clone()).collect()
    }
    pub fn reward_building(&mut self,name:&str,rank:u8){
        let options=self.rewards(name,rank);
        if let Some(code)=options.choose(&mut self.rng).cloned(){
            let item=FpItem{id:self.id(),code:code.clone(),rank,sale:price(&code,rank)/2,..Default::default()};
            self.personal.reward.push(FpRank{code,rank});
            if self.add(item.clone(),true,None).is_err(){ self.personal.tray.push(item); }
        }
    }
    fn transfer_ok(&self,from:&FpItem,to:&FpItem)->bool{
        from.id!=to.id && !from.loot.is_empty() && to.loot.len()+from.loot.len()<=3 &&
        from.loot.iter().all(|l|accepts(to,&l.code))
    }
    fn service_targets(&self,name:&str)->Vec<u32>{
        self.owned().filter(|b|eligible(name,b) && match name {
            "零件拆解"=>self.owned().any(|to|self.transfer_ok(b,to)),
            "武器重铸"=>self.replacements(b).len()>=2,
            _=>true,
        }).map(|b|b.id).collect()
    }
    fn replacements(&self,b:&FpItem)->Vec<String>{
        self.rewards("",b.rank).into_iter().filter(|k|size(k)==width(b) && (!gun(&b.code)||gun(k))).collect()
    }
    pub fn roll_event(&mut self,day:u8)->FpRoute{
        let ceiling=match day{1=>0,2..=5=>1,6..=8=>2,_=>3};
        let q=quality(day,&mut self.rng).min(ceiling);
        let mut events=vec![("搬运",0),("战争贷款",0),("战地维修",0),("军火订单",1),("临时工事",1),("战利品",q),("军备演习",1)];
        if day<=5 {events.push(("商会投资",1));}
        if day>=5 {events.push(("押运",1));}
        if day>=2 {events.push(("危险化学品",1));}
        if day>=4 && day<12 && self.rng.gen_bool(0.35){events.push(("猎杀委托",2));}
        for name in ["旧城遗产","极寒仓库","燃料仓库","军械仓库"] {
            if !self.rewards(name,q).is_empty(){events.push((name,q));}
        }
        for (name,grade) in [("废品回收站",0),("熟练铁匠",1),("武器重铸",1),("零件拆解",1),("精密车床",2),("弹道研究所",2),("军工流水线",2)]{
            if (grade<2 || day>=4 && self.rng.gen_bool(0.35)) && !self.service_targets(name).is_empty(){events.push((name,grade));}
        }
        events.retain(|(n,grade)|*grade<=ceiling && !self.seen.iter().any(|old|old==n));
        let (name,quality)=if ceiling==3 && !self.mini_shown && !self.seen.iter().any(|n|n=="微型化技术") && self.rng.gen_bool(0.002) && !self.service_targets("微型化技术").is_empty(){
            ("微型化技术",3)
        }else{events.choose(&mut self.rng).copied().unwrap_or(("补给",q))};
        FpRoute{name:name.into(),quality,..Default::default()}
    }
    pub fn start_event(&mut self,q:u8)->Result<(),String>{
        let name=self.personal.location.clone();
        let choices=match name.as_str(){
            "商会投资"=>{self.seat.income+=2;return Ok(())}
            "战争贷款"=>{self.seat.gold+=7;self.seat.income-=1;return Ok(())}
            "搬运"=>{self.seat.gold+=3;return Ok(())}
            "押运"=>{self.seat.gold+=4;return Ok(())}
            "补给"=>{self.seat.gold+=2+2*u16::from(q);return Ok(())}
            "战利品"=>{self.gift(self.day,q);return Ok(())}
            "旧城遗产"|"极寒仓库"|"燃料仓库"|"军械仓库"=>{self.reward_building(&name,q);return Ok(())}
            "危险化学品"=>{self.seat.chemicals+=2;return Ok(())}
            "临时工事"=>{self.seat.shield=15;return Ok(())}
            "猎杀委托"=>{self.seat.hunt=true;return Ok(())}
            "军备演习"=>vec!["今夜全部武器伤害 +20","开战全体敌人浸油 2 秒"],
            "军火订单"=>vec!["今夜直击 30 次","今夜加速 10 次"],
            "战地维修"=>vec!["修复城墙 8 点","拿 4 金"],
            _=>vec!["选择建筑"],
        };
        self.personal.event_options=choices.into_iter().map(String::from).collect();
        self.refresh_event();
        Ok(())
    }
    pub fn refresh_event(&mut self){
        if self.personal.event_options.is_empty(){return}
        if let Some(id)=self.personal.event_source{
            self.personal.event_targets=if self.personal.location=="零件拆解" {
                self.owned().find(|b|b.id==id).map(|from|self.owned().filter(|to|self.transfer_ok(from,to)).map(|b|b.id).collect()).unwrap_or_default()
            } else {vec![]};
        }else{self.personal.event_targets=self.service_targets(&self.personal.location);}
    }
    pub fn resolve_event(&mut self,choice:u8,target:Option<u32>)->Result<(),String>{
        let option=self.personal.event_options.get(choice as usize).ok_or("事件已结束")?.clone();
        let name=self.personal.location.clone();
        match name.as_str(){
            "军火订单"=>self.personal.order=if choice==0{"直击"}else{"加速"}.into(),
            "战地维修"=>if choice==0{self.repair+=8}else{self.seat.gold+=4},
            "军备演习"=>if choice==0{self.seat.drill=true}else{self.seat.oil_start=true},
            "武器重铸" if self.personal.event_source.is_some()=>{
                let id=self.personal.event_source.unwrap();
                let old=self.item_mut(id)?.clone();
                if !self.replacements(&old).contains(&option){return Err("重铸目标已变化".into())}
                *self.item_mut(id)?=FpItem{id,slot:old.slot,rank:old.rank,sale:price(&option,old.rank)/2,code:option,..Default::default()};
            }
            _=>{
                let id=target.filter(|v|self.personal.event_targets.contains(v)).ok_or("请选择适用的建筑")?;
                let item=self.item_mut(id)?.clone();
                match name.as_str(){
                    "废品回收站"=>{self.take(id)?;self.seat.gold+=2*item.sale;}
                    "微型化技术"=>self.item_mut(id)?.compact=true,
                    "精密车床"=>self.item_mut(id)?.machined=true,
                    "弹道研究所"=>self.item_mut(id)?.extra_shots+=1,
                    "军工流水线"|"熟练铁匠"=>self.boost(FpRank{code:item.code,rank:item.rank},id,self.day)?,
                    "武器重铸"=>{
                        let mut list=self.replacements(&item);
                        list.shuffle(&mut self.rng);
                        list.truncate(2);
                        self.personal.event_source=Some(id);
                        self.personal.event_options=list;
                        return Ok(())
                    }
                    "零件拆解"=>if let Some(from)=self.personal.event_source{
                        let (source,_)=self.take(from)?;
                        if !self.transfer_ok(&source,&item){return Err("无法转移战利品".into())}
                        self.item_mut(id)?.loot.extend(source.loot);
                    }else{
                        self.personal.event_source=Some(id);
                        self.personal.event_options=vec!["选择接收建筑".into()];
                        return Ok(())
                    },
                    _=>return Err("无效事件".into())
                }
            }
        }
        self.personal.event_source=None;
        self.personal.event_options.clear();
        self.personal.event_targets.clear();
        self.personal.bought=1;
        Ok(())
    }
}
