use protocol::{
    EmoteKind, GameMode, GunRule, LiarsDeckView, LiarsPlayerView, LiarsStage, RevolverMode,
    RoomSnapshot,
};

use super::{
    draw_emote_pill, push_btn, render_cartridge_bar, render_floating_chronicle,
    render_floating_header, truncate_chars, BtnStyle,
};
use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect};
use crate::ui::font::UiFont;
use crate::ui::sprites::{
    draw_avatar_medallion, draw_fanned_card, draw_mini_cards, draw_pixel_revolver,
    draw_pixel_wax_seal, CardAtlas, CARD_H, CARD_W,
};
use crate::ui::{AppState, HitBox, UiAction};

pub(super) fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    let snap_opt = app.snapshot.clone();
    let seats = snap_opt.as_ref().map(|s| s.seats.clone()).unwrap_or_default();
    let online_cnt = seats.iter().filter(|s| s.online).count();
    let rev_mode = snap_opt
        .as_ref()
        .map(|s| s.revolver_mode)
        .unwrap_or(RevolverMode::Classic6);
    let gun_rule = snap_opt
        .as_ref()
        .map(|s| s.gun_rule)
        .unwrap_or(GunRule::SharedTable);

    let island = match &app.net_status {
        NetStatus::Connected => format!(
            "#{} · {} / 6 就座 · {}",
            app.config.room_id,
            online_cnt.min(6),
            gun_rule.label()
        ),
        NetStatus::Connecting => format!(
            "正在连接 {}...",
            truncate_chars(&app.config.server_addr, 24)
        ),
        NetStatus::Disconnected | NetStatus::Error(_) => "连接断开，自动重连中...".to_string(),
    };
    render_floating_header(app, canvas, font, &island, pal::RIM, pal::JADE_HI, false);

    // Unified 3-cartridge switcher bar (y: 58..=102)
    render_cartridge_bar(app, canvas, font, GameMode::LiarsDeck);

    // Left 6-Seat Recessed Pixel Tabletop (y: 110..=518)
    let table_r = Rect::new(20, 110, 656, 408);
    canvas.draw_pixel_tabletop(table_r, None);

    font.draw(canvas, 50, 136, "牌桌席位 · 骗子酒馆", 12, true, pal::IVORY_HI);
    let deck_hint = if online_cnt >= 5 {
        "5-6人自动扩容 30 张牌"
    } else {
        "2-4人标准 20 张牌"
    };
    let dw = font.measure(deck_hint, 12, false);
    font.draw_clean(
        canvas,
        table_r.x + table_r.w - 30 - dw,
        136,
        deck_hint,
        12,
        pal::TEXT_SUB,
    );

    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(50 + col * 304, 162 + row * 108, 292, 96);
        if let Some(seat) = seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            canvas.draw_pixel_panel(
                sr,
                if is_me { 0x211916 } else { pal::SURFACE },
                if is_me { pal::GOLD } else { pal::RIM },
                if is_me { Some(pal::GOLD) } else { None },
            );
            draw_avatar_medallion(
                canvas,
                sr.x + 40,
                sr.y + sr.h / 2,
                48,
                seat.avatar,
                if is_me { Some(pal::GOLD) } else { None },
                !seat.online,
            );
            font.draw(
                canvas,
                sr.x + 78,
                sr.y + 24,
                &truncate_chars(&seat.name, 9),
                12,
                true,
                if is_me { pal::GOLD_HI } else { pal::TEXT },
            );
            let tag = if !seat.online {
                "离线中"
            } else {
                seat.title.as_str()
            };
            let tw = font.measure(tag, 12, false) + 16;
            let tr = Rect::new(sr.x + 78, sr.y + 50, tw, 22);
            canvas.fill_rect(
                tr.x,
                tr.y,
                tr.w,
                tr.h,
                if !seat.online {
                    pal::CRIMSON_DARK
                } else {
                    pal::SURFACE_3
                },
            );
            canvas.stroke_rect(
                tr,
                1,
                if !seat.online {
                    pal::CRIMSON_HI
                } else {
                    pal::RIM
                },
                255,
            );
            font.draw_clean(
                canvas,
                tr.x + 8,
                tr.y + 5,
                tag,
                12,
                if !seat.online {
                    pal::CRIMSON_HI
                } else {
                    pal::TEXT_SUB
                },
            );

            if is_me {
                let badge = Rect::new(sr.x + sr.w - 40, sr.y + 12, 28, 20);
                canvas.fill_rect(badge.x, badge.y, badge.w, badge.h, pal::GOLD_DARK);
                canvas.stroke_rect(badge, 1, pal::GOLD, 255);
                font.draw_centered(
                    canvas,
                    badge.x + badge.w / 2,
                    badge.y + 4,
                    "你",
                    12,
                    false,
                    pal::GOLD_HI,
                    false,
                );
            } else {
                font.draw_clean(
                    canvas,
                    sr.x + sr.w - 30,
                    sr.y + 14,
                    &format!("0{}", slot + 1),
                    12,
                    pal::TEXT_DIM,
                );
            }
        } else {
            canvas.draw_dashed_box(sr, 0x0A140F, 125, pal::BRASS);
            font.draw_centered(
                canvas,
                sr.x + sr.w / 2,
                sr.y + sr.h / 2 - 6,
                &format!("0{} · 等待入座", slot + 1),
                12,
                false,
                pal::TEXT_DIM,
                false,
            );
        }
    }

    // Right Floating Pixel Sidebar (x: 694..=940)
    let cfg_r = Rect::new(694, 58, 246, 248);
    canvas.draw_pixel_panel(cfg_r, pal::SURFACE, pal::RIM, None);

    draw_pixel_revolver(
        canvas,
        817,
        116,
        18,
        rev_mode.chambers(),
        if gun_rule == GunRule::SharedTable { 1 } else { 0 },
        app.revolver_angle,
        0.0,
        0.0,
        0.0,
    );

    font.draw_clean(canvas, 710, 166, "持枪方式", 12, pal::TEXT_SUB);
    let is_shared = gun_rule == GunRule::SharedTable;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(710, 184, 104, 30),
        None,
        "桌面共枪",
        12,
        if is_shared {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::SetGunRule(GunRule::SharedTable),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(820, 184, 104, 30),
        None,
        "各自持枪",
        12,
        if !is_shared {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::SetGunRule(GunRule::Individual),
    );

    font.draw_clean(canvas, 710, 224, "弹仓规格", 12, pal::TEXT_SUB);
    let is_6 = rev_mode == RevolverMode::Classic6;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(710, 242, 104, 30),
        None,
        "6 发经典",
        12,
        if is_6 {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::SetRevolverMode(RevolverMode::Classic6),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(820, 242, 104, 30),
        None,
        "4 发极速",
        12,
        if !is_6 {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );

    let hint = if is_shared {
        "全场共用桌中左轮，打响才重载"
    } else {
        "每人独立持枪，各自累计开枪"
    };
    font.draw_centered(canvas, 817, 284, hint, 12, false, pal::TEXT_DIM, false);

    let can_start = online_cnt >= 2;
    let start_label = if online_cnt >= 2 {
        format!("开始对局 ({}人)", online_cnt.min(6))
    } else {
        "等待至少 2 人就座".to_string()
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
    atlas: &CardAtlas,
    snap: &RoomSnapshot,
    view: &LiarsDeckView,
) {
    let my_id = app.config.device_id.clone();
    let me_opt = view.players.iter().find(|p| p.device_id == my_id).cloned();
    let opponents: Vec<LiarsPlayerView> = view
        .players
        .iter()
        .filter(|p| p.device_id != my_id)
        .cloned()
        .collect();

    let my_play_turn = me_opt.as_ref().is_some_and(|m| {
        m.alive
            && view.stage == LiarsStage::Playing
            && view.turn_player_id.as_deref() == Some(m.device_id.as_str())
    });
    let my_rev_turn = view.stage == LiarsStage::Revolver
        && view.reveal.as_ref().is_some_and(|r| r.victim_id == my_id);

    let gun_tag = match view.gun_rule {
        GunRule::SharedTable => {
            format!("共枪 {}/{}", view.table_shots_fired, view.table_max_chambers)
        }
        GunRule::Individual => format!("独枪 {}发", view.table_max_chambers),
    };
    let island = format!(
        "第 {} 轮 · 目标 [{}] · {} · {}张",
        view.hand_number,
        view.target_rank.short_label(),
        gun_tag,
        view.deck_size
    );
    let (island_bd, island_dot) = if my_rev_turn || view.stage == LiarsStage::Revolver {
        (pal::CRIMSON_HI, pal::CRIMSON_HI)
    } else if my_play_turn {
        (pal::GOLD, pal::GOLD)
    } else {
        (pal::RIM, pal::JADE_HI)
    };
    render_floating_header(app, canvas, font, &island, island_bd, island_dot, true);

    render_opponents_bar(app, canvas, font, &opponents, view);
    render_center_arena(app, canvas, font, atlas, view);

    if let Some(me) = &me_opt {
        render_my_fanned_hand(app, canvas, font, atlas, me, view);
    } else {
        render_spectator_card(app, canvas, font, snap);
    }

    let log_r = Rect::new(694, 58, 246, 266);
    render_floating_chronicle(app, canvas, font, log_r, "牌局记录", &view.event_log);
    render_right_action_deck(app, canvas, font, me_opt.as_ref(), view);
}

fn render_opponents_bar(
    app: &AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    opponents: &[LiarsPlayerView],
    view: &LiarsDeckView,
) {
    let count = opponents.len().max(1);
    let area_x = 20;
    let area_w = 656;
    let gap = 12;
    let card_w = ((area_w - gap * (count as i32 - 1)) / count as i32).min(240);
    let row_w = card_w * count as i32 + gap * (count as i32 - 1);
    let start_x = area_x + (area_w - row_w) / 2;

    for (i, opp) in opponents.iter().enumerate() {
        let r = Rect::new(start_x + i as i32 * (card_w + gap), 58, card_w, 72);
        let is_turn = view.stage == LiarsStage::Playing
            && view.turn_player_id.as_deref() == Some(opp.device_id.as_str())
            && opp.alive;

        let border = if !opp.alive {
            pal::CRIMSON_DARK
        } else if is_turn {
            pal::GOLD
        } else {
            pal::RIM
        };
        canvas.draw_pixel_panel(
            r,
            if !opp.alive {
                0x100D12
            } else if is_turn {
                0x221A16
            } else {
                pal::SURFACE
            },
            border,
            if is_turn { Some(pal::GOLD) } else { None },
        );

        let compact = count >= 4;
        let av_size = if compact { 36 } else { 44 };
        draw_avatar_medallion(
            canvas,
            r.x + 12 + av_size / 2,
            r.y + r.h / 2,
            av_size,
            opp.avatar,
            if is_turn { Some(pal::GOLD_HI) } else { None },
            !opp.alive,
        );

        let tx = r.x + 20 + av_size;
        let nm = truncate_chars(&opp.name, if compact { 4 } else { 7 });
        font.draw(
            canvas,
            tx,
            r.y + 11,
            &nm,
            12,
            true,
            if is_turn {
                pal::GOLD_HI
            } else if opp.alive {
                pal::TEXT
            } else {
                pal::TEXT_DIM
            },
        );

        if is_turn && !compact {
            let b = Rect::new(r.x + r.w - 54, r.y + 8, 46, 18);
            canvas.fill_rect(b.x, b.y, b.w, b.h, pal::GOLD_DARK);
            canvas.stroke_rect(b, 1, pal::GOLD, 255);
            font.draw_centered(
                canvas,
                b.x + b.w / 2,
                b.y + 3,
                "出牌中",
                12,
                false,
                pal::GOLD_HI,
                false,
            );
        }

        if !opp.alive {
            font.draw_clean(canvas, tx, r.y + 33, "已淘汰", 12, pal::CRIMSON_HI);
        } else if !opp.online {
            font.draw_clean(canvas, tx, r.y + 33, "离线中", 12, pal::CRIMSON_HI);
        } else if compact {
            font.draw_clean(
                canvas,
                tx,
                r.y + 33,
                &format!("{} 张牌", opp.card_count),
                12,
                pal::JADE_HI,
            );
        } else {
            draw_mini_cards(canvas, tx, r.y + 31, opp.card_count);
            let nx = tx + (opp.card_count.min(5) as i32) * 11 + 5;
            font.draw_clean(
                canvas,
                nx,
                r.y + 31,
                &format!("×{}", opp.card_count),
                12,
                pal::JADE_HI,
            );
        }

        if view.gun_rule == GunRule::Individual {
            draw_chamber_dots(
                canvas,
                tx,
                r.y + 52,
                opp.shots_fired,
                opp.max_chambers,
                !opp.alive,
            );
        } else if !compact && opp.alive {
            let lbl = if opp.shots_fired > 0 {
                format!("已躲 {} 枪", opp.shots_fired)
            } else {
                "共枪待命".to_string()
            };
            font.draw_clean(canvas, tx, r.y + 51, &lbl, 12, pal::TEXT_DIM);
        }

        if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
            draw_emote_pill(canvas, font, r.x + r.w - 30, r.y - 6, &em.text);
        }
    }
}

fn draw_chamber_dots(canvas: &mut Canvas, x: i32, y: i32, fired: u8, total: u8, dead: bool) {
    for i in 0..total {
        let px = x + i as i32 * 11;
        let col = if dead && i + 1 == fired {
            pal::CRIMSON_HI
        } else if i < fired {
            0x2B2630
        } else {
            pal::GOLD
        };
        canvas.fill_rect(px, y, 8, 8, pal::INK);
        canvas.fill_rect(px + 1, y + 1, 6, 6, col);
        if i >= fired && !dead {
            canvas.fill_rect(px + 2, y + 2, 2, 2, pal::GOLD_HI);
        }
    }
}

fn render_center_arena(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    atlas: &CardAtlas,
    view: &LiarsDeckView,
) {
    let table = Rect::new(20, 140, 656, 214);
    let accent = match view.stage {
        LiarsStage::Reveal | LiarsStage::MatchOver => Some(pal::GOLD),
        LiarsStage::Revolver => Some(pal::CRIMSON_HI),
        LiarsStage::ShotResult => {
            if view.shot_outcome.as_ref().is_some_and(|s| s.was_lethal) {
                Some(pal::CRIMSON_HI)
            } else {
                Some(pal::JADE)
            }
        }
        _ => {
            if app.is_my_turn() {
                Some(pal::GOLD_DIM)
            } else {
                None
            }
        }
    };
    canvas.draw_pixel_tabletop(table, accent);

    draw_pixel_wax_seal(canvas, 108, 238, view.target_rank);
    font.draw_centered(canvas, 108, 282, "本轮真牌", 12, false, pal::TEXT_SUB, false);

    if matches!(view.stage, LiarsStage::Playing | LiarsStage::Reveal) {
        if view.gun_rule == GunRule::SharedTable {
            let hot = view.table_shots_fired >= view.table_max_chambers.saturating_sub(2).max(1);
            draw_pixel_revolver(
                canvas,
                588,
                236,
                17,
                view.table_max_chambers,
                view.table_shots_fired,
                app.revolver_angle,
                0.0,
                0.0,
                0.0,
            );
            let lbl = format!(
                "桌面共枪 {}/{}",
                view.table_shots_fired, view.table_max_chambers
            );
            font.draw_centered(
                canvas,
                588,
                282,
                &lbl,
                12,
                hot,
                if hot { pal::CRIMSON_HI } else { pal::TEXT_SUB },
                false,
            );
        } else {
            let box_r = Rect::new(540, 204, 96, 68);
            canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::RIM, None);
            font.draw_centered(
                canvas,
                588,
                214,
                &format!("{}", view.table_pile_count),
                24,
                true,
                pal::GOLD_HI,
                false,
            );
            font.draw_centered(canvas, 588, 248, "桌面牌数", 12, false, pal::TEXT_SUB, false);
        }
    }

    let cx = 348.0f32;
    let cy = 228.0f32;

    match view.stage {
        LiarsStage::Playing => {
            let eased = app.card_flight_t * app.card_flight_t * app.card_flight_t;
            let fly_y = eased * 70.0;
            let pile = view.table_pile_count.min(6) as i32;
            if pile == 0 {
                let slot = Rect::new(cx as i32 - 44, cy as i32 - 60, 88, 120);
                canvas.draw_dashed_box(slot, 0x09130E, 120, pal::BRASS);
                font.draw_centered(
                    canvas,
                    cx as i32,
                    cy as i32 - 6,
                    "等待出牌",
                    12,
                    false,
                    pal::TEXT_DIM,
                    false,
                );
            } else {
                for i in 0..pile {
                    let is_top = i == pile - 1;
                    let ang = ((i as f32) - (pile as f32 - 1.0) * 0.5) * 0.075;
                    let dx = (i - pile / 2) as f32 * 10.0;
                    let dy = if is_top { fly_y } else { (i % 2) as f32 * 2.0 };
                    draw_fanned_card(
                        canvas,
                        atlas,
                        None,
                        cx + dx,
                        cy + dy,
                        ang,
                        0.84,
                        0.84,
                        if is_top { 6.0 } else { 0.0 },
                        false,
                        false,
                        None,
                        None,
                    );
                }
            }

            if let Some(claim) = &view.last_claim {
                let txt = format!(
                    "{} 宣称出 {} 张 [{}] · 桌共 {} 张",
                    truncate_chars(&claim.player_name, 7),
                    claim.count,
                    view.target_rank.short_label(),
                    view.table_pile_count
                );
                let pw = (font.measure(&txt, 12, false) + 32).min(380);
                let pr = Rect::new(cx as i32 - pw / 2, 304, pw, 30);
                canvas.draw_pixel_panel(pr, 0x100D13, pal::GOLD_DIM, None);
                font.draw_centered(canvas, cx as i32, pr.y + 9, &txt, 12, false, pal::TEXT, false);
            } else if let Some(tid) = &view.turn_player_id {
                let nm = view
                    .players
                    .iter()
                    .find(|p| &p.device_id == tid)
                    .map(|p| p.name.as_str())
                    .unwrap_or("");
                let txt = format!("轮到 {} 先手出牌", truncate_chars(nm, 9));
                let pw = (font.measure(&txt, 12, false) + 32).min(360);
                let pr = Rect::new(cx as i32 - pw / 2, 304, pw, 30);
                canvas.draw_pixel_panel(pr, 0x100D13, pal::GOLD_DIM, None);
                font.draw_centered(
                    canvas,
                    cx as i32,
                    pr.y + 9,
                    &txt,
                    12,
                    true,
                    pal::GOLD_HI,
                    false,
                );
            }
        }
        LiarsStage::Reveal => {
            if let Some(rev) = &view.reveal {
                let n = rev.revealed_cards.len() as i32;
                let step = 100.0f32;
                let start_x = cx - ((n - 1) as f32 * step) * 0.5;

                for (i, &card) in rev.revealed_cards.iter().enumerate() {
                    let card_t = ((app.reveal_t * 1.5) - i as f32 * 0.22).clamp(0.0, 1.0);
                    let x = start_x + i as f32 * step;
                    if card_t < 0.48 {
                        let sx = (1.0 - card_t / 0.48).max(0.06) * 0.84;
                        draw_fanned_card(
                            canvas,
                            atlas,
                            None,
                            x,
                            cy - 8.0,
                            0.0,
                            sx,
                            0.84,
                            8.0,
                            false,
                            false,
                            None,
                            None,
                        );
                    } else {
                        let sx = (((card_t - 0.48) / 0.52).min(1.0) * 0.84).max(0.08);
                        let valid = card.is_valid_for(view.target_rank);
                        let glint = if card_t < 0.72 {
                            Some((card_t - 0.48) / 0.24)
                        } else {
                            None
                        };
                        draw_fanned_card(
                            canvas,
                            atlas,
                            Some(card),
                            x,
                            cy - 8.0,
                            0.0,
                            sx,
                            0.84,
                            10.0,
                            false,
                            false,
                            Some(valid),
                            glint,
                        );
                        if card_t >= 0.75 {
                            let tag_r = Rect::new(x as i32 - 24, (cy + 54.0) as i32, 48, 20);
                            let (t_bg, t_bd, t_col, t_lbl) = if valid {
                                (pal::JADE_DARK, pal::JADE_HI, pal::JADE_HI, "真牌")
                            } else {
                                (pal::CRIMSON_DARK, pal::CRIMSON_HI, pal::CRIMSON_HI, "假牌")
                            };
                            canvas.fill_rect(tag_r.x, tag_r.y, tag_r.w, tag_r.h, t_bg);
                            canvas.stroke_rect(tag_r, 2, t_bd, 255);
                            font.draw_centered(
                                canvas,
                                tag_r.x + tag_r.w / 2,
                                tag_r.y + 4,
                                t_lbl,
                                12,
                                false,
                                t_col,
                                false,
                            );
                        }
                    }
                }

                let (verdict, bg, bd) = if rev.was_liar {
                    (
                        format!("识破谎言 · {} 上左轮", truncate_chars(&rev.victim_name, 8)),
                        0x4A1119,
                        pal::CRIMSON_HI,
                    )
                } else {
                    (
                        format!("全为真牌 · {} 质疑失败", truncate_chars(&rev.victim_name, 8)),
                        pal::JADE_DARK,
                        pal::JADE_HI,
                    )
                };
                let pw = (font.measure(&verdict, 12, false) + 34).min(380);
                let pr = Rect::new(cx as i32 - pw / 2, 308, pw, 28);
                canvas.draw_pixel_panel(pr, bg, bd, None);
                font.draw_centered(
                    canvas,
                    cx as i32,
                    pr.y + 8,
                    &verdict,
                    12,
                    true,
                    pal::WHITE,
                    false,
                );
            }
        }
        LiarsStage::Revolver | LiarsStage::ShotResult => {
            let (victim_name, victim_id, fired, max_ch) =
                if let Some(shot) = &view.shot_outcome {
                    (
                        shot.victim_name.clone(),
                        shot.victim_id.clone(),
                        shot.shot_number,
                        shot.max_chambers,
                    )
                } else if let Some(rev) = &view.reveal {
                    let (f, m) = match view.gun_rule {
                        GunRule::SharedTable => (view.table_shots_fired, view.table_max_chambers),
                        GunRule::Individual => {
                            let vp = view.players.iter().find(|p| p.device_id == rev.victim_id);
                            (
                                vp.map(|p| p.shots_fired).unwrap_or(0),
                                vp.map(|p| p.max_chambers).unwrap_or(6),
                            )
                        }
                    };
                    (rev.victim_name.clone(), rev.victim_id.clone(), f, m)
                } else {
                    ("".into(), "".into(), 0, 6)
                };

            let rev_cy = if view.stage == LiarsStage::ShotResult {
                242
            } else {
                226
            };
            draw_pixel_revolver(
                canvas,
                cx as i32,
                rev_cy,
                22,
                max_ch,
                fired,
                app.revolver_angle,
                app.hammer_cock,
                app.muzzle_flash,
                app.dry_spark,
            );

            let gun_mode_str = if view.gun_rule == GunRule::SharedTable {
                "桌面共枪"
            } else {
                "个人左轮"
            };
            let box_r = Rect::new(526, 200, 118, 76);
            if let Some(shot) = &view.shot_outcome {
                if shot.was_lethal {
                    canvas.draw_pixel_panel(
                        box_r,
                        pal::SURFACE,
                        pal::CRIMSON_HI,
                        Some(pal::CRIMSON),
                    );
                    font.draw_centered(canvas, 585, 210, gun_mode_str, 12, false, pal::TEXT_DIM, false);
                    font.draw_centered(canvas, 585, 231, "中弹淘汰", 12, true, pal::CRIMSON_HI, false);
                    font.draw_centered(
                        canvas,
                        585,
                        253,
                        if view.gun_rule == GunRule::SharedTable {
                            "弹仓即将重载"
                        } else {
                            "本局出局"
                        },
                        12,
                        false,
                        pal::TEXT_SUB,
                        false,
                    );
                } else {
                    canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::JADE, Some(pal::JADE));
                    font.draw_centered(canvas, 585, 210, gun_mode_str, 12, false, pal::TEXT_DIM, false);
                    font.draw_centered(canvas, 585, 231, "空枪存活", 12, true, pal::JADE_HI, false);
                    font.draw_centered(canvas, 585, 253, "下发压力递增", 12, false, pal::TEXT_SUB, false);
                }
            } else {
                let remaining = max_ch.saturating_sub(fired).max(1);
                let lethal_pct = (100u32 + (remaining as u32 / 2)) / remaining as u32;
                let bd = if lethal_pct >= 50 {
                    pal::CRIMSON_HI
                } else {
                    pal::GOLD_DIM
                };
                canvas.draw_pixel_panel(box_r, pal::SURFACE, bd, Some(bd));
                font.draw_centered(canvas, 585, 208, gun_mode_str, 12, false, pal::TEXT_DIM, false);
                font.draw_centered(
                    canvas,
                    585,
                    226,
                    &format!("{}%", lethal_pct),
                    24,
                    true,
                    if lethal_pct >= 50 {
                        pal::CRIMSON_HI
                    } else {
                        pal::GOLD_HI
                    },
                    false,
                );
                font.draw_centered(canvas, 585, 257, "本发致命率", 12, false, pal::TEXT_SUB, false);
            }

            if view.stage == LiarsStage::Revolver {
                let is_me = victim_id == app.config.device_id;
                if is_me {
                    push_btn(
                        app,
                        canvas,
                        font,
                        Rect::new(cx as i32 - 104, 294, 208, 40),
                        None,
                        &format!("扣动扳机 ({}/{})", fired + 1, max_ch),
                        12,
                        BtnStyle::CrimsonDanger,
                        false,
                        UiAction::PullTrigger,
                    );
                } else {
                    let msg = format!(
                        "等待 {} 扣动扳机 ({}/{})",
                        truncate_chars(&victim_name, 8),
                        fired + 1,
                        max_ch
                    );
                    let pw = (font.measure(&msg, 12, false) + 32).min(360);
                    let pr = Rect::new(cx as i32 - pw / 2, 300, pw, 30);
                    canvas.draw_pixel_panel(pr, 0x100D13, pal::GOLD_DIM, None);
                    font.draw_centered(
                        canvas,
                        cx as i32,
                        pr.y + 9,
                        &msg,
                        12,
                        true,
                        pal::GOLD_HI,
                        false,
                    );
                }
            } else if let Some(shot) = &view.shot_outcome {
                let (stamp, s_bg, s_bd, s_col, msg, m_bg, m_bd) = if shot.was_lethal {
                    (
                        "BANG!",
                        0x8E1A26,
                        pal::GOLD_HI,
                        pal::GOLD_HI,
                        format!("砰！{} 中弹淘汰", truncate_chars(&shot.victim_name, 8)),
                        0x4A1119,
                        pal::CRIMSON_HI,
                    )
                } else {
                    (
                        "CLICK...",
                        pal::JADE_DARK,
                        pal::JADE_HI,
                        pal::JADE_HI,
                        format!("咔哒… 空枪，{} 逃过一劫", truncate_chars(&shot.victim_name, 8)),
                        pal::JADE_DARK,
                        pal::JADE_HI,
                    )
                };
                let sw = font.measure(stamp, 24, false) + 26;
                let sr = Rect::new(cx as i32 - sw / 2, 152, sw, 32);
                canvas.draw_pixel_panel(sr, s_bg, s_bd, Some(s_bd));
                font.draw_centered(canvas, cx as i32, sr.y + 4, stamp, 24, true, s_col, true);

                let mw = (font.measure(&msg, 12, false) + 34).min(360);
                let mr = Rect::new(cx as i32 - mw / 2, 304, mw, 28);
                canvas.draw_pixel_panel(mr, m_bg, m_bd, None);
                font.draw_centered(canvas, cx as i32, mr.y + 8, &msg, 12, true, pal::WHITE, false);
            }
        }
        LiarsStage::MatchOver => {
            if let Some(sum) = &view.summary {
                draw_avatar_medallion(
                    canvas,
                    cx as i32,
                    204,
                    62,
                    sum.winner_avatar,
                    Some(pal::GOLD_HI),
                    false,
                );
                font.draw_centered(
                    canvas,
                    cx as i32,
                    244,
                    &format!("{} 赢得本局", sum.winner_name),
                    24,
                    true,
                    pal::GOLD_HI,
                    true,
                );
                font.draw_centered(
                    canvas,
                    cx as i32,
                    276,
                    &truncate_chars(&sum.roast_line, 28),
                    12,
                    false,
                    pal::TEXT_SUB,
                    false,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx as i32 - 130, 304, 122, 34),
                    None,
                    "再来一局",
                    12,
                    BtnStyle::CeramicPrimary,
                    false,
                    UiAction::StartGame,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx as i32 + 8, 304, 122, 34),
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
}

fn render_my_fanned_hand(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    atlas: &CardAtlas,
    me: &LiarsPlayerView,
    view: &LiarsDeckView,
) {
    let crest = Rect::new(20, 372, 134, 144);
    let my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;
    let my_rev_turn = view.stage == LiarsStage::Revolver
        && view.reveal.as_ref().is_some_and(|r| r.victim_id == me.device_id);

    let (bd, glow) = if my_rev_turn {
        (pal::CRIMSON_HI, Some(pal::CRIMSON))
    } else if my_play_turn {
        (pal::GOLD, Some(pal::GOLD))
    } else {
        (pal::RIM, None)
    };
    canvas.draw_pixel_panel(
        crest,
        if my_play_turn || my_rev_turn {
            0x221A18
        } else {
            pal::SURFACE
        },
        bd,
        glow,
    );

    draw_avatar_medallion(
        canvas,
        crest.x + crest.w / 2,
        crest.y + 38,
        50,
        me.avatar,
        if my_rev_turn {
            Some(pal::CRIMSON_HI)
        } else if my_play_turn {
            Some(pal::GOLD_HI)
        } else {
            None
        },
        !me.alive,
    );
    font.draw_centered(
        canvas,
        crest.x + crest.w / 2,
        crest.y + 72,
        &truncate_chars(&me.name, 7),
        12,
        true,
        if my_rev_turn {
            pal::CRIMSON_HI
        } else if my_play_turn {
            pal::GOLD_HI
        } else {
            pal::TEXT
        },
        false,
    );

    if view.gun_rule == GunRule::Individual {
        let pips_w = me.max_chambers as i32 * 11 - 3;
        draw_chamber_dots(
            canvas,
            crest.x + (crest.w - pips_w) / 2,
            crest.y + 96,
            me.shots_fired,
            me.max_chambers,
            !me.alive,
        );
    } else {
        let sub = if me.shots_fired > 0 {
            format!("已躲 {} 枪", me.shots_fired)
        } else {
            "共枪待命".to_string()
        };
        font.draw_centered(
            canvas,
            crest.x + crest.w / 2,
            crest.y + 94,
            &sub,
            12,
            false,
            pal::TEXT_SUB,
            false,
        );
    }

    if my_rev_turn {
        let pill = Rect::new(crest.x + 26, crest.y + 115, 82, 20);
        canvas.fill_rect(pill.x, pill.y, pill.w, pill.h, pal::CRIMSON_DARK);
        canvas.stroke_rect(pill, 1, pal::CRIMSON_HI, 255);
        font.draw_centered(
            canvas,
            pill.x + pill.w / 2,
            pill.y + 4,
            "轮你开枪",
            12,
            false,
            pal::WHITE,
            false,
        );
    } else if my_play_turn {
        let pill = Rect::new(crest.x + 26, crest.y + 115, 82, 20);
        canvas.fill_rect(pill.x, pill.y, pill.w, pill.h, pal::GOLD_DARK);
        canvas.stroke_rect(pill, 1, pal::GOLD, 255);
        font.draw_centered(
            canvas,
            pill.x + pill.w / 2,
            pill.y + 4,
            "你的回合",
            12,
            false,
            pal::GOLD_HI,
            false,
        );
    }

    if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
        draw_emote_pill(canvas, font, crest.x + crest.w / 2, crest.y - 6, &em.text);
    }

    let hand = &view.your_hand;
    if !me.alive {
        font.draw_centered(canvas, 420, 444, "你已淘汰 · 观战中", 12, true, pal::CRIMSON_HI, false);
        return;
    }
    if hand.is_empty() {
        font.draw_centered(canvas, 420, 444, "手牌已打空 · 静待结果", 12, true, pal::JADE_HI, false);
        return;
    }

    let n = hand.len();
    let fan_cx = 420.0f32;
    let base_y = 446.0f32;
    let spacing = if n >= 5 { 90.0 } else { 98.0 };
    let mid = (n as f32 - 1.0) * 0.5;

    if my_play_turn && !view.must_challenge {
        for idx in (0..n).rev() {
            let rel = idx as f32 - mid;
            let cx = fan_cx + rel * spacing + app.card_spread[idx];
            let cy = base_y + rel.abs() * 4.0 - app.card_lift[idx];
            let hit = Rect::new(
                (cx - CARD_W as f32 * 0.48) as i32,
                (cy - CARD_H as f32 * 0.5) as i32,
                (CARD_W as f32 * 0.96) as i32,
                CARD_H as i32,
            );
            if hit.contains(app.mouse_x, app.mouse_y) {
                app.hovered_card = Some(idx);
                break;
            }
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    if let Some(hov) = app.hovered_card {
        if let Some(pos) = order.iter().position(|&i| i == hov) {
            order.remove(pos);
            order.push(hov);
        }
    }

    for idx in order {
        let rank = hand[idx];
        let rel = idx as f32 - mid;
        let selected = app.selected_cards.contains(&idx);
        let hovered = app.hovered_card == Some(idx);
        let lift = app.card_lift[idx];
        let spread = app.card_spread[idx];

        let cx = fan_cx + rel * spacing + spread;
        let cy = base_y + rel.abs() * 4.0 - lift;
        let lift_ratio = (lift / 24.0).clamp(0.0, 1.0);
        let angle = rel * 0.058 * (1.0 - lift_ratio * 0.9);
        let scale = 0.96 + if hovered { 0.06 } else if selected { 0.04 } else { 0.0 };
        let glint = if selected && app.glint_t > 0.0 {
            Some(1.0 - app.glint_t)
        } else {
            None
        };

        draw_fanned_card(
            canvas,
            atlas,
            Some(rank),
            cx,
            cy,
            angle,
            scale,
            scale,
            lift.max(0.0),
            selected,
            rank.is_valid_for(view.target_rank),
            None,
            glint,
        );

        if my_play_turn && !view.must_challenge && (selected || hovered) {
            let hx = cx as i32 - 8;
            let hy = (cy + CARD_H as f32 * scale * 0.5) as i32 - 12;
            canvas.fill_rect(hx, hy, 16, 15, pal::VOID);
            canvas.stroke_rect(Rect::new(hx, hy, 16, 15), 1, pal::GOLD_DIM, 255);
            font.draw_centered(
                canvas,
                hx + 8,
                hy + 2,
                &(idx + 1).to_string(),
                12,
                false,
                pal::GOLD_HI,
                false,
            );
        }

        if my_play_turn && !view.must_challenge {
            let hit = Rect::new(
                (cx - CARD_W as f32 * scale * 0.46) as i32,
                (cy - CARD_H as f32 * scale * 0.5) as i32,
                (CARD_W as f32 * scale * 0.92) as i32,
                (CARD_H as f32 * scale) as i32,
            );
            app.hitboxes.push(HitBox {
                rect: hit,
                action: UiAction::ToggleCard(idx),
            });
        }
    }
}

fn render_spectator_card(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    snap: &RoomSnapshot,
) {
    let join_next = snap
        .seats
        .iter()
        .find(|s| s.device_id == app.config.device_id)
        .map(|s| s.join_next_round)
        .unwrap_or(true);
    let r = Rect::new(20, 382, 656, 134);
    canvas.draw_pixel_panel(r, pal::SURFACE, pal::RIM, None);
    font.draw_centered(
        canvas,
        r.x + r.w / 2,
        r.y + 34,
        "当前对局进行中 · 观战席",
        12,
        true,
        pal::GOLD_HI,
        false,
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(r.x + r.w / 2 - 116, r.y + 72, 232, 38),
        None,
        if join_next {
            "下局自动入座（已开启）"
        } else {
            "仅观战（点击加入下局）"
        },
        12,
        if join_next {
            BtnStyle::CeramicPrimary
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::ToggleJoinNext,
    );
}

fn render_right_action_deck(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    me: Option<&LiarsPlayerView>,
    view: &LiarsDeckView,
) {
    let emotes = [
        (EmoteKind::Sus, "在演!"),
        (EmoteKind::Smug, "稳了"),
        (EmoteKind::Gg, "寄了"),
        (EmoteKind::Fire, "搞快点"),
    ];
    for (i, (em, lbl)) in emotes.iter().enumerate() {
        let col = (i % 2) as i32;
        let row = (i / 2) as i32;
        let er = Rect::new(694 + col * 126, 336 + row * 33, 120, 28);
        push_btn(
            app,
            canvas,
            font,
            er,
            None,
            lbl,
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::SendEmote(*em),
        );
    }

    let is_my_play_turn = me.is_some_and(|m| {
        m.alive
            && view.stage == LiarsStage::Playing
            && view.turn_player_id.as_deref() == Some(m.device_id.as_str())
    });
    let can_play = is_my_play_turn && !view.must_challenge && !app.selected_cards.is_empty();
    let can_challenge = is_my_play_turn && view.last_claim.is_some();

    let play_label = if view.must_challenge {
        "仅剩你有牌 · 必须开牌".to_string()
    } else if app.selected_cards.is_empty() {
        format!("选牌声称 [{}]", view.target_rank.short_label())
    } else {
        format!(
            "出 {} 张 [{}]",
            app.selected_cards.len(),
            view.target_rank.short_label()
        )
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(694, 412, 246, 46),
        None,
        &play_label,
        12,
        BtnStyle::CeramicPrimary,
        !can_play,
        UiAction::PlaySelectedCards,
    );

    let chal_label = if view.must_challenge {
        "必须质疑 · 立即开牌"
    } else {
        "质疑 · 开牌"
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(694, 470, 246, 46),
        None,
        chal_label,
        12,
        BtnStyle::CrimsonDanger,
        !can_challenge,
        UiAction::Challenge,
    );
}
