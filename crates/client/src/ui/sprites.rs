use protocol::CardRank;

use crate::ui::canvas::{bayer2, darken, pal, Canvas, Rect};

/// Draw one of 8 hand-crafted 12x12 outlined pixel-art portraits scaled by `scale`.
pub fn draw_avatar(canvas: &mut Canvas, x: i32, y: i32, avatar_id: u8, scale: i32, dead: bool) {
    let idx = avatar_id % 8;
    let (grid, palette): (&[&str; 12], &[(char, u32)]) = match idx {
        // 0: Shiba Inu (柴犬)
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
                ('k', 0x160E0C),
                ('O', 0xE2943B),
                ('w', 0xF5E7C8),
                ('n', 0x261714),
                ('m', 0xD95962),
            ],
        ),
        // 1: Black Cat (黑猫)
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
                ('k', 0x0B080A),
                ('C', 0x2C2733),
                ('p', 0xE07A8E),
                ('Y', 0xF5CE45),
                ('w', 0x998EA3),
                ('r', 0xC93038),
            ],
        ),
        // 2: Cabin Skull (林中骷髅 - Inscryption!)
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
                ('k', 0x100B0B),
                ('B', 0xC7B28E),
                ('W', 0xF2E5C9),
                ('w', 0x968265),
                ('G', 0xF2B949),
            ],
        ),
        // 3: Iron Knight (铁甲骑士)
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
                ('r', 0x8F1E25),
                ('R', 0xE03E42),
                ('s', 0x6B768A),
                ('S', 0xB8C5D9),
                ('k', 0x121318),
                ('b', 0x63D4FF),
            ],
        ),
        // 4: Swamp Frog (沼泽青蛙)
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
                ('k', 0x111A13),
                ('g', 0x2B703D),
                ('G', 0x56BD68),
                ('W', 0xF5EDD8),
                ('p', 0xE67E8D),
                ('y', 0xC7DE87),
            ],
        ),
        // 5: Shades Boss (墨镜大佬)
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
                ('k', 0x0F0B0D),
                ('h', 0x2E2329),
                ('s', 0xE8B584),
                ('B', 0x12131A),
                ('b', 0x6EB5FF),
                ('m', 0x543125),
                ('c', 0xFF7433),
                ('d', 0x3D2C4A),
            ],
        ),
        // 6: Forest Fox (林中狐狸)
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
                ('k', 0x1C0E0A),
                ('R', 0xDE622C),
                ('w', 0xF5E7C8),
            ],
        ),
        // 7: Cabin Spirit (幽灵)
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
                ('k', 0x161D29),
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
            canvas.fill_rect(x + i, y + i, scale, scale, pal::BLOOD_BRIGHT);
            canvas.fill_rect(x + (size - 1 - i), y + i, scale, scale, pal::BLOOD_BRIGHT);
        }
    }
}

/// Inscryption flickering tallow candle with melted wax drips and Bayer-dithered amber aura.
pub fn draw_candle(canvas: &mut Canvas, x: i32, y: i32, tick: u32) {
    let frame = (tick / 9) % 3;
    let aura_r = if frame == 1 { 18 } else { 15 };
    // Dithered warm amber lantern glow
    for dy in -aura_r..=aura_r {
        for dx in -aura_r..=aura_r {
            let d = ((dx * dx + dy * dy) as f32).sqrt() / aura_r as f32;
            if d < 1.0 && bayer2(x + dx, y + dy) > d * 0.85 {
                let col = if d < 0.45 { pal::AMBER_BRIGHT } else { pal::GOLD_MID };
                let alpha = if d < 0.45 { 40 } else { 22 };
                canvas.blend_px(x + 3 + dx, y + 3 + dy, col, alpha);
            }
        }
    }
    // Flame
    let fx = match frame {
        0 => 0,
        1 => 1,
        _ => -1,
    };
    canvas.fill_rect(x + 2 + fx, y, 2, 2, pal::WHITE);
    canvas.fill_rect(x + 1 + fx, y + 2, 4, 3, 0xFF9626);
    canvas.fill_rect(x + 2, y + 3, 2, 2, pal::AMBER_BRIGHT);
    canvas.set_px(x + 3, y + 5, pal::INK); // wick
    // Melted tallow wax + antique brass dish
    canvas.fill_rect(x + 1, y + 6, 4, 7, pal::PARCHMENT);
    canvas.fill_rect(x + 1, y + 6, 1, 7, pal::PARCHMENT_HI);
    canvas.fill_rect(x + 4, y + 7, 1, 3, pal::PARCHMENT_DARK);
    canvas.fill_rect(x, y + 13, 6, 2, pal::GOLD_MID);
    canvas.fill_rect(x + 1, y + 13, 2, 1, pal::AMBER_BRIGHT);
    canvas.fill_rect(x, y + 15, 6, 1, pal::INK);
}

/// Inscryption-style aged woodcut parchment playing card (`54 x 68` logical px).
pub fn draw_card_face(
    canvas: &mut Canvas,
    r: Rect,
    rank: CardRank,
    selected: bool,
    highlight_status: Option<bool>,
) {
    // Deep ink ground shadow
    canvas.fill_rect_alpha(r.x + 2, r.y + 3, r.w, r.h, pal::INK, 195);

    // Optional outer glow aura
    if selected {
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, pal::AMBER_BRIGHT);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, pal::GOLD_MID);
    } else if let Some(valid) = highlight_status {
        let glow = if valid { pal::MOSS_BRIGHT } else { pal::BLOOD_BRIGHT };
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, glow);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, darken(glow, 55));
    }

    // Aged parchment body with subtle weathered bottom shading
    for py in (r.y + 1)..(r.y + r.h - 1) {
        let t = (py - r.y) as f32 / r.h as f32;
        for px in (r.x + 1)..(r.x + r.w - 1) {
            let edge = px <= r.x + 2 || px >= r.x + r.w - 3 || py >= r.y + r.h - 4;
            let col = if py == r.y + 1 || px == r.x + 1 {
                pal::PARCHMENT_HI
            } else if edge {
                pal::PARCHMENT_MID
            } else if t > 0.72 + bayer2(px, py) * 0.18 {
                pal::PARCHMENT_MID
            } else {
                pal::PARCHMENT
            };
            canvas.set_px(px, py, col);
        }
    }

    // Inner woodcut ink border with tiny notched corners
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::PARCHMENT_DARK);
    canvas.set_px(r.x + 3, r.y + 3, pal::CARD_INK);
    canvas.set_px(r.x + r.w - 4, r.y + 3, pal::CARD_INK);
    canvas.set_px(r.x + 3, r.y + r.h - 4, pal::CARD_INK);
    canvas.set_px(r.x + r.w - 4, r.y + r.h - 4, pal::CARD_INK);

    // Outer pitch-ink notched outline
    let border = if selected { pal::AMBER_BRIGHT } else { pal::CARD_INK };
    canvas.fill_rect(r.x + 1, r.y, r.w - 2, 1, border);
    canvas.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, border);
    canvas.fill_rect(r.x, r.y + 1, 1, r.h - 2, border);
    canvas.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, border);

    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;

    match rank {
        CardRank::Queen => {
            draw_card_rank_pip(canvas, r.x + 5, r.y + 5, 'Q', pal::ROYAL_PURPLE);
            draw_card_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, 'Q', pal::ROYAL_PURPLE);
            draw_woodcut_queen(canvas, cx - 10, cy - 9);
        }
        CardRank::King => {
            draw_card_rank_pip(canvas, r.x + 5, r.y + 5, 'K', pal::BLOOD_MID);
            draw_card_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, 'K', pal::BLOOD_MID);
            draw_woodcut_king(canvas, cx - 10, cy - 10);
        }
        CardRank::Ace => {
            draw_card_rank_pip(canvas, r.x + 5, r.y + 5, 'A', pal::CARD_INK);
            draw_card_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, 'A', pal::CARD_INK);
            draw_woodcut_ace(canvas, cx - 9, cy - 11);
        }
        CardRank::Joker => {
            draw_card_rank_pip(canvas, r.x + 5, r.y + 5, '*', pal::BLOOD_MID);
            draw_card_rank_pip(canvas, r.x + r.w - 11, r.y + r.h - 13, '*', pal::BLOOD_MID);
            draw_woodcut_joker(canvas, cx - 10, cy - 10);
        }
    }
}

/// Inscryption dark crimson-oak woodcut card back with golden sigil filigree & blood wax seal.
pub fn draw_card_back(canvas: &mut Canvas, r: Rect) {
    canvas.fill_rect_alpha(r.x + 2, r.y + 3, r.w, r.h, pal::INK, 190);
    canvas.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, pal::CARD_BACK);
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::GOLD_MID);
    canvas.stroke_rect(r.x + 5, r.y + 5, r.w - 10, r.h - 10, pal::GOLD_DARK);

    // Woodcut diamond cross-hatching
    for py in (r.y + 6)..(r.y + r.h - 6) {
        for px in (r.x + 6)..(r.x + r.w - 6) {
            if ((px - r.x) + (py - r.y)) % 6 == 0 || ((px - r.x) - (py - r.y)).rem_euclid(6) == 0 {
                canvas.set_px(px, py, pal::CARD_BACK_HI);
            }
        }
    }

    // Center golden ritual diamond & crimson eye
    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;
    for d in -7..=7i32 {
        let span = 7 - d.abs();
        canvas.fill_rect(cx - span, cy + d, span * 2 + 1, 1, pal::CARD_INK);
    }
    for d in -5..=5i32 {
        let span = 5 - d.abs();
        canvas.fill_rect(cx - span, cy + d, span * 2 + 1, 1, pal::GOLD_BRIGHT);
    }
    for d in -3..=3i32 {
        let span = 3 - d.abs();
        canvas.fill_rect(cx - span, cy + d, span * 2 + 1, 1, pal::BLOOD_MID);
    }
    canvas.fill_rect(cx - 1, cy - 1, 3, 3, pal::AMBER_BRIGHT);
    canvas.set_px(cx, cy, pal::CARD_INK);

    canvas.fill_rect(r.x + 1, r.y, r.w - 2, 1, pal::INK);
    canvas.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, pal::INK);
    canvas.fill_rect(r.x, r.y + 1, 1, r.h - 2, pal::INK);
    canvas.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, pal::INK);
}

/// Heavy forged-iron pixel revolver cylinder with metallic bevel shading & brass primers.
pub fn draw_revolver_cylinder(
    canvas: &mut Canvas,
    cx: i32,
    cy: i32,
    chambers: u8,
    fired: u8,
    angle_rad: f32,
    lethal_flash: bool,
) {
    let outer_r = 25;
    // Deep shadow
    canvas.fill_circle_alpha(cx + 2, cy + 3, outer_r, pal::INK, 200);
    // Dark forged steel base
    canvas.fill_circle(cx, cy, outer_r, 0x353C4A);
    // Top-left metallic highlight crescent
    canvas.fill_circle(cx - 2, cy - 2, outer_r - 2, 0x626E82);
    canvas.fill_circle(cx, cy, outer_r - 3, 0x4A5466);
    // Subtle dithered metallic sheen
    for dy in -(outer_r - 4)..=(outer_r - 4) {
        for dx in -(outer_r - 4)..=(outer_r - 4) {
            if dx * dx + dy * dy <= (outer_r - 4) * (outer_r - 4) {
                if dx + dy < -6 && bayer2(cx + dx, cy + dy) < 0.6 {
                    canvas.set_px(cx + dx, cy + dy, 0x7A879C);
                } else if dx + dy > 10 && bayer2(cx + dx, cy + dy) > 0.3 {
                    canvas.set_px(cx + dx, cy + dy, 0x2F3542);
                }
            }
        }
    }
    canvas.draw_circle_outline(cx, cy, outer_r, pal::INK);

    let n = chambers.max(4) as usize;
    let ring_r = 14.0f32;
    for i in 0..n {
        let theta =
            angle_rad + (i as f32) * std::f32::consts::TAU / (n as f32) - std::f32::consts::FRAC_PI_2;
        let hx = cx + (theta.cos() * ring_r).round() as i32;
        let hy = cy + (theta.sin() * ring_r).round() as i32;

        // Carved chamber bevel
        canvas.fill_circle(hx, hy, 6, 0x161920);
        canvas.set_px(hx + 4, hy + 4, 0x7E8BA0);
        if (i as u8) < fired {
            if lethal_flash && i as u8 == fired - 1 {
                canvas.fill_circle(hx, hy, 5, pal::BLOOD_BRIGHT);
                canvas.fill_circle(hx, hy, 2, pal::AMBER_BRIGHT);
            } else {
                // Scorched empty hole
                canvas.fill_circle(hx, hy, 4, 0x1F222B);
            }
        } else {
            // Unfired brass cartridge primer
            canvas.fill_circle(hx, hy, 4, pal::GOLD_MID);
            canvas.fill_circle(hx, hy, 2, pal::GOLD_BRIGHT);
            canvas.set_px(hx - 1, hy - 1, pal::WHITE);
        }
    }

    // Center axle bolt
    canvas.fill_circle(cx, cy, 5, pal::INK);
    canvas.fill_circle(cx, cy, 3, 0x8C99B0);
    canvas.set_px(cx - 1, cy - 1, pal::WHITE);

    // Blood-red iron firing hammer notch at 12 o'clock
    canvas.fill_rect(cx - 4, cy - outer_r - 6, 9, 4, pal::INK);
    canvas.fill_rect(cx - 3, cy - outer_r - 5, 7, 2, pal::BLOOD_BRIGHT);
    canvas.fill_rect(cx - 2, cy - outer_r - 3, 5, 2, pal::BLOOD_MID);
    canvas.fill_rect(cx - 1, cy - outer_r - 1, 3, 2, pal::AMBER_BRIGHT);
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
                'y' => pal::GOLD_BRIGHT,
                'r' => pal::BLOOD_BRIGHT,
                _ => continue,
            };
            canvas.set_px(x + rx as i32, y + ry as i32, col);
        }
    }
}

fn draw_card_rank_pip(canvas: &mut Canvas, x: i32, y: i32, ch: char, color: u32) {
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

fn draw_woodcut_queen(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "...k.....k.....k...",
        "..kGk...kGk...kGk..",
        "..kGk..kGGWk..kGk..",
        ".kGGWk.kGGgk.kGGWk.",
        ".kGGGgkGGGGgkGGGGk.",
        ".kGGPPGGGGPPGGPPGk.",
        ".kGGGGGGGGGGGGGGgk.",
        "..kddddddddddddddk.",
        "..kGGGGGGGGGGGGGGk.",
        "...kkkkkkkkkkkkkk..",
    ];
    draw_2px_tall_art(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('G', pal::GOLD_BRIGHT),
        ('W', pal::AMBER_BRIGHT),
        ('g', pal::GOLD_MID),
        ('d', pal::GOLD_DARK),
        ('P', pal::ROYAL_PURPLE),
    ]);
}

fn draw_woodcut_king(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "........kkk........",
        ".......kGWgk.......",
        ".....kkkGGGkkk.....",
        "......kkGGGkk......",
        "..kk...kGGGk...kk..",
        ".kGGk.kGGGGGk.kGGk.",
        ".kGRGkGGRRRGGkGRGk.",
        ".kGGGGGGGGGGGGGGgk.",
        "..kRRRRRRRRRRRRRk..",
        "..kdddddddddddddk..",
        "...kkkkkkkkkkkkk...",
    ];
    draw_2px_tall_art(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('G', pal::GOLD_BRIGHT),
        ('W', pal::AMBER_BRIGHT),
        ('g', pal::GOLD_MID),
        ('R', pal::BLOOD_MID),
        ('d', pal::BLOOD_DARK),
    ]);
}

fn draw_woodcut_ace(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "........k........",
        ".......kkk.......",
        "......kccck......",
        ".....kccccck.....",
        "....kccRRRcck....",
        "...kccRGGGRcck...",
        "..kcccRGkGRccck..",
        "..kccccRRRcccck..",
        "...kcccckcccck...",
        "....kkk.k.kkk....",
        ".......kkk.......",
        "......kGGgk......",
        ".....kkkkkkk.....",
    ];
    draw_2px_tall_art(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('c', 0x33241F),
        ('R', pal::BLOOD_MID),
        ('G', pal::GOLD_BRIGHT),
        ('g', pal::GOLD_MID),
    ]);
}

fn draw_woodcut_joker(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "kk...............kk",
        "kGk.kkk.....kkk.kGk",
        ".kkPppk.kkk.krrRkk.",
        "..kPPpkRRRRRkrrRk..",
        "...kPPkRRrRRkRRk...",
        "....kkkkkkkkkkk....",
        "...kWWWWWWWWWWWk...",
        "...kWWkGkWkGkWWk...",
        "...kWWWWkWWWWWWk...",
        "....kWkkkkkkkWk....",
        ".....kkkkkkkkk.....",
    ];
    draw_2px_tall_art(canvas, x, y, &art, &[
        ('k', pal::CARD_INK),
        ('G', pal::GOLD_BRIGHT),
        ('P', pal::ROYAL_PURPLE),
        ('p', 0xB875D9),
        ('R', pal::BLOOD_MID),
        ('r', pal::BLOOD_BRIGHT),
        ('W', pal::PARCHMENT_HI),
    ]);
}

fn draw_2px_tall_art(
    canvas: &mut Canvas,
    x: i32,
    y: i32,
    art: &[&str],
    palette: &[(char, u32)],
) {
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
