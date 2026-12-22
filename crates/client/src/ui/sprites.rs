use protocol::CardRank;

use crate::ui::canvas::{pal, Canvas, Rect};

/// Draw one of 8 crisp 12x12 minimalist pixel avatars scaled by `scale`.
pub fn draw_avatar(canvas: &mut Canvas, x: i32, y: i32, avatar_id: u8, scale: i32, dead: bool) {
    let idx = avatar_id % 8;
    let (grid, palette): (&[&str; 12], &[(char, u32)]) = match idx {
        // 0: Shiba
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
                ('k', 0x090B10),
                ('O', 0xE5A852),
                ('w', 0xEDE8DC),
                ('n', 0x1A1E29),
                ('m', 0xF7768E),
            ],
        ),
        // 1: Cat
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
                ('k', 0x090B10),
                ('C', 0x2E3647),
                ('p', 0xF7768E),
                ('Y', 0xE5C07B),
                ('w', 0x8B949E),
                ('r', 0xF7768E),
            ],
        ),
        // 2: Skull
        2 => (
            &[
                "...kkkkkk...",
                "..kWWWWWWk..",
                ".kWWWWWWWWk.",
                ".kWWkkWWkkW.",
                ".kWWkkWWkkW.",
                ".kWWWWkWWWW.",
                "..kWWWWWWk..",
                "..kWwGwWwk..",
                "...kWWWWk...",
                "....kkkk....",
                "............",
                "............",
            ],
            &[
                ('k', 0x090B10),
                ('W', 0xE6EDF3),
                ('w', 0x8B949E),
                ('G', 0xE5C07B),
            ],
        ),
        // 3: Knight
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
                ('r', 0xA83A50),
                ('R', 0xF7768E),
                ('s', 0x67758C),
                ('S', 0xC6D2E3),
                ('k', 0x090B10),
                ('b', 0x73DACA),
            ],
        ),
        // 4: Frog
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
                ('k', 0x090B10),
                ('g', 0x2F7D6E),
                ('G', 0x73DACA),
                ('W', 0xE6EDF3),
                ('p', 0xF7768E),
                ('y', 0xB8F0E0),
            ],
        ),
        // 5: Shades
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
                ('k', 0x090B10),
                ('h', 0x2B3342),
                ('s', 0xE5C098),
                ('B', 0x0F131A),
                ('b', 0x7AA2F7),
                ('m', 0x5C4238),
                ('c', 0xF7768E),
                ('d', 0x3A4560),
            ],
        ),
        // 6: Fox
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
                ('k', 0x090B10),
                ('R', 0xE07A47),
                ('w', 0xEDE8DC),
            ],
        ),
        // 7: Ghost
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
                ('k', 0x090B10),
                ('c', 0x7AA2F7),
                ('C', 0xD8E8FF),
                ('p', 0xBB9AF7),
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
            canvas.fill_rect(x + i, y + i, scale, scale, pal::DANGER);
            canvas.fill_rect(x + (size - 1 - i), y + i, scale, scale, pal::DANGER);
        }
    }
}

/// Minimalist TUI geometric playing card (`54 x 68` logical px):
/// clean high-contrast off-white face, crisp 1px terminal border, iconic geometric pixel glyph.
pub fn draw_card_face(
    canvas: &mut Canvas,
    r: Rect,
    rank: CardRank,
    selected: bool,
    highlight_status: Option<bool>,
) {
    // Crisp dark shadow
    canvas.fill_rect_alpha(r.x + 2, r.y + 2, r.w, r.h, pal::SHADOW, 175);

    // Optional glow border
    if selected {
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, pal::ACCENT);
        // Tiny upward selection caret above card
        let cx = r.x + r.w / 2;
        canvas.fill_rect(cx - 2, r.y - 4, 5, 1, pal::ACCENT);
        canvas.fill_rect(cx - 1, r.y - 5, 3, 1, pal::ACCENT);
        canvas.set_px(cx, r.y - 6, pal::ACCENT);
    } else if let Some(valid) = highlight_status {
        let glow = if valid { pal::OK } else { pal::DANGER };
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, glow);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, glow);
    }

    // Minimalist crisp card body
    canvas.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, pal::CARD_BG);
    // Subtle 2px bottom shadow bar for crisp tactile depth
    canvas.fill_rect(r.x + 2, r.y + r.h - 4, r.w - 4, 2, pal::CARD_SHADE);
    // Clean inner hairline frame
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::CARD_SHADE);
    // Outer contour
    let bd = if selected { pal::ACCENT } else { pal::CARD_INK };
    canvas.stroke_rect(r.x, r.y, r.w, r.h, bd);
    canvas.set_px(r.x, r.y, pal::BG);
    canvas.set_px(r.x + r.w - 1, r.y, pal::BG);
    canvas.set_px(r.x, r.y + r.h - 1, pal::BG);
    canvas.set_px(r.x + r.w - 1, r.y + r.h - 1, pal::BG);

    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;

    match rank {
        CardRank::Queen => {
            draw_rank_pip(canvas, r.x + 5, r.y + 5, 'Q', 0x7A48B8);
            draw_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, 'Q', 0x7A48B8);
            draw_minimal_queen(canvas, cx - 9, cy - 8);
        }
        CardRank::King => {
            draw_rank_pip(canvas, r.x + 5, r.y + 5, 'K', 0xC9364E);
            draw_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, 'K', 0xC9364E);
            draw_minimal_king(canvas, cx - 9, cy - 9);
        }
        CardRank::Ace => {
            draw_rank_pip(canvas, r.x + 5, r.y + 5, 'A', pal::CARD_INK);
            draw_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, 'A', pal::CARD_INK);
            draw_minimal_ace(canvas, cx - 8, cy - 10);
        }
        CardRank::Joker => {
            draw_rank_pip(canvas, r.x + 5, r.y + 5, '*', 0x7A48B8);
            draw_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, '*', 0x7A48B8);
            draw_minimal_joker(canvas, cx - 9, cy - 9);
        }
    }
}

/// Minimalist TUI dark geometric card back with clean diagonal pixel matrix & amber diamond.
pub fn draw_card_back(canvas: &mut Canvas, r: Rect) {
    canvas.fill_rect_alpha(r.x + 2, r.y + 2, r.w, r.h, pal::SHADOW, 160);
    canvas.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, pal::CARD_BACK);
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::BORDER_HI);

    for py in (r.y + 6)..(r.y + r.h - 6) {
        for px in (r.x + 6)..(r.x + r.w - 6) {
            if ((px - r.x) + (py - r.y)) % 6 == 0 {
                canvas.set_px(px, py, 0x252D3D);
            }
        }
    }

    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;
    for d in -6..=6i32 {
        let span = 6 - d.abs();
        canvas.set_px(cx - span, cy + d, pal::ACCENT);
        canvas.set_px(cx + span, cy + d, pal::ACCENT);
    }
    canvas.fill_rect(cx - 1, cy - 1, 3, 3, pal::ACCENT);

    canvas.stroke_rect(r.x, r.y, r.w, r.h, pal::BORDER_HI);
    canvas.set_px(r.x, r.y, pal::BG);
    canvas.set_px(r.x + r.w - 1, r.y, pal::BG);
    canvas.set_px(r.x, r.y + r.h - 1, pal::BG);
    canvas.set_px(r.x + r.w - 1, r.y + r.h - 1, pal::BG);
}

/// Sleek minimalist geometric pixel revolver cylinder.
pub fn draw_revolver_cylinder(
    canvas: &mut Canvas,
    cx: i32,
    cy: i32,
    chambers: u8,
    fired: u8,
    angle_rad: f32,
    lethal_flash: bool,
) {
    let outer_r = 24;
    canvas.fill_circle(cx, cy, outer_r, pal::SURFACE_ALT);
    canvas.draw_circle_outline(cx, cy, outer_r, pal::BORDER_HI);
    canvas.draw_circle_outline(cx, cy, outer_r - 2, pal::BORDER);

    let n = chambers.max(4) as usize;
    let ring_r = 13.5f32;
    for i in 0..n {
        let theta = angle_rad
            + (i as f32) * std::f32::consts::TAU / (n as f32)
            - std::f32::consts::FRAC_PI_2;
        let hx = cx + (theta.cos() * ring_r).round() as i32;
        let hy = cy + (theta.sin() * ring_r).round() as i32;

        canvas.fill_circle(hx, hy, 5, pal::BG);
        if (i as u8) < fired {
            if lethal_flash && i as u8 == fired - 1 {
                canvas.fill_circle(hx, hy, 4, pal::DANGER);
                canvas.fill_circle(hx, hy, 2, pal::WHITE);
            } else {
                canvas.draw_circle_outline(hx, hy, 4, pal::FG_DIM);
            }
        } else {
            canvas.fill_circle(hx, hy, 3, pal::ACCENT);
            canvas.set_px(hx - 1, hy - 1, pal::WHITE);
        }
    }

    canvas.fill_circle(cx, cy, 4, pal::BG);
    canvas.draw_circle_outline(cx, cy, 4, pal::BORDER_HI);
    canvas.fill_rect(cx - 1, cy - 1, 2, 2, pal::FG_MUTED);

    // Minimalist crimson firing indicator chevron at 12 o'clock
    canvas.fill_rect(cx - 3, cy - outer_r - 5, 7, 2, pal::DANGER);
    canvas.fill_rect(cx - 2, cy - outer_r - 3, 5, 1, pal::DANGER);
    canvas.fill_rect(cx - 1, cy - outer_r - 2, 3, 1, pal::ACCENT);
    canvas.set_px(cx, cy - outer_r - 1, pal::WHITE);
}

fn draw_rank_pip(canvas: &mut Canvas, x: i32, y: i32, ch: char, color: u32) {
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
                canvas.set_px(x + rx as i32, y + ry as i32, color);
            }
        }
    }
}

fn draw_minimal_queen(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "..k.....k.....k..",
        ".kPk...kPk...kPk.",
        ".kPk..kPPPk..kPk.",
        "kPPPk.kPPPk.kPPPk",
        "kPPPgPPPPPPPgPPPk",
        "kPPPPPPPPPPPPPPPk",
        ".kkkkkkkkkkkkkkk.",
        ".kgggggggggggggk.",
        "..kkkkkkkkkkkkk..",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('P', 0x7A48B8),
        ('g', pal::ACCENT),
    ]);
}

fn draw_minimal_king(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        ".......kkk.......",
        "......kgggk......",
        "....kkkgggkkk....",
        ".....kkgggkk.....",
        ".kk...kgggk...kk.",
        "kRRk.kRRRRRk.kRRk",
        "kRRRgRRRRRRRgRRRk",
        ".kRRRRRRRRRRRRRk.",
        "..kkkkkkkkkkkkk..",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('R', 0xC9364E),
        ('g', pal::ACCENT),
    ]);
}

fn draw_minimal_ace(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        ".......k.......",
        "......kkk......",
        ".....kkkkk.....",
        "....kkkkkkk....",
        "...kkkRRRkkk...",
        "..kkkRgggRkkk..",
        ".kkkkkRRRkkkkk.",
        "..kkkkkkkkkkk..",
        "...kkk.k.kkk...",
        "......kkk......",
        ".....kkkkk.....",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('R', 0xC9364E),
        ('g', pal::ACCENT),
    ]);
}

fn draw_minimal_joker(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "........k........",
        ".......kPk.......",
        "..k...kPPPk...k..",
        ".kPk.kPPgPPk.kPk.",
        "..kkPPgggggPPkk..",
        "...kPPgkkkgPPk...",
        "..kkPPgggggPPkk..",
        ".kPk.kPPgPPk.kPk.",
        "..k...kPPPk...k..",
        ".......kPk.......",
        "........k........",
    ];
    draw_2px_tall(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('P', 0x7A48B8),
        ('g', pal::ACCENT),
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
    let l = ((r * 30 + g * 59 + b * 11) / 100) * 55 / 100;
    (l << 16) | (l << 8) | l
}
