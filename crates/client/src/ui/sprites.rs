use protocol::CardRank;

use crate::ui::canvas::{bayer2, darken, pal, Canvas, Rect};

/// Draw one of 8 crisp 12x12 outlined pixel-art portraits scaled by `scale`.
pub fn draw_avatar(canvas: &mut Canvas, x: i32, y: i32, avatar_id: u8, scale: i32, dead: bool) {
    let idx = avatar_id % 8;
    let (grid, palette): (&[&str; 12], &[(char, u32)]) = match idx {
        // 0: Shiba Inu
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
            &[
                ('k', 0x120B09),
                ('O', 0xE5983E),
                ('w', 0xF5E7C8),
                ('n', 0x241612),
                ('m', 0xDE5B64),
            ],
        ),
        // 1: Black Cat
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
            &[
                ('k', 0x0A080A),
                ('C', 0x2A2530),
                ('p', 0xE37C90),
                ('Y', 0xF7CF48),
                ('w', 0x998EA3),
                ('r', 0xC92D36),
            ],
        ),
        // 2: Cabin Skull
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
            &[
                ('k', 0x0D0909),
                ('B', 0xC7B18C),
                ('W', 0xF2E6CE),
                ('w', 0x8F7C60),
                ('G', 0xF0B848),
            ],
        ),
        // 3: Iron Knight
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
            &[
                ('r', 0x8C1E26),
                ('R', 0xE33E46),
                ('s', 0x6B768A),
                ('S', 0xB8C5D9),
                ('k', 0x101217),
                ('b', 0x6AD4FF),
            ],
        ),
        // 4: Swamp Frog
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
            &[
                ('k', 0x0E1710),
                ('g', 0x2B703E),
                ('G', 0x58C26A),
                ('W', 0xF5EDD8),
                ('p', 0xE87C8C),
                ('y', 0xC9E089),
            ],
        ),
        // 5: Boss Shades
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
            &[
                ('k', 0x0D0A0C),
                ('h', 0x2E2329),
                ('s', 0xE8B584),
                ('B', 0x11121A),
                ('b', 0x73B8FF),
                ('m', 0x543125),
                ('c', 0xFF7233),
                ('d', 0x3D2C4A),
            ],
        ),
        // 6: Forest Fox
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
            &[
                ('k', 0x1A0D09),
                ('R', 0xDE622C),
                ('w', 0xF5E7C8),
            ],
        ),
        // 7: Cabin Spirit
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
            &[
                ('k', 0x141B26),
                ('c', 0x82B8D9),
                ('C', 0xDCF2FF),
                ('p', 0xF08DA5),
            ],
        ),
    };

    for (ry, row) in grid.iter().enumerate() {
        for (rx, ch) in row.chars().enumerate() {
            if ch == '.' {
                continue;
            }
            if let Some(&(_, mut col)) = palette.iter().find(|(k, _)| *k == ch) {
                if dead {
                    col = to_grayscale_dim(col);
                }
                canvas.fill_rect(
                    x + rx as i32 * scale,
                    y + ry as i32 * scale,
                    scale,
                    scale,
                    col,
                );
            }
        }
    }
    if dead {
        let size = 12 * scale;
        for i in 2..(size - 2) {
            canvas.fill_rect(x + i, y + i, scale, scale, pal::BLOOD_HI);
            canvas.fill_rect(x + (size - 1 - i), y + i, scale, scale, pal::BLOOD_HI);
        }
    }
}

/// Flickering Inscryption tallow candle with melted wax and warm Bayer-dithered amber glow.
pub fn draw_candle(canvas: &mut Canvas, x: i32, y: i32, phase: u32) {
    let frame = phase % 3;
    let aura_r = if frame == 1 { 17 } else { 14 };
    for dy in -aura_r..=aura_r {
        for dx in -aura_r..=aura_r {
            let d2 = dx * dx + dy * dy;
            let r2 = aura_r * aura_r;
            if d2 < r2 {
                let ratio = (d2 as f32) / (r2 as f32);
                if bayer2(x + dx, y + dy) > ratio * 0.9 {
                    let (col, alpha) = if ratio < 0.28 {
                        (pal::AMBER, 44)
                    } else {
                        (pal::GOLD_MID, 20)
                    };
                    canvas.blend_px(x + 3 + dx, y + 3 + dy, col, alpha);
                }
            }
        }
    }
    let fx = match frame {
        0 => 0,
        1 => 1,
        _ => -1,
    };
    canvas.fill_rect(x + 2 + fx, y, 2, 2, pal::WHITE);
    canvas.fill_rect(x + 1 + fx, y + 2, 4, 3, 0xFF9626);
    canvas.fill_rect(x + 2, y + 3, 2, 2, pal::AMBER);
    canvas.set_px(x + 3, y + 5, pal::INK);
    // Melted wax & antique brass dish
    canvas.fill_rect(x + 1, y + 6, 4, 7, pal::PARCH);
    canvas.fill_rect(x + 1, y + 6, 1, 7, pal::PARCH_HI);
    canvas.fill_rect(x + 4, y + 7, 1, 3, pal::PARCH_DARK);
    canvas.fill_rect(x, y + 13, 6, 2, pal::GOLD_MID);
    canvas.fill_rect(x + 1, y + 13, 2, 1, pal::AMBER);
    canvas.fill_rect(x, y + 15, 6, 1, pal::INK);
}

/// Large ornate crimson sealing-wax medallion displaying the round's Target Rank (`Q` / `K` / `A`).
pub fn draw_wax_seal(canvas: &mut Canvas, cx: i32, cy: i32, rank: CardRank) {
    let r = 18;
    // Drop shadow
    canvas.fill_circle_alpha(cx + 2, cy + 2, r, pal::INK, 190);
    // Organic wax rim bumps
    for (dx, dy) in [(-15, -4), (15, -3), (-12, 11), (13, 10), (0, -16), (2, 16)] {
        canvas.fill_circle(cx + dx, cy + dy, 4, pal::BLOOD_DARK);
        canvas.fill_circle(cx + dx, cy + dy, 3, pal::BLOOD_MID);
    }
    // Outer wax ring
    canvas.fill_circle(cx, cy, r, pal::BLOOD_DARK);
    canvas.fill_circle(cx, cy, r - 1, pal::BLOOD_MID);
    canvas.fill_circle(cx - 1, cy - 1, r - 3, pal::BLOOD);
    // Recessed inner stamped circle
    canvas.fill_circle(cx, cy, r - 5, pal::BLOOD_MID);
    canvas.draw_circle_outline(cx, cy, r - 5, pal::BLOOD_DARK);
    // Specular wax rim glint
    canvas.fill_rect(cx - 10, cy - 13, 5, 1, pal::BLOOD_HI);
    canvas.fill_rect(cx - 13, cy - 10, 1, 4, pal::BLOOD_HI);

    // Bold 2x golden stamped rank in center
    let ch = match rank {
        CardRank::Queen => 'Q',
        CardRank::King => 'K',
        CardRank::Ace => 'A',
        CardRank::Joker => '*',
    };
    draw_rank_pip_scaled(canvas, cx - 5, cy - 6, ch, 2, pal::BLOOD_DARK);
    draw_rank_pip_scaled(canvas, cx - 5, cy - 7, ch, 2, pal::AMBER);
}

/// Ornate Inscryption aged parchment woodcut card with physical elevation shadow & optional specular sheen!
pub fn draw_card_face(
    canvas: &mut Canvas,
    r: Rect,
    rank: CardRank,
    selected: bool,
    elevation: i32,
    glint_phase: Option<f32>,
    highlight_status: Option<bool>,
) {
    // Anchored ground shadow: stays lower on the table as the card rises!
    let sh_y = r.y + 3 + (elevation / 2);
    let sh_x = r.x + 2 + (elevation / 3);
    canvas.fill_rect_alpha(sh_x, sh_y, r.w, r.h, pal::SHADOW, if elevation > 2 { 155 } else { 195 });

    // Outer halo for selected or reveal verdict
    if selected {
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, pal::AMBER);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, pal::GOLD_MID);
        // Tiny golden caret above selected card
        let cx = r.x + r.w / 2;
        canvas.fill_rect(cx - 2, r.y - 4, 5, 1, pal::AMBER);
        canvas.fill_rect(cx - 1, r.y - 5, 3, 1, pal::AMBER);
        canvas.set_px(cx, r.y - 6, pal::WHITE);
    } else if let Some(valid) = highlight_status {
        let glow = if valid { pal::MOSS_HI } else { pal::BLOOD_HI };
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, glow);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, darken(glow, 55));
    }

    // Weathered parchment card body
    let shade_line = r.y + (r.h * 3) / 4;
    for py in (r.y + 1)..(r.y + r.h - 1) {
        for px in (r.x + 1)..(r.x + r.w - 1) {
            let edge = px <= r.x + 2 || px >= r.x + r.w - 3 || py >= r.y + r.h - 3;
            let mut col = if py == r.y + 1 || px == r.x + 1 {
                pal::PARCH_HI
            } else if edge {
                pal::PARCH_MID
            } else if py > shade_line + 2 || (py >= shade_line - 2 && ((px + py) & 1 == 0)) {
                pal::PARCH_MID
            } else {
                pal::PARCH
            };
            // Subtle animated diagonal sheen across selected card
            if let Some(gp) = glint_phase {
                let diag = ((px - r.x) + (py - r.y)) as f32;
                let band = gp * ((r.w + r.h) as f32 + 20.0) - 10.0;
                if (diag - band).abs() < 4.5 {
                    col = pal::WHITE;
                }
            }
            canvas.set_px(px, py, col);
        }
    }

    // Inner woodcut ink border with notched corners
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::PARCH_DARK);
    canvas.set_px(r.x + 3, r.y + 3, pal::CARD_INK);
    canvas.set_px(r.x + r.w - 4, r.y + 3, pal::CARD_INK);
    canvas.set_px(r.x + 3, r.y + r.h - 4, pal::CARD_INK);
    canvas.set_px(r.x + r.w - 4, r.y + r.h - 4, pal::CARD_INK);

    // Outer ink contour
    let bd = if selected { pal::AMBER } else { pal::CARD_INK };
    canvas.fill_rect(r.x + 1, r.y, r.w - 2, 1, bd);
    canvas.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, bd);
    canvas.fill_rect(r.x, r.y + 1, 1, r.h - 2, bd);
    canvas.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, bd);

    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;

    match rank {
        CardRank::Queen => {
            draw_rank_pip_scaled(canvas, r.x + 5, r.y + 5, 'Q', 1, pal::PLUM);
            draw_rank_pip_scaled(canvas, r.x + r.w - 10, r.y + r.h - 12, 'Q', 1, pal::PLUM);
            draw_woodcut_queen(canvas, cx - 9, cy - 9);
        }
        CardRank::King => {
            draw_rank_pip_scaled(canvas, r.x + 5, r.y + 5, 'K', 1, pal::BLOOD);
            draw_rank_pip_scaled(canvas, r.x + r.w - 10, r.y + r.h - 12, 'K', 1, pal::BLOOD);
            draw_woodcut_king(canvas, cx - 9, cy - 10);
        }
        CardRank::Ace => {
            draw_rank_pip_scaled(canvas, r.x + 5, r.y + 5, 'A', 1, pal::CARD_INK);
            draw_rank_pip_scaled(canvas, r.x + r.w - 10, r.y + r.h - 12, 'A', 1, pal::CARD_INK);
            draw_woodcut_ace(canvas, cx - 8, cy - 11);
        }
        CardRank::Joker => {
            draw_rank_pip_scaled(canvas, r.x + 5, r.y + 5, '*', 1, pal::BLOOD);
            draw_rank_pip_scaled(canvas, r.x + r.w - 10, r.y + r.h - 12, '*', 1, pal::BLOOD);
            draw_woodcut_joker(canvas, cx - 9, cy - 10);
        }
    }
}

/// Inscryption dark crimson-oak woodcut card back with golden sigil & eye.
pub fn draw_card_back(canvas: &mut Canvas, r: Rect) {
    canvas.fill_rect_alpha(r.x + 2, r.y + 3, r.w, r.h, pal::SHADOW, 185);
    canvas.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, pal::CARD_BACK);
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::GOLD_MID);
    canvas.stroke_rect(r.x + 5, r.y + 5, r.w - 10, r.h - 10, pal::GOLD_DARK);

    for py in (r.y + 6)..(r.y + r.h - 6) {
        for px in (r.x + 6)..(r.x + r.w - 6) {
            if ((px - r.x) + (py - r.y)) % 6 == 0 || ((px - r.x) - (py - r.y)).rem_euclid(6) == 0 {
                canvas.set_px(px, py, pal::CARD_BACK_HI);
            }
        }
    }

    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;
    for d in -6..=6i32 {
        let span = 6 - d.abs();
        canvas.fill_rect(cx - span, cy + d, span * 2 + 1, 1, pal::CARD_INK);
    }
    for d in -4..=4i32 {
        let span = 4 - d.abs();
        canvas.fill_rect(cx - span, cy + d, span * 2 + 1, 1, pal::GOLD);
    }
    canvas.fill_rect(cx - 2, cy - 2, 5, 5, pal::BLOOD);
    canvas.fill_rect(cx - 1, cy - 1, 3, 3, pal::AMBER);
    canvas.set_px(cx, cy, pal::CARD_INK);

    canvas.fill_rect(r.x + 1, r.y, r.w - 2, 1, pal::INK);
    canvas.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, pal::INK);
    canvas.fill_rect(r.x, r.y + 1, 1, r.h - 2, pal::INK);
    canvas.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, pal::INK);
}

/// Heavy forged-iron & gold-engraved pixel revolver cylinder!
pub fn draw_revolver_cylinder(
    canvas: &mut Canvas,
    cx: i32,
    cy: i32,
    radius: i32,
    chambers: u8,
    fired: u8,
    angle_rad: f32,
    lethal_flash: bool,
) {
    canvas.fill_circle_alpha(cx + 2, cy + 3, radius, pal::SHADOW, 200);
    // Steel body with directional top-left specular crescent & bottom-right shadow
    canvas.fill_circle(cx, cy, radius, 0x333A48);
    canvas.fill_circle(cx - 2, cy - 2, radius - 2, 0x626E84);
    canvas.fill_circle(cx, cy, radius - 3, 0x4A5467);
    for dy in -(radius - 4)..=(radius - 4) {
        for dx in -(radius - 4)..=(radius - 4) {
            if dx * dx + dy * dy <= (radius - 4) * (radius - 4) {
                if dx + dy < -(radius / 4) && bayer2(cx + dx, cy + dy) < 0.55 {
                    canvas.set_px(cx + dx, cy + dy, 0x7E8CA3);
                } else if dx + dy > (radius / 3) && bayer2(cx + dx, cy + dy) > 0.35 {
                    canvas.set_px(cx + dx, cy + dy, 0x2C323F);
                }
            }
        }
    }
    canvas.draw_circle_outline(cx, cy, radius, pal::INK);
    canvas.draw_circle_outline(cx, cy, radius - 2, 0x262C38);

    let n = chambers.max(4) as usize;
    let ring_r = (radius as f32) * 0.56;
    let hole_r = (radius / 5).max(3);
    for i in 0..n {
        let theta =
            angle_rad + (i as f32) * std::f32::consts::TAU / (n as f32) - std::f32::consts::FRAC_PI_2;
        let hx = cx + (theta.cos() * ring_r).round() as i32;
        let hy = cy + (theta.sin() * ring_r).round() as i32;

        canvas.fill_circle(hx, hy, hole_r + 1, 0x151820);
        if (i as u8) < fired {
            if lethal_flash && i as u8 == fired - 1 {
                canvas.fill_circle(hx, hy, hole_r, pal::BLOOD_HI);
                canvas.fill_circle(hx, hy, (hole_r - 2).max(1), pal::AMBER);
            } else {
                canvas.fill_circle(hx, hy, (hole_r - 1).max(1), 0x1E222B);
            }
        } else {
            canvas.fill_circle(hx, hy, (hole_r - 1).max(2), pal::GOLD_MID);
            canvas.fill_circle(hx, hy, (hole_r - 2).max(1), pal::GOLD);
            canvas.set_px(hx - 1, hy - 1, pal::WHITE);
        }
    }

    // Center axle bolt
    let pin_r = (radius / 6).max(3);
    canvas.fill_circle(cx, cy, pin_r, pal::INK);
    canvas.fill_circle(cx, cy, (pin_r - 1).max(1), 0x8F9CB3);
    canvas.set_px(cx - 1, cy - 1, pal::WHITE);

    // Blood-red iron hammer notch at top
    if radius >= 18 {
        canvas.fill_rect(cx - 4, cy - radius - 6, 9, 4, pal::INK);
        canvas.fill_rect(cx - 3, cy - radius - 5, 7, 2, pal::BLOOD_HI);
        canvas.fill_rect(cx - 2, cy - radius - 3, 5, 2, pal::BLOOD);
        canvas.fill_rect(cx - 1, cy - radius - 1, 3, 2, pal::AMBER);
    }
}

/// Tiny fanned miniature card pips next to opponents showing their hand size visually!
pub fn draw_mini_card_fan(canvas: &mut Canvas, x: i32, y: i32, count: u8) {
    let n = count.min(5) as i32;
    for i in 0..n {
        let cx = x + i * 5;
        canvas.fill_rect(cx, y, 5, 7, pal::INK);
        canvas.fill_rect(cx + 1, y + 1, 3, 5, pal::CARD_BACK);
        canvas.set_px(cx + 2, y + 3, pal::GOLD);
    }
}

pub fn draw_small_crown(canvas: &mut Canvas, x: i32, y: i32) {
    let rows = [
        "k...k...k",
        "ky.kyk.yk",
        "kyyyyyyyk",
        "kyryyyryk",
        "kyyyyyyyk",
        ".kkkkkkk.",
    ];
    for (ry, row) in rows.iter().enumerate() {
        for (rx, ch) in row.chars().enumerate() {
            let col = match ch {
                'k' => pal::INK,
                'y' => pal::GOLD,
                'r' => pal::BLOOD_HI,
                _ => continue,
            };
            canvas.set_px(x + rx as i32, y + ry as i32, col);
        }
    }
}

fn draw_rank_pip_scaled(canvas: &mut Canvas, x: i32, y: i32, ch: char, scale: i32, color: u32) {
    let pat: [&str; 7] = match ch {
        'Q' => [
            ".###.",
            "##.##",
            "#...#",
            "#...#",
            "#.#.#",
            "##.##",
            ".##.#",
        ],
        'K' => [
            "#...#",
            "#..##",
            "#.##.",
            "###..",
            "#.##.",
            "#..##",
            "#...#",
        ],
        'A' => [
            "..#..",
            ".###.",
            "##.##",
            "#####",
            "##.##",
            "##.##",
            "#...#",
        ],
        _ => [
            "..#..",
            "#.#.#",
            ".###.",
            "#####",
            ".###.",
            "#.#.#",
            "..#..",
        ],
    };
    for (ry, row) in pat.iter().enumerate() {
        for (rx, c) in row.chars().enumerate() {
            if c == '#' {
                canvas.fill_rect(x + rx as i32 * scale, y + ry as i32 * scale, scale, scale, color);
            }
        }
    }
}

fn draw_woodcut_queen(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "..k.....k.....k..",
        ".kGk...kGk...kGk.",
        ".kGk..kGGWk..kGk.",
        "kGGWk.kGGgk.kGGWk",
        "kGGGgkGGGGgkGGGGk",
        "kGGPPGGGGPPGGPPGk",
        "kGGGGGGGGGGGGGGgk",
        ".kddddddddddddddk",
        ".kGGGGGGGGGGGGGGk",
        "..kkkkkkkkkkkkkk.",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('G', pal::GOLD),
        ('W', pal::AMBER),
        ('g', pal::GOLD_MID),
        ('d', pal::GOLD_DARK),
        ('P', pal::PLUM),
    ]);
}

fn draw_woodcut_king(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        ".......kkk.......",
        "......kGWgk......",
        "....kkkGGGkkk....",
        ".....kkGGGkk.....",
        ".kk...kGGGk...kk.",
        "kGGk.kGGGGGk.kGGk",
        "kGRGkGGRRRGGkGRGk",
        "kGGGGGGGGGGGGGGgk",
        ".kRRRRRRRRRRRRRk.",
        ".kdddddddddddddk.",
        "..kkkkkkkkkkkkk..",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('G', pal::GOLD),
        ('W', pal::AMBER),
        ('g', pal::GOLD_MID),
        ('R', pal::BLOOD),
        ('d', pal::BLOOD_DARK),
    ]);
}

fn draw_woodcut_ace(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        ".......k.......",
        "......kkk......",
        ".....kccck.....",
        "....kccccck....",
        "...kccRRRcck...",
        "..kccRGGGRcck..",
        ".kcccRGkGRccck.",
        ".kccccRRRcccck.",
        "..kcccckcccck..",
        "...kkk.k.kkk...",
        "......kkk......",
        ".....kGGgk.....",
        "....kkkkkkk....",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('c', 0x33241F),
        ('R', pal::BLOOD),
        ('G', pal::GOLD),
        ('g', pal::GOLD_MID),
    ]);
}

fn draw_woodcut_joker(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "kk.............kk",
        "kGk.kk.....kk.kGk",
        ".kkPpk.kkk.krRkk.",
        "..kPPkRRRRRkrRk..",
        "...kPkRRrRRkRk...",
        "...kkkkkkkkkkk...",
        "..kWWWWWWWWWWWk..",
        "..kWWkGkWkGkWWk..",
        "..kWWWWkWWWWWWk..",
        "...kWkkkkkkkWk...",
        "....kkkkkkkkk....",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('G', pal::GOLD),
        ('P', pal::PLUM),
        ('p', 0xC282E3),
        ('R', pal::BLOOD),
        ('r', pal::BLOOD_HI),
        ('W', pal::PARCH_HI),
    ]);
}

fn draw_2px_tall(canvas: &mut Canvas, x: i32, y: i32, art: &[&str], palette: &[(char, u32)]) {
    for (ry, row) in art.iter().enumerate() {
        for (rx, c) in row.chars().enumerate() {
            if c == '.' {
                continue;
            }
            if let Some(&(_, col)) = palette.iter().find(|(k, _)| *k == c) {
                canvas.fill_rect(x + rx as i32, y + ry as i32 * 2, 1, 2, col);
            }
        }
    }
}

fn to_grayscale_dim(c: u32) -> u32 {
    let r = (c >> 16) & 0xFF;
    let g = (c >> 8) & 0xFF;
    let b = c & 0xFF;
    let l = ((r * 30 + g * 59 + b * 11) / 100) * 58 / 100;
    (l << 16) | (l << 8) | l
}
