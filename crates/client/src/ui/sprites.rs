use protocol::CardRank;

use crate::ui::canvas::{darken, lighten, pal, Canvas, Rect};

/// Draw one of 8 hand-crafted 12x12 pixel-art character avatars scaled by `scale`.
pub fn draw_avatar(canvas: &mut Canvas, x: i32, y: i32, avatar_id: u8, scale: i32, dead: bool) {
    let idx = avatar_id % 8;
    let (grid, palette): (&[&str; 12], &[(char, u32)]) = match idx {
        // 0: Shiba Inu (柴犬)
        0 => (
            &[
                "..oo....oo..",
                ".oOOo..oOOo.",
                ".oOOOOOOOOo.",
                "oOOOOOOOOOOo",
                "oOOwOOOOwOOo",
                "oOOkOOOOOkOo",
                "oOOwwnnwwOOo",
                "oOwwwwwwwwOo",
                ".oOwwmmwwOo.",
                "..oOwwwwOo..",
                "...oooooo...",
                "............",
            ],
            &[
                ('o', 0x4A2611),
                ('O', 0xE89B42),
                ('w', 0xFAF0DC),
                ('k', 0x1A1317),
                ('n', 0x2B1D1B),
                ('m', 0xE86A73),
            ],
        ),
        // 1: Black Cat (黑猫)
        1 => (
            &[
                ".k........k.",
                ".kp......pk.",
                ".kkk....kkk.",
                ".kkkkkkkkkk.",
                "kkkkkkkkkkkk",
                "kkYYkkkkYYkk",
                "kkYkYkkYkYkk",
                "kkkkkppkkkkk",
                "kkwkkkkkkwkk",
                ".kkkkkkkkkk.",
                "..kkggggkk..",
                "............",
            ],
            &[
                ('k', 0x27222D),
                ('p', 0xE67E96),
                ('Y', 0xF5D042),
                ('w', 0x998EA3),
                ('g', 0xD93848),
            ],
        ),
        // 2: Tavern Skull (骷髅)
        2 => (
            &[
                "...wwwwww...",
                "..wWWWWWWw..",
                ".wWWWWWWWWw.",
                ".wWWkkWWkkw.",
                ".wWWkkWWkkw.",
                ".wWWWWkWWWw.",
                "..wWWWWWWw..",
                "..wWwGwWw...",
                "...wWWWWw...",
                "....wwww....",
                "............",
                "............",
            ],
            &[
                ('w', 0xC9BEA8),
                ('W', 0xF5ECD8),
                ('k', 0x171116),
                ('G', 0xF5C857),
            ],
        ),
        // 3: Pixel Knight (像素骑士)
        3 => (
            &[
                "....rrrr....",
                "...rrrrrr...",
                "..ssssssss..",
                ".sSSSSSSSSs.",
                ".sSkkkkkkSs.",
                ".sSkbSSbkSs.",
                ".sSSSSSSSSs.",
                ".sSSkSkSSSs.",
                "..sSSSSSSs..",
                "...ssssss...",
                "..rrrrrrrr..",
                "............",
            ],
            &[
                ('r', 0xD93848),
                ('s', 0x677285),
                ('S', 0xBAC6D9),
                ('k', 0x1A1D24),
                ('b', 0x5AD2FF),
            ],
        ),
        // 4: Chill Frog (青蛙)
        4 => (
            &[
                "..gg....gg..",
                ".gWWg..gWWg.",
                ".gWkg..gWkg.",
                ".gggggggggg.",
                "gGGGGGGGGGGg",
                "gGppppppppGg",
                "gGGkGGGGkGGg",
                "gGGGkkkkGGGg",
                ".gGGGGGGGGg.",
                "..gGyyyyGg..",
                "...gggggg...",
                "............",
            ],
            &[
                ('g', 0x216336),
                ('G', 0x4EC465),
                ('W', 0xFAF5E8),
                ('k', 0x18151A),
                ('p', 0xFF8C9E),
                ('y', 0xCBE88B),
            ],
        ),
        // 5: Cool Boss (墨镜大佬)
        5 => (
            &[
                "..hhhhhhhh..",
                ".hhhhhhhhhh.",
                ".hsssssssss.",
                ".sBBBBBBBBs.",
                ".sBkkBBkkBs.",
                ".sBBBBBBBBs.",
                ".ssssssssss.",
                "..ssmmmmss..",
                "..sssssscc..",
                "...ssssss...",
                "..dddddddd..",
                "............",
            ],
            &[
                ('h', 0x2B2129),
                ('s', 0xF0BE92),
                ('B', 0x14141C),
                ('k', 0x6EB5FF),
                ('m', 0x5C3629),
                ('c', 0xFF6B35),
                ('d', 0x3D2E4F),
            ],
        ),
        // 6: Sly Fox (狡猾狐狸)
        6 => (
            &[
                ".r........r.",
                ".rR......Rr.",
                ".rRRr..rRRr.",
                ".rRRRRRRRRr.",
                "rRRRRRRRRRRr",
                "rRRkRRRRkRRr",
                "rRwRRRRRRwRr",
                "rRwwwkkwwwRr",
                ".rRwwwwwwRr.",
                "..rRwwwwRr..",
                "...rrrrrr...",
                "............",
            ],
            &[
                ('r', 0x7A2717),
                ('R', 0xE6642E),
                ('w', 0xFAF0DC),
                ('k', 0x1A1317),
            ],
        ),
        // 7: Cute Ghost (小幽灵)
        _ => (
            &[
                "...cccccc...",
                "..cCCCCCCc..",
                ".cCCCCCCCCc.",
                ".cCCkCCkCCc.",
                ".cCCkCCkCCc.",
                ".cCpCCCCpCc.",
                ".cCCCCCCCCc.",
                ".cCCCCCCCCc.",
                ".cCCcCCcCCc.",
                ".cc..cc..cc.",
                "............",
                "............",
            ],
            &[
                ('c', 0x82B8D9),
                ('C', 0xE2F6FF),
                ('k', 0x1E2233),
                ('p', 0xFF9EB5),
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
        // Draw crisp crimson pixel X over eliminated player
        let size = 12 * scale;
        for i in 2..(size - 2) {
            canvas.fill_rect(x + i, y + i, scale, scale, pal::RED_BRIGHT);
            canvas.fill_rect(x + (size - 1 - i), y + i, scale, scale, pal::RED_BRIGHT);
        }
    }
}

/// Draw a flickering 3-frame pixel tavern candle for cozy atmosphere.
pub fn draw_candle(canvas: &mut Canvas, x: i32, y: i32, tick: u32) {
    let frame = (tick / 10) % 3;
    // Soft warm lantern aura
    let aura_r = if frame == 1 { 15 } else { 13 };
    canvas.fill_circle_alpha(x + 3, y + 3, aura_r, 0xFF9D2E, 18);
    canvas.fill_circle_alpha(x + 3, y + 3, aura_r - 5, 0xFFCC4D, 24);
    // Flame
    let fx = match frame {
        0 => 0,
        1 => 1,
        _ => -1,
    };
    canvas.fill_rect(x + 2 + fx, y, 2, 2, 0xFFF3B0);
    canvas.fill_rect(x + 1 + fx, y + 2, 4, 3, 0xFF9E2C);
    canvas.fill_rect(x + 2, y + 3, 2, 2, 0xFFF8D6);
    // Wax body + brass holder
    canvas.fill_rect(x + 1, y + 6, 4, 6, 0xE8DEC8);
    canvas.fill_rect(x + 1, y + 6, 1, 6, 0xFAF3E3);
    canvas.fill_rect(x, y + 12, 6, 2, pal::GOLD_MID);
}

/// Draw a refined pixel-art playing card face-up.
pub fn draw_card_face(
    canvas: &mut Canvas,
    r: Rect,
    rank: CardRank,
    selected: bool,
    highlight_status: Option<bool>, // Some(true)=valid green glow, Some(false)=liar red glow
) {
    // Drop shadow
    canvas.fill_rect_alpha(r.x + 2, r.y + 3, r.w, r.h, pal::SHADOW, 175);

    // Optional outer glow halo
    if selected {
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, pal::GOLD_BRIGHT);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, pal::GOLD_MID);
    } else if let Some(valid) = highlight_status {
        let glow = if valid { pal::GREEN_BRIGHT } else { pal::RED_BRIGHT };
        canvas.stroke_rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, glow);
        canvas.stroke_rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, darken(glow, 45));
    }

    // Card base (chamfered corners)
    let border = if selected { pal::GOLD_BRIGHT } else { pal::CARD_INK };
    canvas.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, pal::CARD_BG);
    // Subtle inner parchment frame
    canvas.stroke_rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, pal::CARD_SHADE);
    // Outer outline
    canvas.fill_rect(r.x + 1, r.y, r.w - 2, 1, border);
    canvas.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, border);
    canvas.fill_rect(r.x, r.y + 1, 1, r.h - 2, border);
    canvas.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, border);

    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2 + 2;

    // Corner pip + ornate center pixel emblem
    match rank {
        CardRank::Queen => {
            draw_mini_rank(canvas, r.x + 4, r.y + 4, 'Q', pal::PURPLE_MID);
            draw_pixel_crown(canvas, cx - 9, cy - 8, pal::PURPLE_MID, pal::GOLD_BRIGHT);
        }
        CardRank::King => {
            draw_mini_rank(canvas, r.x + 4, r.y + 4, 'K', pal::RED_MID);
            draw_pixel_king_crest(canvas, cx - 9, cy - 9, pal::RED_MID, pal::GOLD_BRIGHT);
        }
        CardRank::Ace => {
            draw_mini_rank(canvas, r.x + 4, r.y + 4, 'A', pal::CARD_INK);
            draw_pixel_spade(canvas, cx - 8, cy - 9, pal::CARD_INK, pal::GOLD_MID);
        }
        CardRank::Joker => {
            draw_mini_rank(canvas, r.x + 4, r.y + 4, '*', pal::GOLD_MID);
            draw_pixel_joker_hat(canvas, cx - 9, cy - 8);
        }
    }
}

/// Draw a pixel-art card back (burgundy + gold diamond weave).
pub fn draw_card_back(canvas: &mut Canvas, r: Rect) {
    canvas.fill_rect_alpha(r.x + 2, r.y + 2, r.w, r.h, pal::SHADOW, 165);
    canvas.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, pal::CARD_BACK);
    canvas.stroke_rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, pal::CARD_BACK_TRIM);

    // Intricate pixel diamond pattern inside
    for py in (r.y + 5)..(r.y + r.h - 5) {
        for px in (r.x + 5)..(r.x + r.w - 5) {
            if ((px - r.x) + (py - r.y)) % 6 == 0 || ((px - r.x) - (py - r.y)).rem_euclid(6) == 0 {
                canvas.set_px(px, py, 0x8F2B3E);
            }
        }
    }
    // Center gold diamond emblem
    let cx = r.x + r.w / 2;
    let cy = r.y + r.h / 2;
    for d in -4..=4i32 {
        let span = 4 - d.abs();
        canvas.fill_rect(cx - span, cy + d, span * 2 + 1, 1, pal::CARD_BACK_TRIM);
    }
    canvas.fill_rect(cx - 1, cy - 1, 3, 3, pal::CARD_BACK);

    // Crisp outer border
    canvas.fill_rect(r.x + 1, r.y, r.w - 2, 1, pal::CARD_INK);
    canvas.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, pal::CARD_INK);
    canvas.fill_rect(r.x, r.y + 1, 1, r.h - 2, pal::CARD_INK);
    canvas.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, pal::CARD_INK);
}

/// Draw an animated metallic pixel revolver cylinder!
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
    // Shadow
    canvas.fill_circle_alpha(cx + 2, cy + 3, outer_r, pal::SHADOW, 175);
    // Steel body
    canvas.fill_circle(cx, cy, outer_r, 0x525B6B);
    canvas.fill_circle(cx - 1, cy - 1, outer_r - 2, 0x6F7A8E);
    canvas.fill_circle(cx, cy, outer_r - 4, 0x5B6578);
    canvas.draw_circle_outline(cx, cy, outer_r, 0x1E222B);

    // Individual rotating chambers
    let n = chambers.max(4) as usize;
    let ring_r = 13.5f32;
    for i in 0..n {
        let theta = angle_rad + (i as f32) * std::f32::consts::TAU / (n as f32) - std::f32::consts::FRAC_PI_2;
        let hx = cx + (theta.cos() * ring_r).round() as i32;
        let hy = cy + (theta.sin() * ring_r).round() as i32;

        // Chamber recess
        canvas.fill_circle(hx, hy, 5, 0x1A1D24);
        if (i as u8) < fired {
            // Already pulled empty chamber (or lethal top chamber)
            if lethal_flash && i as u8 == fired - 1 {
                canvas.fill_circle(hx, hy, 4, pal::RED_BRIGHT);
                canvas.fill_circle(hx, hy, 2, pal::GOLD_BRIGHT);
            } else {
                canvas.fill_circle(hx, hy, 3, 0x2A2D36);
            }
        } else {
            // Unfired unknown chamber — mysterious metallic glint
            canvas.fill_circle(hx, hy, 3, 0xB8873D);
            canvas.set_px(hx - 1, hy - 1, pal::GOLD_BRIGHT);
        }
    }

    // Center axle pin
    canvas.fill_circle(cx, cy, 4, 0x252A34);
    canvas.fill_circle(cx, cy, 2, 0x9AA6BA);

    // Top hammer / firing pointer arrow
    canvas.fill_rect(cx - 2, cy - outer_r - 5, 5, 3, pal::RED_BRIGHT);
    canvas.fill_rect(cx - 1, cy - outer_r - 2, 3, 2, pal::RED_BRIGHT);
    canvas.set_px(cx, cy - outer_r, pal::GOLD_BRIGHT);
}

/// Draw tiny pixel crown icon (11x8).
pub fn draw_small_crown(canvas: &mut Canvas, x: i32, y: i32) {
    let rows = [
        "y...y...y",
        "yy.yyy.yy",
        "yyyyyyyyy",
        "yryyyyyry",
        "yyyyyyyyy",
        ".ddddddd.",
    ];
    for (ry, row) in rows.iter().enumerate() {
        for (rx, ch) in row.chars().enumerate() {
            let col = match ch {
                'y' => pal::GOLD_BRIGHT,
                'r' => pal::RED_BRIGHT,
                'd' => pal::GOLD_DARK,
                _ => continue,
            };
            canvas.set_px(x + rx as i32, y + ry as i32, col);
        }
    }
}

fn draw_mini_rank(canvas: &mut Canvas, x: i32, y: i32, ch: char, color: u32) {
    let pat: [&str; 7] = match ch {
        'Q' => [
            ".###.",
            "#...#",
            "#...#",
            "#...#",
            "#.#.#",
            "#..#.",
            ".##.#",
        ],
        'K' => [
            "#...#",
            "#..#.",
            "#.#..",
            "##...",
            "#.#..",
            "#..#.",
            "#...#",
        ],
        'A' => [
            "..#..",
            ".#.#.",
            "#...#",
            "#####",
            "#...#",
            "#...#",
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

fn draw_pixel_crown(canvas: &mut Canvas, x: i32, y: i32, gem: u32, gold: u32) {
    let art = [
        "..g.....g.....g..",
        "..g....ggg....g..",
        ".ggg..ggggg..ggg.",
        ".ggggggggggggggg.",
        ".ggPggggPggggPgg.",
        ".ggggggggggggggg.",
        "..dddddddddddddd.",
        "..gggggggggggggg.",
    ];
    for (ry, row) in art.iter().enumerate() {
        for (rx, c) in row.chars().enumerate() {
            let col = match c {
                'g' => gold,
                'P' => gem,
                'd' => pal::GOLD_DARK,
                _ => continue,
            };
            canvas.fill_rect(x + rx as i32, y + ry as i32 * 2, 1, 2, col);
        }
    }
}

fn draw_pixel_king_crest(canvas: &mut Canvas, x: i32, y: i32, red: u32, gold: u32) {
    let art = [
        "........g........",
        "......ggggg......",
        "........g........",
        "..g....ggg....g..",
        ".ggg..ggggg..ggg.",
        ".gRggggRggggRggg.",
        ".ggggggggggggggg.",
        "..RRRRRRRRRRRRR..",
        "...RRRRRRRRRRR...",
        "....dddddddddd...",
    ];
    for (ry, row) in art.iter().enumerate() {
        for (rx, c) in row.chars().enumerate() {
            let col = match c {
                'g' => gold,
                'R' => red,
                'd' => pal::RED_DARK,
                _ => continue,
            };
            canvas.fill_rect(x + rx as i32, y + ry as i32 * 2, 1, 2, col);
        }
    }
}

fn draw_pixel_spade(canvas: &mut Canvas, x: i32, y: i32, ink: u32, trim: u32) {
    let art = [
        ".......#.......",
        "......###......",
        ".....#####.....",
        "....#######....",
        "...####t####...",
        "..####ttt####..",
        ".######t######.",
        ".#############.",
        "..#####.#####..",
        "......###......",
        ".....#####.....",
    ];
    for (ry, row) in art.iter().enumerate() {
        for (rx, c) in row.chars().enumerate() {
            let col = match c {
                '#' => ink,
                't' => trim,
                _ => continue,
            };
            canvas.fill_rect(x + rx as i32, y + ry as i32 * 2, 1, 2, col);
        }
    }
}

fn draw_pixel_joker_hat(canvas: &mut Canvas, x: i32, y: i32) {
    let art = [
        "y.......y.......y",
        ".pp....rrr....bb.",
        "..ppp..rrr..bbb..",
        "...pppppppbbbb...",
        "....pprrrrrbb....",
        ".....ppppbbb.....",
        "....yyyyyyyyy....",
        "...yy..yyy..yy...",
    ];
    for (ry, row) in art.iter().enumerate() {
        for (rx, c) in row.chars().enumerate() {
            let col = match c {
                'y' => pal::GOLD_BRIGHT,
                'p' => pal::PURPLE_BRIGHT,
                'r' => pal::RED_BRIGHT,
                'b' => pal::BLUE_BRIGHT,
                _ => continue,
            };
            canvas.fill_rect(x + rx as i32, y + ry as i32 * 2, 1, 2, col);
        }
    }
}

fn to_grayscale_dim(c: u32) -> u32 {
    let r = (c >> 16) & 0xFF;
    let g = (c >> 8) & 0xFF;
    let b = c & 0xFF;
    let l = ((r * 30 + g * 59 + b * 11) / 100) * 65 / 100;
    let l = lighten(l, 0);
    (l << 16) | (l << 8) | l
}
