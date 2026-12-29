use super::*;
use protocol::{FpItem, FpRank, FP_TICK_DT};

fn game(n: u8) -> FirepowerEngine {
    let mut g = seeded_game(n, 17);
    for p in &mut g.players {
        p.add(
            FpItem {
                id: 900,
                code: "B01".into(),
                ..Default::default()
            },
            false,
            None,
        )
        .unwrap();
    }
    g
}
fn seeded_game(n: u8, seed: u64) -> FirepowerEngine {
    let mut g = FirepowerEngine::new_with_seed(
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
    );
    for p in &mut g.players {
        pick(p);
    }
    g
}
fn pick(p: &mut Player) {
    while !p.seat.choices.is_empty() {
        let choice = p
            .seat
            .choices
            .iter()
            .position(|k| matches!(k.code.as_str(), "K07" | "K09" | "K10" | "K12" | "K19"))
            .unwrap_or(0) as u8;
        p.prep(FpAction::Event {
            choice,
            target: None,
        })
        .unwrap();
    }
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
            if let Some(end) = outcome {
                if g.wall > 0 {
                    assert_eq!(end.stat_deltas.len(), g.players.len());
                    assert!(end
                        .stat_deltas
                        .iter()
                        .all(|d| d.firepower_clear == Some(g.ascension)));
                } else {
                    assert!(end.stat_deltas.is_empty());
                }
            }
            return;
        }
    }
    panic!("night stalled")
}

#[test]
fn each_boss_matches_the_forecast_for_the_whole_table() {
    for (day, kind) in [(4, 5), (7, 6), (10, 7), (12, 8)] {
        for seed in [0, 1 << day] {
            let mut g = seeded_game(2, seed);
            g.day = day - 1;
            let expected = Some((day, kind, seed != 0));
            assert_eq!(view(&g, 0).forecast, expected);
            assert_eq!(view(&g, 1).forecast, expected);
            g.day = day;
            let intel = view(&g, 0);
            assert_eq!(intel.forecast, expected);
            assert_eq!(intel.wave[kind as usize], 1);
            assert_eq!(intel.alternate, seed != 0);
            for p in &mut g.players {
                p.seat.ready = true;
            }
            assert!(g.advance_if_ready());
            let frame = g.tick_realtime(FP_TICK_DT).1.unwrap();
            let boss = frame.enemies.iter().find(|m| m.kind == kind).unwrap();
            assert_eq!(boss.flags & (1 << 8) != 0, intel.alternate);
            assert_eq!(boss.armor, intel.armor[kind as usize]);
        }
    }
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
    act(&mut g, 1, FpAction::Next).unwrap();
    act(
        &mut g,
        0,
        FpAction::Range {
            group: true,
            armor: 40,
        },
    )
    .unwrap();
    let mut shots = 0;
    let mut damage = 0;
    for _ in 0..=600 {
        let (_, global, _) = g.tick_realtime(FP_TICK_DT);
        assert!(global.is_none());
        for (id, frame) in g.take_practice_frames() {
            assert_eq!(id, "0");
            assert_eq!(frame.enemies.len(), 7);
            assert!(frame.enemies.iter().all(|m| m.armor == 40));
            damage = frame.turrets[0].damage;
            shots += frame.turrets[0].shots;
        }
    }
    assert!(shots > 0 && damage > 0);
    assert_eq!(view(&g, 0).stage, FpStage::Prep);
    assert_eq!(
        before,
        serde_json::to_string(&view(&g, 0).personal).unwrap()
    );
}

#[test]
fn opening_and_auto_upgrade_are_atomic_even_for_stored_items() {
    let mut g = seeded_game(2, 2);
    for p in &g.players {
        assert!(p.seat.deck.is_empty());
        assert_eq!(p.personal.location, "武器");
        assert_eq!(p.personal.offers.len(), 4);
        assert!(p.personal.offers.iter().all(|o| data::gun(&o.code)));
    }
    let offer = g.players[0].personal.offers[0].clone();
    let buy = |id, slot| FpAction::Buy {
        id,
        bag: true,
        slot: Some(slot),
        target: None,
    };
    assert!(act(&mut g, 0, buy(offer.id, u8::MAX)).is_err());
    assert_eq!(g.players[0].seat.gold, 10);
    act(&mut g, 0, buy(offer.id, 0)).unwrap();
    assert!(act(&mut g, 0, buy(offer.id, 0)).is_err());
    let p = &mut g.players[0];
    p.seat.gold = 200;
    p.boost(
        FpRank {
            code: "E01".into(),
            rank: 0,
        },
        offer.id,
        1,
    )
    .unwrap();
    for _ in 0..3 {
        p.boost(
            FpRank {
                code: "J04".into(),
                rank: 1,
            },
            offer.id,
            1,
        )
        .unwrap();
    }
    assert!(p.targets("J04", 1, 1).is_empty());
    for rank in 0..3 {
        for _ in 0..40 {
            p.personal.reroll = true;
            p.reroll().unwrap();
            if let Some(o) = p.personal.offers.iter().find(|o| o.code == offer.code) {
                assert_eq!(o.rank, rank);
                p.prep(buy(o.id, 0)).unwrap();
                break;
            }
        }
        let item = &p.personal.bag[0];
        assert_eq!(item.rank, rank + 1);
        assert_eq!(item.loot.len(), 3);
        assert_eq!(item.enchant, "E01");
    }
    for _ in 0..10 {
        p.personal.reroll = true;
        p.reroll().unwrap();
        assert!(p.personal.offers.iter().all(|o| o.code != offer.code));
    }
}

#[test]
fn no_weapon_required_to_leave_shop_stash_sell_or_fight() {
    let mut g = seeded_game(2, 2);
    ready(&mut g, 0);
    let id = g.players[1].personal.offers[0].id;
    act(
        &mut g,
        1,
        FpAction::Buy {
            id,
            bag: false,
            slot: Some(0),
            target: None,
        },
    )
    .unwrap();
    act(
        &mut g,
        1,
        FpAction::Move {
            id,
            bag: true,
            slot: 0,
        },
    )
    .unwrap();
    act(&mut g, 1, FpAction::Sell { id }).unwrap();
    ready(&mut g, 1);
    night(&mut g);
}

#[test]
fn inserting_last_item_shifts_a_mixed_width_row() {
    let mut g = game(1);
    let p = &mut g.players[0];
    for (id, code) in [(901, "B02"), (902, "B18")] {
        p.add(
            FpItem {
                id,
                code: code.into(),
                ..Default::default()
            },
            false,
            None,
        )
        .unwrap();
    }
    p.move_item(902, false, 0).unwrap();
    assert_eq!(
        p.seat
            .deck
            .iter()
            .map(|b| (b.id, b.slot))
            .collect::<Vec<_>>(),
        [(902, 0), (900, 1), (901, 3)]
    );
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
        pick(p);
        let floor = if day >= 10 { 3 } else { 2 };
        for _ in 0..5 {
            let Some(index) = p.personal.routes.iter().position(|r| r.name == "全物品店")
            else {
                p.prep(FpAction::Next).unwrap();
                continue;
            };
            p.prep(FpAction::Visit { index: index as u8 }).unwrap();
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
fn investments_and_loans_change_later_income() {
    let mut g = game(1);
    let p = &mut g.players[0];
    p.personal.location = "商会投资".into();
    p.start_event(1).unwrap();
    assert_eq!(p.seat.gold, 10);
    p.personal.location = "战争贷款".into();
    p.start_event(0).unwrap();
    assert_eq!(p.seat.gold, 17);
    p.begin_day(2);
    assert_eq!(p.seat.gold, 30);
}

#[test]
fn free_events_pay_once_and_full_storage_uses_the_tray() {
    for (event, income, loot) in [
        ("搬运", 3, false),
        ("押运", 4, false),
        ("战争贷款", 7, false),
        ("战利品", 0, true),
    ] {
        let mut g = game(1);
        let p = &mut g.players[0];
        p.seat.gold = 0;
        for _ in 0..10 {
            p.gift(1, 0);
        }
        p.personal.reward.clear();
        p.personal.routes = vec![protocol::FpRoute {
            name: event.into(),
            ..Default::default()
        }];
        p.prep(FpAction::Visit { index: 0 }).unwrap();
        assert!(p.prep(FpAction::Visit { index: 0 }).is_err());
        assert!(p.prep(FpAction::Reroll).is_err());
        assert_eq!(p.seat.gold, income);
        assert_eq!(p.personal.reward.len(), usize::from(loot));
        assert_eq!(p.personal.tray.len(), usize::from(loot));
        assert!(p.personal.offers.is_empty());
        p.prep(FpAction::Next).unwrap();
        assert!(p.personal.reward.is_empty());
        assert_eq!(p.seat.stop, 2);
    }
}

#[test]
fn rare_buildings_are_regular_random_offers_after_unlock() {
    for (day, code) in [(6, "B68"), (10, "B69")] {
        let mut appearances = 0;
        for seed in 0..256 {
            let mut g = seeded_game(1, seed);
            let p = &mut g.players[0];
            p.begin_day(day);
            pick(p);
            p.add(
                FpItem {
                    id: 900,
                    code: "B01".into(),
                    ..Default::default()
                },
                false,
                None,
            )
            .unwrap();
            p.personal.routes = vec![protocol::FpRoute {
                name: "全物品店".into(),
                ..Default::default()
            }];
            p.prep(FpAction::Visit { index: 0 }).unwrap();
            if let Some(o) = p.personal.offers.iter().find(|o| o.code == code) {
                appearances += 1;
                p.prep(FpAction::Buy {
                    id: o.id,
                    bag: true,
                    slot: None,
                    target: None,
                })
                .unwrap();
                assert_eq!(p.personal.bag[0].code, code);
            }
        }
        assert!(
            (1..256).contains(&appearances),
            "{code} appeared {appearances}/256 times"
        );
    }
}

#[test]
fn routes_and_merchants_obey_the_twelve_day_schedule() {
    let mut g = game(4);
    for p in &mut g.players {
        for day in 1..=12 {
            if day > 1 {
                p.begin_day(day);
                pick(p);
            }
            let mut seen = std::collections::HashSet::new();
            for stop in 1..=5 {
                assert_eq!(p.seat.stop, stop);
                if (day, stop) != (1, 1) {
                    let routes = &p.personal.routes;
                    assert_eq!(routes.len(), 3);
                    assert_eq!(
                        routes
                            .iter()
                            .filter(|r| shop::SHOPS.contains(&r.name.as_str()))
                            .count(),
                        1
                    );
                    for r in routes
                        .iter()
                        .filter(|r| !shop::SHOPS.contains(&r.name.as_str()))
                    {
                        assert!(seen.insert(r.name.clone()));
                    }
                    assert!(routes
                        .iter()
                        .all(|r| r.preview.len() == usize::from(r.name == "附魔")));
                    let index = routes
                        .iter()
                        .position(|r| shop::SHOPS.contains(&r.name.as_str()))
                        .unwrap();
                    p.prep(FpAction::Visit { index: index as u8 }).unwrap();
                }
                let before = p.seat.gold;
                for rerolled in [false, true] {
                    if rerolled {
                        p.prep(FpAction::Reroll).unwrap();
                    }
                    assert_eq!(p.personal.offers.len(), 4);
                    for o in &p.personal.offers {
                        let card = &data::pool()[&o.code];
                        assert_eq!(
                            card.source,
                            if p.personal.location == "战利品店" {
                                "战利品"
                            } else {
                                "建筑"
                            }
                        );
                        assert!((card.min..=card.max).contains(&o.rank));
                        assert!(o.rank <= data::ceiling(day));
                    }
                }
                assert_eq!(p.seat.gold, before - 2);
                p.prep(FpAction::Next).unwrap();
            }
            assert_eq!(
                p.seat.skills.len(),
                1 + usize::from(day >= 6) + usize::from(day >= 11)
            );
        }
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
            p.seat.deck[0].damage = 40000;
            p.seat.bonus = 1000;
            p.seat.deck[0].code = "B04".into();
            p.add(
                FpItem {
                    code: "B53".into(),
                    id: 999,
                    rank: 3,
                    ..Default::default()
                },
                false,
                Some(2),
            )
            .unwrap();
            p.seat.deck[0].rank = 3;
            p.seat.skills[0].code = "K12".into();
        }
        for day in 1..=12 {
            assert_eq!(g.day, day);
            for i in 0..n {
                pick(&mut g.players[i as usize]);
                ready(&mut g, i)
            }
            night(&mut g);
            let v = view(&g, 0);
            assert_eq!(v.report.as_ref().unwrap().turrets.len(), n as usize);
            assert_eq!(v.won, day == 12);
            assert!(v.wall > 0, "{n} seats, night {day}");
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
fn difficulty_is_locked_at_start_and_unlocks_only_in_order() {
    let mut g = game(3);
    g.ascension = 7;
    for i in 0..3 {
        assert!(act(&mut g, i, FpAction::Difficulty { advanced: false }).is_err());
        assert_eq!(view(&g, i).ascension, 7);
        assert!(!view(&g, i).can_set_difficulty);
    }
    let mut stats = protocol::PlayerStats::default();
    for level in [7, 0, 0, 2, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] {
        let before = stats.firepower_unlocked;
        protocol::StatDelta {
            firepower_clear: Some(level),
            ..Default::default()
        }
        .apply_to(&mut stats);
        assert_eq!(
            stats.firepower_unlocked,
            before + u8::from(level == before && before < 10)
        );
    }
    assert_eq!(stats.firepower_unlocked, 10);
}

#[test]
fn skill_choice_precedes_opening_and_cannot_be_replayed() {
    let mut p = Player::new(
        0,
        EnginePlayer {
            device_id: "a".into(),
            name: "A".into(),
            online: true,
            avatar: 0,
            title: String::new(),
        },
        StdRng::seed_from_u64(6),
    );
    assert_eq!(p.seat.choices.len(), 3);
    assert!(p.prep(FpAction::Next).is_err());
    pick(&mut p);
    assert_eq!(p.personal.location, "武器");
    assert!(p
        .prep(FpAction::Event {
            choice: 0,
            target: None
        })
        .is_err());
    assert_eq!(p.seat.skills.len(), 1);
}

#[test]
fn events_follow_their_own_day_gates() {
    for seed in 0..32 {
        let mut g = seeded_game(1, seed);
        let p = &mut g.players[0];
        for day in 1..=12 {
            p.begin_day(day);
            pick(p);
            for stop in 1..=5 {
                p.seat.stop = stop;
                p.routes(day);
                for r in &p.personal.routes {
                    assert!(day >= [1, 2, 6, 9][r.quality as usize]);
                }
            }
        }
    }
}
#[test]
fn trading_in_checks_exact_buildings_and_commits_once() {
    let mut g = game(1);
    let p = &mut g.players[0];
    p.personal.offers = vec![protocol::FpOffer {
        id: 901,
        code: "B02".into(),
        price: 4,
        ..Default::default()
    }];
    p.seat.deck[0].sale = 2;
    p.seat.gold = 1;
    let swap = |sell| FpAction::TradeIn {
        id: 901,
        slot: 0,
        sell,
    };
    assert!(act(&mut g, 0, swap(vec![900])).is_err());
    assert_eq!(g.players[0].seat.deck[0].id, 900);
    g.players[0].seat.gold = 2;
    assert!(act(&mut g, 0, swap(vec![])).is_err());
    act(&mut g, 0, swap(vec![900])).unwrap();
    assert_eq!(g.players[0].seat.deck[0].id, 901);
    assert_eq!(g.players[0].seat.gold, 0);
    assert!(act(&mut g, 0, swap(vec![900])).is_err());
}

#[test]
fn new_merchants_and_final_day_obey_price_stock_and_event_gates() {
    let mut game = game(1);
    let p = &mut game.players[0];
    p.begin_day(12);
    pick(p);
    for shop in &shop::SHOPS {
        p.personal.routes = vec![protocol::FpRoute {
            name: shop.to_string(),
            ..Default::default()
        }];
        p.visit(0).unwrap();
        for roll in 0..2 {
            if roll == 1 {
                p.reroll().unwrap();
            }
            assert_eq!(p.personal.offers.len(), 4);
            for (i, o) in p.personal.offers.iter().enumerate() {
                assert_eq!(o.shelf as usize, i);
                assert!(data::available(&o.code, 12));
                match *shop {
                    "传奇商人" => assert_eq!(o.rank, 3),
                    "黑市军火商" => assert!(o.rank >= 2),
                    "遗迹收藏家" => assert!(!o.enchant.is_empty()),
                    _ => {}
                }
            }
        }
    }
    for _ in 0..100 {
        assert!(!matches!(
            p.roll_event(12).name.as_str(),
            "军火订单" | "战争贷款" | "猎杀委托" | "商会投资"
        ));
    }
}

#[test]
fn selected_service_effects_end_at_dawn_and_reservation_lasts_one_stop() {
    let mut g = game(1);
    let p = &mut g.players[0];
    for name in ["应急改装", "战术演习", "精密装填"] {
        p.personal.location = name.into();
        p.start_event(0).unwrap();
        p.resolve_event(0, Some(900)).unwrap();
    }
    assert_eq!(p.public_seat().deck[0].ultimate.as_ref().unwrap().shots, 7);
    p.after_night(1);
    assert!(!p.seat.deck[0].extra_round);
    assert_eq!(p.public_seat().deck[0].ultimate.as_ref().unwrap().shots, 6);
    p.personal.location = "军需预订".into();
    p.start_event(0).unwrap();
    let choice = p.personal.event_options[0].clone();
    p.resolve_event(0, None).unwrap();
    p.prep(FpAction::Next).unwrap();
    assert!(p.personal.routes.iter().any(|r| r.name == choice));
    assert!(p.reserved.is_none());
}

#[test]
fn preview_matches_upgrade_and_core_uses_unlocked_capacity() {
    let mut g = game(1);
    let p = &mut g.players[0];
    p.seat.skills[0].code = "K05".into();
    p.seat.deck[0].slot = 1;
    p.add(
        FpItem {
            id: 901,
            code: "B10".into(),
            slot: 3,
            rank: 1,
            ..Default::default()
        },
        false,
        Some(3),
    )
    .unwrap();
    assert!(p.public_seat().deck[0].links.iter().any(|s| s == "核心"));
    p.personal.event_targets = vec![900];
    p.personal.location = "熟练铁匠".into();
    let stats = p.previews().into_iter().find(|r| r.source == 0).unwrap();
    assert_eq!((stats.before.shots, stats.after.shots), (4, 6));
    p.personal.offers = vec![protocol::FpOffer {
        code: "E01".into(),
        id: 902,
        targets: vec![900],
        ..Default::default()
    }];
    let preview = p.previews().into_iter().find(|r| r.source == 902).unwrap();
    assert_eq!((preview.before.fire, preview.after.fire), (0, 1));
    p.boost(
        FpRank {
            code: "E01".into(),
            rank: 0,
        },
        900,
        1,
    )
    .unwrap();
    let seat = p.public_seat();
    assert_eq!(
        preview.after.fire,
        seat.deck[0].ultimate.as_ref().unwrap().fire
    );
}
