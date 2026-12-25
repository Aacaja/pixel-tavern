use super::*;
use protocol::FP_TICK_DT;

fn game(n: u8) -> FirepowerEngine {
    seeded_game(n, 17)
}
fn seeded_game(n: u8, seed: u64) -> FirepowerEngine {
    FirepowerEngine::new_with_seed(
        (0..n)
            .map(|i| EnginePlayer {
                device_id: i.to_string(),
                name: format!("P{i}"),
                avatar: i,
                title: String::new(),
                online: true,
            })
            .collect(),
        seed,
    )
}
fn act(g: &mut FirepowerEngine, index: u8, a: FpAction) -> Result<(), String> {
    g.handle_action(&index.to_string(), GameAction::Firepower(a))
        .map(|_| ())
}
fn view(g: &FirepowerEngine, index: u8) -> FirepowerView {
    let GameView::Firepower(v) = g.view_for(&index.to_string()) else {
        unreachable!()
    };
    v
}
fn ready(g: &mut FirepowerEngine, index: u8) {
    for _ in 0..5 {
        act(g, index, FpAction::Next).unwrap();
    }
    act(g, index, FpAction::Ready { ready: true }).unwrap();
}
fn night(g: &mut FirepowerEngine) {
    assert_eq!(g.stage, FpStage::Battle);
    for _ in 0..2000 {
        let (change, frame, outcome) = g.tick_realtime(FP_TICK_DT);
        let frame = frame.unwrap();
        assert_eq!(frame.turrets.len(), g.players.len());
        assert_eq!(frame.done, change);
        if frame.done {
            assert_eq!(g.is_finished(), outcome.is_some());
            return;
        }
    }
    panic!("night stalled")
}

#[test]
fn independent_prep_spectator_and_targeted_practice() {
    let mut g = game(4);
    let v = view(&g, 4);
    assert!(v.me.is_none() && v.personal.is_none());
    assert!(act(&mut g, 4, FpAction::Next).is_err());
    let before = serde_json::to_string(&view(&g, 0).personal).unwrap();
    act(&mut g, 0, FpAction::Practice { active: true }).unwrap();
    assert_eq!(view(&g, 0).stage, FpStage::Practice);
    assert_eq!(view(&g, 1).stage, FpStage::Prep);
    assert!(act(&mut g, 0, FpAction::Next).is_err());
    act(&mut g, 1, FpAction::Visit { index: 1 }).unwrap();
    let mut shots = 0;
    for _ in 0..=600 {
        let (_, global, _) = g.tick_realtime(FP_TICK_DT);
        assert!(global.is_none());
        for (id, frame) in g.take_practice_frames() {
            assert_eq!(id, "0");
            assert_eq!(frame.turrets[0].damage, 0);
            shots += frame.turrets[0].shots;
        }
    }
    assert!(shots > 0);
    assert_eq!(view(&g, 0).stage, FpStage::Prep);
    assert_eq!(
        before,
        serde_json::to_string(&view(&g, 0).personal).unwrap()
    );
}

#[test]
fn purchases_are_atomic_and_upgrades_are_gated() {
    let mut g = game(2);
    let p = &mut g.players[0];
    let route = p
        .personal
        .routes
        .iter()
        .position(|r| r.preview.is_empty() && r.name != "战利品")
        .unwrap() as u8;
    act(&mut g, 0, FpAction::Visit { index: route }).unwrap();
    let offer = g.players[0].personal.offers[0].clone();
    let buy = |slot| FpAction::Buy {
        id: offer.id,
        bag: true,
        slot: Some(slot),
        target: None,
    };
    assert!(act(&mut g, 0, buy(u8::MAX)).is_err());
    assert_eq!(g.players[0].seat.gold, 10);
    act(&mut g, 0, buy(0)).unwrap();
    assert!(act(&mut g, 0, buy(0)).is_err());
    assert!(act(&mut g, 1, FpAction::Sell { id: offer.id }).is_err());
    assert!(act(&mut g, 0, FpAction::Sell { id: 1 }).is_err());
    assert_eq!(g.players[0].seat.gold, 10 - offer.price);
    act(&mut g, 0, FpAction::Sell { id: offer.id }).unwrap();
    assert_eq!(g.players[0].seat.gold, 10 - offer.price + offer.price / 2);
    let p = &mut g.players[0];
    assert!(p.targets("B01", 0, 1).is_empty());
    assert_eq!(p.targets("B01", 0, 2), [1]);
    p.boost(
        FpRank {
            code: "E01".into(),
            rank: 0,
        },
        1,
        2,
    )
    .unwrap();
    for _ in 0..3 {
        p.boost(
            FpRank {
                code: "J04".into(),
                rank: 1,
            },
            1,
            2,
        )
        .unwrap()
    }
    assert!(p.targets("J04", 1, 2).is_empty());
    p.boost(
        FpRank {
            code: "B01".into(),
            rank: 0,
        },
        1,
        2,
    )
    .unwrap();
    assert_eq!(p.seat.deck[0].loot.len(), 3);
    assert_eq!(p.seat.deck[0].enchant, "E01");
}

#[test]
fn bank_and_toolbox_pay_once_per_night_across_storage_swaps() {
    let mut g = game(1);
    let p = &mut g.players[0];
    p.begin_day(4);
    for (code, id, bag) in [("B67", 100, true), ("B63", 101, false)] {
        let item = FpItem {
            id,
            code: code.into(),
            rank: 2,
            ..Default::default()
        };
        p.add(item, bag, None).unwrap();
    }
    p.after_night(4);
    assert_eq!(p.personal.bag[0].bank, 3);
    assert_eq!(p.personal.reward.len(), 1);
    assert_eq!(p.personal.reward[0].rank, 1);

    p.begin_day(5);
    // Move the toolbox onto the bank, swapping their containers.
    p.prep(FpAction::Move {
        id: 101,
        bag: true,
        slot: 0,
    })
    .unwrap();
    p.after_night(5);
    assert_eq!(p.seat.deck[1].bank, 6);
    assert_eq!(p.personal.reward.len(), 1);
    assert_eq!(p.personal.reward[0].rank, 1);
    let gold = p.seat.gold;
    p.prep(FpAction::Sell { id: 100 }).unwrap();
    assert_eq!(p.seat.gold, gold + data::price("B67", 2) / 2 + 6);
}

#[test]
fn stored_toolbox_uses_overflow_tray_and_board_effects_stay_inactive() {
    let mut g = game(1);
    g.day = 2;
    let p = &mut g.players[0];
    p.begin_day(2);
    let codes = [
        "B63", "B62", "B02", "B64", "B66", "J01", "J01", "J01", "J01", "J01",
    ];
    for (i, code) in codes.into_iter().enumerate() {
        let item = FpItem {
            id: 100 + i as u32,
            code: code.into(),
            rank: 1,
            ..Default::default()
        };
        p.add(item, true, None).unwrap();
    }
    ready(&mut g, 0);
    night(&mut g);
    g.tick_realtime(FP_TICK_DT);
    let v = view(&g, 0);
    assert_eq!(v.repaired, 0);
    let storage = v.personal.unwrap();
    assert_eq!(storage.tray.len(), 1);
    assert_eq!(storage.tray[0].rank, 0);
    assert_eq!(storage.reward.len(), 1);
    assert_eq!(storage.tray[0].code, storage.reward[0].code);
    assert_eq!(storage.bag[2].damage, 0);
    assert_eq!(storage.bag[3].burn, 0);
}

#[test]
fn late_building_shops_and_rerolls_offer_affordable_pivots() {
    for (code, gold, diamond) in [("B10", 8, 16), ("B40", 14, 22), ("B55", 18, 28)] {
        assert_eq!(data::price(code, 2), gold);
        assert_eq!(data::price(code, 3), diamond);
    }
    let mut g = game(1);
    let p = &mut g.players[0];
    for day in 7..=12 {
        p.begin_day(day);
        let floor = if day >= 10 { 3 } else { 2 };
        for _ in 0..5 {
            let index = p
                .personal
                .routes
                .iter()
                .position(|r| r.preview.is_empty() && r.name != "战利品")
                .unwrap() as u8;
            p.prep(FpAction::Visit { index }).unwrap();
            let check = |p: &Player| {
                let offers = &p.personal.offers;
                assert_eq!(offers.len(), 4);
                assert!(offers.iter().any(|o| o.rank >= floor), "day {day}");
                for o in offers {
                    assert_eq!(o.price, data::price(&o.code, o.rank));
                }
            };
            check(p);
            p.prep(FpAction::Reroll).unwrap();
            check(p);
            p.prep(FpAction::Next).unwrap();
        }
    }
}

#[test]
fn coin_refunds_each_loot_purchase_whether_applied_or_stored() {
    for (rank, refund) in [(2, 1), (3, 2)] {
        let mut g = game(1);
        let p = &mut g.players[0];
        p.begin_day(10);
        p.learn("X13", rank, 10).unwrap();
        p.personal.routes = vec![protocol::FpRoute {
            name: "战利品".into(),
            preview: vec![],
        }];
        p.prep(FpAction::Visit { index: 0 }).unwrap();
        for target in [Some(1), None] {
            let gold = p.seat.gold;
            let offer = p.personal.offers[0].clone();
            p.prep(FpAction::Buy {
                id: offer.id,
                bag: target.is_none(),
                slot: None,
                target,
            })
            .unwrap();
            assert_eq!(p.seat.gold, gold - offer.price + refund);
        }
    }
}

#[test]
fn featured_routes_offer_real_purchases_and_keep_them_on_refresh() {
    let mut g = game(1);
    let p = &mut g.players[0];
    for day in 4..=12 {
        p.begin_day(day);
        let mut featured_stops = 0;
        for _ in 0..5 {
            let featured: Vec<_> = p
                .personal
                .routes
                .iter()
                .filter_map(|r| {
                    r.preview
                        .first()
                        .filter(|x| x.code.starts_with('B'))
                        .cloned()
                })
                .collect();
            if !featured.is_empty() {
                featured_stops += 1;
                assert_eq!(featured.len(), 2);
                assert_ne!(featured[0].code, featured[1].code);
                for item in &featured {
                    assert!(data::pool()[&item.code].day <= day);
                    assert_eq!(item.rank, if day >= 9 { 3 } else { 2 });
                }
                p.prep(FpAction::Visit { index: 0 }).unwrap();
                let offer = p.personal.offers[0].clone();
                assert_eq!(offer.code, featured[0].code);
                p.prep(FpAction::Reroll).unwrap();
                assert_eq!(p.personal.offers.len(), 5);
                assert_eq!(p.personal.offers[0].id, offer.id);
                p.prep(FpAction::Buy {
                    id: offer.id,
                    bag: true,
                    slot: None,
                    target: None,
                })
                .unwrap();
                assert!(p.personal.bag.iter().any(|item| item.code == offer.code));
                p.prep(FpAction::Sell { id: offer.id }).unwrap();
            }
            p.prep(FpAction::Next).unwrap();
        }
        assert_eq!(featured_stops, 1);
    }
}

#[test]
fn featured_buildings_can_appear_or_be_absent_on_their_former_guarantee_days() {
    for (day, code) in [(6, "B68"), (10, "B69")] {
        let mut appearances = 0;
        for seed in 0..32 {
            let mut g = seeded_game(1, seed);
            let p = &mut g.players[0];
            p.begin_day(day);
            for _ in 0..5 {
                if p.personal
                    .routes
                    .iter()
                    .flat_map(|r| &r.preview)
                    .any(|item| item.code == code)
                {
                    appearances += 1;
                }
                p.prep(FpAction::Next).unwrap();
            }
        }
        assert!(
            (1..32).contains(&appearances),
            "{code} appeared {appearances}/32 times"
        );
    }
}

#[test]
fn routes_and_merchants_obey_the_twelve_day_schedule() {
    assert_eq!(data::pool().len(), 203);
    let mut g = game(4);
    for p in &mut g.players {
        let mut altars = 0;
        for day in 1..=12 {
            if day > 1 {
                p.begin_day(day)
            }
            let mut encounters = vec![];
            for stop in 1..=5 {
                assert_eq!(p.seat.stop, stop);
                assert_eq!(p.personal.routes.len(), 3);
                let i = p
                    .personal
                    .routes
                    .iter()
                    .position(|r| !r.preview.is_empty() || r.name == "战利品")
                    .unwrap_or(0);
                p.prep(FpAction::Visit { index: i as u8 }).unwrap();
                let name = p.personal.location.clone();
                encounters.push(name.clone());
                if name == "祭坛" {
                    altars += 1
                }
                for o in &p.personal.offers {
                    let card = &data::pool()[&o.code];
                    if name != "祭坛" {
                        assert!(o.rank <= data::ceiling(day));
                    }
                    assert!(o.rank >= card.min && o.rank <= card.max)
                }
                if p.personal.reroll {
                    let skill = p
                        .personal
                        .offers
                        .iter()
                        .find(|o| data::pool()[&o.code].source == "商人")
                        .map(|o| o.id);
                    p.prep(FpAction::Reroll).unwrap();
                    if let Some(id) = skill {
                        assert!(p.personal.offers.iter().any(|o| o.id == id))
                    }
                    assert!(p.prep(FpAction::Reroll).is_err());
                }
                p.prep(FpAction::Next).unwrap();
            }
            for store in ["技能", "战利品"] {
                assert_eq!(encounters.iter().filter(|&s| s == store).count(), 1)
            }
            assert_eq!(
                encounters.iter().any(|s| s == "附魔"),
                matches!(day, 2 | 5 | 8 | 11)
            )
        }
        assert_eq!(altars, 2);
    }
}

#[test]
fn offline_seat_does_not_block_and_rejoins_the_same_cannon() {
    let mut g = game(2);
    ready(&mut g, 0);
    assert_eq!(g.stage, FpStage::Prep);
    g.set_player_online("1", false);
    assert!(g.tick_realtime(FP_TICK_DT).0);
    g.set_player_online("1", true);
    assert_eq!(view(&g, 1).me, Some(1));
    let before = g.wall;
    night(&mut g);
    assert_eq!(g.stage, FpStage::Report);
    assert_eq!(g.wall, before - g.lost + g.repaired);
    act(&mut g, 0, FpAction::Continue).unwrap();
    act(&mut g, 1, FpAction::Continue).unwrap();
    assert_eq!(g.day, 2);
    assert_eq!(g.players[1].seat.capacity, 6);
}

#[test]
fn death_is_final_and_repair_cannot_revive() {
    let mut g = game(1);
    g.wall = 1;
    g.players[0].seat.deck.push(FpItem {
        code: "B62".into(),
        slot: 2,
        rank: 3,
        ..Default::default()
    });
    ready(&mut g, 0);
    g.handle_aim("0", true, 0.2, 0.);
    night(&mut g);
    assert_eq!(g.wall, 0);
    assert!(!view(&g, 0).won && g.is_finished());
    assert!(act(&mut g, 0, FpAction::Continue).is_err());
}

#[test]
fn full_campaign_has_twelve_shared_nights_and_one_final_result() {
    for n in [1, 2, 4] {
        let mut g = game(n);
        // Deterministic high-output fixture keeps the test independent of future balance tuning.
        for p in &mut g.players {
            p.seat.deck[0].damage = 4000;
            p.seat.deck[0].rank = 3;
            p.seat.skills = vec![
                FpRank {
                    code: "F01".into(),
                    rank: 3,
                },
                FpRank {
                    code: "X17".into(),
                    rank: 3,
                },
            ];
        }
        for day in 1..=12 {
            assert_eq!(g.day, day);
            for i in 0..n {
                ready(&mut g, i)
            }
            night(&mut g);
            let v = view(&g, 0);
            assert_eq!(v.report.as_ref().unwrap().turrets.len(), n as usize);
            assert_eq!(v.won, day == 12);
            if day < 12 {
                for i in 0..n {
                    act(&mut g, i, FpAction::Continue).unwrap()
                }
            }
        }
        assert!(g.is_finished());
        assert!(g.tick_realtime(FP_TICK_DT).2.is_none());
    }
}

mod balance;

#[test]
fn difficulty_is_authoritative_and_locks_on_the_first_night() {
    let mut g = game(3);
    g.starter = 1;
    let set = |advanced| FpAction::Difficulty { advanced };
    assert!(view(&g, 1).can_set_difficulty);
    assert!(!view(&g, 0).advanced);
    for i in [0, 2, 3] {
        assert!(!view(&g, i).can_set_difficulty);
        assert!(act(&mut g, i, set(true)).is_err());
    }
    act(&mut g, 1, set(true)).unwrap();
    assert!((0..=3).all(|i| view(&g, i).advanced));
    g.set_player_online("1", false);
    assert!(view(&g, 0).can_set_difficulty);
    act(&mut g, 0, set(false)).unwrap();
    g.set_player_online("1", true);
    assert!(!view(&g, 0).can_set_difficulty);
    act(&mut g, 1, set(true)).unwrap();
    ready(&mut g, 0);
    assert!(!view(&g, 1).can_set_difficulty);
    assert!(act(&mut g, 1, set(false)).is_err());
    act(&mut g, 0, FpAction::Ready { ready: false }).unwrap();
    assert!(view(&g, 1).can_set_difficulty);
    act(&mut g, 0, FpAction::Ready { ready: true }).unwrap();
    ready(&mut g, 1);
    ready(&mut g, 2);
    assert!(act(&mut g, 1, set(false)).is_err());
    night(&mut g);
    for i in 0..3 {
        act(&mut g, i, FpAction::Continue).unwrap();
    }
    assert!(act(&mut g, 1, set(false)).is_err());
    let v = view(&g, 1);
    assert!(v.advanced && !v.can_set_difficulty && v.day == 2);
    assert_eq!(v.wave_hp, data::wave_hp(2, 3, true));
}

#[test]
fn reroll_keeps_merchant_specialty_after_buying_the_skill() {
    let mut g = game(1);
    let p = &mut g.players[0];
    let skill = data::pool()
        .iter()
        .find(|(_, c)| c.source == "商人" && c.shop == "机械师" && c.min == 0)
        .unwrap()
        .0;
    p.personal.routes = vec![protocol::FpRoute {
        name: "技能".into(),
        preview: vec![FpRank {
            code: skill.clone(),
            rank: 0,
        }],
    }];
    p.prep(FpAction::Visit { index: 0 }).unwrap();
    p.prep(FpAction::Buy {
        id: p.personal.offers[0].id,
        bag: false,
        slot: None,
        target: None,
    })
    .unwrap();
    p.prep(FpAction::Reroll).unwrap();
    assert_eq!(data::pool()[&p.personal.offers[0].code].shop, "机械");
}
