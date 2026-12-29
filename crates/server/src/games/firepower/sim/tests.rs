use super::*;
use protocol::{FpItem, FpRank};

fn seat(deck: &[(u8, u8, u8)], skills: &[&str]) -> FpSeatView {
    FpSeatView {
        deck: deck
            .iter()
            .map(|&(slot, id, rank)| FpItem {
                slot,
                code: format!("B{id:02}"),
                rank,
                ..FpItem::default()
            })
            .collect(),
        skills: skills
            .iter()
            .map(|&s| FpRank {
                code: s.to_string(),
                rank: 3,
            })
            .collect(),
        ..FpSeatView::default()
    }
}

fn run(sim: &mut BattleSim) -> FpBattleFrame {
    for _ in 0..1800 {
        let frame = sim.step();
        if frame.done {
            return frame;
        }
    }
    panic!("night did not finish")
}

#[test]
fn all_nights_spawn_on_tick_zero_and_scale_to_real_seats() {
    for level in [0, 10] {
        for n in 1..=4 {
            for i in 0..12 {
                let mut sim = BattleSim::at_level(
                    i as u8 + 1,
                    100,
                    &vec![FpSeatView::default(); n],
                    77,
                    level,
                );
                let frame = sim.step();
                if i == 0 {
                    assert_eq!(frame.enemies.len(), if level == 10 { 10 } else { 7 });
                    let expected = (35 * n as i32 * (100 + i32::from(level) * 3) + 50) / 100;
                    assert!(frame.enemies.iter().all(|m| m.hp == expected));
                }
                if matches!(i, 3 | 6 | 9 | 11) {
                    let bosses = frame.enemies.iter().filter(|m| m.kind >= 5).count();
                    assert_eq!(bosses, if level == 10 { 2 } else { 1 });
                }
                if i == 11 {
                    let boss = frame.enemies.iter().find(|m| m.kind == 8).unwrap();
                    assert_eq!(
                        boss.hp,
                        if level == 10 { 390000 } else { 300000 } * n as i32
                    );
                }
                let preview = data::encounter(i as u8 + 1, 77, level);
                let hp = data::level_hp(i as u8 + 1, n, level);
                assert!(frame
                    .enemies
                    .iter()
                    .all(|e| e.max_hp == hp[e.kind as usize]));
                for (kind, count) in preview.iter().enumerate() {
                    assert_eq!(
                        frame
                            .enemies
                            .iter()
                            .filter(|m| m.kind as usize == kind)
                            .count(),
                        *count as usize
                    );
                }
                assert_eq!(
                    frame
                        .enemies
                        .iter()
                        .find(|m| m.flags & 64 != 0)
                        .map(|m| m.kind),
                    data::elite(i as u8 + 1, 77)
                );
                assert_eq!(frame.turrets.len(), n);
                assert_eq!(
                    frame.enemies.iter().filter(|m| m.flags & 64 != 0).count(),
                    usize::from(matches!(i + 1, 3 | 6 | 9))
                );
            }
        }
    }
}

#[test]
fn empty_range_allows_firing_without_on_hit_procs() {
    let s = seat(
        &[(0, 1, 1), (2, 16, 1), (3, 2, 1), (4, 8, 3), (6, 9, 1)],
        &["K07", "K21"],
    );
    let mut sim = BattleSim::new(0, 100, &[s], 3);
    let frame = run(&mut sim);
    assert_eq!(frame.time, 30.);
    assert_eq!(frame.wall, 100);
    assert!(frame.turrets[0].shots > 40);
    let p = &sim.players[0];
    assert_eq!(p.hits, 0);
    assert!(p.bonus > 0);
    assert_eq!(p.crit, 0);
    assert_eq!(p.deck[3].rounds, 0);
    assert!(p.deck[4].rounds > 0);
}

#[test]
fn doubled_shots_require_a_single_weapon() {
    let mut s = seat(&[(0, 1, 1), (2, 18, 0)], &["K01"]);
    let p = Turret::new(&s, 6.);
    assert_eq!(p.firing_stats(0).shots, 12);
    s.deck.push(FpItem {
        slot: 3,
        code: "B08".to_string(),
        rank: 2,
        ..FpItem::default()
    });
    let p = Turret::new(&s, 6.);
    assert_eq!(p.firing_stats(0).shots, 6);
}

#[test]
fn swarm_counts_each_small_item_and_buffs_the_whole_board() {
    let s = seat(
        &[(0, 12, 1), (1, 12, 1), (2, 1, 0), (4, 31, 2), (7, 69, 2)],
        &["K02"],
    );
    let p = Turret::new(&s, 6.);
    assert_eq!(p.panel(0).damage, 0);
    assert_eq!(p.panel(2).damage, 13);
    assert_eq!(p.panel(3).damage, 68);
    assert_eq!(p.panel(4).damage, 68);
    for i in 0..s.deck.len() {
        assert_eq!(p.panel(i).crit, 10);
    }
}

#[test]
fn lone_weapon_doubles_new_rounds_on_the_panel_and_in_flight() {
    for (skills, growth) in [(vec!["K01"], 2), (vec!["K01", "K09"], 4)] {
        let mut sim = BattleSim::new(12, 100, &[seat(&[(0, 71, 2)], &skills)], 42);
        for round in 1..=3 {
            while sim.tick < 80 * round {
                sim.step();
            }
            let frame = sim.step();
            let shots = 8 + (round - 1) * growth;
            assert_eq!(sim.shots.len(), shots as usize);
            assert_eq!(frame.turrets[0].panels[0].shots, shots + growth);
        }
    }
    let mut crossbow = Turret::new(&seat(&[(0, 86, 1)], &["K01"]), 6.);
    assert_eq!(crossbow.panel(0).shots, 6);
    crossbow.critical(Some(0), 1);
    crossbow.critical(Some(0), 2);
    assert_eq!(crossbow.panel(0).shots, 10);
}

#[test]
fn no_wall_shields_or_duplicate_breaches() {
    let mut sim = BattleSim::new(1, 100, &[FpSeatView::default()], 42);
    assert_eq!(run(&mut sim).wall, 86);
    assert_eq!(sim.step().wall, 86);
    let mut sim = BattleSim::new(12, 30, &[FpSeatView::default()], 42);
    assert_eq!(run(&mut sim).wall, 0);
}

#[test]
fn array_only_charges_from_other_cards_including_elemental_hits() {
    let mut loadout = seat(&[(0, 77, 2), (3, 81, 1)], &[]);
    loadout.crit = 100;
    let mut sim = BattleSim::new(4, 100, &[loadout], 0);
    sim.players[0].deck[0].loaded = 240;
    sim.step();
    sim.step();
    assert_eq!(sim.players[0].deck[0].loaded, 1);
    sim.element_hit(0, Some(0), 0, 1, false);
    assert_eq!(sim.players[0].deck[0].loaded, 1);
    sim.element_hit(0, Some(1), 0, 1, false);
    assert_eq!(sim.players[0].deck[0].loaded, 41);
}

#[test]
fn heavy_shell_groups_four_pellets_keeps_remainder_and_bounces_to_distinct_targets() {
    for (rank, hits, multiplier) in [(2, 4, 7), (3, 6, 9)] {
        let mut sim = BattleSim::new(0, 100, &[seat(&[(0, 1, 1), (2, 91, rank)], &[])], 0);
        sim.practice_targets(true, 0);
        sim.players[0].deck[0].loaded = 100;
        for _ in 0..17 {
            sim.step();
        }
        assert_eq!(sim.players[0].shots, 3);
        assert_eq!(sim.players[0].damage, hits * 5 * multiplier + 2 * 5);
        assert_eq!(
            sim.mobs.iter().filter(|m| m.hp < m.max_hp).count() as i32,
            hits
        );
    }
}

#[test]
fn heavy_round_retargets_an_unvisited_enemy_when_an_ally_steals_the_kill() {
    let mut sim = BattleSim::new(0, 100, &[seat(&[(0, 1, 0), (2, 91, 2)], &[])], 0);
    sim.practice_targets(true, 0);
    sim.players[0].deck[0].loaded = 100;
    for _ in 0..6 {
        sim.step();
    }
    let next = sim.shots[0].target.unwrap();
    sim.mobs[next].hp = 0;
    for _ in 0..7 {
        sim.step();
    }
    assert_eq!(sim.players[0].damage, 4 * 5 * 7);
    assert_eq!(
        sim.mobs
            .iter()
            .filter(|m| m.live() && m.hp < m.max_hp)
            .count(),
        4
    );
}

#[test]
fn conduction_expires_and_never_reflects_to_a_single_enemy() {
    for (group, duration, hits) in [(false, 2, 1), (true, 1, 1), (true, 2, 2)] {
        let mut sim = BattleSim::new(0, 100, &[seat(&[(0, 100, 1)], &[])], 0);
        sim.practice_targets(group, 80);
        sim.step();
        sim.mobs[0].conductive = duration;
        sim.mobs[0].electric_card = 100;
        sim.element_hit(0, None, 0, 100, true);
        assert_eq!(sim.players[0].hits, hits);
        assert_eq!(sim.players[0].damage, 100 * hits);
        assert_eq!(sim.players[0].deck[0].report.support, (hits - 1) as u32);
    }
}

#[test]
fn shared_conduction_relays_one_hit_without_a_recursive_chain() {
    let mut sim = BattleSim::new(
        1,
        100,
        &[seat(&[(0, 100, 3)], &[]), seat(&[(0, 2, 0)], &[])],
        0,
    );
    for p in &mut sim.players {
        p.deck[0].loaded = 60;
    }
    for _ in 0..6 {
        sim.step();
    }
    assert_eq!(sim.players[0].reactions, 1);
    assert_eq!(sim.players[1].damage, 24);
    assert_eq!(sim.players[1].hits, 2);
    assert_eq!(
        sim.mobs.iter().filter(|m| m.conductive > sim.tick).count(),
        6
    );
}

#[test]
fn teammates_feed_coil_and_get_credit_for_cross_player_reactions() {
    let mut sim = BattleSim::new(
        0,
        100,
        &[
            seat(&[(0, 101, 2), (2, 97, 2)], &[]),
            seat(&[(0, 2, 2)], &[]),
        ],
        0,
    );
    sim.practice_targets(true, 0);
    sim.step();
    sim.wet(0, 0, 80);
    assert_eq!(sim.players[0].panel(1).shots, 2);
    for _ in 0..20 {
        sim.element_hit(1, Some(0), 0, 5, false);
    }
    sim.step();
    sim.step();
    assert_eq!(sim.players[0].deck[0].rounds, 1);
    assert!(sim.mobs.iter().all(|m| m.conductive > 0));
    sim.element_hit(1, Some(0), 0, 5, false);
    sim.tick = 600;
    let f = sim.step();
    assert_eq!(f.links.len(), 1);
    let l = &f.links[0];
    assert_eq!((l.source, l.partner, l.count), (0, 1, 1));
    assert_eq!(f.turrets[0].cards[0].damage, f.turrets[0].damage);
    assert_eq!(f.turrets[0].cards[0].support, 1);
    assert_eq!(f.turrets[1].cards[0].damage, f.turrets[1].damage);
}

#[test]
fn boss_fracture_triggers_growth_but_does_not_stop_movement() {
    let mut sim = BattleSim::new(4, 100, &[seat(&[], &["K15", "K18"])], 0);
    for _ in 0..3 {
        sim.freeze(0, 0, 20);
    }
    assert_eq!(sim.players[0].bonus, 3);
    assert_eq!(sim.mobs[0].fracture, 20);
    assert!(sim.mobs[0].freeze <= 0);
    sim.mobs[0].armor = 0;
    sim.hurt(0, 0, 0, 100, 1, false);
    for _ in 0..21 {
        sim.step();
    }
    assert_eq!(sim.players[0].damage, 390);
    assert!(sim.mobs[0].x < 20.);
}

#[test]
fn same_tick_oil_and_fire_ignore_the_join_order() {
    for order in [[15, 12], [12, 15]] {
        let seats = order.map(|id| seat(&[(0, id, 1)], &[]));
        let mut sim = BattleSim::new(4, 100, &seats, 0);
        for p in &mut sim.players {
            p.deck[0].loaded = p.deck[0].spec.cd;
        }
        for _ in 0..6 {
            sim.step();
        }
        assert_eq!(sim.players.iter().map(|p| p.damage).sum::<i32>(), 10);
        assert_eq!(sim.mobs[0].oil, 0);
    }
}

#[test]
fn final_boss_thresholds_are_one_shot_and_cores_die_with_the_boss() {
    for seed in [0, 1 << 12] {
        let mut sim = BattleSim::new(12, 100, &[FpSeatView::default()], seed);
        sim.step();
        sim.mobs[0].hp = sim.mobs[0].max_hp * 7 / 10;
        sim.step();
        assert_eq!(sim.mobs.len(), 3);
        sim.mobs[0].hp = sim.mobs[0].max_hp * 4 / 10;
        sim.step();
        sim.step();
        if seed == 0 {
            assert_eq!(sim.mobs[0].armor, 15);
            assert!(sim.mobs[0].charging());
            assert_eq!(sim.mobs.len(), 3);
        } else {
            assert_eq!(sim.mobs.len(), 6);
            assert!(sim.mobs[1..].iter().all(|m| m.kind == 4));
        }
        sim.hurt(0, 0, 0, 1_000_000, 1, false);
        assert_eq!(sim.step().done, seed == 0);
    }
}

#[test]
fn both_final_bosses_must_die_even_with_shields_and_report_wall_hits() {
    for seed in [0, 1 << 12] {
        let mut s = seat(&[], &[]);
        s.shield = 15;
        let mut sim = BattleSim::new(12, 86, &[s], seed);
        assert_eq!(sim.mobs[0].alternate, seed != 0);
        let f = run(&mut sim);
        assert_eq!(f.wall, 0);
        assert_eq!(f.breaches.iter().map(|b| b.blocked).sum::<i32>(), 15);
        assert_eq!(f.breaches.iter().map(|b| b.lost).sum::<i32>(), 86);
        assert!(f.breaches.len() >= 5);
    }
}

#[test]
fn one_player_can_ignite_anothers_oil() {
    let mut sim = BattleSim::new(
        4,
        100,
        &[seat(&[(0, 15, 0)], &[]), seat(&[(0, 12, 1)], &[])],
        42,
    );
    // Prime the oil so the first flame lands on a coated target.
    sim.players[0].deck[0].loaded = 30;
    for _ in 0..46 {
        sim.step();
    }
    let m = &sim.mobs[0];
    assert_eq!(m.oil, 0);
    assert_eq!(m.fire, [0, 6, 0, 0]);
    assert_eq!(m.hp, m.max_hp - 10);
    assert_eq!(sim.players[1].reactions, 1);
}

#[test]
fn all_building_ranks_match_catalog_eligibility() {
    for (id, card) in data::pool().iter().filter(|(_, c)| c.source == "建筑") {
        for rank in card.min..=card.max {
            let building = FpItem {
                code: id.clone(),
                rank,
                ..FpItem::default()
            };
            let t = Turret::new(
                &FpSeatView {
                    deck: vec![building.clone()],
                    ..FpSeatView::default()
                },
                6.,
            );
            let a = t.deck[0].spec;
            if rank == 0 && a.cd > 0 {
                assert!(a.cd > 40, "{id} has a bronze cooldown of 2s or less");
            }
            if matches!(id.as_str(), "B15" | "B52" | "B54") {
                assert_eq!(a.cd, 60, "{id}");
            }
            if matches!(id.as_str(), "B32" | "B65" | "B70") {
                assert_eq!(a.cd, if rank == 3 { 40 } else { 60 }, "{id} rank {rank}");
            }
            assert_eq!(a.gun(), data::gun(id), "{id}");
            assert_eq!(a.weapon(), data::weapon(id), "{id}");
            assert_eq!(
                a.cd > 0 && id != "B69",
                data::accepts(&building, "J02"),
                "{id}"
            );
            assert_eq!(a.radius > 0., data::accepts(&building, "J08"), "{id}");
        }
    }
}

#[test]
fn manual_rays_miss_and_recover_without_counting_phantom_hits() {
    let mut sim = BattleSim::new(4, 100, &[seat(&[(0, 1, 0), (2, 8, 3)], &["P01"])], 7);
    sim.focus(0, Some(1));
    assert_eq!(sim.step().turrets[0].focus, Some(1));
    sim.aim(0, true, 0.1, 0.);
    for _ in 0..130 {
        sim.step();
    }
    assert!(sim.players[0].shots > 0);
    assert_eq!(sim.players[0].hits, 0);
    sim.aim(0, true, 18., 6.);
    for _ in 0..100 {
        sim.step();
    }
    assert_eq!(sim.players[0].hits, 4);
    assert_eq!(sim.players[0].deck[1].rounds, 0);
    assert_eq!(sim.players[0].focus, None);
    sim.focus(0, Some(u32::MAX));
    assert!(!sim.players[0].manual);
    assert_eq!(sim.players[0].focus, None);
}

#[test]
fn cooldown_cap_relics_and_enchant_replacement() {
    let mut s = seat(&[(0, 10, 3)], &[]);
    s.deck[0].loot = vec![
        FpRank {
            code: "J02".into(),
            rank: 3
        };
        3
    ];
    assert_eq!(Turret::new(&s, 6.).deck[0].spec.cd, 28);
    s.deck[0].loot = vec![FpRank {
        code: "J04".into(),
        rank: 3,
    }];
    s.deck[0].enchant = "E01".into();
    assert_eq!(Turret::new(&s, 6.).firing_stats(0).fire, 6);
    s.deck[0].enchant = "E03".into();
    assert_eq!(Turret::new(&s, 6.).deck[0].spec.fire, 0);
}

#[test]
fn empty_slots_break_a_link_and_triggered_shots_do_not_recurse() {
    let s = seat(&[(0, 2, 1), (1, 16, 1), (2, 2, 1), (3, 9, 1)], &["K21"]);
    let mut sim = BattleSim::new(0, 100, &[s.clone()], 17);
    run(&mut sim);
    assert!(sim.players[0].deck[3].rounds > 0);
    assert!(sim.players[0].deck[0].bonus > 0);
    assert!(sim.players[0].deck.iter().all(|c| c.dropped == 0));
    let mut cut = s;
    cut.deck[2].slot += 1;
    cut.deck[3].slot += 1;
    let mut sim = BattleSim::new(0, 100, &[cut], 17);
    run(&mut sim);
    assert_eq!(sim.players[0].deck[3].rounds, 0);
}

#[test]
fn burn_and_poison_decay_by_source_and_keep_credit() {
    let mut sim = BattleSim::new(4, 100, &[FpSeatView::default(), FpSeatView::default()], 13);
    let m = &mut sim.mobs[0];
    m.ignite(1, 2);
    m.ignite(0, 4);
    m.add_dot(Dot {
        owner: 1,
        poison: true,
        layers: 5,
        card: None,
    });
    for _ in 0..21 {
        sim.step();
    }
    assert_eq!(sim.mobs[0].fire, [2, 0, 0, 0]);
    assert_eq!(sim.players[0].damage, 6);
    assert_eq!(sim.players[1].damage, 8);
}

#[test]
fn bosses_resist_freezing_and_freeze_alone_cannot_swing_a_hammer() {
    let loadout = seat(&[(0, 37, 1)], &[]);
    let mut boss = BattleSim::new(4, 100, &[loadout.clone()], 60);
    for _ in 0..105 {
        boss.step();
    }
    boss.freeze(0, 0, 20);
    assert_eq!(boss.mobs[0].slowness(105), 30);
    assert_eq!(boss.players[0].deck[0].rounds, 0);
    let mut wave = BattleSim::new(1, 100, &[loadout], 60);
    for _ in 0..105 {
        wave.step();
    }
    for i in 0..wave.mobs.len() {
        wave.freeze(0, i, 20);
    }
    wave.step();
    assert_eq!(wave.players[0].deck[0].rounds, 0);
    assert_eq!(wave.players[0].kills, 0);
    assert!(wave
        .mobs
        .iter()
        .filter(|e| e.live())
        .all(|e| e.freeze > 105));
}

#[test]
fn hammer_stores_left_activations_until_the_right_timer_fires() {
    // A laser fills the hammer before the ice gun fires, without any status setup.
    let mut sim = BattleSim::new(
        4,
        100,
        &[seat(&[(0, 10, 1), (1, 37, 3), (3, 36, 1)], &[])],
        1,
    );
    for _ in 0..30 {
        if sim.tick % 10 == 0 {
            sim.players[0].deck[0].loaded = 40;
        }
        sim.step();
    }
    assert_eq!(sim.step().turrets[0].progress[1], 1.);
    for _ in 31..=60 {
        sim.step();
    }
    assert_eq!(sim.players[0].deck[1].counter, 0);
    assert_eq!(
        sim.step()
            .fx
            .iter()
            .filter(|e| e.weapon == 37 && e.kind == 0)
            .count(),
        6
    );
    let before = sim.players[0].damage;
    sim.step();
    assert_eq!(sim.players[0].damage - before, 6 * 81);
    for (left, right, slot, hits) in [(10, 14, 3, 1), (10, 14, 4, 0)] {
        let mut sim = BattleSim::new(
            4,
            100,
            &[seat(&[(0, left, 1), (1, 37, 3), (slot, right, 1)], &[])],
            1,
        );
        for _ in 0..41 {
            sim.step();
        }
        assert_eq!(
            sim.step()
                .fx
                .iter()
                .filter(|e| e.weapon == 37 && e.kind == 0)
                .count(),
            hits
        );
    }
}

#[test]
fn lightning_needs_distinct_timers_and_echoes_only_the_adjacent_gun() {
    for (third, slot, bolts, echoes) in [(10, 4, 0, 0), (54, 5, 1, 0), (54, 4, 1, 1)] {
        let deck = [
            (0, 10, 1),
            (1, 2, 1),
            (2, third, 2),
            (3, 39, 2),
            (slot, 40, 2),
        ];
        let mut sim = BattleSim::new(4, 100, &[seat(&deck, &[])], 9);
        for _ in 0..19 {
            if sim.tick == 0 {
                sim.players[0].deck[0].loaded = 30;
                sim.players[0].deck[1].loaded = 45;
                sim.players[0].deck[2].loaded = sim.players[0].deck[2].spec.cd - 20;
            }
            sim.step();
        }
        assert_eq!(sim.step().turrets[0].progress[3], 2. / 3.);
        for _ in 20..=22 {
            sim.step();
        }
        let p = &sim.players[0];
        assert_eq!(p.deck[3].rounds, bolts);
        assert_eq!(p.deck[4].rounds, echoes);
        assert_eq!(p.deck[4].natural, 0);
        // Extra shots from the rod never contribute toward the next cycle.
        assert_eq!(p.rod_sources.count_ones(), if bolts == 0 { 2 } else { 0 });
    }
}

#[test]
fn beams_feed_drums_and_furnaces_use_teammates_fire_without_consuming_it() {
    let mut sim = BattleSim::new(
        7,
        100,
        &[seat(&[(0, 10, 1), (1, 17, 3), (2, 40, 2)], &[])],
        8,
    );
    for _ in 0..32 {
        if sim.tick % 10 == 0 && sim.tick < 30 {
            sim.players[0].deck[0].loaded = 40;
        }
        sim.step();
    }
    assert_eq!(sim.players[0].deck[2].loaded, 31 + 20);

    let mut sim = BattleSim::new(7, 100, &[seat(&[], &[]), seat(&[(0, 31, 2)], &[])], 8);
    sim.mobs[0].ignite(0, 12);
    sim.players[1].deck[0].loaded = 60;
    sim.step();
    assert_eq!(sim.players[1].damage, 34); // 84 × 40% after turtle armor.
    assert_eq!(sim.mobs[0].fire, [12, 0, 0, 0]);
}

#[test]
fn mortar_opens_on_the_densest_cluster() {
    let mut sim = BattleSim::new(1, 100, &[seat(&[(0, 55, 2)], &[])], 5);
    for (i, enemy) in sim.mobs.iter_mut().enumerate() {
        enemy.x = if i == 0 { 4. } else { 14. };
        enemy.y = 6.;
    }
    sim.step();
    assert_eq!(sim.shots.len(), 1);
    assert_ne!(sim.shots[0].target.unwrap(), 0);
}

#[test]
fn sniper_multiplies_the_flat_modified_panel() {
    for q in 1..=3 {
        let mut sim = BattleSim::new(4, 100, &[seat(&[(0, 40, q), (2, 24, 0)], &[])], 8);
        assert_eq!(sim.players[0].deck[0].spec.damage, 40);
        for _ in 0..106 {
            sim.step();
        }
        assert_eq!(sim.players[0].damage, 170 * i32::from(q));
    }
}

#[test]
fn player_count_is_locked_at_nightfall_and_kills_are_shared() {
    let mut s = seat(&[(0, 1, 3), (2, 18, 2), (3, 4, 3)], &["K10"]);
    s.bonus = 1800;
    let p = seat(&[], &["K10"]);
    let mut sim = BattleSim::new(3, 100, &[s, p], 20);
    let end = run(&mut sim);
    assert!(sim.elite_killed().is_some());
    assert_eq!(end.turrets[1].kills, 0);
    assert_eq!(
        sim.players[1].counts[Event::Kill as usize],
        end.turrets[0].kills as i32
    );
    assert_eq!(sim.players[0].bonus, 1800 + sim.players[1].bonus);
}

#[test]
fn four_seats_keep_shot_feedback_even_in_dense_barrages() {
    let s = seat(
        &[(0, 4, 3), (2, 4, 3), (4, 4, 3), (6, 4, 3), (8, 4, 3)],
        &["K20", "K07", "K09"],
    );
    let mut sim = BattleSim::new(12, 100, &vec![s; 4], 12);
    let mut saw_shots = false;
    for _ in 0..80 {
        let f = sim.step();
        if f.fx.iter().any(|e| e.kind == 0) {
            saw_shots = true;
            for t in &f.turrets {
                assert!(f.fx.iter().any(|e| e.kind == 0 && e.seat == t.seat));
                assert!(t.shots >= 20);
            }
        }
    }
    assert!(saw_shots);
    for p in &sim.players {
        assert!(p.hits >= 40)
    }
}

#[test]
fn overlapping_manual_and_auto_targets_keep_independent_aim() {
    let s = seat(&[(0, 2, 0)], &[]);
    let mut sim = BattleSim::new(4, 100, &vec![s; 4], 555);
    sim.aim(1, true, 22., 0.);
    sim.aim(2, true, 22., 12.);
    sim.focus(3, Some(1));
    for _ in 0..75 {
        sim.step();
    }
    assert!(sim.players[0].hits > 0);
    assert_eq!(sim.players[1].hits, 0);
    assert_eq!(sim.players[2].hits, 0);
    assert!(sim.players[3].hits > 0);
    assert_eq!(sim.players[3].focus, Some(0));
}

#[test]
fn aborting_a_burst_on_an_empty_field_holds_auto_cooldowns() {
    let mut sim = BattleSim::new(0, 100, &[seat(&[(0, 1, 0)], &[])], 55);
    sim.aim(0, false, 0., 0.);
    for _ in 0..110 {
        sim.step();
    }
    let frame = sim.step();
    assert_eq!(frame.turrets[0].progress, vec![1.]);
    assert_eq!(frame.turrets[0].shots, 0);
    sim.aim(0, true, 8., 6.);
    let frame = sim.step();
    assert_eq!(frame.turrets[0].shots, 1);
    assert_eq!(frame.turrets[0].progress, vec![0.]);
}

#[test]
fn medic_heal_and_floating_number_scale_with_players_and_cap_at_missing_hp() {
    for players in 1..=4 {
        for missing in [7, 120] {
            let mut sim = BattleSim::new(3, 100, &vec![FpSeatView::default(); players], 42);
            let medic = sim.mobs.iter().position(|m| m.kind == 2).unwrap();
            let guard = sim.mobs.iter().position(|m| m.kind == 1).unwrap();
            for _ in 0..60 {
                sim.step();
            }
            // Keep the injured guard in range for the first three-second pulse.
            sim.mobs[guard].x = sim.mobs[medic].x;
            sim.mobs[guard].y = sim.mobs[medic].y;
            sim.mobs[guard].freeze = 62;
            sim.mobs[guard].hp -= missing;
            let before = sim.mobs[guard].hp;
            let frame = sim.step();
            let expected = missing.min(25 * players as i32);
            assert_eq!(sim.mobs[guard].hp - before, expected);
            assert_eq!(
                frame.fx.iter().find(|fx| fx.kind == 4).unwrap().value,
                expected
            );
        }
    }
}

#[test]
fn queen_summons_two_medics_whose_healing_scales_and_respects_wounds() {
    let mut sim = BattleSim::new(10, 100, &[FpSeatView::default(), FpSeatView::default()], 0);
    sim.mobs[0].hp -= 2400;
    for _ in 0..121 {
        sim.step();
    }
    assert_eq!(sim.mobs.iter().filter(|m| m.kind == 2).count(), 2);
    for _ in 0..60 {
        sim.step();
    }
    assert_eq!(sim.mobs[0].armor, 30);
    assert_eq!(sim.mobs[0].max_hp - sim.mobs[0].hp, 2300);
    sim.mobs[0].no_heal = 250;
    for _ in 0..60 {
        sim.step();
    }
    assert_eq!(sim.mobs[0].max_hp - sim.mobs[0].hp, 2300);
}

#[test]
fn enemy_preview_tracks_seeded_formation_and_random_elite() {
    for seed in 0..32 {
        for day in [3, 6, 9] {
            let mut sim = BattleSim::new(day, 100, &[FpSeatView::default()], seed);
            let f = sim.step();
            assert_eq!(
                f.enemies.iter().find(|m| m.flags & 64 != 0).map(|m| m.kind),
                data::elite(day, seed)
            );
            let mut actual = [0u8; 9];
            for m in f.enemies {
                actual[m.kind as usize] += 1;
            }
            assert_eq!(actual, data::wave(day, seed, false));
        }
    }
}

#[test]
fn same_tick_cross_player_electricity_uses_shared_wetness() {
    let mut sim = BattleSim::new(
        6,
        100,
        &[seat(&[(0, 13, 3)], &[]), seat(&[(0, 14, 1)], &["P06"])],
        33,
    );
    // Isolate three workers. The electric beam fires later but lands on the same
    // tick. Player 0's water must settle first.
    for m in &mut sim.mobs {
        m.hp = 0
    }
    for m in &mut sim.mobs[10..13] {
        m.hp = m.max_hp;
        m.y = 6.;
        m.x = 13.;
    }
    let mut shot = Shot {
        u: 0,
        card: 0,
        spec: sim.players[0].deck[0].spec,
        round: 1,
        target: Some(10),
        ray: None,
        start: 0,
        due: 5,
        roll: 99,
        flight: Flight::Main,
    };
    sim.shots.push(shot);
    shot.u = 1;
    shot.spec = sim.players[1].deck[0].spec;
    shot.start = 4;
    sim.shots.insert(0, shot);
    sim.tick = 5;
    sim.alive = vec![10, 11, 12];
    sim.advance_shots();
    assert_eq!(sim.players[1].reactions, 1);
    assert_eq!(sim.players[1].damage, 20 + 18 + 18);
}

#[test]
fn explicit_focus_overrides_automatic_fire_distribution() {
    let mut sim = BattleSim::new(1, 100, &[seat(&[(0, 4, 3)], &[])], 33);
    for enemy in &mut sim.mobs {
        enemy.hp = 12;
    }
    for _ in 0..60 {
        sim.step();
    }
    let automatic = sim.step();
    let mut aimed = BattleSim::new(1, 100, &[seat(&[(0, 4, 3)], &[])], 33);
    aimed.focus(0, Some(7));
    for _ in 0..60 {
        aimed.step();
    }
    let focused = aimed.step();
    let aimed_at = |f: &FpBattleFrame| {
        f.fx.iter()
            .filter(|e| e.kind == 0)
            .map(|e| e.target)
            .collect::<Vec<_>>()
    };
    assert_eq!(aimed_at(&focused), vec![Some(7); 4]);
    assert_eq!(
        aimed_at(&automatic)
            .iter()
            .collect::<std::collections::HashSet<_>>()
            .len(),
        4
    );
}

#[test]
fn same_tick_freezes_use_longest_duration_without_skipping_immunity() {
    let mut sim = BattleSim::new(1, 100, &[FpSeatView::default()], 900);
    sim.freeze(0, 0, 20);
    sim.freeze(0, 0, 25);
    assert_eq!(sim.mobs[0].freeze, 25);
    for t in [1, 20, 25, 44] {
        sim.tick = t;
        sim.freeze(0, 0, 40);
        assert_eq!(sim.mobs[0].freeze, 25);
    }
    sim.tick = 45;
    sim.freeze(0, 0, 40);
    assert_eq!(sim.mobs[0].freeze, 85);
}

#[test]
fn dps_tracks_three_seconds_per_seat_while_total_keeps_actual_hits() {
    let mut sim = BattleSim::new(4, 100, &vec![FpSeatView::default(); 4], 7);
    sim.mobs[0].armor = 0;
    for t in 0..=100 {
        if t == 10 {
            sim.hurt(0, 1, 0, 30, 1, false);
            sim.hurt(2, 1, 0, 12, 1, false);
        }
        if t == 40 {
            sim.hurt(0, 1, 0, 6, 1, false);
            sim.hurt(1, 1, 0, 8, 1, false);
        }
        let f = sim.step();
        let dps = f.turrets.iter().map(|p| p.dps).collect::<Vec<_>>();
        match t {
            10 => assert_eq!(dps, [60, 0, 24, 0]), // half a second elapsed
            69 => assert_eq!(dps, [12, 3, 4, 0]),
            70 => assert_eq!(dps, [2, 3, 0, 0]), // first hits leave the window
            100 => assert_eq!(dps, [0; 4]),
            _ => {}
        }
    }
    let remaining = sim.mobs[0].hp;
    sim.hurt(3, 1, 0, remaining + 100, 1, true);
    let end = sim.step();
    assert!(end.done);
    let totals = end.turrets.iter().map(|p| p.damage).collect::<Vec<_>>();
    assert_eq!(totals, [36, 8, 12, remaining as u32]);
    assert_eq!(end.turrets[3].dps, (remaining as u32 + 1) / 3);
}

#[test]
fn hit_growth_and_ammo_count_each_timer() {
    let mut sim = BattleSim::new(
        12,
        100,
        &[seat(&[(0, 10, 1), (1, 2, 2)], &["K09", "K10"])],
        1,
    );
    for _ in 0..67 {
        sim.step();
    }
    let p = &sim.players[0];
    assert_eq!(p.crit, 2);
    assert_eq!(p.firing_stats(0).shots, 2);
    assert_eq!(p.firing_stats(1).shots, 2);
}

#[test]
fn haste_needs_a_weapon_to_scale_and_fireworks_cannot_chain_each_other() {
    let mut p = Turret::new(&seat(&[(0, 18, 1), (1, 2, 1)], &["K21"]), 6.);
    assert!(p.buff(0, true, 5, 0) && p.buff(0, true, 5, 0));
    assert_eq!(p.bonus, 0);
    assert!(p.buff(1, true, 5, 0) && p.buff(1, true, 5, 0));
    assert_eq!(p.deck[1].bonus, 10);
    let mut s = seat(&[(0, 2, 1), (1, 43, 1), (3, 43, 1)], &[]);
    s.crit = 100;
    let mut sim = BattleSim::new(12, 100, &[s], 3);
    for _ in 0..80 {
        sim.step();
    }
    assert_eq!(sim.players[0].hits, 3);
    assert!(sim.players[0].deck.iter().all(|c| c.pending.is_empty()));
}

#[test]
fn enchant_conversion_and_echo_work_for_weapons_and_elements() {
    for (id, enchant, hit, fire, poison) in [
        (2, "E03", 64, 0, 0),
        (2, "E02", 32, 0, 7),
        (32, "E01", 12, 12, 12),
        (12, "E01", 0, 28, 0),
        (12, "E02", 0, 14, 14),
        (33, "E02", 0, 0, 48),
    ] {
        let mut s = seat(&[(0, id, 3)], &[]);
        s.deck[0].enchant = enchant.into();
        let a = Turret::new(&s, 0.).firing_stats(0);
        assert_eq!((a.damage, a.fire, a.poison), (hit, fire, poison));
    }
    let mut s = seat(&[(0, 18, 3), (1, 2, 1)], &[]);
    s.deck[1].enchant = "E12".into();
    let mut sim = BattleSim::new(12, 100, &[s], 9);
    for _ in 0..72 {
        sim.step();
    }
    assert_eq!(sim.players[0].hits, 2);
    assert!(sim.players[0].deck[1].pending.is_empty());
}

#[test]
fn machine_gun_releases_each_rank_and_enchants_every_bullet() {
    for (rank, count) in [(0, 4), (1, 6), (2, 8), (3, 12)] {
        let mut s = seat(&[(0, 1, rank)], &[]);
        s.deck[0].enchant = "E01".into();
        let mut sim = BattleSim::new(12, 100, &[s], 3);
        for _ in 0..100 {
            sim.step();
        }
        assert_eq!(sim.players[0].shots, 0);
        for _ in 0..18 {
            sim.step();
        }
        let p = &sim.players[0];
        assert_eq!((p.shots, p.hits), (count, count + 1));
        assert_eq!(p.firing_stats(0).fire, if rank < 2 { 1 } else { 2 });
    }
}

#[test]
fn poison_cloud_ticks_six_times_in_place_and_expires() {
    let mut sim = BattleSim::new(12, 100, &[seat(&[(0, 33, 0)], &[])], 9);
    sim.players[0].deck[0].loaded = 80;
    for _ in 0..13 {
        sim.step();
    }
    assert_eq!(sim.zones.len(), 1);
    for delta in 1..=60 {
        sim.step();
        assert_eq!(
            sim.mobs[0].poison[0],
            2 * (delta / 10) - ((delta + 12) / 20 - 1).max(0)
        );
    }
    assert!(sim.zones.is_empty());
}

#[test]
fn core_observes_both_sides_and_ice_worm_buff_lasts_one_battle() {
    let deck = seat(
        &[(0, 2, 0), (1, 74, 2), (4, 75, 1), (5, 32, 2), (6, 13, 1)],
        &[],
    );
    let mut sim = BattleSim::new(12, 100, &[deck], 3);
    for i in [0, 4] {
        sim.players[0].deck[i].loaded = 60;
    }
    sim.step();
    assert_eq!(sim.players[0].deck[1].loaded, 20);
    assert_eq!(sim.mobs[0].poison[0], 6);
    for _ in 0..5 {
        sim.step();
    }
    assert_eq!(sim.players[0].firing_stats(1).poison, 8);
    assert_eq!(sim.players[0].firing_stats(3).poison, 8);
    sim.players[0].deck[1].loaded = 100;
    let before = sim.mobs[0].hp;
    sim.step();
    // The core detonates six stacks at 3x, with the wet target's 10% hit bonus.
    assert!(sim.mobs[0].wet > sim.tick);
    assert_eq!(before - sim.mobs[0].hp, 20);
}

#[test]
fn clock_only_hastens_left() {
    let mut sim = BattleSim::new(
        12,
        100,
        &[seat(&[(0, 2, 0), (1, 18, 3), (8, 40, 1)], &[])],
        1,
    );
    for i in [0, 1] {
        sim.players[0].deck[i].loaded = 100;
    }
    sim.step();
    assert_eq!(sim.players[0].deck[0].haste, 80);
    sim.step();
    assert_eq!(sim.players[0].deck[2].loaded, 1);
    assert_eq!(sim.players[0].deck[2].haste, 0);
}

#[test]
fn train_counts_activations_not_pellets_and_charges_only_its_own_board() {
    let loadout = seat(&[(0, 4, 3), (2, 68, 2), (5, 72, 3), (7, 24, 0)], &[]);
    let mut sim = BattleSim::new(12, 100, &[loadout, seat(&[(0, 68, 2)], &[])], 8);
    sim.players[0].deck[0].loaded = 60;
    sim.step();
    assert_eq!(sim.players[0].shots, 4);
    assert_eq!(sim.players[0].deck[1].loaded, 20);
    assert_eq!(sim.players[1].deck[0].loaded, 0);

    sim.players[0].deck[1].loaded = 119;
    sim.step();
    let p = &sim.players[0];
    assert_eq!(
        p.deck.iter().map(|c| c.loaded).collect::<Vec<_>>(),
        [21, 0, 21, 0]
    );
    assert_eq!(p.counts[Event::Charge as usize], 3);
    assert_eq!(sim.players[1].deck[0].loaded, 1);
}

#[test]
fn hummingbird_and_two_way_dispatch_never_repeat_recursively() {
    let mut sim = BattleSim::new(12, 100, &[seat(&[(0, 70, 3)], &[])], 42);
    for _ in 0..125 {
        sim.step();
    }
    let card = &sim.players[0].deck[0];
    assert_eq!((card.natural, card.rounds), (3, 4));

    let mut sim = BattleSim::new(
        12,
        100,
        &[seat(&[(0, 70, 3), (1, 73, 3), (3, 71, 3)], &[])],
        42,
    );
    for _ in 0..85 {
        sim.step();
    }
    let p = &sim.players[0];
    assert_eq!(p.deck[2].rounds, 2);
    assert_eq!(p.shots, 2 + 4 + 5);
    assert!(p.deck[0].doubled);
    assert_eq!(p.deck[2].spec.shots, 6);
}

#[test]
fn ultimate_combines_three_donors_and_ignites_on_each_projectile() {
    let mut build = seat(
        &[(0, 69, 3), (3, 6, 3), (6, 1, 2), (8, 12, 3), (9, 10, 3)],
        &[],
    );
    preview_combat_stats(&mut build);
    let stats = build.deck[0].ultimate.as_ref().unwrap();
    assert_eq!(
        (stats.damage, stats.shots, stats.fire, stats.cooldown),
        (520, 16, 28, 2.)
    );
    let mut sim = BattleSim::new(12, 100, &[build], 34);
    sim.players[0].deck[0].loaded = 60;
    sim.step();
    assert_eq!(sim.shots.len(), 16);
    for _ in 0..5 {
        sim.step();
    }
    assert_eq!(sim.players[0].damage, 16 * 338);
    assert_eq!(sim.mobs[0].fire[0], 16 * 28);
}

#[test]
fn ultimate_refreshes_growing_donors_but_never_copies_another_ultimate() {
    let mut build = seat(&[(0, 69, 3), (3, 69, 3), (6, 71, 3), (8, 72, 3)], &[]);
    build.deck[0].damage = 100;
    build.deck[2].loot.push(FpRank {
        code: "J02".into(),
        rank: 3,
    });
    let mut p = Turret::new(&build, 6.);
    assert_eq!(p.firing_stats(0).damage, 670);
    assert_eq!(p.firing_stats(1).damage, 470);
    assert_eq!(p.firing_stats(1).fire, 56);
    assert_eq!(p.firing_stats(1).cd, 76);
    assert_eq!(p.firing_stats(1).shots, 8);
    for _ in 0..10 {
        assert!(p.buff(2, false, 5, 0));
    }
    assert_eq!(p.firing_stats(1).shots, 8);
    build.deck.truncate(2);
    let p = Turret::new(&build, 6.);
    let a = p.firing_stats(1);
    assert_eq!((a.damage, a.shots, a.fire, a.cd), (2, 2, 0, 60));
}

// Fixed boards isolate positioning and one-card swaps from shop luck.
#[test]
#[ignore = "Run when tuning late-game builds"]
fn compare_late_builds() {
    for (name, ids) in [
        ("gatling", [2, 16, 10, 9, 18, 54, 52, 22].as_slice()),
        ("hammer", &[2, 16, 10, 37, 18, 54, 52, 9]),
        ("rod-mortar", &[10, 18, 2, 39, 55, 40, 24]),
        ("rod-sniper", &[10, 18, 2, 55, 39, 40, 24]),
        ("train", &[70, 68, 73, 72, 71]),
        ("ultimate", &[70, 71, 72, 69, 18, 2]),
        ("train-ultimate", &[70, 68, 69, 72, 10]),
    ] {
        let mut slot = 0;
        let mut items = vec![];
        for &id in ids {
            items.push((slot, id, 3));
            slot += data::size(&format!("B{id:02}"));
        }
        assert_eq!(slot, 10);
        let mut build = seat(&items, &["K21", "K07", "K10"]);
        build.skills[0].rank = 2;
        build.skills[1].rank = 2;
        for day in [11, 12] {
            let mut wins = 0;
            let mut seconds = 0.;
            for seed in 0..20 {
                let mut sim = BattleSim::new(day, 100, std::slice::from_ref(&build), seed);
                let frame = run(&mut sim);
                if frame.wall > 0 {
                    wins += 1;
                    seconds += frame.time;
                }
            }
            let average = seconds / wins.max(1) as f32;
            println!("{name} night={day} wins={wins}/20 average_win_time={average:.2}");
        }
    }
}

#[test]
fn water_beam_stays_on_and_wets_every_target_in_line() {
    let mut sim = BattleSim::new(1, 100, &[seat(&[(0, 76, 2)], &[])], 12);
    for m in &mut sim.mobs {
        m.hp = 5000;
        m.max_hp = 5000;
    }
    for _ in 0..160 {
        sim.step();
    }
    for m in &mut sim.mobs {
        m.y = 6.;
        m.freeze = 200;
    }
    assert_eq!(sim.players[0].hits, 0);
    let first = sim.step();
    assert!(first.turrets[0].beam.is_some());
    assert_eq!(sim.players[0].hits, 7);
    assert!(sim.mobs.iter().all(|m| m.wet > 160));
    for _ in 0..9 {
        sim.step();
    }
    assert_eq!(sim.players[0].hits, 7);
    sim.step();
    assert_eq!(sim.players[0].hits, 14);
    assert_eq!(sim.players[0].deck[0].rounds, 1);
}

#[test]
fn ice_worm_freeze_increases_actual_core_dose_and_metronome_supports_chemicals() {
    let mut sim = BattleSim::new(
        1,
        100,
        &[seat(&[(0, 74, 2), (3, 75, 1), (4, 16, 1), (5, 15, 0)], &[])],
        48,
    );
    sim.players[0].deck[1].loaded = 120;
    let first = sim.step();
    assert_eq!(first.turrets[0].toxins[0], 8);
    assert!(first.enemies.iter().any(|m| m.flags & 8 != 0));
    sim.players[0].deck[3].loaded = 60;
    let frame = sim.step();
    assert_eq!(
        frame.enemies.iter().map(|e| e.poison).sum::<i32>(),
        6 + 8 + 8
    );
    assert!(frame.turrets[0].haste[3]);
}

#[test]
fn train_motor_and_repeats_obey_four_tick_floor() {
    let mut s = seat(
        &[(0, 68, 3), (3, 70, 3), (4, 18, 3), (5, 10, 3), (6, 22, 3)],
        &["K19", "K20", "K05"],
    );
    s.deck[0].enchant = "E12".into();
    let mut sim = BattleSim::new(0, 100, &[s], 5);
    let mut last = [-4; 5];
    for tick in 0..600 {
        sim.step();
        for (prev, c) in last.iter_mut().zip(&sim.players[0].deck) {
            if c.last == tick {
                assert!(tick - *prev >= 4);
                *prev = tick;
            }
        }
    }
    assert!(sim.players[0].bonus >= 5);
}

#[test]
fn crit_pulses_respect_armor_and_feed_array() {
    let mut s = seat(&[(0, 77, 2), (3, 79, 1), (5, 81, 1), (7, 78, 1)], &[]);
    s.crit = 100;
    let mut sim = BattleSim::new(4, 100, &[s], 14);
    sim.mobs[0].armor = 40;
    for poison in [false, true] {
        sim.mobs[0].add_dot(Dot {
            owner: 0,
            card: Some(2),
            layers: 100,
            poison,
        });
    }
    sim.tick = 20;
    let frame = sim.step();
    assert_eq!(frame.turrets[0].damage, 120 + 200);
    assert_eq!(frame.turrets[0].hits, 2);
    assert_eq!(sim.players[0].deck[0].loaded, 81);
    assert_eq!(frame.turrets[0].panels[0].damage, 38);
    assert_eq!(frame.turrets[0].panels[1].damage, 16);
    assert_eq!(frame.turrets[0].panels[2].fire, 7);
    assert_eq!((frame.enemies[0].poison, frame.enemies[0].burn), (90, 90));
}
#[test]
fn wet_poison_hits_trigger_conduction_and_crit_growth_once() {
    let mut sim = BattleSim::new(4, 100, &[seat(&[(0, 32, 2)], &["K10", "K16"])], 9);
    sim.mobs[0].armor = 0;
    sim.wet(0, 0, 40);
    sim.element_hit(0, Some(0), 0, 100, true);
    assert_eq!(sim.players[0].damage, 110 + 55);
    assert_eq!(sim.players[0].hits, 1);
    assert_eq!(sim.players[0].crit, 1);
}

#[test]
fn death_spreads_half_and_pulse_waits_until_next_second() {
    let mut sim = BattleSim::new(1, 100, &[seat(&[], &["K14"])], 9);
    sim.step();
    sim.mobs[0].add_dot(Dot {
        owner: 0,
        card: None,
        layers: 21,
        poison: true,
    });
    sim.mobs[0].hp = 1;
    sim.tick = 20;
    sim.step();
    assert_eq!(sim.mobs[1].poison[0], 10);
    assert_eq!(sim.players[0].hits, 1);
}
#[test]
fn battery_excludes_water_and_ice_worm_fires_once() {
    let mut sim = BattleSim::new(
        4,
        100,
        &[seat(
            &[
                (0, 2, 1),
                (2, 20, 3),
                (3, 76, 2),
                (6, 75, 2),
                (7, 33, 2),
                (9, 24, 0),
            ],
            &[],
        )],
        9,
    );
    sim.players[0].deck[0].loaded = 60;
    sim.step();
    sim.step();
    assert!(sim.players[0].deck[2].channel.is_none());
    sim.wet(0, 0, 40);
    sim.wet(0, 0, 40);
    assert_eq!(sim.players[0].panel(4).poison, 16);
    let mut ring = BattleSim::new(4, 100, &[seat(&[(0, 75, 2), (1, 33, 2)], &["K04"])], 9);
    ring.wet(0, 0, 40);
    assert_eq!(ring.players[0].panel(1).poison, 16);
}
#[test]
fn one_hit_kill_applies_at_two_seconds() {
    let mut sim = BattleSim::new(4, 100, &[seat(&[(0, 10, 1)], &["K08"])], 42);
    sim.mobs[0].armor = 0;
    for _ in 0..42 {
        sim.step();
    }
    assert_eq!(sim.players[0].damage, 7);
}

#[test]
fn hive_volley_and_live_panel_grow_together() {
    for rank in [2, 3] {
        let mut sim = BattleSim::new(12, 100, &[seat(&[(0, 71, rank)], &[])], 42);
        let mut fired = 0;
        for count in 4..=6 {
            while sim.tick % 80 != 0 || sim.tick == 0 {
                sim.step();
            }
            let frame = sim.step();
            fired += count;
            assert_eq!(frame.turrets[0].shots, fired);
            assert_eq!(sim.shots.len(), count as usize);
            assert_eq!(frame.turrets[0].panels[0].shots, count as i32 + 1);
        }
    }
}

#[test]
fn guillotine_fires_two_projectiles_and_drum_hastens_one_timer_per_crit() {
    for rank in [2, 3] {
        let mut s = seat(
            &[(0, 84, rank), (2, 83, rank), (3, 77, 2), (6, 80, rank)],
            &[],
        );
        s.crit = 100;
        let mut sim = BattleSim::new(12, 100, &[s], 12);
        sim.mobs[0].armor = 0;
        for _ in 0..81 {
            sim.step();
        }
        assert_eq!(sim.shots.len(), 2);
        for _ in 0..12 {
            sim.step();
        }
        let p = &sim.players[0];
        assert_eq!(p.damage, if rank == 2 { 560 } else { 1260 });
        assert_eq!(p.weapon_hastes, 2);
        assert_eq!(p.crit, 105 + 10 * i32::from(rank));
    }
}

#[test]
fn oil_pool_renews_oil_after_consumption() {
    let mut sim = BattleSim::new(4, 100, &[seat(&[(0, 11, 3)], &[])], 42);
    sim.players[0].deck[0].loaded = 80;
    for _ in 0..23 {
        sim.step();
    }
    assert!(sim.mobs[0].oil > sim.tick);
    sim.mobs[0].oil = 0;
    for _ in 0..10 {
        sim.step();
    }
    assert!(sim.mobs[0].oil > sim.tick);
    assert_eq!(sim.step().oil_zones.len(), 1);
}
