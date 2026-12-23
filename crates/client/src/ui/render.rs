mod duel;
use protocol::{
    AVATAR_COUNT, CardRank, EmoteKind, GameView, GunRule, LiarsDeckView, LiarsPlayerView,
    LiarsStage, LogEntry, LogKind, RevolverMode, RoomSnapshot,
};

use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::UiFont;
use crate::ui::sprites::{
    draw_avatar_medallion, draw_fanned_card, draw_mini_cards, draw_pixel_icon, draw_pixel_revolver,
    draw_pixel_wax_seal, CardAtlas, IconKind, CARD_H, CARD_W,
};
use crate::ui::{AppState, HitBox, InputField, Screen, UiAction};

pub fn render_frame(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    atlas: &CardAtlas,
) {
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

    canvas.clear_backdrop();
    canvas.draw_corner_candles(app.ambient_phase);

    match app.screen {
        Screen::Onboarding => render_title_profile(app, canvas, font, atlas),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font, atlas),
    }

    if app.show_rules || app.show_leaderboard { app.hitboxes.clear(); }
    if app.show_rules {
        render_rules_modal(app, canvas, font);
    } else if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    }

    // Stepped pixel shockwaves
    for sw in &app.shockwaves {
        let t = (1.0 - sw.radius / sw.max_radius).clamp(0.0, 1.0);
        canvas.draw_pixel_ring(sw.cx, sw.cy, sw.radius, sw.color, (t * 210.0) as u8);
    }

    // Crisp square pixel smoke & brass spark particles
    for p in &app.particles {
        let alpha = ((p.life / p.max_life).clamp(0.0, 1.0) * 255.0) as u8;
        let sz = (p.size.round() as i32).max(2);
        canvas.fill_rect_alpha(p.x.round() as i32 - sz / 2, p.y.round() as i32 - sz / 2, sz, sz, p.color, alpha);
    }

    // Cinema crimson flash on lethal gunshot
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 120.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::CRIMSON, a);
    }

    // Floating pixel toast notification
    if let Some((msg, _)) = &app.toast {
        let lines = font.wrap_lines(msg, 12, false, 420);
        let max_w = lines.iter().map(|l| font.measure(l, 12, false)).max().unwrap_or(100);
        let w = (max_w + 36).min(460);
        let h = 16 + lines.len() as i32 * 18;
        let r = Rect::new((LOGICAL_W as i32 - w) / 2, 54, w, h);
        canvas.draw_pixel_panel(r, pal::CRIMSON_DARK, pal::CRIMSON_HI, Some(pal::CRIMSON));
        for (i, line) in lines.iter().enumerate() {
            font.draw_centered(canvas, r.x + r.w / 2, r.y + 9 + i as i32 * 18, line, 12, true, pal::WHITE, false);
        }
    }

    canvas.offset_x = 0;
    canvas.offset_y = 0;
}

#[derive(Clone, Copy)]
enum BtnStyle {
    CeramicPrimary, // Warm bone-ivory pixel bevel CTA
    CrimsonDanger,  // Deep oxblood crimson velvet
    PixelGlass,     // Smoked pixel obsidian button
    GoldActive,     // Selected segment / antique candle gold
}

/// Tactile Hi-Bit Pixel Button (subtle hover lift, stepped 3D pixel bevel, optional 16x16 pixel icon!).
#[allow(clippy::too_many_arguments)]
fn push_btn(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    r: Rect,
    icon: Option<IconKind>,
    label: &str,
    font_px: u16,
    style: BtnStyle,
    disabled: bool,
    action: UiAction,
) {
    let hovered = !disabled && r.contains(app.mouse_x, app.mouse_y);
    let lift_y = if hovered { -2 } else { 0 };
    let rr = Rect::new(r.x, r.y + lift_y, r.w, r.h);

    let (fill, border, top_hi, bot_sh, text_col, shadow_text) = if disabled {
        (0x16121A, 0x29222D, 0x221C26, 0x0D0A0F, pal::TEXT_DIM, false)
    } else {
        match style {
            BtnStyle::CeramicPrimary => {
                if hovered {
                    canvas.fill_rect_alpha(rr.x - 3, rr.y - 3, rr.w + 6, rr.h + 6, pal::GOLD, 32);
                }
                (
                    if hovered { pal::IVORY_HI } else { pal::IVORY },
                    if hovered { pal::WHITE } else { pal::IVORY_HI },
                    pal::WHITE,
                    pal::IVORY_SHADE,
                    pal::INK,
                    false,
                )
            }
            BtnStyle::CrimsonDanger => {
                if hovered {
                    canvas.fill_rect_alpha(rr.x - 3, rr.y - 3, rr.w + 6, rr.h + 6, pal::CRIMSON_HI, 40);
                }
                (
                    if hovered { 0xAA2634 } else { 0x8E202B },
                    if hovered { pal::CRIMSON_HI } else { pal::CRIMSON },
                    0xDF6E79,
                    pal::CRIMSON_DARK,
                    pal::IVORY_HI,
                    true,
                )
            }
            BtnStyle::GoldActive => (
                if hovered { 0x4A3719 } else { pal::GOLD_DARK },
                pal::GOLD,
                pal::GOLD_HI,
                0x24190A,
                pal::GOLD_HI,
                true,
            ),
            BtnStyle::PixelGlass => (
                if hovered { pal::SURFACE_3 } else { pal::SURFACE_2 },
                if hovered { pal::RIM_HI } else { pal::RIM },
                if hovered { 0x4A3E4E } else { 0x2F2634 },
                0x0D0A10,
                if hovered { pal::TEXT } else { pal::TEXT_SUB },
                false,
            ),
        }
    };

    // Stepped pixel drop shadow underneath button
    let sh_h = if hovered { 5 } else { 3 };
    canvas.fill_rect_alpha(rr.x + 1, rr.y + rr.h, rr.w, sh_h, pal::INK, 225);

    // Body + top/bottom inner pixel bevel + crisp 2px rim
    canvas.fill_rect(rr.x, rr.y, rr.w, rr.h, fill);
    canvas.fill_rect_alpha(rr.x + 2, rr.y + 2, rr.w - 4, 2, top_hi, 120);
    canvas.fill_rect(rr.x + 2, rr.y + rr.h - 4, rr.w - 4, 2, bot_sh);
    canvas.stroke_rect(rr, 2, border, 255);

    let text_w = font.measure(label, font_px, false);
    let text_h = UiFont::line_height(font_px);
    let ty = rr.y + (rr.h - text_h) / 2;

    if let Some(ic) = icon {
        let gap = 5;
        let total_w = 16 + gap + text_w;
        let start_x = rr.x + (rr.w - total_w) / 2;
        draw_pixel_icon(canvas, start_x, rr.y + (rr.h - 16) / 2, ic);
        font.draw(canvas, start_x + 16 + gap, ty, label, font_px, shadow_text, text_col);
    } else {
        font.draw_centered(canvas, rr.x + rr.w / 2, ty, label, font_px, shadow_text, text_col, false);
    }

    if !disabled {
        app.hitboxes.push(HitBox { rect: r, action });
    }
}

/// Floating Hi-Bit Pixel Topbar: left wordmark + LED, center Dynamic Island box, right pixel icon buttons.
fn render_floating_header(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    island_text: &str,
    island_border: u32,
    island_dot: u32,
    show_restart: bool,
) {
    // Left wordmark + crisp square pixel LED
    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::JADE_HI,
        NetStatus::Connecting => pal::GOLD,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::CRIMSON_HI,
    };
    canvas.fill_rect_alpha(22, 22, 12, 12, dot_col, 48);
    canvas.fill_rect(24, 24, 8, 8, dot_col);
    canvas.fill_rect(26, 26, 2, 2, pal::WHITE);
    font.draw_tracked(canvas, 42, 16, "QUEUE", 24, true, pal::IVORY_HI, 4);

    // Center Pixel Dynamic Island Status Box
    if !island_text.is_empty() {
        let tw = font.measure(island_text, 12, false);
        let pw = (tw + 44).clamp(160, 410);
        let pr = Rect::new(358 - pw / 2, 12, pw, 34);
        let glow = if island_border != pal::RIM { Some(island_border) } else { None };
        canvas.draw_pixel_panel(pr, 0x120E15, island_border, glow);
        canvas.fill_rect(pr.x + 13, pr.y + 13, 8, 8, island_dot);
        canvas.fill_rect(pr.x + 15, pr.y + 15, 2, 2, pal::WHITE);
        font.draw_clean(canvas, pr.x + 28, pr.y + 11, island_text, 12, pal::TEXT);
    }

    // Right Pixel Icon Controls
    let mut rx = LOGICAL_W as i32 - 20;

    let mute_w = 68;
    rx -= mute_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 13, mute_w, 32),
        Some(if app.config.muted { IconKind::SoundOff } else { IconKind::SoundOn }),
        if app.config.muted { "静音" } else { "音效" },
        12,
        BtnStyle::PixelGlass,
        false,
        UiAction::ToggleMute,
    );
    rx -= 7;

    let is_duel = app.snapshot.as_ref().is_some_and(|s|s.game_mode==protocol::GameMode::Duel);
    let lb_w = if is_duel { 82 } else { 68 };
    rx -= lb_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 13, lb_w, 32),
        Some(IconKind::Trophy),
        if is_duel { "牌局榜" } else { "排行" },
        12,
        if app.show_leaderboard { BtnStyle::GoldActive } else { BtnStyle::PixelGlass },
        false,
        UiAction::ToggleLeaderboard,
    );
    rx -= 7;

    let rule_w = 68;
    rx -= rule_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 13, rule_w, 32),
        Some(IconKind::Scroll),
        "规则",
        12,
        if app.show_rules { BtnStyle::GoldActive } else { BtnStyle::PixelGlass },
        false,
        UiAction::ToggleRules,
    );
    rx -= 7;

    let ctx_w = 68;
    rx -= ctx_w;
    if show_restart {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 13, ctx_w, 32),
            Some(IconKind::Restart),
            if is_duel { "退出" } else { "重开" },
            12,
            BtnStyle::CrimsonDanger,
            app.snapshot.as_ref().is_some_and(|s|is_duel && s.seats.iter().any(|p| p.online && !p.is_spectator) && !s.seats.iter().any(|p|p.device_id == app.config.device_id && !p.is_spectator)),
            UiAction::RestartToLobby,
        );
    } else {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 13, ctx_w, 32),
            Some(IconKind::Mask),
            "档案",
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::OpenProfileEdit,
        );
    }
}

/// Screen 1: Exquisite Hi-Bit Pixel Title Showcase & Profile Card (960x540).
fn render_title_profile(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, atlas: &CardAtlas) {
    // Left Atmospheric Pixel Hero Stage
    let title = "QUEUE";
    let tw = font.measure_tracked(title, 48, false, 10);
    font.draw_tracked(canvas, 248 - tw / 2, 42, title, 48, true, pal::IVORY_HI, 10);

    // Antique gold hairline rule + central pixel diamond
    canvas.fill_rect_alpha(154, 102, 188, 2, pal::GOLD_DIM, 160);
    canvas.fill_rect_alpha(188, 102, 120, 2, pal::GOLD, 210);
    canvas.draw_pixel_diamond(248, 103, 5, pal::GOLD_HI, 255);

    let sub = "骗子酒馆  ·  蓄能对决";
    let sw = font.measure_tracked(sub, 12, false, 2);
    font.draw_tracked(canvas, 248 - sw / 2, 116, sub, 12, false, pal::TEXT_SUB, 2);

    // 3 Crisp Nearest-Neighbor Pixel Tarot Cards
    draw_fanned_card(canvas, atlas, Some(CardRank::Queen), 172.0, 236.0, -0.21, 0.94, 0.94, 4.0, false, false, None, None);
    draw_fanned_card(canvas, atlas, Some(CardRank::King), 324.0, 236.0, 0.21, 0.94, 0.94, 4.0, false, false, None, None);
    draw_fanned_card(canvas, atlas, Some(CardRank::Joker), 248.0, 218.0, 0.0, 1.0, 1.0, 14.0, true, false, None, None);

    // Hand-Crafted Pixel Revolver Cylinder below the cards
    draw_pixel_revolver(
        canvas,
        248,
        396,
        22,
        6,
        1,
        (app.ambient_phase as f32) * 0.22,
        0.0,
        0.0,
        0.0,
    );

    font.draw_centered(
        canvas,
        248,
        466,
        "入座后切换玩法 · 蓄能对决支持单人陪练",
        12,
        false,
        pal::TEXT_DIM,
        false,
    );

    // Right Pixel Profile Registration Panel
    let card = Rect::new(492, 42, 424, 456);
    canvas.draw_pixel_panel(card, pal::SURFACE, pal::RIM, None);

    font.draw(canvas, 522, 66, "玩家档案", 24, true, pal::IVORY_HI);
    // Crisp gold badge on right
    let tag = Rect::new(824, 68, 62, 22);
    canvas.fill_rect(tag.x, tag.y, tag.w, tag.h, pal::GOLD_DARK);
    canvas.stroke_rect(tag, 1, pal::GOLD, 255);
    font.draw_centered(canvas, tag.x + tag.w / 2, tag.y + 5, "像素酒馆", 12, false, pal::GOLD_HI, false);

    canvas.fill_rect(522, 102, 364, 2, pal::RIM);

    // Nickname input
    font.draw_clean(canvas, 522, 116, "昵称", 12, pal::TEXT_SUB);
    draw_pixel_input(
        app,
        canvas,
        font,
        Rect::new(522, 136, 364, 38),
        InputField::Name,
        &app.draft_name.clone(),
        "输入你的昵称...",
    );

    // 8 Shaded 14x14 Pixel Avatars (4 x 2)
    font.draw_clean(canvas, 522, 188, "像素形象", 12, pal::TEXT_SUB);
    for i in 0..AVATAR_COUNT {
        let col = (i % 4) as i32;
        let row = (i / 4) as i32;
        let r = Rect::new(522 + col * 93, 208 + row * 66, 84, 56);
        let selected = app.draft_avatar == i;
        let hovered = r.contains(app.mouse_x, app.mouse_y);
        let bg = if selected {
            pal::GOLD_DARK
        } else if hovered {
            pal::SURFACE_3
        } else {
            pal::SURFACE_2
        };
        let bd = if selected {
            pal::GOLD
        } else if hovered {
            pal::RIM_HI
        } else {
            pal::RIM
        };
        if selected {
            canvas.fill_rect_alpha(r.x - 2, r.y - 2, r.w + 4, r.h + 4, pal::GOLD, 38);
        }
        canvas.fill_rect_alpha(r.x + 1, r.y + r.h, r.w, 3, pal::INK, 200);
        canvas.fill_rect(r.x, r.y, r.w, r.h, bg);
        canvas.stroke_rect(r, 2, bd, 255);

        draw_avatar_medallion(
            canvas,
            r.x + r.w / 2,
            r.y + r.h / 2,
            40,
            i,
            if selected { Some(pal::GOLD_HI) } else { None },
            false,
        );
        app.hitboxes.push(HitBox {
            rect: r,
            action: UiAction::PickAvatar(i),
        });
    }

    // Room & Server inputs
    font.draw_clean(canvas, 522, 352, "房间号", 12, pal::TEXT_SUB);
    draw_pixel_input(
        app,
        canvas,
        font,
        Rect::new(522, 372, 130, 38),
        InputField::Room,
        &app.draft_room.clone(),
        "tavern",
    );

    font.draw_clean(canvas, 664, 352, "联机服务器", 12, pal::TEXT_SUB);
    draw_pixel_input(
        app,
        canvas,
        font,
        Rect::new(664, 372, 222, 38),
        InputField::Server,
        &app.draft_server.clone(),
        "127.0.0.1:7777",
    );

    // Bone-Ivory Ceramic Primary CTA
    push_btn(
        app,
        canvas,
        font,
        Rect::new(522, 428, 364, 44),
        None,
        "推门入座",
        12,
        BtnStyle::CeramicPrimary,
        false,
        UiAction::ConfirmOnboarding,
    );
}

fn draw_pixel_input(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    r: Rect,
    field: InputField,
    value: &str,
    placeholder: &str,
) {
    let focused = app.active_field == field;
    if focused {
        canvas.fill_rect_alpha(r.x - 2, r.y - 2, r.w + 4, r.h + 4, pal::GOLD, 38);
    }
    canvas.fill_rect(r.x, r.y, r.w, r.h, 0x0D0A0F);
    canvas.fill_rect_alpha(r.x + 2, r.y + 2, r.w - 4, 2, pal::SHADOW, 140);
    canvas.stroke_rect(r, 2, if focused { pal::GOLD } else { pal::RIM }, 255);

    let display = if focused && !app.ime_preedit.is_empty() {
        format!("{value}[{}]", app.ime_preedit)
    } else {
        value.to_string()
    };
    let max_px = r.w - 26;
    let shown = if font.measure(&display, 12, false) > max_px {
        tail_fit(font, &display, 12, max_px)
    } else {
        display
    };

    let ty = r.y + (r.h - 12) / 2;
    if shown.is_empty() {
        font.draw_clean(canvas, r.x + 12, ty, placeholder, 12, pal::TEXT_DIM);
    } else {
        font.draw_clean(canvas, r.x + 12, ty, &shown, 12, pal::TEXT);
    }

    if focused && (app.ambient_phase % 2 == 0) {
        let tw = font.measure(&shown, 12, false);
        let cx = (r.x + 14 + tw).min(r.x + r.w - 8);
        canvas.fill_rect(cx, r.y + 10, 2, r.h - 20, pal::GOLD_HI);
    }

    app.hitboxes.push(HitBox {
        rect: r,
        action: UiAction::FocusField(field),
    });
}

/// Screen 2: Clean Hi-Bit Pixel Lobby (Zero unchosen placeholder games, Dual Revolver Rule Toggle!).
fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    let snap_opt = app.snapshot.clone();
    if let Some(s) = snap_opt.as_ref().filter(|s| s.game_mode == protocol::GameMode::Duel) { return duel::lobby(app, canvas, font, s); }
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
        NetStatus::Connecting => format!("正在连接 {}...", truncate_chars(&app.config.server_addr, 24)),
        NetStatus::Disconnected | NetStatus::Error(_) => "连接断开，自动重连中...".to_string(),
    };
    render_floating_header(app, canvas, font, &island, pal::RIM, pal::JADE_HI, false);

    // Left 6-Seat Recessed Pixel Tabletop (x: 20..=676, y: 60..=516)
    let table_r = Rect::new(20, 60, 656, 456);
    canvas.draw_pixel_tabletop(table_r, None);

    // Placed cleanly inside the inlaid brass track
    font.draw(canvas, 50, 92, "牌桌席位 · 骗子酒馆", 12, true, pal::IVORY_HI);
    let deck_hint = if online_cnt >= 5 { "5-6人自动扩容 30 张牌" } else { "2-4人标准 20 张牌" };
    let dw = font.measure(deck_hint, 12, false);
    font.draw_clean(canvas, table_r.x + table_r.w - 30 - dw, 92, deck_hint, 12, pal::TEXT_SUB);

    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(50 + col * 304, 120 + row * 120, 292, 108);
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
                sr.x + 42,
                sr.y + sr.h / 2,
                52,
                seat.avatar,
                if is_me { Some(pal::GOLD) } else { None },
                !seat.online,
            );
            font.draw(
                canvas,
                sr.x + 82,
                sr.y + 30,
                &truncate_chars(&seat.name, 9),
                12,
                true,
                if is_me { pal::GOLD_HI } else { pal::TEXT },
            );
            let tag = if !seat.online { "离线中" } else { seat.title.as_str() };
            let tw = font.measure(tag, 12, false) + 16;
            let tr = Rect::new(sr.x + 82, sr.y + 56, tw, 22);
            canvas.fill_rect(tr.x, tr.y, tr.w, tr.h, if !seat.online { pal::CRIMSON_DARK } else { pal::SURFACE_3 });
            canvas.stroke_rect(tr, 1, if !seat.online { pal::CRIMSON_HI } else { pal::RIM }, 255);
            font.draw_clean(
                canvas,
                tr.x + 8,
                tr.y + 5,
                tag,
                12,
                if !seat.online { pal::CRIMSON_HI } else { pal::TEXT_SUB },
            );

            if is_me {
                let badge = Rect::new(sr.x + sr.w - 40, sr.y + 12, 28, 20);
                canvas.fill_rect(badge.x, badge.y, badge.w, badge.h, pal::GOLD_DARK);
                canvas.stroke_rect(badge, 1, pal::GOLD, 255);
                font.draw_centered(canvas, badge.x + badge.w / 2, badge.y + 4, "你", 12, false, pal::GOLD_HI, false);
            } else {
                font.draw_clean(canvas, sr.x + sr.w - 30, sr.y + 14, &format!("0{}", slot + 1), 12, pal::TEXT_DIM);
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
    let cfg_r = Rect::new(694, 60, 246, 246);
    canvas.draw_pixel_panel(cfg_r, pal::SURFACE, pal::RIM, None);

    draw_pixel_revolver(
        canvas,
        817,
        139,
        9,
        rev_mode.chambers(),
        if gun_rule == GunRule::SharedTable { 1 } else { 0 },
        app.revolver_angle,
        0.0,
        0.0,
        0.0,
    );

    duel::dock(app, canvas, font, false);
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
        if is_shared { BtnStyle::GoldActive } else { BtnStyle::PixelGlass },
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
        if !is_shared { BtnStyle::GoldActive } else { BtnStyle::PixelGlass },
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
        if is_6 { BtnStyle::GoldActive } else { BtnStyle::PixelGlass },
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
        if !is_6 { BtnStyle::GoldActive } else { BtnStyle::PixelGlass },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );

    let hint = if is_shared {
        "全场共用桌中左轮，打响才重载"
    } else {
        "每人独立持枪，各自累计开枪"
    };
    font.draw_centered(canvas, 817, 284, hint, 12, false, pal::TEXT_DIM, false);

    // Ceramic Start CTA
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

    // Room Chronicle Feed
    let log_r = Rect::new(694, 374, 246, 142);
    let room_logs = snap_opt.map(|s| s.room_log).unwrap_or_default();
    render_floating_chronicle(app, canvas, font, log_r, "房间动态", &room_logs);
}

/// Screen 3: Active Hi-Bit Pixel Game Arena!
fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, atlas: &CardAtlas) {
    let Some(snap) = app.snapshot.clone() else {
        render_floating_header(app, canvas, font, "载入中...", pal::RIM, pal::GOLD, true);
        return;
    };
    if let Some(GameView::Duel(v)) = &snap.game_view { return duel::game(app, canvas, font, v, &snap); }
    let Some(GameView::LiarsDeck(view)) = snap.game_view.clone() else {
        render_lobby(app, canvas, font);
        return;
    };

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
        GunRule::SharedTable => format!("共枪 {}/{}", view.table_shots_fired, view.table_max_chambers),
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

    render_opponents_bar(app, canvas, font, &opponents, &view);
    render_center_arena(app, canvas, font, atlas, &view);

    if let Some(me) = &me_opt {
        render_my_fanned_hand(app, canvas, font, atlas, me, &view);
    } else {
        render_spectator_card(app, canvas, font, &snap);
    }

    let log_r = Rect::new(694, 58, 246, 266);
    render_floating_chronicle(app, canvas, font, log_r, "牌局记录", &view.event_log);
    render_right_action_deck(app, canvas, font, me_opt.as_ref(), &view);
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
            if !opp.alive { 0x100D12 } else if is_turn { 0x221A16 } else { pal::SURFACE },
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
            if is_turn { pal::GOLD_HI } else if opp.alive { pal::TEXT } else { pal::TEXT_DIM },
        );

        if is_turn && !compact {
            let b = Rect::new(r.x + r.w - 54, r.y + 8, 46, 18);
            canvas.fill_rect(b.x, b.y, b.w, b.h, pal::GOLD_DARK);
            canvas.stroke_rect(b, 1, pal::GOLD, 255);
            font.draw_centered(canvas, b.x + b.w / 2, b.y + 3, "出牌中", 12, false, pal::GOLD_HI, false);
        }

        if !opp.alive {
            font.draw_clean(canvas, tx, r.y + 33, "已淘汰", 12, pal::CRIMSON_HI);
        } else if !opp.online {
            font.draw_clean(canvas, tx, r.y + 33, "离线中", 12, pal::CRIMSON_HI);
        } else if compact {
            font.draw_clean(canvas, tx, r.y + 33, &format!("{} 张牌", opp.card_count), 12, pal::JADE_HI);
        } else {
            draw_mini_cards(canvas, tx, r.y + 31, opp.card_count);
            let nx = tx + (opp.card_count.min(5) as i32) * 11 + 5;
            font.draw_clean(canvas, nx, r.y + 31, &format!("×{}", opp.card_count), 12, pal::JADE_HI);
        }

        if view.gun_rule == GunRule::Individual {
            draw_chamber_dots(canvas, tx, r.y + 52, opp.shots_fired, opp.max_chambers, !opp.alive);
        } else if !compact && opp.alive {
            let lbl = if opp.shots_fired > 0 {
                format!("已躲 {} 枪", opp.shots_fired)
            } else {
                "共枪待命".to_string()
            };
            font.draw_clean(canvas, tx, r.y + 51, &lbl, 12, pal::TEXT_DIM);
        }

        // Emote bubble cleanly tucked at top-right so it NEVER touches the tabletop rail!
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
        _ => if app.is_my_turn() { Some(pal::GOLD_DIM) } else { None },
    };
    canvas.draw_pixel_tabletop(table, accent);

    // Left Wing: 32x32 Pixel Crimson Wax Seal displaying the Target Card!
    draw_pixel_wax_seal(canvas, 108, 238, view.target_rank);
    font.draw_centered(canvas, 108, 282, "本轮真牌", 12, false, pal::TEXT_SUB, false);

    // Right Wing (during Playing / Reveal): Live Shared Table Pixel Revolver OR Pile Count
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
            let lbl = format!("桌面共枪 {}/{}", view.table_shots_fired, view.table_max_chambers);
            font.draw_centered(canvas, 588, 282, &lbl, 12, hot, if hot { pal::CRIMSON_HI } else { pal::TEXT_SUB }, false);
        } else {
            let box_r = Rect::new(540, 204, 96, 68);
            canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::RIM, None);
            font.draw_centered(canvas, 588, 214, &format!("{}", view.table_pile_count), 24, true, pal::GOLD_HI, false);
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
                font.draw_centered(canvas, cx as i32, cy as i32 - 6, "等待出牌", 12, false, pal::TEXT_DIM, false);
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
                font.draw_centered(canvas, cx as i32, pr.y + 9, &txt, 12, true, pal::GOLD_HI, false);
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
                        draw_fanned_card(canvas, atlas, None, x, cy - 8.0, 0.0, sx, 0.84, 8.0, false, false, None, None);
                    } else {
                        let sx = (((card_t - 0.48) / 0.52).min(1.0) * 0.84).max(0.08);
                        let valid = card.is_valid_for(view.target_rank);
                        let glint = if card_t < 0.72 { Some((card_t - 0.48) / 0.24) } else { None };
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
                            font.draw_centered(canvas, tag_r.x + tag_r.w / 2, tag_r.y + 4, t_lbl, 12, false, t_col, false);
                        }
                    }
                }

                let (verdict, bg, bd) = if rev.was_liar {
                    (format!("识破谎言 · {} 上左轮", truncate_chars(&rev.victim_name, 8)), 0x4A1119, pal::CRIMSON_HI)
                } else {
                    (format!("全为真牌 · {} 质疑失败", truncate_chars(&rev.victim_name, 8)), pal::JADE_DARK, pal::JADE_HI)
                };
                let pw = (font.measure(&verdict, 12, false) + 34).min(380);
                let pr = Rect::new(cx as i32 - pw / 2, 308, pw, 28);
                canvas.draw_pixel_panel(pr, bg, bd, None);
                font.draw_centered(canvas, cx as i32, pr.y + 8, &verdict, 12, true, pal::WHITE, false);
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

            let rev_cy = if view.stage == LiarsStage::ShotResult { 242 } else { 226 };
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

            // Right wing: Odds Card during Revolver stage, Result Stamp Card during ShotResult!
            let gun_mode_str = if view.gun_rule == GunRule::SharedTable { "桌面共枪" } else { "个人左轮" };
            let box_r = Rect::new(526, 200, 118, 76);
            if let Some(shot) = &view.shot_outcome {
                if shot.was_lethal {
                    canvas.draw_pixel_panel(box_r, pal::SURFACE, pal::CRIMSON_HI, Some(pal::CRIMSON));
                    font.draw_centered(canvas, 585, 210, gun_mode_str, 12, false, pal::TEXT_DIM, false);
                    font.draw_centered(canvas, 585, 231, "中弹淘汰", 12, true, pal::CRIMSON_HI, false);
                    font.draw_centered(
                        canvas,
                        585,
                        253,
                        if view.gun_rule == GunRule::SharedTable { "弹仓即将重载" } else { "本局出局" },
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
                let bd = if lethal_pct >= 50 { pal::CRIMSON_HI } else { pal::GOLD_DIM };
                canvas.draw_pixel_panel(box_r, pal::SURFACE, bd, Some(bd));
                font.draw_centered(canvas, 585, 208, gun_mode_str, 12, false, pal::TEXT_DIM, false);
                font.draw_centered(
                    canvas,
                    585,
                    226,
                    &format!("{}%", lethal_pct),
                    24,
                    true,
                    if lethal_pct >= 50 { pal::CRIMSON_HI } else { pal::GOLD_HI },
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
                    font.draw_centered(canvas, cx as i32, pr.y + 9, &msg, 12, true, pal::GOLD_HI, false);
                }
            } else if let Some(shot) = &view.shot_outcome {
                // Bold pixel impact stamp cleanly above the revolver hammer!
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
                draw_avatar_medallion(canvas, cx as i32, 204, 62, sum.winner_avatar, Some(pal::GOLD_HI), false);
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

/// Bottom Player Crest + Nearest-Neighbor Spring-Physics Fanned Pixel Cards!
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
    canvas.draw_pixel_panel(crest, if my_play_turn || my_rev_turn { 0x221A18 } else { pal::SURFACE }, bd, glow);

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
        font.draw_centered(canvas, crest.x + crest.w / 2, crest.y + 94, &sub, 12, false, pal::TEXT_SUB, false);
    }

    if my_rev_turn {
        let pill = Rect::new(crest.x + 26, crest.y + 115, 82, 20);
        canvas.fill_rect(pill.x, pill.y, pill.w, pill.h, pal::CRIMSON_DARK);
        canvas.stroke_rect(pill, 1, pal::CRIMSON_HI, 255);
        font.draw_centered(canvas, pill.x + pill.w / 2, pill.y + 4, "轮你开枪", 12, false, pal::WHITE, false);
    } else if my_play_turn {
        let pill = Rect::new(crest.x + 26, crest.y + 115, 82, 20);
        canvas.fill_rect(pill.x, pill.y, pill.w, pill.h, pal::GOLD_DARK);
        canvas.stroke_rect(pill, 1, pal::GOLD, 255);
        font.draw_centered(canvas, pill.x + pill.w / 2, pill.y + 4, "你的回合", 12, false, pal::GOLD_HI, false);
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

        // Crisp 1-5 hotkey tag on selected / hovered card
        if my_play_turn && !view.must_challenge && (selected || hovered) {
            let hx = cx as i32 - 8;
            let hy = (cy + CARD_H as f32 * scale * 0.5) as i32 - 12;
            canvas.fill_rect(hx, hy, 16, 15, pal::VOID);
            canvas.stroke_rect(Rect::new(hx, hy, 16, 15), 1, pal::GOLD_DIM, 255);
            font.draw_centered(canvas, hx + 8, hy + 2, &(idx + 1).to_string(), 12, false, pal::GOLD_HI, false);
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

fn render_spectator_card(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, snap: &RoomSnapshot) {
    let join_next = snap
        .seats
        .iter()
        .find(|s| s.device_id == app.config.device_id)
        .map(|s| s.join_next_round)
        .unwrap_or(true);
    let r = Rect::new(20, 382, 656, 134);
    canvas.draw_pixel_panel(r, pal::SURFACE, pal::RIM, None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 34, "当前对局进行中 · 观战席", 12, true, pal::GOLD_HI, false);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(r.x + r.w / 2 - 116, r.y + 72, 232, 38),
        None,
        if join_next { "下局自动入座（已开启）" } else { "仅观战（点击加入下局）" },
        12,
        if join_next { BtnStyle::CeramicPrimary } else { BtnStyle::PixelGlass },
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
        format!("出 {} 张 [{}]", app.selected_cards.len(), view.target_rank.short_label())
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

/// Translucent Pixel Chronicle Feed with square/diamond pixel markers & hanging indent!
fn render_floating_chronicle(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    r: Rect,
    title: &str,
    entries: &[LogEntry],
) {
    canvas.draw_pixel_panel(r, pal::SURFACE, pal::RIM, None);
    font.draw_clean(canvas, r.x + 14, r.y + 11, title, 12, pal::TEXT_SUB);
    let cnt_lbl = format!("{} 条", entries.len());
    let cw = font.measure(&cnt_lbl, 12, false);
    font.draw_clean(canvas, r.x + r.w - 14 - cw, r.y + 11, &cnt_lbl, 12, pal::TEXT_DIM);
    canvas.fill_rect(r.x + 12, r.y + 30, r.w - 24, 2, pal::RIM);

    let inner_w = r.w - 38;
    let mut wrapped: Vec<(u32, u32, bool, bool, String)> = Vec::new();
    for entry in entries {
        let (dot_col, text_col, diamond) = match entry.kind {
            LogKind::System => (pal::TEXT_DIM, pal::TEXT_SUB, false),
            LogKind::Play => (pal::GOLD, pal::IVORY_HI, true),
            LogKind::Challenge => (pal::GOLD_HI, pal::GOLD_HI, true),
            LogKind::VerdictGood => (pal::JADE_HI, pal::JADE_HI, false),
            LogKind::VerdictBad => (pal::CRIMSON_HI, pal::CRIMSON_HI, true),
            LogKind::ShotSafe => (pal::JADE_HI, pal::JADE_HI, false),
            LogKind::ShotLethal => (pal::CRIMSON_HI, pal::CRIMSON_HI, true),
            LogKind::Win => (pal::GOLD_HI, pal::GOLD_HI, true),
        };
        for (li, line) in font.wrap_lines(&entry.text, 12, false, inner_w).into_iter().enumerate() {
            wrapped.push((dot_col, text_col, li == 0, diamond, line));
        }
    }

    let line_h = 18;
    let content_top = r.y + 39;
    let visible_rows = ((r.h - 48) / line_h).max(1) as usize;
    let max_scroll = wrapped.len().saturating_sub(visible_rows);
    if app.log_scroll > max_scroll {
        app.log_scroll = max_scroll;
    }

    if wrapped.is_empty() {
        font.draw_clean(canvas, r.x + 14, content_top + 4, "静待开局…", 12, pal::TEXT_DIM);
    } else {
        let end = wrapped.len().saturating_sub(app.log_scroll);
        let start = end.saturating_sub(visible_rows);
        let slice = &wrapped[start..end];
        for (row_idx, (dot_col, text_col, is_first, diamond, text)) in slice.iter().enumerate() {
            let is_recent = app.log_scroll == 0 && (start + row_idx + 2 >= wrapped.len());
            let alpha = if row_idx == 0 && start > 0 { 145 } else if is_recent { 255 } else { 200 };
            let ly = content_top + row_idx as i32 * line_h;
            if *is_first {
                if *diamond {
                    canvas.draw_pixel_diamond(r.x + 16, ly + 6, 3, *dot_col, alpha);
                } else {
                    canvas.fill_rect_alpha(r.x + 14, ly + 4, 4, 4, *dot_col, alpha);
                }
            }
            let draw_col = if is_recent { *text_col } else { pal::TEXT_SUB };
            font.draw_alpha(canvas, r.x + 26, ly, text, 12, false, draw_col, alpha, 1);
        }
    }

    if max_scroll > 0 {
        let bx = r.x + r.w - 46;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx, r.y + 7, 18, 18),
            None,
            "^",
            12,
            BtnStyle::PixelGlass,
            app.log_scroll >= max_scroll,
            UiAction::ScrollLog(2),
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx + 21, r.y + 7, 18, 18),
            None,
            "v",
            12,
            BtnStyle::PixelGlass,
            app.log_scroll == 0,
            UiAction::ScrollLog(-2),
        );
    }
}

/// 16:9 Spacious Pixel Rules Spread.
fn render_rules_modal(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 212);
    let m = Rect::new(48, 34, LOGICAL_W as i32 - 96, LOGICAL_H as i32 - 68);
    canvas.draw_pixel_panel(m, pal::SURFACE, pal::GOLD_DIM, Some(pal::GOLD));

    draw_pixel_icon(canvas, m.x + 26, m.y + 24, IconKind::Scroll);
    let is_duel = app.snapshot.as_ref().is_some_and(|s|s.game_mode==protocol::GameMode::Duel);
    font.draw(canvas, m.x + 50, m.y + 20, if is_duel {"游戏规则 · 蓄能对决"} else {"游戏规则 · 骗子酒馆"}, 24, true, pal::IVORY_HI);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(m.x + m.w - 86, m.y + 18, 60, 30),
        None,
        "关闭",
        12,
        BtnStyle::PixelGlass,
        false,
        UiAction::ToggleRules,
    );
    canvas.fill_rect(m.x + 26, m.y + 58, m.w - 52, 2, pal::RIM);

    let mid = m.x + m.w / 2;
    canvas.fill_rect(mid, m.y + 74, 2, m.h - 98, pal::RIM);

    let left = [
        ("1. 核心目标", "2-6 人同桌博弈，靠嘴炮演戏与识破谎言，成为最后存活的玩家。"),
        ("2. 牌堆与手牌", "2-4 人局共 20 张牌（6Q / 6K / 6A / 2★）；5-6 人局自动扩容至 30 张牌（9Q / 9K / 9A / 3★）。每轮存活玩家各发 5 张手牌。"),
        ("3. 本轮真牌与万能牌", "每轮随机指定 Q / K / A 之一为真牌（桌面左侧火漆印）。★ 小丑为万能牌，可充当任意真牌；手牌右上绿点为真牌标记。"),
        ("4. 回合操作 & 快捷键", "出牌：选 1~3 张牌宣称全是真牌（数字 1-5 选牌，Space 出牌）。\n质疑：怀疑上家撒谎时立即翻牌（快捷键 Q）。"),
    ];
    let right = [
        ("5. 翻牌判定", "有任意 1 张假牌：出牌者撒谎被抓，由出牌者上左轮。\n全为真牌或 ★：质疑者冤枉好人，由质疑者自己上左轮。"),
        ("6. 双左轮模式（大厅可切换）", "桌面共枪（一把枪）：全场共用桌中央同一把左轮，每次受罚递增同一弹仓（1/6 → 5/6），打响淘汰后才重新装填。\n各自持枪（经典）：每名玩家各自持有一把独立左轮。"),
        ("7. 开黑排队零负担", "仅剩 1 人有手牌时必须质疑上家。\n无回合倒计时，排到主游戏直接切屏；全员关窗 10 秒后自动清局。"),
    ];

    let left = if is_duel {[
        ("1. 同时出招", "双方可选同一角色。6 血、2 攻、初始 2 能。点击行动或按数字 1-4 直接锁定，双方锁定后同时揭晓。"),
        ("2. 储能与防御", "储能 +1，满能仍可选，受击依然有效。防御免费，抵挡普攻，落空无惩罚。"),
        ("3. 普攻与重击", "普攻耗 1，打储能造成 2 点伤害。重击耗 3，打储能或防御为 4 点，遇普攻压制对方并打 3 点。相同攻击互抵，费用照付。"),
        ("4. 胜负", "击倒立即获胜。第 30 回合结束时按剩余生命判胜，同血平局。对决不计入牌局榜。")
    ]} else {left};
    let right = if is_duel {[
        ("5. 剑客与刺客", "剑客命中两次回 1 能，含重击。刺客能量上限 4，其余为 3。刺客重击遇防御总计造成 6 点伤害。"),
        ("6. 骑士与时间旅者", "骑士格挡普攻回 1 能。时间旅者同招两次回 1 能，双方储能不计。被动可跨回合累计，溢出的能量不保留。"),
        ("7. 观战与陪练", "最先入座的两人对决，其余人观战。单人房可与陪练交手。退出会结束本局，全房返回大厅。")
    ]} else {right};
    let col_w = m.w / 2 - 50;
    let mut ly = m.y + 76;
    for (h, b) in left {
        font.draw(canvas, m.x + 28, ly, h, 12, true, pal::GOLD_HI);
        ly += 20;
        for line in font.wrap_lines(b, 12, false, col_w) {
            font.draw_clean(canvas, m.x + 28, ly, &line, 12, pal::TEXT_SUB);
            ly += 18;
        }
        ly += 10;
    }

    let mut ry = m.y + 76;
    for (h, b) in right {
        font.draw(canvas, mid + 24, ry, h, 12, true, pal::GOLD_HI);
        ry += 20;
        for line in font.wrap_lines(b, 12, false, col_w) {
            font.draw_clean(canvas, mid + 24, ry, &line, 12, pal::TEXT_SUB);
            ry += 18;
        }
        ry += 12;
    }
}

/// 16:9 Spacious Pixel Squad Leaderboard Modal.
fn render_leaderboard_modal(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 212);
    let m = Rect::new(76, 38, LOGICAL_W as i32 - 152, LOGICAL_H as i32 - 76);
    canvas.draw_pixel_panel(m, pal::SURFACE, pal::GOLD_DIM, Some(pal::GOLD));

    draw_pixel_icon(canvas, m.x + 26, m.y + 24, IconKind::Trophy);
    font.draw(canvas, m.x + 50, m.y + 20, "车队处刑榜", 24, true, pal::IVORY_HI);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(m.x + m.w - 86, m.y + 18, 60, 30),
        None,
        "关闭",
        12,
        BtnStyle::PixelGlass,
        false,
        UiAction::ToggleLeaderboard,
    );

    let col_win = m.x + 332;
    let col_bluff = m.x + 542;
    let col_catch = m.x + 606;
    let col_false = m.x + 670;
    let col_dodge = m.x + 734;

    let hy = m.y + 68;
    font.draw_clean(canvas, m.x + 32, hy, "排名 / 玩家", 12, pal::TEXT_DIM);
    font.draw_clean(canvas, col_win, hy, "胜场 / 胜率", 12, pal::TEXT_DIM);
    font.draw_centered(canvas, col_bluff, hy, "骗人", 12, false, pal::TEXT_DIM, false);
    font.draw_centered(canvas, col_catch, hy, "抓谎", 12, false, pal::TEXT_DIM, false);
    font.draw_centered(canvas, col_false, hy, "冤种", 12, false, pal::TEXT_DIM, false);
    font.draw_centered(canvas, col_dodge, hy, "躲枪", 12, false, pal::TEXT_DIM, false);
    canvas.fill_rect(m.x + 26, hy + 20, m.w - 52, 2, pal::RIM);

    let entries = app
        .snapshot
        .as_ref()
        .map(|s| s.leaderboard.clone())
        .unwrap_or_default();

    if entries.is_empty() {
        font.draw_centered(canvas, LOGICAL_W as i32 / 2, m.y + 220, "暂无历史战绩", 12, false, pal::TEXT_DIM, false);
        return;
    }

    for (i, entry) in entries.iter().take(6).enumerate() {
        let ry = m.y + 102 + i as i32 * 56;
        let row = Rect::new(m.x + 26, ry, m.w - 52, 48);
        let is_me = entry.device_id == app.config.device_id;
        canvas.draw_pixel_panel(
            row,
            if is_me { 0x241C16 } else { pal::SURFACE_2 },
            if is_me { pal::GOLD } else { pal::RIM },
            None,
        );

        let (rk_bg, rk_bd, rk_col) = match i {
            0 => (0x3D2E14, pal::GOLD, pal::GOLD_HI),
            1 => (0x262A34, 0xBCC6D9, 0xE2E9F5),
            2 => (0x332018, 0xC98B5E, 0xF0B68A),
            _ => (pal::SURFACE_3, pal::RIM, pal::TEXT_SUB),
        };
        let rk_r = Rect::new(row.x + 12, row.y + 12, 36, 24);
        canvas.fill_rect(rk_r.x, rk_r.y, rk_r.w, rk_r.h, rk_bg);
        canvas.stroke_rect(rk_r, 2, rk_bd, 255);
        font.draw_centered(canvas, rk_r.x + rk_r.w / 2, rk_r.y + 6, &format!("#{}", i + 1), 12, false, rk_col, false);

        draw_avatar_medallion(canvas, row.x + 74, row.y + 24, 34, entry.avatar, None, false);
        font.draw(
            canvas,
            row.x + 102,
            row.y + 10,
            &truncate_chars(&entry.name, 9),
            12,
            true,
            if is_me { pal::GOLD_HI } else { pal::TEXT },
        );
        font.draw_clean(canvas, row.x + 102, row.y + 28, &entry.title, 12, pal::TEXT_DIM);

        let wr = entry.stats.win_rate_pct();
        font.draw_clean(
            canvas,
            col_win,
            row.y + 10,
            &format!("{} 胜 / {} 局 ({}%)", entry.stats.wins, entry.stats.games_played, wr),
            12,
            pal::JADE_HI,
        );
        let bar_bg = Rect::new(col_win, row.y + 30, 134, 6);
        canvas.fill_rect(bar_bg.x, bar_bg.y, bar_bg.w, bar_bg.h, 0x141C19);
        canvas.stroke_rect(bar_bg, 1, 0x263830, 255);
        let fill_w = ((132 * wr.min(100) as i32) / 100).max(if wr > 0 { 6 } else { 0 });
        if fill_w > 0 {
            canvas.fill_rect(bar_bg.x + 1, bar_bg.y + 1, fill_w, 4, pal::JADE);
        }

        font.draw_centered(canvas, col_bluff, row.y + 18, &entry.stats.bluffs_survived.to_string(), 12, false, pal::TEXT, false);
        font.draw_centered(canvas, col_catch, row.y + 18, &entry.stats.liars_caught.to_string(), 12, false, pal::GOLD_HI, false);
        font.draw_centered(canvas, col_false, row.y + 18, &entry.stats.false_challenges.to_string(), 12, false, pal::CRIMSON_HI, false);
        font.draw_centered(canvas, col_dodge, row.y + 18, &entry.stats.shots_survived.to_string(), 12, false, pal::JADE_HI, false);
    }

    canvas.fill_rect(m.x + 26, m.y + m.h - 40, m.w - 52, 2, pal::RIM);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        m.y + m.h - 26,
        "战绩由服务端按设备长期累计 · 称号随胜率与风格实时解锁",
        12,
        false,
        pal::TEXT_DIM,
        false,
    );
}

fn draw_emote_pill(canvas: &mut Canvas, font: &UiFont, cx: i32, y: i32, text: &str) {
    let w = font.measure(text, 12, false) + 18;
    let x = (cx - w / 2).clamp(8, LOGICAL_W as i32 - w - 8);
    let r = Rect::new(x, y.max(48), w, 22);
    canvas.fill_rect_alpha(r.x + 1, r.y + r.h, r.w, 3, pal::INK, 220);
    canvas.fill_rect(r.x, r.y, r.w, r.h, pal::IVORY_HI);
    canvas.stroke_rect(r, 2, pal::GOLD, 255);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 5, text, 12, false, pal::INK, false);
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

fn tail_fit(font: &UiFont, s: &str, px: u16, max_px: i32) -> String {
    let chars: Vec<char> = s.chars().collect();
    let mut w = 0;
    let mut start = chars.len();
    for i in (0..chars.len()).rev() {
        let cw = font.char_advance(chars[i], px, false);
        if w + cw > max_px {
            break;
        }
        w += cw;
        start = i;
    }
    chars[start..].iter().collect()
}
