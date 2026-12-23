use super::*;
use Hero::*;
use Move::*;

fn game() -> Duel {
    Duel::new(
        ["A", "B"]
            .into_iter()
            .map(|id| EnginePlayer {
                device_id: id.into(),
                name: id.into(),
                avatar: 0,
                title: String::new(),
                online: true,
            })
            .collect(),
    )
}

fn pick(d: &mut Duel, id: &str, hero: Hero) {
    d.handle_action(
        id,
        GameAction::DuelPick {
            match_id: d.state.match_id,
            hero,
        },
    )
    .unwrap();
}

fn play(d: &mut Duel, a: Move, b: Move) {
    let round = d.state.round;
    for (id, choice) in [("A", a), ("B", b)] {
        d.handle_action(
            id,
            GameAction::DuelMove {
                match_id: d.state.match_id,
                round,
                choice,
            },
        )
        .unwrap();
    }
}

fn view(d: &Duel, id: &str) -> DuelView {
    let GameView::Duel(v) = d.view_for(id) else {
        panic!()
    };
    v
}

#[test]
fn blind_draft_and_private_moves_survive_reconnection() {
    let mut d = game();
    pick(&mut d, "A", Sword);
    for id in ["B", "watch"] {
        assert_eq!(view(&d, id).players[0].hero, None);
    }
    pick(&mut d, "B", Sword);
    let request = |choice| GameAction::DuelMove {
        match_id: 0,
        round: 1,
        choice,
    };
    d.state.match_id = 0;
    assert!(d.handle_action("watch", request(Charge)).is_err());
    assert!(d.handle_action("A", request(Heavy)).is_err());
    d.handle_action("A", request(Strike)).unwrap();
    assert!(d.handle_action("A", request(Guard)).is_err());
    d.set_player_online("A", false);
    d.set_player_online("A", true);
    assert_eq!(view(&d, "A").own_move, Some(Strike));
    for id in ["B", "watch"] {
        assert_eq!(view(&d, id).own_move, None);
        assert_eq!(view(&d, id).players[0].energy, 2);
    }
    d.handle_action("B", request(Strike)).unwrap();
    assert!(d.handle_action("A", request(Charge)).is_err());
    assert!(d
        .handle_action(
            "A",
            GameAction::DuelMove {
                match_id: 1,
                round: 2,
                choice: Charge
            }
        )
        .is_err());
    assert_eq!(d.state.players[0].progress, 0);
    assert_eq!(d.state.players[0].energy, 1);
}

#[test]
fn move_matrix() {
    for (i, a) in Move::ALL.iter().enumerate() {
        for (j, b) in Move::ALL.iter().enumerate() {
            assert_eq!(
                damage(Sword, *a, *b),
                [[0, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [4, 3, 4, 0]][i][j]
            );
        }
    }
}

#[test]
fn sword_counts_heavy_and_charge_survives_damage() {
    let mut d = game();
    pick(&mut d, "A", Sword);
    pick(&mut d, "B", Knight);
    play(&mut d, Charge, Charge);
    play(&mut d, Heavy, Strike);
    assert_eq!(d.state.players[0].hp, 6);
    assert_eq!(d.state.players[1].hp, 3);
    play(&mut d, Charge, Guard);
    play(&mut d, Strike, Charge);
    assert_eq!(d.state.players[0].energy, 1);
    assert_eq!(d.state.players[1].energy, 3);
    assert_eq!(d.state.players[0].progress, 0);
    assert_eq!(d.state.players[1].hp, 1);
}

#[test]
fn guard_backstab_and_caps() {
    let mut d = game();
    pick(&mut d, "A", Assassin);
    pick(&mut d, "B", Knight);
    play(&mut d, Strike, Guard);
    assert_eq!(d.state.players[1].energy, 3);
    for _ in 0..4 {
        play(&mut d, Charge, Charge)
    }
    assert_eq!(d.state.players[0].energy, 4);
    play(&mut d, Heavy, Guard);
    assert_eq!(d.state.players[1].hp, 0);
    assert_eq!(d.state.last.unwrap().passive, [true, false]);
}

#[test]
fn resonance_does_not_count_charge_and_heavies_cancel() {
    let mut d = game();
    pick(&mut d, "A", Traveler);
    pick(&mut d, "B", Knight);
    play(&mut d, Guard, Guard);
    play(&mut d, Charge, Charge);
    assert_eq!(d.state.players[0].progress, 1);
    play(&mut d, Heavy, Heavy);
    assert_eq!(d.state.players[0].energy, 1);
    assert_eq!(d.state.players[1].energy, 0);
    assert_eq!(d.state.players[0].hp, 6);
    assert_eq!(d.state.players[1].hp, 6);
}

#[test]
fn adjudicate_only_after_last_moves() {
    for tied in [true, false] {
        let mut d = game();
        pick(&mut d, "A", Knight);
        pick(&mut d, "B", Knight);
        for _ in 1..30 {
            play(&mut d, Guard, Guard);
            assert!(!d.is_finished())
        }
        play(
            &mut d,
            if tied { Guard } else { Strike },
            if tied { Guard } else { Charge },
        );
        assert!(d.is_finished());
        assert_eq!(d.state.round, 30);
        assert!(d.state.result.as_ref().unwrap().contains(if tied {
            "平局"
        } else {
            "A 获胜 · 血量裁决"
        }));
    }
}
