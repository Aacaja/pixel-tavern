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

fn priority(code: &str) -> u8 {
    match code {
        "B68" | "B55" | "B71" | "B69" | "T29" | "P05" | "F01" | "T05" | "P08" => 0,
        "B24" | "B54" | "B53" | "B22" | "B09" | "B25" | "B16" | "B52" | "T01" | "P02" | "D02"
        | "P04" => 1,
        "B01" | "B40" | "B18" | "B07" | "B14" | "B10" | "B65" | "B04" | "B20" | "B06" | "B03"
        | "B28" | "B72" | "B46" | "B08" | "B39" | "B02" => 2,
        _ => 3,
    }
}

fn shop(g: &mut FirepowerEngine, i: u8, plan: Plan) {
    let v = view(g, i);
    let routes = v.personal.unwrap().routes;
    if !routes.is_empty() {
        let index = routes
            .iter()
            .enumerate()
            .max_by_key(|(_, r)| match r.name.as_str() {
                "祭坛" | "附魔" => 5,
                "搬运" | "押运" | "补给" if v.seats[i as usize].gold < 4 => 4,
                "技能" | "物品" => 3,
                _ => 0,
            })
            .unwrap()
            .0;
        act(g, i, FpAction::Visit { index: index as u8 }).unwrap();
    }
    if plan == Plan::Pivot && i == 0 && v.day >= 9 {
        try_pivot(g, i);
    }
    let mut offers = view(g, i).personal.unwrap().offers;
    if plan == Plan::Arranged
        && g.players[i as usize].personal.reroll
        && g.players[i as usize].seat.gold >= 8
        && !offers.iter().any(|o| priority(&o.code) < 3)
    {
        act(g, i, FpAction::Reroll).unwrap();
        offers = view(g, i).personal.unwrap().offers;
    }
    offers.sort_by_key(|o| match o.code.as_str() {
        "E01" => 0,
        "B01" if plan == Plan::Weapons => 1,
        "B18" | "B22" if plan != Plan::Weapons => 1,
        "B10" | "B02" => 2,
        _ => 3,
    });
    if plan == Plan::Arranged {
        offers.sort_by_key(|o| priority(&o.code));
    }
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
        if plan == Plan::Arranged && o.code.starts_with('B') && !p.deck.is_empty() {
            if priority(&o.code) >= 3 {
                continue;
            }
            if target.is_none() && used + data::size(&o.code) > p.capacity {
                if priority(&o.code) > 1 {
                    continue;
                }
                let mut ordered = p.deck.clone();
                ordered
                    .sort_by_key(|b| std::cmp::Reverse((priority(&b.code), data::size(&b.code))));
                let mut free = p.capacity - used;
                for b in &ordered {
                    if free >= data::size(&o.code) || priority(&b.code) <= priority(&o.code) {
                        break;
                    }
                    if act(g, i, FpAction::Sell { id: b.id }).is_ok() {
                        free += data::size(&b.code);
                    }
                }
                if free < data::size(&o.code) {
                    continue;
                }
                let mut slot = 0;
                for b in view(g, i).seats[i as usize].deck.clone() {
                    act(
                        g,
                        i,
                        FpAction::Move {
                            id: b.id,
                            slot,
                            bag: false,
                        },
                    )
                    .unwrap();
                    slot += data::size(&b.code);
                }
            }
        }
        let buy = p.deck.is_empty() && data::gun(&o.code)
            || match o.code.as_str() {
                "B01" if plan == Plan::Weapons => target.is_some(),
                code if code.starts_with('B') => {
                    let wanted = if plan == Plan::Weapons {
                        matches!(
                            code,
                            "B02"
                                | "B03"
                                | "B04"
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
                    plan == Plan::Arranged
                        || wanted && (target.is_some() || used + data::size(code) <= p.capacity)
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
                "B01" | "B71" => 1,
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
    let mut slot = 0;
    let mut moves = vec![];
    for b in order {
        moves.push((b.id, slot));
        slot += data::size(&b.code);
    }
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
        g.ascension = 10;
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
    let (g, _, _) = campaign(4, 28, false, Plan::Arranged);
    assert!((0..4).all(|i| view(&g, i).won));
    let (plain, _, _) = campaign(4, 0, false, Plan::Weapons);
    assert!(plain.day >= 6 && plain.wall == 0);
    assert!(!view(&campaign(4, 0, false, Plan::Speed).0, 0).won);
}

#[test]
fn advanced_final_replays_earned_builds_and_depends_on_growth() {
    let (g, seats, starting_wall) = campaign(4, 104, true, Plan::Arranged);
    assert!((0..4).all(|i| view(&g, i).won));
    let replay = |seats: &[FpSeatView]| {
        let mut sim = BattleSim::at_level(12, starting_wall, seats, g.seed, 10);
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
    let mut changed = seats;
    for seat in &mut changed {
        seat.skills.retain(|s| {
            !matches!(
                s.code.as_str(),
                "P02" | "T01" | "T05" | "T09" | "T29" | "P08" | "P05"
            )
        });
    }
    let static_board = replay(&changed);
    println!("(wall, damage) original={original:?} without growth={static_board:?}");
    assert_eq!(static_board.0, 0);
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
                    if g.wall > 0 && wins == 0 {
                        println!("first win n={n} {advanced} {plan:?} seed={seed}");
                    }
                    wins += usize::from(g.wall > 0);
                }
                println!("{n}p advanced={advanced} {plan:?} reached={reached:?} wins={wins}");
            }
        }
    }
}
