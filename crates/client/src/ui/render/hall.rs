use protocol::{GameMode, StickerKind, VfxKind};

use super::{push_btn, render_floating_header, truncate_chars, BtnStyle};
use crate::net::NetStatus;
use crate::ui::canvas::{pal, Canvas, Rect, LOGICAL_H, LOGICAL_W};
use crate::ui::font::UiFont;
use crate::ui::sprites::{draw_avatar_medallion, draw_pixel_revolver};
use crate::ui::vfx::draw_sticker_sprite;
use crate::ui::{AppState, HallTray, HitBox, InputField, UiAction};

pub fn render_hall(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    let snap = app.snapshot.clone();
    let online_seats: Vec<_> = snap
        .as_ref()
        .map(|s| s.seats.iter().filter(|m| m.online).cloned().collect())
        .unwrap_or_default();
    let in_game_mode = snap
        .as_ref()
        .and_then(|s| s.game_view.as_ref().map(|_| s.game_mode));

    let island_text = match &app.net_status {
        NetStatus::Connected => format!(
            "#{} · 酒馆游戏大厅 · {} 人在线",
            app.config.room_id,
            online_seats.len()
        ),
        NetStatus::Connecting => format!("正在连接 {}...", app.config.server_addr),
        NetStatus::Disconnected | NetStatus::Error(_) => "连接断开，自动重连中...".into(),
    };
    let (iborder, idot) = if in_game_mode.is_some() {
        (pal::GOLD, pal::GOLD_HI)
    } else {
        (pal::RIM, pal::JADE_HI)
    };
    render_floating_header(app, canvas, font, &island_text, iborder, idot, false);

    // Left hero banner
    let hero = Rect::new(20, 58, 594, 40);
    canvas.draw_pixel_panel(hero, pal::SURFACE, pal::RIM, None);
    font.draw_clean(
        canvas,
        hero.x + 14,
        hero.y + 11,
        "◆ 酒馆大厅 · 选择小游戏开黑",
        16,
        pal::GOLD_HI,
    );
    font.draw_clean(
        canvas,
        hero.x + 340,
        hero.y + 14,
        "点击底部头像可砸像素特效 ✦",
        12,
        pal::TEXT_DIM,
    );

    // 3 Arcade Game Cartridge Cards
    let cards: [(GameMode, &str, &str, u32, u32); 3] = [
        (
            GameMode::LiarsDeck,
            "2-6人",
            "双左轮嘴炮博弈 · 桌面共枪",
            pal::GOLD,
            0x2A1C1A,
        ),
        (
            GameMode::Doudizhu,
            "3人",
            "叫抢地主翻倍 · 实时记牌器",
            pal::JADE_HI,
            0x122A20,
        ),
        (
            GameMode::Duel,
            "1V1",
            "盲选英雄对决 · 支持人机陪练",
            0xC592FF,
            0x241933,
        ),
    ];

    let card_w = 190;
    let card_h = 282;
    let gap = 12;
    let cur_mode = snap
        .as_ref()
        .map(|s| s.game_mode)
        .unwrap_or(GameMode::LiarsDeck);

    for (i, (mode, tag, desc, accent, stage_bg)) in cards.into_iter().enumerate() {
        let r = Rect::new(20 + i as i32 * (card_w + gap), 108, card_w, card_h);
        let is_cur = mode == cur_mode;
        let is_playing = in_game_mode == Some(mode);
        let border = if is_cur || is_playing {
            accent
        } else {
            pal::RIM
        };
        canvas.draw_pixel_panel(r, pal::SURFACE, border, if is_cur { Some(accent) } else { None });

        // Visual art stage inside card
        let st = Rect::new(r.x + 10, r.y + 10, r.w - 20, 108);
        canvas.fill_rect(st.x, st.y, st.w, st.h, stage_bg);
        canvas.stroke_rect(st, 2, pal::RIM, 255);

        // Tag pill top-left
        let tag_r = Rect::new(st.x + 6, st.y + 6, 46, 18);
        canvas.fill_rect(tag_r.x, tag_r.y, tag_r.w, tag_r.h, pal::INK);
        canvas.stroke_rect(tag_r, 1, accent, 220);
        font.draw_centered(canvas, tag_r.x + tag_r.w / 2, tag_r.y + 3, tag, 12, false, accent, false);

        if is_playing {
            let lr = Rect::new(st.x + st.w - 54, st.y + 6, 48, 18);
            canvas.fill_rect(lr.x, lr.y, lr.w, lr.h, pal::CRIMSON_DARK);
            canvas.stroke_rect(lr, 1, pal::CRIMSON_HI, 255);
            font.draw_centered(canvas, lr.x + lr.w / 2, lr.y + 3, "对局中", 12, false, pal::WHITE, false);
        } else if is_cur && !online_seats.is_empty() {
            let lr = Rect::new(st.x + st.w - 58, st.y + 6, 52, 18);
            canvas.fill_rect(lr.x, lr.y, lr.w, lr.h, 0x163224);
            canvas.stroke_rect(lr, 1, pal::JADE_HI, 255);
            font.draw_centered(canvas, lr.x + lr.w / 2, lr.y + 3, "当前桌", 12, false, pal::JADE_HI, false);
        }

        // Emblem inside stage
        let cx = st.x + st.w / 2;
        let cy = st.y + 62;
        match mode {
            GameMode::LiarsDeck => {
                draw_pixel_revolver(
                    canvas,
                    cx,
                    cy + 2,
                    22,
                    6,
                    1,
                    app.ambient_phase as f32 * 0.25,
                    0.0,
                    0.0,
                    0.0,
                );
            }
            GameMode::Doudizhu => {
                // Mini pixel double-joker cards
                let c1 = Rect::new(cx - 38, cy - 30, 36, 52);
                let c2 = Rect::new(cx + 2, cy - 26, 36, 52);
                canvas.fill_rect(c1.x, c1.y, c1.w, c1.h, pal::IVORY_HI);
                canvas.stroke_rect(c1, 2, pal::GOLD, 255);
                font.draw_centered(canvas, c1.x + 18, c1.y + 18, "大王", 12, true, pal::CRIMSON, false);
                canvas.fill_rect(c2.x, c2.y, c2.w, c2.h, pal::IVORY_HI);
                canvas.stroke_rect(c2, 2, pal::JADE_HI, 255);
                font.draw_centered(canvas, c2.x + 18, c2.y + 18, "小王", 12, true, pal::JADE, false);
            }
            GameMode::Duel => {
                draw_sticker_sprite(canvas, StickerKind::Fire, cx - 34, cy - 22, 3);
                draw_sticker_sprite(canvas, StickerKind::Hurry, cx - 4, cy - 22, 3);
            }
            GameMode::Firepower => {
                draw_sticker_sprite(canvas, StickerKind::Fire, cx - 20, cy - 22, 3);
            }
        }

        font.draw_clean(canvas, r.x + 12, r.y + 128, mode.display_name(), 16, pal::GOLD_HI);
        let wrapped = font.wrap_lines(desc, 12, false, r.w - 24);
        for (li, line) in wrapped.iter().take(2).enumerate() {
            font.draw_clean(canvas, r.x + 12, r.y + 154 + li as i32 * 18, line, 12, pal::TEXT_DIM);
        }

        let btn_label = if is_playing {
            "进入观战 / 牌桌"
        } else if is_cur {
            "进入备战室"
        } else {
            "切换并进入"
        };
        push_btn(
            app,
            canvas,
            font,
            Rect::new(r.x + 12, r.y + r.h - 46, r.w - 24, 34),
            None,
            btn_label,
            12,
            if is_cur || is_playing {
                BtnStyle::CeramicPrimary
            } else {
                BtnStyle::PixelGlass
            },
            false,
            UiAction::EnterGameRoom(mode),
        );
    }

    // Bottom Left: Online Tavern Lounge Seats (click avatar to poke with VFX!)
    let lounge = Rect::new(20, 400, 594, 122);
    canvas.draw_pixel_panel(lounge, pal::SURFACE, pal::RIM, None);
    font.draw_clean(
        canvas,
        lounge.x + 12,
        lounge.y + 10,
        &format!("在线酒客（{} 人）· 点击头像砸像素特效", online_seats.len()),
        12,
        pal::TEXT_DIM,
    );

    if online_seats.is_empty() {
        font.draw_clean(
            canvas,
            lounge.x + 14,
            lounge.y + 52,
            "等待牌友进入酒馆...",
            12,
            pal::TEXT_DIM,
        );
    } else {
        let seat_w = 136;
        let seat_h = 74;
        for (i, s) in online_seats.iter().take(4).enumerate() {
            let sr = Rect::new(lounge.x + 12 + i as i32 * (seat_w + 8), lounge.y + 34, seat_w, seat_h);
            let is_me = s.device_id == app.config.device_id;
            let is_tgt = app.hall_target.as_deref() == Some(s.device_id.as_str());
            let bcol = if is_tgt {
                pal::JADE_HI
            } else if is_me {
                pal::GOLD_DIM
            } else {
                pal::RIM
            };
            canvas.draw_pixel_panel(sr, 0x15111B, bcol, if is_tgt { Some(pal::JADE_HI) } else { None });
            draw_avatar_medallion(
                canvas,
                sr.x + 30,
                sr.y + 36,
                44,
                s.avatar,
                if is_me { Some(pal::GOLD) } else { None },
                false,
            );
            let nm = truncate_chars(&s.name, 6);
            font.draw_clean(canvas, sr.x + 58, sr.y + 18, &nm, 12, if is_me { pal::GOLD_HI } else { pal::TEXT });
            let tt = truncate_chars(&s.title, 5);
            font.draw_clean(canvas, sr.x + 58, sr.y + 38, &tt, 12, pal::TEXT_DIM);

            // Floating emote/sticker bubble above seat if active
            if let Some(em) = app.emotes.iter().rev().find(|e| e.device_id == s.device_id) {
                let bw = (font.measure(&em.text, 12, false) + 18).clamp(52, 130);
                let br = Rect::new(sr.x + (sr.w - bw) / 2, sr.y - 24, bw, 22);
                canvas.draw_pixel_panel(br, pal::IVORY_HI, pal::INK, None);
                font.draw_centered(canvas, br.x + br.w / 2, br.y + 4, &truncate_chars(&em.text, 10), 12, false, pal::INK, false);
            }

            app.hitboxes.push(HitBox {
                rect: sr,
                action: UiAction::PokeHallSeat(s.device_id.clone(), sr.x + sr.w / 2, sr.y + sr.h / 2),
            });
        }
    }

    // Right Side: Tavern Chat & Sticker/VFX Dock
    let dock = Rect::new(626, 58, 314, 464);
    render_chat_dock(app, canvas, font, dock, false);
}

pub fn render_chat_modal(app: &mut AppState, canvas: &mut Canvas, font: &UiFont) {
    canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, pal::INK, 190);
    let modal = Rect::new((LOGICAL_W as i32 - 380) / 2, 46, 380, 448);
    render_chat_dock(app, canvas, font, modal, true);
}

fn render_chat_dock(
    app: &mut AppState,
    canvas: &mut Canvas,
    font: &UiFont,
    r: Rect,
    is_modal: bool,
) {
    canvas.draw_pixel_panel(r, pal::SURFACE, pal::GOLD_DIM, None);

    // Header
    font.draw_clean(canvas, r.x + 12, r.y + 11, "酒馆吹牛区", 14, pal::GOLD_HI);
    let mut bx = r.x + r.w - 10;
    if is_modal {
        bx -= 48;
        push_btn(
            app,
            canvas,
            font,
            Rect::new(bx, r.y + 7, 48, 24),
            None,
            "关闭",
            12,
            BtnStyle::PixelGlass,
            false,
            UiAction::ToggleChatModal,
        );
        bx -= 6;
    }
    bx -= 48;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(bx, r.y + 7, 48, 24),
        None,
        "特效",
        12,
        if app.hall_tray == HallTray::Vfx {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::SetHallTray(HallTray::Vfx),
    );
    bx -= 54;
    push_btn(
        app,
        canvas,
        font,
        Rect::new(bx, r.y + 7, 48, 24),
        None,
        "表情",
        12,
        if app.hall_tray == HallTray::Stickers {
            BtnStyle::GoldActive
        } else {
            BtnStyle::PixelGlass
        },
        false,
        UiAction::SetHallTray(HallTray::Stickers),
    );

    canvas.fill_rect(r.x + 8, r.y + 36, r.w - 16, 2, pal::RIM);

    let tray_h = match app.hall_tray {
        HallTray::None => 0,
        HallTray::Stickers => 144,
        HallTray::Vfx => 84,
    };
    let input_y = r.y + r.h - 42;
    let tray_y = input_y - tray_h - if tray_h > 0 { 6 } else { 0 };
    let feed_h = (tray_y - (r.y + 44)).max(60);

    // Chat message feed (render latest messages from bottom upward!)
    let feed_r = Rect::new(r.x + 8, r.y + 42, r.w - 16, feed_h);
    canvas.fill_rect(feed_r.x, feed_r.y, feed_r.w, feed_r.h, 0x110D16);
    let chat = app
        .snapshot
        .as_ref()
        .map(|s| s.chat_log.as_slice())
        .unwrap_or(&[]);

    if chat.is_empty() {
        font.draw_centered(
            canvas,
            feed_r.x + feed_r.w / 2,
            feed_r.y + feed_r.h / 2 - 14,
            "发句话吹吹牛，或点上方表情/特效！",
            12,
            false,
            pal::TEXT_DIM,
            false,
        );
    } else {
        let mut cursor_y = feed_r.y + feed_r.h - 8;
        for m in chat.iter().rev() {
            let row_h = if m.sticker.is_some() { 40 } else { 32 };
            cursor_y -= row_h;
            if cursor_y < feed_r.y + 4 {
                break;
            }
            let is_me = m.device_id == app.config.device_id;
            draw_avatar_medallion(
                canvas,
                feed_r.x + 18,
                cursor_y + 14,
                24,
                m.avatar,
                if is_me { Some(pal::GOLD) } else { None },
                false,
            );
            let sender_col = if is_me { pal::GOLD_HI } else { pal::TEXT_DIM };
            font.draw_clean(canvas, feed_r.x + 36, cursor_y, &truncate_chars(&m.name, 10), 12, sender_col);

            if let Some(st) = m.sticker {
                draw_sticker_sprite(canvas, st, feed_r.x + 36, cursor_y + 13, 2);
                font.draw_clean(canvas, feed_r.x + 68, cursor_y + 18, st.label(), 12, pal::GOLD_HI);
            } else if let Some(vk) = m.vfx {
                let txt = if let Some(tn) = &m.target_name {
                    format!("✦ 释放「{}」→ {}", vk.label(), truncate_chars(tn, 6))
                } else {
                    format!("✦ 释放「{}」", vk.label())
                };
                font.draw_clean(canvas, feed_r.x + 36, cursor_y + 14, &txt, 12, 0xD8A8FF);
            } else if let Some(t) = &m.text {
                font.draw_clean(canvas, feed_r.x + 36, cursor_y + 14, &truncate_chars(t, 20), 12, pal::TEXT);
            }
            cursor_y -= 4;
        }
    }

    // Optional Sticker Tray (12 pixel stickers in 4x3) or VFX Spell Tray (8 spells in 4x2)
    if app.hall_tray == HallTray::Stickers {
        let tr = Rect::new(r.x + 8, tray_y, r.w - 16, tray_h);
        canvas.draw_pixel_panel(tr, 0x100C15, pal::RIM, None);
        let cell_w = (tr.w - 16) / 4;
        let cell_h = (tr.h - 12) / 3;
        for (i, st) in StickerKind::ALL.into_iter().enumerate() {
            let col = (i % 4) as i32;
            let row = (i / 4) as i32;
            let cr = Rect::new(tr.x + 6 + col * cell_w + 2, tr.y + 6 + row * cell_h + 2, cell_w - 4, cell_h - 4);
            let hov = cr.contains(app.mouse_x, app.mouse_y);
            canvas.fill_rect(cr.x, cr.y, cr.w, cr.h, if hov { 0x2B2235 } else { 0x181320 });
            canvas.stroke_rect(cr, 1, if hov { pal::GOLD } else { pal::RIM }, 255);
            draw_sticker_sprite(canvas, st, cr.x + (cr.w - 28) / 2, cr.y + 3, 2);
            font.draw_centered(canvas, cr.x + cr.w / 2, cr.y + 30, st.label(), 12, false, pal::TEXT, false);
            app.hitboxes.push(HitBox {
                rect: cr,
                action: UiAction::SendSticker(st),
            });
        }
    } else if app.hall_tray == HallTray::Vfx {
        let tr = Rect::new(r.x + 8, tray_y, r.w - 16, tray_h);
        canvas.draw_pixel_panel(tr, 0x100C15, pal::RIM, None);
        let cell_w = (tr.w - 16) / 4;
        let cell_h = (tr.h - 12) / 2;
        for (i, vk) in VfxKind::ALL.into_iter().enumerate() {
            let col = (i % 4) as i32;
            let row = (i / 4) as i32;
            let cr = Rect::new(tr.x + 6 + col * cell_w + 2, tr.y + 6 + row * cell_h + 2, cell_w - 4, cell_h - 4);
            push_btn(
                app,
                canvas,
                font,
                cr,
                None,
                vk.label(),
                12,
                BtnStyle::PixelGlass,
                false,
                UiAction::CastVfx(vk),
            );
        }
    }

    // Bottom Chat Input Box + Send Button
    let inp_r = Rect::new(r.x + 8, input_y, r.w - 76, 32);
    let focused = app.active_field == InputField::HallChat;
    canvas.draw_pixel_panel(
        inp_r,
        0x100C14,
        if focused { pal::GOLD } else { pal::RIM },
        if focused { Some(pal::GOLD) } else { None },
    );
    let shown = if app.draft_chat.is_empty() && app.ime_preedit.is_empty() {
        "点此输入吹牛，Enter 发送...".to_string()
    } else if !app.ime_preedit.is_empty() {
        format!("{}[{}]", app.draft_chat, app.ime_preedit)
    } else {
        app.draft_chat.clone()
    };
    let txt_col = if app.draft_chat.is_empty() && app.ime_preedit.is_empty() {
        pal::TEXT_DIM
    } else {
        pal::TEXT
    };
    font.draw_clean(canvas, inp_r.x + 8, inp_r.y + 9, &truncate_chars(&shown, 16), 12, txt_col);
    app.hitboxes.push(HitBox {
        rect: inp_r,
        action: UiAction::FocusField(InputField::HallChat),
    });

    push_btn(
        app,
        canvas,
        font,
        Rect::new(inp_r.x + inp_r.w + 6, input_y, 54, 32),
        None,
        "发送",
        12,
        BtnStyle::CeramicPrimary,
        false,
        UiAction::SendChat,
    );
}
