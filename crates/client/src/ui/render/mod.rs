mod doudizhu;
mod duel;
mod hall;
mod liars_deck;

use protocol::{AVATAR_COUNT, CardRank, GameMode, GameView, LogEntry, LogKind};

use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::UiFont;
use crate::ui::sprites::{
    draw_avatar_medallion, draw_fanned_card, draw_pixel_icon, draw_pixel_revolver, CardAtlas,
    IconKind,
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
        Screen::Hall => hall::render_hall(app, canvas, font),
        Screen::Lobby => render_lobby(app, canvas, font),
        Screen::Game => render_game(app, canvas, font, atlas),
    }

    if app.show_rules || app.show_leaderboard || app.show_chat_modal {
        app.hitboxes.clear();
    }
    if app.show_rules {
        render_rules_modal(app, canvas, font);
    } else if app.show_leaderboard {
        render_leaderboard_modal(app, canvas, font);
    } else if app.show_chat_modal && app.screen != Screen::Hall {
        hall::render_chat_modal(app, canvas, font);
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
        canvas.fill_rect_alpha(
            p.x.round() as i32 - sz / 2,
            p.y.round() as i32 - sz / 2,
            sz,
            sz,
            p.color,
            alpha,
        );
    }

    // Procedural PixelFX layer (lightning, slashes, magic circles, coins, popups, pixel wipe)
    app.vfx.render(canvas, font);

    // Cinema crimson flash on lethal gunshot / bomb
    if app.red_flash > 0.0 {
        let a = (app.red_flash.clamp(0.0, 1.0) * 120.0) as u8;
        canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::CRIMSON, a);
    }

    // Floating pixel toast notification
    if let Some((msg, _)) = &app.toast {
        let lines = font.wrap_lines(msg, 12, false, 420);
        let max_w = lines
            .iter()
            .map(|l| font.measure(l, 12, false))
            .max()
            .unwrap_or(100);
        let w = (max_w + 36).min(460);
        let h = 16 + lines.len() as i32 * 18;
        let r = Rect::new((LOGICAL_W as i32 - w) / 2, 54, w, h);
        canvas.draw_pixel_panel(r, pal::CRIMSON_DARK, pal::CRIMSON_HI, Some(pal::CRIMSON));
        for (i, line) in lines.iter().enumerate() {
            font.draw_centered(
                canvas,
                r.x + r.w / 2,
                r.y + 9 + i as i32 * 18,
                line,
                12,
                true,
                pal::WHITE,
                false,
            );
        }
    }

    canvas.offset_x = 0;
    canvas.offset_y = 0;
}

#[derive(Clone, Copy)]
pub(super) enum BtnStyle {
    CeramicPrimary,
    CrimsonDanger,
    PixelGlass,
    GoldActive,
}

#[allow(clippy::too_many_arguments)]
pub(super) fn push_btn(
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
                    canvas.fill_rect_alpha(
                        rr.x - 3,
                        rr.y - 3,
                        rr.w + 6,
                        rr.h + 6,
                        pal::CRIMSON_HI,
                        40,
                    );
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

    let sh_h = if hovered { 5 } else { 3 };
    canvas.fill_rect_alpha(rr.x + 1, rr.y + rr.h, rr.w, sh_h, pal::INK, 225);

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
        font.draw(
            canvas,
            start_x + 16 + gap,
            ty,
            label,
            font_px,
            shadow_text,
            text_col,
        );
    } else {
        font.draw_centered(
            canvas,
            rr.x + rr.w / 2,
            ty,
            label,
            font_px,
            shadow_text,
            text_col,
            false,
        );
    }

    if !disabled {
        app.hitboxes.push(HitBox { rect: r, action });
    }
}

/// Unified 3-Cartridge Switcher Bar placed cleanly atop the Lobby stage.
pub(super) fn render_cartridge_bar(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    active_mode: GameMode,
) {
    let bar = Rect::new(20, 58, 656, 44);
    canvas.draw_pixel_panel(bar, pal::SURFACE, pal::RIM, None);

    let modes = GameMode::ALL;
    let gap = 8;
    let pad = 8;
    let slot_w = (bar.w - pad * 2 - gap * (modes.len() as i32 - 1)) / modes.len() as i32;

    for (i, mode) in modes.into_iter().enumerate() {
        let x = bar.x + pad + i as i32 * (slot_w + gap);
        let r = Rect::new(x, bar.y + 6, slot_w, 32);
        let active = mode == active_mode;
        let label = format!("{} · {}", mode.display_name(), mode.short_tag());
        push_btn(
            app,
            canvas,
            font,
            r,
            None,
            &label,
            12,
            if active {
                BtnStyle::GoldActive
            } else {
                BtnStyle::PixelGlass
            },
            false,
            UiAction::SetGameMode(mode),
        );
    }
}

/// Floating Hi-Bit Pixel Topbar shared across Lobby and all Game cartridges.
pub(super) fn render_floating_header(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    island_text: &str,
    island_border: u32,
    island_dot: u32,
    show_restart: bool,
) {
    let dot_col = match &app.net_status {
        NetStatus::Connected => pal::JADE_HI,
        NetStatus::Connecting => pal::GOLD,
        NetStatus::Disconnected | NetStatus::Error(_) => pal::CRIMSON_HI,
    };
    canvas.fill_rect_alpha(22, 22, 12, 12, dot_col, 48);
    canvas.fill_rect(24, 24, 8, 8, dot_col);
    canvas.fill_rect(26, 26, 2, 2, pal::WHITE);
    font.draw_tracked(canvas, 42, 16, "QUEUE", 24, true, pal::IVORY_HI, 4);

    if !island_text.is_empty() {
        let tw = font.measure(island_text, 12, false);
        let pw = (tw + 44).clamp(160, 410);
        let pr = Rect::new(358 - pw / 2, 12, pw, 34);
        let glow = if island_border != pal::RIM {
            Some(island_border)
        } else {
            None
        };
        canvas.draw_pixel_panel(pr, 0x120E15, island_border, glow);
        canvas.fill_rect(pr.x + 13, pr.y + 13, 8, 8, island_dot);
        canvas.fill_rect(pr.x + 15, pr.y + 15, 2, 2, pal::WHITE);
        font.draw_clean(canvas, pr.x + 28, pr.y + 11, island_text, 12, pal::TEXT);
    }

    let mut rx = LOGICAL_W as i32 - 20;

    let mute_w = 68;
    rx -= mute_w;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(rx, 13, mute_w, 32),
        Some(if app.config.muted {
            IconKind::SoundOff
        } else {
            IconKind::SoundOn
        }),
        if app.config.muted { "静音" } else { "音效" },
        12,
        BtnStyle::PixelGlass,
        false,
        UiAction::ToggleMute,
    );
    rx -= 7;

    let is_duel = app
        .snapshot
        .as_ref()
        .is_some_and(|s| s.game_mode == GameMode::Duel);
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
        if app.show_leaderboard {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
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
        if app.show_rules {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::ToggleRules,
    );
    rx -= 7;

    let ctx_w = 68;
    rx -= ctx_w;
    if show_restart {
        let duel_spectator_locked = app.snapshot.as_ref().is_some_and(|s| {
            is_duel
                && s.seats.iter().any(|p| p.online && !p.is_spectator)
                && !s
                    .seats
                    .iter()
                    .any(|p| p.device_id == app.config.device_id && !p.is_spectator)
        });
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 13, ctx_w, 32),
            Some(IconKind::Restart),
            if is_duel { "退出" } else { "重开" },
            12,
            BtnStyle::CrimsonDanger,
            duel_spectator_locked,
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

    if app.screen != Screen::Hall && app.screen != Screen::Onboarding {
        rx -= 7;
        let chat_w = 56;
        rx -= chat_w;
        let chat_label = if app.unread_chat > 0 { "聊天*" } else { "聊天" };
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 13, chat_w, 32),
            None,
            chat_label,
            12,
            if app.show_chat_modal || app.unread_chat > 0 {
                BtnStyle::GoldActive
            } else {
                BtnStyle::PixelGlass
            },
            false,
            UiAction::ToggleChatModal,
        );
    }

    if app.screen == Screen::Lobby {
        rx -= 7;
        let hall_w = 56;
        rx -= hall_w;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(rx, 13, hall_w, 32),
            None,
            "←大厅",
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::BackToHall,
        );
    }
}

/// Screen 1: Title & Profile Registration Card (960x540).
fn render_title_profile(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, atlas: &CardAtlas) {
    let title = "QUEUE";
    let tw = font.measure_tracked(title, 48, false, 10);
    font.draw_tracked(canvas, 248 - tw / 2, 42, title, 48, true, pal::IVORY_HI, 10);

    canvas.fill_rect_alpha(154, 102, 188, 2, pal::GOLD_DIM, 160);
    canvas.fill_rect_alpha(188, 102, 120, 2, pal::GOLD, 210);
    canvas.draw_pixel_diamond(248, 103, 5, pal::GOLD_HI, 255);

    let sub = "骗子酒馆  ·  斗地主  ·  蓄能对决";
    let sw = font.measure_tracked(sub, 12, false, 2);
    font.draw_tracked(canvas, 248 - sw / 2, 116, sub, 12, false, pal::TEXT_SUB, 2);

    draw_fanned_card(
        canvas,
        atlas,
        Some(CardRank::Queen),
        172.0,
        236.0,
        -0.21,
        0.94,
        0.94,
        4.0,
        false,
        false,
        None,
        None,
    );
    draw_fanned_card(
        canvas,
        atlas,
        Some(CardRank::King),
        324.0,
        236.0,
        0.21,
        0.94,
        0.94,
        4.0,
        false,
        false,
        None,
        None,
    );
    draw_fanned_card(
        canvas,
        atlas,
        Some(CardRank::Joker),
        248.0,
        218.0,
        0.0,
        1.0,
        1.0,
        14.0,
        true,
        false,
        None,
        None,
    );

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
        "入座后自由切换游戏卡带 · 蓄能对决支持单人陪练",
        12,
        false,
        pal::TEXT_DIM,
        false,
    );

    let card = Rect::new(492, 42, 424, 456);
    canvas.draw_pixel_panel(card, pal::SURFACE, pal::RIM, None);

    font.draw(canvas, 522, 66, "玩家档案", 24, true, pal::IVORY_HI);
    let tag = Rect::new(824, 68, 62, 22);
    canvas.fill_rect(tag.x, tag.y, tag.w, tag.h, pal::GOLD_DARK);
    canvas.stroke_rect(tag, 1, pal::GOLD, 255);
    font.draw_centered(
        canvas,
        tag.x + tag.w / 2,
        tag.y + 5,
        "像素酒馆",
        12,
        false,
        pal::GOLD_HI,
        false,
    );

    canvas.fill_rect(522, 102, 364, 2, pal::RIM);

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

/// Screen 2: Unified Cartridge Lobby dispatcher.
fn render_lobby(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    let mode = app
        .snapshot
        .as_ref()
        .map(|s| s.game_mode)
        .unwrap_or(GameMode::LiarsDeck);
    match mode {
        GameMode::LiarsDeck => liars_deck::render_lobby(app, canvas, font),
        GameMode::Doudizhu => doudizhu::render_lobby(app, canvas, font),
        GameMode::Duel => {
            if let Some(snap) = app.snapshot.clone() {
                duel::render_lobby(app, canvas, font, &snap);
            } else {
                liars_deck::render_lobby(app, canvas, font);
            }
        }
        GameMode::Firepower => liars_deck::render_lobby(app, canvas, font),
    }
}

/// Screen 3: Active Game Arena dispatcher.
fn render_game(app: &mut AppState, canvas: &mut Canvas, font: &UiFont, atlas: &CardAtlas) {
    let Some(snap) = app.snapshot.clone() else {
        render_floating_header(app, canvas, font, "载入中...", pal::RIM, pal::GOLD, true);
        return;
    };
    match snap.game_view.clone() {
        Some(GameView::LiarsDeck(view)) => {
            liars_deck::render_game(app, canvas, font, atlas, &snap, &view)
        }
        Some(GameView::Doudizhu(view)) => doudizhu::render_game(app, canvas, font, &snap, &view),
        Some(GameView::Duel(view)) => duel::render_game(app, canvas, font, &view, &snap),
        Some(GameView::Firepower(view)) => {
            render_floating_header(app, canvas, font, &view.banner_text, pal::GOLD, pal::GOLD_HI, true);
            font.draw_centered(
                canvas,
                (LOGICAL_W / 2) as i32,
                (LOGICAL_H / 2) as i32 - 12,
                "《火力过载》60FPS 完整版请在网页/浏览器端游玩",
                16,
                true,
                pal::GOLD_HI,
                true,
            );
        }
        None => render_lobby(app, canvas, font),
    }
}

/// Translucent Pixel Chronicle Feed shared across Lobby and all Games.
pub(super) fn render_floating_chronicle(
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
    font.draw_clean(
        canvas,
        r.x + r.w - 14 - cw,
        r.y + 11,
        &cnt_lbl,
        12,
        pal::TEXT_DIM,
    );
    canvas.fill_rect(r.x + 12, r.y + 30, r.w - 24, 2, pal::RIM);

    let inner_w = r.w - 38;
    let mut wrapped: Vec<(u32, u32, bool, bool, String)> = Vec::new();
    for entry in entries {
        let (dot_col, text_col, diamond) = match entry.kind {
            LogKind::System => (pal::TEXT_DIM, pal::TEXT_SUB, false),
            LogKind::Play => (pal::GOLD, pal::IVORY_HI, true),
            LogKind::Challenge | LogKind::Bid => (pal::GOLD_HI, pal::GOLD_HI, true),
            LogKind::VerdictGood | LogKind::ShotSafe => (pal::JADE_HI, pal::JADE_HI, false),
            LogKind::VerdictBad | LogKind::ShotLethal | LogKind::Bomb => {
                (pal::CRIMSON_HI, pal::CRIMSON_HI, true)
            }
            LogKind::Rocket | LogKind::Win => (pal::GOLD_HI, pal::GOLD_HI, true),
            LogKind::Pass => (pal::TEXT_DIM, pal::TEXT_DIM, false),
        };
        for (li, line) in font
            .wrap_lines(&entry.text, 12, false, inner_w)
            .into_iter()
            .enumerate()
        {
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
        font.draw_clean(
            canvas,
            r.x + 14,
            content_top + 4,
            "静待开局…",
            12,
            pal::TEXT_DIM,
        );
    } else {
        let end = wrapped.len().saturating_sub(app.log_scroll);
        let start = end.saturating_sub(visible_rows);
        let slice = &wrapped[start..end];
        for (row_idx, (dot_col, text_col, is_first, diamond, text)) in slice.iter().enumerate() {
            let is_recent = app.log_scroll == 0 && (start + row_idx + 2 >= wrapped.len());
            let alpha = if row_idx == 0 && start > 0 {
                145
            } else if is_recent {
                255
            } else {
                200
            };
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

/// Cartridge-aware Rules Spread Modal.
fn render_rules_modal(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::SHADOW, 212);
    let m = Rect::new(48, 34, LOGICAL_W as i32 - 96, LOGICAL_H as i32 - 68);
    canvas.draw_pixel_panel(m, pal::SURFACE, pal::GOLD_DIM, Some(pal::GOLD));

    let mode = app
        .snapshot
        .as_ref()
        .map(|s| s.game_mode)
        .unwrap_or(GameMode::LiarsDeck);

    draw_pixel_icon(canvas, m.x + 26, m.y + 24, IconKind::Scroll);
    font.draw(
        canvas,
        m.x + 50,
        m.y + 20,
        &format!("游戏规则 · {}", mode.display_name()),
        24,
        true,
        pal::IVORY_HI,
    );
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

    let (left, right): (Vec<(&str, &str)>, Vec<(&str, &str)>) = match mode {
        GameMode::LiarsDeck => (
            vec![
                ("1. 核心目标", "2-6 人同桌博弈，靠嘴炮演戏与识破谎言，成为最后存活的玩家。"),
                ("2. 牌堆与手牌", "2-4 人局共 20 张牌（6Q / 6K / 6A / 2★）；5-6 人局自动扩容至 30 张牌。每轮存活玩家各发 5 张手牌。"),
                ("3. 本轮真牌与万能牌", "每轮随机指定 Q / K / A 之一为真牌（桌面左侧火漆印）。★ 小丑为万能牌，手牌右上绿点为真牌标记。"),
                ("4. 回合操作 & 快捷键", "出牌：选 1~3 张牌宣称全是真牌（数字 1-5 选牌，Space 出牌）。\n质疑：怀疑上家撒谎时立即翻牌（快捷键 Q）。"),
            ],
            vec![
                ("5. 翻牌判定", "有任意 1 张假牌：出牌者撒谎被抓，由出牌者上左轮。\n全为真牌或 ★：质疑者冤枉好人，由质疑者自己上左轮。"),
                ("6. 双左轮模式（大厅可切换）", "桌面共枪：全场共用桌中央同一把左轮，打响淘汰后才重新装填。\n各自持枪：每名玩家各自持有一把独立左轮。"),
                ("7. 开黑排队零负担", "仅剩 1 人有手牌时必须质疑上家。\n无回合倒计时，排到主游戏直接切屏；全员关窗 10 秒后自动清局。"),
            ],
        ),
        GameMode::Doudizhu => (
            vec![
                ("1. 叫地主与抢地主", "3 人同房各 17 张 + 3 张底牌。先叫地主，其余人可抢地主（每次抢地主倍数 ×2），原叫地主者有最后一次再抢机会。"),
                ("2. 底牌彩蛋翻倍", "亮底牌自动触发：双王 ×4 · 同花顺/三条 ×3 · 单王/同花/顺子/对子 ×2。"),
                ("3. 完整牌型", "单张 · 对子 · 三张 · 三带一/二 · 四带二/两对 · 顺子(5+不含2王) · 连对(3+)。"),
                ("4. 飞机带翅膀", "2 组以上连续三张，支持拆单牌或对子作翅膀。"),
            ],
            vec![
                ("5. 炸弹、王炸与春天", "炸弹 ×2 · 王炸最大 ×2 · 春天/反春天 ×2。顶部内置实时记牌器，剩 1~2 张红灯报警。"),
                ("6. 一键托管 & 掉线保护", "排到主游戏随时可点「托管」由 AI 自动打牌，切回一键取消；掉线 6 秒自动托管不卡局。"),
                ("7. 快捷键", "数字 1-9 选牌 · Space 出牌 · Q 不出 · H 智能提示。"),
            ],
        ),
        GameMode::Duel => (
            vec![
                ("1. 同时出招", "双方可选同一角色。6 血、2 攻、初始 2 能。点击行动或按数字 1-4 直接锁定，双方锁定后同时揭晓。"),
                ("2. 储能与防御", "储能 +1，满能仍可选，受击依然有效。防御免费，抵挡普攻，落空无惩罚。"),
                ("3. 普攻与重击", "普攻耗 1，打储能造成 2 点伤害。重击耗 3，打储能或防御为 4 点，遇普攻压制对方并打 3 点。相同攻击互抵，费用照付。"),
                ("4. 胜负", "击倒立即获胜。第 30 回合结束时按剩余生命判胜，同血平局。对决不计入牌局榜。"),
            ],
            vec![
                ("5. 剑客与刺客", "剑客命中两次回 1 能，含重击。刺客能量上限 4，其余为 3。刺客重击遇防御总计造成 6 点伤害。"),
                ("6. 骑士与时间旅者", "骑士格挡普攻回 1 能。时间旅者同招两次回 1 能，双方储能不计。被动可跨回合累计，溢出的能量不保留。"),
                ("7. 观战与陪练", "最先入座的两人对决，其余人观战。单人房可与陪练交手。退出会结束本局，全房返回大厅。"),
            ],
        ),
        GameMode::Firepower => (
            vec![
                ("1. 一炮位一准星", "1-4 人合作守卫 100 耐久城墙。默认全自动开火，战场按住左键接管整座炮台朝向准星射击，松手恢复自动。"),
                ("2. 27 建筑邻接联动", "4→12 格卡组栏，节拍器、弹道计数器、脉冲钟、聚焦镜等装置与相邻建筑实时联动。"),
            ],
            vec![
                ("3. 20 模块与油火水雷", "油+火触发爆燃连锁，水+雷触发导电弹跳；加工台可用零件和专材自由合成并免费换装。"),
                ("4. 三幕 18 战", "12 普通 + 3 精英 + 3 首领（铆钉母车/风箱巨兽/双轨熔炉），支持单人AI补位与四人联机。"),
            ],
        ),
    };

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
        font.draw_centered(
            canvas,
            LOGICAL_W as i32 / 2,
            m.y + 220,
            "暂无历史战绩",
            12,
            false,
            pal::TEXT_DIM,
            false,
        );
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
        font.draw_centered(
            canvas,
            rk_r.x + rk_r.w / 2,
            rk_r.y + 6,
            &format!("#{}", i + 1),
            12,
            false,
            rk_col,
            false,
        );

        draw_avatar_medallion(
            canvas,
            row.x + 74,
            row.y + 24,
            34,
            entry.avatar,
            None,
            false,
        );
        font.draw(
            canvas,
            row.x + 102,
            row.y + 10,
            &truncate_chars(&entry.name, 9),
            12,
            true,
            if is_me { pal::GOLD_HI } else { pal::TEXT },
        );
        let sub = if entry.stats.score != 0 {
            format!(
                "{} · 积分 {}{}",
                entry.title,
                if entry.stats.score > 0 { "+" } else { "" },
                entry.stats.score
            )
        } else {
            entry.title.clone()
        };
        font.draw_clean(canvas, row.x + 102, row.y + 28, &sub, 12, pal::TEXT_DIM);

        let wr = entry.stats.win_rate_pct();
        font.draw_clean(
            canvas,
            col_win,
            row.y + 10,
            &format!(
                "{} 胜 / {} 局 ({}%)",
                entry.stats.wins, entry.stats.games_played, wr
            ),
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

        font.draw_centered(
            canvas,
            col_bluff,
            row.y + 18,
            &entry.stats.bluffs_survived.to_string(),
            12,
            false,
            pal::TEXT,
            false,
        );
        font.draw_centered(
            canvas,
            col_catch,
            row.y + 18,
            &entry.stats.liars_caught.to_string(),
            12,
            false,
            pal::GOLD_HI,
            false,
        );
        font.draw_centered(
            canvas,
            col_false,
            row.y + 18,
            &entry.stats.false_challenges.to_string(),
            12,
            false,
            pal::CRIMSON_HI,
            false,
        );
        font.draw_centered(
            canvas,
            col_dodge,
            row.y + 18,
            &entry.stats.shots_survived.to_string(),
            12,
            false,
            pal::JADE_HI,
            false,
        );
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

pub(super) fn draw_emote_pill(canvas: &mut Canvas, font: &UiFont, cx: i32, y: i32, text: &str) {
    let w = font.measure(text, 12, false) + 18;
    let x = (cx - w / 2).clamp(8, LOGICAL_W as i32 - w - 8);
    let r = Rect::new(x, y.max(48), w, 22);
    canvas.fill_rect_alpha(r.x + 1, r.y + r.h, r.w, 3, pal::INK, 220);
    canvas.fill_rect(r.x, r.y, r.w, r.h, pal::IVORY_HI);
    canvas.stroke_rect(r, 2, pal::GOLD, 255);
    font.draw_centered(
        canvas,
        r.x + r.w / 2,
        r.y + 5,
        text,
        12,
        false,
        pal::INK,
        false,
    );
}

pub(super) fn truncate_chars(s: &str, max_chars: usize) -> String {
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

pub(super) fn tail_fit(font: &UiFont, s: &str, px: u16, max_px: i32) -> String {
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
