use protocol::CardRank;

use crate::ui::canvas::{mix_color, pal, Canvas, Rect};
use crate::ui::font::UiFont;

pub const CARD_W: usize = 100;
pub const CARD_H: usize = 140;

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
    canvas.draw_aa_ring(cx, cy, radius - 0.8, 1.5, 0x0A0C11, 240);
    canvas.draw_aa_ring(cx - 0.5, cy - 0.5, radius - 2.6, 1.2, 0x99A6BF, 115);
    canvas.draw_aa_ring(cx, cy, radius * 0.84, 1.0, 0x151921, 160);

    // Machined revolver cylinder flutes strictly inside the outer bevel rim (razor-sharp silhouette!)
    let n = chambers.max(4) as usize;
    let flute_r = radius * 0.105;
    for i in 0..n {
        let theta = angle_rad + (i as f32 + 0.5) * std::f32::consts::TAU / (n as f32)
            - std::f32::consts::FRAC_PI_2;
        let fx = cx + theta.cos() * (radius * 0.855);
        let fy = cy + theta.sin() * (radius * 0.855);
        canvas.draw_aa_circle(fx, fy, flute_r, 0x0E1016, 155);
        canvas.draw_aa_ring(fx, fy, flute_r, 0.85, 0x67738A, 80);
    }

    // Individual rotating chambers
    let ring_r = radius * 0.55;
    let hole_r = (radius * 0.215).max(4.5);
    for i in 0..n {
        let theta = angle_rad + (i as f32) * std::f32::consts::TAU / (n as f32)
            - std::f32::consts::FRAC_PI_2;
        let hx = cx + theta.cos() * ring_r;
        let hy = cy + theta.sin() * ring_r;

        // Chamfered steel recess
        canvas.draw_aa_circle(hx + 0.8, hy + 0.8, hole_r + 1.4, 0x7A879E, 75);
        canvas.draw_aa_circle(hx, hy, hole_r + 1.0, 0x0B0E14, 248);

        if (i as u8) < fired {
            if lethal_flash && i as u8 == fired - 1 {
                // Blazing fired live chamber!
                canvas.draw_aa_circle(hx, hy, hole_r, pal::CRIMSON_HI, 255);
                canvas.draw_aa_circle(hx, hy, hole_r * 0.55, pal::AMBER, 255);
                canvas.draw_aa_circle(hx, hy, hole_r * 0.25, pal::WHITE, 255);
            } else {
                // Hollow scorched empty chamber with subtle carbon soot rim
                canvas.draw_aa_circle(hx, hy, hole_r - 0.8, 0x13161E, 255);
                canvas.draw_aa_circle(hx + 0.6, hy + 0.6, hole_r * 0.58, 0x090B0F, 240);
                canvas.draw_aa_ring(hx, hy, hole_r - 1.3, 1.0, 0x353D4F, 165);
            }
        } else {
            // Unfired brass cartridge base with machined primer & specular catch!
            canvas.draw_aa_circle(hx, hy, hole_r - 0.6, 0x8F6B2E, 255);
            canvas.draw_aa_circle(hx - 0.5, hy - 0.5, hole_r - 1.6, pal::GOLD, 255);
            canvas.draw_aa_ring(hx, hy, hole_r * 0.52, 0.9, 0x6E501F, 185);
            canvas.draw_aa_circle(hx, hy, hole_r * 0.36, 0xC49B4E, 255);
            canvas.draw_aa_circle(hx - 1.3, hy - 1.3, (hole_r * 0.20).max(1.2), pal::WHITE, 225);
        }
    }

    // Center brushed steel ratchet ejector star & axle bolt
    let pin_r = (radius * 0.18).max(4.2);
    canvas.draw_aa_circle(cx, cy, pin_r + 1.8, 0x0A0D12, 245);
    for i in 0..n {
        let theta = angle_rad + (i as f32) * std::f32::consts::TAU / (n as f32) - std::f32::consts::FRAC_PI_2;
        canvas.draw_aa_line(
            cx,
            cy,
            cx + theta.cos() * (pin_r + 1.2),
            cy + theta.sin() * (pin_r + 1.2),
            1.4,
            0x9AA8BF,
            150,
        );
    }
    canvas.draw_aa_circle(cx - 0.4, cy - 0.4, pin_r * 0.85, 0x727E94, 255);
    canvas.draw_aa_circle(cx - 1.3, cy - 1.3, pin_r * 0.36, 0xDCE4F2, 225);

    // Top crimson & brass firing hammer sight pointer (at 12 o'clock)
    if radius >= 26.0 {
        let tip_y = cy - radius - 1.5;
        canvas.draw_aa_triangle(cx, tip_y, cx - 5.5, tip_y - 8.5, cx + 5.5, tip_y - 8.5, pal::CRIMSON_HI, 255);
        canvas.draw_aa_line(cx - 4.5, tip_y - 8.0, cx + 4.5, tip_y - 8.0, 1.3, pal::AMBER, 210);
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

/// Miniature crisp parchment-and-oxblood fanned card indicators for opponent seats.
pub fn draw_mini_cards(canvas: &mut Canvas, x: i32, y: i32, count: u8) {
    let n = count.min(5) as i32;
    for i in 0..n {
        let r = Rect::new(x + i * 10, y, 9, 13);
        canvas.draw_rounded_rect(r, 2.2, 0x4A1D26, 250, Some((pal::GOLD, 215)), Some((pal::AMBER, 95)));
        canvas.draw_aa_diamond((r.x + 4) as f32 + 0.5, (r.y + 6) as f32 + 0.5, 2.0, 2.4, pal::AMBER, 210);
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

    // Subtle double-ring tarot rosette halo behind center emblem
    c.draw_aa_circle(cx, cy, 29.0, pal::IVORY_SHADE, 125);
    c.draw_aa_ring(cx, cy, 29.5, 1.1, pal::GOLD_DIM, 165);
    c.draw_aa_ring(cx, cy, 25.5, 0.9, pal::IVORY_DARK, 155);
    for a_i in 0..4 {
        let a = a_i as f32 * std::f32::consts::FRAC_PI_2;
        c.draw_aa_diamond(cx + a.cos() * 29.5, cy + a.sin() * 29.5, 2.2, 2.2, pal::GOLD_DIM, 180);
    }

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
            let base = mix_color(0x31141B, 0x16090D, t);
            let weave = if (px + py) % 9 == 0 || (px as i32 - py as i32).rem_euclid(9) == 0 {
                0x441E27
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
        Some((pal::GOLD, 215)),
        None,
    );
    c.draw_rounded_rect(
        Rect::new(11, 11, CARD_W as i32 - 22, CARD_H as i32 - 22),
        4.0,
        0,
        0,
        Some((pal::GOLD_DIM, 165)),
        None,
    );
    c.draw_rounded_rect(
        Rect::new(1, 1, CARD_W as i32 - 2, CARD_H as i32 - 2),
        rad,
        0,
        0,
        Some((0x0B080B, 240)),
        Some((pal::AMBER, 110)),
    );

    // Ornate golden tarot compass & all-seeing eye medallion
    let cx = hw;
    let cy = hh;
    c.draw_aa_ring(cx, cy, 23.0, 1.3, pal::GOLD, 200);
    c.draw_aa_ring(cx, cy, 17.0, 0.9, pal::GOLD_DIM, 180);
    c.draw_aa_line(cx, cy - 30.0, cx, cy + 30.0, 1.1, pal::GOLD_DIM, 175);
    c.draw_aa_line(cx - 24.0, cy, cx + 24.0, cy, 1.1, pal::GOLD_DIM, 175);
    c.draw_aa_diamond(cx, cy, 14.0, 19.0, pal::CRIMSON_DARK, 245);
    c.draw_aa_diamond(cx, cy, 11.5, 15.5, pal::GOLD, 235);
    c.draw_aa_diamond(cx, cy, 8.5, 11.5, 0x240D12, 250);
    c.draw_aa_circle(cx, cy, 5.2, pal::CRIMSON_HI, 255);
    c.draw_aa_circle(cx, cy, 2.4, pal::AMBER, 255);
    c.draw_aa_circle(cx - 1.0, cy - 1.0, 1.0, pal::WHITE, 220);

    // Corner filigree diamonds
    for (kx, ky) in [(16.0, 16.0), (CARD_W as f32 - 16.0, 16.0), (16.0, CARD_H as f32 - 16.0), (CARD_W as f32 - 16.0, CARD_H as f32 - 16.0)] {
        c.draw_aa_diamond(kx, ky, 2.5, 2.5, pal::GOLD, 195);
    }

    pack_argb(&c.pixels, &alpha_mask)
}

/// True anti-aliased SDF Gothic Queen Diadem (amethyst spires, pearl tips, engraved gold band).
fn draw_sculpted_queen_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // 3 sleek anti-aliased Gothic spires with dark ink stroke + rich plum velvet fill
    let spires = [
        (cx - 18.0, cy + 7.0, cx - 15.0, cy - 14.0, cx - 5.0, cy + 5.0),
        (cx - 9.0, cy + 6.0, cx, cy - 21.0, cx + 9.0, cy + 6.0),
        (cx + 5.0, cy + 5.0, cx + 15.0, cy - 14.0, cx + 18.0, cy + 7.0),
    ];
    for &(ax, ay, bx, by, dx, dy) in &spires {
        c.draw_aa_triangle(ax, ay, bx, by, dx, dy, pal::PLUM, 255);
        c.draw_aa_line(ax, ay, bx, by, 1.6, pal::INK, 235);
        c.draw_aa_line(bx, by, dx, dy, 1.6, pal::INK, 235);
    }
    // Delicate inner golden accent ribs
    c.draw_aa_line(cx, cy - 15.0, cx, cy + 5.0, 1.4, pal::AMBER, 215);
    c.draw_aa_line(cx - 14.0, cy - 9.0, cx - 10.0, cy + 5.0, 1.1, pal::GOLD, 180);
    c.draw_aa_line(cx + 14.0, cy - 9.0, cx + 10.0, cy + 5.0, 1.1, pal::GOLD, 180);

    // Pearl & gold orb finials on spire tips
    for &(px, py, r) in &[(cx - 15.0, cy - 15.0, 3.0), (cx, cy - 22.0, 3.6), (cx + 15.0, cy - 15.0, 3.0)] {
        c.draw_aa_circle(px, py, r + 1.0, pal::INK, 240);
        c.draw_aa_circle(px, py, r, pal::AMBER, 255);
        c.draw_aa_circle(px - 0.8, py - 0.8, r * 0.4, pal::WHITE, 220);
    }

    // Engraved gold base circlet with jewel studs
    let band = Rect::new((cx - 18.0) as i32, (cy + 5.0) as i32, 36, 9);
    c.draw_rounded_rect(band, 3.5, pal::GOLD, 255, Some((pal::INK, 240)), Some((pal::WHITE, 145)));
    c.draw_aa_diamond(cx, cy + 9.5, 3.2, 2.6, pal::PLUM, 255);
    c.draw_aa_circle(cx - 10.5, cy + 9.5, 1.8, pal::CRIMSON, 255);
    c.draw_aa_circle(cx + 10.5, cy + 9.5, 1.8, pal::CRIMSON, 255);
}

/// True anti-aliased SDF Imperial King Sovereign Crown (velvet dome, gold arches, Maltese cross).
fn draw_sculpted_king_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // Slender engraved gold sovereign cross finial
    c.draw_aa_line(cx, cy - 25.0, cx, cy - 13.0, 3.4, pal::INK, 240);
    c.draw_aa_line(cx - 5.0, cy - 20.5, cx + 5.0, cy - 20.5, 3.4, pal::INK, 240);
    c.draw_aa_line(cx, cy - 24.5, cx, cy - 13.5, 1.8, pal::AMBER, 255);
    c.draw_aa_line(cx - 4.5, cy - 20.5, cx + 4.5, cy - 20.5, 1.8, pal::AMBER, 255);

    // Sculpted crimson royal velvet cushion dome
    c.draw_aa_circle(cx - 6.0, cy - 1.5, 12.2, pal::INK, 240);
    c.draw_aa_circle(cx + 6.0, cy - 1.5, 12.2, pal::INK, 240);
    c.draw_aa_circle(cx, cy - 3.5, 12.8, pal::INK, 240);
    c.draw_aa_circle(cx - 6.0, cy - 1.5, 10.8, pal::CRIMSON, 255);
    c.draw_aa_circle(cx + 6.0, cy - 1.5, 10.8, pal::CRIMSON, 255);
    c.draw_aa_circle(cx, cy - 3.5, 11.4, pal::CRIMSON, 255);
    c.draw_aa_circle(cx - 3.5, cy - 5.5, 7.0, pal::CRIMSON_HI, 105);

    // Gold sovereign arch ribs curving down to the circlet
    c.draw_aa_line(cx, cy - 14.5, cx, cy + 7.0, 4.2, pal::INK, 210);
    c.draw_aa_line(cx, cy - 14.5, cx, cy + 7.0, 2.4, pal::GOLD, 255);
    c.draw_aa_line(cx, cy - 13.5, cx - 13.5, cy + 6.0, 1.8, pal::GOLD, 230);
    c.draw_aa_line(cx, cy - 13.5, cx + 13.5, cy + 6.0, 1.8, pal::GOLD, 230);

    // Base gold sovereign band with ruby cabochons
    let band = Rect::new((cx - 19.0) as i32, (cy + 5.0) as i32, 38, 10);
    c.draw_rounded_rect(band, 3.5, pal::GOLD, 255, Some((pal::INK, 245)), Some((pal::WHITE, 155)));
    for gx in [-11.0f32, 0.0, 11.0] {
        c.draw_aa_diamond(cx + gx, cy + 10.0, 2.8, 2.8, pal::CRIMSON_DARK, 255);
        c.draw_aa_circle(cx + gx - 0.4, cy + 9.4, 1.1, pal::CRIMSON_HI, 255);
    }
}

/// True anti-aliased SDF Dark-Tarot Ace of Spades with Inscryption glowing crimson eye!
fn draw_sculpted_ace_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // Sleek smooth spade silhouette: pointed Gothic spearhead + twin circular lobes + flared stem
    c.draw_aa_triangle(cx, cy - 24.0, cx - 17.5, cy + 2.0, cx + 17.5, cy + 2.0, pal::INK, 255);
    c.draw_aa_circle(cx - 9.0, cy + 3.5, 9.2, pal::INK, 255);
    c.draw_aa_circle(cx + 9.0, cy + 3.5, 9.2, pal::INK, 255);
    // Tapered pedestal stem
    c.draw_aa_triangle(cx, cy + 2.0, cx - 9.5, cy + 20.5, cx + 9.5, cy + 20.5, pal::INK, 255);
    c.draw_aa_line(cx - 9.5, cy + 20.5, cx + 9.5, cy + 20.5, 1.8, pal::GOLD_DIM, 220);

    // Subtle inlaid antique-gold hairline spear accent
    c.draw_aa_line(cx, cy - 18.0, cx, cy - 9.5, 1.2, pal::GOLD, 185);
    c.draw_aa_line(cx, cy + 7.5, cx, cy + 16.5, 1.2, pal::GOLD, 185);

    // Glowing gold-rimmed Inscryption crimson all-seeing eye in the heart of the spade
    c.draw_aa_diamond(cx, cy - 1.5, 9.5, 6.0, pal::GOLD, 245);
    c.draw_aa_circle(cx, cy - 1.5, 4.6, pal::CRIMSON, 255);
    c.draw_aa_circle(cx, cy - 1.5, 2.1, pal::INK, 255);
    c.draw_aa_circle(cx - 1.3, cy - 2.7, 1.1, pal::WHITE, 235);
}

/// Iconic Dark-Tarot Liar's Bar Jester Masque (3-bell fool's hood + Venetian porcelain mask + sinister grin!).
fn draw_sculpted_joker_emblem(c: &mut Canvas, cx: f32, cy: f32) {
    // 3 theatrical curved fool's cap horns (split amethyst & crimson!)
    c.draw_aa_triangle(cx - 2.0, cy - 2.0, cx - 19.0, cy - 14.0, cx - 9.0, cy + 3.0, pal::PLUM, 255);
    c.draw_aa_line(cx - 2.0, cy - 2.0, cx - 19.0, cy - 14.0, 1.4, pal::INK, 230);
    c.draw_aa_triangle(cx + 2.0, cy - 2.0, cx + 19.0, cy - 14.0, cx + 9.0, cy + 3.0, pal::CRIMSON, 255);
    c.draw_aa_line(cx + 2.0, cy - 2.0, cx + 19.0, cy - 14.0, 1.4, pal::INK, 230);
    c.draw_aa_triangle(cx - 9.0, cy - 2.0, cx, cy - 23.0, cx, cy - 2.0, pal::PLUM, 255);
    c.draw_aa_triangle(cx, cy - 2.0, cx, cy - 23.0, cx + 9.0, cy - 2.0, pal::CRIMSON, 255);
    c.draw_aa_line(cx - 9.0, cy - 2.0, cx, cy - 23.0, 1.4, pal::INK, 235);
    c.draw_aa_line(cx + 9.0, cy - 2.0, cx, cy - 23.0, 1.4, pal::INK, 235);

    // Golden jester bells on tips
    for &(bx, by, r) in &[(cx - 19.5, cy - 14.5, 3.2), (cx, cy - 23.5, 3.6), (cx + 19.5, cy - 14.5, 3.2)] {
        c.draw_aa_circle(bx, by, r + 0.9, pal::INK, 240);
        c.draw_aa_circle(bx, by, r, pal::AMBER, 255);
        c.draw_aa_circle(bx - 0.8, by - 0.8, r * 0.35, pal::WHITE, 220);
    }

    // Sculpted pointed Venetian porcelain harlequin mask (curved cheekbones + tapered chin!)
    c.draw_aa_triangle(cx - 14.5, cy - 2.5, cx + 14.5, cy - 2.5, cx, cy + 21.5, pal::INK, 250);
    c.draw_aa_circle(cx - 7.5, cy + 1.0, 7.6, pal::INK, 250);
    c.draw_aa_circle(cx + 7.5, cy + 1.0, 7.6, pal::INK, 250);
    c.draw_aa_triangle(cx - 13.0, cy - 1.5, cx + 13.0, cy - 1.5, cx, cy + 19.5, pal::IVORY_HI, 255);
    c.draw_aa_circle(cx - 7.0, cy + 1.0, 6.4, pal::IVORY_HI, 255);
    c.draw_aa_circle(cx + 7.0, cy + 1.0, 6.4, pal::IVORY_HI, 255);

    // Subtle theatrical diamond kohl markings + glowing golden eyes
    c.draw_aa_diamond(cx - 5.5, cy + 2.5, 3.6, 5.2, pal::INK, 245);
    c.draw_aa_diamond(cx + 5.5, cy + 2.5, 3.6, 5.2, pal::INK, 245);
    c.draw_aa_circle(cx - 5.5, cy + 2.2, 1.5, pal::AMBER, 255);
    c.draw_aa_circle(cx + 5.5, cy + 2.2, 1.5, pal::AMBER, 255);

    // Sinister curved golden-crimson smirk
    c.draw_aa_line(cx - 7.5, cy + 9.5, cx - 2.5, cy + 12.2, 1.7, pal::CRIMSON, 250);
    c.draw_aa_line(cx - 2.5, cy + 12.2, cx + 2.5, cy + 12.2, 1.7, pal::CRIMSON, 250);
    c.draw_aa_line(cx + 2.5, cy + 12.2, cx + 7.5, cy + 9.5, 1.7, pal::CRIMSON, 250);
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
