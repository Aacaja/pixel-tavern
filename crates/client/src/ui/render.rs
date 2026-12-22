use protocol::{
    AVATAR_COUNT, CardRank, EmoteKind, GameView, LiarsDeckView, LiarsPlayerView, LiarsStage,
    LogEntry, LogKind, RevolverMode, RoomSnapshot,
};

use crate::net::NetStatus;
use crate::ui::canvas::{darken, pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::PixelFont;
use crate::ui::sprites::{
    draw_avatar, draw_candle, draw_card_back, draw_card_face, draw_mini_card_fan,
    draw_revolver_cylinder, draw_small_crown, draw_wax_seal,
};
use crate::ui::{AppState, HitBox, InputField, Screen, UiAction};

pub fn render_frame(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    app.hitboxes.clear();
    app.hovered_card = None;

    if app.shake_time > 0.0 {
        let phase = (app.tick as f32) * 2.1;
        let decay = (app.shake_time * 3.0).min(1.0);
        canvas.offset_x = (phase.sin() * app.shake_amp * decay).round() as i32;
        canvas.offset_y = ((phase * 1.37).cos() * app.shake_amp * decay).round() as i32;
    } else {
        canvas.offset_x = 0;
        canvas.offset_y = 0;
    }

    canvas.clear_cabin_backdrop();

    match app.screen {
        Screen::Onboarding => render_title_profile(app, canvas, font),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font),
    }

    if app.show_rules {
        render_rules_spread_modal(app, canvas, font);
    } else if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    }

    // Expanding shockwave rings
    for sw in &app.shockwaves {
        let t = (1.0 - sw.radius / sw.max_radius).clamp(0.0, 1.0);
        canvas.draw_ring_alpha(sw.cx, sw.cy, sw.radius as i32, sw.color, (t * 170.0) as u8);
    }

    // Crisp pixel particles
    for p in &app.particles {
        let alpha = ((p.life / p.max_life).clamp(0.0, 1.0) * 255.0) as u8;
        canvas.fill_rect_alpha(p.x as i32, p.y as i32, p.size, p.size, p.color, alpha);
    }

    // Crimson flash overlay on lethal gunshot
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 125.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::BLOOD, a);
    }

    // Auto-wrapped toast banner
    if let Some((msg, _)) = &app.toast {
        let lines = font.wrap_lines(msg, 300);
        let max_lw = lines.iter().map(|l| font.measure(l, 1)).max().unwrap_or(60);
        let w = (max_lw + 22).min(320);
        let h = 10 + lines.len() as i32 * 14;
        let r = Rect::new((LOGICAL_W as i32 - w) / 2, 26, w, h);
        canvas.draw_wood_panel(
            r,
            pal::BLOOD_DARK,
            pal::INK,
            pal::BLOOD_HI,
            pal::BLOOD_MID,
            false,
            None,
            None,
        );
        for (i, line) in lines.iter().enumerate() {
            font.draw_centered(canvas, r.x + r.w / 2, r.y + 5 + i as i32 * 14, line, 1, pal::WHITE, true);
        }
    }

    canvas.offset_x = 0;
    canvas.offset_y = 0;
}

fn push_btn(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    r: Rect,
    label: &str,
    bg: u32,
    hi: u32,
    sh: u32,
    rim: u32,
    disabled: bool,
    action: UiAction,
) {
    let hovered = !disabled && r.contains(app.mouse_x, app.mouse_y);
    canvas.draw_pixel_button(r, bg, hi, sh, rim, hovered, disabled);
    let text_col = if disabled { pal::BONE_DIM } else { pal::BONE };
    let dy = if hovered { -1 } else { 0 };
    font.draw_centered(
        canvas,
        r.x + r.w / 2,
        r.y + (r.h - 12) / 2 + dy,
        label,
        1,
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
    font: &PixelFont,
    subtitle: &str,
    show_restart: bool,
) {
    canvas.fill_rect(0, 0, LOGICAL_W as i32, 22, pal::CABIN_DARK);
    canvas.fill_rect(0, 21, LOGICAL_W as i32, 1, pal::WOOD_LIGHT);
    canvas.fill_rect(0, 22, LOGICAL_W as i32, 1, pal::INK);

    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::MOSS_HI,
        NetStatus::Connecting => pal::GOLD,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::BLOOD_HI,
    };
    canvas.fill_rect(8, 8, 5, 5, dot_col);
    canvas.stroke_rect(7, 7, 7, 7, pal::INK);

    font.draw_shadow(canvas, 19, 5, "QUEUE", 1, pal::AMBER);
    if !subtitle.is_empty() {
        canvas.fill_rect(60, 6, 1, 10, pal::WOOD_LIGHT);
        font.draw_shadow(canvas, 68, 5, subtitle, 1, pal::BONE_MUTED);
    }

    let mut rx = LOGICAL_W as i32 - 6;

    // Sound toggle
    let mw = 28;
    rx -= mw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 2, mw, 17),
        if app.config.muted { "静" } else { "音" },
        if app.config.muted { pal::CABIN_MID } else { pal::WOOD_DEEP },
        pal::WOOD_LIGHT,
        pal::INK,
        pal::WOOD_MID,
        false,
        UiAction::ToggleMute,
    );
    rx -= 3;

    // Leaderboard modal
    let bw = 38;
    rx -= bw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 2, bw, 17),
        "排行",
        if app.show_leaderboard { pal::GOLD_MID } else { pal::GOLD_DARK },
        pal::AMBER,
        pal::INK,
        pal::GOLD,
        false,
        UiAction::ToggleLeaderboard,
    );
    rx -= 3;

    // Rules modal
    rx -= bw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 2, bw, 17),
        "规则",
        if app.show_rules { pal::ARCANE } else { pal::ARCANE_DARK },
        pal::ARCANE_HI,
        pal::INK,
        pal::ARCANE,
        false,
        UiAction::ToggleRules,
    );
    rx -= 3;

    // Context action
    rx -= bw;
    if show_restart {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 2, bw, 17),
            "重开",
            pal::BLOOD_DARK,
            pal::BLOOD_HI,
            pal::INK,
            pal::BLOOD,
            false,
            UiAction::RestartToLobby,
        );
    } else {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 2, bw, 17),
            "档案",
            pal::WOOD_DEEP,
            pal::WOOD_LIGHT,
            pal::INK,
            pal::WOOD_MID,
            false,
            UiAction::OpenProfileEdit,
        );
    }
}

/// 16:9 Cinematic Inscryption Title & Profile Screen:
/// Left = candlelit ritual showcase (QUEUE + live card fan + iron revolver);
/// Right = clean carved registration ledger (zero marketing copy).
fn render_title_profile(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    // Left Hero Showcase (x: 12..=214, y: 12..=258)
    let hero = Rect::new(12, 12, 202, 246);
    canvas.draw_ritual_table(hero, Some(pal::GOLD_MID));
    draw_candle(canvas, 24, 24, app.candle_step);
    draw_candle(canvas, 196, 24, app.candle_step + 1);

    // Gilded QUEUE crest
    let crest = Rect::new(48, 24, 130, 38);
    canvas.draw_wood_panel(
        crest,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::GOLD,
        pal::INK,
        true,
        None,
        None,
    );
    font.draw_centered(canvas, 113, 31, "QUEUE", 2, pal::AMBER, true);

    // Atmospheric fanned trio of woodcut cards
    let bob = if app.candle_step % 2 == 0 { 0 } else { 1 };
    draw_card_face(canvas, Rect::new(36, 84 + bob, 46, 64), CardRank::Queen, false, 0, None, None);
    draw_card_face(canvas, Rect::new(144, 84 + bob, 46, 64), CardRank::King, false, 0, None, None);
    draw_card_face(canvas, Rect::new(90, 76 - bob, 46, 64), CardRank::Joker, true, 4, None, None);

    // Engraved iron revolver emblem below the cards
    draw_revolver_cylinder(canvas, 113, 196, 22, 6, 1, (app.candle_step as f32) * 0.25, false);

    // Small wax seal ornament in bottom corners
    canvas.fill_rect(36, 231, 154, 1, pal::SIGIL);
    font.draw_centered(canvas, 113, 236, "2-6P", 1, pal::BONE_DIM, true);

    // Right Registration Ledger (x: 224..=468, y: 12..=258)
    let form = Rect::new(224, 12, 244, 246);
    canvas.draw_wood_panel(
        form,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::WOOD_RIM,
        pal::INK,
        true,
        Some(font),
        Some(("玩家档案", pal::GOLD)),
    );

    // Nickname
    font.draw_shadow(canvas, 238, 28, "昵称", 1, pal::AMBER);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(238, 43, 216, 22),
        InputField::Name,
        &app.draft_name.clone(),
        "输入昵称",
    );

    // 8 outlined pixel avatars (4 x 2)
    font.draw_shadow(canvas, 238, 72, "头像", 1, pal::AMBER);
    for i in 0..AVATAR_COUNT {
        let col = (i % 4) as i32;
        let row = (i / 4) as i32;
        let r = Rect::new(238 + col * 55, 87 + row * 36, 50, 32);
        let selected = app.draft_avatar == i;
        let hovered = r.contains(app.mouse_x, app.mouse_y);
        let (f_top, f_bot, b_hi) = if selected {
            (pal::BAIZE_WARM, pal::BAIZE_DARK, pal::AMBER)
        } else if hovered {
            (pal::WOOD_MID, pal::WOOD_DEEP, pal::GOLD_MID)
        } else {
            (pal::CABIN_MID, pal::CABIN_DARK, pal::WOOD_MID)
        };
        canvas.draw_wood_panel(r, f_top, f_bot, b_hi, pal::INK, false, None, None);
        draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + (r.h - 24) / 2, i, 2, false);
        app.hitboxes.push(HitBox {
            rect: r,
            action: UiAction::PickAvatar(i),
        });
    }

    // Room & Server side-by-side cleanly
    font.draw_shadow(canvas, 238, 164, "房间", 1, pal::BONE_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(238, 179, 82, 22),
        InputField::Room,
        &app.draft_room.clone(),
        "tavern",
    );

    font.draw_shadow(canvas, 326, 164, "服务器", 1, pal::BONE_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(326, 179, 128, 22),
        InputField::Server,
        &app.draft_server.clone(),
        "127.0.0.1:7777",
    );

    // Big confirm button
    push_btn(
        app,
        canvas,
        font,
        Rect::new(238, 214, 216, 30),
        "推门入座 ▶",
        pal::MOSS,
        pal::MOSS_HI,
        pal::MOSS_DARK,
        pal::GOLD,
        false,
        UiAction::ConfirmOnboarding,
    );
}

fn draw_input_box(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    r: Rect,
    field: InputField,
    value: &str,
    placeholder: &str,
) {
    let focused = app.active_field == field;
    let hi = if focused { pal::AMBER } else { pal::WOOD_MID };
    canvas.draw_wood_panel(r, pal::CABIN_DARK, pal::INK, hi, pal::WOOD_DEEP, false, None, None);

    let display = if focused && !app.ime_preedit.is_empty() {
        format!("{value}[{}]", app.ime_preedit)
    } else {
        value.to_string()
    };

    // Clip long server address neatly from the right so typing always stays visible inside box
    let max_px = r.w - 14;
    let shown = if font.measure(&display, 1) > max_px {
        tail_fit(font, &display, max_px)
    } else {
        display
    };

    if shown.is_empty() {
        font.draw(canvas, r.x + 6, r.y + 5, placeholder, 1, pal::BONE_DIM);
    } else {
        font.draw_shadow(canvas, r.x + 6, r.y + 5, &shown, 1, pal::BONE);
    }

    if focused && (app.candle_step % 2 == 0) {
        let tw = font.measure(&shown, 1);
        let cx = (r.x + 7 + tw).min(r.x + r.w - 5);
        canvas.fill_rect(cx, r.y + 4, 2, 13, pal::AMBER);
    }

    app.hitboxes.push(HitBox {
        rect: r,
        action: UiAction::FocusField(field),
    });
}

/// 16:9 Widescreen Lobby: Left 6-seat ritual table, Right mode + start + room chronicle.
fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    let net_str = match &app.net_status {
        NetStatus::Connected => format!("#{} • 已连接", app.config.room_id),
        NetStatus::Connecting => format!("#{} • 连接中...", app.config.room_id),
        NetStatus::Disconnected | NetStatus::Error(_) => format!("#{} • 重连中...", app.config.room_id),
    };
    render_top_bar(app, canvas, font, &net_str, false);

    let snap_opt = app.snapshot.clone();
    let seats = snap_opt.as_ref().map(|s| s.seats.clone()).unwrap_or_default();
    let online_cnt = seats.iter().filter(|s| s.online).count();
    let rev_mode = snap_opt
        .as_ref()
        .map(|s| s.revolver_mode)
        .unwrap_or(RevolverMode::Fast4);

    // Left 6-seat Ritual Table (x: 10..=334, y: 28..=262)
    let table_r = Rect::new(10, 28, 324, 234);
    canvas.draw_ritual_table(table_r, None);
    draw_candle(canvas, 20, 36, app.candle_step);
    draw_candle(canvas, 318, 36, app.candle_step + 1);

    font.draw_centered(
        canvas,
        172,
        38,
        &format!("牌桌就座 ({}/6)", online_cnt.min(6)),
        1,
        pal::AMBER,
        true,
    );

    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(22 + col * 154, 58 + row * 64, 146, 56);
        if let Some(seat) = seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            let bd = if is_me { pal::AMBER } else { pal::WOOD_RIM };
            canvas.draw_wood_panel(sr, pal::WOOD_DEEP, pal::CABIN_MID, bd, pal::INK, false, None, None);
            // Portrait frame
            let pf = Rect::new(sr.x + 7, sr.y + 12, 32, 32);
            canvas.fill_rect(pf.x, pf.y, pf.w, pf.h, pal::CABIN_DARK);
            canvas.stroke_rect(pf.x, pf.y, pf.w, pf.h, pal::WOOD_LIGHT);
            draw_avatar(canvas, pf.x + 4, pf.y + 4, seat.avatar, 2, !seat.online);

            font.draw_shadow(
                canvas,
                sr.x + 45,
                sr.y + 12,
                &truncate_chars(&seat.name, 7),
                1,
                if is_me { pal::AMBER } else { pal::BONE },
            );
            let sub = if !seat.online {
                "离线".to_string()
            } else {
                format!("[{}]", seat.title)
            };
            font.draw_shadow(
                canvas,
                sr.x + 45,
                sr.y + 30,
                &sub,
                1,
                if !seat.online { pal::BLOOD_HI } else { pal::BONE_MUTED },
            );
        } else {
            canvas.draw_wood_panel(sr, pal::BAIZE_DARK, pal::BAIZE_EDGE, pal::SIGIL, pal::INK, false, None, None);
            font.draw_centered(canvas, sr.x + sr.w / 2, sr.y + 22, "空位", 1, pal::BONE_DIM, true);
        }
    }

    // Right Sidebar (x: 342..=470, y: 31..=262)
    let mode_r = Rect::new(342, 31, 128, 83);
    canvas.draw_wood_panel(
        mode_r,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::WOOD_LIGHT,
        pal::INK,
        true,
        Some(font),
        Some(("弹仓设置", pal::GOLD)),
    );

    // Live mini forged-iron cylinder preview matching selected mode!
    draw_revolver_cylinder(
        canvas,
        368,
        74,
        16,
        rev_mode.chambers(),
        0,
        app.revolver_angle,
        false,
    );

    let fast_active = rev_mode == RevolverMode::Fast4;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(392, 42, 70, 22),
        if fast_active { "▸ 极速4发" } else { "极速4发" },
        if fast_active { pal::GOLD_DARK } else { pal::CABIN_DARK },
        if fast_active { pal::AMBER } else { pal::WOOD_LIGHT },
        pal::INK,
        if fast_active { pal::GOLD } else { pal::WOOD_MID },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(392, 68, 70, 22),
        if !fast_active { "▸ 经典6发" } else { "经典6发" },
        if !fast_active { pal::GOLD_DARK } else { pal::CABIN_DARK },
        if !fast_active { pal::AMBER } else { pal::WOOD_LIGHT },
        pal::INK,
        if !fast_active { pal::GOLD } else { pal::WOOD_MID },
        false,
        UiAction::SetRevolverMode(RevolverMode::Classic6),
    );

    let deck_txt = if online_cnt >= 5 { "30张牌堆" } else { "20张牌堆" };
    font.draw_centered(canvas, 406, 97, deck_txt, 1, pal::BONE_DIM, false);

    // Hero Start Button
    let can_start = online_cnt >= 2;
    let start_label = if online_cnt >= 2 {
        format!("开始对局 ({}人)", online_cnt.min(6))
    } else {
        "需至少 2 人".to_string()
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(342, 120, 128, 30),
        &start_label,
        pal::MOSS,
        pal::MOSS_HI,
        pal::MOSS_DARK,
        pal::GOLD,
        !can_start,
        UiAction::StartGame,
    );

    // Room Chronicle Box (y: 158..=262)
    let log_r = Rect::new(342, 158, 128, 104);
    let room_logs = snap_opt.map(|s| s.room_log).unwrap_or_default();
    render_chronicle_box(app, canvas, font, log_r, "房间动态", &room_logs);
}

/// 16:9 Widescreen Active Game Table!
fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    let Some(snap) = app.snapshot.clone() else {
        render_top_bar(app, canvas, font, "", true);
        return;
    };
    let Some(GameView::LiarsDeck(view)) = snap.game_view.clone() else {
        render_lobby(app, canvas, font);
        return;
    };

    let sub = format!(
        "第{}轮 • 目标 [{}] • {}张牌",
        view.hand_number,
        view.target_rank.short_label(),
        view.deck_size
    );
    render_top_bar(app, canvas, font, &sub, true);

    let my_id = app.config.device_id.clone();
    let me_opt = view.players.iter().find(|p| p.device_id == my_id).cloned();
    let opponents: Vec<LiarsPlayerView> = view
        .players
        .iter()
        .filter(|p| p.device_id != my_id)
        .cloned()
        .collect();

    // 1. Top Opponents Totem Strip (x: 8..=336, y: 26..=72)
    render_opponents(app, canvas, font, &opponents, &view);

    // 2. Center Candlelit Ritual Table (x: 8..=336, y: 76..=182)
    render_center_table(app, canvas, font, &view);

    // 3. Bottom Your Hand Deck (x: 8..=336, y: 186..=266)
    if let Some(me) = &me_opt {
        render_my_hand_area(app, canvas, font, me, &view);
    } else {
        render_spectator_area(app, canvas, font, &snap);
    }

    // 4. Right Tactical Sidebar (x: 342..=472, y: 31..=264)
    let log_r = Rect::new(342, 31, 130, 127);
    render_chronicle_box(app, canvas, font, log_r, "牌局记录", &view.event_log);

    render_right_controls(app, canvas, font, me_opt.as_ref(), &view);
}

fn render_opponents(
    app: &AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    opponents: &[LiarsPlayerView],
    view: &LiarsDeckView,
) {
    let count = opponents.len().max(1);
    let area_x = 8;
    let area_w = 328;
    let gap = 5;
    let card_w = ((area_w - gap * (count as i32 - 1)) / count as i32).min(160);
    let row_w = card_w * count as i32 + gap * (count as i32 - 1);
    let start_x = area_x + (area_w - row_w) / 2;

    for (i, opp) in opponents.iter().enumerate() {
        let r = Rect::new(start_x + i as i32 * (card_w + gap), 26, card_w, 46);
        let is_turn = view.turn_player_id.as_deref() == Some(opp.device_id.as_str());
        let bd = if !opp.alive {
            pal::BLOOD_DARK
        } else if is_turn {
            pal::AMBER
        } else {
            pal::WOOD_LIGHT
        };
        let (f_top, f_bot) = if !opp.alive {
            (pal::CABIN_DARK, pal::INK)
        } else if is_turn {
            (pal::WOOD_MID, pal::WOOD_DEEP)
        } else {
            (pal::WOOD_DEEP, pal::CABIN_MID)
        };
        canvas.draw_wood_panel(r, f_top, f_bot, bd, pal::INK, false, None, None);

        let compact = count >= 4;
        if compact {
            draw_avatar(canvas, r.x + 5, r.y + 5, opp.avatar, 2, !opp.alive);
            let nm = if is_turn {
                format!("▸{}", truncate_chars(&opp.name, 3))
            } else {
                truncate_chars(&opp.name, 4)
            };
            font.draw_shadow(
                canvas,
                r.x + 31,
                r.y + 5,
                &nm,
                1,
                if is_turn { pal::AMBER } else if opp.alive { pal::BONE } else { pal::BONE_DIM },
            );
            let info = if !opp.alive {
                "出局".to_string()
            } else {
                format!("{}张", opp.card_count)
            };
            font.draw_shadow(
                canvas,
                r.x + 31,
                r.y + 19,
                &info,
                1,
                if !opp.alive { pal::BLOOD_HI } else { pal::MOSS_HI },
            );
            draw_chamber_pips(canvas, r.x + 6, r.y + 34, opp.shots_fired, opp.max_chambers, !opp.alive);
        } else {
            // Portrait frame
            canvas.fill_rect(r.x + 6, r.y + 9, 28, 28, pal::CABIN_DARK);
            canvas.stroke_rect(r.x + 6, r.y + 9, 28, 28, if is_turn { pal::GOLD } else { pal::WOOD_MID });
            draw_avatar(canvas, r.x + 8, r.y + 11, opp.avatar, 2, !opp.alive);

            let tx = r.x + 39;
            let name_txt = if is_turn {
                format!("▸{}", truncate_chars(&opp.name, 6))
            } else {
                truncate_chars(&opp.name, 7)
            };
            font.draw_shadow(
                canvas,
                tx,
                r.y + 5,
                &name_txt,
                1,
                if is_turn { pal::AMBER } else if opp.alive { pal::BONE } else { pal::BONE_DIM },
            );

            if !opp.alive {
                font.draw_shadow(canvas, tx, r.y + 20, "已淘汰", 1, pal::BLOOD_HI);
            } else if !opp.online {
                font.draw_shadow(canvas, tx, r.y + 20, "离线中", 1, pal::BLOOD_HI);
            } else {
                draw_mini_card_fan(canvas, tx, r.y + 22, opp.card_count);
                let num_x = tx + (opp.card_count.min(5) as i32) * 5 + 4;
                font.draw_shadow(canvas, num_x, r.y + 19, &format!("x{}", opp.card_count), 1, pal::MOSS_HI);
            }
            draw_chamber_pips(canvas, tx, r.y + 34, opp.shots_fired, opp.max_chambers, !opp.alive);
        }

        if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
            draw_emote_bubble(canvas, font, r.x + r.w - 22, r.y + r.h - 2, &em.text);
        }
    }
}

fn draw_chamber_pips(canvas: &mut Canvas, x: i32, y: i32, fired: u8, total: u8, dead: bool) {
    for i in 0..total {
        let px = x + i as i32 * 7;
        let col = if dead && i + 1 == fired {
            pal::BLOOD_HI
        } else if i < fired {
            pal::BONE_DIM
        } else {
            pal::GOLD
        };
        canvas.fill_rect(px, y, 5, 5, col);
        canvas.stroke_rect(px - 1, y - 1, 7, 7, pal::INK);
    }
}

fn render_center_table(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    view: &LiarsDeckView,
) {
    let table = Rect::new(8, 76, 328, 106);
    let glow = match view.stage {
        LiarsStage::Reveal => Some(pal::ARCANE_HI),
        LiarsStage::Revolver => Some(pal::BLOOD_HI),
        LiarsStage::MatchOver => Some(pal::AMBER),
        _ => if app.is_my_turn() { Some(pal::GOLD) } else { None },
    };
    canvas.draw_ritual_table(table, glow);

    // Twin flickering cabin candles
    draw_candle(canvas, 18, 84, app.candle_step);
    draw_candle(canvas, 320, 84, app.candle_step + 1);

    // Left ornate crimson Wax Seal medallion displaying Target Rank!
    draw_wax_seal(canvas, 50, 126, view.target_rank);
    font.draw_centered(canvas, 50, 152, "本轮真牌", 1, pal::BONE_MUTED, true);

    // Main center-right stage (cx = 196)
    let cx = 196;
    let cy = 120;

    match view.stage {
        LiarsStage::Playing => {
            let eased = app.card_flight_t * app.card_flight_t * app.card_flight_t;
            let fly_y = (eased * 32.0) as i32;
            let pile = view.table_pile_count.min(6) as i32;
            if pile == 0 {
                let slot = Rect::new(cx - 23, cy - 32, 46, 64);
                canvas.stroke_rect(slot.x, slot.y, slot.w, slot.h, pal::SIGIL);
                font.draw_centered(canvas, cx, cy - 6, "请先出牌", 1, pal::BONE_MUTED, true);
            } else {
                for i in 0..pile {
                    let is_top = i == pile - 1;
                    let dx = (i - pile / 2) * 5;
                    let dy = if is_top { fly_y } else { (i % 2) * 2 };
                    draw_card_back(canvas, Rect::new(cx - 23 + dx, cy - 34 + dy, 46, 64));
                }
            }

            if let Some(claim) = &view.last_claim {
                let badge = Rect::new(cx - 102, 156, 204, 18);
                canvas.draw_wood_panel(badge, pal::CABIN_MID, pal::CABIN_DARK, pal::GOLD_MID, pal::INK, false, None, None);
                let txt = format!(
                    "{} 宣称 {}张[{}] • 桌共{}张",
                    truncate_chars(&claim.player_name, 6),
                    claim.count,
                    view.target_rank.short_label(),
                    view.table_pile_count
                );
                font.draw_centered(canvas, cx, badge.y + 3, &txt, 1, pal::BONE, true);
            } else if let Some(tid) = &view.turn_player_id {
                let nm = view
                    .players
                    .iter()
                    .find(|p| &p.device_id == tid)
                    .map(|p| p.name.as_str())
                    .unwrap_or("");
                font.draw_centered(
                    canvas,
                    cx,
                    159,
                    &format!("轮到 {} 先手出牌", truncate_chars(nm, 8)),
                    1,
                    pal::AMBER,
                    true,
                );
            }
        }
        LiarsStage::Reveal => {
            if let Some(rev) = &view.reveal {
                let n = rev.revealed_cards.len() as i32;
                let cw = 46;
                let gap = 8;
                let total = n * cw + (n - 1) * gap;
                let sx = cx - total / 2;

                for (i, &card) in rev.revealed_cards.iter().enumerate() {
                    let card_t = ((app.reveal_t * 1.55) - i as f32 * 0.22).clamp(0.0, 1.0);
                    let x = sx + i as i32 * (cw + gap);
                    let y = cy - 34;
                    if card_t < 0.48 {
                        let scale = (1.0 - card_t / 0.48).max(0.08);
                        let w = (cw as f32 * scale) as i32;
                        draw_card_back(canvas, Rect::new(x + (cw - w) / 2, y, w.max(4), 64));
                    } else {
                        let valid = card.is_valid_for(view.target_rank);
                        let flash = if card_t < 0.62 { Some((card_t - 0.48) / 0.14) } else { None };
                        draw_card_face(canvas, Rect::new(x, y, cw, 64), card, false, 2, flash, Some(valid));
                    }
                }

                let (verdict, vcol) = if rev.was_liar {
                    (format!("[X 骗子!] {} 上左轮", truncate_chars(&rev.victim_name, 7)), pal::BLOOD)
                } else {
                    (format!("[✓ 全真!] {} 质疑失败", truncate_chars(&rev.victim_name, 7)), pal::MOSS)
                };
                let vbox = Rect::new(cx - 102, 156, 204, 18);
                canvas.draw_wood_panel(vbox, darken(vcol, 30), pal::INK, vcol, pal::INK, false, None, None);
                font.draw_centered(canvas, cx, vbox.y + 3, &verdict, 1, pal::WHITE, true);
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
                cy - 2,
                24,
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
                        Rect::new(cx - 66, 150, 132, 24),
                        "扣动扳机!!",
                        pal::BLOOD,
                        pal::BLOOD_HI,
                        pal::BLOOD_DARK,
                        pal::AMBER,
                        false,
                        UiAction::PullTrigger,
                    );
                } else {
                    font.draw_centered(
                        canvas,
                        cx,
                        157,
                        &format!("等待 {} 扣扳机 ({}/{})", truncate_chars(&victim_name, 7), fired + 1, max_ch),
                        1,
                        pal::AMBER,
                        true,
                    );
                }
            } else if let Some(shot) = &view.shot_outcome {
                let (msg, col) = if shot.was_lethal {
                    (format!("砰!! {} 中弹淘汰", truncate_chars(&shot.victim_name, 8)), pal::BLOOD_HI)
                } else {
                    (format!("咔哒~ 空枪 • {} 存活", truncate_chars(&shot.victim_name, 8)), pal::MOSS_HI)
                };
                font.draw_centered(canvas, cx, 157, &msg, 1, col, true);
            }
        }
        LiarsStage::MatchOver => {
            if let Some(sum) = &view.summary {
                draw_small_crown(canvas, cx - 5, 84);
                draw_avatar(canvas, cx - 18, 92, sum.winner_avatar, 3, false);
                font.draw_centered(
                    canvas,
                    cx,
                    129,
                    &format!("{} 获胜!", sum.winner_name),
                    1,
                    pal::AMBER,
                    true,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx - 92, 148, 88, 24),
                    "再来一局!",
                    pal::MOSS,
                    pal::MOSS_HI,
                    pal::MOSS_DARK,
                    pal::GOLD,
                    false,
                    UiAction::StartGame,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx + 4, 148, 88, 24),
                    "回大厅",
                    pal::WOOD_DEEP,
                    pal::WOOD_LIGHT,
                    pal::INK,
                    pal::WOOD_MID,
                    false,
                    UiAction::RestartToLobby,
                );
            }
        }
    }
}

fn render_my_hand_area(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    me: &LiarsPlayerView,
    view: &LiarsDeckView,
) {
    // Left Player Crest (x: 8..=76, y: 190..=262)
    let crest = Rect::new(8, 190, 68, 72);
    let my_turn = app.is_my_turn();
    canvas.draw_wood_panel(
        crest,
        if my_turn { pal::WOOD_MID } else { pal::WOOD_DEEP },
        pal::CABIN_DARK,
        if my_turn { pal::AMBER } else { pal::WOOD_LIGHT },
        pal::INK,
        false,
        None,
        None,
    );
    draw_avatar(canvas, crest.x + 22, crest.y + 8, me.avatar, 2, !me.alive);
    font.draw_centered(
        canvas,
        crest.x + crest.w / 2,
        crest.y + 36,
        &truncate_chars(&me.name, 5),
        1,
        if my_turn { pal::AMBER } else { pal::BONE },
        true,
    );
    let pips_w = me.max_chambers as i32 * 7 - 2;
    draw_chamber_pips(
        canvas,
        crest.x + (crest.w - pips_w) / 2,
        crest.y + 55,
        me.shots_fired,
        me.max_chambers,
        !me.alive,
    );

    if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
        draw_emote_bubble(canvas, font, crest.x + crest.w / 2, crest.y + 8, &em.text);
    }

    // Hand Cards Fan Area (x: 82..=336, y: 186..=266)
    let is_my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;

    let hand = &view.your_hand;
    if !me.alive {
        font.draw_centered(canvas, 208, 220, "已淘汰 • 观战中", 1, pal::BLOOD_HI, true);
    } else if hand.is_empty() {
        font.draw_centered(canvas, 208, 220, "手牌已打空", 1, pal::MOSS_HI, true);
    } else {
        let cw = 46;
        let ch = 64;
        let gap = 6;
        let total = hand.len() as i32 * cw + (hand.len() as i32 - 1) * gap;
        let sx = 82 + (254 - total) / 2;
        for (idx, &rank) in hand.iter().enumerate() {
            let selected = app.selected_cards.contains(&idx);
            let hit_rect = Rect::new(sx + idx as i32 * (cw + gap), 186, cw, ch + 12);
            if is_my_play_turn && !view.must_challenge && hit_rect.contains(app.mouse_x, app.mouse_y)
            {
                app.hovered_card = Some(idx);
            }
            let lift = app.card_lift.get(idx).copied().unwrap_or(0.0).round() as i32;
            let draw_r = Rect::new(sx + idx as i32 * (cw + gap), 196 - lift, cw, ch);
            let glint = if selected && app.glint_t > 0.0 {
                Some(1.0 - app.glint_t)
            } else {
                None
            };
            draw_card_face(canvas, draw_r, rank, selected, lift, glint, None);

            // Crisp emerald wax pip on top-right if card matches current target rank
            if rank.is_valid_for(view.target_rank) {
                canvas.fill_rect(draw_r.x + cw - 9, draw_r.y + 5, 4, 4, pal::MOSS);
                canvas.set_px(draw_r.x + cw - 8, draw_r.y + 6, pal::MOSS_HI);
            }

            if is_my_play_turn && !view.must_challenge {
                app.hitboxes.push(HitBox {
                    rect: draw_r,
                    action: UiAction::ToggleCard(idx),
                });
            }
        }
    }
}

fn render_spectator_area(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    snap: &RoomSnapshot,
) {
    let join_next = snap
        .seats
        .iter()
        .find(|s| s.device_id == app.config.device_id)
        .map(|s| s.join_next_round)
        .unwrap_or(true);
    let r = Rect::new(8, 190, 328, 72);
    canvas.draw_wood_panel(r, pal::WOOD_DEEP, pal::CABIN_DARK, pal::WOOD_LIGHT, pal::INK, false, None, None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 14, "当前对局进行中 • 观战席", 1, pal::AMBER, true);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(r.x + 88, r.y + 36, 152, 24),
        if join_next { "✓ 下局自动入座" } else { "仅观战 (点此加入)" },
        if join_next { pal::MOSS } else { pal::WOOD_MID },
        if join_next { pal::MOSS_HI } else { pal::WOOD_RIM },
        pal::INK,
        pal::GOLD,
        false,
        UiAction::ToggleJoinNext,
    );
}

fn render_right_controls(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    me: Option<&LiarsPlayerView>,
    view: &LiarsDeckView,
) {
    // 2x2 Quick Taunt Stamps (x: 342..=472, y: 162..=198)
    let emotes = [
        (EmoteKind::Sus, "在演"),
        (EmoteKind::Smug, "稳了"),
        (EmoteKind::Gg, "寄了"),
        (EmoteKind::Fire, "快点"),
    ];
    for (i, (em, lbl)) in emotes.iter().enumerate() {
        let col = (i % 2) as i32;
        let row = (i / 2) as i32;
        let er = Rect::new(342 + col * 66, 162 + row * 19, 64, 17);
        push_btn(
            app,
            canvas,
            font,
            er,
            lbl,
            pal::WOOD_DEEP,
            pal::WOOD_LIGHT,
            pal::INK,
            pal::WOOD_MID,
            false,
            UiAction::SendEmote(*em),
        );
    }

    // Primary Action Buttons (x: 342..=472, y: 202..=264)
    let is_my_play_turn = me.is_some_and(|m| {
        m.alive
            && view.stage == LiarsStage::Playing
            && view.turn_player_id.as_deref() == Some(m.device_id.as_str())
    });
    let can_play = is_my_play_turn && !view.must_challenge && !app.selected_cards.is_empty();
    let can_challenge = is_my_play_turn && view.last_claim.is_some();

    let play_label = if view.must_challenge {
        "必须质疑上家".to_string()
    } else if app.selected_cards.is_empty() {
        format!("选牌出 [{}]", view.target_rank.short_label())
    } else {
        format!(
            "出 {} 张 [{}]!",
            app.selected_cards.len(),
            view.target_rank.short_label()
        )
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(342, 202, 130, 29),
        &play_label,
        pal::MOSS,
        pal::MOSS_HI,
        pal::MOSS_DARK,
        pal::GOLD,
        !can_play,
        UiAction::PlaySelectedCards,
    );

    let chal_label = if view.must_challenge {
        "▸ 必须开牌!"
    } else {
        "质疑 • 开牌!"
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(342, 235, 130, 29),
        chal_label,
        pal::BLOOD,
        pal::BLOOD_HI,
        pal::BLOOD_DARK,
        pal::AMBER,
        !can_challenge,
        UiAction::Challenge,
    );
}

/// Auto-wrapping, scrollable Chronicle Ledger (never clips or hides long messages!).
fn render_chronicle_box(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    r: Rect,
    title: &str,
    entries: &[LogEntry],
) {
    canvas.draw_wood_panel(
        r,
        pal::CABIN_MID,
        pal::CABIN_DARK,
        pal::WOOD_LIGHT,
        pal::INK,
        false,
        Some(font),
        Some((title, pal::GOLD)),
    );

    let inner_w = r.w - 22;
    let mut wrapped: Vec<(u32, String)> = Vec::new();
    for entry in entries {
        let (prefix, col) = match entry.kind {
            LogKind::System => ("• ", pal::ARCANE_HI),
            LogKind::Play => ("> ", pal::BONE),
            LogKind::Challenge => ("! ", pal::AMBER),
            LogKind::VerdictGood => ("✓ ", pal::MOSS_HI),
            LogKind::VerdictBad => ("X ", pal::BLOOD_HI),
            LogKind::ShotSafe => ("* ", pal::MOSS_HI),
            LogKind::ShotLethal => ("X ", pal::BLOOD_HI),
            LogKind::Win => ("★ ", pal::AMBER),
        };
        let full = format!("{prefix}{}", entry.text);
        for line in font.wrap_lines(&full, inner_w) {
            wrapped.push((col, line));
        }
    }

    let line_h = 13;
    let visible_rows = ((r.h - 14) / line_h).max(1) as usize;
    let max_scroll = wrapped.len().saturating_sub(visible_rows);
    if app.log_scroll > max_scroll {
        app.log_scroll = max_scroll;
    }

    if wrapped.is_empty() {
        font.draw(canvas, r.x + 7, r.y + 12, "• 静待开局...", 1, pal::BONE_DIM);
    } else {
        let end = wrapped.len().saturating_sub(app.log_scroll);
        let start = end.saturating_sub(visible_rows);
        for (row_idx, (col, text)) in wrapped[start..end].iter().enumerate() {
            let is_recent = app.log_scroll == 0 && (start + row_idx + 2 >= wrapped.len());
            let draw_col = if is_recent { *col } else { pal::BONE_MUTED };
            font.draw(
                canvas,
                r.x + 7,
                r.y + 9 + row_idx as i32 * line_h,
                text,
                1,
                draw_col,
            );
        }
    }

    if max_scroll > 0 {
        let bx = r.x + r.w - 15;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx, r.y + 8, 12, 16),
            "▲",
            pal::WOOD_DEEP,
            pal::WOOD_LIGHT,
            pal::INK,
            pal::WOOD_MID,
            app.log_scroll >= max_scroll,
            UiAction::ScrollLog(2),
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx, r.y + r.h - 22, 12, 16),
            "▼",
            pal::WOOD_DEEP,
            pal::WOOD_LIGHT,
            pal::INK,
            pal::WOOD_MID,
            app.log_scroll == 0,
            UiAction::ScrollLog(-2),
        );
    }
}

/// 16:9 Open-Book 2-Column Rules Spread — ALL rules clear on a single glance!
fn render_rules_spread_modal(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::INK, 200);
    let modal = Rect::new(16, 14, LOGICAL_W as i32 - 32, LOGICAL_H as i32 - 28);
    canvas.draw_wood_panel(
        modal,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::GOLD,
        pal::INK,
        true,
        Some(font),
        Some(("游戏规则手册", pal::AMBER)),
    );

    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + modal.w - 46, modal.y + 7, 36, 18),
        "关闭",
        pal::BLOOD_DARK,
        pal::BLOOD_HI,
        pal::INK,
        pal::BLOOD,
        false,
        UiAction::ToggleRules,
    );

    // Center book spine divider
    let mid_x = modal.x + modal.w / 2;
    canvas.fill_rect(mid_x, modal.y + 28, 1, modal.h - 38, pal::WOOD_LIGHT);
    canvas.fill_rect(mid_x + 1, modal.y + 28, 1, modal.h - 38, pal::INK);

    let left_sections = [
        ("1. 胜利目标", "2-6人同桌心理博弈，靠嘴炮与抓谎成为最后存活的玩家。"),
        ("2. 牌堆与发牌", "2-4人局20张牌(6Q/6K/6A/2★)；5-6人局30张牌(9Q/9K/9A/3★)。每轮存活者各发5张。"),
        ("3. 真牌与万能牌", "每轮指定 Q/K/A 之一为真牌(桌左火漆印)。★为万能牌可当任意真牌；手牌右上绿点为真牌提示。"),
        ("4. 回合操作", "出牌: 扣出1~3张并声称全是真牌(可真可假)。质疑: 怀疑上家撒谎时立刻开牌。"),
    ];
    let right_sections = [
        ("5. 翻牌判定", "• 翻出任意假牌: 出牌者撒谎被抓，上左轮。\n• 全为真牌或★: 质疑者冤枉好人，自己上左轮。"),
        ("6. 左轮惩罚", "每人独立弹仓(4发或6发)藏1发实弹:\n• 空枪: 存活并先手开启新一轮。\n• 中弹: 当场淘汰，直到决出唯一胜者。"),
        ("7. 排队机制", "• 仅剩1人有牌时必须质疑上家。\n• 无回合倒计时，排到主游戏直接切屏；全员关窗10秒后自动清局。"),
    ];

    let col_w = (modal.w / 2) - 22;
    let mut ly = modal.y + 28;
    for (h, b) in left_sections {
        font.draw_shadow(canvas, modal.x + 12, ly, h, 1, pal::AMBER);
        ly += 14;
        for line in font.wrap_lines(b, col_w) {
            font.draw(canvas, modal.x + 12, ly, &line, 1, pal::BONE);
            ly += 13;
        }
        ly += 5;
    }

    let mut ry = modal.y + 28;
    for (h, b) in right_sections {
        font.draw_shadow(canvas, mid_x + 12, ry, h, 1, pal::AMBER);
        ry += 14;
        for line in font.wrap_lines(b, col_w) {
            font.draw(canvas, mid_x + 12, ry, &line, 1, pal::BONE);
            ry += 13;
        }
        ry += 6;
    }
}

/// 16:9 Spacious Persistent Squad Leaderboard Modal!
fn render_leaderboard_modal(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::INK, 200);
    let modal = Rect::new(26, 16, LOGICAL_W as i32 - 52, LOGICAL_H as i32 - 32);
    canvas.draw_wood_panel(
        modal,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::GOLD,
        pal::INK,
        true,
        Some(font),
        Some(("车队处刑榜", pal::AMBER)),
    );

    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + modal.w - 46, modal.y + 7, 36, 18),
        "关闭",
        pal::BLOOD_DARK,
        pal::BLOOD_HI,
        pal::INK,
        pal::BLOOD,
        false,
        UiAction::ToggleLeaderboard,
    );

    // Table column header
    let hy = modal.y + 28;
    font.draw(canvas, modal.x + 16, hy, "排名 / 玩家", 1, pal::BONE_DIM);
    font.draw(canvas, modal.x + 186, hy, "胜场 / 胜率", 1, pal::BONE_DIM);
    font.draw(canvas, modal.x + 282, hy, "骗  抓  冤  躲", 1, pal::BONE_DIM);
    canvas.fill_rect(modal.x + 12, hy + 14, modal.w - 24, 1, pal::WOOD_LIGHT);

    let entries = app
        .snapshot
        .as_ref()
        .map(|s| s.leaderboard.clone())
        .unwrap_or_default();

    if entries.is_empty() {
        font.draw_centered(canvas, LOGICAL_W as i32 / 2, modal.y + 112, "暂无历史战绩", 1, pal::BONE_MUTED, true);
        return;
    }

    for (i, entry) in entries.iter().take(6).enumerate() {
        let ry = modal.y + 48 + i as i32 * 30;
        let row_r = Rect::new(modal.x + 12, ry, modal.w - 24, 26);
        let is_me = entry.device_id == app.config.device_id;
        canvas.draw_wood_panel(
            row_r,
            pal::CABIN_MID,
            pal::CABIN_DARK,
            if is_me { pal::AMBER } else { pal::WOOD_MID },
            pal::INK,
            false,
            None,
            None,
        );
        font.draw_shadow(
            canvas,
            row_r.x + 8,
            row_r.y + 7,
            &format!("#{}", i + 1),
            1,
            if i == 0 { pal::AMBER } else { pal::BONE_MUTED },
        );
        draw_avatar(canvas, row_r.x + 30, row_r.y + 1, entry.avatar, 2, false);
        font.draw_shadow(
            canvas,
            row_r.x + 60,
            row_r.y + 7,
            &format!("{} [{}]", truncate_chars(&entry.name, 6), entry.title),
            1,
            if is_me { pal::AMBER } else { pal::BONE },
        );
        font.draw_shadow(
            canvas,
            modal.x + 186,
            row_r.y + 7,
            &format!("{}胜/{}局 ({}%)", entry.stats.wins, entry.stats.games_played, entry.stats.win_rate_pct()),
            1,
            pal::MOSS_HI,
        );
        font.draw(
            canvas,
            modal.x + 282,
            row_r.y + 7,
            &format!(
                "{:<3} {:<3} {:<3} {}",
                entry.stats.bluffs_survived,
                entry.stats.liars_caught,
                entry.stats.false_challenges,
                entry.stats.shots_survived
            ),
            1,
            pal::BONE_MUTED,
        );
    }
}

fn draw_emote_bubble(canvas: &mut Canvas, font: &PixelFont, cx: i32, y: i32, text: &str) {
    let w = font.measure(text, 1) + 10;
    let x = (cx - w / 2).clamp(4, LOGICAL_W as i32 - w - 4);
    let r = Rect::new(x, (y - 16).max(24), w, 16);
    canvas.draw_wood_panel(r, pal::PARCH_HI, pal::PARCH, pal::CARD_INK, pal::CARD_INK, false, None, None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 2, text, 1, pal::CARD_INK, false);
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

fn tail_fit(font: &PixelFont, s: &str, max_px: i32) -> String {
    let chars: Vec<char> = s.chars().collect();
    let mut w = 0;
    let mut start = chars.len();
    for i in (0..chars.len()).rev() {
        let cw = font.char_advance(chars[i], 1);
        if w + cw > max_px {
            break;
        }
        w += cw;
        start = i;
    }
    chars[start..].iter().collect()
}
