use protocol::{
    AVATAR_COUNT, EmoteKind, GameView, LiarsDeckView, LiarsPlayerView, LiarsStage,
    RevolverMode, RoomSnapshot,
};

use crate::net::NetStatus;
use crate::ui::canvas::{darken, pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::PixelFont;
use crate::ui::sprites::{
    draw_avatar, draw_candle, draw_card_back, draw_card_face, draw_revolver_cylinder,
    draw_small_crown,
};
use crate::ui::{AppState, HitBox, InputField, Screen, UiAction};

pub fn render_frame(app: &mut AppState, canvas: &mut Canvas, font: &mut PixelFont) {
    app.hitboxes.clear();

    // Apply micro screen shake during dramatic moments
    if app.shake_time > 0.0 {
        let phase = (app.tick as f32) * 1.9;
        let decay = (app.shake_time * 3.0).min(1.0);
        canvas.offset_x = (phase.sin() * app.shake_amp * decay).round() as i32;
        canvas.offset_y = ((phase * 1.37).cos() * app.shake_amp * decay).round() as i32;
    } else {
        canvas.offset_x = 0;
        canvas.offset_y = 0;
    }

    canvas.draw_tavern_backdrop();

    match app.screen {
        Screen::Onboarding => render_onboarding(app, canvas, font),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font),
    }

    if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    }

    // Particles on top of scene
    for p in &app.particles {
        let alpha = ((p.life / p.max_life).clamp(0.0, 1.0) * 255.0) as u8;
        canvas.fill_rect_alpha(p.x as i32, p.y as i32, p.size, p.size, p.color, alpha);
    }

    // Crimson muzzle flash overlay on lethal gunshot
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 125.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::RED_MID, a);
    }

    // Floating toast notification at top-center
    if let Some((msg, _)) = &app.toast {
        let tw = (font.measure_width(msg, 12) + 18).min(LOGICAL_W as i32 - 20);
        let r = Rect::new((LOGICAL_W as i32 - tw) / 2, 34, tw, 24);
        canvas.draw_pixel_panel(r, pal::RED_DARK, pal::RED_BRIGHT, Some(pal::RED_MID));
        font.draw_centered(canvas, r.x + r.w / 2, r.y + 5, msg, 12, pal::WHITE, true);
    }

    canvas.offset_x = 0;
    canvas.offset_y = 0;
}

fn push_btn(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    r: Rect,
    label: &str,
    font_size: u16,
    bg: u32,
    hi: u32,
    sh: u32,
    border: u32,
    disabled: bool,
    action: UiAction,
) {
    let hovered = !disabled && r.contains(app.mouse_x, app.mouse_y);
    canvas.draw_pixel_button(r, bg, hi, sh, border, hovered, disabled);
    let text_col = if disabled { pal::TEXT_DIM } else { pal::TEXT_LIGHT };
    let dy = if hovered { -1 } else { 0 };
    font.draw_centered(
        canvas,
        r.x + r.w / 2,
        r.y + (r.h - font_size as i32) / 2 + dy,
        label,
        font_size,
        text_col,
        true,
    );
    if !disabled {
        app.hitboxes.push(HitBox { rect: r, action });
    }
}

fn render_top_bar(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    title: &str,
    show_restart: bool,
) {
    canvas.fill_rect(0, 0, LOGICAL_W as i32, 28, pal::PANEL_DARK);
    canvas.fill_rect(0, 27, LOGICAL_W as i32, 1, pal::WOOD_MID);

    // Live connection status pixel dot
    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::GREEN_BRIGHT,
        NetStatus::Connecting => pal::GOLD_BRIGHT,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::RED_BRIGHT,
    };
    canvas.fill_rect(8, 10, 6, 6, dot_col);
    canvas.stroke_rect(7, 9, 8, 8, pal::SHADOW);

    font.draw_text_shadow(canvas, 20, 7, title, 12, pal::GOLD_BRIGHT);

    let mut rx = LOGICAL_W as i32 - 6;
    // Sound toggle button
    let mute_w = 34;
    rx -= mute_w;
    let mute_label = if app.config.muted { "静音" } else { "音效" };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 4, mute_w, 20),
        mute_label,
        10,
        if app.config.muted { pal::PANEL_BG } else { pal::WOOD_DARK },
        pal::WOOD_MID,
        pal::SHADOW,
        pal::WOOD_LIGHT,
        false,
        UiAction::ToggleMute,
    );
    rx -= 4;

    // Leaderboard button
    let lb_w = 36;
    rx -= lb_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 4, lb_w, 20),
        "战绩",
        10,
        pal::GOLD_DARK,
        pal::GOLD_MID,
        pal::SHADOW,
        pal::GOLD_BRIGHT,
        false,
        UiAction::ToggleLeaderboard,
    );
    rx -= 4;

    if show_restart {
        let rw = 36;
        rx -= rw;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 4, rw, 20),
            "重开",
            10,
            pal::RED_DARK,
            pal::RED_MID,
            pal::SHADOW,
            pal::RED_BRIGHT,
            false,
            UiAction::RestartToLobby,
        );
    } else {
        let pw = 36;
        rx -= pw;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 4, pw, 20),
            "档案",
            10,
            pal::WOOD_DARK,
            pal::WOOD_MID,
            pal::SHADOW,
            pal::WOOD_LIGHT,
            false,
            UiAction::OpenProfileEdit,
        );
    }
}

fn render_onboarding(app: &mut AppState, canvas: &mut Canvas, font: &mut PixelFont) {
    // Cozy header plaque with flickering candles
    draw_candle(canvas, 22, 24, app.tick);
    draw_candle(canvas, LOGICAL_W as i32 - 28, 24, app.tick + 11);

    let plaque = Rect::new(44, 16, LOGICAL_W as i32 - 88, 42);
    canvas.draw_pixel_panel(plaque, pal::WOOD_DARK, pal::GOLD_MID, Some(pal::WOOD_LIGHT));
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 23, "像素小酒馆", 16, pal::GOLD_BRIGHT, true);
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 42, "排队开黑 · 骗子牌局", 10, pal::TEXT_MUTED, false);

    // Main registration card
    let card = Rect::new(16, 70, LOGICAL_W as i32 - 32, 372);
    canvas.draw_pixel_panel(card, pal::PANEL_BG, pal::WOOD_LIGHT, Some(pal::WOOD_MID));

    // Nickname input
    font.draw_text_shadow(canvas, 28, 82, "你的酒馆外号 (服务端长期记录战绩)", 11, pal::GOLD_BRIGHT);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(28, 99, LOGICAL_W as i32 - 56, 26),
        InputField::Name,
        &app.draft_name.clone(),
        "输入外号...",
    );

    // Avatar 4x2 grid
    font.draw_text_shadow(canvas, 28, 136, "选择像素头像", 11, pal::GOLD_BRIGHT);
    for i in 0..AVATAR_COUNT {
        let col = (i % 4) as i32;
        let row = (i / 4) as i32;
        let r = Rect::new(28 + col * 68, 154 + row * 48, 60, 42);
        let selected = app.draft_avatar == i;
        let hovered = r.contains(app.mouse_x, app.mouse_y);
        let fill = if selected {
            pal::FELT_MID
        } else if hovered {
            pal::WOOD_DARK
        } else {
            pal::PANEL_DARK
        };
        let border = if selected {
            pal::GOLD_BRIGHT
        } else {
            pal::WOOD_MID
        };
        canvas.draw_pixel_panel(r, fill, border, None);
        draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + (r.h - 24) / 2, i, 2, false);
        app.hitboxes.push(HitBox {
            rect: r,
            action: UiAction::PickAvatar(i),
        });
    }

    // Server address & room ID
    font.draw_text_shadow(canvas, 28, 258, "服务器地址 (IP:端口)", 11, pal::TEXT_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(28, 275, LOGICAL_W as i32 - 56, 26),
        InputField::Server,
        &app.draft_server.clone(),
        "127.0.0.1:7777",
    );

    font.draw_text_shadow(canvas, 28, 310, "房间名 (相同房间即同桌)", 11, pal::TEXT_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(28, 327, LOGICAL_W as i32 - 56, 26),
        InputField::Room,
        &app.draft_room.clone(),
        "tavern",
    );

    // Confirm button
    push_btn(
        app,
        canvas,
        font,
        Rect::new(40, 372, LOGICAL_W as i32 - 80, 36),
        "推门进酒馆 ▶",
        14,
        pal::GREEN_MID,
        pal::GREEN_BRIGHT,
        pal::GREEN_DARK,
        pal::GOLD_BRIGHT,
        false,
        UiAction::ConfirmOnboarding,
    );

    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        418,
        "无回合倒计时 · 排到人直接切屏即可",
        10,
        pal::TEXT_DIM,
        false,
    );
}

fn draw_input_box(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    r: Rect,
    field: InputField,
    value: &str,
    placeholder: &str,
) {
    let focused = app.active_field == field;
    let border = if focused { pal::GOLD_BRIGHT } else { pal::WOOD_MID };
    canvas.draw_pixel_panel(r, pal::PANEL_DARK, border, None);

    let display = if focused && !app.ime_preedit.is_empty() {
        format!("{value}[{}]", app.ime_preedit)
    } else {
        value.to_string()
    };

    if display.is_empty() {
        font.draw_text(canvas, r.x + 8, r.y + 6, placeholder, 12, pal::TEXT_DIM);
    } else {
        font.draw_text(canvas, r.x + 8, r.y + 6, &display, 12, pal::TEXT_LIGHT);
    }

    if focused && (app.tick / 14) % 2 == 0 {
        let tw = font.measure_width(&display, 12);
        let cx = (r.x + 9 + tw).min(r.x + r.w - 6);
        canvas.fill_rect(cx, r.y + 5, 2, 15, pal::GOLD_BRIGHT);
    }

    app.hitboxes.push(HitBox {
        rect: r,
        action: UiAction::FocusField(field),
    });
}

fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &mut PixelFont) {
    render_top_bar(app, canvas, font, "像素小酒馆", false);

    // Status strip
    let status_line = match &app.net_status {
        NetStatus::Connected => format!("房间: {} · 已连接", app.config.room_id),
        NetStatus::Connecting => format!("正在连接 {}...", app.config.server_addr),
        NetStatus::Disconnected => "连接已断开，正在重连...".to_string(),
        NetStatus::Error(e) => format!("重连中 ({})", truncate_chars(e, 24)),
    };
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 34, &status_line, 10, pal::TEXT_MUTED, false);

    let snap_opt = app.snapshot.clone();
    let seats = snap_opt.as_ref().map(|s| s.seats.clone()).unwrap_or_default();
    let online_cnt = seats.iter().filter(|s| s.online).count();
    let rev_mode = snap_opt
        .as_ref()
        .map(|s| s.revolver_mode)
        .unwrap_or(RevolverMode::Fast4);

    // Cozy felt table header panel
    let table_box = Rect::new(14, 52, LOGICAL_W as i32 - 28, 174);
    canvas.draw_pixel_panel(table_box, pal::FELT_DARK, pal::WOOD_LIGHT, Some(pal::FELT_LIGHT));
    draw_candle(canvas, 22, 58, app.tick);
    draw_candle(canvas, LOGICAL_W as i32 - 28, 58, app.tick + 9);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        60,
        &format!("牌桌就座 ({}/6 人)", online_cnt.min(6)),
        12,
        pal::GOLD_BRIGHT,
        true,
    );

    // 6 pixel seats (2 columns x 3 rows)
    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(24 + col * 138, 82 + row * 44, 134, 38);
        if let Some(seat) = seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            let bd = if is_me { pal::GOLD_BRIGHT } else { pal::WOOD_MID };
            canvas.draw_pixel_panel(sr, pal::PANEL_BG, bd, None);
            draw_avatar(canvas, sr.x + 6, sr.y + 7, seat.avatar, 2, !seat.online);
            font.draw_text_shadow(
                canvas,
                sr.x + 34,
                sr.y + 5,
                &truncate_chars(&seat.name, 7),
                11,
                if is_me { pal::GOLD_BRIGHT } else { pal::TEXT_LIGHT },
            );
            let sub = if !seat.online {
                "离线".to_string()
            } else {
                format!("[{}]", seat.title)
            };
            font.draw_text(
                canvas,
                sr.x + 34,
                sr.y + 21,
                &sub,
                10,
                if !seat.online { pal::RED_BRIGHT } else { pal::TEXT_MUTED },
            );
        } else {
            canvas.draw_pixel_panel(sr, pal::FELT_MID, pal::FELT_LIGHT, None);
            font.draw_centered(canvas, sr.x + sr.w / 2, sr.y + 13, "空位 · 等开黑", 10, pal::TEXT_DIM, false);
        }
    }

    // Mode configuration panel
    let mode_panel = Rect::new(14, 234, LOGICAL_W as i32 - 28, 72);
    canvas.draw_pixel_panel(mode_panel, pal::PANEL_BG, pal::WOOD_MID, Some(pal::WOOD_DARK));
    font.draw_text_shadow(canvas, 24, 242, "玩法: 骗子牌局 (2-6人自适应牌堆)", 11, pal::GOLD_BRIGHT);
    font.draw_text(canvas, 24, 260, "左轮弹匣:", 11, pal::TEXT_MUTED);

    let fast_active = rev_mode == RevolverMode::Fast4;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(96, 256, 94, 22),
        if fast_active { "★ 极速4发" } else { "极速4发" },
        11,
        if fast_active { pal::GOLD_DARK } else { pal::PANEL_DARK },
        if fast_active { pal::GOLD_MID } else { pal::WOOD_DARK },
        pal::SHADOW,
        if fast_active { pal::GOLD_BRIGHT } else { pal::WOOD_MID },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(196, 256, 94, 22),
        if !fast_active { "★ 经典6发" } else { "经典6发" },
        11,
        if !fast_active { pal::GOLD_DARK } else { pal::PANEL_DARK },
        if !fast_active { pal::GOLD_MID } else { pal::WOOD_DARK },
        pal::SHADOW,
        if !fast_active { pal::GOLD_BRIGHT } else { pal::WOOD_MID },
        false,
        UiAction::SetRevolverMode(RevolverMode::Classic6),
    );
    font.draw_text(
        canvas,
        24,
        286,
        "2-4人发20张牌 · 5-6人自动扩30张牌 · 全退自动结局",
        10,
        pal::TEXT_DIM,
    );

    // Big Start Game button
    let can_start = online_cnt >= 2;
    let start_label = if online_cnt >= 2 {
        format!("开始发牌! ({}人局)", online_cnt.min(6))
    } else {
        "等朋友进房 (至少2人)".to_string()
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(24, 316, LOGICAL_W as i32 - 48, 36),
        &start_label,
        14,
        pal::GREEN_MID,
        pal::GREEN_BRIGHT,
        pal::GREEN_DARK,
        pal::GOLD_BRIGHT,
        !can_start,
        UiAction::StartGame,
    );

    // Mini Top-3 Tavern Leaderboard Preview
    let lb_box = Rect::new(14, 362, LOGICAL_W as i32 - 28, 86);
    canvas.draw_pixel_panel(lb_box, pal::PANEL_DARK, pal::WOOD_MID, None);
    font.draw_text_shadow(canvas, 24, 368, "酒馆处刑榜 TOP 3", 11, pal::GOLD_BRIGHT);
    if let Some(snap) = &snap_opt {
        if snap.leaderboard.is_empty() {
            font.draw_centered(canvas, LOGICAL_W as i32 / 2, 404, "暂无战绩，快开第一把!", 11, pal::TEXT_DIM, false);
        } else {
            for (i, entry) in snap.leaderboard.iter().take(3).enumerate() {
                let y = 386 + i as i32 * 19;
                let rank_col = match i {
                    0 => pal::GOLD_BRIGHT,
                    1 => 0xD4DCE6,
                    _ => 0xCD8C52,
                };
                font.draw_text(canvas, 24, y, &format!("#{}", i + 1), 11, rank_col);
                font.draw_text(
                    canvas,
                    46,
                    y,
                    &format!("{} [{}]", truncate_chars(&entry.name, 6), entry.title),
                    11,
                    pal::TEXT_LIGHT,
                );
                let stat_txt = format!("{}胜 {}%", entry.stats.wins, entry.stats.win_rate_pct());
                let sw = font.measure_width(&stat_txt, 10);
                font.draw_text(canvas, LOGICAL_W as i32 - 24 - sw, y + 1, &stat_txt, 10, pal::GREEN_BRIGHT);
            }
        }
    }
}

fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &mut PixelFont) {
    let Some(snap) = app.snapshot.clone() else {
        render_top_bar(app, canvas, font, "载入牌局中...", true);
        return;
    };
    let Some(GameView::LiarsDeck(view)) = snap.game_view.clone() else {
        render_lobby(app, canvas, font);
        return;
    };

    let top_title = format!(
        "第{}轮 · 目标「{}」({}张)",
        view.hand_number,
        view.target_rank.short_label(),
        view.deck_size
    );
    render_top_bar(app, canvas, font, &top_title, true);

    // Split players into "opponents" and "me" (if I'm seated, else show all around top).
    let my_id = app.config.device_id.clone();
    let me_opt = view.players.iter().find(|p| p.device_id == my_id).cloned();
    let opponents: Vec<LiarsPlayerView> = view
        .players
        .iter()
        .filter(|p| p.device_id != my_id)
        .cloned()
        .collect();

    // 1. Opponent seats strip (y: 34..=104)
    render_opponents(app, canvas, font, &opponents, &view);

    // 2. Central emerald felt poker table (y: 112..=292)
    render_center_table(app, canvas, font, &view, &snap);

    // 3. Banner text strip directly under table (y: 296..=320)
    let banner_r = Rect::new(12, 296, LOGICAL_W as i32 - 24, 24);
    let banner_bd = if app.is_my_turn() {
        pal::GOLD_BRIGHT
    } else {
        pal::WOOD_MID
    };
    canvas.draw_pixel_panel(banner_r, pal::PANEL_DARK, banner_bd, None);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        banner_r.y + 6,
        &truncate_chars(&view.banner_text, 27),
        11,
        if app.is_my_turn() { pal::GOLD_BRIGHT } else { pal::TEXT_LIGHT },
        true,
    );

    // 4. Bottom Player Area: Your hand + actions + quick banter emotes (y: 326..=454)
    if let Some(me) = me_opt {
        render_my_hud(app, canvas, font, &me, &view);
    } else {
        render_spectator_bar(app, canvas, font, &snap);
    }
}

fn render_opponents(
    app: &AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    opponents: &[LiarsPlayerView],
    view: &LiarsDeckView,
) {
    let count = opponents.len().max(1);
    let total_w = LOGICAL_W as i32 - 16;
    let gap = 4;
    let card_w = ((total_w - gap * (count as i32 - 1)) / count as i32).min(138);
    let row_w = card_w * count as i32 + gap * (count as i32 - 1);
    let start_x = (LOGICAL_W as i32 - row_w) / 2;

    for (i, opp) in opponents.iter().enumerate() {
        let r = Rect::new(start_x + i as i32 * (card_w + gap), 34, card_w, 72);
        let is_turn = view.turn_player_id.as_deref() == Some(opp.device_id.as_str());
        let pulse = is_turn && (app.tick / 10) % 2 == 0;
        let bd = if !opp.alive {
            pal::RED_DARK
        } else if pulse {
            pal::GOLD_BRIGHT
        } else if is_turn {
            pal::GOLD_MID
        } else {
            pal::WOOD_MID
        };
        let bg = if !opp.alive { pal::PANEL_DARK } else { pal::PANEL_BG };
        canvas.draw_pixel_panel(r, bg, bd, None);

        // Avatar centered top (or left if wide)
        let compact = count >= 4;
        if compact {
            draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + 4, opp.avatar, 2, !opp.alive);
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 30,
                &truncate_chars(&opp.name, 4),
                10,
                if opp.alive { pal::TEXT_LIGHT } else { pal::TEXT_DIM },
                true,
            );
            // Cards & revolver pips
            let info = if !opp.alive {
                "已出局".to_string()
            } else {
                format!("牌{} 枪{}/{}", opp.card_count, opp.shots_fired, opp.max_chambers)
            };
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 45,
                &info,
                9,
                if !opp.alive { pal::RED_BRIGHT } else { pal::GOLD_BRIGHT },
                false,
            );
            draw_chamber_pips(canvas, r.x + (r.w - opp.max_chambers as i32 * 6) / 2, r.y + 60, opp.shots_fired, opp.max_chambers, !opp.alive);
        } else {
            draw_avatar(canvas, r.x + 6, r.y + 10, opp.avatar, 2, !opp.alive);
            let tx = r.x + 34;
            font.draw_text_shadow(
                canvas,
                tx,
                r.y + 6,
                &truncate_chars(&opp.name, 6),
                11,
                if opp.alive { pal::TEXT_LIGHT } else { pal::TEXT_DIM },
            );
            let sub = if !opp.online {
                "离线中".to_string()
            } else if !opp.alive {
                "已出局".to_string()
            } else {
                format!("手牌: {} 张", opp.card_count)
            };
            font.draw_text(
                canvas,
                tx,
                r.y + 22,
                &sub,
                10,
                if !opp.alive || !opp.online { pal::RED_BRIGHT } else { pal::GREEN_BRIGHT },
            );
            // Revolver survival pips
            font.draw_text(
                canvas,
                tx,
                r.y + 38,
                &format!("弹仓 {}/{}", opp.shots_fired, opp.max_chambers),
                9,
                pal::TEXT_MUTED,
            );
            draw_chamber_pips(canvas, tx, r.y + 52, opp.shots_fired, opp.max_chambers, !opp.alive);
        }

        // Floating emote speech bubble pinned cleanly inside upper-right of opponent box
        if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
            draw_emote_bubble(canvas, font, r.x + r.w - 24, r.y + 22, &em.text);
        }
    }
}

fn draw_chamber_pips(canvas: &mut Canvas, x: i32, y: i32, fired: u8, total: u8, dead: bool) {
    for i in 0..total {
        let px = x + i as i32 * 7;
        let col = if dead && i + 1 == fired {
            pal::RED_BRIGHT
        } else if i < fired {
            pal::TEXT_DIM
        } else {
            pal::GOLD_BRIGHT
        };
        canvas.fill_rect(px, y, 5, 5, col);
        canvas.stroke_rect(px - 1, y - 1, 7, 7, pal::SHADOW);
    }
}

fn render_center_table(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    view: &LiarsDeckView,
    _snap: &RoomSnapshot,
) {
    let table = Rect::new(12, 112, LOGICAL_W as i32 - 24, 178);
    // Rich mahogany wood rim + checkered pixel emerald felt
    canvas.draw_pixel_panel(table, pal::WOOD_DARK, pal::WOOD_LIGHT, Some(pal::GOLD_DARK));
    let felt = Rect::new(table.x + 5, table.y + 5, table.w - 10, table.h - 10);
    for py in felt.y..(felt.y + felt.h) {
        for px in felt.x..(felt.x + felt.w) {
            let checker = ((px / 4) + (py / 4)) % 2 == 0;
            canvas.set_px(px, py, if checker { pal::FELT_DARK } else { pal::FELT_MID });
        }
    }
    canvas.stroke_rect(felt.x + 2, felt.y + 2, felt.w - 4, felt.h - 4, pal::GOLD_DARK);

    // Ambient flickering pixel candles in upper corners
    draw_candle(canvas, felt.x + 8, felt.y + 6, app.tick);
    draw_candle(canvas, felt.x + felt.w - 14, felt.y + 6, app.tick + 13);

    // Top-center Target Rank Medallion
    let badge = Rect::new(LOGICAL_W as i32 / 2 - 58, felt.y + 6, 116, 22);
    canvas.draw_pixel_panel(badge, pal::PANEL_DARK, pal::GOLD_BRIGHT, None);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        badge.y + 5,
        &format!("本轮真牌: 【{}】", view.target_rank.short_label()),
        12,
        pal::GOLD_BRIGHT,
        true,
    );

    let cx = LOGICAL_W as i32 / 2;
    let cy = felt.y + felt.h / 2 + 10;

    match view.stage {
        LiarsStage::Playing => {
            // Draw face-down pile on felt with slide animation
            let fly_offset = (app.card_flight_t * app.card_flight_t * 36.0) as i32;
            let pile_cards = view.table_pile_count.min(6) as i32;
            if pile_cards == 0 {
                let slot = Rect::new(cx - 24, cy - 34, 48, 66);
                canvas.stroke_rect(slot.x, slot.y, slot.w, slot.h, pal::FELT_LIGHT);
                font.draw_centered(canvas, cx, cy - 6, "请先出牌", 11, pal::TEXT_MUTED, false);
            } else {
                for i in 0..pile_cards {
                    let is_top = i == pile_cards - 1;
                    let dx = (i - pile_cards / 2) * 5;
                    let dy = if is_top { fly_offset } else { (i % 2) * 2 };
                    draw_card_back(canvas, Rect::new(cx - 24 + dx, cy - 38 + dy, 48, 66));
                }
            }

            if let Some(claim) = &view.last_claim {
                let claim_box = Rect::new(cx - 102, felt.y + felt.h - 28, 204, 22);
                canvas.draw_pixel_panel(claim_box, pal::PANEL_DARK, pal::GOLD_MID, None);
                font.draw_centered(
                    canvas,
                    cx,
                    claim_box.y + 5,
                    &format!(
                        "{} 宣称: {} 张「{}」(桌共{}张)",
                        truncate_chars(&claim.player_name, 6),
                        claim.count,
                        view.target_rank.short_label(),
                        view.table_pile_count
                    ),
                    10,
                    pal::TEXT_LIGHT,
                    true,
                );
            }
        }
        LiarsStage::Reveal => {
            if let Some(rev) = &view.reveal {
                let n = rev.revealed_cards.len() as i32;
                let cw = 48;
                let gap = 8;
                let total = n * cw + (n - 1) * gap;
                let sx = cx - total / 2;

                for (i, &card) in rev.revealed_cards.iter().enumerate() {
                    let card_t = ((app.reveal_t * 1.5) - i as f32 * 0.25).clamp(0.0, 1.0);
                    let x = sx + i as i32 * (cw + gap);
                    let y = cy - 36;
                    if card_t < 0.5 {
                        // Flipping first half: squish card back
                        let scale = (1.0 - card_t * 2.0).max(0.1);
                        let w = (cw as f32 * scale) as i32;
                        draw_card_back(canvas, Rect::new(x + (cw - w) / 2, y, w.max(4), 66));
                    } else {
                        // Second half: reveal card face with green (honest) or red (liar!) glow
                        let valid = card.is_valid_for(view.target_rank);
                        draw_card_face(canvas, Rect::new(x, y, cw, 66), card, false, Some(valid));
                    }
                }

                let verdict = if rev.was_liar {
                    format!("抓到骗子! {} 上左轮!", truncate_chars(&rev.victim_name, 7))
                } else {
                    format!("全是真的! {} 冤枉好人!", truncate_chars(&rev.victim_name, 7))
                };
                let vbox = Rect::new(cx - 108, felt.y + felt.h - 28, 216, 22);
                let vcol = if rev.was_liar { pal::RED_MID } else { pal::GREEN_MID };
                canvas.draw_pixel_panel(vbox, darken(vcol, 40), vcol, None);
                font.draw_centered(canvas, cx, vbox.y + 5, &verdict, 11, pal::WHITE, true);
            }
        }
        LiarsStage::Revolver | LiarsStage::ShotResult => {
            let (victim_name, victim_id, fired, max_ch, lethal_flash) =
                if let Some(shot) = &view.shot_outcome {
                    (
                        shot.victim_name.clone(),
                        shot.victim_id.clone(),
                        shot.shot_number,
                        shot.max_chambers,
                        shot.was_lethal,
                    )
                } else if let Some(rev) = &view.reveal {
                    let vp = view.players.iter().find(|p| p.device_id == rev.victim_id);
                    (
                        rev.victim_name.clone(),
                        rev.victim_id.clone(),
                        vp.map(|p| p.shots_fired).unwrap_or(0),
                        vp.map(|p| p.max_chambers).unwrap_or(4),
                        false,
                    )
                } else {
                    ("".into(), "".into(), 0, 4, false)
                };

            draw_revolver_cylinder(
                canvas,
                cx,
                cy - 12,
                max_ch,
                fired,
                app.revolver_angle,
                lethal_flash,
            );

            if view.stage == LiarsStage::Revolver {
                let is_me = victim_id == app.config.device_id;
                if is_me {
                    push_btn(
                        app,
                        canvas,
                        font,
                        Rect::new(cx - 66, felt.y + felt.h - 36, 132, 30),
                        "扣动扳机!!",
                        13,
                        pal::RED_MID,
                        pal::RED_BRIGHT,
                        pal::RED_DARK,
                        pal::GOLD_BRIGHT,
                        false,
                        UiAction::PullTrigger,
                    );
                } else {
                    font.draw_centered(
                        canvas,
                        cx,
                        felt.y + felt.h - 26,
                        &format!("等待 {} 扣动扳机...", truncate_chars(&victim_name, 8)),
                        11,
                        pal::GOLD_BRIGHT,
                        true,
                    );
                }
            } else if let Some(shot) = &view.shot_outcome {
                let msg = if shot.was_lethal {
                    format!("砰!! {} 倒下了!", truncate_chars(&shot.victim_name, 8))
                } else {
                    format!("咔哒~ 空枪! {} 活下来了!", truncate_chars(&shot.victim_name, 8))
                };
                let col = if shot.was_lethal { pal::RED_BRIGHT } else { pal::GREEN_BRIGHT };
                font.draw_centered(canvas, cx, felt.y + felt.h - 26, &msg, 12, col, true);
            }
        }
        LiarsStage::MatchOver => {
            if let Some(sum) = &view.summary {
                draw_small_crown(canvas, cx - 5, felt.y + 34);
                draw_avatar(canvas, cx - 18, felt.y + 44, sum.winner_avatar, 3, false);
                font.draw_centered(
                    canvas,
                    cx,
                    felt.y + 86,
                    &format!("{} 赢下酒馆!", sum.winner_name),
                    14,
                    pal::GOLD_BRIGHT,
                    true,
                );
                font.draw_centered(
                    canvas,
                    cx,
                    felt.y + 106,
                    &truncate_chars(&sum.roast_line, 24),
                    10,
                    pal::TEXT_LIGHT,
                    false,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx - 96, felt.y + felt.h - 34, 92, 26),
                    "再来一局!",
                    12,
                    pal::GREEN_MID,
                    pal::GREEN_BRIGHT,
                    pal::GREEN_DARK,
                    pal::GOLD_BRIGHT,
                    false,
                    UiAction::StartGame,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx + 4, felt.y + felt.h - 34, 92, 26),
                    "回大厅",
                    12,
                    pal::WOOD_DARK,
                    pal::WOOD_MID,
                    pal::SHADOW,
                    pal::WOOD_LIGHT,
                    false,
                    UiAction::RestartToLobby,
                );
            }
        }
    }
}

fn render_my_hud(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    me: &LiarsPlayerView,
    view: &LiarsDeckView,
) {
    // Player info + 4 quick pixel banter emote pills (y: 324..=344)
    draw_avatar(canvas, 14, 323, me.avatar, 2, !me.alive);
    font.draw_text_shadow(
        canvas,
        42,
        324,
        &truncate_chars(&me.name, 6),
        11,
        pal::GOLD_BRIGHT,
    );
    draw_chamber_pips(canvas, 42, 340, me.shots_fired, me.max_chambers, !me.alive);

    let emotes = [
        EmoteKind::Sus,
        EmoteKind::Smug,
        EmoteKind::Gg,
        EmoteKind::Fire,
    ];
    for (i, em) in emotes.iter().enumerate() {
        let er = Rect::new(118 + i as i32 * 48, 325, 45, 19);
        push_btn(
            app,
            canvas,
            font,
            er,
            em.label(),
            9,
            pal::PANEL_BG,
            pal::WOOD_MID,
            pal::SHADOW,
            pal::WOOD_LIGHT,
            false,
            UiAction::SendEmote(*em),
        );
    }

    // Floating emote bubble for self
    if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
        draw_emote_bubble(canvas, font, 26, 322, &em.text);
    }

    // Interactive Hand Cards (y: 356..=422)
    let is_my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;

    let hand = &view.your_hand;
    if !me.alive {
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            382,
            "你已倒下，继续吃瓜观战中...",
            12,
            pal::RED_BRIGHT,
            true,
        );
    } else if hand.is_empty() {
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            382,
            "手牌已打空! 静待揭晓...",
            12,
            pal::GREEN_BRIGHT,
            true,
        );
    } else {
        let cw = 48;
        let ch = 60;
        let gap = 8;
        let total = hand.len() as i32 * cw + (hand.len() as i32 - 1) * gap;
        let sx = (LOGICAL_W as i32 - total) / 2;
        for (idx, &rank) in hand.iter().enumerate() {
            let selected = app.selected_cards.contains(&idx);
            let y_base = 360;
            let card_rect = Rect::new(sx + idx as i32 * (cw + gap), y_base - if selected { 7 } else { 0 }, cw, ch);
            let hovered = is_my_play_turn && !view.must_challenge && card_rect.contains(app.mouse_x, app.mouse_y);
            let draw_r = Rect::new(card_rect.x, card_rect.y - if hovered && !selected { 3 } else { 0 }, cw, ch);
            draw_card_face(canvas, draw_r, rank, selected, None);

            // Subtle target-match pip at bottom-right of your card so you never misread quickly!
            if rank.is_valid_for(view.target_rank) {
                canvas.fill_rect(draw_r.x + cw - 8, draw_r.y + ch - 8, 4, 4, pal::GREEN_MID);
            }

            if is_my_play_turn && !view.must_challenge {
                app.hitboxes.push(HitBox {
                    rect: draw_r,
                    action: UiAction::ToggleCard(idx),
                });
            }
        }
    }

    // Bottom Action Bar (y: 426..=454)
    let can_play = is_my_play_turn && !view.must_challenge && !app.selected_cards.is_empty();
    let can_challenge = is_my_play_turn && view.last_claim.is_some();

    let play_label = if view.must_challenge {
        "必须质疑上家!".to_string()
    } else if app.selected_cards.is_empty() {
        format!("出牌 (声称{})", view.target_rank.short_label())
    } else {
        format!(
            "出 {} 张「{}」!",
            app.selected_cards.len(),
            view.target_rank.short_label()
        )
    };

    push_btn(
        app,
        canvas,
        font,
        Rect::new(14, 426, 162, 28),
        &play_label,
        12,
        pal::GREEN_MID,
        pal::GREEN_BRIGHT,
        pal::GREEN_DARK,
        pal::GOLD_BRIGHT,
        !can_play,
        UiAction::PlaySelectedCards,
    );

    let chal_label = if view.must_challenge {
        "★ 必须开牌! ★"
    } else {
        "质疑! 开牌!"
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(182, 426, 124, 28),
        chal_label,
        12,
        pal::RED_MID,
        pal::RED_BRIGHT,
        pal::RED_DARK,
        pal::GOLD_BRIGHT,
        !can_challenge,
        UiAction::Challenge,
    );
}

fn render_spectator_bar(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &mut PixelFont,
    snap: &RoomSnapshot,
) {
    let join_next = snap
        .seats
        .iter()
        .find(|s| s.device_id == app.config.device_id)
        .map(|s| s.join_next_round)
        .unwrap_or(true);
    let box_r = Rect::new(16, 344, LOGICAL_W as i32 - 32, 92);
    canvas.draw_pixel_panel(box_r, pal::PANEL_BG, pal::WOOD_MID, None);
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 358, "观战吃瓜席", 14, pal::GOLD_BRIGHT, true);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        378,
        "当前对局结束后，你将自动入座参与下一局",
        10,
        pal::TEXT_MUTED,
        false,
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(72, 398, LOGICAL_W as i32 - 144, 28),
        if join_next { "✓ 下局自动上桌" } else { "仅观战 (点此加入)" },
        11,
        if join_next { pal::GREEN_MID } else { pal::WOOD_DARK },
        if join_next { pal::GREEN_BRIGHT } else { pal::WOOD_MID },
        pal::SHADOW,
        pal::GOLD_BRIGHT,
        false,
        UiAction::ToggleJoinNext,
    );
}

fn render_leaderboard_modal(app: &mut AppState, canvas: &mut Canvas, font: &mut PixelFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 185);
    let modal = Rect::new(14, 34, LOGICAL_W as i32 - 28, LOGICAL_H as i32 - 68);
    canvas.draw_pixel_panel(modal, pal::PANEL_BG, pal::GOLD_BRIGHT, Some(pal::WOOD_MID));

    font.draw_text_shadow(canvas, modal.x + 12, modal.y + 10, "车队长期处刑榜", 14, pal::GOLD_BRIGHT);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + modal.w - 46, modal.y + 7, 36, 20),
        "关闭",
        10,
        pal::RED_DARK,
        pal::RED_MID,
        pal::SHADOW,
        pal::RED_BRIGHT,
        false,
        UiAction::ToggleLeaderboard,
    );

    canvas.fill_rect(modal.x + 10, modal.y + 32, modal.w - 20, 1, pal::WOOD_MID);

    let entries = app
        .snapshot
        .as_ref()
        .map(|s| s.leaderboard.clone())
        .unwrap_or_default();

    if entries.is_empty() {
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            modal.y + 150,
            "还没有历史战绩记录",
            12,
            pal::TEXT_MUTED,
            false,
        );
        return;
    }

    for (i, entry) in entries.iter().take(8).enumerate() {
        let ry = modal.y + 40 + i as i32 * 42;
        let row_r = Rect::new(modal.x + 10, ry, modal.w - 20, 38);
        let is_me = entry.device_id == app.config.device_id;
        canvas.draw_pixel_panel(
            row_r,
            pal::PANEL_DARK,
            if is_me { pal::GOLD_BRIGHT } else { pal::WOOD_DARK },
            None,
        );
        draw_avatar(canvas, row_r.x + 6, row_r.y + 7, entry.avatar, 2, false);
        font.draw_text_shadow(
            canvas,
            row_r.x + 34,
            row_r.y + 5,
            &format!("#{} {} [{}]", i + 1, truncate_chars(&entry.name, 7), entry.title),
            11,
            if i == 0 { pal::GOLD_BRIGHT } else { pal::TEXT_LIGHT },
        );
        let detail = format!(
            "{}胜/{}局({}%) 骗{} 抓{} 冤{} 躲{}",
            entry.stats.wins,
            entry.stats.games_played,
            entry.stats.win_rate_pct(),
            entry.stats.bluffs_survived,
            entry.stats.liars_caught,
            entry.stats.false_challenges,
            entry.stats.shots_survived,
        );
        font.draw_text(canvas, row_r.x + 34, row_r.y + 21, &detail, 9, pal::TEXT_MUTED);
    }
}

fn draw_emote_bubble(canvas: &mut Canvas, font: &mut PixelFont, cx: i32, y: i32, text: &str) {
    let w = font.measure_width(text, 10) + 12;
    let x = (cx - w / 2).clamp(4, LOGICAL_W as i32 - w - 4);
    let r = Rect::new(x, (y - 20).max(2), w, 18);
    canvas.draw_pixel_panel(r, pal::CARD_BG, pal::CARD_INK, None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 3, text, 10, pal::CARD_INK, false);
}

fn truncate_chars(s: &str, max_chars: usize) -> String {
    let mut out = String::new();
    for (i, ch) in s.chars().enumerate() {
        if i >= max_chars {
            out.push('…');
            break;
        }
        out.push(ch);
    }
    out
}
