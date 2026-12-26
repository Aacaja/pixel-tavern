//! Campaign checks use public actions only. Final-night comparisons replay copies
//! of the earned seats, holding the encounter seed and starting wall constant.
use super::*;

#[derive(Clone, Copy, Debug, PartialEq)]
enum Plan {
    Weapons,
    Speed,
    Arranged,
    Pivot,
}

// After eight ordinary shopping days, one seat can spend its own money to
// replace three slots for wave 11, then switch its cannon for a boss weapon.
fn try_pivot(g: &mut FirepowerEngine, i: u8) {
    let v = view(g, i);
    let player = &v.seats[i as usize];
    let desired = if v.day == 12 { "B40" } else { "B55" };
    if player.deck.iter().any(|b| b.code == desired) {
        return;
    }
    let offers = v.personal.unwrap().offers;
    let Some(offer) = offers
        .iter()
        .filter(|o| o.code == desired && o.rank >= 2 && o.price <= player.gold)
        .max_by_key(|o| o.rank)
    else {
        return;
    };
    let width = data::size(desired);
    let slot = (0..=player.capacity - width)
        .min_by_key(|&pos| {
            player
                .deck
                .iter()
                .filter(|b| b.slot < pos + width && b.slot + data::size(&b.code) > pos)
                .map(|b| {
                    // On boss night prefer to bench the mortar, then the cheapest investments.
                    if b.code == "B55" {
                        return 0;
                    }
                    let enchant = if b.enchant.is_empty() { 0 } else { 6 };
                    data::price(&b.code, b.rank) + 3 * b.loot.len() as u16 + enchant
                })
                .sum::<u16>()
        })
        .unwrap();
    act(
        g,
        i,
        FpAction::Buy {
            id: offer.id,
            bag: true,
            slot: None,
            target: None,
        },
    )
    .unwrap();
    act(
        g,
        i,
        FpAction::Move {
            id: offer.id,
            bag: false,
            slot,
        },
    )
    .unwrap();
}

fn shop(g: &mut FirepowerEngine, i: u8, plan: Plan) {
    let v = view(g, i);
    let routes = v.personal.unwrap().routes;
    let index = routes
        .iter()
        .enumerate()
        .max_by_key(|(_, r)| match r.name.as_str() {
            "军火" if plan == Plan::Pivot && i == 0 && v.day >= 9 => 8,
            "祭坛" => 7,
            "附魔" => 6,
            "技能" => 5,
            "军火" => 4,
            "机械" => 3,
            "战利品" | "工坊" => 2,
            "搬运" | "押运" if v.seats[i as usize].gold < 4 => 4,
            "化工" | "城防" => 1,
            _ => 0,
        })
        .unwrap()
        .0 as u8;
    act(g, i, FpAction::Visit { index }).unwrap();
    if plan == Plan::Pivot && i == 0 && v.day >= 9 {
        try_pivot(g, i);
    }
    let mut offers = view(g, i).personal.unwrap().offers;
    offers.sort_by_key(|o| match o.code.as_str() {
        "E01" => 0,
        "B01" | "B05" if plan == Plan::Weapons => 1,
        "B18" | "B22" if plan != Plan::Weapons => 1,
        "B10" | "B02" => 2,
        _ => 3,
    });
    for o in offers {
        let v = view(g, i);
        let p = &v.seats[i as usize];
        let shop = v.personal.unwrap();
        let Some(current) = shop.offers.iter().find(|x| x.id == o.id) else {
            continue;
        };
        let target = o
            .targets
            .iter()
            .find(|t| p.deck.iter().any(|b| b.id == **t))
            .copied();
        if o.price > p.gold || target.is_some_and(|id| !current.targets.contains(&id)) {
            continue;
        }
        let used: u8 = p.deck.iter().map(|b| data::size(&b.code)).sum();
        let buy = match o.code.as_str() {
            "B01" if plan == Plan::Weapons => target.is_some(),
            code if code.starts_with('B') => {
                let wanted = if plan == Plan::Weapons {
                    matches!(
                        code,
                        "B02"
                            | "B03"
                            | "B04"
                            | "B05"
                            | "B06"
                            | "B07"
                            | "B10"
                            | "B40"
                            | "B52"
                            | "B53"
                            | "B54"
                    )
                } else {
                    matches!(code, "B02" | "B10" | "B16" | "B18" | "B22" | "B09" | "B64")
                };
                wanted && (target.is_some() || used + data::size(code) <= p.capacity)
            }
            "E01" | "E09" | "E12" | "E03" => target.is_some(),
            "J01" | "J02" | "J03" | "J04" | "J06" => target.is_some() && shop.bought < 2,
            "F02" => p
                .deck
                .iter()
                .all(|b| b.slot + data::size(&b.code) < p.capacity),
            _ => !matches!(
                data::pool()[&o.code].source.as_str(),
                "建筑" | "附魔" | "战利品"
            ),
        };
        if buy {
            act(
                g,
                i,
                FpAction::Buy {
                    id: o.id,
                    bag: false,
                    slot: None,
                    target,
                },
            )
            .unwrap();
        }
    }
    act(g, i, FpAction::Next).unwrap();
}

fn arrange_for_speed(g: &mut FirepowerEngine, i: u8) {
    let s = &view(g, i).seats[i as usize];
    let belt = s.skills.iter().any(|s| s.code == "P01");
    let mut order = s.deck.clone();
    order.sort_by_key(|b| {
        (
            match b.code.as_str() {
                "B02" if belt => 0,
                "B01" => 1,
                "B02" | "B10" => 2,
                "B16" => 3,
                "B18" => 4,
                "B64" => 5,
                _ => 6,
            },
            std::cmp::Reverse(b.rank),
        )
    });
    let (guns, supports): (Vec<_>, Vec<_>) = order.into_iter().partition(|b| data::gun(&b.code));
    let mut order: Vec<&FpItem> = vec![];
    for j in 0..guns.len().max(supports.len()) {
        order.extend(guns.get(j));
        order.extend(supports.get(j));
    }
    // The starter stays on the board. Move the rest through the empty box.
    let mut temp = 0;
    for &b in order.iter().filter(|b| b.id != 1) {
        act(
            g,
            i,
            FpAction::Move {
                id: b.id,
                bag: true,
                slot: temp,
            },
        )
        .unwrap();
        temp += data::size(&b.code);
    }
    let mut slot = 0;
    let mut moves = vec![];
    for b in order {
        moves.push((b.id, slot));
        slot += data::size(&b.code);
    }
    moves.sort_by_key(|&(id, _)| id != 1);
    for (id, slot) in moves {
        act(
            g,
            i,
            FpAction::Move {
                id,
                bag: false,
                slot,
            },
        )
        .unwrap();
    }
}

fn campaign(
    n: u8,
    seed: u64,
    advanced: bool,
    plan: Plan,
) -> (FirepowerEngine, Vec<FpSeatView>, i32) {
    let mut g = seeded_game(n, seed);
    if advanced {
        act(&mut g, 0, FpAction::Difficulty { advanced }).unwrap();
    }
    let mut totals = [0; 4];
    for day in 1..=12 {
        for i in 0..n {
            for _ in 0..5 {
                shop(&mut g, i, plan);
            }
            for b in view(&g, i).personal.unwrap().bag {
                act(&mut g, i, FpAction::Sell { id: b.id }).unwrap();
            }
            if plan == Plan::Arranged || (plan == Plan::Pivot && (i != 0 || day < 9)) {
                arrange_for_speed(&mut g, i);
            }
            act(&mut g, i, FpAction::Ready { ready: true }).unwrap();
        }
        let starting_wall = g.wall;
        let lineup = if day == 12 { g.seats() } else { Vec::new() };
        night(&mut g);
        let v = view(&g, 0);
        assert_eq!((v.day, v.advanced), (day, advanced));
        for t in v.report.unwrap().turrets {
            let u = t.seat as usize;
            totals[u] += t.damage;
            assert_eq!(v.seats[u].damage, totals[u]);
        }
        if g.is_finished() {
            return (g, lineup, starting_wall);
        }
        for i in 0..n {
            act(&mut g, i, FpAction::Continue).unwrap();
        }
    }
    panic!("campaign still active after 12 nights")
}

#[test]
fn four_players_can_win_twelve_nights_using_regular_shop_actions() {
    let (g, _, _) = campaign(4, 12, false, Plan::Arranged);
    assert!((0..4).all(|i| view(&g, i).won));
    let (plain, _, _) = campaign(4, 12, false, Plan::Weapons);
    assert!(plain.day >= 6 && plain.wall == 0);
    assert!(!view(&campaign(4, 12, false, Plan::Speed).0, 0).won);
}

#[test]
fn advanced_final_needs_both_positioning_and_skill_synergy() {
    let (g, seats, starting_wall) = campaign(4, 318, true, Plan::Arranged);
    assert!((0..4).all(|i| view(&g, i).won));
    let replay = |seats: &[FpSeatView]| {
        let mut sim = BattleSim::for_night(12, starting_wall, seats, g.seed, true);
        for _ in 0..2000 {
            let frame = sim.step();
            if frame.done {
                return (
                    frame.wall,
                    frame.turrets.iter().map(|t| t.damage).sum::<u32>(),
                );
            }
        }
        panic!("replay did not finish");
    };
    let original = replay(&seats);
    assert!(original.0 > 0);
    let mut grouped = seats.clone();
    for p in &mut grouped {
        p.deck.sort_by(|a, b| a.code.cmp(&b.code));
        let mut slot = 0;
        for b in &mut p.deck {
            b.slot = slot;
            slot += data::size(&b.code);
        }
        assert!(slot <= p.capacity);
    }
    let mut changed = seats;
    let hot = changed[3]
        .skills
        .iter_mut()
        .find(|s| s.code == "P02")
        .unwrap();
    assert_eq!(hot.rank, 2);
    hot.code = "X12".into(); // Gold anti-boss damage instead of gold haste scaling.
    let by_type = replay(&grouped);
    let anti_boss = replay(&changed);
    assert_eq!((by_type.0, anti_boss.0), (0, 0));
    println!("(wall, effective damage) arranged={original:?} grouped={by_type:?} different skill={anti_boss:?}");
}

#[test]
#[ignore = "1,600 full campaigns. Run explicitly when tuning the waves."]
fn compare_progression() {
    for n in [1, 4] {
        for advanced in [false, true] {
            for plan in [Plan::Weapons, Plan::Speed, Plan::Arranged, Plan::Pivot] {
                let mut reached = [0; 12];
                let mut wins = 0;
                for seed in 0..100 {
                    let (g, _, _) = campaign(n, seed, advanced, plan);
                    for count in &mut reached[..g.day as usize] {
                        *count += 1;
                    }
                    wins += usize::from(g.wall > 0);
                }
                println!("{n}p advanced={advanced} {plan:?} reached={reached:?} wins={wins}");
            }
        }
    }
}
