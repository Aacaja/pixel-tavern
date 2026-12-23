use protocol::CardRank;

use crate::ui::canvas::{mix_color, pal, Canvas, Rect};
use crate::ui::font::UiFont;

pub const CARD_W: usize = 104;
pub const CARD_H: usize = 146;

/// Pre-rendered high-craft 104x146 RGBA playing card textures (rendered once at startup!).
/// Allows silky-smooth rotated poker fans, spring hover scaling, and 3D flip squish at ~0% CPU!
pub struct CardAtlas {
    pub queen: Vec<u32>,
    pub king: Vec<u32>,
    pub ace: Vec<u32>,
    pub joker: Vec<u32>,
    pub back: Vec<u32>,
}

impl CardAtlas {
    pub fn build(font: &UiFont) -> Self {
        Self {
            queen: render_card_face_tex(CardRank::Queen, font),
            king: render_card_face_tex(CardRank::King, font),
            ace: render_card_face_tex(CardRank::Ace, font),
            joker: render_card_face_tex(CardRank::Joker, font),
            back: render_card_back_tex(),
        }
    }

    pub fn face(&self, rank: CardRank) -> &[u32] {
        match rank {
            CardRank::Queen => &self.queen,
            CardRank::King => &self.king,
            CardRank::Ace => &self.ace,
            CardRank::Joker => &self.joker,
        }
    }
}

/// Draw a tilted, scaled, lifted luxury card with anchored soft shadow, optional champagne-gold selection glow,
/// optional target-match sage wax pip, and diagonal glass light-sweep sheen!
pub fn draw_fanned_card(
    canvas: &mut Canvas,
    atlas: &CardAtlas,
    rank: Option<CardRank>, // None = face-down card back
    cx: f32,
    cy: f32,
    angle_rad: f32,
    scale_x: f32,
    scale_y: f32,
    elevation: f32,
    selected: bool,
    target_match: bool,
    verdict: Option<bool>,
    glint_progress: Option<f32>,
) {
    // Grounded soft shadow stays lower on the table as the card elevates!
    let sh_w = (CARD_W as f32 * scale_x.abs()) as i32;
    let sh_h = (CARD_H as f32 * scale_y) as i32;
    let sh_r = Rect::new(
        (cx - sh_w as f32 * 0.5) as i32,
        (cy - sh_h as f32 * 0.5 + 8.0 + elevation * 0.55) as i32,
        sh_w,
        sh_h,
    );
    canvas.draw_soft_shadow(sh_r, 10.0, 10, 4, if elevation > 4.0 { 90 } else { 130 });

    // Optional outer glow aura behind card (selected = warm gold, verdict = sage/crimson)
    if selected {
        canvas.draw_radial_glow(cx as i32, cy as i32, 74, pal::GOLD, 52);
    } else if let Some(ok) = verdict {
        let glow = if ok { pal::SAGE_HI } else { pal::CRIMSON_HI };
        canvas.draw_radial_glow(cx as i32, cy as i32, 82, glow, 72);
    }

    let tex = match rank {
        Some(r) => atlas.face(r),
        None => &atlas.back,
    };
    canvas.blit_rotated_rgba(tex, CARD_W, CARD_H, cx, cy, angle_rad, scale_x, scale_y);

    // Subtle crisp halo outline on upright selected / judged cards
    if angle_rad.abs() < 0.08 && scale_x > 0.7 {
        let w = (CARD_W as f32 * scale_x).round() as i32;
        let h = (CARD_H as f32 * scale_y).round() as i32;
        let cr = Rect::new((cx - w as f32 * 0.5) as i32, (cy - h as f32 * 0.5) as i32, w, h);
        if selected {
            canvas.draw_rounded_rect(cr, 10.0, 0, 0, Some((pal::AMBER, 235)), Some((pal::WHITE, 140)));
        } else if let Some(ok) = verdict {
            let col = if ok { pal::SAGE_HI } else { pal::CRIMSON_HI };
            canvas.draw_rounded_rect(cr, 10.0, 0, 0, Some((col, 240)), Some((pal::WHITE, 110)));
        }
        // Animated diagonal specular light sweep when newly selected or revealed
        if let Some(gp) = glint_progress {
            let band = gp * ((w + h) as f32 + 40.0) - 20.0;
            for py in (cr.y + 4)..(cr.y + cr.h - 4) {
                for px in (cr.x + 4)..(cr.x + cr.w - 4) {
                    let d = ((px - cr.x) + (py - cr.y)) as f32 - band;
                    if d.abs() < 11.0 {
                        let a = ((1.0 - d.abs() / 11.0) * 85.0) as u8;
                        canvas.blend_px(px, py, pal::WHITE, a);
                    }
                }
            }
        }
        // Subtle sage emerald dot in top-right for target-matching cards in hand
        if target_match && rank.is_some() {
            canvas.draw_aa_circle((cr.x + cr.w - 14) as f32, (cr.y + 14) as f32, 4.5, pal::SAGE, 240);
            canvas.draw_aa_circle((cr.x + cr.w - 15) as f32, (cr.y + 13) as f32, 1.8, pal::SAGE_HI, 220);
        }
    } else if target_match && rank.is_some() {
        // Rotated target-match dot position
        let lx = CARD_W as f32 * 0.5 - 14.0;
        let ly = -(CARD_H as f32 * 0.5 - 14.0);
        let rx = cx + (lx * angle_rad.cos() - ly * angle_rad.sin()) * scale_x;
        let ry = cy + (lx * angle_rad.sin() + ly * angle_rad.cos()) * scale_y;
        canvas.draw_aa_circle(rx, ry, 4.2, pal::SAGE, 235);
        canvas.draw_aa_circle(rx - 0.8, ry - 0.8, 1.5, pal::SAGE_HI, 210);
    }
}

/// Sculptural brushed-gunmetal & brass Revolver Cylinder Widget (anti-aliased SDF, metallic lighting,
/// tension aura that shifts brass -> amber -> crimson as chambers run low!).
pub fn draw_sculpted_revolver(
    canvas: &mut Canvas,
    cx: f32,
    cy: f32,
    radius: f32,
    chambers: u8,
    fired: u8,
    angle_rad: f32,
    lethal_flash: bool,
    tension_glow: f32, // 0.0 calm .. 1.0 critical!
) {
    // Dynamic tension ambient aura behind cylinder
    if lethal_flash {
        canvas.draw_radial_glow(cx as i32, cy as i32, (radius * 2.1) as i32, pal::CRIMSON_HI, 120);
    } else if tension_glow > 0.05 {
        let aura_col = if tension_glow > 0.6 { pal::CRIMSON } else { pal::GOLD };
        canvas.draw_radial_glow(
            cx as i32,
            cy as i32,
            (radius * 1.9) as i32,
            aura_col,
            (30.0 + tension_glow * 55.0) as u8,
        );
    }

    // Soft cast shadow
    canvas.draw_aa_circle(cx + 3.0, cy + 7.0, radius + 3.0, pal::SHADOW, 145);

    // Metallic cylinder body with smooth directional shading
    let x0 = (cx - radius - 2.0).floor().max(0.0) as i32;
    let y0 = (cy - radius - 2.0).floor().max(0.0) as i32;
    let x1 = (cx + radius + 2.0).ceil().min(canvas.w as f32) as i32;
    let y1 = (cy + radius + 2.0).ceil().min(canvas.h as f32) as i32;

    for py in y0..y1 {
        let dy = (py as f32 + 0.5) - cy;
        for px in x0..x1 {
            let dx = (px as f32 + 0.5) - cx;
            let dist = dx.hypot(dy);
            let cov = (radius - dist + 0.5).clamp(0.0, 1.0);
            if cov <= 0.01 {
                continue;
            }
            // Brushed directional steel lighting (top-left bright rim -> dark gunmetal bottom-right)
            let nx = dx / radius;
            let ny = dy / radius;
            let light = (-nx * 0.55 - ny * 0.72).clamp(-1.0, 1.0) * 0.5 + 0.5;
            // Subtle concentric brushed lathe rings
            let lathe = ((dist * 1.6).sin() * 0.06).clamp(-0.06, 0.06);
            let col = mix_color(0x1B1F28, 0x626D82, (light + lathe).clamp(0.0, 1.0));
            canvas.blend_px(px, py, col, (cov * 255.0) as u8);
        }
    }

    // Outer metallic chamfered rings
    canvas.draw_aa_ring(cx, cy, radius - 0.8, 1.5, 0x0C0E13, 230);
    canvas.draw_aa_ring(cx - 0.5, cy - 0.5, radius - 2.6, 1.2, 0x8F9BB3, 95);
    canvas.draw_aa_ring(cx, cy, radius * 0.84, 1.0, 0x161A22, 140);

    // Individual rotating chambers
    let n = chambers.max(4) as usize;
    let ring_r = radius * 0.56;
    let hole_r = (radius * 0.21).max(4.5);
    for i in 0..n {
        let theta = angle_rad + (i as f32) * std::f32::consts::TAU / (n as f32)
            - std::f32::consts::FRAC_PI_2;
        let hx = cx + theta.cos() * ring_r;
        let hy = cy + theta.sin() * ring_r;

        // Chamfered steel recess
        canvas.draw_aa_circle(hx + 0.8, hy + 0.8, hole_r + 1.4, 0x7A879E, 70);
        canvas.draw_aa_circle(hx, hy, hole_r + 1.0, 0x0D1016, 245);

        if (i as u8) < fired {
            if lethal_flash && i as u8 == fired - 1 {
                // Blazing fired live chamber!
                canvas.draw_aa_circle(hx, hy, hole_r, pal::CRIMSON_HI, 255);
                canvas.draw_aa_circle(hx, hy, hole_r * 0.55, pal::AMBER, 255);
                canvas.draw_aa_circle(hx, hy, hole_r * 0.25, pal::WHITE, 255);
            } else {
                // Hollow scorched empty chamber
                canvas.draw_aa_circle(hx, hy, hole_r - 1.2, 0x171B24, 255);
                canvas.draw_aa_ring(hx, hy, hole_r - 1.5, 1.0, 0x2F3645, 160);
            }
        } else {
            // Unfired brass cartridge base with machined primer & specular catch!
            canvas.draw_aa_circle(hx, hy, hole_r - 0.8, pal::GOLD_DIM, 255);
            canvas.draw_aa_circle(hx - 0.6, hy - 0.6, hole_r - 1.8, pal::GOLD, 255);
            canvas.draw_aa_circle(hx, hy, hole_r * 0.42, 0x9C7534, 255);
            canvas.draw_aa_circle(hx - 1.4, hy - 1.4, (hole_r * 0.22).max(1.2), pal::WHITE, 210);
        }
    }

    // Center brushed steel axle bolt
    let pin_r = (radius * 0.17).max(4.0);
    canvas.draw_aa_circle(cx, cy, pin_r + 1.5, 0x0C0F14, 240);
    canvas.draw_aa_circle(cx - 0.5, cy - 0.5, pin_r, 0x768299, 255);
    canvas.draw_aa_circle(cx - 1.5, cy - 1.5, pin_r * 0.42, 0xC8D2E3, 210);

    // Top crimson firing hammer sight needle (at 12 o'clock)
    if radius >= 26.0 {
        let ny = cy - radius - 10.0;
        let r = Rect::new((cx - 5.0) as i32, ny as i32, 10, 8);
        canvas.draw_rounded_rect(r, 3.0, pal::CRIMSON_HI, 255, Some((pal::AMBER, 170)), None);
        canvas.draw_aa_circle(cx, cy - radius - 1.0, 2.5, pal::AMBER, 240);
    }
}

/// Sculpted crimson sealing-wax badge for the current Table Target Card (`Q` / `K` / `A`).
pub fn draw_wax_seal_badge(canvas: &mut Canvas, font: &UiFont, cx: f32, cy: f32, radius: f32, rank: CardRank) {
    canvas.draw_radial_glow(cx as i32, cy as i32, (radius * 1.85) as i32, pal::CRIMSON, 48);
    canvas.draw_aa_circle(cx + 2.0, cy + 4.0, radius + 2.0, pal::SHADOW, 150);
    // Organic wax drips around rim
    for i in 0..7 {
        let a = i as f32 * 0.91 + 0.2;
        let bx = cx + a.cos() * (radius - 2.0);
        let by = cy + a.sin() * (radius - 2.0);
        canvas.draw_aa_circle(bx, by, radius * 0.28, pal::CRIMSON_DARK, 245);
        canvas.draw_aa_circle(bx - 0.5, by - 0.5, radius * 0.22, pal::CRIMSON, 235);
    }
    canvas.draw_aa_circle(cx, cy, radius, pal::CRIMSON_DARK, 255);
    canvas.draw_aa_circle(cx - 1.0, cy - 1.0, radius - 2.0, pal::CRIMSON, 255);
    canvas.draw_aa_circle(cx, cy, radius - 6.0, 0x871F28, 255);
    canvas.draw_aa_ring(cx, cy, radius - 6.0, 1.5, pal::CRIMSON_DARK, 220);
    canvas.draw_aa_ring(cx - 1.0, cy - 1.0, radius - 3.0, 1.2, pal::CRIMSON_HI, 110);

    let lbl = rank.short_label();
    let px = (radius * 0.92).round() as u16;
    font.draw_centered(canvas, cx as i32, (cy - px as f32 * 0.52) as i32 + 1, lbl, px, true, pal::CRIMSON_DARK, false);
    font.draw_centered(canvas, cx as i32, (cy - px as f32 * 0.52) as i32, lbl, px, true, pal::AMBER, false);
}

/// Crisp modern avatar token (refined pixel character framed inside a soft rounded obsidian medallion).
pub fn draw_avatar_medallion(
    canvas: &mut Canvas,
    cx: i32,
    cy: i32,
    size: i32,
    avatar_id: u8,
    active_ring: Option<u32>,
    dead: bool,
) {
    let r = Rect::new(cx - size / 2, cy - size / 2, size, size);
    let bg = if dead { 0x110F13 } else { pal::GLASS_MID };
    let border = active_ring.unwrap_or(pal::GLASS_RIM);
    canvas.draw_rounded_rect(
        r,
        size as f32 * 0.34,
        bg,
        245,
        Some((border, if active_ring.is_some() { 240 } else { 180 })),
        Some((pal::WHITE, 40)),
    );
    let scale = (size / 16).max(2);
    let spr_size = 12 * scale;
    draw_avatar_sprite(
        canvas,
        cx - spr_size / 2,
        cy - spr_size / 2 + 1,
        avatar_id,
        scale,
        dead,
    );
}

/// Hand-crafted crisp 12x12 pixel character portrait (charming Inscryption/indie persona!).
pub fn draw_avatar_sprite(canvas: &mut Canvas, x: i32, y: i32, avatar_id: u8, scale: i32, dead: bool) {
    let idx = avatar_id % 8;
    let (grid, palette): (&[&str; 12], &[(char, u32)]) = match idx {
        0 => (
            &[
                "..kk....kk..",
                ".kOOk..kOOk.",
                ".kOOOOOOOOk.",
                "kOOOOOOOOOOk",
                "kOOwOOOOwOOk",
                "kOOkOOOOOkOk",
                "kOOwwnnwwOOk",
                "kOwwwwwwwwOk",
                ".kOwwmmwwOk.",
                "..kOwwwwOk..",
                "...kkkkkk...",
                "............",
            ],
            &[('k', 0x120E10), ('O', 0xE09C48), ('w', 0xF5EBD6), ('n', 0x241918), ('m', 0xD95B66)],
        ),
        1 => (
            &[
                ".k........k.",
                ".kp......pk.",
                ".kkk....kkk.",
                ".kCCCCCCCCk.",
                "kCCCCCCCCCCk",
                "kCYYCCCCYYCk",
                "kCYkYCCYkYCk",
                "kCCCCppCCCCk",
                "kCwCCCCCCwCk",
                ".kCCCCCCCCk.",
                "..kkrrrrkk..",
                "............",
            ],
            &[('k', 0x0C0A0E), ('C', 0x2B2736), ('p', 0xDF7A8E), ('Y', 0xF0C954), ('w', 0x998EA3), ('r', 0xB8323D)],
        ),
        2 => (
            &[
                "...kkkkkk...",
                "..kBBBBBBk..",
                ".kBWWWWWWBk.",
                ".kWWkkWWkkB.",
                ".kWWkkWWkkB.",
                ".kWWWWkWWWB.",
                "..kBWWWWBk..",
                "..kBwGwWwk..",
                "...kWWWWk...",
                "....kkkk....",
                "............",
                "............",
            ],
            &[('k', 0x0E0B0E), ('B', 0xC4B091), ('W', 0xF2E8D5), ('w', 0x8F7F6B), ('G', 0xE8B854)],
        ),
        3 => (
            &[
                "....rrrr....",
                "...rRRRRr...",
                "..kkkkkkkk..",
                ".kSSSSSSSSk.",
                ".kSkkkkkkSk.",
                ".kSkbSSbkSk.",
                ".kSSssssSSk.",
                ".kSSkSkSSSk.",
                "..kSssssSk..",
                "...kkkkkk...",
                "..krrrrrrk..",
                "............",
            ],
            &[('r', 0x87232C), ('R', 0xD94552), ('s', 0x6A758A), ('S', 0xBAC7DB), ('k', 0x101218), ('b', 0x73D2F5)],
        ),
        4 => (
            &[
                "..kk....kk..",
                ".kWWk..kWWk.",
                ".kWkk..kWkk.",
                ".kggggggggk.",
                "kGGGGGGGGGGk",
                "kGppGGGGppGk",
                "kGGkGGGGkGGk",
                "kGGGkkkkGGGk",
                ".kGggggggGk.",
                "..kGyyyyGk..",
                "...kkkkkk...",
                "............",
            ],
            &[('k', 0x101814), ('g', 0x357853), ('G', 0x62BF89), ('W', 0xF5EFE0), ('p', 0xE67E8E), ('y', 0xBFE09A)],
        ),
        5 => (
            &[
                "..kkkkkkkk..",
                ".khhhhhhhhk.",
                ".khsssssssk.",
                ".kBBBBBBBBk.",
                ".kBbbBBbbBk.",
                ".kssssssssk.",
                ".kssmmmmssk.",
                "..ksssssscc.",
                "..kssssssk..",
                "...kkkkkk...",
                "..kddddddk..",
                "............",
            ],
            &[('k', 0x0E0B0E), ('h', 0x2E2630), ('s', 0xE5B58A), ('B', 0x12131C), ('b', 0x73B5F5), ('m', 0x54362C), ('c', 0xEB6E3D), ('d', 0x3E2F4D)],
        ),
        6 => (
            &[
                ".k........k.",
                ".kR......Rk.",
                ".kRRk..kRRk.",
                ".kRRRRRRRRk.",
                "kRRRRRRRRRRk",
                "kRRkRRRRkRRk",
                "kRwRRRRRRwRk",
                "kRwwwkkwwwRk",
                ".kRwwwwwwRk.",
                "..kRwwwwRk..",
                "...kkkkkk...",
                "............",
            ],
            &[('k', 0x1A0F0C), ('R', 0xD96838), ('w', 0xF5EBD6)],
        ),
        _ => (
            &[
                "...kkkkkk...",
                "..kCCCCCCk..",
                ".kCCCCCCCCk.",
                ".kCCkCCkCCk.",
                ".kCCkCCkCCk.",
                ".kCpCCCCpCk.",
                ".kCCCCCCCCk.",
                ".kCCcCCcCCk.",
                ".kCckCCkcCk.",
                "..kk.kk.kk..",
                "............",
                "............",
            ],
            &[('k', 0x141B26), ('c', 0x82B8D9), ('C', 0xDCEFFF), ('p', 0xEB8DA6)],
        ),
    };

    for (ry, row) in grid.iter().enumerate() {
        for (rx, ch) in row.chars().enumerate() {
            if ch == '.' {
                continue;
            }
            if let Some(&(_, mut col)) = palette.iter().find(|(k, _)| *k == ch) {
                if dead {
                    col = to_gray_dim(col);
                }
                canvas.fill_rect(x + rx as i32 * scale, y + ry as i32 * scale, scale, scale, col);
            }
        }
    }
    if dead {
        let size = 12 * scale;
        for i in 3..(size - 3) {
            canvas.fill_rect(x + i, y + i, scale, scale, pal::CRIMSON_HI);
            canvas.fill_rect(x + (size - 1 - i), y + i, scale, scale, pal::CRIMSON_HI);
        }
    }
}

/// Miniature translucent fanned card indicators for opponent seats.
pub fn draw_mini_cards(canvas: &mut Canvas, x: i32, y: i32, count: u8) {
    let n = count.min(5) as i32;
    for i in 0..n {
        let r = Rect::new(x + i * 9, y, 8, 12);
        canvas.draw_rounded_rect(r, 2.0, 0x36181F, 240, Some((pal::GOLD_DIM, 200)), None);
        canvas.set_px(r.x + 4, r.y + 6, pal::GOLD);
    }
}

// ============================================================================
// Offscreen high-craft 104x146 RGBA card texture generators (run once at startup)
// ============================================================================

fn render_card_face_tex(rank: CardRank, font: &UiFont) -> Vec<u32> {
    let mut c = Canvas::new(CARD_W, CARD_H);
    c.pixels.fill(0);
    let mut alpha_mask = vec![0u8; CARD_W * CARD_H];
    let rad = 10.0f32;
    let hw = CARD_W as f32 * 0.5;
    let hh = CARD_H as f32 * 0.5;
    let bx = hw - rad - 1.0;
    let by = hh - rad - 1.0;

    let mut hash: u32 = 0x5512_9123 ^ (rank as u32 * 7919);
    for py in 0..CARD_H {
        let t = py as f32 / CARD_H as f32;
        for px in 0..CARD_W {
            let qx = ((px as f32 + 0.5) - hw).abs() - bx;
            let qy = ((py as f32 + 0.5) - hh).abs() - by;
            let dist = qx.max(0.0).hypot(qy.max(0.0)) + qx.max(qy).min(0.0) - rad;
            let cov = (0.5 - dist).clamp(0.0, 1.0);
            if cov <= 0.005 {
                continue;
            }
            alpha_mask[py * CARD_W + px] = (cov * 255.0) as u8;

            hash = hash.wrapping_mul(1664525).wrapping_add(1013904223);
            let grain = (((hash >> 24) & 0x07) as i32) - 3;

            let base = mix_color(pal::IVORY_HI, pal::IVORY_SHADE, t.powf(1.25));
            let r = (((base >> 16) & 0xFF) as i32 + grain).clamp(0, 255) as u32;
            let g = (((base >> 8) & 0xFF) as i32 + grain).clamp(0, 255) as u32;
            let b = ((base & 0xFF) as i32 + grain).clamp(0, 255) as u32;
            c.pixels[py * CARD_W + px] = (r << 16) | (g << 8) | b;
        }
    }

    // Inner gold hairline filigree border + outer obsidian ink stroke
    c.draw_rounded_rect(
        Rect::new(6, 6, CARD_W as i32 - 12, CARD_H as i32 - 12),
        6.0,
        0,
        0,
        Some((pal::IVORY_DARK, 195)),
        None,
    );
    c.draw_rounded_rect(
        Rect::new(1, 1, CARD_W as i32 - 2, CARD_H as i32 - 2),
        rad,
        0,
        0,
        Some((pal::INK, 235)),
        Some((pal::WHITE, 180)),
    );

    // Corner filigree dots
    for (kx, ky) in [(10, 10), (CARD_W as i32 - 11, 10), (10, CARD_H as i32 - 11), (CARD_W as i32 - 11, CARD_H as i32 - 11)] {
        c.draw_aa_circle(kx as f32, ky as f32, 1.6, pal::GOLD_DIM, 180);
    }

    // Crisp corner rank indices & sculpted center emblem
    let cx = CARD_W as f32 * 0.5;
    let cy = CARD_H as f32 * 0.5 + 2.0;
    let (label, accent) = match rank {
        CardRank::Queen => ("Q", pal::PLUM),
        CardRank::King => ("K", pal::CRIMSON),
        CardRank::Ace => ("A", pal::INK),
        CardRank::Joker => ("★", pal::CRIMSON),
    };

    font.draw(&mut c, 12, 10, label, 18, true, accent);
    let bw = font.measure(label, 16, true);
    font.draw(&mut c, CARD_W as i32 - 12 - bw, CARD_H as i32 - 28, label, 16, true, accent);

    // Subtle circular medallion halo behind center emblem
    c.draw_aa_circle(cx, cy, 29.0, pal::IVORY_SHADE, 120);
    c.draw_aa_ring(cx, cy, 29.0, 1.2, pal::IVORY_DARK, 180);

    match rank {
        CardRank::Queen => draw_sculpted_queen_emblem(&mut c, cx, cy),
        CardRank::King => draw_sculpted_king_emblem(&mut c, cx, cy),
        CardRank::Ace => draw_sculpted_ace_emblem(&mut c, cx, cy),
        CardRank::Joker => draw_sculpted_joker_emblem(&mut c, cx, cy),
    }

    pack_argb(&c.pixels, &alpha_mask)
}

fn render_card_back_tex() -> Vec<u32> {
    let mut c = Canvas::new(CARD_W, CARD_H);
    c.pixels.fill(0);
    let mut alpha_mask = vec![0u8; CARD_W * CARD_H];
    let rad = 10.0f32;
    let hw = CARD_W as f32 * 0.5;
    let hh = CARD_H as f32 * 0.5;
    let bx = hw - rad - 1.0;
    let by = hh - rad - 1.0;

    for py in 0..CARD_H {
        let t = py as f32 / CARD_H as f32;
        for px in 0..CARD_W {
            let qx = ((px as f32 + 0.5) - hw).abs() - bx;
            let qy = ((py as f32 + 0.5) - hh).abs() - by;
            let dist = qx.max(0.0).hypot(qy.max(0.0)) + qx.max(qy).min(0.0) - rad;
            let cov = (0.5 - dist).clamp(0.0, 1.0);
            if cov <= 0.005 {
                continue;
            }
            alpha_mask[py * CARD_W + px] = (cov * 255.0) as u8;
            let base = mix_color(0x2B1318, 0x160A0E, t);
            let weave = if (px + py) % 8 == 0 || (px as i32 - py as i32).rem_euclid(8) == 0 {
                0x3D1B22
            } else {
                base
            };
            c.pixels[py * CARD_W + px] = weave;
        }
    }

    c.draw_rounded_rect(
        Rect::new(7, 7, CARD_W as i32 - 14, CARD_H as i32 - 14),
        6.0,
        0,
        0,
        Some((pal::GOLD_DIM, 220)),
        None,
    );
    c.draw_rounded_rect(
        Rect::new(11, 11, CARD_W as i32 - 22, CARD_H as i32 - 22),
        4.0,
        0,
        0,
        Some((pal::GOLD, 120)),
        None,
    );
    c.draw_rounded_rect(
        Rect::new(1, 1, CARD_W as i32 - 2, CARD_H as i32 - 2),
        rad,
        0,
        0,
        Some((0x0B080B, 240)),
        Some((pal::AMBER, 95)),
    );

    // Geometric occult compass diamond at center
    let cx = hw;
    let cy = hh;
    c.draw_aa_ring(cx, cy, 22.0, 1.4, pal::GOLD, 190);
    c.draw_aa_ring(cx, cy, 15.0, 1.0, pal::GOLD_DIM, 180);
    for d in -14..=14i32 {
        let span = 14 - d.abs();
        c.fill_rect(cx as i32 - span, cy as i32 + d, span * 2 + 1, 1, pal::CRIMSON_DARK);
    }
    for d in -9..=9i32 {
        let span = 9 - d.abs();
        c.fill_rect(cx as i32 - span, cy as i32 + d, span * 2 + 1, 1, pal::GOLD);
    }
    c.draw_aa_circle(cx, cy, 5.0, pal::CRIMSON, 255);
    c.draw_aa_circle(cx, cy, 2.2, pal::AMBER, 255);

    pack_argb(&c.pixels, &alpha_mask)
}

fn draw_sculpted_queen_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // Rich 3-spire royal crown with plum velvet & gold jewels
    let bx = cx as i32;
    let by = cy as i32;
    // Crown base band
    c.draw_rounded_rect(Rect::new(bx - 18, by + 6, 36, 9), 3.0, pal::GOLD, 255, Some((pal::INK, 230)), Some((pal::AMBER, 180)));
    // 3 sculpted spires
    for (sx, top_y, hw) in [(-14, -14, 6), (0, -20, 8), (14, -14, 6)] {
        for dy in top_y..=6 {
            let t = (dy - top_y) as f32 / (6 - top_y) as f32;
            let span = (1.5 + t * hw as f32) as i32;
            c.fill_rect(bx + sx - span, by + dy, span * 2 + 1, 1, pal::PLUM);
            c.set_px(bx + sx - span, by + dy, pal::INK);
            c.set_px(bx + sx + span, by + dy, pal::INK);
        }
        c.draw_aa_circle((bx + sx) as f32, (by + top_y) as f32, 3.2, pal::INK, 240);
        c.draw_aa_circle((bx + sx) as f32, (by + top_y) as f32, 2.2, pal::AMBER, 255);
    }
    // Center crimson & gold brooch
    c.draw_aa_circle(cx, cy + 1.0, 5.2, pal::INK, 230);
    c.draw_aa_circle(cx, cy + 1.0, 3.8, pal::GOLD, 255);
    c.draw_aa_circle(cx, cy + 1.0, 2.0, pal::PLUM, 255);
}

fn draw_sculpted_king_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    let bx = cx as i32;
    let by = cy as i32;
    // Imperial cross finial
    c.fill_rect(bx - 2, by - 24, 5, 11, pal::INK);
    c.fill_rect(bx - 5, by - 21, 11, 5, pal::INK);
    c.fill_rect(bx - 1, by - 23, 3, 9, pal::AMBER);
    c.fill_rect(bx - 4, by - 20, 9, 3, pal::AMBER);
    // Crimson royal dome
    c.draw_aa_circle(cx, cy - 2.0, 15.0, pal::INK, 240);
    c.draw_aa_circle(cx, cy - 2.0, 13.5, pal::CRIMSON, 255);
    c.draw_aa_circle(cx - 2.0, cy - 4.0, 9.0, pal::CRIMSON_HI, 95);
    // Gold arch bands
    c.fill_rect(bx - 2, by - 14, 5, 22, pal::GOLD);
    c.draw_rounded_rect(Rect::new(bx - 19, by + 5, 38, 10), 3.0, pal::GOLD, 255, Some((pal::INK, 240)), Some((pal::AMBER, 190)));
    for gx in [-11, 0, 11] {
        c.draw_aa_circle((bx + gx) as f32, (by + 10) as f32, 2.4, pal::CRIMSON_DARK, 255);
        c.draw_aa_circle((bx + gx) as f32, (by + 9) as f32, 1.3, pal::CRIMSON_HI, 255);
    }
}

fn draw_sculpted_ace_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // Iconic dramatic Inscryption obsidian spade with crimson jewel eye
    let bx = cx as i32;
    let by = cy as i32;
    for dy in -22..=2 {
        let t = (dy + 22) as f32 / 24.0;
        let span = (t.powf(0.85) * 18.0) as i32;
        c.fill_rect(bx - span, by + dy, span * 2 + 1, 1, pal::INK);
    }
    c.draw_aa_circle(cx - 8.5, cy + 3.5, 9.5, pal::INK, 255);
    c.draw_aa_circle(cx + 8.5, cy + 3.5, 9.5, pal::INK, 255);
    // Stem
    for dy in 4..=19 {
        let t = (dy - 4) as f32 / 15.0;
        let span = (2.0 + t * t * 7.5) as i32;
        c.fill_rect(bx - span, by + dy, span * 2 + 1, 1, pal::INK);
    }
    // Glowing crimson & gold eye in center of spade
    c.draw_aa_circle(cx, cy - 2.0, 6.2, pal::GOLD, 255);
    c.draw_aa_circle(cx, cy - 2.0, 4.4, pal::CRIMSON, 255);
    c.draw_aa_circle(cx, cy - 2.0, 2.0, pal::INK, 255);
    c.draw_aa_circle(cx - 1.2, cy - 3.2, 1.2, pal::WHITE, 230);
}

fn draw_sculpted_joker_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // Enigmatic sculpted 8-point arcane star & theatrical mask
    let bx = cx as i32;
    let by = cy as i32;
    // Left & right jester horns
    c.draw_aa_circle(cx - 16.0, cy - 12.0, 4.0, pal::GOLD, 255);
    c.draw_aa_circle(cx + 16.0, cy - 12.0, 4.0, pal::GOLD, 255);
    c.draw_aa_circle(cx, cy - 21.0, 4.2, pal::AMBER, 255);

    for dy in -18..=0 {
        let t = (dy + 18) as f32 / 18.0;
        let span = (2.0 + t * 14.0) as i32;
        c.fill_rect(bx - span, by + dy, span, 1, pal::PLUM);
        c.fill_rect(bx, by + dy, span + 1, 1, pal::CRIMSON);
    }
    // Porcelain theater mask face
    c.draw_rounded_rect(
        Rect::new(bx - 13, by - 4, 26, 20),
        8.0,
        pal::IVORY_HI,
        255,
        Some((pal::INK, 240)),
        None,
    );
    // Glowing golden mischievous eyes + grin
    c.draw_aa_circle(cx - 5.0, cy + 3.0, 2.8, pal::INK, 255);
    c.draw_aa_circle(cx + 5.0, cy + 3.0, 2.8, pal::INK, 255);
    c.draw_aa_circle(cx - 5.0, cy + 3.0, 1.3, pal::AMBER, 255);
    c.draw_aa_circle(cx + 5.0, cy + 3.0, 1.3, pal::AMBER, 255);
    c.fill_rect(bx - 6, by + 10, 12, 2, pal::INK);
    c.set_px(bx - 7, by + 9, pal::INK);
    c.set_px(bx + 6, by + 9, pal::INK);
}

fn pack_argb(rgb: &[u32], alpha: &[u8]) -> Vec<u32> {
    rgb.iter()
        .zip(alpha.iter())
        .map(|(&col, &a)| ((a as u32) << 24) | (col & 0x00FF_FFFF))
        .collect()
}

fn to_gray_dim(c: u32) -> u32 {
    let r = (c >> 16) & 0xFF;
    let g = (c >> 8) & 0xFF;
    let b = c & 0xFF;
    let l = ((r * 30 + g * 59 + b * 11) / 100) * 55 / 100;
    (l << 16) | (l << 8) | l
}
