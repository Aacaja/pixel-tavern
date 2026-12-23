use protocol::{
    combo_beats, identify_combo, DoudizhuCard, DoudizhuStage, DoudizhuView, EmoteKind, GameMode,
    RoomSnapshot,
};

use super::{
    draw_emote_pill, push_btn, render_cartridge_bar, render_floating_chronicle,
    render_floating_header, truncate_chars, BtnStyle,
};
use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect};
use crate::ui::font::UiFont;
use crate::ui::sprites::{draw_avatar_medallion, draw_mini_cards};
use crate::ui::{AppState, HitBox, UiAction};

const SUIT_SPADE: [&str; 9] = [
    "....1....",
    "...111...",
    "..11111..",
    ".1111111.",
    "111111111",
    "...111...",
    "...111...",
    "..11111..",
    "..11111..",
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
    "...111...",
    "..11111..",
    "..11111..",
    ".........",
];
const SUIT_DIAMOND: [&str; 9] = [
    "....1....",
    "...111...",
    "..11111..",
    ".1111111.",
    "..11111..",
    "...111...",
    "....1....",
    ".........",
    ".........",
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

/// Crisp Hi-Bit procedural pixel poker card (works cleanly at mini, played, and hand sizes!).
#[allow(clippy::too_many_arguments)]
fn draw_poker_card(
    canvas: &mut Canvas,
    font: &UiFont,
    card: Option<DoudizhuCard>,
    r: Rect,
    selected: bool,
    hovered: bool,
) {
    // Stepped shadow
    canvas.fill_rect_alpha(r.x + 2, r.y + r.h, r.w, 4, pal::INK, 220);

    let Some(c) = card else {
        // Velvet card back matching Liar's Deck craft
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
        canvas.fill_rect_alpha(r.x - 3, r.y - 3, r.w + 6, r.h + 6, pal::GOLD, 95);
    }

    // Parchment body + top specular + bottom shade + dark ink rim
    canvas.fill_rect(r.x, r.y, r.w, r.h, pal::INK);
    canvas.fill_rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 0xF5EAD4);
    canvas.fill_rect(r.x + 2, r.y + 2, r.w - 4, 2, 0xFFF8EB);
    canvas.fill_rect(r.x + 2, r.y + r.h - 7, r.w - 4, 5, 0xD8C098);
    canvas.stroke_rect(
        Rect::new(r.x + 4, r.y + 4, r.w - 8, r.h - 8),
        1,
        0xC9B18A,
        255,
    );

    if selected || hovered {
        canvas.stroke_rect(
            r,
            2,
            if selected { pal::GOLD_HI } else { pal::GOLD },
            255,
        );
    }

    let is_joker = c.is_joker();
    let is_red = c.suit == 1 || c.suit == 3;
    let ink = if is_joker {
        if c.rank == 17 {
            0xA67B2E
        } else {
            0xB82534
        }
    } else if is_red {
        0xB82534
    } else {
        pal::INK
    };

    if is_joker {
        let short = if c.rank == 17 { "王" } else { "王" };
        let badge_col = if c.rank == 17 {
            pal::GOLD
        } else {
            pal::CRIMSON_HI
        };
        font.draw_clean(
            canvas,
            r.x + 5,
            r.y + 6,
            if c.rank == 17 { "大" } else { "小" },
            12,
            ink,
        );
        if r.h >= 66 {
            font.draw_clean(canvas, r.x + 5, r.y + 20, short, 12, ink);
        }
        let cx = r.x + r.w / 2;
        let cy = r.y + r.h / 2 + 6;
        let rad = (r.w / 4).clamp(6, 13);
        canvas.draw_pixel_diamond(cx, cy, rad, badge_col, 255);
        canvas.draw_pixel_diamond(cx, cy, (rad - 3).max(3), 0xFCE29C, 255);
        if r.w >= 54 {
            font.draw_centered(
                canvas,
                cx,
                cy - 6,
                if c.rank == 17 { "大" } else { "小" },
                12,
                false,
                pal::INK,
                false,
            );
        }
    } else {
        let rstr = c.rank_str();
        font.draw_clean(canvas, r.x + 5, r.y + 6, rstr, 12, ink);
        draw_pixel_suit(canvas, c.suit, r.x + 6, r.y + 21, ink, 1);
        if r.w >= 52 && r.h >= 72 {
            let sc = if r.w >= 60 { 2 } else { 1 };
            let sw = 9 * sc;
            draw_pixel_suit(
                canvas,
                c.suit,
                r.x + (r.w - sw) / 2 + 2,
                r.y + r.h / 2 - sw / 2 + 8,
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
        NetStatus::Connected => format!("#{} · {} / 3 就座 · 斗地主", app.config.room_id, seated_cnt),
        NetStatus::Connecting => format!(
            "正在连接 {}...",
            truncate_chars(&app.config.server_addr, 24)
        ),
        NetStatus::Disconnected | NetStatus::Error(_) => "连接断开，自动重连中...".to_string(),
    };
    render_floating_header(app, canvas, font, &island, pal::RIM, pal::JADE_HI, false);

    // Unified 3-cartridge switcher bar (y: 58..=102)
    render_cartridge_bar(app, canvas, font, GameMode::Doudizhu);

    // Left 3-Seat Recessed Pixel Tabletop (y: 110..=518)
    let table_r = Rect::new(20, 110, 656, 408);
    canvas.draw_pixel_tabletop(table_r, None);

    font.draw(canvas, 50, 136, "牌桌席位 · 斗地主", 12, true, pal::IVORY_HI);
    let sub_hint = "3 人同房 · 54 张牌 · 叫分抢地主";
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

    // Right Config / Showcase Panel (x: 694..=940, y: 58..=306)
    let cfg_r = Rect::new(694, 58, 246, 248);
    canvas.draw_pixel_panel(cfg_r, pal::SURFACE, pal::RIM, None);

    // 3 showcase pixel poker cards (大王 / 小王 / 2♠)
    let showcase = [
        DoudizhuCard {
            id: 53,
            rank: 17,
            suit: -1,
        },
        DoudizhuCard {
            id: 52,
            rank: 16,
            suit: -1,
        },
        DoudizhuCard {
            id: 48,
            rank: 15,
            suit: 0,
        },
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
        "54 张牌 · 各 17 张 + 3 张底牌",
        "叫分抢地主 · 炸弹王炸春天翻倍",
        "掉线回合 6 秒后自动托管不卡局",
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
        "开始斗地主 (3人)".to_string()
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
        DoudizhuStage::Bidding => "叫分阶段",
        DoudizhuStage::Playing => "出牌阶段",
        DoudizhuStage::MatchOver => "本局结束",
    };
    let island = format!(
        "斗地主 · 底分 {} · 倍数 ×{} · {}",
        view.base, view.mult, stage_lbl
    );
    let (island_bd, island_dot) = if is_my_turn || is_my_bid {
        (pal::GOLD, pal::GOLD)
    } else {
        (pal::RIM, pal::JADE_HI)
    };
    render_floating_header(app, canvas, font, &island, island_bd, island_dot, true);

    // 1. Top Opponents Bar (2 opponents side by side)
    if view.players.len() >= 3 {
        for (slot, opp) in view.players[1..3].iter().enumerate() {
            let r = Rect::new(20 + slot as i32 * 334, 58, 322, 72);
            let border = if opp.is_turn { pal::GOLD } else { pal::RIM };
            canvas.draw_pixel_panel(
                r,
                if opp.is_turn { 0x221A16 } else { pal::SURFACE },
                border,
                if opp.is_turn { Some(pal::GOLD) } else { None },
            );
            draw_avatar_medallion(
                canvas,
                r.x + 34,
                r.y + r.h / 2,
                44,
                opp.avatar,
                if opp.is_landlord {
                    Some(pal::GOLD_HI)
                } else if opp.is_turn {
                    Some(pal::GOLD)
                } else {
                    None
                },
                !opp.online,
            );
            let tx = r.x + 64;
            font.draw(
                canvas,
                tx,
                r.y + 11,
                &truncate_chars(&opp.name, 7),
                12,
                true,
                if opp.is_turn { pal::GOLD_HI } else { pal::TEXT },
            );

            // Role or bid tag
            let role_txt = if opp.is_landlord {
                Some(("地主", pal::GOLD_DARK, pal::GOLD, pal::GOLD_HI))
            } else if view.landlord_idx >= 0 {
                Some(("农民", pal::JADE_DARK, pal::JADE, pal::JADE_HI))
            } else if view.stage == DoudizhuStage::Bidding && opp.bid >= 0 {
                let lbl = match opp.bid {
                    0 => "不叫",
                    1 => "叫1分",
                    2 => "叫2分",
                    _ => "叫3分",
                };
                Some((lbl, pal::SURFACE_3, pal::GOLD_DIM, pal::GOLD_HI))
            } else {
                None
            };
            if let Some((lbl, bg, bd, col)) = role_txt {
                let bw = font.measure(lbl, 12, false) + 12;
                let b = Rect::new(r.x + r.w - bw - 10, r.y + 9, bw, 18);
                canvas.fill_rect(b.x, b.y, b.w, b.h, bg);
                canvas.stroke_rect(b, 1, bd, 255);
                font.draw_centered(canvas, b.x + b.w / 2, b.y + 3, lbl, 12, false, col, false);
            }

            if !opp.online {
                font.draw_clean(canvas, tx, r.y + 34, "离线 · 自动托管", 12, pal::CRIMSON_HI);
            } else {
                draw_mini_cards(canvas, tx, r.y + 32, opp.card_count.min(6));
                let nx = tx + (opp.card_count.min(6) as i32) * 11 + 6;
                font.draw_clean(
                    canvas,
                    nx,
                    r.y + 32,
                    &format!("{} 张", opp.card_count),
                    12,
                    pal::JADE_HI,
                );
            }

            if opp.is_turn {
                font.draw_clean(
                    canvas,
                    tx,
                    r.y + 52,
                    if view.stage == DoudizhuStage::Bidding {
                        "叫分中…"
                    } else {
                        "思考出牌…"
                    },
                    12,
                    pal::GOLD_HI,
                );
            }

            if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
                draw_emote_pill(canvas, font, r.x + r.w - 30, r.y - 6, &em.text);
            }
        }
    }

    // 2. Center Tabletop Arena (y: 138..=360)
    let table = Rect::new(20, 138, 656, 222);
    let accent = if is_my_turn || is_my_bid {
        Some(pal::GOLD)
    } else if view.stage == DoudizhuStage::MatchOver {
        Some(pal::GOLD_HI)
    } else {
        None
    };
    canvas.draw_pixel_tabletop(table, accent);

    // Left Wing: 3 bottom cards + multiplier
    font.draw_centered(canvas, 98, 160, "底 牌", 12, false, pal::TEXT_SUB, false);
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
            Rect::new(46 + i as i32 * 36, 180, 38, 56),
            false,
            false,
        );
    }
    let mult_box = Rect::new(48, 250, 102, 56);
    canvas.draw_pixel_panel(mult_box, pal::SURFACE, pal::GOLD_DIM, None);
    font.draw_centered(canvas, 99, 258, "本局倍数", 12, false, pal::TEXT_SUB, false);
    font.draw_centered(
        canvas,
        99,
        276,
        &format!("×{}", view.mult),
        24,
        true,
        pal::GOLD_HI,
        false,
    );

    // Center Stage inside Tabletop (cx = 408)
    let cx = 408;
    match view.stage {
        DoudizhuStage::Bidding => {
            font.draw_centered(canvas, cx, 166, "叫 分 抢 地 主", 24, true, pal::GOLD_HI, true);
            font.draw_centered(
                canvas,
                cx,
                204,
                &format!("当前最高 {} 分 · 叫分最高者拿走 3 张底牌", view.highest_bid),
                12,
                false,
                pal::TEXT_SUB,
                false,
            );
            if is_my_bid {
                let labels = ["不叫", "1 分", "2 分", "3 分"];
                for score in 0u8..=3 {
                    let ok = score == 0 || score > view.highest_bid;
                    let style = if score == 3 {
                        BtnStyle::CrimsonDanger
                    } else if score > 0 {
                        BtnStyle::CeramicPrimary
                    } else {
                        BtnStyle::PixelGlass
                    };
                    push_btn(
                        app,
                        canvas,
                        font,
                        Rect::new(224 + score as i32 * 94, 246, 86, 40),
                        None,
                        labels[score as usize],
                        12,
                        style,
                        !ok,
                        UiAction::DzBid(score),
                    );
                }
            } else {
                let bidder = view
                    .players
                    .get(view.bid_turn)
                    .map(|p| p.name.as_str())
                    .unwrap_or("");
                let msg = format!("等待 {} 叫分…", truncate_chars(bidder, 10));
                let pw = (font.measure(&msg, 12, false) + 34).min(360);
                let pr = Rect::new(cx - pw / 2, 250, pw, 34);
                canvas.draw_pixel_panel(pr, 0x100D13, pal::GOLD_DIM, None);
                font.draw_centered(canvas, cx, pr.y + 11, &msg, 12, true, pal::GOLD_HI, false);
            }
        }
        DoudizhuStage::Playing => {
            if let Some(lp) = &view.last_play {
                let caption = format!("{} 打出 · 请应牌", truncate_chars(&lp.player_name, 8));
                font.draw_centered(canvas, cx, 158, &caption, 12, true, pal::GOLD_HI, false);

                let cards = &lp.combo.cards;
                let n = cards.len() as i32;
                let cw = 48;
                let ch = 68;
                let step = if n <= 6 {
                    38
                } else {
                    ((360 - cw) / (n - 1).max(1)).clamp(18, 36)
                };
                let total_w = cw + (n - 1).max(0) * step;
                let sx = cx - total_w / 2;
                for (i, &c) in cards.iter().enumerate() {
                    draw_poker_card(
                        canvas,
                        font,
                        Some(c),
                        Rect::new(sx + i as i32 * step, 186, cw, ch),
                        false,
                        false,
                    );
                }

                let is_boom = lp.combo.combo_type.is_bomb();
                let badge_txt = format!(
                    "{} · {} 张",
                    lp.combo.combo_type.label(),
                    lp.combo.cards.len()
                );
                let bw = (font.measure(&badge_txt, 12, false) + 28).min(300);
                let br = Rect::new(cx - bw / 2, 272, bw, 26);
                canvas.draw_pixel_panel(
                    br,
                    if is_boom { 0x4A1119 } else { 0x140F12 },
                    if is_boom { pal::CRIMSON_HI } else { pal::BRASS },
                    if is_boom { Some(pal::CRIMSON_HI) } else { None },
                );
                font.draw_centered(
                    canvas,
                    cx,
                    br.y + 7,
                    &badge_txt,
                    12,
                    is_boom,
                    if is_boom { pal::CRIMSON_HI } else { pal::IVORY_HI },
                    false,
                );
            } else {
                let turn_name = view
                    .players
                    .get(view.turn_idx)
                    .map(|p| p.name.as_str())
                    .unwrap_or("");
                font.draw_centered(
                    canvas,
                    cx,
                    206,
                    &format!("{} 自由领出", truncate_chars(turn_name, 9)),
                    24,
                    true,
                    pal::GOLD_HI,
                    true,
                );
                font.draw_centered(
                    canvas,
                    cx,
                    244,
                    "本轮无人压牌，可出任意合法牌型",
                    12,
                    false,
                    pal::TEXT_SUB,
                    false,
                );
            }

            if !view.banner_text.is_empty() {
                font.draw_centered(
                    canvas,
                    cx,
                    322,
                    &truncate_chars(&view.banner_text, 28),
                    12,
                    false,
                    pal::TEXT_DIM,
                    false,
                );
            }
        }
        DoudizhuStage::MatchOver => {
            if let Some(res) = &view.result {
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
                    162,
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
                    "{} 率先出完 · 底分 {} × 倍数 {}{}",
                    truncate_chars(&res.winner_name, 8),
                    res.base,
                    res.mult,
                    if res.spring.is_empty() {
                        String::new()
                    } else {
                        format!(" · {}", res.spring)
                    }
                );
                font.draw_centered(canvas, cx, 200, &sub, 12, false, pal::TEXT_SUB, false);
                if !view.is_spectator {
                    let delta_txt = format!(
                        "{}{} 分",
                        if res.your_delta > 0 { "+" } else { "" },
                        res.your_delta
                    );
                    font.draw_centered(
                        canvas,
                        cx,
                        228,
                        &delta_txt,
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
                    Rect::new(cx - 134, 288, 126, 38),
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
                    Rect::new(cx + 8, 288, 126, 38),
                    None,
                    "返回大厅",
                    12,
                    BtnStyle::PixelGlass,
                    false,
                    UiAction::RestartToLobby,
                );
            }
        }
    }

    // 3. Bottom Player Crest + Interactive Overlapped Poker Hand (y: 368..=518)
    if let Some(me) = view.players.first() {
        let crest = Rect::new(20, 372, 128, 144);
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
            crest.y + 38,
            48,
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
            crest.y + 72,
            &truncate_chars(&me.name, 7),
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
            "等待叫分"
        };
        let pill = Rect::new(crest.x + 24, crest.y + 96, 80, 22);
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
            pill.y + 5,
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
            draw_emote_pill(canvas, font, crest.x + crest.w / 2, crest.y - 6, &em.text);
        }
    }

    if view.is_spectator {
        let box_r = Rect::new(158, 372, 518, 144);
        canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::RIM, None);
        font.draw_centered(
            canvas,
            box_r.x + box_r.w / 2,
            box_r.y + 64,
            "观 战 中 · 不 可 操 作",
            12,
            true,
            pal::GOLD_HI,
            false,
        );
    } else {
        let hand = &view.your_hand;
        let n = hand.len() as i32;
        let area_x = 158;
        let area_w = 518;
        let cw = 64;
        let ch = 96;
        let step = if n <= 1 {
            0
        } else {
            ((area_w - cw) / (n - 1)).clamp(20, 46)
        };
        let total_w = cw + (n - 1).max(0) * step;
        let start_x = area_x + (area_w - total_w) / 2;
        let base_y = 416;

        // Topmost hit-testing for hover feedback
        let mut hovered_idx: Option<usize> = None;
        if view.stage == DoudizhuStage::Playing {
            for (idx, c) in hand.iter().enumerate().rev() {
                let sel = app.dz_selected.contains(&c.id);
                let x = start_x + idx as i32 * step;
                let y = base_y - if sel { 20 } else { 0 };
                let hit_w = if idx + 1 == hand.len() { cw } else { step.max(20) };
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
                let hit_w = if idx + 1 == hand.len() { cw } else { step.max(20) };
                app.hitboxes.push(HitBox {
                    rect: Rect::new(x, r.y, hit_w, ch),
                    action: UiAction::DzToggleCard(c.id),
                });
            }
        }
    }

    // 4. Right Sidebar (Chronicle + Emotes + Combo Inspector + Play/Pass/Hint)
    render_floating_chronicle(
        app,
        canvas,
        font,
        Rect::new(694, 58, 246, 200),
        "牌局记录",
        &view.event_log,
    );

    let emotes = [
        (EmoteKind::Sus, "在演!"),
        (EmoteKind::Smug, "稳了"),
        (EmoteKind::Gg, "寄了"),
        (EmoteKind::Fire, "搞快点"),
    ];
    for (i, (em, lbl)) in emotes.iter().enumerate() {
        let col = (i % 2) as i32;
        let row = (i / 2) as i32;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(694 + col * 126, 266 + row * 32, 120, 26),
            None,
            lbl,
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::SendEmote(*em),
        );
    }

    // Selected combo preview & turn indicator
    let info_r = Rect::new(694, 336, 246, 56);
    canvas.draw_pixel_panel(info_r, pal::SURFACE, pal::RIM, None);
    let sel_cards: Vec<DoudizhuCard> = view
        .your_hand
        .iter()
        .copied()
        .filter(|c| app.dz_selected.contains(&c.id))
        .collect();
    let (line1, col1) = if sel_cards.is_empty() {
        ("点选牌型 · 1-9选 · H提示".to_string(), pal::TEXT_SUB)
    } else if let Some(cb) = identify_combo(&sel_cards) {
        let last_ref = view.last_play.as_ref().map(|lp| &lp.combo);
        let ok = combo_beats(&cb, last_ref);
        (
            format!(
                "已选{}张 · {} · {}",
                sel_cards.len(),
                cb.combo_type.label(),
                if last_ref.is_none() || ok {
                    "可出"
                } else {
                    "压不过"
                }
            ),
            if last_ref.is_none() || ok {
                pal::JADE_HI
            } else {
                pal::CRIMSON_HI
            },
        )
    } else {
        (
            format!("已选 {} 张 · 牌型不合法", sel_cards.len()),
            pal::CRIMSON_HI,
        )
    };
    let line2 = if view.is_spectator {
        "观战视角".to_string()
    } else if view.stage == DoudizhuStage::Bidding {
        if is_my_bid {
            "轮到你叫分！".to_string()
        } else {
            "等待叫分中…".to_string()
        }
    } else if view.stage == DoudizhuStage::MatchOver {
        "本局结束".to_string()
    } else if is_my_turn {
        "轮到你出牌！".to_string()
    } else {
        let tn = view
            .players
            .get(view.turn_idx)
            .map(|p| p.name.as_str())
            .unwrap_or("");
        format!("{} 出牌中…", truncate_chars(tn, 8))
    };
    font.draw_clean(canvas, info_r.x + 12, info_r.y + 11, &line1, 12, col1);
    font.draw_clean(
        canvas,
        info_r.x + 12,
        info_r.y + 33,
        &line2,
        12,
        pal::GOLD_HI,
    );

    let can_pass = is_my_turn && view.last_play.as_ref().is_some_and(|lp| lp.player_idx != 0);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(694, 404, 246, 50),
        None,
        "出 牌   Space",
        12,
        BtnStyle::CeramicPrimary,
        !is_my_turn,
        UiAction::DzPlay,
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(694, 464, 118, 50),
        None,
        "不 出  Q",
        12,
        BtnStyle::PixelGlass,
        !can_pass,
        UiAction::DzPass,
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(822, 464, 118, 50),
        None,
        "提 示  H",
        12,
        BtnStyle::GoldActive,
        !is_my_turn,
        UiAction::DzHint,
    );
}
