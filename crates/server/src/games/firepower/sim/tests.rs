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
    for (advanced, totals) in [
        (
            false,
            [
                98, 237, 426, 1250, 862, 1404, 5000, 3114, 5993, 14500, 12411, 60000,
            ],
        ),
        (
            true,
            [
                98, 237, 426, 1650, 1000, 1668, 6800, 3706, 7081, 21443, 14843, 86662,
            ],
        ),
    ] {
        for n in 1..=4 {
            for (i, total) in totals.into_iter().enumerate() {
                let mut sim = BattleSim::for_night(
                    i as u8 + 1,
                    100,
                    &vec![FpSeatView::default(); n],
                    77,
                    advanced,
                );
                let frame = sim.step();
                let sum = frame.enemies.iter().map(|m| m.hp).sum::<i32>();
                assert!((sum - total * n as i32).abs() * 20 <= total * n as i32);
                let preview = data::wave(i as u8 + 1, 77, advanced);
                let hp = data::wave_hp(i as u8 + 1, n, advanced);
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
        &["P01", "P02"],
    );
    let mut sim = BattleSim::new(0, 100, &[s], 3);
    let frame = run(&mut sim);
    assert_eq!(frame.time, 30.);
    assert_eq!(frame.wall, 100);
    assert!(frame.turrets[0].shots > 80);
    let p = &sim.players[0];
    assert_eq!(p.hits, 0);
    assert!(p.bonus > 0);
    assert_eq!(p.ammo, 0);
    assert_eq!(p.deck[3].rounds, 0);
    assert!(p.deck[4].rounds > 0);
}

#[test]
fn stacked_critical_skills_require_a_single_weapon() {
    let mut s = seat(&[(0, 1, 1), (2, 18, 0)], &["D01", "D02"]);
    let p = Turret::new(&s, 6.);
    assert_eq!((p.crit, p.crit_mult), (20, 8));
    s.deck.push(FpItem {
        slot: 3,
        code: "B08".to_string(),
        rank: 2,
        ..FpItem::default()
    });
    let p = Turret::new(&s, 6.);
    assert_eq!((p.crit, p.crit_mult), (0, 4));
}

#[test]
fn no_wall_shields_or_duplicate_breaches() {
    let mut sim = BattleSim::new(1, 100, &[FpSeatView::default()], 42);
    assert_eq!(run(&mut sim).wall, 72);
    assert_eq!(sim.step().wall, 72);
    let mut sim = BattleSim::new(12, 30, &[FpSeatView::default()], 42);
    assert_eq!(run(&mut sim).wall, 0);
}

#[test]
fn one_player_can_ignite_anothers_oil() {
    let mut sim = BattleSim::new(
        4,
        100,
        &[seat(&[(0, 15, 0)], &[]), seat(&[(0, 12, 0)], &[])],
        42,
    );
    for _ in 0..26 {
        sim.step();
    }
    let m = &sim.mobs[0];
    assert_eq!(m.oil, 0);
    assert_eq!(m.fire, [0, 4, 0, 0]);
    assert_eq!(m.hp, m.max_hp - 12);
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
            assert_eq!(a.gun(), data::gun(id), "{id}");
            assert_eq!(a.weapon(), data::weapon(id), "{id}");
            assert_eq!(a.cd > 0, data::accepts(&building, "J02"), "{id}");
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
    assert_eq!(Turret::new(&s, 6.).deck[0].spec.cd, 7);
    s.deck[0].loot = vec![FpRank {
        code: "J04".into(),
        rank: 3,
    }];
    s.deck[0].enchant = "E01".into();
    assert_eq!(Turret::new(&s, 6.).deck[0].spec.fire, 5);
    s.deck[0].enchant = "E03".into();
    assert_eq!(Turret::new(&s, 6.).deck[0].spec.fire, 0);
}

#[test]
fn empty_slots_break_a_link_and_triggered_shots_do_not_recurse() {
    let s = seat(
        &[(0, 2, 1), (1, 16, 1), (2, 2, 1), (3, 9, 1)],
        &["D05", "T04"],
    );
    let mut sim = BattleSim::new(0, 100, &[s.clone()], 17);
    run(&mut sim);
    assert!(sim.players[0].deck[3].rounds > 0);
    assert_eq!(&sim.players[0].random[..2], &[8, 8]);
    assert!(sim.players[0].deck.iter().all(|c| c.dropped == 0));
    let mut cut = s;
    cut.deck[2].slot += 1;
    cut.deck[3].slot += 1;
    let mut sim = BattleSim::new(0, 100, &[cut], 17);
    run(&mut sim);
    assert_eq!(sim.players[0].deck[3].rounds, 0);
}

#[test]
fn burn_fifo_and_poison_share_a_clock_but_keep_credit() {
    let mut sim = BattleSim::new(4, 100, &[FpSeatView::default(), FpSeatView::default()], 13);
    let m = &mut sim.mobs[0];
    m.ignite(1, 2);
    m.ignite(0, 4);
    m.poison[1] += 5;
    for _ in 0..21 {
        sim.step();
    }
    assert_eq!(sim.mobs[0].fire, [4, 0, 0, 0]);
    assert_eq!(sim.players[0].damage, 8);
    assert_eq!(sim.players[1].damage, 8);
}

#[test]
fn bosses_resist_freezing_and_freeze_alone_cannot_swing_a_hammer() {
    let loadout = seat(&[(0, 37, 1)], &["X21"]);
    let mut boss = BattleSim::new(4, 100, &[loadout.clone()], 60);
    for _ in 0..105 {
        boss.step();
    }
    assert_eq!(boss.mobs[0].slowness(105), 30);
    assert_eq!(boss.players[0].deck[0].rounds, 0);
    let mut wave = BattleSim::new(1, 100, &[loadout], 60);
    for _ in 0..105 {
        wave.step();
    }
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
        &[seat(&[(0, 10, 1), (1, 37, 3), (3, 36, 0)], &[])],
        1,
    );
    for _ in 0..30 {
        sim.step();
    }
    assert_eq!(sim.step().turrets[0].progress[1], 1.);
    for _ in 31..=40 {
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
    assert_eq!(sim.players[0].damage - before, 6 * 95);
    for (left, right, slot, hits) in [(36, 10, 3, 1), (10, 36, 4, 0)] {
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
        sim.step();
    }
    assert_eq!(sim.players[0].deck[2].loaded, 31 + 20);

    let mut sim = BattleSim::new(7, 100, &[seat(&[], &[]), seat(&[(0, 31, 2)], &[])], 8);
    sim.mobs[0].ignite(0, 12);
    sim.players[1].deck[0].loaded = 60;
    sim.step();
    assert_eq!(sim.players[1].damage, 60 + 2 * 12);
    assert_eq!(sim.mobs[0].fire, [12, 0, 0, 0]);
}

#[test]
fn mortar_opens_on_the_densest_cluster_and_thorns_strike_before_a_breach() {
    let mut sim = BattleSim::new(1, 100, &[seat(&[(0, 55, 2)], &[])], 5);
    for (i, enemy) in sim.mobs.iter_mut().enumerate() {
        enemy.x = if i == 0 { 4. } else { 14. };
        enemy.y = 6.;
    }
    sim.step();
    assert_eq!(sim.shots.len(), 1);
    assert_ne!(sim.shots[0].target.unwrap(), 0);

    let mut sim = BattleSim::new(1, 100, &[seat(&[(0, 59, 1)], &[])], 5);
    sim.mobs.truncate(1);
    sim.mobs[0].x = 3.01;
    for _ in 0..3 {
        sim.step();
    }
    assert_eq!((sim.players[0].kills, sim.wall), (1, 100));
}

#[test]
fn sniper_streak_caps_and_resets_on_a_new_target() {
    let mut sim = BattleSim::new(12, 100, &[seat(&[(0, 40, 3)], &[])], 8);
    for _ in 0..730 {
        sim.step();
    }
    assert_eq!(sim.players[0].deck[0].bonus, 600);
    let mut sim = BattleSim::new(11, 100, &[seat(&[(0, 40, 2)], &[])], 8);
    for enemy in &mut sim.mobs[..2] {
        enemy.hp = 3000;
        enemy.max_hp = 3000;
    }
    sim.focus(0, Some(1));
    for _ in 0..126 {
        sim.step();
    }
    assert_eq!(sim.players[0].deck[0].bonus, 30);
    sim.focus(0, Some(2));
    for _ in 0..60 {
        sim.step();
    }
    assert_eq!(sim.players[0].deck[0].bonus, 0);
}

#[test]
fn player_count_is_locked_at_nightfall_and_kills_are_shared() {
    let mut s = seat(&[(0, 2, 1), (1, 18, 2), (2, 2, 1)], &["L03"]);
    s.bonus = 180;
    let p = seat(&[], &["L03"]);
    let mut sim = BattleSim::new(3, 100, &[s, p], 20);
    let end = run(&mut sim);
    assert!(sim.elite_killed().is_some());
    assert_eq!(end.turrets[1].kills, 0);
    assert_eq!(sim.players[1].bonus, end.turrets[0].kills as i32 / 4);
    assert_eq!(sim.players[0].bonus, 180 + sim.players[1].bonus);
}

#[test]
fn four_seats_keep_shot_feedback_even_in_dense_barrages() {
    let s = seat(
        &[(0, 5, 3), (2, 5, 3), (4, 5, 3), (6, 5, 3), (8, 5, 3)],
        &["X19", "O09", "F01"],
    );
    let mut sim = BattleSim::new(12, 100, &vec![s; 4], 12);
    let mut saw_shots = false;
    for _ in 0..80 {
        let f = sim.step();
        if f.fx.iter().any(|e| e.kind == 0) {
            saw_shots = true;
            for t in &f.turrets {
                assert!(f.fx.iter().any(|e| e.kind == 0 && e.seat == t.seat));
                assert!(t.shots >= 60);
            }
        }
    }
    assert!(saw_shots);
    for p in &sim.players {
        assert!(p.hits >= 120)
    }
}

#[test]
fn overlapping_manual_and_auto_targets_keep_independent_aim() {
    let s = seat(&[(0, 2, 0)], &[]);
    let mut sim = BattleSim::new(4, 100, &vec![s; 4], 555);
    sim.aim(1, true, 22., 0.);
    sim.aim(2, true, 22., 12.);
    sim.focus(3, Some(1));
    for _ in 0..45 {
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
    for _ in 0..90 {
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
fn queen_healing_scales_and_respects_wound_timer() {
    let mut sim = BattleSim::new(10, 100, &[FpSeatView::default(), FpSeatView::default()], 0);
    sim.mobs[0].hp -= 2400;
    for _ in 0..121 {
        sim.step();
    }
    assert_eq!(sim.mobs[0].max_hp - sim.mobs[0].hp, 1500);
    sim.mobs[0].no_heal = 250;
    for _ in 0..120 {
        sim.step();
    }
    assert_eq!(sim.mobs[0].max_hp - sim.mobs[0].hp, 1500);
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
        &[seat(&[(0, 13, 3)], &[]), seat(&[(0, 14, 0)], &["P06"])],
        33,
    );
    // Isolate three workers. The electric beam fires later but lands on the same
    // tick. Player 0's water must settle first.
    for m in &mut sim.mobs {
        m.hp = 0
    }
    for m in &mut sim.mobs[20..23] {
        m.hp = m.max_hp;
        m.y = 6.;
        m.x = 13.;
    }
    let mut shot = Shot {
        u: 0,
        card: 0,
        spec: sim.players[0].deck[0].spec,
        round: 1,
        target: Some(20),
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
    sim.alive = vec![20, 21, 22];
    sim.advance_shots();
    assert_eq!(sim.players[1].reactions, 1);
    assert_eq!(sim.players[1].electric, 12);
    assert_eq!(sim.players[1].damage, 13 + 12 + 12);
}

#[test]
fn explicit_focus_overrides_automatic_fire_distribution() {
    let mut sim = BattleSim::new(1, 100, &[seat(&[(0, 4, 3)], &[])], 33);
    for _ in 0..40 {
        sim.step();
    }
    let automatic = sim.step();
    let mut aimed = BattleSim::new(1, 100, &[seat(&[(0, 4, 3)], &[])], 33);
    aimed.focus(0, Some(7));
    for _ in 0..40 {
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
fn only_the_leftmost_eligible_weapon_gets_the_belt_and_it_stops_growing() {
    let mut sim = BattleSim::new(
        12,
        100,
        &[seat(&[(0, 10, 1), (1, 2, 2), (2, 2, 2)], &["P01"])],
        1,
    );
    let p = &mut sim.players[0];
    for _ in 0..240 {
        p.event(Event::Hit, 0);
    }
    assert_eq!(p.ammo, 12);
    assert_eq!(p.belt, Some(1));
    // The laser is a beam. The first pair of crossbows fires 13 + 1 bolts.
    for _ in 0..17 {
        sim.step();
    }
    assert_eq!(sim.players[0].shots, 14);
}

#[test]
fn haste_needs_a_weapon_to_scale_and_fireworks_cannot_chain_each_other() {
    let mut p = Turret::new(&seat(&[(0, 18, 1), (1, 2, 1)], &["P02"]), 6.);
    assert!(p.buff(0, true, 5, 0) && p.buff(0, true, 5, 0));
    assert_eq!(p.bonus, 0);
    assert!(p.buff(1, true, 5, 0) && p.buff(1, true, 5, 0));
    assert_eq!(p.bonus, 2);
    let mut s = seat(&[(0, 2, 1), (1, 43, 1), (3, 43, 1)], &[]);
    s.crit = 100;
    let mut sim = BattleSim::new(12, 100, &[s], 3);
    for _ in 0..32 {
        sim.step();
    }
    assert_eq!(sim.players[0].hits, 3);
    assert!(sim.players[0].deck.iter().all(|c| c.pending.is_empty()));
}

#[test]
fn fire_enchantment_keeps_per_pellet_base_but_applies_skill_bonuses_once() {
    let mut s = seat(&[(0, 5, 0)], &["F03"]);
    s.deck[0].enchant = "E01".into();
    let mut sim = BattleSim::new(12, 100, &[s], 3);
    for _ in 0..54 {
        sim.step();
    }
    assert_eq!(sim.players[0].hits, 5);
    assert_eq!(sim.mobs[0].fire[0], 5 * 2 + 5);
}

#[test]
fn train_counts_activations_not_pellets_and_charges_only_its_own_board() {
    let loadout = seat(&[(0, 5, 3), (2, 68, 2), (5, 72, 3), (7, 24, 0)], &[]);
    let mut sim = BattleSim::new(12, 100, &[loadout, seat(&[(0, 68, 2)], &[])], 8);
    sim.players[0].deck[0].loaded = 48;
    sim.step();
    assert_eq!(sim.players[0].shots, 12);
    assert_eq!(sim.players[0].deck[1].loaded, 20);
    assert_eq!(sim.players[1].deck[0].loaded, 0);

    sim.players[0].deck[1].loaded = 199;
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
fn hummingbird_echoes_feed_the_train_and_dispatch_uses_real_charges() {
    let deck = [(0, 70, 3), (1, 68, 2)];
    let mut sim = BattleSim::new(12, 100, &[seat(&deck, &[])], 42);
    for _ in 0..37 {
        sim.step();
    }
    let p = &sim.players[0];
    assert_eq!((p.deck[0].natural, p.deck[0].rounds), (4, 6));
    assert_eq!(p.deck[1].loaded, 36 + 6 * 20);

    let deck = [(0, 70, 3), (1, 68, 2), (4, 73, 3), (5, 72, 2)];
    let mut sim = BattleSim::new(12, 100, &[seat(&deck, &[])], 42);
    for _ in 0..19 {
        sim.step();
    }
    let p = &sim.players[0];
    assert_eq!((p.deck[3].natural, p.deck[3].rounds), (0, 1));
    assert!(p.deck.iter().all(|c| c.dropped == 0));

    let mut p = Turret::new(&seat(&[(0, 71, 3), (2, 73, 2), (3, 72, 3)], &[]), 6.);
    for _ in 0..4 {
        assert!(p.buff(0, false, 20, 0));
    }
    assert!(!p.buff(0, false, 20, 0));
    assert_eq!((p.deck[1].counter, p.deck[1].pending.len()), (1, 1));
}

#[test]
fn ultimate_combines_four_donors_and_ignites_on_each_projectile() {
    let mut build = seat(
        &[(0, 69, 3), (3, 6, 3), (6, 1, 2), (8, 12, 3), (9, 10, 3)],
        &[],
    );
    preview_ultimates(&mut build);
    let stats = build.deck[0].ultimate.as_ref().unwrap();
    assert_eq!(
        (stats.damage, stats.shots, stats.fire, stats.cooldown),
        (260, 8, 14, 0.5)
    );
    let mut sim = BattleSim::new(12, 100, &[build], 34);
    sim.players[0].deck[0].loaded = 10;
    sim.step();
    assert_eq!(sim.shots.len(), 8);
    for _ in 0..5 {
        sim.step();
    }
    assert_eq!(sim.players[0].damage, 8 * (260 - 2));
    assert_eq!(sim.mobs[0].fire[0], 8 * 14);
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
    assert_eq!(p.firing_stats(0).damage, 335);
    assert_eq!(p.firing_stats(1).damage, 235);
    assert_eq!(p.firing_stats(1).fire, 28);
    assert_eq!(p.firing_stats(1).cd, 76);
    assert_eq!(p.firing_stats(1).shots, 12);
    for _ in 0..10 {
        assert!(p.buff(2, false, 5, 0));
    }
    assert_eq!(p.firing_stats(1).shots, 20);
    build.deck.truncate(2);
    let p = Turret::new(&build, 6.);
    let a = p.firing_stats(1);
    assert_eq!((a.damage, a.shots, a.fire, a.cd), (1, 1, 0, 60));
}

// Fixed boards isolate positioning and one-card swaps from shop luck.
#[test]
#[ignore = "Run when tuning late-game builds"]
fn compare_late_builds() {
    for (name, ids) in [
        ("gatlings", [2, 16, 10, 9, 18, 2, 18, 9].as_slice()),
        ("hammer", &[2, 16, 10, 37, 18, 2, 18, 9]),
        ("rod-mortar", &[10, 18, 2, 39, 55, 40, 24]),
        ("rod-sniper", &[10, 18, 2, 55, 39, 40, 24]),
        ("train", &[70, 68, 73, 72, 71, 10]),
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
        let mut build = seat(&items, &["P02", "R10", "F01"]);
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
