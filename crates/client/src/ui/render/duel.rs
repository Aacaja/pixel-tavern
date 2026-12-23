use super::*;
use protocol::{DuelView, GameAction, GameMode, Hero, Move};
use std::sync::LazyLock;

#[derive(serde::Deserialize)]
struct Atlas {
    colors: Vec<u32>,
    #[serde(flatten)]
    frames: std::collections::HashMap<String, Vec<Vec<u8>>>,
}
fn paint(c: &mut Canvas, key: &str, r: Rect, flip: bool) {
    static ART: LazyLock<Atlas> = LazyLock::new(|| {
        serde_json::from_str(include_str!("../../../../../web/duel-art.json"))
            .expect("duel pixel atlas")
    });
    let frame = &ART.frames[key];
    for (y, row) in frame.iter().enumerate() {
        let yy = y as i32 * r.h / frame.len() as i32;
        let height = (y as i32 + 1) * r.h / frame.len() as i32 - yy;
        for (x, &idx) in row.iter().enumerate() {
            if idx == 0 {
                continue;
            }
            let col = if flip { row.len() - 1 - x } else { x } as i32;
            let xx = col * r.w / row.len() as i32;
            c.fill_rect(
                r.x + xx,
                r.y + yy,
                (col + 1) * r.w / row.len() as i32 - xx,
                height,
                ART.colors[idx as usize],
            );
        }
    }
}
fn hero(c: &mut Canvas, h: Hero, x: i32, y: i32, w: i32, flip: bool) {
    paint(c, &format!("{h:?}"), Rect::new(x, y, w, w), flip)
}
fn ink(h: Hero) -> u32 {
    match h {
        Hero::Sword => 0xff9976,
        Hero::Assassin => 0xd9a1ff,
        Hero::Knight => 0x87d3ff,
        Hero::Traveler => 0x80f2ce,
    }
}
fn center(c: &mut Canvas, f: &UiFont, x: i32, y: i32, s: &str, color: u32) {
    f.draw_centered(c, x, y, s, 12, false, color, false);
}
pub(super) fn dock(app: &mut AppState, c: &mut Canvas, f: &UiFont, duel: bool) {
    for (i, mode) in [GameMode::LiarsDeck, GameMode::Duel]
        .into_iter()
        .enumerate()
    {
        let active = (i == 1) == duel;
        push_btn(
            app,
            c,
            f,
            Rect::new(706 + 113 * i as i32, 72, 109, 34),
            None,
            if i == 0 {
                "骗子酒馆"
            } else {
                "蓄能对决"
            },
            12,
            if active {
                BtnStyle::GoldActive
            } else {
                BtnStyle::PixelGlass
            },
            false,
            UiAction::Mode(mode),
        );
    }
}
pub(super) fn lobby(app: &mut AppState, c: &mut Canvas, f: &UiFont, s: &RoomSnapshot) {
    let online = s.seats.iter().filter(|p| p.online).count();
    let seats: Vec<_> = s
        .seats
        .iter()
        .filter(|p| p.online && p.join_next_round)
        .take(2)
        .collect();
    let me = s.seats.iter().find(|p| p.device_id == app.config.device_id);
    let yes = seats.iter().any(|p| p.device_id == app.config.device_id);
    render_floating_header(
        app,
        c,
        f,
        &format!(
            "#{} · 蓄能对决 · {}/2",
            truncate_chars(&s.room_id, 12),
            seats.len()
        ),
        pal::BRASS,
        pal::JADE_HI,
        false,
    );
    c.draw_pixel_panel(Rect::new(20, 60, 656, 456), pal::SURFACE, pal::BRASS, None);
    paint(c, "Bridge", Rect::new(24, 64, 648, 330), false);
    hero(c, Hero::Sword, 62, 194, 192, false);
    hero(c, Hero::Traveler, 440, 194, 192, true);
    c.fill_rect_alpha(230, 110, 236, 116, pal::INK, 195);
    f.draw_centered(c, 348, 130, "蓄能对决", 48, true, pal::GOLD_HI, true);
    center(c, f, 348, 195, "双人盲选 · 同时出招", pal::IVORY_HI);
    for i in 0..2 {
        let x = 172 + i as i32 * 350;
        center(
            c,
            f,
            x,
            424,
            if i == 0 {
                "左侧对战席"
            } else {
                "右侧对战席"
            },
            pal::TEXT_SUB,
        );
        let name = seats
            .get(i)
            .map(|p| {
                format!(
                    "{}{}",
                    p.name,
                    if p.device_id == app.config.device_id {
                        " · 你"
                    } else {
                        ""
                    }
                )
            })
            .unwrap_or("等待入座".into());
        center(c, f, x, 458, &name, pal::IVORY_HI);
    }
    f.draw_centered(c, 348, 439, "VS", 24, true, pal::GOLD, false);
    c.draw_pixel_panel(Rect::new(694, 60, 246, 246), pal::SURFACE, pal::RIM, None);
    dock(app, c, f, true);
    for (i, h) in Hero::ALL.into_iter().enumerate() {
        hero(c, h, 707 + i as i32 * 56, 123, 48, false);
    }
    center(c, f, 817, 187, "生命 6 · 攻击 2 · 初始能量 2", pal::IVORY);
    center(
        c,
        f,
        817,
        211,
        &format!("30 回合血量裁决 · {} 人观战", online - seats.len()),
        pal::TEXT_SUB,
    );
    let joined = me.is_some_and(|p| p.join_next_round);
    push_btn(
        app,
        c,
        f,
        Rect::new(710, 248, 214, 36),
        None,
        if joined {
            "让出席位 · 观战"
        } else {
            "申请入座"
        },
        12,
        BtnStyle::PixelGlass,
        false,
        UiAction::ToggleJoinNext,
    );
    let label = if !yes {
        "等待对战席开局"
    } else if online == 1 {
        "单人陪练"
    } else if seats.len() == 2 {
        "开始对决"
    } else {
        "等待对手"
    };
    push_btn(
        app,
        c,
        f,
        Rect::new(694, 318, 246, 44),
        None,
        label,
        12,
        BtnStyle::CeramicPrimary,
        !yes || (online != 1 && seats.len() != 2),
        if online == 1 {
            UiAction::Practice
        } else {
            UiAction::StartGame
        },
    );
    render_floating_chronicle(
        app,
        c,
        f,
        Rect::new(694, 374, 246, 142),
        "房间动态",
        &s.room_log,
    );
}
pub(super) fn game(app: &mut AppState, c: &mut Canvas, f: &UiFont, v: &DuelView, s: &RoomSnapshot) {
    let me = v
        .players
        .iter()
        .find(|p| p.device_id == app.config.device_id);
    let title = if v.practice {
        "陪练"
    } else if me.is_none() {
        "观战"
    } else {
        "对决"
    };
    let phase = if v.round == 0 {
        "盲选角色".into()
    } else {
        format!("第 {} / 30 回合", v.round)
    };
    render_floating_header(
        app,
        c,
        f,
        &format!("{title} · {phase}"),
        pal::BRASS,
        pal::GOLD,
        true,
    );
    let locked = me.is_none_or(|p| p.locked);
    if v.round == 0 {
        center(
            c,
            f,
            480,
            76,
            if locked {
                "双方锁定后同时揭晓"
            } else {
                "点击下方按钮锁定角色 · 双方可选相同角色"
            },
            pal::IVORY_HI,
        );
        for (i, h) in Hero::ALL.into_iter().enumerate() {
            let x = 20 + i as i32 * 233;
            let selected = me.is_some_and(|p| p.hero == Some(h));
            c.draw_pixel_panel(
                Rect::new(x, 114, 221, 332),
                pal::SURFACE,
                if selected { ink(h) } else { pal::RIM_HI },
                None,
            );
            hero(c, h, x + 38, 128, 144, false);
            f.draw_centered(c, x + 110, 282, h.name(), 24, true, ink(h), false);
            center(
                c,
                f,
                x + 110,
                322,
                &format!("生命 6 · 能量 2/{}", h.cap()),
                pal::TEXT_SUB,
            );
            center(c, f, x + 110, 348, h.passive(), pal::IVORY_HI);
            push_btn(
                app,
                c,
                f,
                Rect::new(x + 20, 384, 181, 38),
                None,
                if selected {
                    "已锁定"
                } else if locked {
                    "等待揭晓"
                } else {
                    "选择角色"
                },
                12,
                if selected {
                    BtnStyle::GoldActive
                } else {
                    BtnStyle::PixelGlass
                },
                locked,
                UiAction::Duel(GameAction::DuelPick {
                    match_id: v.match_id,
                    hero: h,
                }),
            );
        }
        for (i, p) in v.players.iter().enumerate() {
            center(
                c,
                f,
                240 + i as i32 * 480,
                478,
                &format!(
                    "{} · {}",
                    p.name,
                    if !p.online {
                        "离线"
                    } else if p.locked {
                        "已锁定"
                    } else {
                        "选择中"
                    }
                ),
                pal::GOLD_HI,
            );
        }
        return;
    }
    c.draw_pixel_panel(Rect::new(20, 60, 656, 376), pal::SURFACE, pal::BRASS, None);
    paint(c, "Bridge", Rect::new(24, 164, 648, 226), false);
    for (i, p) in v.players.iter().enumerate() {
        let h = p.hero.unwrap();
        let x = 40 + i as i32 * 330;
        let label = format!(
            "{} · {}{}",
            h.name(),
            truncate_chars(&p.name, 9),
            if p.device_id == app.config.device_id {
                " · 你"
            } else {
                ""
            }
        );
        f.draw_clean(c, x, 73, &label, 12, ink(h));
        for (row, (key, n, cap, color)) in [
            ("生命", p.hp, 6, pal::CRIMSON_HI),
            ("能量", p.energy, h.cap(), pal::JADE_HI),
        ]
        .into_iter()
        .enumerate()
        {
            let y = 96 + row as i32 * 20;
            f.draw_clean(c, x, y, key, 12, pal::TEXT_SUB);
            let w = 210 / cap as i32;
            for k in 0..cap {
                c.fill_rect(
                    x + 39 + w * k as i32,
                    y,
                    w - 3,
                    11,
                    if k < n { color } else { pal::RIM },
                );
            }
            f.draw_clean(c, x + 257, y, &format!("{n}/{cap}"), 12, pal::IVORY_HI);
        }
        let prog = if matches!(h, Hero::Sword | Hero::Traveler) {
            format!(" · {}/2", p.progress)
        } else {
            String::new()
        };
        f.draw_clean(
            c,
            x,
            138,
            &format!(
                "{}{}",
                if p.hp == 0 {
                    "已倒下"
                } else if !p.online {
                    "离线"
                } else if p.locked {
                    "已锁定"
                } else {
                    "待命"
                },
                prog
            ),
            12,
            ink(h),
        );
        let center_x = 170 + i as i32 * 356;
        hero(c, h, center_x - 72, 231, 144, i == 1);
        if let Some(last) = &v.last {
            let dmg = last.damage[1 - i];
            let txt = format!(
                "{}{}{}",
                last.moves[i].name(),
                if last.passive[i] { " · 被动" } else { "" },
                if dmg > 0 {
                    format!("  -{dmg}")
                } else {
                    String::new()
                }
            );
            c.draw_pixel_panel(
                Rect::new(center_x - 67, 195, 134, 30),
                pal::SURFACE,
                pal::BRASS,
                None,
            );
            center(
                c,
                f,
                center_x,
                204,
                &txt,
                if dmg > 0 {
                    pal::CRIMSON_HI
                } else {
                    pal::GOLD_HI
                },
            );
        }
    }
    let note = if let Some(text) = &v.result {
        text.clone()
    } else if me.is_none() {
        "正在观战".into()
    } else if v.players.iter().any(|p| !p.online) {
        "对手离线 · 等待重连".into()
    } else if let Some(a) = v.own_move {
        format!("已锁定{} · 等待对方", a.name())
    } else {
        "选择行动 · 点击或按 1-4 锁定".into()
    };
    center(c, f, 348, 406, &note, pal::GOLD_HI);
    if me.is_some() && v.result.is_some() {
        let solo = v.practice && s.seats.iter().filter(|p| p.online).count() == 1;
        for (x, txt, action) in [
            (
                118,
                "再来一局",
                if solo {
                    UiAction::Practice
                } else {
                    UiAction::StartGame
                },
            ),
            (356, "返回大厅", UiAction::RestartToLobby),
        ] {
            push_btn(
                app,
                c,
                f,
                Rect::new(x, 454, 220, 52),
                None,
                txt,
                12,
                BtnStyle::CeramicPrimary,
                false,
                action,
            );
        }
    } else if let Some(p) = me {
        for (i, a) in Move::ALL.into_iter().enumerate() {
            let label = format!(
                "{}  {}   {}",
                i + 1,
                a.name(),
                ["+1 能", "-1 能", "免费", "-3 能"][i]
            );
            let style = if a == Move::Heavy {
                BtnStyle::CrimsonDanger
            } else {
                BtnStyle::GoldActive
            };
            push_btn(
                app,
                c,
                f,
                Rect::new(20 + i as i32 * 166, 450, 158, 58),
                None,
                &label,
                12,
                style,
                locked || p.energy < a.cost(),
                UiAction::Duel(GameAction::DuelMove {
                    match_id: v.match_id,
                    round: v.round,
                    choice: a,
                }),
            );
        }
    }
    c.draw_pixel_panel(Rect::new(694, 60, 246, 142), pal::SURFACE, pal::RIM, None);
    for (i, p) in v.players.iter().enumerate() {
        let h = p.hero.unwrap();
        let y = 78 + i as i32 * 60;
        f.draw_clean(c, 712, y, h.name(), 12, ink(h));
        f.draw_clean(c, 712, y + 23, h.passive(), 12, pal::IVORY_HI);
    }
    render_floating_chronicle(
        app,
        c,
        f,
        Rect::new(694, 216, 246, 300),
        "战报 · 左 / 右",
        &v.log,
    );
}
