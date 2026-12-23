use protocol::{
    AVATAR_COUNT, CardRank, EmoteKind, GameView, GunRule, LiarsDeckView, LiarsPlayerView,
    LiarsStage, LogEntry, LogKind, RevolverMode, RoomSnapshot,
};

use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::UiFont;
use crate::ui::sprites::{
    draw_avatar_medallion, draw_fanned_card, draw_mini_cards, draw_sculpted_revolver,
    draw_wax_seal_badge, CardAtlas, CARD_H, CARD_W,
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

    match app.screen {
        Screen::Onboarding => render_title_profile(app, canvas, font, atlas),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font, atlas),
    }

    if app.show_rules {
        render_rules_modal(app, canvas, font);
    } else if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    }

    // Smooth anti-aliased shockwaves
    for sw in &app.shockwaves {
        let t = (1.0 - sw.radius / sw.max_radius).clamp(0.0, 1.0);
        canvas.draw_aa_ring(sw.cx, sw.cy, sw.radius, 2.5, sw.color, (t * 175.0) as u8);
    }

    // Smooth glowing particles
    for p in &app.particles {
        let alpha = ((p.life / p.max_life).clamp(0.0, 1.0) * 245.0) as u8;
        canvas.draw_aa_circle(p.x, p.y, p.size * 0.55, p.color, alpha);
    }

    // Cinema crimson flash on lethal gunshot
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 115.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::CRIMSON, a);
    }

    // Floating smoked-glass toast pill
    if let Some((msg, _)) = &app.toast {
        let lines = font.wrap_lines(msg, 14, true, 420);
        let max_w = lines.iter().map(|l| font.measure(l, 14, true)).max().unwrap_or(100);
        let w = (max_w + 36).min(460);
        let h = 16 + lines.len() as i32 * 20;
        let r = Rect::new((LOGICAL_W as i32 - w) / 2, 56, w, h);
        canvas.draw_glass_panel(r, 14.0, pal::CRIMSON_DARK, 235, Some(pal::CRIMSON_HI));
        for (i, line) in lines.iter().enumerate() {
            font.draw_centered(canvas, r.x + r.w / 2, r.y + 8 + i as i32 * 20, line, 14, true, pal::WHITE, false);
        }
    }

    canvas.offset_x = 0;
    canvas.offset_y = 0;
}

#[derive(Clone, Copy)]
enum BtnStyle {
    CeramicPrimary, // Warm bone-ivory pill with dark ink text (AirShelf 3.0 inspired!)
    CrimsonDanger,  // Deep oxblood crimson velvet
    SmokedGlass,    // Subtle translucent obsidian glass pill
    GoldActive,     // Selected segment / antique brass tint
}

/// Magnetic hover pill button: subtly drifts ±2.5px toward cursor when hovered!
fn push_btn(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    r: Rect,
    radius: f32,
    label: &str,
    font_px: u16,
    style: BtnStyle,
    disabled: bool,
    action: UiAction,
) {
    let hovered = !disabled && r.contains(app.mouse_x, app.mouse_y);
    let (mx, my) = if hovered {
        let (cx, cy) = r.center();
        let dx = ((app.mouse_x as f32 - cx) / (r.w as f32 * 0.5)).clamp(-1.0, 1.0) * 2.5;
        let dy = ((app.mouse_y as f32 - cy) / (r.h as f32 * 0.5)).clamp(-1.0, 1.0) * 2.0 - 1.0;
        (dx.round() as i32, dy.round() as i32)
    } else {
        (0, 0)
    };
    let rr = Rect::new(r.x + mx, r.y + my, r.w, r.h);

    let (fill, alpha, border, fresnel, text_col, bold) = if disabled {
        (0x161419, 175, Some((0x25212A, 140)), None, pal::TEXT_DIM, false)
    } else {
        match style {
            BtnStyle::CeramicPrimary => {
                let bg = if hovered { pal::IVORY_HI } else { pal::IVORY };
                if hovered {
                    canvas.draw_radial_glow(rr.x + rr.w / 2, rr.y + rr.h / 2, rr.w / 2, pal::AMBER, 26);
                }
                canvas.draw_soft_shadow(rr, radius, 8, 4, 110);
                (bg, 255, Some((pal::WHITE, 200)), Some((pal::WHITE, 255)), pal::INK, true)
            }
            BtnStyle::CrimsonDanger => {
                let bg = if hovered { pal::CRIMSON } else { 0x87202A };
                if hovered {
                    canvas.draw_radial_glow(rr.x + rr.w / 2, rr.y + rr.h / 2, rr.w / 2, pal::CRIMSON_HI, 40);
                }
                canvas.draw_soft_shadow(rr, radius, 8, 4, 120);
                (bg, 245, Some((pal::CRIMSON_HI, if hovered { 235 } else { 150 })), Some((pal::AMBER, 85)), pal::IVORY_HI, true)
            }
            BtnStyle::GoldActive => {
                let bg = if hovered { 0x3D301D } else { 0x302618 };
                (bg, 235, Some((pal::GOLD, 225)), Some((pal::AMBER, 110)), pal::AMBER, true)
            }
            BtnStyle::SmokedGlass => {
                let bg = if hovered { pal::GLASS_HI } else { pal::GLASS_MID };
                (
                    bg,
                    if hovered { 225 } else { 190 },
                    Some((if hovered { pal::GLASS_RIM_TOP } else { pal::GLASS_RIM }, 200)),
                    Some((pal::WHITE, if hovered { 75 } else { 35 })),
                    if hovered { pal::TEXT } else { pal::TEXT_SUB },
                    false,
                )
            }
        }
    };

    canvas.draw_rounded_rect(rr, radius, fill, alpha, border, fresnel);
    font.draw_centered(
        canvas,
        rr.x + rr.w / 2,
        rr.y + (rr.h - font_px as i32) / 2,
        label,
        font_px,
        bold,
        text_col,
        false,
    );

    if !disabled {
        app.hitboxes.push(HitBox { rect: r, action });
    }
}

/// Floating minimalist top bar: left wordmark, center Dynamic Island status capsule, right magnetic glass pills.
fn render_floating_header(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    island_text: &str,
    island_accent: u32,
    show_restart: bool,
) {
    // Left wordmark + live connection dot
    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::SAGE_HI,
        NetStatus::Connecting => pal::GOLD,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::CRIMSON_HI,
    };
    canvas.draw_radial_glow(30, 30, 12, dot_col, 65);
    canvas.draw_aa_circle(30.0, 30.0, 4.0, dot_col, 255);
    font.draw_tracked(canvas, 44, 20, "QUEUE", 18, true, pal::TEXT, 4);

    // Center Floating "Dynamic Island" Status Pill
    if !island_text.is_empty() {
        let tw = font.measure(island_text, 13, false);
        let pw = (tw + 44).clamp(160, 420);
        let pr = Rect::new(355 - pw / 2, 13, pw, 34);
        canvas.draw_glass_panel(pr, 17.0, pal::GLASS_DARK, 218, Some(pal::GLASS_RIM));
        canvas.draw_aa_circle((pr.x + 16) as f32, (pr.y + 17) as f32, 3.2, island_accent, 240);
        font.draw(canvas, pr.x + 28, pr.y + 10, island_text, 13, false, pal::TEXT);
    }

    // Right Floating Magnetic Pill Controls
    let mut rx = LOGICAL_W as i32 - 22;

    let mute_w = 48;
    rx -= mute_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 14, mute_w, 32),
        16.0,
        if app.config.muted { "静音" } else { "音效" },
        12,
        BtnStyle::SmokedGlass,
        false,
        UiAction::ToggleMute,
    );
    rx -= 8;

    let lb_w = 56;
    rx -= lb_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 14, lb_w, 32),
        16.0,
        "排行",
        13,
        if app.show_leaderboard { BtnStyle::GoldActive } else { BtnStyle::SmokedGlass },
        false,
        UiAction::ToggleLeaderboard,
    );
    rx -= 8;

    let rule_w = 56;
    rx -= rule_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 14, rule_w, 32),
        16.0,
        "规则",
        13,
        if app.show_rules { BtnStyle::GoldActive } else { BtnStyle::SmokedGlass },
        false,
        UiAction::ToggleRules,
    );
    rx -= 8;

    let ctx_w = 56;
    rx -= ctx_w;
    if show_restart {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 14, ctx_w, 32),
            16.0,
            "重开",
            13,
            BtnStyle::CrimsonDanger,
            false,
            UiAction::RestartToLobby,
        );
    } else {
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 14, ctx_w, 32),
            16.0,
            "档案",
            13,
            BtnStyle::SmokedGlass,
            false,
            UiAction::OpenProfileEdit,
        );
    }
}

/// Screen 1: Modern Noir × Inscryption Cinematic Title & Profile Card (960x540).
fn render_title_profile(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, atlas: &CardAtlas) {
    // Left Atmospheric Stage — warm candle spotlight, tracked QUEUE title, tilted card fan, revolver!
    canvas.draw_radial_glow(248, 244, 240, 0x3D2618, 92);
    canvas.draw_radial_glow(248, 405, 118, pal::CRIMSON_DARK, 72);

    let title = "QUEUE";
    let tw = font.measure_tracked(title, 38, true, 12);
    font.draw_tracked(canvas, 248 - tw / 2, 46, title, 38, true, pal::IVORY_HI, 12);
    // Subtle hairline gold rule + tracked editorial subtitle
    canvas.fill_rect_alpha(168, 98, 160, 1, pal::GOLD, 120);
    canvas.draw_aa_diamond(248.0, 98.5, 3.0, 3.0, pal::AMBER, 200);
    let sub = "LIAR'S DECK  ·  2-6 PLAYERS";
    let sw = font.measure_tracked(sub, 11, false, 2);
    font.draw_alpha(canvas, 248 - sw / 2, 108, sub, 11, false, pal::TEXT_SUB, 200, 2);

    // Graceful tilted 3-card fan with sculptural shadows
    draw_fanned_card(canvas, atlas, Some(CardRank::Queen), 166.0, 238.0, -0.23, 0.96, 0.96, 5.0, false, false, None, None);
    draw_fanned_card(canvas, atlas, Some(CardRank::King), 330.0, 238.0, 0.23, 0.96, 0.96, 5.0, false, false, None, None);
    draw_fanned_card(canvas, atlas, Some(CardRank::Joker), 248.0, 218.0, 0.0, 1.04, 1.04, 15.0, true, false, None, None);

    // Brushed-metal Revolver Cylinder below the cards
    draw_sculpted_revolver(
        canvas,
        248.0,
        414.0,
        46.0,
        6,
        1,
        (app.ambient_phase as f32) * 0.22,
        false,
        0.42,
    );

    // Right Floating Smoked-Glass Registration Card
    let card = Rect::new(496, 48, 418, 444);
    canvas.draw_glass_panel(card, 22.0, pal::GLASS_DARK, 225, None);

    font.draw(canvas, 530, 76, "玩家档案", 20, true, pal::TEXT);
    canvas.fill_rect_alpha(530, 108, 350, 1, pal::GLASS_RIM, 150);

    // Nickname
    font.draw(canvas, 530, 122, "昵称", 13, false, pal::TEXT_SUB);
    draw_glass_input(
        app,
        canvas,
        font,
        Rect::new(530, 144, 350, 40),
        InputField::Name,
        &app.draft_name.clone(),
        "输入你的昵称...",
    );

    // 8 Rounded Avatar Medallions (4 x 2)
    font.draw(canvas, 530, 198, "形象", 13, false, pal::TEXT_SUB);
    for i in 0..AVATAR_COUNT {
        let col = (i % 4) as i32;
        let row = (i / 4) as i32;
        let r = Rect::new(530 + col * 90, 220 + row * 66, 80, 56);
        let selected = app.draft_avatar == i;
        let hovered = r.contains(app.mouse_x, app.mouse_y);
        let bg = if selected {
            0x2E261B
        } else if hovered {
            pal::GLASS_HI
        } else {
            pal::GLASS_MID
        };
        let bd = if selected {
            pal::GOLD
        } else if hovered {
            pal::GLASS_RIM_TOP
        } else {
            pal::GLASS_RIM
        };
        canvas.draw_rounded_rect(r, 12.0, bg, 220, Some((bd, 220)), Some((pal::WHITE, 45)));
        draw_avatar_medallion(
            canvas,
            r.x + r.w / 2,
            r.y + r.h / 2,
            40,
            i,
            if selected { Some(pal::AMBER) } else { None },
            false,
        );
        app.hitboxes.push(HitBox {
            rect: r,
            action: UiAction::PickAvatar(i),
        });
    }

    // Room & Server side-by-side cleanly
    font.draw(canvas, 530, 358, "房间", 13, false, pal::TEXT_SUB);
    draw_glass_input(
        app,
        canvas,
        font,
        Rect::new(530, 380, 124, 38),
        InputField::Room,
        &app.draft_room.clone(),
        "tavern",
    );

    font.draw(canvas, 666, 358, "服务器", 13, false, pal::TEXT_SUB);
    draw_glass_input(
        app,
        canvas,
        font,
        Rect::new(666, 380, 214, 38),
        InputField::Server,
        &app.draft_server.clone(),
        "127.0.0.1:7777",
    );

    // Warm Bone-Ivory Ceramic Primary CTA
    push_btn(
        app,
        canvas,
        font,
        Rect::new(530, 434, 350, 42),
        14.0,
        "推门入座",
        15,
        BtnStyle::CeramicPrimary,
        false,
        UiAction::ConfirmOnboarding,
    );
}

fn draw_glass_input(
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
        canvas.draw_rounded_rect(
            Rect::new(r.x - 2, r.y - 2, r.w + 4, r.h + 4),
            12.0,
            pal::GOLD,
            26,
            Some((pal::GOLD, 65)),
            None,
        );
    }
    let border = if focused { pal::GOLD } else { pal::GLASS_RIM };
    canvas.draw_rounded_rect(
        r,
        10.0,
        0x0C0B0F,
        238,
        Some((border, if focused { 245 } else { 175 })),
        Some((pal::WHITE, 28)),
    );

    let display = if focused && !app.ime_preedit.is_empty() {
        format!("{value}[{}]", app.ime_preedit)
    } else {
        value.to_string()
    };
    let max_px = r.w - 28;
    let shown = if font.measure(&display, 14, false) > max_px {
        tail_fit(font, &display, 14, max_px)
    } else {
        display
    };

    if shown.is_empty() {
        font.draw(canvas, r.x + 14, r.y + (r.h - 14) / 2 - 1, placeholder, 14, false, pal::TEXT_DIM);
    } else {
        font.draw(canvas, r.x + 14, r.y + (r.h - 14) / 2 - 1, &shown, 14, false, pal::TEXT);
    }

    if focused && (app.ambient_phase % 2 == 0) {
        let tw = font.measure(&shown, 14, false);
        let cx = (r.x + 15 + tw).min(r.x + r.w - 10);
        canvas.fill_rect(cx, r.y + 10, 2, r.h - 20, pal::AMBER);
    }

    app.hitboxes.push(HitBox {
        rect: r,
        action: UiAction::FocusField(field),
    });
}

/// Screen 2: Spacious 16:9 Smoked-Glass Lobby with Shared/Individual Gun Rule selector!
fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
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
        NetStatus::Connecting => format!("正在连接 {}...", truncate_chars(&app.config.server_addr, 24)),
        NetStatus::Disconnected | NetStatus::Error(_) => "连接断开，自动重连中...".to_string(),
    };
    render_floating_header(app, canvas, font, &island, pal::SAGE_HI, false);

    // Left 6-Seat Ritual Table (x: 24..=676, y: 66..=516)
    let table_r = Rect::new(24, 66, 652, 450);
    draw_modern_tabletop(canvas, table_r, None);

    // Placed cleanly inside the inlaid brass track (track top = 85, track left = 44, track right = 656)
    font.draw(canvas, 56, 98, "牌桌席位", 16, true, pal::TEXT);
    let deck_hint = if online_cnt >= 5 { "5-6人自动扩容 30 张牌" } else { "2-4人标准 20 张牌" };
    let dw = font.measure(deck_hint, 12, false);
    font.draw(canvas, table_r.x + table_r.w - 34 - dw, 101, deck_hint, 12, false, pal::TEXT_SUB);

    for slot in 0..6 {
        let col = (slot % 2) as i32;
        let row = (slot / 2) as i32;
        let sr = Rect::new(56 + col * 300, 130 + row * 118, 288, 104);
        if let Some(seat) = seats.get(slot) {
            let is_me = seat.device_id == app.config.device_id;
            canvas.draw_glass_panel(
                sr,
                16.0,
                if is_me { 0x221E24 } else { pal::GLASS_DARK },
                220,
                if is_me { Some(pal::GOLD) } else { None },
            );
            draw_avatar_medallion(
                canvas,
                sr.x + 44,
                sr.y + sr.h / 2,
                54,
                seat.avatar,
                if is_me { Some(pal::AMBER) } else { None },
                !seat.online,
            );
            font.draw(
                canvas,
                sr.x + 86,
                sr.y + 26,
                &truncate_chars(&seat.name, 9),
                17,
                true,
                if is_me { pal::AMBER } else { pal::TEXT },
            );
            // Subtle title pill
            let tag = if !seat.online { "离线" } else { seat.title.as_str() };
            let tag_col = if !seat.online { pal::CRIMSON_HI } else { pal::TEXT_SUB };
            let tw = font.measure(tag, 12, false) + 18;
            let tr = Rect::new(sr.x + 86, sr.y + 58, tw, 24);
            canvas.draw_rounded_rect(tr, 12.0, pal::GLASS_HI, 180, Some((pal::GLASS_RIM, 150)), None);
            font.draw(canvas, tr.x + 9, tr.y + 5, tag, 12, false, tag_col);

            // Crisp "你" / seat index badge in top-right corner
            if is_me {
                let badge = Rect::new(sr.x + sr.w - 46, sr.y + 14, 32, 20);
                canvas.draw_rounded_rect(badge, 10.0, 0x3A2E1B, 235, Some((pal::GOLD, 210)), None);
                font.draw_centered(canvas, badge.x + badge.w / 2, badge.y + 4, "你", 11, true, pal::AMBER, false);
            } else {
                font.draw(canvas, sr.x + sr.w - 32, sr.y + 16, &format!("0{}", slot + 1), 11, false, pal::TEXT_DIM);
            }
        } else {
            canvas.draw_rounded_rect(sr, 16.0, 0x0B120F, 125, Some((pal::TABLE_LINE, 100)), None);
            font.draw_centered(
                canvas,
                sr.x + sr.w / 2,
                sr.y + sr.h / 2 - 7,
                &format!("0{} · 等待入座", slot + 1),
                13,
                false,
                pal::TEXT_DIM,
                false,
            );
        }
    }

    // Right Floating Sidebar (x: 696..=938)
    let cfg_r = Rect::new(696, 66, 242, 236);
    canvas.draw_glass_panel(cfg_r, 18.0, pal::GLASS_DARK, 224, None);

    // Live Sculpted Revolver Preview inside Config Card
    draw_sculpted_revolver(
        canvas,
        817.0,
        118.0,
        32.0,
        rev_mode.chambers(),
        if gun_rule == GunRule::SharedTable { 1 } else { 0 },
        app.revolver_angle,
        false,
        if gun_rule == GunRule::SharedTable { 0.45 } else { 0.15 },
    );

    // Segmented Gun Rule Selector (桌面共枪 vs 各自持枪)
    font.draw(canvas, 714, 162, "持枪方式", 12, false, pal::TEXT_DIM);
    let is_shared = gun_rule == GunRule::SharedTable;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(714, 181, 100, 30),
        10.0,
        "桌面共枪",
        13,
        if is_shared { BtnStyle::GoldActive } else { BtnStyle::SmokedGlass },
        false,
        UiAction::SetGunRule(GunRule::SharedTable),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(820, 181, 100, 30),
        10.0,
        "各自持枪",
        13,
        if !is_shared { BtnStyle::GoldActive } else { BtnStyle::SmokedGlass },
        false,
        UiAction::SetGunRule(GunRule::Individual),
    );

    // Segmented Chamber Selector (6发 vs 4发)
    font.draw(canvas, 714, 219, "弹仓规格", 12, false, pal::TEXT_DIM);
    let is_6 = rev_mode == RevolverMode::Classic6;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(714, 237, 100, 30),
        10.0,
        "6 发经典",
        13,
        if is_6 { BtnStyle::GoldActive } else { BtnStyle::SmokedGlass },
        false,
        UiAction::SetRevolverMode(RevolverMode::Classic6),
    );
    push_btn(
        app,
        canvas,
        font,
        Rect::new(820, 237, 100, 30),
        10.0,
        "4 发极速",
        13,
        if !is_6 { BtnStyle::GoldActive } else { BtnStyle::SmokedGlass },
        false,
        UiAction::SetRevolverMode(RevolverMode::Fast4),
    );

    let mode_hint = if is_shared {
        "全场共用同一把左轮，打响才重新装填"
    } else {
        "每名玩家独立持枪，各自累计开枪次数"
    };
    font.draw_centered(canvas, 817, 277, mode_hint, 11, false, pal::TEXT_DIM, false);

    // Primary Start Button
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
        Rect::new(696, 314, 242, 46),
        14.0,
        &start_label,
        15,
        BtnStyle::CeramicPrimary,
        !can_start,
        UiAction::StartGame,
    );

    // Room Chronicle Feed
    let log_r = Rect::new(696, 372, 242, 144);
    let room_logs = snap_opt.map(|s| s.room_log).unwrap_or_default();
    render_floating_chronicle(app, canvas, font, log_r, "房间动态", &room_logs);
}

/// Screen 3: Active Game — Cinema 16:9 Tabletop + Fanned Spring Cards + Shared/Individual Revolver!
fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, atlas: &CardAtlas) {
    let Some(snap) = app.snapshot.clone() else {
        render_floating_header(app, canvas, font, "载入中...", pal::GOLD, true);
        return;
    };
    let Some(GameView::LiarsDeck(view)) = snap.game_view.clone() else {
        render_lobby(app, canvas, font);
        return;
    };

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
    let island_dot = if app.is_my_turn() { pal::AMBER } else { pal::SAGE_HI };
    render_floating_header(app, canvas, font, &island, island_dot, true);

    let my_id = app.config.device_id.clone();
    let me_opt = view.players.iter().find(|p| p.device_id == my_id).cloned();
    let opponents: Vec<LiarsPlayerView> = view
        .players
        .iter()
        .filter(|p| p.device_id != my_id)
        .cloned()
        .collect();

    // 1. Top Opponents Floating Pills (x: 20..=682, y: 60..=132)
    render_opponents_bar(app, canvas, font, &opponents, &view);

    // 2. Sculptural Candlelit Center Tabletop (x: 20..=682, y: 144..=362)
    render_center_arena(app, canvas, font, atlas, &view);

    // 3. Bottom Fanned Hand Deck (x: 20..=682, y: 372..=528)
    if let Some(me) = &me_opt {
        render_my_fanned_hand(app, canvas, font, atlas, me, &view);
    } else {
        render_spectator_card(app, canvas, font, &snap);
    }

    // 4. Right Translucent Sidebar: Chronicle + Taunts + Ceramic/Crimson Actions (x: 698..=940)
    let log_r = Rect::new(698, 60, 242, 266);
    render_floating_chronicle(app, canvas, font, log_r, "牌局记录", &view.event_log);

    render_right_action_deck(app, canvas, font, me_opt.as_ref(), &view);
}

fn draw_modern_tabletop(canvas: &mut Canvas, r: Rect, accent_glow: Option<u32>) {
    canvas.draw_recessed_tabletop(r, accent_glow);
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
    let area_w = 662;
    let gap = 12;
    let card_w = ((area_w - gap * (count as i32 - 1)) / count as i32).min(240);
    let row_w = card_w * count as i32 + gap * (count as i32 - 1);
    let start_x = area_x + (area_w - row_w) / 2;

    for (i, opp) in opponents.iter().enumerate() {
        let r = Rect::new(start_x + i as i32 * (card_w + gap), 60, card_w, 72);
        let is_turn = view.turn_player_id.as_deref() == Some(opp.device_id.as_str());

        if is_turn {
            canvas.draw_radial_glow(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, pal::GOLD, 32);
        }
        let accent = if !opp.alive {
            Some(pal::CRIMSON_DARK)
        } else if is_turn {
            Some(pal::GOLD)
        } else {
            None
        };
        canvas.draw_glass_panel(
            r,
            16.0,
            if !opp.alive { 0x0F0D11 } else if is_turn { 0x201C24 } else { pal::GLASS_DARK },
            220,
            accent,
        );

        let compact = count >= 4;
        let av_size = if compact { 36 } else { 44 };
        draw_avatar_medallion(
            canvas,
            r.x + 14 + av_size / 2,
            r.y + r.h / 2,
            av_size,
            opp.avatar,
            if is_turn { Some(pal::AMBER) } else { None },
            !opp.alive,
        );

        let tx = r.x + 22 + av_size;
        let nm = truncate_chars(&opp.name, if compact { 4 } else { 7 });
        font.draw(
            canvas,
            tx,
            r.y + 11,
            &nm,
            if compact { 13 } else { 15 },
            true,
            if is_turn { pal::AMBER } else if opp.alive { pal::TEXT } else { pal::TEXT_DIM },
        );

        if is_turn && opp.alive && !compact {
            let badge = Rect::new(r.x + r.w - 58, r.y + 10, 46, 18);
            canvas.draw_rounded_rect(badge, 9.0, 0x3A2E1B, 235, Some((pal::GOLD, 210)), None);
            font.draw_centered(canvas, badge.x + badge.w / 2, badge.y + 3, "出牌中", 10, true, pal::AMBER, false);
        }

        if !opp.alive {
            font.draw(canvas, tx, r.y + 34, "已淘汰", 12, false, pal::CRIMSON_HI);
        } else if !opp.online {
            font.draw(canvas, tx, r.y + 34, "离线中", 12, false, pal::CRIMSON_HI);
        } else if compact {
            font.draw(canvas, tx, r.y + 34, &format!("{} 张牌", opp.card_count), 12, false, pal::SAGE_HI);
        } else {
            draw_mini_cards(canvas, tx, r.y + 34, opp.card_count);
            let nx = tx + (opp.card_count.min(5) as i32) * 10 + 6;
            font.draw(canvas, nx, r.y + 33, &format!("×{}", opp.card_count), 12, true, pal::SAGE_HI);
        }

        // In Individual mode show personal chamber pips; in Shared mode show personal triggers survived
        if view.gun_rule == GunRule::Individual {
            draw_chamber_dots(canvas, tx, r.y + 55, opp.shots_fired, opp.max_chambers, !opp.alive);
        } else if !compact && opp.alive {
            let lbl = if opp.shots_fired > 0 {
                format!("已躲 {} 枪", opp.shots_fired)
            } else {
                "共枪待命".to_string()
            };
            font.draw(canvas, tx, r.y + 51, &lbl, 11, false, pal::TEXT_DIM);
        }

        if let Some(em) = app.emotes.iter().find(|e| e.device_id == opp.device_id) {
            draw_emote_pill(canvas, font, r.x + r.w - 34, r.y + r.h - 4, &em.text);
        }
    }
}

fn draw_chamber_dots(canvas: &mut Canvas, x: i32, y: i32, fired: u8, total: u8, dead: bool) {
    for i in 0..total {
        let cx = (x + i as i32 * 11 + 3) as f32;
        let cy = y as f32;
        let col = if dead && i + 1 == fired {
            pal::CRIMSON_HI
        } else if i < fired {
            0x2D2A33
        } else {
            pal::GOLD
        };
        canvas.draw_aa_circle(cx, cy, 3.6, col, 245);
        if i >= fired && !dead {
            canvas.draw_aa_circle(cx - 0.8, cy - 0.8, 1.2, pal::WHITE, 180);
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
    let table = Rect::new(20, 138, 662, 212);
    let glow = match view.stage {
        LiarsStage::Reveal => Some(pal::GOLD),
        LiarsStage::Revolver => Some(pal::CRIMSON_HI),
        LiarsStage::MatchOver => Some(pal::GOLD),
        _ => if app.is_my_turn() { Some(pal::GOLD_DIM) } else { None },
    };
    draw_modern_tabletop(canvas, table, glow);

    // Left Wing: Sculpted Crimson Wax Seal displaying the Target Card!
    draw_wax_seal_badge(canvas, font, 108.0, 236.0, 33.0, view.target_rank);
    font.draw_centered(canvas, 108, 282, "本轮真牌", 12, false, pal::TEXT_SUB, false);

    // Right Wing (during Playing/Reveal): Live Shared Table Revolver OR Deck counter!
    if matches!(view.stage, LiarsStage::Playing | LiarsStage::Reveal) {
        if view.gun_rule == GunRule::SharedTable {
            let tension = view.table_shots_fired as f32 / (view.table_max_chambers.max(1) as f32);
            draw_sculpted_revolver(
                canvas,
                594.0,
                234.0,
                33.0,
                view.table_max_chambers,
                view.table_shots_fired,
                app.revolver_angle,
                false,
                tension,
            );
            let lbl = format!("桌面共枪 {}/{}", view.table_shots_fired, view.table_max_chambers);
            let col = if tension >= 0.65 { pal::CRIMSON_HI } else { pal::TEXT_SUB };
            font.draw_centered(canvas, 594, 282, &lbl, 12, tension >= 0.65, col, false);
        } else {
            let box_r = Rect::new(548, 206, 92, 66);
            canvas.draw_glass_panel(box_r, 14.0, pal::GLASS_DARK, 185, None);
            font.draw_centered(canvas, 594, 218, &format!("{}", view.table_pile_count), 22, true, pal::AMBER, false);
            font.draw_centered(canvas, 594, 248, "桌面牌数", 12, false, pal::TEXT_DIM, false);
        }
    }

    let cx = 352.0f32;
    let cy = 224.0f32;

    match view.stage {
        LiarsStage::Playing => {
            let eased = app.card_flight_t * app.card_flight_t * app.card_flight_t;
            let fly_y = eased * 70.0;
            let pile = view.table_pile_count.min(6) as i32;
            if pile == 0 {
                let slot = Rect::new(cx as i32 - 46, cy as i32 - 64, 92, 128);
                canvas.draw_rounded_rect(slot, 12.0, 0x0E1210, 90, Some((pal::TABLE_LINE, 160)), None);
                font.draw_centered(canvas, cx as i32, cy as i32 - 8, "等待出牌", 14, false, pal::TEXT_DIM, false);
            } else {
                for i in 0..pile {
                    let is_top = i == pile - 1;
                    let ang = ((i as f32) - (pile as f32 - 1.0) * 0.5) * 0.07;
                    let dx = (i - pile / 2) as f32 * 10.0;
                    let dy = if is_top { fly_y } else { (i % 2) as f32 * 3.0 };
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

            // Sleek floating claim capsule
            if let Some(claim) = &view.last_claim {
                let txt = format!(
                    "{} 宣称出 {} 张 [{}] · 桌共 {} 张",
                    truncate_chars(&claim.player_name, 7),
                    claim.count,
                    view.target_rank.short_label(),
                    view.table_pile_count
                );
                let pw = (font.measure(&txt, 14, false) + 34).min(380);
                let pr = Rect::new(cx as i32 - pw / 2, 304, pw, 30);
                canvas.draw_glass_panel(pr, 15.0, pal::GLASS_DARK, 228, Some(pal::GOLD_DIM));
                font.draw_centered(canvas, cx as i32, pr.y + 8, &txt, 14, false, pal::TEXT, false);
            } else if let Some(tid) = &view.turn_player_id {
                let nm = view
                    .players
                    .iter()
                    .find(|p| &p.device_id == tid)
                    .map(|p| p.name.as_str())
                    .unwrap_or("");
                font.draw_centered(
                    canvas,
                    cx as i32,
                    312,
                    &format!("轮到 {} 先手出牌", truncate_chars(nm, 9)),
                    14,
                    true,
                    pal::AMBER,
                    false,
                );
            }
        }
        LiarsStage::Reveal => {
            if let Some(rev) = &view.reveal {
                let n = rev.revealed_cards.len() as i32;
                let step = 104.0f32;
                let start_x = cx - ((n - 1) as f32 * step) * 0.5;

                for (i, &card) in rev.revealed_cards.iter().enumerate() {
                    let card_t = ((app.reveal_t * 1.5) - i as f32 * 0.22).clamp(0.0, 1.0);
                    let x = start_x + i as f32 * step;
                    if card_t < 0.48 {
                        let sx = (1.0 - card_t / 0.48).max(0.06) * 0.84;
                        draw_fanned_card(canvas, atlas, None, x, cy - 6.0, 0.0, sx, 0.84, 8.0, false, false, None, None);
                    } else {
                        let sx = (((card_t - 0.48) / 0.52).min(1.0) * 0.84).max(0.08);
                        let valid = card.is_valid_for(view.target_rank);
                        let glint = if card_t < 0.72 { Some((card_t - 0.48) / 0.24) } else { None };
                        draw_fanned_card(
                            canvas,
                            atlas,
                            Some(card),
                            x,
                            cy - 6.0,
                            0.0,
                            sx,
                            0.84,
                            10.0,
                            false,
                            false,
                            Some(valid),
                            glint,
                        );
                        // Instant truth / lie tag below each revealed card
                        if card_t >= 0.78 {
                            let tag_r = Rect::new(x as i32 - 22, (cy + 58.0) as i32, 44, 18);
                            let (t_bg, t_bd, t_col, t_lbl) = if valid {
                                (pal::SAGE_DARK, pal::SAGE_HI, pal::SAGE_HI, "真牌")
                            } else {
                                (pal::CRIMSON_DARK, pal::CRIMSON_HI, pal::CRIMSON_HI, "假牌")
                            };
                            canvas.draw_rounded_rect(tag_r, 9.0, t_bg, 240, Some((t_bd, 210)), None);
                            font.draw_centered(canvas, tag_r.x + tag_r.w / 2, tag_r.y + 3, t_lbl, 11, true, t_col, false);
                        }
                    }
                }

                let (verdict, bg, bd) = if rev.was_liar {
                    (format!("识破谎言 · {} 上左轮", truncate_chars(&rev.victim_name, 8)), pal::CRIMSON_DARK, pal::CRIMSON_HI)
                } else {
                    (format!("全为真牌 · {} 质疑失败", truncate_chars(&rev.victim_name, 8)), pal::SAGE_DARK, pal::SAGE_HI)
                };
                let pw = (font.measure(&verdict, 13, true) + 36).min(380);
                let pr = Rect::new(cx as i32 - pw / 2, 308, pw, 28);
                canvas.draw_glass_panel(pr, 14.0, bg, 238, Some(bd));
                font.draw_centered(canvas, cx as i32, pr.y + 7, &verdict, 13, true, pal::WHITE, false);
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
                    (rev.victim_name.clone(), rev.victim_id.clone(), f, m, false)
                } else {
                    ("".into(), "".into(), 0, 6, false)
                };

            let tension = fired as f32 / (max_ch.max(1) as f32);
            draw_sculpted_revolver(
                canvas,
                cx,
                cy - 8.0,
                48.0,
                max_ch,
                fired,
                app.revolver_angle,
                lethal_flash,
                tension.max(0.38),
            );

            // Show live Russian roulette odds cleanly inset inside the right wing of the brass track!
            let remaining = max_ch.saturating_sub(fired).max(1);
            let lethal_pct = (100u32 + (remaining as u32 / 2)) / remaining as u32;
            let gun_mode_str = if view.gun_rule == GunRule::SharedTable { "桌面共枪" } else { "个人左轮" };
            let odds_r = Rect::new(530, 199, 114, 74);
            let odds_cx = odds_r.x + odds_r.w / 2;
            canvas.draw_glass_panel(
                odds_r,
                14.0,
                pal::GLASS_DARK,
                198,
                Some(if lethal_pct >= 50 { pal::CRIMSON_HI } else { pal::GOLD_DIM }),
            );
            font.draw_centered(canvas, odds_cx, 209, gun_mode_str, 11, false, pal::TEXT_DIM, false);
            font.draw_centered(
                canvas,
                odds_cx,
                227,
                &format!("{}%", lethal_pct),
                22,
                true,
                if lethal_pct >= 50 { pal::CRIMSON_HI } else { pal::AMBER },
                false,
            );
            font.draw_centered(canvas, odds_cx, 254, "本发致命率", 11, false, pal::TEXT_SUB, false);

            if view.stage == LiarsStage::Revolver {
                let is_me = victim_id == app.config.device_id;
                if is_me {
                    push_btn(
                        app,
                        canvas,
                        font,
                        Rect::new(cx as i32 - 108, 294, 216, 40),
                        14.0,
                        &format!("扣动扳机 ({}/{})", fired + 1, max_ch),
                        15,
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
                    font.draw_centered(canvas, cx as i32, 306, &msg, 15, true, pal::AMBER, false);
                }
            } else if let Some(shot) = &view.shot_outcome {
                let (msg, col) = if shot.was_lethal {
                    (format!("砰！{} 中弹淘汰", truncate_chars(&shot.victim_name, 8)), pal::CRIMSON_HI)
                } else {
                    (format!("咔哒… 空枪，{} 逃过一劫", truncate_chars(&shot.victim_name, 8)), pal::SAGE_HI)
                };
                font.draw_centered(canvas, cx as i32, 306, &msg, 16, true, col, false);
            }
        }
        LiarsStage::MatchOver => {
            if let Some(sum) = &view.summary {
                canvas.draw_radial_glow(cx as i32, cy as i32 - 12, 110, pal::GOLD, 55);
                draw_avatar_medallion(canvas, cx as i32, cy as i32 - 22, 68, sum.winner_avatar, Some(pal::AMBER), false);
                font.draw_centered(
                    canvas,
                    cx as i32,
                    cy as i32 + 24,
                    &format!("{} 赢得本局", sum.winner_name),
                    20,
                    true,
                    pal::AMBER,
                    false,
                );
                font.draw_centered(
                    canvas,
                    cx as i32,
                    cy as i32 + 52,
                    &truncate_chars(&sum.roast_line, 28),
                    13,
                    false,
                    pal::TEXT_SUB,
                    false,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx as i32 - 134, 312, 126, 36),
                    12.0,
                    "再来一局",
                    14,
                    BtnStyle::CeramicPrimary,
                    false,
                    UiAction::StartGame,
                );
                push_btn(
                    app,
                    canvas,
                    font,
                    Rect::new(cx as i32 + 8, 312, 126, 36),
                    12.0,
                    "返回大厅",
                    14,
                    BtnStyle::SmokedGlass,
                    false,
                    UiAction::RestartToLobby,
                );
            }
        }
    }
}

/// Bottom Fanned 3D Cards with Critically-Damped Spring Lift + Neighbor Parting + Tilted Rotation!
fn render_my_fanned_hand(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    atlas: &CardAtlas,
    me: &LiarsPlayerView,
    view: &LiarsDeckView,
) {
    // Left Sleek Obsidian Player Crest (x: 20..=154, y: 374..=520)
    let crest = Rect::new(20, 374, 134, 146);
    let my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;
    let my_revolver_turn = view.stage == LiarsStage::Revolver
        && view
            .reveal
            .as_ref()
            .is_some_and(|r| r.victim_id == me.device_id);
    let my_turn = my_play_turn || my_revolver_turn;
    let crest_accent = if my_revolver_turn {
        Some(pal::CRIMSON_HI)
    } else if my_play_turn {
        Some(pal::GOLD)
    } else {
        None
    };
    if let Some(glow_col) = crest_accent {
        canvas.draw_radial_glow(crest.x + crest.w / 2, crest.y + crest.h / 2, 92, glow_col, 32);
    }
    canvas.draw_glass_panel(
        crest,
        18.0,
        if my_turn { 0x241F26 } else { pal::GLASS_DARK },
        226,
        crest_accent,
    );
    draw_avatar_medallion(
        canvas,
        crest.x + crest.w / 2,
        crest.y + 38,
        50,
        me.avatar,
        if my_revolver_turn {
            Some(pal::CRIMSON_HI)
        } else if my_play_turn {
            Some(pal::AMBER)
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
        15,
        true,
        if my_revolver_turn {
            pal::CRIMSON_HI
        } else if my_play_turn {
            pal::AMBER
        } else {
            pal::TEXT
        },
        false,
    );

    if view.gun_rule == GunRule::Individual {
        let pips_w = me.max_chambers as i32 * 11 - 4;
        draw_chamber_dots(
            canvas,
            crest.x + (crest.w - pips_w) / 2,
            crest.y + 102,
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
        font.draw_centered(canvas, crest.x + crest.w / 2, crest.y + 96, &sub, 12, false, pal::TEXT_SUB, false);
    }

    if my_revolver_turn {
        let pill = Rect::new(crest.x + 26, crest.y + 118, 82, 20);
        canvas.draw_rounded_rect(pill, 10.0, pal::CRIMSON_DARK, 240, Some((pal::CRIMSON_HI, 225)), None);
        font.draw_centered(canvas, pill.x + pill.w / 2, pill.y + 4, "轮你开枪", 11, true, pal::WHITE, false);
    } else if my_play_turn {
        let pill = Rect::new(crest.x + 26, crest.y + 118, 82, 20);
        canvas.draw_rounded_rect(pill, 10.0, 0x3A2E1B, 235, Some((pal::GOLD, 215)), None);
        font.draw_centered(canvas, pill.x + pill.w / 2, pill.y + 4, "你的回合", 11, true, pal::AMBER, false);
    }

    if let Some(em) = app.emotes.iter().find(|e| e.device_id == me.device_id) {
        draw_emote_pill(canvas, font, crest.x + crest.w / 2, crest.y + 12, &em.text);
    }

    // Fanned 3D Playing Cards (x: 168..=680, y: 360..=526 — ZERO bottom clipping!)
    let is_my_play_turn = view.stage == LiarsStage::Playing
        && view.turn_player_id.as_deref() == Some(me.device_id.as_str())
        && me.alive;

    let hand = &view.your_hand;
    if !me.alive {
        font.draw_centered(canvas, 424, 444, "你已淘汰 · 观战中", 16, true, pal::CRIMSON_HI, false);
        return;
    }
    if hand.is_empty() {
        font.draw_centered(canvas, 424, 444, "手牌已打空 · 静待结果", 16, true, pal::SAGE_HI, false);
        return;
    }

    let n = hand.len();
    let fan_cx = 424.0f32;
    let base_y = 446.0f32;
    let spacing = if n >= 5 { 88.0 } else { 98.0 };
    let mid = (n as f32 - 1.0) * 0.5;

    // First pass: detect hovered card from right-to-left (topmost in fan overlap!)
    if is_my_play_turn && !view.must_challenge {
        for idx in (0..n).rev() {
            let rel = idx as f32 - mid;
            let cx = fan_cx + rel * spacing + app.card_spread[idx];
            let cy = base_y + rel.abs() * 4.0 - app.card_lift[idx];
            let hit = Rect::new((cx - CARD_W as f32 * 0.48) as i32, (cy - CARD_H as f32 * 0.5) as i32, (CARD_W as f32 * 0.96) as i32, CARD_H as i32);
            if hit.contains(app.mouse_x, app.mouse_y) {
                app.hovered_card = Some(idx);
                break;
            }
        }
    }

    // Draw order: non-hovered cards first, hovered card last so it always pops cleanly on top!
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
        // Cards straighten toward 0° smoothly as they lift!
        let lift_ratio = (lift / 24.0).clamp(0.0, 1.0);
        let angle = rel * 0.056 * (1.0 - lift_ratio * 0.85);
        let scale = 0.94 + if hovered { 0.08 } else if selected { 0.05 } else { 0.0 };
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

        if is_my_play_turn && !view.must_challenge {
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
    let r = Rect::new(20, 384, 662, 134);
    canvas.draw_glass_panel(r, 18.0, pal::GLASS_DARK, 215, None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 32, "当前对局进行中 · 观战席", 16, true, pal::AMBER, false);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(r.x + r.w / 2 - 110, r.y + 72, 220, 38),
        12.0,
        if join_next { "✓ 下局自动入座" } else { "仅观战 (点击加入下局)" },
        14,
        if join_next { BtnStyle::CeramicPrimary } else { BtnStyle::SmokedGlass },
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
    // 2x2 Sleek Glass Taunt Chips (x: 698..=940, y: 338..=400)
    let emotes = [
        (EmoteKind::Sus, "在演!"),
        (EmoteKind::Smug, "稳了"),
        (EmoteKind::Gg, "寄了"),
        (EmoteKind::Fire, "搞快点"),
    ];
    for (i, (em, lbl)) in emotes.iter().enumerate() {
        let col = (i % 2) as i32;
        let row = (i / 2) as i32;
        let er = Rect::new(698 + col * 124, 338 + row * 33, 118, 28);
        push_btn(
            app,
            canvas,
            font,
            er,
            10.0,
            lbl,
            13,
            BtnStyle::SmokedGlass,
            false,
            UiAction::SendEmote(*em),
        );
    }

    // Primary Ceramic + Crimson Actions (x: 698..=940, y: 414..=520)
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
        Rect::new(698, 414, 242, 48),
        14.0,
        &play_label,
        15,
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
        Rect::new(698, 472, 242, 48),
        14.0,
        chal_label,
        15,
        BtnStyle::CrimsonDanger,
        !can_challenge,
        UiAction::Challenge,
    );
}

/// Translucent Smoked-Glass Chronicle Feed with geometric status markers, hanging indent & top fade!
/// Zero missing-glyph tofu boxes: uses anti-aliased SDF dots/diamonds instead of fragile Unicode symbols.
fn render_floating_chronicle(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    r: Rect,
    title: &str,
    entries: &[LogEntry],
) {
    canvas.draw_glass_panel(r, 18.0, pal::GLASS_DARK, 214, None);
    font.draw(canvas, r.x + 16, r.y + 12, title, 13, true, pal::TEXT_SUB);
    canvas.fill_rect_alpha(r.x + 14, r.y + 34, r.w - 28, 1, pal::GLASS_RIM, 120);

    // (dot_color, text_color, is_first_line, is_diamond_marker, line_text)
    let inner_w = r.w - 40;
    let mut wrapped: Vec<(u32, u32, bool, bool, String)> = Vec::new();
    for entry in entries {
        let (dot_col, text_col, diamond) = match entry.kind {
            LogKind::System => (pal::TEXT_DIM, pal::TEXT_SUB, false),
            LogKind::Play => (pal::GOLD, pal::TEXT, true),
            LogKind::Challenge => (pal::AMBER, pal::AMBER, true),
            LogKind::VerdictGood => (pal::SAGE_HI, pal::SAGE_HI, false),
            LogKind::VerdictBad => (pal::CRIMSON_HI, pal::CRIMSON_HI, true),
            LogKind::ShotSafe => (pal::SAGE_HI, pal::SAGE_HI, false),
            LogKind::ShotLethal => (pal::CRIMSON_HI, pal::CRIMSON_HI, true),
            LogKind::Win => (pal::AMBER, pal::AMBER, true),
        };
        for (li, line) in font.wrap_lines(&entry.text, 12, false, inner_w).into_iter().enumerate() {
            wrapped.push((dot_col, text_col, li == 0, diamond, line));
        }
    }

    let line_h = 19;
    let content_top = r.y + 42;
    let visible_rows = ((r.h - 52) / line_h).max(1) as usize;
    let max_scroll = wrapped.len().saturating_sub(visible_rows);
    if app.log_scroll > max_scroll {
        app.log_scroll = max_scroll;
    }

    if wrapped.is_empty() {
        font.draw(canvas, r.x + 16, content_top + 6, "静待开局…", 13, false, pal::TEXT_DIM);
    } else {
        let end = wrapped.len().saturating_sub(app.log_scroll);
        let start = end.saturating_sub(visible_rows);
        let slice = &wrapped[start..end];
        for (row_idx, (dot_col, text_col, is_first, diamond, text)) in slice.iter().enumerate() {
            let is_recent = app.log_scroll == 0 && (start + row_idx + 2 >= wrapped.len());
            let alpha = if row_idx == 0 && start > 0 { 135 } else if is_recent { 255 } else { 195 };
            let ly = content_top + row_idx as i32 * line_h;
            if *is_first {
                let dx = (r.x + 17) as f32;
                let dy = (ly + 7) as f32;
                if *diamond {
                    canvas.draw_aa_diamond(dx, dy, 3.0, 3.0, *dot_col, alpha);
                } else {
                    canvas.draw_aa_circle(dx, dy, 2.4, *dot_col, alpha);
                }
            }
            let draw_col = if is_recent { *text_col } else { pal::TEXT_SUB };
            font.draw_alpha(
                canvas,
                r.x + 27,
                ly,
                text,
                12,
                false,
                draw_col,
                alpha,
                0,
            );
        }
    }

    if max_scroll > 0 {
        let bx = r.x + r.w - 48;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx, r.y + 8, 18, 20),
            6.0,
            "↑",
            11,
            BtnStyle::SmokedGlass,
            app.log_scroll >= max_scroll,
            UiAction::ScrollLog(2),
        );
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx + 22, r.y + 8, 18, 20),
            6.0,
            "↓",
            11,
            BtnStyle::SmokedGlass,
            app.log_scroll == 0,
            UiAction::ScrollLog(-2),
        );
    }
}

/// 16:9 Spacious Smoked-Glass Rules Spread (includes Shared Single-Gun & Individual modes!).
fn render_rules_modal(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 185);
    let m = Rect::new(48, 36, LOGICAL_W as i32 - 96, LOGICAL_H as i32 - 72);
    canvas.draw_glass_panel(m, 22.0, pal::GLASS_DARK, 244, Some(pal::GOLD_DIM));

    font.draw(canvas, m.x + 30, m.y + 22, "游戏规则 · 骗子酒馆", 20, true, pal::TEXT);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(m.x + m.w - 86, m.y + 18, 60, 32),
        12.0,
        "关闭",
        13,
        BtnStyle::SmokedGlass,
        false,
        UiAction::ToggleRules,
    );
    canvas.fill_rect_alpha(m.x + 28, m.y + 62, m.w - 56, 1, pal::GLASS_RIM, 150);

    let mid = m.x + m.w / 2;
    canvas.fill_rect_alpha(mid, m.y + 76, 1, m.h - 100, pal::GLASS_RIM, 120);

    let left = [
        ("1. 核心目标", "2-6 人同桌博弈，依靠嘴炮演戏与识破谎言，成为最后存活的玩家。"),
        ("2. 牌堆与手牌", "2-4 人局共 20 张牌（6Q / 6K / 6A / 2★）；5-6 人局自动扩容至 30 张牌（9Q / 9K / 9A / 3★）。每轮存活玩家各发 5 张手牌。"),
        ("3. 本轮真牌与万能牌", "每轮随机指定 Q / K / A 之一为真牌（桌面左侧火漆印）。★ 小丑为万能牌，可充当任意真牌；手牌右上绿点为真牌标记。"),
        ("4. 回合操作", "• 出牌：扣出 1~3 张牌，宣称全是本轮真牌（可真可假）。\n• 质疑：怀疑上家撒谎时立即翻开上家刚打出的牌。"),
    ];
    let right = [
        ("5. 翻牌判定", "• 有任意 1 张假牌：出牌者撒谎被抓，由出牌者受罚。\n• 全为真牌或 ★：质疑者冤枉好人，由质疑者自己受罚。"),
        ("6. 双左轮模式（大厅可切换）", "• 桌面共枪（一把枪）：全场共用桌中央同一把左轮，每次受罚递增同一弹仓（1/6 → 5/6），打响淘汰后才重新装填。\n• 各自持枪（经典）：每名玩家各自持有一把独立左轮。"),
        ("7. 排队与特殊规则", "• 仅剩 1 人有手牌时必须质疑上家。\n• 无回合倒计时，排到主游戏直接切屏；全员关窗 10 秒自动清局。"),
    ];

    let col_w = m.w / 2 - 54;
    let mut ly = m.y + 78;
    for (h, b) in left {
        font.draw(canvas, m.x + 30, ly, h, 14, true, pal::AMBER);
        ly += 22;
        for line in font.wrap_lines(b, 13, false, col_w) {
            font.draw(canvas, m.x + 30, ly, &line, 13, false, pal::TEXT_SUB);
            ly += 19;
        }
        ly += 10;
    }

    let mut ry = m.y + 78;
    for (h, b) in right {
        font.draw(canvas, mid + 24, ry, h, 14, true, pal::AMBER);
        ry += 22;
        for line in font.wrap_lines(b, 13, false, col_w) {
            font.draw(canvas, mid + 24, ry, &line, 13, false, pal::TEXT_SUB);
            ry += 19;
        }
        ry += 12;
    }
}

/// 16:9 Spacious Smoked-Glass Squad Leaderboard Modal.
fn render_leaderboard_modal(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 185);
    let m = Rect::new(80, 40, LOGICAL_W as i32 - 160, LOGICAL_H as i32 - 80);
    canvas.draw_glass_panel(m, 22.0, pal::GLASS_DARK, 244, Some(pal::GOLD_DIM));

    font.draw(canvas, m.x + 30, m.y + 22, "车队处刑榜", 20, true, pal::TEXT);
    push_btn(
        app,
        canvas,
        font,
        Rect::new(m.x + m.w - 86, m.y + 18, 60, 32),
        12.0,
        "关闭",
        13,
        BtnStyle::SmokedGlass,
        false,
        UiAction::ToggleLeaderboard,
    );

    // Exact optical column coordinates so headers & values align to the pixel!
    let col_win = m.x + 336;
    let col_bluff = m.x + 538;
    let col_catch = m.x + 602;
    let col_false = m.x + 666;
    let col_dodge = m.x + 730;

    let hy = m.y + 70;
    font.draw(canvas, m.x + 34, hy, "排名 / 玩家", 12, false, pal::TEXT_DIM);
    font.draw(canvas, col_win, hy, "胜场 / 胜率", 12, false, pal::TEXT_DIM);
    font.draw_centered(canvas, col_bluff, hy, "骗人", 12, false, pal::TEXT_DIM, false);
    font.draw_centered(canvas, col_catch, hy, "抓谎", 12, false, pal::TEXT_DIM, false);
    font.draw_centered(canvas, col_false, hy, "冤种", 12, false, pal::TEXT_DIM, false);
    font.draw_centered(canvas, col_dodge, hy, "躲枪", 12, false, pal::TEXT_DIM, false);
    canvas.fill_rect_alpha(m.x + 28, hy + 22, m.w - 56, 1, pal::GLASS_RIM, 140);

    let entries = app
        .snapshot
        .as_ref()
        .map(|s| s.leaderboard.clone())
        .unwrap_or_default();

    if entries.is_empty() {
        font.draw_centered(canvas, LOGICAL_W as i32 / 2, m.y + 220, "暂无历史战绩", 15, false, pal::TEXT_DIM, false);
        return;
    }

    for (i, entry) in entries.iter().take(6).enumerate() {
        let ry = m.y + 104 + i as i32 * 56;
        let row = Rect::new(m.x + 28, ry, m.w - 56, 48);
        let is_me = entry.device_id == app.config.device_id;
        canvas.draw_rounded_rect(
            row,
            13.0,
            if is_me { 0x241F27 } else { pal::GLASS_MID },
            218,
            Some((if is_me { pal::GOLD } else { pal::GLASS_RIM }, 185)),
            Some((pal::WHITE, if is_me { 55 } else { 22 })),
        );

        // Metallic rank badge pill (#1 Gold / #2 Silver / #3 Bronze)
        let (rk_bg, rk_col) = match i {
            0 => (0x3F3118, pal::AMBER),
            1 => (0x2A2D36, 0xD4DCE8),
            2 => (0x33221A, 0xD69C72),
            _ => (pal::GLASS_HI, pal::TEXT_SUB),
        };
        let rk_r = Rect::new(row.x + 12, row.y + 12, 34, 24);
        canvas.draw_rounded_rect(rk_r, 8.0, rk_bg, 235, Some((rk_col, 130)), None);
        font.draw_centered(canvas, rk_r.x + rk_r.w / 2, rk_r.y + 5, &format!("#{}", i + 1), 13, true, rk_col, false);

        draw_avatar_medallion(canvas, row.x + 74, row.y + 24, 34, entry.avatar, None, false);
        font.draw(
            canvas,
            row.x + 104,
            row.y + 10,
            &truncate_chars(&entry.name, 9),
            15,
            true,
            if is_me { pal::AMBER } else { pal::TEXT },
        );
        font.draw(canvas, row.x + 104, row.y + 29, &entry.title, 11, false, pal::TEXT_DIM);

        // Win rate + sleek thin progress bar
        let wr = entry.stats.win_rate_pct();
        font.draw(
            canvas,
            col_win,
            row.y + 10,
            &format!("{} 胜 / {} 局 ({}%)", entry.stats.wins, entry.stats.games_played, wr),
            13,
            true,
            pal::SAGE_HI,
        );
        let bar_bg = Rect::new(col_win, row.y + 32, 136, 5);
        canvas.draw_rounded_rect(bar_bg, 2.5, 0x1A2120, 220, None, None);
        let fill_w = ((136 * wr.min(100) as i32) / 100).max(if wr > 0 { 6 } else { 0 });
        if fill_w > 0 {
            canvas.draw_rounded_rect(Rect::new(bar_bg.x, bar_bg.y, fill_w, 5), 2.5, pal::SAGE, 240, None, None);
        }

        // Crisp centered numeric stat columns
        font.draw_centered(canvas, col_bluff, row.y + 16, &entry.stats.bluffs_survived.to_string(), 14, true, pal::TEXT, false);
        font.draw_centered(canvas, col_catch, row.y + 16, &entry.stats.liars_caught.to_string(), 14, true, pal::AMBER, false);
        font.draw_centered(canvas, col_false, row.y + 16, &entry.stats.false_challenges.to_string(), 14, false, pal::CRIMSON_HI, false);
        font.draw_centered(canvas, col_dodge, row.y + 16, &entry.stats.shots_survived.to_string(), 14, false, pal::SAGE_HI, false);
    }

    // Subtle footer rule explaining persistence
    canvas.fill_rect_alpha(m.x + 28, m.y + m.h - 42, m.w - 56, 1, pal::GLASS_RIM, 100);
    font.draw_centered(
        canvas,
        LOGICAL_W as i32 / 2,
        m.y + m.h - 28,
        "战绩由服务端按设备长期累计 · 称号随胜率与风格实时解锁",
        12,
        false,
        pal::TEXT_DIM,
        false,
    );
}

fn draw_emote_pill(canvas: &mut Canvas, font: &UiFont, cx: i32, y: i32, text: &str) {
    let w = font.measure(text, 12, true) + 18;
    let x = (cx - w / 2).clamp(8, LOGICAL_W as i32 - w - 8);
    let r = Rect::new(x, (y - 24).max(52), w, 24);
    canvas.draw_rounded_rect(r, 12.0, pal::IVORY_HI, 245, Some((pal::GOLD, 220)), None);
    font.draw_centered(canvas, r.x + r.w / 2, r.y + 5, text, 12, true, pal::INK, false);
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
