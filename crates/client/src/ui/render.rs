use protocol::{
    AVATAR_COUNT, EmoteKind, GameView, LiarsDeckView, LiarsPlayerView, LiarsStage, RevolverMode,
    RoomSnapshot,
};

use crate::net::NetStatus;
use crate::ui::canvas::{bayer2, darken, pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::PixelFont;
use crate::ui::sprites::{
    draw_avatar, draw_candle, draw_card_back, draw_card_face, draw_revolver_cylinder,
    draw_small_crown,
};
use crate::ui::{AppState, HitBox, InputField, Screen, UiAction};

pub fn render_frame(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    app.hitboxes.clear();

    // Micro screen shake on dramatic beats
    if app.shake_time > 0.0 {
        let phase = (app.tick as f32) * 1.9;
        let decay = (app.shake_time * 3.0).min(1.0);
        canvas.offset_x = (phase.sin() * app.shake_amp * decay).round() as i32;
        canvas.offset_y = ((phase * 1.37).cos() * app.shake_amp * decay).round() as i32;
    } else {
        canvas.offset_x = 0;
        canvas.offset_y = 0;
    }

    canvas.draw_cabin_backdrop();

    match app.screen {
        Screen::Onboarding => render_onboarding(app, canvas, font),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font),
    }

    if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    }

    // Crisp square pixel particles
    for p in &app.particles {
        let alpha = ((p.life / p.max_life).clamp(0.0, 1.0) * 255.0) as u8;
        canvas.fill_rect_alpha(p.x as i32, p.y as i32, p.size, p.size, p.color, alpha);
    }

    // Blood-red muzzle flash overlay on lethal shot
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 130.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::BLOOD_MID, a);
    }

    // Floating toast notification
    if let Some((msg, _)) = &app.toast {
        let tw = (font.measure(msg, 1) + 20).min(LOGICAL_W as i32 - 20);
        let r = Rect::new((LOGICAL_W as i32 - tw) / 2, 32, tw, 24);
        canvas.draw_carved_panel(
            r,
            pal::BLOOD_DARK,
            pal::INK,
            pal::BLOOD_BRIGHT,
            pal::BLOOD_MID,
            false,
        );
        font.draw_centered(canvas, r.x + r.w / 2, r.y + 6, msg, 1, pal::WHITE, true);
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
    frame: u32,
    disabled: bool,
    action: UiAction,
) {
    let hovered = !disabled && r.contains(app.mouse_x, app.mouse_y);
    canvas.draw_pixel_button(r, bg, hi, sh, frame, hovered, disabled);
    let text_col = if disabled { pal::BONE_DIM } else { pal::BONE_LIGHT };
    let dy = if hovered { -1 } else { 0 };
    // Crisp 1-bit 12px Minecraft pixel text centered vertically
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
    title: &str,
    show_restart: bool,
) {
    canvas.fill_rect(0, 0, LOGICAL_W as i32, 26, pal::CABIN_DARK);
    canvas.fill_rect(0, 25, LOGICAL_W as i32, 1, pal::WOOD_LIGHT);
    canvas.fill_rect(0, 26, LOGICAL_W as i32, 1, pal::INK);

    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::MOSS_BRIGHT,
        NetStatus::Connecting => pal::GOLD_BRIGHT,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::BLOOD_BRIGHT,
    };
    canvas.fill_rect(8, 10, 6, 6, dot_col);
    canvas.stroke_rect(7, 9, 8, 8, pal::INK);

    font.draw_shadow(canvas, 20, 7, title, 1, pal::GOLD_BRIGHT);

    let mut rx = LOGICAL_W as i32 - 5;
    let bw = 36;

    // Sound toggle
    rx -= bw;
    let mute_label = if app.config.muted { "静音" } else { "音效" };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 3, bw, 20),
        mute_label,
        if app.config.muted { pal::CABIN_WOOD } else { pal::WOOD_DEEP },
        pal::WOOD_LIGHT,
        pal::INK,
        pal::WOOD_MID,
        false,
        UiAction::ToggleMute,
    );
    rx -= 3;

    // Leaderboard
    rx -= bw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 3, bw, 20),
        "战绩",
        pal::GOLD_DARK,
        pal::GOLD_BRIGHT,
        pal::INK,
        pal::GOLD_MID,
        false,
        UiAction::ToggleLeaderboard,
    );
    rx -= 3;

    if show_restart {
        rx -= bw;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 3, bw, 20),
            "重开",
            pal::BLOOD_DARK,
            pal::BLOOD_BRIGHT,
            pal::INK,
            pal::BLOOD_MID,
            false,
            UiAction::RestartToLobby,
        );
    } else {
        rx -= bw;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 3, bw, 20),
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

fn render_onboarding(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    draw_candle(canvas, 18, 20, app.tick);
    draw_candle(canvas, LOGICAL_W as i32 - 24, 20, app.tick + 11);

    // Carved wooden tavern title plaque with 2x Minecraft-crisp title!
    let plaque = Rect::new(40, 10, LOGICAL_W as i32 - 80, 48);
    canvas.draw_carved_panel(
        plaque,
        pal::WOOD_DEEP,
        pal::CABIN_WOOD,
        pal::WOOD_RIM,
        pal::INK,
        true,
    );
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 16, "像素小酒馆", 2, pal::AMBER_BRIGHT, true);
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 42, "邪恶冥刻风 · 骗子牌局", 1, pal::BONE_MUTED, true);

    // Main registration wooden ledger
    let card = Rect::new(14, 64, LOGICAL_W as i32 - 28, 344);
    canvas.draw_carved_panel(
        card,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::WOOD_LIGHT,
        pal::INK,
        true,
    );

    // Nickname
    font.draw_shadow(canvas, 26, 74, "你的酒馆外号 (长期记录战绩)", 1, pal::GOLD_BRIGHT);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(26, 90, LOGICAL_W as i32 - 52, 24),
        InputField::Name,
        &app.draft_name.clone(),
        "输入外号...",
    );

    // 8 outlined pixel avatars (4 x 2)
    font.draw_shadow(canvas, 26, 122, "选择木刻头像", 1, pal::GOLD_BRIGHT);
    for i in 0..AVATAR_COUNT {
        let col = (i % 4) as i32;
        let row = (i / 4) as i32;
        let r = Rect::new(26 + col * 73, 138 + row * 44, 66, 38);
        let selected = app.draft_avatar == i;
        let hovered = r.contains(app.mouse_x, app.mouse_y);
        let (f_top, f_bot, b_hi) = if selected {
            (pal::MAT_WARM, pal::MAT_DARK, pal::AMBER_BRIGHT)
        } else if hovered {
            (pal::WOOD_MID, pal::WOOD_DEEP, pal::GOLD_MID)
        } else {
            (pal::CABIN_WOOD, pal::CABIN_DARK, pal::WOOD_MID)
        };
        canvas.draw_carved_panel(r, f_top, f_bot, b_hi, pal::INK, false);
        draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + (r.h - 24) / 2, i, 2, false);
        app.hitboxes.push(HitBox {
            rect: r,
            action: UiAction::PickAvatar(i),
        });
    }

    // Server & Room inputs
    font.draw_shadow(canvas, 26, 232, "服务器地址 (已内置直连)", 1, pal::BONE_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(26, 248, LOGICAL_W as i32 - 52, 24),
        InputField::Server,
        &app.draft_server.clone(),
        "127.0.0.1:7777",
    );

    font.draw_shadow(canvas, 26, 280, "酒馆房号 (同房号即同桌)", 1, pal::BONE_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(26, 296, LOGICAL_W as i32 - 52, 24),
        InputField::Room,
        &app.draft_room.clone(),
        "tavern",
    );

    // Big confirm carved button
    push_btn(
        app,
        canvas,
        font,
        Rect::new(36, 334, LOGICAL_W as i32 - 72, 34),
        "推门进酒馆 ▶",
        pal::MOSS_MID,
        pal::MOSS_BRIGHT,
        pal::MOSS_DARK,
        pal::GOLD_BRIGHT,
        false,
        UiAction::ConfirmOnboarding,
    );

    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        382,
        "无倒计时 · 排位切屏不掉线 · 全关自动结局",
        1,
        pal::BONE_DIM,
        true,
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
    let hi = if focused { pal::AMBER_BRIGHT } else { pal::WOOD_MID };
    canvas.draw_carved_panel(r, pal::CABIN_DARK, pal::INK, hi, pal::WOOD_DEEP, false);

    let display = if focused && !app.ime_preedit.is_empty() {
        format!("{value}[{}]", app.ime_preedit)
    } else {
        value.to_string()
    };

    if display.is_empty() {
        font.draw(canvas, r.x + 8, r.y + 6, placeholder, 1, pal::BONE_DIM);
    } else {
        font.draw_shadow(canvas, r.x + 8, r.y + 6, &display, 1, pal::BONE_LIGHT);
    }

    if focused && (app.tick / 14) % 2 == 0 {
        let tw = font.measure(&display, 1);
        let cx = (r.x + 9 + tw).min(r.x + r.w - 6);
        canvas.fill_rect(cx, r.y + 5, 2, 13, pal::AMBER_BRIGHT);
    }

    app.hitboxes.push(HitBox {
        rect: r,
        action: UiAction::FocusField(field),
    });
}

fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    render_top_bar(app, canvas, font, "像素小酒馆", false);

    let status_line = match &app.net_status {
        NetStatus::Connected => format!("房号:{} · 已连上林中小屋", app.config.room_id),
        NetStatus::Connecting => format!("正在敲门 {}...", truncate_chars(&app.config.server_addr, 22)),
        NetStatus::Disconnected => "连接断开，自动重连中...".to_string(),
        NetStatus::Error(e) => format!("重连中: {}", truncate_chars(e, 22)),
    };
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 31, &status_line, 1, pal::BONE_MUTED, true);

    let snap_opt = app.snapshot.clone();
    let seats = snap_opt.as_ref().map(|s| s.seats.clone()).unwrap_or_default();
    let online_cnt = seats.iter().filter(|s| s.online).count();
    let rev_mode = snap_opt
        .as_ref()
        .map(|s| s.revolver_mode)
        .unwrap_or(RevolverMode::Fast4);

    // Cabin ritual bench panel (y: 46..=196)
    let table_box = Rect::new(12, 46, LOGICAL_W as i32 - 24, 152);
    draw_ritual_table_surface(canvas, table_box);
    draw_candle(canvas, 22, 54, app.tick);
    draw_candle(canvas, LOGICAL_W as i32 - 28, 54, app.tick + 9);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        54,
        &format!("牌桌就座 ({}/6人)", online_cnt.min(6)),
        1,
        pal::AMBER_BRIGHT,
        true,
    );

    // 6 seats (2 x 3)
    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(22 + col * 150, 74 + row * 39, 146, 35);
        if let Some(seat) = seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            let bd = if is_me { pal::AMBER_BRIGHT } else { pal::WOOD_LIGHT };
            canvas.draw_carved_panel(sr, pal::WOOD_DEEP, pal::CABIN_WOOD, bd, pal::INK, false);
            draw_avatar(canvas, sr.x + 6, sr.y + 5, seat.avatar, 2, !seat.online);
            font.draw_shadow(
                canvas,
                sr.x + 34,
                sr.y + 4,
                &truncate_chars(&seat.name, 7),
                1,
                if is_me { pal::AMBER_BRIGHT } else { pal::BONE_LIGHT },
            );
            let sub = if !seat.online {
                "离线".to_string()
            } else {
                format!("[{}]", seat.title)
            };
            font.draw_shadow(
                canvas,
                sr.x + 34,
                sr.y + 18,
                &sub,
                1,
                if !seat.online { pal::BLOOD_BRIGHT } else { pal::BONE_MUTED },
            );
        } else {
            canvas.draw_carved_panel(sr, pal::MAT_DARK, pal::MAT_SHADOW, pal::SIGIL_LINE, pal::INK, false);
            font.draw_centered(canvas, sr.x + sr.w / 2, sr.y + 11, "空位 · 等开黑", 1, pal::BONE_DIM, true);
        }
    }

    // Mode configuration panel (y: 204..=262)
    let mode_panel = Rect::new(12, 204, LOGICAL_W as i32 - 24, 58);
    canvas.draw_carved_panel(
        mode_panel,
        pal::WOOD_DEEP,
        pal::CABIN_WOOD,
        pal::WOOD_LIGHT,
        pal::INK,
        true,
    );
    font.draw_shadow(canvas, 22, 211, "玩法: 骗子牌局 (2-6人自适应牌堆)", 1, pal::GOLD_BRIGHT);
    font.draw_shadow(canvas, 22, 234, "左轮弹匣:", 1, pal::BONE_MUTED);

    let fast_active = rev_mode == RevolverMode::Fast4;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(92, 229, 106, 24),
        if fast_active { "★ 极速4发" } else { "极速4发" },
        if fast_active { pal::GOLD_DARK } else { pal::CABIN_DARK },
        if fast_active { pal::AMBER_BRIGHT } else { pal::WOOD_LIGHT },
        pal::INK,
        if fast_active { pal::GOLD_BRIGHT } else { pal::WOOD_MID },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(204, 229, 106, 24),
        if !fast_active { "★ 经典6发" } else { "经典6发" },
        if !fast_active { pal::GOLD_DARK } else { pal::CABIN_DARK },
        if !fast_active { pal::AMBER_BRIGHT } else { pal::WOOD_LIGHT },
        pal::INK,
        if !fast_active { pal::GOLD_BRIGHT } else { pal::WOOD_MID },
        false,
        UiAction::SetRevolverMode(RevolverMode::Classic6),
    );

    // Big Start Game carved button (y: 268..=302)
    let can_start = online_cnt >= 2;
    let start_label = if online_cnt >= 2 {
        format!("开始发牌! ({}人局)", online_cnt.min(6))
    } else {
        "等待队友就座 (至少2人)".to_string()
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(24, 268, LOGICAL_W as i32 - 48, 34),
        &start_label,
        pal::MOSS_MID,
        pal::MOSS_BRIGHT,
        pal::MOSS_DARK,
        pal::GOLD_BRIGHT,
        !can_start,
        UiAction::StartGame,
    );

    // Tavern Ledger Top 3 (y: 310..=408)
    let lb_box = Rect::new(12, 310, LOGICAL_W as i32 - 24, 98);
    canvas.draw_carved_panel(
        lb_box,
        pal::CABIN_WOOD,
        pal::CABIN_DARK,
        pal::WOOD_MID,
        pal::INK,
        true,
    );
    font.draw_shadow(canvas, 24, 318, "酒馆处刑榜 TOP 3", 1, pal::GOLD_BRIGHT);
    canvas.fill_rect(22, 333, LOGICAL_W as i32 - 44, 1, pal::WOOD_MID);

    if let Some(snap) = &snap_opt {
        if snap.leaderboard.is_empty() {
            font.draw_centered(canvas, LOGICAL_W as i32 / 2, 362, "暂无战绩，快开第一把!", 1, pal::BONE_DIM, true);
        } else {
            for (i, entry) in snap.leaderboard.iter().take(3).enumerate() {
                let y = 340 + i as i32 * 21;
                let rank_col = match i {
                    0 => pal::AMBER_BRIGHT,
                    1 => pal::BONE_LIGHT,
                    _ => pal::WOOD_RIM,
                };
                font.draw_shadow(canvas, 24, y, &format!("#{}", i + 1), 1, rank_col);
                font.draw_shadow(
                    canvas,
                    48,
                    y,
                    &format!("{} [{}]", truncate_chars(&entry.name, 6), entry.title),
                    1,
                    pal::BONE_LIGHT,
                );
                let stat_txt = format!("{}胜 {}%", entry.stats.wins, entry.stats.win_rate_pct());
                let sw = font.measure(&stat_txt, 1);
                font.draw_shadow(canvas, LOGICAL_W as i32 - 24 - sw, y, &stat_txt, 1, pal::MOSS_BRIGHT);
            }
        }
    }
}

fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    let Some(snap) = app.snapshot.clone() else {
        render_top_bar(app, canvas, font, "载入牌局中...", true);
        return;
    };
    let Some(GameView::LiarsDeck(view)) = snap.game_view.clone() else {
        render_lobby(app, canvas, font);
        return;
    };

    let top_title = format!(
        "第{}轮 目标[{}] ({}张)",
        view.hand_number,
        view.target_rank.short_label(),
        view.deck_size
    );
    render_top_bar(app, canvas, font, &top_title, true);

    let my_id = app.config.device_id.clone();
    let me_opt = view.players.iter().find(|p| p.device_id == my_id).cloned();
    let opponents: Vec<LiarsPlayerView> = view
        .players
        .iter()
        .filter(|p| p.device_id != my_id)
        .cloned()
        .collect();

    // 1. Opponents strip (y: 30..=94)
    render_opponents(app, canvas, font, &opponents, &view);

    // 2. Inscryption Cabin Ritual Table (y: 98..=252)
    render_center_table(app, canvas, font, &view);

    // 3. Banner strip (y: 256..=276)
    let banner_r = Rect::new(10, 256, LOGICAL_W as i32 - 20, 20);
    let b_hi = if app.is_my_turn() {
        pal::AMBER_BRIGHT
    } else {
        pal::WOOD_MID
    };
    canvas.draw_carved_panel(banner_r, pal::CABIN_DARK, pal::INK, b_hi, pal::WOOD_DEEP, false);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        banner_r.y + 4,
        &truncate_chars(&view.banner_text, 25),
        1,
        if app.is_my_turn() { pal::AMBER_BRIGHT } else { pal::BONE_LIGHT },
        true,
    );

    // 4. Bottom Player HUD & Hand Cards (y: 280..=414)
    if let Some(me) = me_opt {
        render_my_hud(app, canvas, font, &me, &view);
    } else {
        render_spectator_bar(app, canvas, font, &snap);
    }
}

fn render_opponents(
    app: &AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    opponents: &[LiarsPlayerView],
    view: &LiarsDeckView,
) {
    let count = opponents.len().max(1);
    let total_w = LOGICAL_W as i32 - 16;
    let gap = 4;
    let card_w = ((total_w - gap * (count as i32 - 1)) / count as i32).min(156);
    let row_w = card_w * count as i32 + gap * (count as i32 - 1);
    let start_x = (LOGICAL_W as i32 - row_w) / 2;

    for (i, opp) in opponents.iter().enumerate() {
        let r = Rect::new(start_x + i as i32 * (card_w + gap), 30, card_w, 64);
        let is_turn = view.turn_player_id.as_deref() == Some(opp.device_id.as_str());
        let pulse = is_turn && (app.tick / 10) % 2 == 0;
        let bd = if !opp.alive {
            pal::BLOOD_DARK
        } else if pulse {
            pal::AMBER_BRIGHT
        } else if is_turn {
            pal::GOLD_MID
        } else {
            pal::WOOD_LIGHT
        };
        let (f_top, f_bot) = if !opp.alive {
            (pal::CABIN_DARK, pal::INK)
        } else {
            (pal::WOOD_DEEP, pal::CABIN_WOOD)
        };
        canvas.draw_carved_panel(r, f_top, f_bot, bd, pal::INK, false);

        let compact = count >= 4;
        if compact {
            draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + 4, opp.avatar, 2, !opp.alive);
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 29,
                &truncate_chars(&opp.name, 4),
                1,
                if opp.alive { pal::BONE_LIGHT } else { pal::BONE_DIM },
                true,
            );
            let info = if !opp.alive {
                "出局".to_string()
            } else {
                format!("{}张", opp.card_count)
            };
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 42,
                &info,
                1,
                if !opp.alive { pal::BLOOD_BRIGHT } else { pal::MOSS_BRIGHT },
                true,
            );
            draw_chamber_pips(
                canvas,
                r.x + (r.w - opp.max_chambers as i32 * 7) / 2,
                r.y + 55,
                opp.shots_fired,
                opp.max_chambers,
                !opp.alive,
            );
        } else {
            draw_avatar(canvas, r.x + 7, r.y + 8, opp.avatar, 2, !opp.alive);
            let tx = r.x + 36;
            font.draw_shadow(
                canvas,
                tx,
                r.y + 6,
                &truncate_chars(&opp.name, 7),
                1,
                if opp.alive { pal::BONE_LIGHT } else { pal::BONE_DIM },
            );
            let sub = if !opp.online {
                "离线中".to_string()
            } else if !opp.alive {
                "已出局".to_string()
            } else {
                format!("手牌 {}张", opp.card_count)
            };
            font.draw_shadow(
                canvas,
                tx,
                r.y + 22,
                &sub,
                1,
                if !opp.alive || !opp.online { pal::BLOOD_BRIGHT } else { pal::MOSS_BRIGHT },
            );
            font.draw_shadow(
                canvas,
                tx,
                r.y + 39,
                &format!("枪 {}/{}", opp.shots_fired, opp.max_chambers),
                1,
                pal::BONE_MUTED,
            );
            draw_chamber_pips(
                canvas,
                tx + 46,
                r.y + 43,
                opp.shots_fired,
                opp.max_chambers,
                !opp.alive,
            );
        }

        // Non-overlapping woodcut emote speech bubble pinned cleanly in bottom-right of opponent box
        if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
            draw_emote_bubble(canvas, font, r.x + r.w - 28, r.y + r.h - 2, &em.text);
        }
    }
}

fn draw_chamber_pips(canvas: &mut Canvas, x: i32, y: i32, fired: u8, total: u8, dead: bool) {
    for i in 0..total {
        let px = x + i as i32 * 7;
        let col = if dead && i + 1 == fired {
            pal::BLOOD_BRIGHT
        } else if i < fired {
            pal::BONE_DIM
        } else {
            pal::GOLD_BRIGHT
        };
        canvas.fill_rect(px, y, 5, 5, col);
        canvas.stroke_rect(px - 1, y - 1, 7, 7, pal::INK);
    }
}

/// Inscryption carved oak table rim + warm Bayer-dithered moss ritual mat + engraved sigil border.
fn draw_ritual_table_surface(canvas: &mut Canvas, table: Rect) {
    canvas.draw_carved_panel(
        table,
        pal::WOOD_MID,
        pal::WOOD_DEEP,
        pal::WOOD_RIM,
        pal::INK,
        true,
    );
    let mat = Rect::new(table.x + 5, table.y + 5, table.w - 10, table.h - 10);
    let cx = mat.x as f32 + mat.w as f32 * 0.5;
    let cy = mat.y as f32 + mat.h as f32 * 0.5;
    let rx = (mat.w as f32 * 0.55).max(1.0);
    let ry = (mat.h as f32 * 0.55).max(1.0);

    for py in mat.y..(mat.y + mat.h) {
        for px in mat.x..(mat.x + mat.w) {
            let dx = (px as f32 - cx) / rx;
            let dy = (py as f32 - cy) / ry;
            let dist = (dx * dx + dy * dy).sqrt();
            let d = bayer2(px, py);
            let col = if dist < 0.42 + d * 0.14 {
                pal::MAT_WARM
            } else if dist < 0.72 + d * 0.16 {
                pal::MAT_MID
            } else if dist < 0.98 + d * 0.14 {
                pal::MAT_DARK
            } else {
                pal::MAT_SHADOW
            };
            canvas.set_px(px, py, col);
        }
    }

    // Engraved double ritual border lines
    canvas.stroke_rect(mat.x, mat.y, mat.w, mat.h, pal::INK);
    canvas.stroke_rect(mat.x + 3, mat.y + 3, mat.w - 6, mat.h - 6, pal::SIGIL_LINE);
    // Tiny corner crosses
    for (kx, ky) in [
        (mat.x + 5, mat.y + 5),
        (mat.x + mat.w - 8, mat.y + 5),
        (mat.x + 5, mat.y + mat.h - 8),
        (mat.x + mat.w - 8, mat.y + mat.h - 8),
    ] {
        canvas.fill_rect(kx, ky + 1, 3, 1, pal::GOLD_DARK);
        canvas.fill_rect(kx + 1, ky, 1, 3, pal::GOLD_DARK);
    }
}

fn render_center_table(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    view: &LiarsDeckView,
) {
    let table = Rect::new(10, 98, LOGICAL_W as i32 - 20, 154);
    draw_ritual_table_surface(canvas, table);

    let mat = Rect::new(table.x + 5, table.y + 5, table.w - 10, table.h - 10);
    draw_candle(canvas, mat.x + 8, mat.y + 6, app.tick);
    draw_candle(canvas, mat.x + mat.w - 14, mat.y + 6, app.tick + 13);

    // Top-center Target Medallion
    let badge = Rect::new(LOGICAL_W as i32 / 2 - 64, mat.y + 5, 128, 22);
    canvas.draw_carved_panel(
        badge,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::GOLD_BRIGHT,
        pal::INK,
        false,
    );
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        badge.y + 5,
        &format!("本轮真牌【{}】", view.target_rank.short_label()),
        1,
        pal::AMBER_BRIGHT,
        true,
    );

    let cx = LOGICAL_W as i32 / 2;
    let cy = mat.y + mat.h / 2 + 6;

    match view.stage {
        LiarsStage::Playing => {
            let fly_offset = (app.card_flight_t * app.card_flight_t * 34.0) as i32;
            let pile_cards = view.table_pile_count.min(6) as i32;
            if pile_cards == 0 {
                let slot = Rect::new(cx - 26, cy - 34, 52, 68);
                canvas.stroke_rect(slot.x, slot.y, slot.w, slot.h, pal::SIGIL_LINE);
                font.draw_centered(canvas, cx, cy - 6, "请先出牌", 1, pal::BONE_MUTED, true);
            } else {
                for i in 0..pile_cards {
                    let is_top = i == pile_cards - 1;
                    let dx = (i - pile_cards / 2) * 5;
                    let dy = if is_top { fly_offset } else { (i % 2) * 2 };
                    draw_card_back(canvas, Rect::new(cx - 26 + dx, cy - 38 + dy, 52, 68));
                }
            }

            if let Some(claim) = &view.last_claim {
                let claim_box = Rect::new(cx - 114, mat.y + mat.h - 26, 228, 22);
                canvas.draw_carved_panel(
                    claim_box,
                    pal::CABIN_WOOD,
                    pal::CABIN_DARK,
                    pal::GOLD_MID,
                    pal::INK,
                    false,
                );
                font.draw_centered(
                    canvas,
                    cx,
                    claim_box.y + 5,
                    &format!(
                        "{} 宣称 {}张「{}」 (桌共{}张)",
                        truncate_chars(&claim.player_name, 5),
                        claim.count,
                        view.target_rank.short_label(),
                        view.table_pile_count
                    ),
                    1,
                    pal::BONE_LIGHT,
                    true,
                );
            }
        }
        LiarsStage::Reveal => {
            if let Some(rev) = &view.reveal {
                let n = rev.revealed_cards.len() as i32;
                let cw = 52;
                let gap = 8;
                let total = n * cw + (n - 1) * gap;
                let sx = cx - total / 2;

                for (i, &card) in rev.revealed_cards.iter().enumerate() {
                    let card_t = ((app.reveal_t * 1.5) - i as f32 * 0.25).clamp(0.0, 1.0);
                    let x = sx + i as i32 * (cw + gap);
                    let y = cy - 36;
                    if card_t < 0.5 {
                        let scale = (1.0 - card_t * 2.0).max(0.1);
                        let w = (cw as f32 * scale) as i32;
                        draw_card_back(canvas, Rect::new(x + (cw - w) / 2, y, w.max(4), 68));
                    } else {
                        let valid = card.is_valid_for(view.target_rank);
                        draw_card_face(canvas, Rect::new(x, y, cw, 68), card, false, Some(valid));
                    }
                }

                let verdict = if rev.was_liar {
                    format!("抓到骗子! {} 上左轮!", truncate_chars(&rev.victim_name, 6))
                } else {
                    format!("全是真的! {} 冤枉好人!", truncate_chars(&rev.victim_name, 6))
                };
                let vbox = Rect::new(cx - 116, mat.y + mat.h - 26, 232, 22);
                let vcol = if rev.was_liar { pal::BLOOD_MID } else { pal::MOSS_MID };
                canvas.draw_carved_panel(vbox, darken(vcol, 35), pal::INK, vcol, pal::INK, false);
                font.draw_centered(canvas, cx, vbox.y + 5, &verdict, 1, pal::WHITE, true);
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
                cy - 8,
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
                        Rect::new(cx - 68, mat.y + mat.h - 32, 136, 28),
                        "扣动扳机!!",
                        pal::BLOOD_MID,
                        pal::BLOOD_BRIGHT,
                        pal::BLOOD_DARK,
                        pal::AMBER_BRIGHT,
                        false,
                        UiAction::PullTrigger,
                    );
                } else {
                    font.draw_centered(
                        canvas,
                        cx,
                        mat.y + mat.h - 22,
                        &format!("等待 {} 扣动扳机...", truncate_chars(&victim_name, 7)),
                        1,
                        pal::AMBER_BRIGHT,
                        true,
                    );
                }
            } else if let Some(shot) = &view.shot_outcome {
                let msg = if shot.was_lethal {
                    format!("砰!! {} 当场倒下!", truncate_chars(&shot.victim_name, 7))
                } else {
                    format!("咔哒~ 空枪! {} 活下来!", truncate_chars(&shot.victim_name, 7))
                };
                let col = if shot.was_lethal {
                    pal::BLOOD_BRIGHT
                } else {
                    pal::MOSS_BRIGHT
                };
                font.draw_centered(canvas, cx, mat.y + mat.h - 22, &msg, 1, col, true);
            }
        }
        LiarsStage::MatchOver => {
            if let Some(sum) = &view.summary {
                draw_small_crown(canvas, cx - 5, mat.y + 30);
                draw_avatar(canvas, cx - 18, mat.y + 39, sum.winner_avatar, 3, false);
                font.draw_centered(
                    canvas,
                    cx,
                    mat.y + 78,
                    &format!("{} 赢下林中小屋!", sum.winner_name),
                    1,
                    pal::AMBER_BRIGHT,
                    true,
                );
                font.draw_centered(
                    canvas,
                    cx,
                    mat.y + 94,
                    &truncate_chars(&sum.roast_line, 22),
                    1,
                    pal::BONE_LIGHT,
                    true,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx - 98, mat.y + mat.h - 30, 94, 25),
                    "再来一局!",
                    pal::MOSS_MID,
                    pal::MOSS_BRIGHT,
                    pal::MOSS_DARK,
                    pal::GOLD_BRIGHT,
                    false,
                    UiAction::StartGame,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx + 4, mat.y + mat.h - 30, 94, 25),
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

fn render_my_hud(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    me: &LiarsPlayerView,
    view: &LiarsDeckView,
) {
    // Player info + 4 crisp carved quick-emote buttons (y: 280..=304)
    draw_avatar(canvas, 12, 280, me.avatar, 2, !me.alive);
    font.draw_shadow(
        canvas,
        40,
        280,
        &truncate_chars(&me.name, 6),
        1,
        pal::AMBER_BRIGHT,
    );
    draw_chamber_pips(canvas, 40, 297, me.shots_fired, me.max_chambers, !me.alive);

    let emotes = [
        EmoteKind::Sus,
        EmoteKind::Smug,
        EmoteKind::Gg,
        EmoteKind::Fire,
    ];
    for (i, em) in emotes.iter().enumerate() {
        let er = Rect::new(124 + i as i32 * 52, 282, 49, 21);
        push_btn(
            app,
            canvas,
            font,
            er,
            em.label(),
            pal::WOOD_DEEP,
            pal::WOOD_LIGHT,
            pal::INK,
            pal::WOOD_MID,
            false,
            UiAction::SendEmote(*em),
        );
    }

    if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
        draw_emote_bubble(canvas, font, 28, 284, &em.text);
    }

    // Hand Cards (y: 315..=383, selected pops up to 308..=376 -> clean breathing gap above & below!)
    let is_my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;

    let hand = &view.your_hand;
    if !me.alive {
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            344,
            "你已倒下，继续吃瓜观战中...",
            1,
            pal::BLOOD_BRIGHT,
            true,
        );
    } else if hand.is_empty() {
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            344,
            "手牌已打空! 静待揭晓...",
            1,
            pal::MOSS_BRIGHT,
            true,
        );
    } else {
        let cw = 54;
        let ch = 68;
        let gap = 9;
        let total = hand.len() as i32 * cw + (hand.len() as i32 - 1) * gap;
        let sx = (LOGICAL_W as i32 - total) / 2;
        for (idx, &rank) in hand.iter().enumerate() {
            let selected = app.selected_cards.contains(&idx);
            let y_base = 315;
            let card_rect = Rect::new(
                sx + idx as i32 * (cw + gap),
                y_base - if selected { 7 } else { 0 },
                cw,
                ch,
            );
            let hovered = is_my_play_turn
                && !view.must_challenge
                && card_rect.contains(app.mouse_x, app.mouse_y);
            let draw_r = Rect::new(
                card_rect.x,
                card_rect.y - if hovered && !selected { 3 } else { 0 },
                cw,
                ch,
            );
            draw_card_face(canvas, draw_r, rank, selected, None);

            // Subtle emerald wax pip at top-right if card genuinely matches target rank
            if rank.is_valid_for(view.target_rank) {
                canvas.fill_rect(draw_r.x + cw - 9, draw_r.y + 5, 4, 4, pal::MOSS_MID);
                canvas.set_px(draw_r.x + cw - 8, draw_r.y + 6, pal::MOSS_BRIGHT);
            }

            if is_my_play_turn && !view.must_challenge {
                app.hitboxes.push(HitBox {
                    rect: draw_r,
                    action: UiAction::ToggleCard(idx),
                });
            }
        }
    }

    // Bottom Action Bar (y: 388..=414)
    let can_play = is_my_play_turn && !view.must_challenge && !app.selected_cards.is_empty();
    let can_challenge = is_my_play_turn && view.last_claim.is_some();

    let play_label = if view.must_challenge {
        "必须质疑上家!".to_string()
    } else if app.selected_cards.is_empty() {
        format!("选牌出「{}」", view.target_rank.short_label())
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
        Rect::new(12, 388, 174, 26),
        &play_label,
        pal::MOSS_MID,
        pal::MOSS_BRIGHT,
        pal::MOSS_DARK,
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
        Rect::new(192, 388, 136, 26),
        chal_label,
        pal::BLOOD_MID,
        pal::BLOOD_BRIGHT,
        pal::BLOOD_DARK,
        pal::AMBER_BRIGHT,
        !can_challenge,
        UiAction::Challenge,
    );
}

fn render_spectator_bar(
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
    let box_r = Rect::new(14, 300, LOGICAL_W as i32 - 28, 102);
    canvas.draw_carved_panel(
        box_r,
        pal::WOOD_DEEP,
        pal::CABIN_WOOD,
        pal::WOOD_LIGHT,
        pal::INK,
        true,
    );
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 314, "观战吃瓜席", 1, pal::AMBER_BRIGHT, true);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        336,
        "本局结束后将自动入座下一局",
        1,
        pal::BONE_MUTED,
        true,
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(68, 360, LOGICAL_W as i32 - 136, 28),
        if join_next { "✓ 下局自动上桌" } else { "仅观战 (点此加入)" },
        if join_next { pal::MOSS_MID } else { pal::WOOD_DEEP },
        if join_next { pal::MOSS_BRIGHT } else { pal::WOOD_LIGHT },
        pal::INK,
        pal::GOLD_BRIGHT,
        false,
        UiAction::ToggleJoinNext,
    );
}

fn render_leaderboard_modal(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::INK, 195);
    let modal = Rect::new(12, 22, LOGICAL_W as i32 - 24, LOGICAL_H as i32 - 44);
    canvas.draw_carved_panel(
        modal,
        pal::WOOD_DEEP,
        pal::CABIN_DARK,
        pal::GOLD_BRIGHT,
        pal::INK,
        true,
    );

    font.draw_shadow(canvas, modal.x + 12, modal.y + 10, "车队长期处刑榜", 1, pal::AMBER_BRIGHT);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + modal.w - 48, modal.y + 6, 38, 20),
        "关闭",
        pal::BLOOD_DARK,
        pal::BLOOD_BRIGHT,
        pal::INK,
        pal::BLOOD_MID,
        false,
        UiAction::ToggleLeaderboard,
    );

    canvas.fill_rect(modal.x + 10, modal.y + 30, modal.w - 20, 1, pal::WOOD_LIGHT);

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
            1,
            pal::BONE_MUTED,
            true,
        );
        return;
    }

    for (i, entry) in entries.iter().take(7).enumerate() {
        let ry = modal.y + 38 + i as i32 * 46;
        let row_r = Rect::new(modal.x + 10, ry, modal.w - 20, 42);
        let is_me = entry.device_id == app.config.device_id;
        canvas.draw_carved_panel(
            row_r,
            pal::CABIN_WOOD,
            pal::CABIN_DARK,
            if is_me { pal::AMBER_BRIGHT } else { pal::WOOD_MID },
            pal::INK,
            false,
        );
        draw_avatar(canvas, row_r.x + 6, row_r.y + 9, entry.avatar, 2, false);
        font.draw_shadow(
            canvas,
            row_r.x + 34,
            row_r.y + 5,
            &format!("#{} {} [{}]", i + 1, truncate_chars(&entry.name, 7), entry.title),
            1,
            if i == 0 { pal::AMBER_BRIGHT } else { pal::BONE_LIGHT },
        );
        let detail = format!(
            "{}胜/{}局({}%) 骗{} 抓{} 冤{}",
            entry.stats.wins,
            entry.stats.games_played,
            entry.stats.win_rate_pct(),
            entry.stats.bluffs_survived,
            entry.stats.liars_caught,
            entry.stats.false_challenges,
        );
        font.draw_shadow(canvas, row_r.x + 34, row_r.y + 22, &detail, 1, pal::BONE_MUTED);
    }
}

fn draw_emote_bubble(canvas: &mut Canvas, font: &PixelFont, cx: i32, y: i32, text: &str) {
    let w = font.measure(text, 1) + 12;
    let x = (cx - w / 2).clamp(4, LOGICAL_W as i32 - w - 4);
    let r = Rect::new(x, (y - 18).max(28), w, 18);
    canvas.draw_carved_panel(r, pal::PARCHMENT_HI, pal::PARCHMENT, pal::CARD_INK, pal::CARD_INK, false);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 3, text, 1, pal::CARD_INK, false);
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
