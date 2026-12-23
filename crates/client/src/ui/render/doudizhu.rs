use protocol::{
    combo_beats, identify_combo, DoudizhuCard, DoudizhuPlayerView, DoudizhuStage, DoudizhuView,
    EmoteKind, GameMode, RoomSnapshot,
};

use super::{
    draw_emote_pill, push_btn, render_cartridge_bar, render_floating_chronicle,
    render_floating_header, truncate_chars, BtnStyle,
};
use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect};
use crate::ui::font::UiFont;
use crate::ui::sprites::draw_avatar_medallion;
use crate::ui::{AppState, HitBox, UiAction};

const COUNTER_LABELS: [&str; 15] = [
    "大", "小", "2", "A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3",
];

const SUIT_SPADE: [&str; 9] = [
    "....1....",
    "...111...",
    "..11111..",
    ".1111111.",
    "111111111",
    "111111111",
    "...111...",
    "..11111..",
    ".........",
];
const SUIT_HEART: [&str; 9] = [
    ".11...11.",
    "1111.1111",
    "111111111",
    "111111111",
    ".1111111.",
    "..11111..",
    "...111...",
    "....1....",
    ".........",
];
const SUIT_CLUB: [&str; 9] = [
    "...111...",
    "..11111..",
    "...111...",
    "111111111",
    "111111111",
    ".1111111.",
    "...111...",
    "..11111..",
    ".........",
];
const SUIT_DIAMOND: [&str; 9] = [
    "....1....",
    "...111...",
    "..11111..",
    ".1111111.",
    "111111111",
    ".1111111.",
    "..11111..",
    "...111...",
    "....1....",
];

fn draw_pixel_suit(canvas: &mut Canvas, suit: i8, x: i32, y: i32, color: u32, scale: i32) {
    let rows = match suit {
        0 => &SUIT_SPADE,
        1 => &SUIT_HEART,
        2 => &SUIT_CLUB,
        _ => &SUIT_DIAMOND,
    };
    for (ry, row) in rows.iter().enumerate() {
        for (rx, ch) in row.bytes().enumerate() {
            if ch == b'1' {
                canvas.fill_rect(
                    x + rx as i32 * scale,
                    y + ry as i32 * scale,
                    scale,
                    scale,
                    color,
                );
            }
        }
    }
}

/// Ultra-legible Happy Doudizhu pixel poker card with crisp top-left index strip!
fn draw_poker_card(
    canvas: &mut Canvas,
    font: &UiFont,
    card: Option<DoudizhuCard>,
    r: Rect,
    selected: bool,
    hovered: bool,
) {
    canvas.fill_rect_alpha(r.x + 2, r.y + r.h, r.w, 4, pal::INK, 220);

    let Some(c) = card else {
        canvas.fill_rect(r.x, r.y, r.w, r.h, pal::INK);
        canvas.fill_rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 0x3D1724);
        canvas.stroke_rect(
            Rect::new(r.x + 4, r.y + 4, r.w - 8, r.h - 8),
            1,
            pal::GOLD_DIM,
            255,
        );
        canvas.draw_pixel_diamond(r.x + r.w / 2, r.y + r.h / 2, 5, pal::GOLD, 230);
        return;
    };

    if selected {
        canvas.fill_rect_alpha(r.x - 3, r.y - 3, r.w + 6, r.h + 6, pal::GOLD, 110);
    }

    canvas.fill_rect(r.x, r.y, r.w, r.h, pal::INK);
    canvas.fill_rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 0xFBF4E4);
    canvas.fill_rect(r.x + 2, r.y + 2, r.w - 4, 2, pal::WHITE);
    canvas.fill_rect(r.x + 2, r.y + r.h - 6, r.w - 4, 4, 0xE2CFAF);
    // Crisp left separator line so overlapped cards stay razor sharp!
    canvas.fill_rect(r.x + 2, r.y + 2, 1, r.h - 4, 0xD8C29E);

    if selected || hovered {
        canvas.stroke_rect(
            r,
            2,
            if selected { pal::GOLD_HI } else { pal::GOLD },
            255,
        );
    }

    if c.is_joker() {
        let is_big = c.rank == 17;
        let ink = if is_big { 0xC81D32 } else { 0x1E6B52 };
        let med = if is_big { pal::GOLD } else { pal::JADE };
        let hi = if is_big { 0xFCE29C } else { 0xB8F2D6 };
        font.draw_clean(canvas, r.x + 5, r.y + 6, if is_big { "大" } else { "小" }, 12, ink);
        if r.h >= 60 {
            font.draw_clean(canvas, r.x + 5, r.y + 20, "王", 12, ink);
        }
        let cx = r.x + r.w / 2 + 4;
        let cy = r.y + r.h / 2 + 8;
        let rad = (r.w / 4).clamp(6, 14);
        canvas.draw_pixel_diamond(cx, cy, rad, med, 255);
        canvas.draw_pixel_diamond(cx, cy, (rad - 3).max(3), hi, 255);
        if r.w >= 54 {
            font.draw_centered(
                canvas,
                cx,
                cy - 6,
                if is_big { "大" } else { "小" },
                12,
                false,
                ink,
                false,
            );
        }
    } else {
        let is_red = c.suit == 1 || c.suit == 3;
        let ink = if is_red { 0xD12438 } else { pal::INK };
        let rstr = c.rank_str();
        font.draw_clean(canvas, r.x + 5, r.y + 6, rstr, 12, ink);
        draw_pixel_suit(canvas, c.suit, r.x + 6, r.y + 21, ink, 1);
        if r.w >= 52 && r.h >= 72 {
            let sc = if r.w >= 62 { 2 } else { 1 };
            let sw = 9 * sc;
            draw_pixel_suit(
                canvas,
                c.suit,
                r.x + (r.w - sw) / 2 + 5,
                r.y + r.h / 2 - sw / 2 + 10,
                ink,
                sc,
            );
        }
    }
}

pub(super) fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    let snap_opt = app.snapshot.clone();
    let seats = snap_opt.as_ref().map(|s| s.seats.clone()).unwrap_or_default();
    let online_seats: Vec<_> = seats.iter().filter(|s| s.online).cloned().collect();
    let ready_seats: Vec<_> = online_seats
        .iter()
        .filter(|s| s.join_next_round)
        .cloned()
        .collect();
    let seated_cnt = ready_seats.len().min(3);
    let me = online_seats
        .iter()
        .find(|s| s.device_id == app.config.device_id);

    let island = match &app.net_status {
        NetStatus::Connected => format!("#{} · {} / 3 就座 · 欢乐斗地主", app.config.room_id, seated_cnt),
        NetStatus::Connecting => format!(
            "正在连接 {}...",
            truncate_chars(&app.config.server_addr, 24)
        ),
        NetStatus::Disconnected | NetStatus::Error(_) => "连接断开，自动重连中...".to_string(),
    };
    render_floating_header(app, canvas, font, &island, pal::RIM, pal::JADE_HI, false);
    render_cartridge_bar(app, canvas, font, GameMode::Doudizhu);

    let table_r = Rect::new(20, 110, 656, 408);
    canvas.draw_pixel_tabletop(table_r, None);

    font.draw(canvas, 50, 136, "牌桌席位 · 欢乐斗地主", 12, true, pal::IVORY_HI);
    let sub_hint = "叫/抢地主 · 底牌翻倍 · 实时记牌器";
    let dw = font.measure(sub_hint, 12, false);
    font.draw_clean(
        canvas,
        table_r.x + table_r.w - 30 - dw,
        136,
        sub_hint,
        12,
        pal::TEXT_SUB,
    );

    for slot in 0..3 {
        let sr = Rect::new(82, 168 + slot as i32 * 106, 532, 92);
        if let Some(seat) = ready_seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            canvas.draw_pixel_panel(
                sr,
                if is_me { 0x211916 } else { pal::SURFACE },
                if is_me { pal::GOLD } else { pal::RIM },
                if is_me { Some(pal::GOLD) } else { None },
            );
            draw_avatar_medallion(
                canvas,
                sr.x + 46,
                sr.y + sr.h / 2,
                52,
                seat.avatar,
                if is_me { Some(pal::GOLD) } else { None },
                !seat.online,
            );
            font.draw(
                canvas,
                sr.x + 88,
                sr.y + 22,
                &truncate_chars(&seat.name, 10),
                12,
                true,
                if is_me { pal::GOLD_HI } else { pal::TEXT },
            );
            let tag = seat.title.as_str();
            let tw = font.measure(tag, 12, false) + 16;
            let tr = Rect::new(sr.x + 88, sr.y + 48, tw, 22);
            canvas.fill_rect(tr.x, tr.y, tr.w, tr.h, pal::SURFACE_3);
            canvas.stroke_rect(tr, 1, pal::RIM, 255);
            font.draw_clean(canvas, tr.x + 8, tr.y + 5, tag, 12, pal::TEXT_SUB);

            let corner = if is_me {
                "你".to_string()
            } else {
                format!("0{}号位", slot + 1)
            };
            let cw = font.measure(&corner, 12, false) + 16;
            let badge = Rect::new(sr.x + sr.w - cw - 14, sr.y + 14, cw, 22);
            canvas.fill_rect(
                badge.x,
                badge.y,
                badge.w,
                badge.h,
                if is_me { pal::GOLD_DARK } else { pal::SURFACE_2 },
            );
            canvas.stroke_rect(badge, 1, if is_me { pal::GOLD } else { pal::RIM }, 255);
            font.draw_centered(
                canvas,
                badge.x + badge.w / 2,
                badge.y + 5,
                &corner,
                12,
                false,
                if is_me { pal::GOLD_HI } else { pal::TEXT_DIM },
                false,
            );
        } else {
            canvas.draw_dashed_box(sr, 0x0A140F, 125, pal::BRASS);
            font.draw_centered(
                canvas,
                sr.x + sr.w / 2,
                sr.y + sr.h / 2 - 6,
                &format!("0{}号位 · 等待入座", slot + 1),
                12,
                false,
                pal::TEXT_DIM,
                false,
            );
        }
    }

    let cfg_r = Rect::new(694, 58, 246, 248);
    canvas.draw_pixel_panel(cfg_r, pal::SURFACE, pal::RIM, None);

    let showcase = [
        DoudizhuCard { id: 53, rank: 17, suit: -1 },
        DoudizhuCard { id: 52, rank: 16, suit: -1 },
        DoudizhuCard { id: 48, rank: 15, suit: 0 },
    ];
    for (i, card) in showcase.into_iter().enumerate() {
        draw_poker_card(
            canvas,
            font,
            Some(card),
            Rect::new(718 + i as i32 * 68, 76, 58, 82),
            i == 0,
            false,
        );
    }

    let desc_lines = [
        "叫地主 / 抢地主 ×2 · 底牌翻倍",
        "顶部记牌器 · 报单报双红灯警报",
        "支持一键托管 · 掉线自动托管",
    ];
    for (i, line) in desc_lines.iter().enumerate() {
        font.draw_centered(
            canvas,
            817,
            174 + i as i32 * 20,
            line,
            12,
            false,
            if i == 0 { pal::IVORY } else { pal::TEXT_SUB },
            false,
        );
    }

    let spectators = online_seats.len().saturating_sub(seated_cnt);
    if online_seats.len() > 3 || me.is_some_and(|m| !m.join_next_round) {
        let joined = me.is_some_and(|m| m.join_next_round);
        push_btn(
            app,
            canvas,
            font,
            Rect::new(710, 250, 214, 36),
            None,
            if joined { "让出席位 · 观战" } else { "申请入座" },
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::ToggleJoinNext,
        );
    } else {
        font.draw_centered(
            canvas,
            817,
            258,
            &format!("观战席：{} 人", spectators),
            12,
            false,
            pal::TEXT_DIM,
            false,
        );
    }

    let can_start = seated_cnt >= 3;
    let start_label = if can_start {
        "开始欢乐斗地主 (3人)".to_string()
    } else {
        format!("等待 3 人就座 ({}/3)", seated_cnt)
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(694, 318, 246, 44),
        None,
        &start_label,
        12,
        BtnStyle::CeramicPrimary,
        !can_start,
        UiAction::StartGame,
    );

    let log_r = Rect::new(694, 374, 246, 144);
    let room_logs = snap_opt.map(|s| s.room_log).unwrap_or_default();
    render_floating_chronicle(app, canvas, font, log_r, "房间动态", &room_logs);
}

fn render_seat_played(
    canvas: &mut Canvas,
    font: &UiFont,
    p: &DoudizhuPlayerView,
    anchor_x: i32,
    y: i32,
    align_right: bool,
) {
    if !p.last_cards.is_empty() {
        let n = p.last_cards.len() as i32;
        let cw = 44;
        let ch = 64;
        let step = if n <= 5 { 24 } else { 18 };
        let total_w = cw + (n - 1).max(0) * step;
        let sx = if align_right {
            anchor_x - total_w
        } else {
            anchor_x
        };
        for (i, &c) in p.last_cards.iter().enumerate() {
            draw_poker_card(
                canvas,
                font,
                Some(c),
                Rect::new(sx + i as i32 * step, y, cw, ch),
                false,
                false,
            );
        }
    } else if let Some(act) = &p.last_action {
        let w = font.measure(act, 12, false) + 24;
        let x = if align_right { anchor_x - w } else { anchor_x };
        let r = Rect::new(x, y + 16, w, 28);
        let is_rob = act.contains('抢');
        let is_pass = act.contains('不');
        canvas.draw_pixel_panel(
            r,
            if is_rob { pal::CRIMSON_DARK } else { 0x140F12 },
            if is_rob {
                pal::CRIMSON_HI
            } else if is_pass {
                pal::RIM_HI
            } else {
                pal::GOLD_DIM
            },
            None,
        );
        font.draw_centered(
            canvas,
            r.x + r.w / 2,
            r.y + 8,
            act,
            12,
            is_rob,
            if is_pass { pal::TEXT_SUB } else { pal::GOLD_HI },
            false,
        );
    }
}

/// Full-Width 960x540 Happy Doudizhu Table (zero cramped sidebar, crisp readable 20-card hand!)
pub(super) fn render_game(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    _snap: &RoomSnapshot,
    view: &DoudizhuView,
) {
    let is_my_turn = view.stage == DoudizhuStage::Playing && view.turn_idx == 0 && !view.is_spectator;
    let is_my_bid = view.stage == DoudizhuStage::Bidding && view.bid_turn == 0 && !view.is_spectator;
    let stage_lbl = match view.stage {
        DoudizhuStage::Bidding => {
            if view.has_caller {
                "抢地主"
            } else {
                "叫地主"
            }
        }
        DoudizhuStage::Playing => "出牌中",
        DoudizhuStage::MatchOver => "本局结束",
    };
    let island = format!("欢乐斗地主 · 倍数 ×{} · {}", view.mult, stage_lbl);
    let (island_bd, island_dot) = if is_my_turn || is_my_bid {
        (pal::GOLD, pal::GOLD)
    } else {
        (pal::RIM, pal::JADE_HI)
    };
    render_floating_header(app, canvas, font, &island, island_bd, island_dot, true);

    // 1. Full-Width Recessed Velvet Felt Tabletop (x: 20..=940, y: 56..=386)
    let table = Rect::new(20, 56, 920, 330);
    let accent = if is_my_turn || is_my_bid {
        Some(pal::GOLD)
    } else if view.stage == DoudizhuStage::MatchOver {
        Some(pal::GOLD_HI)
    } else {
        None
    };
    canvas.draw_pixel_tabletop(table, accent);

    // 1a. Top Strip inside Felt: Bottom 3 cards + Bonus + 15-rank 记牌器 + 托管 toggle
    let b_box = Rect::new(40, 72, 224, 54);
    canvas.draw_pixel_panel(b_box, 0x0E1512, pal::BRASS, None);
    for i in 0..3 {
        let card = if view.bottom_revealed {
            view.bottom.get(i).copied()
        } else {
            None
        };
        draw_poker_card(
            canvas,
            font,
            card,
            Rect::new(48 + i as i32 * 34, 76, 32, 46),
            false,
            false,
        );
    }
    font.draw(
        canvas,
        156,
        80,
        &format!("×{}", view.mult),
        12,
        true,
        pal::GOLD_HI,
    );
    let bonus_txt = view
        .bottom_bonus
        .as_deref()
        .unwrap_or("底牌 3 张");
    font.draw_clean(
        canvas,
        156,
        102,
        &truncate_chars(bonus_txt, 8),
        12,
        if view.bottom_bonus.is_some() {
            pal::CRIMSON_HI
        } else {
            pal::TEXT_DIM
        },
    );

    // Live 15-cell Happy Doudizhu Card Counter (x: 274..=770)
    let cc_box = Rect::new(274, 72, 496, 54);
    canvas.draw_pixel_panel(cc_box, 0x100D14, pal::RIM_HI, None);
    let cell_w = 32;
    for (i, lbl) in COUNTER_LABELS.iter().enumerate() {
        let cx = cc_box.x + 8 + i as i32 * cell_w + cell_w / 2;
        let cnt = view.remaining_counts[i];
        let r_col = if i < 2 {
            pal::CRIMSON_HI
        } else if i == 2 {
            pal::GOLD_HI
        } else {
            pal::TEXT_SUB
        };
        font.draw_centered(canvas, cx, cc_box.y + 9, lbl, 12, false, r_col, false);
        font.draw_centered(
            canvas,
            cx,
            cc_box.y + 30,
            &cnt.to_string(),
            12,
            cnt > 0,
            if cnt == 0 { pal::TEXT_DIM } else { pal::IVORY_HI },
            false,
        );
        if i + 1 < 15 {
            canvas.fill_rect_alpha(cc_box.x + 8 + (i as i32 + 1) * cell_w, cc_box.y + 8, 1, 38, pal::RIM, 150);
        }
    }

    // 托管 toggle button at top-right of felt
    if !view.is_spectator && view.stage != DoudizhuStage::MatchOver {
        let is_auto = view.players.first().is_some_and(|p| p.is_auto);
        push_btn(
            app,
            canvas,
            font,
            Rect::new(828, 82, 92, 34),
            None,
            if is_auto { "取消托管" } else { "托管" },
            12,
            if is_auto {
                BtnStyle::GoldActive
            } else {
                BtnStyle::PixelGlass
            },
            false,
            UiAction::DzToggleAuto,
        );
    }

    // 1b. Classic 3-player side seats: Left = players[2] (上家), Right = players[1] (下家)
    if view.players.len() >= 3 {
        let sides = [(&view.players[2], 40, false), (&view.players[1], 812, true)];
        for (opp, sx, is_right) in sides {
            let sr = Rect::new(sx, 146, 108, 122);
            canvas.draw_pixel_panel(
                sr,
                if opp.is_turn { 0x221A16 } else { pal::SURFACE },
                if opp.is_turn { pal::GOLD } else { pal::RIM },
                if opp.is_turn { Some(pal::GOLD) } else { None },
            );
            draw_avatar_medallion(
                canvas,
                sr.x + sr.w / 2,
                sr.y + 30,
                42,
                opp.avatar,
                if opp.is_landlord { Some(pal::GOLD_HI) } else { None },
                !opp.online,
            );
            font.draw_centered(
                canvas,
                sr.x + sr.w / 2,
                sr.y + 56,
                &truncate_chars(&opp.name, 6),
                12,
                true,
                if opp.is_turn { pal::GOLD_HI } else { pal::TEXT },
                false,
            );
            let role = if !opp.online {
                ("离线", pal::CRIMSON_DARK, pal::CRIMSON_HI)
            } else if opp.is_auto {
                ("托管", pal::GOLD_DARK, pal::GOLD_HI)
            } else if opp.is_landlord {
                ("地主", pal::GOLD_DARK, pal::GOLD_HI)
            } else if view.landlord_idx >= 0 {
                ("农民", pal::JADE_DARK, pal::JADE_HI)
            } else {
                ("准备", pal::SURFACE_3, pal::TEXT_SUB)
            };
            let rb = Rect::new(sr.x + 24, sr.y + 74, 60, 18);
            canvas.fill_rect(rb.x, rb.y, rb.w, rb.h, role.1);
            canvas.stroke_rect(rb, 1, role.2, 255);
            font.draw_centered(canvas, rb.x + rb.w / 2, rb.y + 3, role.0, 12, false, role.2, false);

            let alarm = view.stage == DoudizhuStage::Playing && opp.card_count > 0 && opp.card_count <= 2;
            let rem_txt = if alarm {
                format!("仅剩 {}!", opp.card_count)
            } else {
                format!("剩 {} 张", opp.card_count)
            };
            let cb = Rect::new(sr.x + 14, sr.y + 98, 80, 18);
            canvas.fill_rect(
                cb.x,
                cb.y,
                cb.w,
                cb.h,
                if alarm { pal::CRIMSON_DARK } else { 0x16241E },
            );
            canvas.stroke_rect(cb, 1, if alarm { pal::CRIMSON_HI } else { pal::JADE }, 255);
            font.draw_centered(
                canvas,
                cb.x + cb.w / 2,
                cb.y + 3,
                &rem_txt,
                12,
                alarm,
                if alarm { pal::GOLD_HI } else { pal::JADE_HI },
                false,
            );

            if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
                draw_emote_pill(canvas, font, sr.x + sr.w / 2, sr.y - 8, &em.text);
            }

            // Per-seat played cards / status bubble right beside this opponent!
            let play_x = if is_right { sr.x - 14 } else { sr.x + sr.w + 14 };
            render_seat_played(canvas, font, opp, play_x, 174, is_right);
        }
    }

    // 1c. Center Stage: Combo banner + My just-played cards OR MatchOver box
    let cx = 480;
    if view.stage == DoudizhuStage::MatchOver {
        if let Some(res) = &view.result {
            let box_r = Rect::new(cx - 170, 146, 340, 174);
            canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::GOLD, Some(pal::GOLD));
            let win = res.your_delta > 0;
            let headline = if view.is_spectator {
                "对 局 结 束"
            } else if win {
                "胜  利"
            } else {
                "惜  败"
            };
            font.draw_centered(
                canvas,
                cx,
                160,
                headline,
                24,
                true,
                if win || view.is_spectator {
                    pal::GOLD_HI
                } else {
                    pal::CRIMSON_HI
                },
                true,
            );
            let sub = format!(
                "{} 获胜 · 倍数 ×{}{}",
                truncate_chars(&res.winner_name, 8),
                res.mult,
                if res.spring.is_empty() {
                    String::new()
                } else {
                    format!(" · {}", res.spring)
                }
            );
            font.draw_centered(canvas, cx, 196, &sub, 12, false, pal::TEXT_SUB, false);
            if !view.is_spectator {
                let dtxt = format!(
                    "{}{} 分",
                    if res.your_delta > 0 { "+" } else { "" },
                    res.your_delta
                );
                font.draw_centered(
                    canvas,
                    cx,
                    220,
                    &dtxt,
                    24,
                    true,
                    if win { pal::GOLD_HI } else { pal::CRIMSON_HI },
                    false,
                );
            }
            push_btn(
                app,
                canvas,
                font,
                Rect::new(cx - 134, 266, 124, 38),
                None,
                "再来一局",
                12,
                BtnStyle::CeramicPrimary,
                false,
                UiAction::DzNextGame,
            );
            push_btn(
                app,
                canvas,
                font,
                Rect::new(cx + 10, 266, 124, 38),
                None,
                "返回大厅",
                12,
                BtnStyle::PixelGlass,
                false,
                UiAction::RestartToLobby,
            );
        }
    } else {
        let banner = if let Some(lp) = &view.last_play {
            format!("{} · {}", truncate_chars(&lp.player_name, 7), lp.combo.combo_type.label())
        } else {
            truncate_chars(&view.banner_text, 24)
        };
        let bw = (font.measure(&banner, 12, false) + 28).clamp(150, 320);
        let br = Rect::new(cx - bw / 2, 146, bw, 26);
        let boom = view
            .last_play
            .as_ref()
            .is_some_and(|lp| lp.combo.combo_type.is_bomb());
        canvas.draw_pixel_panel(
            br,
            if boom { pal::CRIMSON_DARK } else { 0x120E14 },
            if boom { pal::CRIMSON_HI } else { pal::BRASS },
            None,
        );
        font.draw_centered(
            canvas,
            cx,
            br.y + 7,
            &banner,
            12,
            boom,
            if boom { pal::GOLD_HI } else { pal::IVORY_HI },
            false,
        );

        // My played cards centered in lower half of felt
        if let Some(me) = view.players.first() {
            if !me.last_cards.is_empty() {
                let n = me.last_cards.len() as i32;
                let cw = 46;
                let ch = 66;
                let step = if n <= 6 { 26 } else { 20 };
                let tw = cw + (n - 1).max(0) * step;
                let sx = cx - tw / 2;
                for (i, &c) in me.last_cards.iter().enumerate() {
                    draw_poker_card(
                        canvas,
                        font,
                        Some(c),
                        Rect::new(sx + i as i32 * step, 224, cw, ch),
                        false,
                        false,
                    );
                }
            } else if let Some(act) = &me.last_action {
                let w = font.measure(act, 12, false) + 26;
                let r = Rect::new(cx - w / 2, 240, w, 28);
                canvas.draw_pixel_panel(r, 0x140F12, pal::GOLD_DIM, None);
                font.draw_centered(canvas, cx, r.y + 8, act, 12, false, pal::GOLD_HI, false);
            }
        }
    }

    // 1d. Floating Action Controls Bar right at bottom of Felt (y: 334..=374)
    let sel_cards: Vec<DoudizhuCard> = view
        .your_hand
        .iter()
        .copied()
        .filter(|c| app.dz_selected.contains(&c.id))
        .collect();
    let cb_opt = identify_combo(&sel_cards);
    let last_ref = view.last_play.as_ref().map(|lp| &lp.combo);
    let can_play_sel = cb_opt
        .as_ref()
        .is_some_and(|cb| combo_beats(cb, last_ref));

    let (sel_txt, sel_col) = if sel_cards.is_empty() {
        ("点选/1-9选 · H提示".to_string(), pal::TEXT_SUB)
    } else if let Some(cb) = &cb_opt {
        (
            format!(
                "已选{}张 · {} · {}",
                sel_cards.len(),
                cb.combo_type.label(),
                if can_play_sel { "可出" } else { "压不过" }
            ),
            if can_play_sel { pal::JADE_HI } else { pal::CRIMSON_HI },
        )
    } else {
        (format!("已选{}张 · 不合法", sel_cards.len()), pal::CRIMSON_HI)
    };
    let s_box = Rect::new(40, 342, 196, 28);
    canvas.draw_pixel_panel(s_box, 0x120E15, pal::RIM, None);
    font.draw_clean(canvas, s_box.x + 8, s_box.y + 8, &sel_txt, 12, sel_col);

    if view.stage == DoudizhuStage::Bidding && is_my_bid {
        let want_lbl = if view.has_caller { "抢地主 ×2" } else { "叫地主" };
        let pass_lbl = if view.has_caller { "不 抢" } else { "不 叫" };
        push_btn(
            app,
            canvas,
            font,
            Rect::new(cx - 118, 336, 108, 36),
            None,
            pass_lbl,
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::DzBid(0),
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(cx + 10, 336, 118, 36),
            None,
            want_lbl,
            12,
            BtnStyle::CeramicPrimary,
            false,
            UiAction::DzBid(1),
        );
    } else if view.stage == DoudizhuStage::Playing && is_my_turn {
        let can_pass = view.last_play.as_ref().is_some_and(|lp| lp.player_idx != 0);
        push_btn(
            app,
            canvas,
            font,
            Rect::new(280, 336, 86, 36),
            None,
            "不出 Q",
            12,
            BtnStyle::PixelGlass,
            !can_pass,
            UiAction::DzPass,
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(374, 336, 74, 36),
            None,
            "重选",
            12,
            BtnStyle::PixelGlass,
            sel_cards.is_empty(),
            UiAction::DzClear,
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(456, 336, 86, 36),
            None,
            "提示 H",
            12,
            BtnStyle::GoldActive,
            false,
            UiAction::DzHint,
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(550, 336, 110, 36),
            None,
            "出 牌",
            12,
            BtnStyle::CeramicPrimary,
            !can_play_sel,
            UiAction::DzPlay,
        );
    }

    // Compact quick emotes on bottom-right of felt
    let emotes = [
        (EmoteKind::Sus, "在演"),
        (EmoteKind::Smug, "稳了"),
        (EmoteKind::Gg, "寄了"),
        (EmoteKind::Fire, "快点"),
    ];
    for (i, (em, lbl)) in emotes.iter().enumerate() {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(712 + i as i32 * 53, 342, 49, 26),
            None,
            lbl,
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::SendEmote(*em),
        );
    }

    // 2. Bottom Full-Width Player Badge + Wide Crisp Horizontal Hand (y: 396..=528)
    if let Some(me) = view.players.first() {
        let crest = Rect::new(20, 404, 108, 122);
        let active = is_my_turn || is_my_bid;
        canvas.draw_pixel_panel(
            crest,
            if active { 0x221A18 } else { pal::SURFACE },
            if active { pal::GOLD } else { pal::RIM },
            if active { Some(pal::GOLD) } else { None },
        );
        draw_avatar_medallion(
            canvas,
            crest.x + crest.w / 2,
            crest.y + 34,
            46,
            me.avatar,
            if view.landlord_idx == 0 {
                Some(pal::GOLD_HI)
            } else {
                None
            },
            false,
        );
        font.draw_centered(
            canvas,
            crest.x + crest.w / 2,
            crest.y + 66,
            &truncate_chars(&me.name, 6),
            12,
            true,
            if active { pal::GOLD_HI } else { pal::TEXT },
            false,
        );
        let my_role = if view.landlord_idx == 0 {
            "地主"
        } else if view.landlord_idx >= 0 {
            "农民"
        } else {
            "叫地主"
        };
        let pill = Rect::new(crest.x + 18, crest.y + 90, 72, 20);
        canvas.fill_rect(
            pill.x,
            pill.y,
            pill.w,
            pill.h,
            if view.landlord_idx == 0 {
                pal::GOLD_DARK
            } else {
                pal::JADE_DARK
            },
        );
        canvas.stroke_rect(
            pill,
            1,
            if view.landlord_idx == 0 {
                pal::GOLD
            } else {
                pal::JADE
            },
            255,
        );
        font.draw_centered(
            canvas,
            pill.x + pill.w / 2,
            pill.y + 4,
            my_role,
            12,
            false,
            if view.landlord_idx == 0 {
                pal::GOLD_HI
            } else {
                pal::JADE_HI
            },
            false,
        );

        if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
            draw_emote_pill(canvas, font, crest.x + crest.w / 2, crest.y - 8, &em.text);
        }
    }

    if view.is_spectator {
        let box_r = Rect::new(138, 404, 802, 122);
        canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::RIM, None);
        font.draw_centered(
            canvas,
            box_r.x + box_r.w / 2,
            box_r.y + 54,
            "观 战 视 角 · 等 待 下 局 入 座",
            12,
            true,
            pal::GOLD_HI,
            false,
        );
    } else {
        // Full 802px width for 1..=20 cards -> even 20 cards get 38px visible strip per card!
        let hand = &view.your_hand;
        let n = hand.len() as i32;
        let area_x = 138;
        let area_w = 802;
        let cw = 72;
        let ch = 104;
        let step = if n <= 1 {
            0
        } else {
            ((area_w - cw) / (n - 1)).clamp(32, 48)
        };
        let total_w = cw + (n - 1).max(0) * step;
        let start_x = area_x + (area_w - total_w) / 2;
        let base_y = 422;

        let mut hovered_idx: Option<usize> = None;
        if view.stage == DoudizhuStage::Playing {
            for (idx, c) in hand.iter().enumerate().rev() {
                let sel = app.dz_selected.contains(&c.id);
                let x = start_x + idx as i32 * step;
                let y = base_y - if sel { 20 } else { 0 };
                let hit_w = if idx + 1 == hand.len() { cw } else { step.max(24) };
                if Rect::new(x, y, hit_w, ch).contains(app.mouse_x, app.mouse_y) {
                    hovered_idx = Some(idx);
                    break;
                }
            }
        }

        for (idx, &c) in hand.iter().enumerate() {
            let sel = app.dz_selected.contains(&c.id);
            let hov = hovered_idx == Some(idx);
            let x = start_x + idx as i32 * step;
            let lift = if sel { 20 } else if hov { 10 } else { 0 };
            let r = Rect::new(x, base_y - lift, cw, ch);
            draw_poker_card(canvas, font, Some(c), r, sel, hov);

            if view.stage == DoudizhuStage::Playing {
                let hit_w = if idx + 1 == hand.len() { cw } else { step.max(24) };
                app.hitboxes.push(HitBox {
                    rect: Rect::new(x, r.y, hit_w, ch),
                    action: UiAction::DzToggleCard(c.id),
                });
            }
        }
    }
}
