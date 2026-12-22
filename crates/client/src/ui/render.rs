use protocol::{
    AVATAR_COUNT, EmoteKind, GameView, LiarsDeckView, LiarsPlayerView, LiarsStage, LogEntry,
    LogKind, RevolverMode, RoomSnapshot,
};

use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::PixelFont;
use crate::ui::sprites::{
    draw_avatar, draw_card_back, draw_card_face, draw_revolver_cylinder,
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

    canvas.draw_tui_backdrop();

    match app.screen {
        Screen::Onboarding => render_profile_screen(app, canvas, font),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font),
    }

    if app.show_rules {
        render_rules_modal(app, canvas, font);
    } else if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    }

    // Crisp geometric pixel particles
    for p in &app.particles {
        let alpha = ((p.life / p.max_life).clamp(0.0, 1.0) * 255.0) as u8;
        canvas.fill_rect_alpha(p.x as i32, p.y as i32, p.size, p.size, p.color, alpha);
    }

    // Crimson screen flash on lethal shot
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 115.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::DANGER, a);
    }

    // Auto-wrapped toast notification (never overflows!)
    if let Some((msg, _)) = &app.toast {
        let lines = font.wrap_lines(msg, LOGICAL_W as i32 - 56);
        let max_lw = lines.iter().map(|l| font.measure(l, 1)).max().unwrap_or(60);
        let w = (max_lw + 20).min(LOGICAL_W as i32 - 24);
        let h = 10 + lines.len() as i32 * 14;
        let r = Rect::new((LOGICAL_W as i32 - w) / 2, 28, w, h);
        canvas.draw_tui_box(r, pal::DANGER_DIM, pal::DANGER, font, None, None);
        for (i, line) in lines.iter().enumerate() {
            font.draw_centered(canvas, r.x + r.w / 2, r.y + 5 + i as i32 * 14, line, 1, pal::WHITE, false);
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
    fill: u32,
    border: u32,
    accent: u32,
    text_col: u32,
    disabled: bool,
    action: UiAction,
) {
    let hovered = !disabled && r.contains(app.mouse_x, app.mouse_y);
    canvas.draw_tui_button(r, fill, border, accent, hovered, disabled);
    let col = if disabled { pal::FG_DIM } else { text_col };
    let dy = if hovered { -1 } else { 0 };
    font.draw_centered(
        canvas,
        r.x + r.w / 2,
        r.y + (r.h - 12) / 2 + dy,
        label,
        1,
        col,
        false,
    );
    if !disabled {
        app.hitboxes.push(HitBox { rect: r, action });
    }
}

fn render_top_bar(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    left_label: &str,
    show_restart: bool,
) {
    canvas.fill_rect(0, 0, LOGICAL_W as i32, 24, pal::SURFACE);
    canvas.fill_rect(0, 23, LOGICAL_W as i32, 1, pal::BORDER);

    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::OK,
        NetStatus::Connecting => pal::ACCENT,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::DANGER,
    };
    canvas.fill_rect(8, 9, 5, 5, dot_col);
    font.draw(canvas, 18, 6, left_label, 1, pal::FG);

    let mut rx = LOGICAL_W as i32 - 6;

    // Mute toggle
    let mw = 26;
    rx -= mw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 3, mw, 18),
        if app.config.muted { "静" } else { "音" },
        pal::SURFACE_ALT,
        pal::BORDER,
        pal::BORDER_HI,
        if app.config.muted { pal::FG_DIM } else { pal::FG },
        false,
        UiAction::ToggleMute,
    );
    rx -= 3;

    // Leaderboard modal button
    let bw = 36;
    rx -= bw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 3, bw, 18),
        "排行",
        if app.show_leaderboard { pal::ACCENT_DIM } else { pal::SURFACE_ALT },
        if app.show_leaderboard { pal::ACCENT } else { pal::BORDER },
        pal::ACCENT,
        pal::ACCENT,
        false,
        UiAction::ToggleLeaderboard,
    );
    rx -= 3;

    // Rules modal button
    rx -= bw;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 3, bw, 18),
        "规则",
        if app.show_rules { pal::INFO_DIM } else { pal::SURFACE_ALT },
        if app.show_rules { pal::INFO } else { pal::BORDER },
        pal::INFO,
        pal::INFO,
        false,
        UiAction::ToggleRules,
    );
    rx -= 3;

    // Context button: 重开 (in game) or 档案 (in lobby)
    rx -= bw;
    if show_restart {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 3, bw, 18),
            "重开",
            pal::DANGER_DIM,
            pal::DANGER,
            pal::DANGER,
            pal::DANGER,
            false,
            UiAction::RestartToLobby,
        );
    } else {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 3, bw, 18),
            "档案",
            pal::SURFACE_ALT,
            pal::BORDER,
            pal::BORDER_HI,
            pal::FG_MUTED,
            false,
            UiAction::OpenProfileEdit,
        );
    }
}

/// Clean, zero-fluff TUI Profile / Login Screen — just `QUEUE` + inputs + Enter.
fn render_profile_screen(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    // Minimalist typographic header
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 18, "QUEUE", 2, pal::ACCENT, true);

    let panel = Rect::new(18, 56, LOGICAL_W as i32 - 36, 362);
    canvas.draw_tui_box(
        panel,
        pal::SURFACE,
        pal::BORDER_HI,
        font,
        Some(("PROFILE", pal::FG_MUTED)),
        None,
    );

    // Nickname
    font.draw(canvas, 32, 74, "昵称", 1, pal::FG_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(32, 90, LOGICAL_W as i32 - 64, 24),
        InputField::Name,
        &app.draft_name.clone(),
        "输入昵称",
    );

    // 8 crisp pixel avatars (4 x 2)
    font.draw(canvas, 32, 126, "头像", 1, pal::FG_MUTED);
    for i in 0..AVATAR_COUNT {
        let col = (i % 4) as i32;
        let row = (i / 4) as i32;
        let r = Rect::new(32 + col * 76, 142 + row * 44, 68, 38);
        let selected = app.draft_avatar == i;
        let hovered = r.contains(app.mouse_x, app.mouse_y);
        let fill = if selected {
            pal::ACCENT_DIM
        } else if hovered {
            pal::SURFACE_ALT
        } else {
            pal::BG
        };
        let bd = if selected {
            pal::ACCENT
        } else if hovered {
            pal::BORDER_HI
        } else {
            pal::BORDER
        };
        canvas.draw_tui_box(r, fill, bd, font, None, None);
        draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + (r.h - 24) / 2, i, 2, false);
        app.hitboxes.push(HitBox {
            rect: r,
            action: UiAction::PickAvatar(i),
        });
    }

    // Room
    font.draw(canvas, 32, 240, "房间", 1, pal::FG_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(32, 256, LOGICAL_W as i32 - 64, 24),
        InputField::Room,
        &app.draft_room.clone(),
        "tavern",
    );

    // Server
    font.draw(canvas, 32, 290, "服务器", 1, pal::FG_MUTED);
    draw_input_box(
        app,
        canvas,
        font,
        Rect::new(32, 306, LOGICAL_W as i32 - 64, 24),
        InputField::Server,
        &app.draft_server.clone(),
        "127.0.0.1:7777",
    );

    // Confirm button
    push_btn(
        app,
        canvas,
        font,
        Rect::new(32, 354, LOGICAL_W as i32 - 64, 34),
        "[ 进入大厅 ]",
        pal::OK_DIM,
        pal::OK,
        pal::OK,
        pal::OK,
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
    let bd = if focused { pal::ACCENT } else { pal::BORDER };
    canvas.draw_tui_box(r, pal::BG, bd, font, None, None);

    let display = if focused && !app.ime_preedit.is_empty() {
        format!("{value}[{}]", app.ime_preedit)
    } else {
        value.to_string()
    };

    if display.is_empty() {
        font.draw(canvas, r.x + 8, r.y + 6, placeholder, 1, pal::FG_DIM);
    } else {
        font.draw(canvas, r.x + 8, r.y + 6, &display, 1, pal::FG);
    }

    if focused && (app.tick % 2 == 0) {
        let tw = font.measure(&display, 1);
        let cx = (r.x + 9 + tw).min(r.x + r.w - 6);
        canvas.fill_rect(cx, r.y + 5, 2, 13, pal::ACCENT);
    }

    app.hitboxes.push(HitBox {
        rect: r,
        action: UiAction::FocusField(field),
    });
}

fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    let header = format!("QUEUE • #{}", app.config.room_id);
    render_top_bar(app, canvas, font, &header, false);

    let snap_opt = app.snapshot.clone();
    let seats = snap_opt.as_ref().map(|s| s.seats.clone()).unwrap_or_default();
    let online_cnt = seats.iter().filter(|s| s.online).count();
    let rev_mode = snap_opt
        .as_ref()
        .map(|s| s.revolver_mode)
        .unwrap_or(RevolverMode::Fast4);

    let net_tag = match &app.net_status {
        NetStatus::Connected => ("在线", pal::OK),
        NetStatus::Connecting => ("连接中...", pal::ACCENT),
        NetStatus::Disconnected | NetStatus::Error(_) => ("重连中...", pal::DANGER),
    };

    // 1. Seats TUI Panel (y: 38..=214)
    let seat_box = Rect::new(12, 38, LOGICAL_W as i32 - 24, 176);
    let seat_title = format!("SEATS {}/6", online_cnt.min(6));
    canvas.draw_tui_box(
        seat_box,
        pal::SURFACE,
        pal::BORDER_HI,
        font,
        Some((&seat_title, pal::ACCENT)),
        Some(net_tag),
    );

    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(22 + col * 160, 52 + row * 50, 156, 44);
        if let Some(seat) = seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            let bd = if is_me { pal::ACCENT } else { pal::BORDER };
            canvas.draw_tui_box(sr, pal::SURFACE_ALT, bd, font, None, None);
            draw_avatar(canvas, sr.x + 8, sr.y + 10, seat.avatar, 2, !seat.online);
            font.draw(
                canvas,
                sr.x + 38,
                sr.y + 7,
                &truncate_chars(&seat.name, 7),
                1,
                if is_me { pal::ACCENT } else { pal::FG },
            );
            let sub = if !seat.online {
                "离线".to_string()
            } else {
                format!("[{}]", seat.title)
            };
            font.draw(
                canvas,
                sr.x + 38,
                sr.y + 24,
                &sub,
                1,
                if !seat.online { pal::DANGER } else { pal::FG_MUTED },
            );
        } else {
            canvas.draw_tui_box(sr, pal::BG, 0x1D232E, font, None, None);
            font.draw_centered(canvas, sr.x + sr.w / 2, sr.y + 16, "空位", 1, pal::FG_DIM, false);
        }
    }

    // 2. Mode & Start Controls (y: 226..=324)
    let ctrl_box = Rect::new(12, 226, LOGICAL_W as i32 - 24, 98);
    canvas.draw_tui_box(
        ctrl_box,
        pal::SURFACE,
        pal::BORDER,
        font,
        Some(("MODE", pal::FG_MUTED)),
        Some((if online_cnt >= 5 { "30张牌" } else { "20张牌" }, pal::FG_DIM)),
    );

    let fast_active = rev_mode == RevolverMode::Fast4;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(24, 242, 152, 26),
        if fast_active { "▸ 极速 4 发" } else { "极速 4 发" },
        if fast_active { pal::ACCENT_DIM } else { pal::BG },
        if fast_active { pal::ACCENT } else { pal::BORDER },
        pal::ACCENT,
        if fast_active { pal::ACCENT } else { pal::FG_MUTED },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(184, 242, 152, 26),
        if !fast_active { "▸ 经典 6 发" } else { "经典 6 发" },
        if !fast_active { pal::ACCENT_DIM } else { pal::BG },
        if !fast_active { pal::ACCENT } else { pal::BORDER },
        pal::ACCENT,
        if !fast_active { pal::ACCENT } else { pal::FG_MUTED },
        false,
        UiAction::SetRevolverMode(RevolverMode::Classic6),
    );

    let can_start = online_cnt >= 2;
    let start_label = if online_cnt >= 2 {
        format!("[ 开始对局 • {}人 ]", online_cnt.min(6))
    } else {
        "等待至少 2 人就座".to_string()
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(24, 278, LOGICAL_W as i32 - 48, 34),
        &start_label,
        pal::OK_DIM,
        pal::OK,
        pal::OK,
        pal::OK,
        !can_start,
        UiAction::StartGame,
    );

    // 3. Room Event Log (y: 336..=430)
    let log_r = Rect::new(12, 336, LOGICAL_W as i32 - 24, 94);
    let room_logs = snap_opt.map(|s| s.room_log).unwrap_or_default();
    render_log_box(app, canvas, font, log_r, "LOG", &room_logs);
}

fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    let Some(snap) = app.snapshot.clone() else {
        render_top_bar(app, canvas, font, "QUEUE", true);
        return;
    };
    let Some(GameView::LiarsDeck(view)) = snap.game_view.clone() else {
        render_lobby(app, canvas, font);
        return;
    };

    let header = format!(
        "QUEUE • R{} • [{}]",
        view.hand_number,
        view.target_rank.short_label()
    );
    render_top_bar(app, canvas, font, &header, true);

    let my_id = app.config.device_id.clone();
    let me_opt = view.players.iter().find(|p| p.device_id == my_id).cloned();
    let opponents: Vec<LiarsPlayerView> = view
        .players
        .iter()
        .filter(|p| p.device_id != my_id)
        .cloned()
        .collect();

    // 1. Opponents strip (y: 30..=90)
    render_opponents(app, canvas, font, &opponents, &view);

    // 2. Minimalist TUI Table Arena (y: 98..=226)
    render_center_table(app, canvas, font, &view);

    // 3. Dedicated Scrollable Auto-Wrapping Event Log Feed (y: 234..=294)
    let log_r = Rect::new(10, 234, LOGICAL_W as i32 - 20, 60);
    render_log_box(app, canvas, font, log_r, "LOG", &view.event_log);

    // 4. Bottom Player HUD + Hand + Actions (y: 298..=434)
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
    let total_w = LOGICAL_W as i32 - 20;
    let gap = 6;
    let card_w = ((total_w - gap * (count as i32 - 1)) / count as i32).min(168);
    let row_w = card_w * count as i32 + gap * (count as i32 - 1);
    let start_x = (LOGICAL_W as i32 - row_w) / 2;

    for (i, opp) in opponents.iter().enumerate() {
        let r = Rect::new(start_x + i as i32 * (card_w + gap), 30, card_w, 60);
        let is_turn = view.turn_player_id.as_deref() == Some(opp.device_id.as_str());
        let bd = if !opp.alive {
            pal::DANGER_DIM
        } else if is_turn {
            pal::ACCENT
        } else {
            pal::BORDER
        };
        let fill = if !opp.alive {
            pal::BG
        } else if is_turn {
            pal::SURFACE_ALT
        } else {
            pal::SURFACE
        };
        canvas.draw_tui_box(r, fill, bd, font, None, None);

        let compact = count >= 4;
        if compact {
            draw_avatar(canvas, r.x + (r.w - 24) / 2, r.y + 4, opp.avatar, 2, !opp.alive);
            let nm = if is_turn {
                format!("▸{}", truncate_chars(&opp.name, 4))
            } else {
                truncate_chars(&opp.name, 4)
            };
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 29,
                &nm,
                1,
                if is_turn {
                    pal::ACCENT
                } else if opp.alive {
                    pal::FG
                } else {
                    pal::FG_DIM
                },
                false,
            );
            let sub = if !opp.alive {
                "出局".to_string()
            } else {
                format!("{}张", opp.card_count)
            };
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 42,
                &sub,
                1,
                if !opp.alive { pal::DANGER } else { pal::OK },
                false,
            );
        } else {
            draw_avatar(canvas, r.x + 7, r.y + 8, opp.avatar, 2, !opp.alive);
            let tx = r.x + 36;
            let name_txt = if is_turn {
                format!("▸ {}", truncate_chars(&opp.name, 6))
            } else {
                truncate_chars(&opp.name, 7)
            };
            font.draw(
                canvas,
                tx,
                r.y + 6,
                &name_txt,
                1,
                if is_turn {
                    pal::ACCENT
                } else if opp.alive {
                    pal::FG
                } else {
                    pal::FG_DIM
                },
            );
            let sub = if !opp.online {
                "离线".to_string()
            } else if !opp.alive {
                "已出局".to_string()
            } else {
                format!("手牌 {} 张", opp.card_count)
            };
            font.draw(
                canvas,
                tx,
                r.y + 22,
                &sub,
                1,
                if !opp.alive || !opp.online { pal::DANGER } else { pal::OK },
            );
            font.draw(
                canvas,
                tx,
                r.y + 39,
                &format!("弹仓 {}/{}", opp.shots_fired, opp.max_chambers),
                1,
                pal::FG_MUTED,
            );
            draw_chamber_pips(
                canvas,
                tx + 58,
                r.y + 42,
                opp.shots_fired,
                opp.max_chambers,
                !opp.alive,
            );
        }

        if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
            draw_emote_bubble(canvas, font, r.x + r.w - 26, r.y + r.h - 2, &em.text);
        }
    }
}

fn draw_chamber_pips(canvas: &mut Canvas, x: i32, y: i32, fired: u8, total: u8, dead: bool) {
    for i in 0..total {
        let px = x + i as i32 * 7;
        let col = if dead && i + 1 == fired {
            pal::DANGER
        } else if i < fired {
            pal::FG_DIM
        } else {
            pal::ACCENT
        };
        canvas.fill_rect(px, y, 5, 5, col);
    }
}

fn render_center_table(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    view: &LiarsDeckView,
) {
    let table = Rect::new(10, 98, LOGICAL_W as i32 - 20, 128);
    let right_tag = format!("目标[{}] • 牌堆{}", view.target_rank.short_label(), view.deck_size);
    let border_col = match view.stage {
        LiarsStage::Reveal => pal::INFO,
        LiarsStage::Revolver => pal::DANGER,
        LiarsStage::MatchOver => pal::ACCENT,
        _ => {
            if app.is_my_turn() {
                pal::ACCENT
            } else {
                pal::BORDER_HI
            }
        }
    };
    canvas.draw_tui_box(
        table,
        pal::SURFACE,
        border_col,
        font,
        Some(("TABLE", pal::FG_MUTED)),
        Some((&right_tag, pal::ACCENT)),
    );

    let cx = LOGICAL_W as i32 / 2;
    let cy = table.y + 56;

    match view.stage {
        LiarsStage::Playing => {
            // Smooth cubic ease-out card flight
            let eased = app.card_flight_t * app.card_flight_t * app.card_flight_t;
            let fly_offset = (eased * 34.0) as i32;
            let pile_cards = view.table_pile_count.min(6) as i32;
            if pile_cards == 0 {
                let slot = Rect::new(cx - 27, cy - 34, 54, 68);
                canvas.stroke_rect(slot.x, slot.y, slot.w, slot.h, pal::BORDER);
                font.draw_centered(canvas, cx, cy - 6, "等待出牌", 1, pal::FG_DIM, false);
            } else {
                for i in 0..pile_cards {
                    let is_top = i == pile_cards - 1;
                    let dx = (i - pile_cards / 2) * 5;
                    let dy = if is_top { fly_offset } else { (i % 2) * 2 };
                    draw_card_back(canvas, Rect::new(cx - 27 + dx, cy - 34 + dy, 54, 68));
                }
            }

            if let Some(claim) = &view.last_claim {
                let line = format!(
                    "{} ▸ 宣称 {} 张 [{}]  (桌面共 {} 张)",
                    truncate_chars(&claim.player_name, 7),
                    claim.count,
                    view.target_rank.short_label(),
                    view.table_pile_count
                );
                font.draw_centered(canvas, cx, table.y + table.h - 20, &line, 1, pal::FG, false);
            } else if let Some(tid) = &view.turn_player_id {
                let name = view
                    .players
                    .iter()
                    .find(|p| &p.device_id == tid)
                    .map(|p| p.name.as_str())
                    .unwrap_or("");
                let line = format!("轮到 {} 先手出牌", truncate_chars(name, 8));
                font.draw_centered(canvas, cx, table.y + table.h - 20, &line, 1, pal::ACCENT, false);
            }
        }
        LiarsStage::Reveal => {
            if let Some(rev) = &view.reveal {
                let n = rev.revealed_cards.len() as i32;
                let cw = 54;
                let gap = 10;
                let total = n * cw + (n - 1) * gap;
                let sx = cx - total / 2;

                for (i, &card) in rev.revealed_cards.iter().enumerate() {
                    let card_t = ((app.reveal_t * 1.5) - i as f32 * 0.22).clamp(0.0, 1.0);
                    let x = sx + i as i32 * (cw + gap);
                    let y = cy - 34;
                    if card_t < 0.5 {
                        let scale = (1.0 - card_t * 2.0).max(0.08);
                        let w = (cw as f32 * scale) as i32;
                        draw_card_back(canvas, Rect::new(x + (cw - w) / 2, y, w.max(4), 68));
                    } else {
                        let valid = card.is_valid_for(view.target_rank);
                        draw_card_face(canvas, Rect::new(x, y, cw, 68), card, false, Some(valid));
                    }
                }

                let (verdict, col) = if rev.was_liar {
                    (format!("[✗ 假牌] {} 接受左轮惩罚", truncate_chars(&rev.victim_name, 7)), pal::DANGER)
                } else {
                    (format!("[✓ 全真] {} 质疑失败上左轮", truncate_chars(&rev.victim_name, 7)), pal::OK)
                };
                font.draw_centered(canvas, cx, table.y + table.h - 20, &verdict, 1, col, false);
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
                cy - 4,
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
                        Rect::new(cx - 72, table.y + table.h - 32, 144, 24),
                        "[ 扣动扳机 ]",
                        pal::DANGER_DIM,
                        pal::DANGER,
                        pal::DANGER,
                        pal::DANGER,
                        false,
                        UiAction::PullTrigger,
                    );
                } else {
                    font.draw_centered(
                        canvas,
                        cx,
                        table.y + table.h - 20,
                        &format!("等待 {} 扣动扳机 ({}/{})", truncate_chars(&victim_name, 8), fired + 1, max_ch),
                        1,
                        pal::ACCENT,
                        false,
                    );
                }
            } else if let Some(shot) = &view.shot_outcome {
                let (msg, col) = if shot.was_lethal {
                    (format!("[砰!] {} 中弹淘汰", truncate_chars(&shot.victim_name, 8)), pal::DANGER)
                } else {
                    (format!("[咔哒] 空枪 • {} 存活", truncate_chars(&shot.victim_name, 8)), pal::OK)
                };
                font.draw_centered(canvas, cx, table.y + table.h - 20, &msg, 1, col, false);
            }
        }
        LiarsStage::MatchOver => {
            if let Some(sum) = &view.summary {
                draw_avatar(canvas, cx - 18, table.y + 14, sum.winner_avatar, 3, false);
                font.draw_centered(
                    canvas,
                    cx,
                    table.y + 54,
                    &format!("WINNER: {}", sum.winner_name),
                    1,
                    pal::ACCENT,
                    false,
                );
                let roast_lines = font.wrap_lines(&sum.roast_line, table.w - 28);
                if let Some(first) = roast_lines.first() {
                    font.draw_centered(canvas, cx, table.y + 72, first, 1, pal::FG_MUTED, false);
                }
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx - 102, table.y + table.h - 30, 96, 24),
                    "[ 再来一局 ]",
                    pal::OK_DIM,
                    pal::OK,
                    pal::OK,
                    pal::OK,
                    false,
                    UiAction::StartGame,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx + 6, table.y + table.h - 30, 96, 24),
                    "[ 回大厅 ]",
                    pal::SURFACE_ALT,
                    pal::BORDER_HI,
                    pal::FG_MUTED,
                    pal::FG,
                    false,
                    UiAction::RestartToLobby,
                );
            }
        }
    }
}

/// Complete, auto-wrapping, scrollable TUI Event Log box.
/// Every message wraps cleanly across lines — zero truncated or hidden text!
fn render_log_box(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    r: Rect,
    title: &str,
    entries: &[LogEntry],
) {
    let inner_w = r.w - 30;
    let mut wrapped: Vec<(u32, String)> = Vec::new();
    for entry in entries {
        let (prefix, col) = match entry.kind {
            LogKind::System => ("• ", pal::INFO),
            LogKind::Play => ("> ", pal::FG),
            LogKind::Challenge => ("! ", pal::ACCENT),
            LogKind::VerdictGood => ("✓ ", pal::OK),
            LogKind::VerdictBad => ("✗ ", pal::DANGER),
            LogKind::ShotSafe => ("* ", pal::OK),
            LogKind::ShotLethal => ("× ", pal::DANGER),
            LogKind::Win => ("★ ", pal::ACCENT),
        };
        let full = format!("{prefix}{}", entry.text);
        for line in font.wrap_lines(&full, inner_w) {
            wrapped.push((col, line));
        }
    }

    let line_h = 13;
    let visible_rows = ((r.h - 10) / line_h).max(1) as usize;
    let max_scroll = wrapped.len().saturating_sub(visible_rows);
    if app.log_scroll > max_scroll {
        app.log_scroll = max_scroll;
    }

    let scroll_tag = if max_scroll > 0 {
        if app.log_scroll == 0 {
            Some(("最新", pal::FG_DIM))
        } else {
            Some(("历史", pal::ACCENT))
        }
    } else {
        None
    };
    canvas.draw_tui_box(
        r,
        pal::BG,
        pal::BORDER,
        font,
        Some((title, pal::FG_DIM)),
        scroll_tag,
    );

    if wrapped.is_empty() {
        font.draw(canvas, r.x + 8, r.y + 10, "• 等待事件...", 1, pal::FG_DIM);
    } else {
        let end = wrapped.len().saturating_sub(app.log_scroll);
        let start = end.saturating_sub(visible_rows);
        for (row_idx, (col, text)) in wrapped[start..end].iter().enumerate() {
            let is_newest = app.log_scroll == 0 && (start + row_idx + 1 == wrapped.len());
            let draw_col = if is_newest { *col } else { pal::FG_MUTED };
            font.draw(
                canvas,
                r.x + 8,
                r.y + 7 + row_idx as i32 * line_h,
                text,
                1,
                draw_col,
            );
        }
    }

    // Compact scroll up / down micro-buttons on right margin when history overflows
    if max_scroll > 0 {
        let bx = r.x + r.w - 18;
        let up_r = Rect::new(bx, r.y + 6, 14, 18);
        let dn_r = Rect::new(bx, r.y + r.h - 24, 14, 18);
        push_btn(
            app,
            canvas,
            font,
            up_r,
            "▲",
            pal::SURFACE,
            pal::BORDER,
            pal::ACCENT,
            pal::FG_MUTED,
            app.log_scroll >= max_scroll,
            UiAction::ScrollLog(2),
        );
        push_btn(
            app,
            canvas,
            font,
            dn_r,
            "▼",
            pal::SURFACE,
            pal::BORDER,
            pal::ACCENT,
            pal::FG_MUTED,
            app.log_scroll == 0,
            UiAction::ScrollLog(-2),
        );
    }
}

fn render_my_hud(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &PixelFont,
    me: &LiarsPlayerView,
    view: &LiarsDeckView,
) {
    // Player strip + 4 sleek minimal TUI quick-emote chips (y: 298..=320)
    draw_avatar(canvas, 12, 298, me.avatar, 2, !me.alive);
    font.draw(
        canvas,
        40,
        298,
        &truncate_chars(&me.name, 7),
        1,
        if app.is_my_turn() { pal::ACCENT } else { pal::FG },
    );
    draw_chamber_pips(canvas, 40, 314, me.shots_fired, me.max_chambers, !me.alive);

    let emotes = [
        (EmoteKind::Sus, "在演"),
        (EmoteKind::Smug, "稳了"),
        (EmoteKind::Gg, "寄了"),
        (EmoteKind::Fire, "快点"),
    ];
    for (i, (em, short)) in emotes.iter().enumerate() {
        let er = Rect::new(152 + i as i32 * 50, 300, 46, 20);
        push_btn(
            app,
            canvas,
            font,
            er,
            short,
            pal::SURFACE,
            pal::BORDER,
            pal::BORDER_HI,
            pal::FG_MUTED,
            false,
            UiAction::SendEmote(*em),
        );
    }

    if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
        draw_emote_bubble(canvas, font, 28, 300, &em.text);
    }

    // Smoothly lifting Hand Cards (y: 334..=402, lifted smoothly up to 326..=394)
    let is_my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;

    let hand = &view.your_hand;
    if !me.alive {
        font.draw_centered(canvas, LOGICAL_W as i32 / 2, 360, "已淘汰 • 观战中", 1, pal::DANGER, false);
    } else if hand.is_empty() {
        font.draw_centered(canvas, LOGICAL_W as i32 / 2, 360, "手牌已打空", 1, pal::OK, false);
    } else {
        let cw = 54;
        let ch = 68;
        let gap = 12;
        let total = hand.len() as i32 * cw + (hand.len() as i32 - 1) * gap;
        let sx = (LOGICAL_W as i32 - total) / 2;
        for (idx, &rank) in hand.iter().enumerate() {
            let selected = app.selected_cards.contains(&idx);
            let hit_rect = Rect::new(sx + idx as i32 * (cw + gap), 326, cw, ch + 8);
            if is_my_play_turn && !view.must_challenge && hit_rect.contains(app.mouse_x, app.mouse_y)
            {
                app.hovered_card = Some(idx);
            }
            let lift = app.card_lift.get(idx).copied().unwrap_or(0.0).round() as i32;
            let draw_r = Rect::new(sx + idx as i32 * (cw + gap), 334 - lift, cw, ch);
            draw_card_face(canvas, draw_r, rank, selected, None);

            // Subtle mint dot on top-right of cards matching current target rank
            if rank.is_valid_for(view.target_rank) {
                canvas.fill_rect(draw_r.x + cw - 9, draw_r.y + 5, 4, 4, pal::OK);
            }

            if is_my_play_turn && !view.must_challenge {
                app.hitboxes.push(HitBox {
                    rect: draw_r,
                    action: UiAction::ToggleCard(idx),
                });
            }
        }
    }

    // Bottom Action Bar (y: 408..=434)
    let can_play = is_my_play_turn && !view.must_challenge && !app.selected_cards.is_empty();
    let can_challenge = is_my_play_turn && view.last_claim.is_some();

    let play_label = if view.must_challenge {
        "仅剩你有牌 • 必须质疑".to_string()
    } else if app.selected_cards.is_empty() {
        format!("选牌出 [{}]", view.target_rank.short_label())
    } else {
        format!(
            "[ 出 {} 张 {} ]",
            app.selected_cards.len(),
            view.target_rank.short_label()
        )
    };

    push_btn(
        app,
        canvas,
        font,
        Rect::new(10, 408, 194, 26),
        &play_label,
        pal::OK_DIM,
        pal::OK,
        pal::OK,
        pal::OK,
        !can_play,
        UiAction::PlaySelectedCards,
    );

    let chal_label = if view.must_challenge {
        "[ ▸ 必须开牌 ]"
    } else {
        "[ 质疑 • 开牌 ]"
    };
    push_btn(
        app,
        canvas,
        font,
        Rect::new(210, 408, 140, 26),
        chal_label,
        pal::DANGER_DIM,
        pal::DANGER,
        pal::DANGER,
        pal::DANGER,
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
    let box_r = Rect::new(10, 310, LOGICAL_W as i32 - 20, 114);
    canvas.draw_tui_box(
        box_r,
        pal::SURFACE,
        pal::BORDER,
        font,
        Some(("SPECTATOR", pal::FG_MUTED)),
        None,
    );
    font.draw_centered(canvas, LOGICAL_W as i32 / 2, 336, "当前对局进行中，正在观战", 1, pal::FG, false);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(76, 370, LOGICAL_W as i32 - 152, 28),
        if join_next { "✓ 下局自动入座" } else { "仅观战 (点击加入)" },
        if join_next { pal::OK_DIM } else { pal::SURFACE_ALT },
        if join_next { pal::OK } else { pal::BORDER_HI },
        pal::OK,
        if join_next { pal::OK } else { pal::FG_MUTED },
        false,
        UiAction::ToggleJoinNext,
    );
}

/// Detailed 2-page interactive TUI Rules Manual Modal (`[ 规则 ]`).
fn render_rules_modal(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 200);
    let modal = Rect::new(14, 24, LOGICAL_W as i32 - 28, LOGICAL_H as i32 - 48);
    let page_tag = format!("{} / 2", app.rules_page + 1);
    canvas.draw_tui_box(
        modal,
        pal::SURFACE,
        pal::INFO,
        font,
        Some(("游戏规则", pal::INFO)),
        Some((&page_tag, pal::FG_MUTED)),
    );

    // Tab buttons + Close button
    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + 12, modal.y + 12, 92, 22),
        if app.rules_page == 0 { "▸ 基础玩法" } else { "基础玩法" },
        if app.rules_page == 0 { pal::INFO_DIM } else { pal::BG },
        if app.rules_page == 0 { pal::INFO } else { pal::BORDER },
        pal::INFO,
        if app.rules_page == 0 { pal::INFO } else { pal::FG_MUTED },
        false,
        UiAction::SetRulesPage(0),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + 110, modal.y + 12, 92, 22),
        if app.rules_page == 1 { "▸ 惩罚与细节" } else { "惩罚与细节" },
        if app.rules_page == 1 { pal::INFO_DIM } else { pal::BG },
        if app.rules_page == 1 { pal::INFO } else { pal::BORDER },
        pal::INFO,
        if app.rules_page == 1 { pal::INFO } else { pal::FG_MUTED },
        false,
        UiAction::SetRulesPage(1),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + modal.w - 48, modal.y + 12, 36, 22),
        "关闭",
        pal::DANGER_DIM,
        pal::DANGER,
        pal::DANGER,
        pal::DANGER,
        false,
        UiAction::ToggleRules,
    );

    canvas.fill_rect(modal.x + 10, modal.y + 40, modal.w - 20, 1, pal::BORDER);

    let sections: &[(&str, &str)] = if app.rules_page == 0 {
        &[
            ("1. 胜利目标", "2-6人同桌博弈，依靠嘴炮忽悠与识破谎言，成为最后存活的玩家。"),
            ("2. 牌堆与手牌", "2-4人局共20张牌(6Q/6K/6A/2★)；5-6人局共30张牌(9Q/9K/9A/3★)。每轮存活玩家各发5张牌。"),
            ("3. 真牌与万能牌", "每轮随机指定 Q / K / A 之一为「本轮真牌」。★(小丑)为万能牌，可当作任意真牌。手牌右上角绿点标记表示该牌为真牌。"),
            ("4. 轮到你时的操作", "• 出牌：选1~3张牌扣在桌上，统一声称它们全是本轮真牌（可真出，也可全瞎演）。\n• 质疑：怀疑上家在撒谎时点击「质疑」，立即翻开上家刚打出的牌。"),
        ]
    } else {
        &[
            ("5. 翻牌判定", "• 翻出的牌里只要有任意1张假牌：出牌者撒谎被抓，由出牌者上左轮。\n• 翻出的牌全为真牌或★：质疑者冤枉好人，由质疑者自己上左轮。"),
            ("6. 左轮轮盘惩罚", "每名玩家有独立弹仓（极速4发 / 经典6发），其中藏有1发实弹。每次受罚扣动一次扳机：\n• 空枪：存活，并由你先手开启新一轮发牌。\n• 中弹：当场出局，剩余玩家继续直至决出唯一胜者。"),
            ("7. 特殊与排队机制", "• 强制开牌：若其他人都打空手牌，最后剩牌的玩家必须质疑上家。\n• 无回合倒计时：排到主游戏直接切屏即可，只要还有1人未关窗，对局永久保留；全员关窗10秒后自动清局。"),
        ]
    };

    let mut cy = modal.y + 50;
    let max_w = modal.w - 28;
    for (heading, body) in sections {
        font.draw(canvas, modal.x + 14, cy, heading, 1, pal::ACCENT);
        cy += 16;
        for line in font.wrap_lines(body, max_w) {
            font.draw(canvas, modal.x + 14, cy, &line, 1, pal::FG);
            cy += 14;
        }
        cy += 8;
    }
}

/// On-demand persistent Squad Leaderboard Modal (`[ 排行 ]`).
fn render_leaderboard_modal(app: &mut AppState, canvas: &mut Canvas, font: &PixelFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 200);
    let modal = Rect::new(14, 24, LOGICAL_W as i32 - 28, LOGICAL_H as i32 - 48);
    canvas.draw_tui_box(
        modal,
        pal::SURFACE,
        pal::ACCENT,
        font,
        Some(("排行榜", pal::ACCENT)),
        None,
    );

    push_btn(
        app,
        canvas,
        font,
        Rect::new(modal.x + modal.w - 48, modal.y + 10, 36, 20),
        "关闭",
        pal::DANGER_DIM,
        pal::DANGER,
        pal::DANGER,
        pal::DANGER,
        false,
        UiAction::ToggleLeaderboard,
    );

    let entries = app
        .snapshot
        .as_ref()
        .map(|s| s.leaderboard.clone())
        .unwrap_or_default();

    if entries.is_empty() {
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            modal.y + 160,
            "暂无战绩记录",
            1,
            pal::FG_MUTED,
            false,
        );
        return;
    }

    for (i, entry) in entries.iter().take(7).enumerate() {
        let ry = modal.y + 38 + i as i32 * 48;
        let row_r = Rect::new(modal.x + 10, ry, modal.w - 20, 42);
        let is_me = entry.device_id == app.config.device_id;
        canvas.draw_tui_box(
            row_r,
            pal::BG,
            if is_me { pal::ACCENT } else { pal::BORDER },
            font,
            None,
            None,
        );
        draw_avatar(canvas, row_r.x + 8, row_r.y + 9, entry.avatar, 2, false);
        font.draw(
            canvas,
            row_r.x + 38,
            row_r.y + 5,
            &format!("#{} {} [{}]", i + 1, truncate_chars(&entry.name, 7), entry.title),
            1,
            if i == 0 { pal::ACCENT } else { pal::FG },
        );
        let detail = format!(
            "{}胜/{}局 ({}%)  骗{} 抓{} 冤{} 躲{}",
            entry.stats.wins,
            entry.stats.games_played,
            entry.stats.win_rate_pct(),
            entry.stats.bluffs_survived,
            entry.stats.liars_caught,
            entry.stats.false_challenges,
            entry.stats.shots_survived,
        );
        font.draw(canvas, row_r.x + 38, row_r.y + 22, &detail, 1, pal::FG_MUTED);
    }
}

fn draw_emote_bubble(canvas: &mut Canvas, font: &PixelFont, cx: i32, y: i32, text: &str) {
    let w = font.measure(text, 1) + 10;
    let x = (cx - w / 2).clamp(4, LOGICAL_W as i32 - w - 4);
    let r = Rect::new(x, (y - 16).max(26), w, 16);
    canvas.draw_tui_box(r, pal::ACCENT_DIM, pal::ACCENT, font, None, None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 2, text, 1, pal::ACCENT, false);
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
