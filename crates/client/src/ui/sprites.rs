use protocol::CardRank;

use crate::ui::canvas::{pal, Canvas, Rect};
use crate::ui::font::UiFont;

/// Native 2x scaled pixel playing card dimensions (48x68 pixel grid -> 96x136 physical px!).
pub const CARD_TEX_W: usize = 48;
pub const CARD_TEX_H: usize = 68;
pub const CARD_W: usize = 96;
pub const CARD_H: usize = 136;

#[derive(Clone, Copy)]
pub enum IconKind {
    Scroll,
    Trophy,
    SoundOn,
    SoundOff,
    Mask,
    Restart,
}

/// Pre-rendered hand-crafted 48x68 Hi-Bit pixel playing card sprites (0xAARRGGBB).
pub struct CardAtlas {
    pub queen: Vec<u32>,
    pub king: Vec<u32>,
    pub ace: Vec<u32>,
    pub joker: Vec<u32>,
    pub back: Vec<u32>,
}

impl CardAtlas {
    pub fn build(_font: &UiFont) -> Self {
        Self {
            queen: render_pixel_card_face(CardRank::Queen),
            king: render_pixel_card_face(CardRank::King),
            ace: render_pixel_card_face(CardRank::Ace),
            joker: render_pixel_card_face(CardRank::Joker),
            back: render_pixel_card_back(),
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

/// Draw a tilted/scaled Hi-Bit pixel playing card with stepped pixel drop shadow,
/// optional antique-gold selection frame, jade target pip, and diagonal pixel glint!
pub fn draw_fanned_card(
    canvas: &mut Canvas,
    atlas: &CardAtlas,
    rank: Option<CardRank>,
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
    let w = (CARD_W as f32 * scale_x.abs()).round() as i32;
    let h = (CARD_H as f32 * scale_y).round() as i32;
    let sh_x = (cx - w as f32 * 0.5) as i32 + 2;
    let sh_y = (cy - h as f32 * 0.5 + 7.0 + elevation * 0.45) as i32;
    canvas.fill_rect_alpha(sh_x, sh_y, w, h, pal::SHADOW, if elevation > 4.0 { 110 } else { 155 });

    // Optional outer glow aura (selected gold, or reveal jade/crimson)
    if selected {
        let cr = Rect::new((cx - w as f32 * 0.5) as i32, (cy - h as f32 * 0.5) as i32, w, h);
        canvas.fill_rect_alpha(cr.x - 4, cr.y - 4, cr.w + 8, cr.h + 8, pal::GOLD, 55);
    } else if let Some(ok) = verdict {
        let cr = Rect::new((cx - w as f32 * 0.5) as i32, (cy - h as f32 * 0.5) as i32, w, h);
        let col = if ok { pal::JADE_HI } else { pal::CRIMSON_HI };
        canvas.fill_rect_alpha(cr.x - 4, cr.y - 4, cr.w + 8, cr.h + 8, col, 75);
    }

    let tex = match rank {
        Some(r) => atlas.face(r),
        None => &atlas.back,
    };
    canvas.blit_rotated_nearest(
        tex,
        CARD_TEX_W,
        CARD_TEX_H,
        cx,
        cy,
        angle_rad,
        scale_x * 2.0,
        scale_y * 2.0,
    );

    if angle_rad.abs() < 0.05 && scale_x > 0.7 {
        let cr = Rect::new((cx - w as f32 * 0.5) as i32, (cy - h as f32 * 0.5) as i32, w, h);
        if selected {
            canvas.stroke_rect(Rect::new(cr.x - 2, cr.y - 2, cr.w + 4, cr.h + 4), 2, pal::GOLD_HI, 255);
        } else if let Some(ok) = verdict {
            let col = if ok { pal::JADE_HI } else { pal::CRIMSON_HI };
            canvas.stroke_rect(Rect::new(cr.x - 2, cr.y - 2, cr.w + 4, cr.h + 4), 2, col, 255);
        }
        // Stepped diagonal pixel light glint sweep
        if let Some(gp) = glint_progress {
            let band = gp * ((w + h) as f32 + 36.0) - 18.0;
            let mut py = cr.y + 4;
            while py < cr.y + cr.h - 4 {
                let mut px = cr.x + 4;
                while px < cr.x + cr.w - 4 {
                    let d = ((px - cr.x) + (py - cr.y)) as f32 - band;
                    if d.abs() < 10.0 {
                        canvas.fill_rect_alpha(px, py, 2, 2, pal::WHITE, 95);
                    }
                    px += 2;
                }
                py += 2;
            }
        }
        // Crisp jade target-match square gem pip in top-right
        if target_match && rank.is_some() {
            let px = cr.x + cr.w - 16;
            let py = cr.y + 8;
            canvas.fill_rect(px, py, 10, 10, 0x0E2B1C);
            canvas.fill_rect(px + 2, py + 2, 6, 6, pal::JADE_HI);
        }
    } else if target_match && rank.is_some() {
        let lx = CARD_W as f32 * 0.5 - 12.0;
        let ly = -(CARD_H as f32 * 0.5 - 12.0);
        let rx = (cx + (lx * angle_rad.cos() - ly * angle_rad.sin()) * scale_x) as i32;
        let ry = (cy + (lx * angle_rad.sin() + ly * angle_rad.cos()) * scale_y) as i32;
        canvas.fill_rect(rx - 5, ry - 5, 10, 10, 0x0E2B1C);
        canvas.fill_rect(rx - 3, ry - 3, 6, 6, pal::JADE_HI);
    }
}

/// Hand-crafted Hi-Bit Pixel Revolver Cylinder (crisp 2px pixel blocks!) with machined interior flutes,
/// brass cartridges, animated cocking pixel hammer, 8-ray BANG! muzzle blast star, & dry-fire CLICK spark!
#[allow(clippy::too_many_arguments)]
pub fn draw_pixel_revolver(
    canvas: &mut Canvas,
    cx: i32,
    cy: i32,
    radius_px: i32, // in 2px pixel units (e.g. 16 = 64px diameter, 24 = 96px diameter)
    chambers: u8,
    fired: u8,
    angle_rad: f32,
    hammer_cock: f32,  // 0.0 resting .. 1.0 cocked up!
    muzzle_flash: f32, // 0.0 none .. 1.0 blazing 8-ray pixel star!
    dry_spark: f32,    // 0.0 none .. 1.0 golden dry-fire spark + jade relief wave!
) {
    let s = 2; // crisp 2x2 pixel grid
    let r = radius_px as f32;
    let n = chambers.max(4) as usize;

    // Tension pixel aura behind cylinder
    let tension = fired as f32 / (n as f32);
    if muzzle_flash > 0.02 || tension >= 0.5 {
        let aura = if muzzle_flash > 0.02 { pal::CRIMSON_HI } else { pal::GOLD };
        let a = if muzzle_flash > 0.02 { 90 } else { 42 };
        let r_out = radius_px + 4;
        for dy in -r_out..=r_out {
            for dx in -r_out..=r_out {
                let d = ((dx * dx + dy * dy) as f32).sqrt();
                if d < r + 4.0 && d > r - 1.0 && ((dx + dy) & 1) == 0 {
                    canvas.fill_rect_alpha(cx + dx * s, cy + dy * s, s, s, aura, a);
                }
            }
        }
    }

    // Cast pixel shadow
    for dy in -radius_px..=(radius_px + 2) {
        for dx in -radius_px..=(radius_px + 2) {
            let d = (((dx - 1) * (dx - 1) + (dy - 2) * (dy - 2)) as f32).sqrt();
            if d <= r + 0.8 {
                canvas.fill_rect_alpha(cx + dx * s, cy + dy * s, s, s, pal::SHADOW, 175);
            }
        }
    }

    // 4-tone Bayer-dithered gunmetal steel cylinder with machined interior flutes
    for dy in -radius_px..=radius_px {
        for dx in -radius_px..=radius_px {
            let d = ((dx * dx + dy * dy) as f32).sqrt();
            if d > r {
                continue;
            }
            let col = if d > r - 1.3 {
                0x0A0C12
            } else {
                let mut in_flute = false;
                for i in 0..n {
                    let ft = angle_rad + (i as f32 + 0.5) * (std::f32::consts::TAU / n as f32)
                        - std::f32::consts::FRAC_PI_2;
                    let fx = ft.cos() * (r * 0.86);
                    let fy = ft.sin() * (r * 0.86);
                    if ((dx as f32 - fx).hypot(dy as f32 - fy)) < r * 0.12 {
                        in_flute = true;
                        break;
                    }
                }
                if in_flute {
                    0x181C26
                } else {
                    let light = (-(dx as f32) * 0.55 - (dy as f32) * 0.72) / r;
                    let dither = (((dx + dy) & 1) as f32) * 0.12;
                    let v = light + dither;
                    if d > r - 2.4 && light > 0.1 {
                        0x9EAAC2
                    } else if v > 0.35 {
                        0x6A758C
                    } else if v > -0.1 {
                        0x434C5E
                    } else {
                        0x252B38
                    }
                }
            };
            canvas.fill_rect(cx + dx * s, cy + dy * s, s, s, col);
        }
    }

    // Rotating Chambers
    let ring_r = r * 0.56;
    let hole_r = (r * 0.22).round().max(3.5) as i32;
    for i in 0..n {
        let th = angle_rad + (i as f32) * (std::f32::consts::TAU / n as f32) - std::f32::consts::FRAC_PI_2;
        let hx = (th.cos() * ring_r).round() as i32;
        let hy = (th.sin() * ring_r).round() as i32;
        let spent = (i as u8) < fired;
        let blazing = muzzle_flash > 0.02 && (i as u8) == fired.saturating_sub(1);

        for dy in -(hole_r + 1)..=(hole_r + 1) {
            for dx in -(hole_r + 1)..=(hole_r + 1) {
                let d = ((dx * dx + dy * dy) as f32).sqrt();
                if d > hole_r as f32 + 0.8 {
                    continue;
                }
                let col = if d > hole_r as f32 {
                    if dx + dy > 0 { 0x7D89A1 } else { 0x0B0D13 }
                } else if blazing {
                    if d < hole_r as f32 * 0.45 {
                        pal::WHITE
                    } else if d < hole_r as f32 * 0.75 {
                        pal::GOLD_HI
                    } else {
                        pal::CRIMSON_HI
                    }
                } else if spent {
                    if d < hole_r as f32 - 1.0 { 0x0E1118 } else { 0x262C3A }
                } else if d < hole_r as f32 * 0.42 {
                    0xC99B44
                } else if dx < 0 && dy < 0 {
                    pal::GOLD_HI
                } else {
                    0xD9A441
                };
                canvas.fill_rect(cx + (hx + dx) * s, cy + (hy + dy) * s, s, s, col);
            }
        }
        if !spent {
            canvas.fill_rect(cx + (hx - 1) * s, cy + (hy - 1) * s, s, s, pal::WHITE);
        }
    }

    // Center Pixel Ratchet Axle
    let pin_r = (r * 0.17).round().max(2.5) as i32;
    for dy in -(pin_r + 1)..=(pin_r + 1) {
        for dx in -(pin_r + 1)..=(pin_r + 1) {
            let d = ((dx * dx + dy * dy) as f32).sqrt();
            if d > pin_r as f32 + 0.8 {
                continue;
            }
            let col = if d > pin_r as f32 {
                0x0B0D13
            } else if dx < 0 && dy < 0 {
                0xD2DCEB
            } else {
                0x6A758C
            };
            canvas.fill_rect(cx + dx * s, cy + dy * s, s, s, col);
        }
    }

    // Animated Top Pixel Hammer & Crimson Sight Notch at 12 o'clock
    let cock_shift = (hammer_cock.clamp(0.0, 1.0) * 5.0).round() as i32;
    let hy_top = -radius_px - 7 - cock_shift;
    canvas.fill_rect(cx - 4 * s, cy + (hy_top - 1) * s, 9 * s, 6 * s, pal::INK);
    canvas.fill_rect(
        cx - 3 * s,
        cy + hy_top * s,
        7 * s,
        4 * s,
        if hammer_cock > 0.3 { pal::CRIMSON_HI } else { pal::CRIMSON },
    );
    canvas.fill_rect(cx - 2 * s, cy + hy_top * s, 5 * s, s, pal::GOLD_HI);
    canvas.fill_rect(cx - s, cy + (-radius_px - 2) * s, 3 * s, 2 * s, pal::GOLD_HI);
    canvas.fill_rect(cx, cy + (-radius_px - 1) * s, s, 2 * s, pal::CRIMSON_HI);

    // Dry-fire golden pixel spark + expanding jade relief ring!
    if dry_spark > 0.02 {
        let sy = -radius_px + 2;
        let spread = ((1.0 - dry_spark) * 14.0 + 3.0).round() as i32;
        canvas.draw_pixel_ring(
            cx as f32,
            cy as f32,
            (r + (1.0 - dry_spark) * 15.0) * s as f32,
            pal::JADE_HI,
            (dry_spark * 210.0) as u8,
        );
        canvas.fill_rect(cx - 2 * s, cy + (sy - 2) * s, 4 * s, 4 * s, pal::WHITE);
        for (dx, dy) in [(-spread, -2), (spread, -2), (-spread + 2, -spread), (spread - 2, -spread), (0, -spread - 3)] {
            canvas.fill_rect(cx + dx * s, cy + (sy + dy) * s, 2 * s, 2 * s, pal::GOLD_HI);
        }
    }

    // 8-Ray Cinema Pixel Muzzle Blast Star + Shock Ring (on BANG!)
    if muzzle_flash > 0.02 {
        let sy = -(r * 0.54).round() as i32;
        let rad = (muzzle_flash * 30.0 + 6.0).round() as i32;
        canvas.draw_pixel_ring(
            cx as f32,
            cy as f32,
            (r + (1.0 - muzzle_flash) * 18.0) * s as f32,
            pal::CRIMSON_HI,
            (muzzle_flash * 220.0) as u8,
        );
        let rays: [(f32, f32); 8] = [
            (0.0, -1.0), (0.0, 1.0), (-1.0, 0.0), (1.0, 0.0),
            (-0.72, -0.72), (0.72, -0.72), (-0.72, 0.72), (0.72, 0.72),
        ];
        for (idx, &(rx, ry)) in rays.iter().enumerate() {
            let len = if idx < 4 { rad } else { (rad as f32 * 0.75) as i32 };
            for k in 0..len {
                let px = cx + (rx * k as f32).round() as i32 * s;
                let py = cy + (sy + (ry * k as f32).round() as i32) * s;
                let col = if (k as f32) < len as f32 * 0.38 {
                    pal::WHITE
                } else if (k as f32) < len as f32 * 0.72 {
                    pal::GOLD_HI
                } else {
                    pal::CRIMSON_HI
                };
                let thick = if (k as f32) < len as f32 * 0.45 { 3 * s } else { 2 * s };
                canvas.fill_rect(px - thick / 2, py - thick / 2, thick, thick, col);
            }
        }
        canvas.fill_rect(cx - 4 * s, cy + (sy - 4) * s, 8 * s, 8 * s, pal::WHITE);
    }
}

/// 32x32 Hand-crafted Pixel Crimson Wax Seal (`Q` / `K` / `A`) scaled 2x -> 64x64!
pub fn draw_pixel_wax_seal(canvas: &mut Canvas, cx: i32, cy: i32, rank: CardRank) {
    let s = 2;
    // Drop shadow
    for y in -14..=14 {
        for x in -14..=14 {
            if ((x * x + y * y) as f32).sqrt() <= 13.5 {
                canvas.fill_rect_alpha(cx + (x + 1) * s, cy + (y + 3) * s, s, s, pal::SHADOW, 175);
            }
        }
    }
    for y in -15..=15 {
        for x in -15..=15 {
            let dx = x as f32;
            let dy = y as f32;
            let d = dx.hypot(dy);
            let ang = dy.atan2(dx);
            let edge = 13.2 + (ang * 7.0 + 0.5).sin() * 1.4;
            if d > edge {
                continue;
            }
            let col = if d > edge - 1.3 {
                0x380C12
            } else if d > 9.5 {
                if dx + dy < 0.0 { pal::CRIMSON } else { 0x961E2A }
            } else if d > 8.4 {
                0x521118
            } else {
                0x7D1924
            };
            canvas.fill_rect(cx + x * s, cy + y * s, s, s, col);
        }
    }
    let ch = match rank {
        CardRank::Queen => 'Q',
        CardRank::King => 'K',
        CardRank::Ace => 'A',
        CardRank::Joker => 'J',
    };
    draw_pix_char(canvas, ch, cx - 5 * s + 2, cy - 6 * s + 2, 0x3D0C12, s * 2);
    draw_pix_char(canvas, ch, cx - 5 * s, cy - 6 * s, pal::GOLD_HI, s * 2);
}

/// Crisp 16x16 Custom Pixel Icon Renderer!
pub fn draw_pixel_icon(canvas: &mut Canvas, x: i32, y: i32, icon: IconKind) {
    let (grid, palette): (&[&str; 16], &[(char, u32)]) = match icon {
        IconKind::Scroll => (
            &[
                "....kkkkkkkk....",
                "...kggggggggk...",
                "..kgppppppppgk..",
                "..kppppppppppk..",
                "...kplllllppk...",
                "...kppppppppk...",
                "...kplllllppk...",
                "...kppppppppk...",
                "...kplllppppk...",
                "...kppppppppk...",
                "...kssssssssk...",
                "..kgssssssssgk..",
                "...kggggggggk...",
                "....kkkkkkkk....",
                "................",
                "................",
            ],
            &[('k', 0x0B090C), ('g', pal::GOLD), ('p', pal::IVORY), ('s', 0xC8B08A), ('l', 0x6B5642)],
        ),
        IconKind::Trophy => (
            &[
                "................",
                "...kkkkkkkkkk...",
                "..kgyyyyyyyygk..",
                ".kgkggggggggkgk.",
                ".kgkgyggggggkgk.",
                "..kkggggggggkk..",
                "...kggddddggk...",
                "....kggggggk....",
                ".....kkggkk.....",
                "......kggk......",
                ".....kggggk.....",
                "....kdddddk.....",
                "...kgggggggk....",
                "...kkkkkkkkk....",
                "................",
                "................",
            ],
            &[('k', 0x0B090C), ('y', pal::GOLD_HI), ('g', pal::GOLD), ('d', pal::GOLD_DIM)],
        ),
        IconKind::SoundOn => (
            &[
                "................",
                ".......kk.......",
                "......kwk...j...",
                ".....kwwk....j..",
                "..kkkwwwk..j..j.",
                ".kwwwwwwk...j.j.",
                ".kwwwwwwk...j.j.",
                ".kwwwwwwk...j.j.",
                ".kwwwwwwk...j.j.",
                "..kkkwwwk..j..j.",
                ".....kwwk....j..",
                "......kwk...j...",
                ".......kk.......",
                "................",
                "................",
                "................",
            ],
            &[('k', 0x0B090C), ('w', pal::TEXT), ('j', pal::JADE_HI)],
        ),
        IconKind::SoundOff => (
            &[
                "................",
                ".......kk.......",
                "......kwk.......",
                ".....kwwk.......",
                "..kkkwwwk.r...r.",
                ".kwwwwwwk..r.r..",
                ".kwwwwwwk...r...",
                ".kwwwwwwk..r.r..",
                ".kwwwwwwk.r...r.",
                "..kkkwwwk.......",
                ".....kwwk.......",
                "......kwk.......",
                ".......kk.......",
                "................",
                "................",
                "................",
            ],
            &[('k', 0x0B090C), ('w', 0x8F847D), ('r', pal::CRIMSON_HI)],
        ),
        IconKind::Mask => (
            &[
                "................",
                "..g....gg....g..",
                "..pk..pkkrr..rk.",
                "...ppkpwwrkrr...",
                "....kpwwwwrk....",
                "...kwwwwwwwwk...",
                "...kwkwwwwkwk...",
                "...kwgwwwwgwk...",
                "....kwwwwwwk....",
                "....kwrrrrwk....",
                ".....kwwwwk.....",
                "......kwwk......",
                ".......kk.......",
                "................",
                "................",
                "................",
            ],
            &[('k', 0x0B090C), ('w', pal::IVORY_HI), ('p', pal::PLUM), ('r', pal::CRIMSON), ('g', pal::GOLD)],
        ),
        IconKind::Restart => (
            &[
                "................",
                "................",
                ".....wwwwww.....",
                "...ww......ww...",
                "..w..........g..",
                "..w.........ggg.",
                "..w..........g..",
                "..w.............",
                "..w..........w..",
                "..w..........w..",
                "...ww......ww...",
                ".....wwwwww.....",
                "................",
                "................",
                "................",
                "................",
            ],
            &[('w', pal::IVORY_HI), ('g', pal::GOLD_HI)],
        ),
    };
    draw_grid(canvas, grid, palette, x, y, 1);
}

/// Crisp Hi-Bit Pixel Avatar Box (14x14 shaded character inside stepped pixel frame!).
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
    let bg = if dead { 0x110E13 } else { pal::SURFACE_2 };
    let border = active_ring.unwrap_or(pal::RIM);
    canvas.fill_rect(r.x, r.y, r.w, r.h, bg);
    canvas.fill_rect_alpha(r.x + 2, r.y + 2, r.w - 4, 2, pal::WHITE, 22);
    canvas.stroke_rect(r, 2, border, 255);

    let scale = (size / 16).max(2);
    let spr_size = 14 * scale;
    draw_avatar_sprite(canvas, cx - spr_size / 2, cy - spr_size / 2 + 1, avatar_id, scale, dead);
}

/// 8 Shaded 14x14 Hi-Bit Pixel Tavern Personas!
pub fn draw_avatar_sprite(canvas: &mut Canvas, x: i32, y: i32, avatar_id: u8, scale: i32, dead: bool) {
    let idx = avatar_id % 8;
    let (grid, palette): (&[&str; 14], &[(char, u32)]) = match idx {
        0 => (
            &[
                "..kk......kk..",
                ".kOOk....kOOk.",
                ".kOOOk..kOOOk.",
                ".kOOOOOOOOOOk.",
                "kOOOOOOOOOOOOk",
                "kOOwOOOOOOwOOk",
                "kOOkOOOOOOkOOk",
                "kOOwwnnnnwwOOk",
                "kOwwwwwwwwwwOk",
                ".kOwwwmmwwwOk.",
                "..kOwwwwwwOk..",
                "...koooooook..",
                "....kkkkkkk...",
                "..............",
            ],
            &[('k', 0x110D10), ('O', 0xE29E47), ('o', 0xBA762B), ('w', 0xF7EDDA), ('n', 0x241918), ('m', 0xDE5A67)],
        ),
        1 => (
            &[
                ".kk........kk.",
                ".kpk......kpk.",
                ".kCkk....kkCk.",
                ".kCCCCCCCCCCk.",
                "kCCCCCCCCCCCCk",
                "kCYYCCCCCCYYCk",
                "kCYkYCCCCYkYCk",
                "kCCCCCppCCCCCk",
                "kCwCCCCCCCCwCk",
                ".kCCCCCCCCCCk.",
                "..kcccccccck..",
                "...kkrrrrkk...",
                "....kkkkkk....",
                "..............",
            ],
            &[('k', 0x0B090E), ('C', 0x342E42), ('c', 0x211D2B), ('p', 0xE57A92), ('Y', 0xF7D259), ('w', 0xA296B0), ('r', 0xC4313E)],
        ),
        2 => (
            &[
                "....kkkkkk....",
                "..kkBBBBBBkk..",
                ".kBWWWWWWWWBk.",
                ".kWWWWWWWWWWk.",
                ".kWWkkkWWkkkB.",
                ".kWWkkkWWkkkB.",
                ".kWWWWWkWWWWB.",
                "..kBWWWWWWBk..",
                "..kBwwGwwwBk..",
                "...kWWWWWWk...",
                "...kwkwkwkk...",
                "....kkkkkk....",
                "..............",
                "..............",
            ],
            &[('k', 0x0E0B0E), ('B', 0xC8B393), ('W', 0xF7EEDB), ('w', 0x8F7E68), ('G', pal::GOLD)],
        ),
        3 => (
            &[
                ".....rrrr.....",
                "....rRRRRr....",
                "...kkkkkkkk...",
                "..kSSSSSSSSk..",
                ".kSSkkkkkkSSk.",
                ".kSkbbSSbbkSk.",
                ".kSSssssssSSk.",
                ".kSSkSkSkSSSk.",
                "..kSSssssSSk..",
                "...kkkkkkkk...",
                "..krrrrrrrrk..",
                "...kkkkkkkk...",
                "..............",
                "..............",
            ],
            &[('r', 0x8A222C), ('R', 0xE04553), ('s', 0x68748A), ('S', 0xC2CFE3), ('k', 0x0E1016), ('b', 0x78D8FF)],
        ),
        4 => (
            &[
                "..kkk....kkk..",
                ".kWWWk..kWWWk.",
                ".kWkkW..kWkkW.",
                ".kggggggggggk.",
                "kGGGGGGGGGGGGk",
                "kGppGGGGGGppGk",
                "kGGkGGGGGGkGGk",
                "kGGGGkkkkGGGGk",
                ".kGggggggggGk.",
                "..kGyyyyyyGk..",
                "...kkkkkkkk...",
                "..............",
                "..............",
                "..............",
            ],
            &[('k', 0x0E1612), ('g', 0x337A53), ('G', 0x62C78E), ('W', 0xF7F1E2), ('p', 0xEB8292), ('y', 0xC6E69E)],
        ),
        5 => (
            &[
                "...kkkkkkkk...",
                "..khhhhhhhhk..",
                ".khhsssssshhk.",
                ".kBBBBBBBBBBk.",
                ".kBbbBBBBbbBk.",
                ".kssssssssssk.",
                ".ksssmmmmsssk.",
                "..kssssssscc..",
                "..kssssssssk..",
                "...kkkkkkkk...",
                "..kddddddddk..",
                "....kkkkkk....",
                "..............",
                "..............",
            ],
            &[('k', 0x0E0B0E), ('h', 0x332A36), ('s', 0xE8B88C), ('B', 0x10121C), ('b', 0x73B8FA), ('m', 0x57372D), ('c', 0xF2723D), ('d', 0x433154)],
        ),
        6 => (
            &[
                ".kk........kk.",
                ".kRk......kRk.",
                ".kRRkk..kkRRk.",
                ".kRRRRRRRRRRk.",
                "kRRRRRRRRRRRRk",
                "kRRkRRRRRRkRRk",
                "kRwRRRRRRRRwRk",
                "kRwwwwkkwwwwRk",
                ".kRwwwwwwwwRk.",
                "..krwwwwwwrk..",
                "...krrrrrrk...",
                "....kkkkkk....",
                "..............",
                "..............",
            ],
            &[('k', 0x1A0F0C), ('R', 0xE06A38), ('r', 0xB04A22), ('w', 0xF7EEDB)],
        ),
        _ => (
            &[
                "....kkkkkk....",
                "..kkCCCCCCkk..",
                ".kCCCCCCCCCCk.",
                ".kCCCkCCkCCCk.",
                ".kCCCkCCkCCCk.",
                ".kCCpCCCCpCCk.",
                ".kCCCCCCCCCCk.",
                ".kCCCcCCcCCCk.",
                ".kCCckCCkcCCk.",
                ".kCCk.kk.kCCk.",
                "..kk......kk..",
                "..............",
                "..............",
                "..............",
            ],
            &[('k', 0x141B26), ('c', 0x86BCDD), ('C', 0xE3F2FF), ('p', 0xEE90A9)],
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
        let size = 14 * scale;
        for i in (2 * scale)..(size - 2 * scale) {
            canvas.fill_rect(x + i, y + i, scale, scale, pal::CRIMSON_HI);
            canvas.fill_rect(x + (size - scale - i), y + i, scale, scale, pal::CRIMSON_HI);
        }
    }
}

/// Miniature crisp oxblood-and-gold pixel card pips for opponent seats.
pub fn draw_mini_cards(canvas: &mut Canvas, x: i32, y: i32, count: u8) {
    let n = count.min(5) as i32;
    for i in 0..n {
        let r = Rect::new(x + i * 11, y, 9, 13);
        canvas.fill_rect(r.x, r.y, r.w, r.h, 0x4B1B24);
        canvas.stroke_rect(r, 1, pal::GOLD, 255);
        canvas.set_px(r.x + 4, r.y + 6, pal::GOLD_HI);
    }
}

// ============================================================================
// Offscreen Hand-Crafted 48x68 Hi-Bit Pixel Playing Card Textures
// ============================================================================

fn draw_grid(canvas: &mut Canvas, grid: &[&str], palette: &[(char, u32)], ox: i32, oy: i32, s: i32) {
    for (ry, row) in grid.iter().enumerate() {
        for (rx, ch) in row.chars().enumerate() {
            if ch == '.' || ch == ' ' {
                continue;
            }
            if let Some(&(_, col)) = palette.iter().find(|(k, _)| *k == ch) {
                canvas.fill_rect(ox + rx as i32 * s, oy + ry as i32 * s, s, s, col);
            }
        }
    }
}

fn draw_pix_char(canvas: &mut Canvas, ch: char, x: i32, y: i32, col: u32, s: i32) {
    let g: &[&str; 6] = match ch {
        'Q' => &["01110", "10001", "10001", "10101", "10010", "01101"],
        'K' => &["10001", "10010", "11100", "10010", "10001", "10001"],
        'A' => &["01110", "10001", "10001", "11111", "10001", "10001"],
        _ => &["00100", "01110", "11111", "01110", "01010", "10001"], // ★ star
    };
    for (r, row) in g.iter().enumerate() {
        for (c, bit) in row.bytes().enumerate() {
            if bit == b'1' {
                canvas.fill_rect(x + c as i32 * s, y + r as i32 * s, s, s, col);
            }
        }
    }
}

fn render_pixel_card_face(rank: CardRank) -> Vec<u32> {
    let w = CARD_TEX_W;
    let h = CARD_TEX_H;
    let mut c = Canvas::new(w, h);
    c.pixels.fill(0);
    let mut alpha = vec![0u8; w * h];

    // Notched pixel silhouette (cuts 1px from each of the 4 outer corners)
    for y in 0..h {
        for x in 0..w {
            let corner = (x == 0 || x == w - 1) && (y == 0 || y == h - 1);
            if corner {
                continue;
            }
            alpha[y * w + x] = 255;
            let on_edge = x == 0 || x == w - 1 || y == 0 || y == h - 1;
            let col = if on_edge {
                0x140F12
            } else if y == 1 {
                0xFFF8EB
            } else if y > h - 5 {
                0xD8C098
            } else if y > h - 10 && ((x + y) & 1) == 0 {
                0xE4D0AE
            } else {
                0xF5EAD4
            };
            c.pixels[y * w + x] = col;
        }
    }

    // Inner filigree pixel frame & corner dots
    c.stroke_rect(Rect::new(3, 3, w as i32 - 6, h as i32 - 6), 1, 0xC9B18A, 255);
    for (kx, ky) in [(5, 5), (w as i32 - 6, 5), (5, h as i32 - 6), (w as i32 - 6, h as i32 - 6)] {
        c.set_px(kx, ky, pal::GOLD_DIM);
    }

    let (ch, col) = match rank {
        CardRank::Queen => ('Q', 0x7E4AB8),
        CardRank::King => ('K', 0xB82534),
        CardRank::Ace => ('A', 0x140F12),
        CardRank::Joker => ('J', 0xC92E3C),
    };
    draw_pix_char(&mut c, ch, 6, 7, col, 1);
    draw_pix_char(&mut c, ch, w as i32 - 11, h as i32 - 13, col, 1);

    // Subtle square pixel medallion behind center emblem
    c.fill_rect(11, 21, 26, 26, 0xE8D7B8);
    c.fill_rect(12, 20, 24, 1, 0xC9B18A);
    c.fill_rect(12, 47, 24, 1, 0xC9B18A);
    c.fill_rect(10, 22, 1, 24, 0xC9B18A);
    c.fill_rect(37, 22, 1, 24, 0xC9B18A);

    match rank {
        CardRank::Queen => draw_grid(
            &mut c,
            &[
                "..........kk..........",
                ".........kyyk.........",
                ".........kggk.........",
                "..kk......kk......kk..",
                ".kyyk....kppk....kyyk.",
                ".kggk....kPpk....kggk.",
                "..kk....kPPppk....kk..",
                "..kpkk..kPPppk..kkpk..",
                "..kPppkkPPggppkkppPk..",
                "..kPPppkPPggppkppPPk..",
                "..kPPpppPPggpppppPPk..",
                "..kdPPppPPggppppPPdk..",
                "..kddPPpPPggpppPPddk..",
                "..kddddddddddddddddk..",
                "..kkkkkkkkkkkkkkkkkk..",
                "..kggggggggggggggggk..",
                "..kgyggrggyyggrggygk..",
                "..kgggrrrgyygrrrgggk..",
                "..kggggggggggggggggk..",
                "..kkkkkkkkkkkkkkkkkk..",
            ],
            &[('k', 0x140F12), ('p', pal::PLUM), ('P', 0xC39BF2), ('d', 0x5E3B8A), ('g', pal::GOLD), ('y', pal::GOLD_HI), ('r', pal::CRIMSON)],
            13,
            24,
            1,
        ),
        CardRank::King => draw_grid(
            &mut c,
            &[
                ".........kkkk.........",
                ".........kyyk.........",
                ".......kkkyykkk.......",
                ".......kyyyyyyk.......",
                ".......kkkyykkk.......",
                ".........kggk.........",
                ".....kkkkggggkkkk.....",
                "...kkRRrrggggRRrrkk...",
                "..kRRRrrrggggRRRrrrk..",
                ".kRRRrrrrggggRRRRrrrk.",
                ".kRRrrrrrggggRRRRrrrk.",
                ".kRrrrrrrggggRRRrrrrk.",
                ".kdrrrrrrggggRRrrrrdk.",
                ".kddrrrrrggggRrrrrddk.",
                "..kkkkkkkkkkkkkkkkkk..",
                "..kggggggggggggggggk..",
                "..kgygrrggyyggrrgygk..",
                "..kgggrrggyyggrrgggk..",
                "..kggggggggggggggggk..",
                "..kkkkkkkkkkkkkkkkkk..",
            ],
            &[('k', 0x140F12), ('r', 0xC92E3C), ('R', 0xF25563), ('d', 0x6E1620), ('g', pal::GOLD), ('y', pal::GOLD_HI)],
            13,
            24,
            1,
        ),
        CardRank::Ace => draw_grid(
            &mut c,
            &[
                "..........kk..........",
                ".........kssk.........",
                "........kskksk........",
                ".......kskkksk........",
                "......kskkggksk.......",
                ".....kskkkggkksk......",
                "....kskkkkkkkkksk.....",
                "...kskkkggggggkksk....",
                "..kskkgggrrrrgggkksk..",
                ".kskkggrrkkkkrrggkksk.",
                ".kskkggrrkwwkrrggkksk.",
                ".kskkgggrrkkrrgggkksk.",
                "..kskkkkggggggkkkksk..",
                "...kkkkkskkkkskkkkk...",
                "....kkk..kggk..kkk....",
                ".........kggk.........",
                "........kkkkkk........",
                ".......kskkkksk.......",
                "......kggggggggk......",
                "......kkkkkkkkkk......",
            ],
            &[('k', 0x140F12), ('s', 0x2C2630), ('g', pal::GOLD), ('y', pal::GOLD_HI), ('r', 0xE04553), ('w', pal::WHITE)],
            13,
            24,
            1,
        ),
        CardRank::Joker => draw_grid(
            &mut c,
            &[
                ".........kkkk.........",
                ".........kyyk.........",
                "..kk....kpkkrk....kk..",
                ".kyyk..kppkkrrk..kyyk.",
                ".kggk.kpppkkrrrk.kggk.",
                "..kppkppppkkrrrrkrrk..",
                "...kppppppkkrrrrrrk...",
                "....kkkkkkkkkkkkkk....",
                "....kwwwwwwwwwwwwk....",
                "...kwwwwwwwwwwwwwwk...",
                "...kwwkkwwwwwwkkwwk...",
                "...kwkyykwwwwkyykwk...",
                "...kwwkkwwwwwwkkwwk...",
                "....kwwwwwwwwwwwwk....",
                "....kwrrwwwwwwrrwk....",
                ".....kwrrrrrrrrwk.....",
                "......ksswwwwssk......",
                ".......kkwwwwkk.......",
                ".........kkkk.........",
                "......................",
            ],
            &[('k', 0x140F12), ('p', pal::PLUM), ('r', pal::CRIMSON), ('g', pal::GOLD), ('y', pal::GOLD_HI), ('w', pal::IVORY_HI), ('s', pal::IVORY_SHADE)],
            13,
            24,
            1,
        ),
    }

    pack_argb(&c.pixels, &alpha)
}

fn render_pixel_card_back() -> Vec<u32> {
    let w = CARD_TEX_W;
    let h = CARD_TEX_H;
    let mut c = Canvas::new(w, h);
    c.pixels.fill(0);
    let mut alpha = vec![0u8; w * h];

    for y in 0..h {
        for x in 0..w {
            if (x == 0 || x == w - 1) && (y == 0 || y == h - 1) {
                continue;
            }
            alpha[y * w + x] = 255;
            let on_edge = x == 0 || x == w - 1 || y == 0 || y == h - 1;
            let col = if on_edge {
                pal::VOID
            } else if (x + y) % 4 == 0 || (x as i32 - y as i32).rem_euclid(4) == 0 {
                0x3E1A24
            } else if y > h * 2 / 3 {
                0x1B0B10
            } else {
                0x2C1219
            };
            c.pixels[y * w + x] = col;
        }
    }

    c.stroke_rect(Rect::new(3, 3, w as i32 - 6, h as i32 - 6), 1, 0xD9A441, 255);
    c.stroke_rect(Rect::new(5, 5, w as i32 - 10, h as i32 - 10), 1, pal::BRASS, 255);
    for (kx, ky) in [(7, 7), (w as i32 - 8, 7), (7, h as i32 - 8), (w as i32 - 8, h as i32 - 8)] {
        c.set_px(kx, ky, pal::GOLD_HI);
    }

    // Central occult diamond compass
    let cx = 24;
    let cy = 34;
    for dy in -12..=12i32 {
        let sp = 12 - dy.abs();
        c.fill_rect(cx - sp, cy + dy, sp * 2 + 1, 1, 0x180A0E);
        c.set_px(cx - sp, cy + dy, pal::GOLD);
        c.set_px(cx + sp, cy + dy, pal::GOLD);
    }
    for dy in -6..=6i32 {
        let sp = 6 - dy.abs();
        c.fill_rect(cx - sp, cy + dy, sp * 2 + 1, 1, pal::CRIMSON);
    }
    c.fill_rect(cx - 1, cy - 1, 3, 3, pal::GOLD_HI);
    c.set_px(cx, cy, 0x140F12);

    pack_argb(&c.pixels, &alpha)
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
