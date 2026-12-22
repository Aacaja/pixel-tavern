use crate::ui::font::PixelFont;

/// Pure-CPU 16:9 widescreen pixel-art framebuffer (0% GPU usage!).
/// Internal logical resolution: 480 x 270 (exact 16:9) -> EXACT 2x integer scaled (960 x 540) on desktop!
pub const LOGICAL_W: usize = 480;
pub const LOGICAL_H: usize = 270;

/// Refined Inscryption-inspired Modern Dark Cabin & Candlelit Woodcut Palette (0x00RRGGBB).
pub mod pal {
    pub const INK: u32 = 0x070607;
    pub const SHADOW: u32 = 0x050405;
    pub const CABIN_DARK: u32 = 0x100C0B;
    pub const CABIN_MID: u32 = 0x19120F;
    pub const WOOD_DEEP: u32 = 0x241914;
    pub const WOOD_MID: u32 = 0x3B281E;
    pub const WOOD_LIGHT: u32 = 0x5E4030;
    pub const WOOD_RIM: u32 = 0x8A6247;

    // Dark moss & aged sage baize tabletop
    pub const BAIZE_EDGE: u32 = 0x111713;
    pub const BAIZE_DARK: u32 = 0x17201A;
    pub const BAIZE_MID: u32 = 0x1F2C22;
    pub const BAIZE_WARM: u32 = 0x2A3828;
    pub const BAIZE_GLOW: u32 = 0x34422D;
    pub const SIGIL: u32 = 0x4A4331;

    // Warm candlelight amber & brushed antique brass
    pub const AMBER: u32 = 0xFFE394;
    pub const GOLD: u32 = 0xE8B44C;
    pub const GOLD_MID: u32 = 0xB37D2A;
    pub const GOLD_DARK: u32 = 0x5E3B14;

    // Crimson sealing wax & blood ink
    pub const BLOOD_HI: u32 = 0xF25252;
    pub const BLOOD: u32 = 0xC42B33;
    pub const BLOOD_MID: u32 = 0x8F1D24;
    pub const BLOOD_DARK: u32 = 0x470E13;

    // Emerald / verdigris confirm
    pub const MOSS_HI: u32 = 0x6ED48A;
    pub const MOSS: u32 = 0x398752;
    pub const MOSS_DARK: u32 = 0x1A4228;

    // Arcane cobalt & royal plum
    pub const ARCANE_HI: u32 = 0x82B7F5;
    pub const ARCANE: u32 = 0x4674B8;
    pub const ARCANE_DARK: u32 = 0x1D2E4A;
    pub const PLUM: u32 = 0x9B54BD;

    // Aged Inscryption parchment stock
    pub const PARCH_HI: u32 = 0xF5E4C3;
    pub const PARCH: u32 = 0xE6CCA0;
    pub const PARCH_MID: u32 = 0xCFAF7C;
    pub const PARCH_DARK: u32 = 0xA38151;
    pub const CARD_INK: u32 = 0x1B120E;
    pub const CARD_BACK: u32 = 0x361418;
    pub const CARD_BACK_HI: u32 = 0x521F25;

    // Crisp bone-ivory typography
    pub const BONE: u32 = 0xF2E6CE;
    pub const BONE_MUTED: u32 = 0xB3A086;
    pub const BONE_DIM: u32 = 0x6E5F4D;
    pub const WHITE: u32 = 0xFFF9EB;
}

#[derive(Clone, Copy, Debug)]
pub struct Rect {
    pub x: i32,
    pub y: i32,
    pub w: i32,
    pub h: i32,
}

impl Rect {
    pub const fn new(x: i32, y: i32, w: i32, h: i32) -> Self {
        Self { x, y, w, h }
    }

    pub fn contains(&self, px: i32, py: i32) -> bool {
        px >= self.x && px < self.x + self.w && py >= self.y && py < self.y + self.h
    }
}

pub struct Canvas {
    pub w: usize,
    pub h: usize,
    pub pixels: Vec<u32>,
    backdrop_cache: Vec<u32>,
    pub offset_x: i32,
    pub offset_y: i32,
}

impl Canvas {
    pub fn new(w: usize, h: usize) -> Self {
        let backdrop_cache = build_cabin_backdrop(w, h);
        let pixels = backdrop_cache.clone();
        Self {
            w,
            h,
            pixels,
            backdrop_cache,
            offset_x: 0,
            offset_y: 0,
        }
    }

    /// Blazing-fast ~40us memcpy of precomputed dark candlelit timber backdrop (0% CPU waste!).
    pub fn clear_cabin_backdrop(&mut self) {
        self.pixels.copy_from_slice(&self.backdrop_cache);
    }

    #[inline]
    pub fn set_px(&mut self, x: i32, y: i32, color: u32) {
        let sx = x + self.offset_x;
        let sy = y + self.offset_y;
        if sx >= 0 && sy >= 0 && (sx as usize) < self.w && (sy as usize) < self.h {
            self.pixels[sy as usize * self.w + sx as usize] = color;
        }
    }

    #[inline]
    pub fn blend_px(&mut self, x: i32, y: i32, color: u32, alpha: u8) {
        if alpha == 0 {
            return;
        }
        if alpha == 255 {
            self.set_px(x, y, color);
            return;
        }
        let sx = x + self.offset_x;
        let sy = y + self.offset_y;
        if sx < 0 || sy < 0 || (sx as usize) >= self.w || (sy as usize) >= self.h {
            return;
        }
        let idx = sy as usize * self.w + sx as usize;
        let dst = self.pixels[idx];
        let a = alpha as u32;
        let inv = 255 - a;
        let sr = (color >> 16) & 0xFF;
        let sg = (color >> 8) & 0xFF;
        let sb = color & 0xFF;
        let dr = (dst >> 16) & 0xFF;
        let dg = (dst >> 8) & 0xFF;
        let db = dst & 0xFF;
        let r = (sr * a + dr * inv) / 255;
        let g = (sg * a + dg * inv) / 255;
        let b = (sb * a + db * inv) / 255;
        self.pixels[idx] = (r << 16) | (g << 8) | b;
    }

    pub fn fill_rect(&mut self, x: i32, y: i32, w: i32, h: i32, color: u32) {
        for py in y..(y + h) {
            for px in x..(x + w) {
                self.set_px(px, py, color);
            }
        }
    }

    pub fn fill_rect_alpha(&mut self, x: i32, y: i32, w: i32, h: i32, color: u32, alpha: u8) {
        for py in y..(y + h) {
            for px in x..(x + w) {
                self.blend_px(px, py, color, alpha);
            }
        }
    }

    pub fn stroke_rect(&mut self, x: i32, y: i32, w: i32, h: i32, color: u32) {
        if w <= 0 || h <= 0 {
            return;
        }
        for px in x..(x + w) {
            self.set_px(px, y, color);
            self.set_px(px, y + h - 1, color);
        }
        for py in y..(y + h) {
            self.set_px(x, py, color);
            self.set_px(x + w - 1, py, color);
        }
    }

    /// Refined Inscryption-grade carved dark-oak panel with subtle top highlight,
    /// crisp obsidian outer contour, optional brass corner pins, and optional embedded header tag.
    pub fn draw_wood_panel(
        &mut self,
        r: Rect,
        fill_top: u32,
        fill_bot: u32,
        bevel_hi: u32,
        bevel_lo: u32,
        brass_pins: bool,
        font: Option<&PixelFont>,
        title: Option<(&str, u32)>,
    ) {
        // Soft ground shadow
        self.fill_rect_alpha(r.x + 2, r.y + 2, r.w, r.h, pal::SHADOW, 175);

        // Interior with fast 2-band dithered transition (no per-pixel floats!)
        let mid_y = r.y + (r.h * 3) / 5;
        for py in (r.y + 2)..(r.y + r.h - 2) {
            for px in (r.x + 2)..(r.x + r.w - 2) {
                let col = if py > mid_y + 3 {
                    fill_bot
                } else if py >= mid_y - 3 && ((px + py) & 1 == 0) {
                    fill_bot
                } else {
                    fill_top
                };
                self.set_px(px, py, col);
            }
        }

        // Inner 3D carved bevel
        self.fill_rect(r.x + 2, r.y + 1, r.w - 4, 1, bevel_hi);
        self.fill_rect(r.x + 1, r.y + 2, 1, r.h - 4, bevel_hi);
        self.fill_rect(r.x + 2, r.y + r.h - 2, r.w - 4, 1, bevel_lo);
        self.fill_rect(r.x + r.w - 2, r.y + 2, 1, r.h - 4, bevel_lo);

        // Chamfered outer pitch-ink outline
        self.fill_rect(r.x + 1, r.y, r.w - 2, 1, pal::INK);
        self.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, pal::INK);
        self.fill_rect(r.x, r.y + 1, 1, r.h - 2, pal::INK);
        self.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, pal::INK);

        if brass_pins && r.w >= 26 && r.h >= 22 {
            for (px, py) in [
                (r.x + 3, r.y + 3),
                (r.x + r.w - 5, r.y + 3),
                (r.x + 3, r.y + r.h - 5),
                (r.x + r.w - 5, r.y + r.h - 5),
            ] {
                self.fill_rect(px, py, 2, 2, pal::GOLD_DARK);
                self.set_px(px, py, pal::GOLD);
            }
        }

        if let (Some(f), Some((t, col))) = (font, title) {
            let tw = f.measure(t, 1);
            let tx = r.x + 10;
            self.fill_rect(tx - 3, r.y - 4, tw + 6, 10, fill_top);
            self.fill_rect(tx - 3, r.y - 5, tw + 6, 5, pal::CABIN_DARK);
            f.draw_shadow(self, tx, r.y - 6, t, 1, col);
        }
    }

    /// Rich carved tabletop with dark mahogany frame, brass corner brackets,
    /// and warm candlelit moss baize cloth with Bayer-dithered center spotlight.
    pub fn draw_ritual_table(&mut self, table: Rect, active_glow: Option<u32>) {
        // Outer dark mahogany frame
        let rim = active_glow.unwrap_or(pal::WOOD_RIM);
        self.draw_wood_panel(
            table,
            pal::WOOD_MID,
            pal::WOOD_DEEP,
            rim,
            pal::INK,
            true,
            None,
            None,
        );

        let mat = Rect::new(table.x + 5, table.y + 5, table.w - 10, table.h - 10);
        let cx = mat.x + mat.w / 2;
        let cy = mat.y + mat.h / 2;
        let inv_rx2 = 1.0 / ((mat.w as f32 * 0.56).max(1.0).powi(2));
        let inv_ry2 = 1.0 / ((mat.h as f32 * 0.58).max(1.0).powi(2));

        for py in mat.y..(mat.y + mat.h) {
            let dy = (py - cy) as f32;
            let dy2 = dy * dy * inv_ry2;
            for px in mat.x..(mat.x + mat.w) {
                let dx = (px - cx) as f32;
                let d2 = dx * dx * inv_rx2 + dy2;
                let b = bayer2(px, py) * 0.14;
                let col = if d2 < 0.14 + b {
                    pal::BAIZE_GLOW
                } else if d2 < 0.36 + b {
                    pal::BAIZE_WARM
                } else if d2 < 0.68 + b {
                    pal::BAIZE_MID
                } else if d2 < 1.02 + b {
                    pal::BAIZE_DARK
                } else {
                    pal::BAIZE_EDGE
                };
                self.set_px(px, py, col);
            }
        }

        // Recessed inner shadow around felt edge (real tabletop depth!)
        self.fill_rect_alpha(mat.x, mat.y, mat.w, 2, pal::INK, 150);
        self.fill_rect_alpha(mat.x, mat.y, 2, mat.h, pal::INK, 120);
        self.stroke_rect(mat.x, mat.y, mat.w, mat.h, pal::INK);

        // Delicate gold-ochre inlaid ritual border & corner filigree
        self.stroke_rect(mat.x + 3, mat.y + 3, mat.w - 6, mat.h - 6, pal::SIGIL);
        for (kx, ky) in [
            (mat.x + 5, mat.y + 5),
            (mat.x + mat.w - 8, mat.y + 5),
            (mat.x + 5, mat.y + mat.h - 8),
            (mat.x + mat.w - 8, mat.y + mat.h - 8),
        ] {
            self.fill_rect(kx, ky + 1, 3, 1, pal::GOLD_MID);
            self.fill_rect(kx + 1, ky, 1, 3, pal::GOLD_MID);
            self.set_px(kx + 1, ky + 1, pal::AMBER);
        }
    }

    /// Tactile carved pixel-RPG button with 3D highlight edge, shaded base, and smooth hover lift.
    pub fn draw_pixel_button(
        &mut self,
        r: Rect,
        bg: u32,
        hi: u32,
        sh: u32,
        rim: u32,
        hovered: bool,
        disabled: bool,
    ) {
        let (fill, top_hi, bot_sh, frame) = if disabled {
            (0x1D1715, 0x2B221E, 0x120E0D, 0x2A221F)
        } else if hovered {
            (lighten(bg, 18), lighten(hi, 22), sh, pal::AMBER)
        } else {
            (bg, hi, sh, rim)
        };
        let dy = if hovered && !disabled { -1 } else { 0 };
        let rr = Rect::new(r.x, r.y + dy, r.w, r.h);

        self.fill_rect_alpha(r.x + 1, r.y + 2, r.w, r.h, pal::SHADOW, 180);
        self.fill_rect(rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, fill);
        // Subtle 1px top & left light catch
        self.fill_rect(rr.x + 2, rr.y + 2, rr.w - 4, 1, top_hi);
        self.fill_rect(rr.x + 2, rr.y + 2, 1, rr.h - 5, top_hi);
        // 2px carved bottom shadow thickness
        self.fill_rect(rr.x + 2, rr.y + rr.h - 4, rr.w - 4, 2, bot_sh);
        self.fill_rect(rr.x + rr.w - 3, rr.y + 3, 1, rr.h - 6, bot_sh);
        // Frame
        self.stroke_rect(rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, frame);
        // Notched pitch-ink contour
        self.fill_rect(rr.x + 1, rr.y, rr.w - 2, 1, pal::INK);
        self.fill_rect(rr.x + 1, rr.y + rr.h - 1, rr.w - 2, 1, pal::INK);
        self.fill_rect(rr.x, rr.y + 1, 1, rr.h - 2, pal::INK);
        self.fill_rect(rr.x + rr.w - 1, rr.y + 1, 1, rr.h - 2, pal::INK);
    }

    pub fn fill_circle(&mut self, cx: i32, cy: i32, radius: i32, color: u32) {
        let r2 = radius * radius;
        for dy in -radius..=radius {
            for dx in -radius..=radius {
                if dx * dx + dy * dy <= r2 {
                    self.set_px(cx + dx, cy + dy, color);
                }
            }
        }
    }

    pub fn fill_circle_alpha(&mut self, cx: i32, cy: i32, radius: i32, color: u32, alpha: u8) {
        let r2 = radius * radius;
        for dy in -radius..=radius {
            for dx in -radius..=radius {
                if dx * dx + dy * dy <= r2 {
                    self.blend_px(cx + dx, cy + dy, color, alpha);
                }
            }
        }
    }

    pub fn draw_circle_outline(&mut self, cx: i32, cy: i32, radius: i32, color: u32) {
        let r_outer = radius * radius;
        let r_inner = (radius - 1).max(0) * (radius - 1).max(0);
        for dy in -radius..=radius {
            for dx in -radius..=radius {
                let d2 = dx * dx + dy * dy;
                if d2 <= r_outer && d2 >= r_inner {
                    self.set_px(cx + dx, cy + dy, color);
                }
            }
        }
    }

    pub fn draw_ring_alpha(&mut self, cx: i32, cy: i32, radius: i32, color: u32, alpha: u8) {
        if radius <= 0 || alpha == 0 {
            return;
        }
        let r_outer = radius * radius;
        let r_inner = (radius - 2).max(0) * (radius - 2).max(0);
        for dy in -radius..=radius {
            for dx in -radius..=radius {
                let d2 = dx * dx + dy * dy;
                if d2 <= r_outer && d2 >= r_inner {
                    self.blend_px(cx + dx, cy + dy, color, alpha);
                }
            }
        }
    }

    /// Strict INTEGER pixel scaling with fast scanline `copy_within` (minimal CPU cost!).
    pub fn blit_to_window(&self, dst: &mut [u32], dst_w: usize, dst_h: usize) -> (usize, usize, usize, usize) {
        dst.fill(pal::INK);
        if dst_w == 0 || dst_h == 0 {
            return (0, 0, 0, 0);
        }
        let int_scale = (dst_w / self.w).min(dst_h / self.h);
        if int_scale >= 1 {
            let draw_w = self.w * int_scale;
            let draw_h = self.h * int_scale;
            let ox = (dst_w - draw_w) / 2;
            let oy = (dst_h - draw_h) / 2;
            for sy in 0..self.h {
                let src_row = &self.pixels[sy * self.w..(sy + 1) * self.w];
                let first_dst_start = (oy + sy * int_scale) * dst_w + ox;
                if int_scale == 2 {
                    let row_dst = &mut dst[first_dst_start..first_dst_start + draw_w];
                    for (sx, &px) in src_row.iter().enumerate() {
                        let dx = sx * 2;
                        row_dst[dx] = px;
                        row_dst[dx + 1] = px;
                    }
                    let next_dst_start = first_dst_start + dst_w;
                    dst.copy_within(first_dst_start..first_dst_start + draw_w, next_dst_start);
                } else {
                    for (sx, &px) in src_row.iter().enumerate() {
                        let dx0 = first_dst_start + sx * int_scale;
                        dst[dx0..dx0 + int_scale].fill(px);
                    }
                    for rep_y in 1..int_scale {
                        let next_dst_start = first_dst_start + rep_y * dst_w;
                        dst.copy_within(first_dst_start..first_dst_start + draw_w, next_dst_start);
                    }
                }
            }
            (ox, oy, draw_w, draw_h)
        } else {
            let scale = (dst_w as f32 / self.w as f32).min(dst_h as f32 / self.h as f32);
            let draw_w = ((self.w as f32 * scale).round() as usize).clamp(1, dst_w);
            let draw_h = ((self.h as f32 * scale).round() as usize).clamp(1, dst_h);
            let ox = (dst_w - draw_w) / 2;
            let oy = (dst_h - draw_h) / 2;
            for y in 0..draw_h {
                let sy = (y * self.h) / draw_h;
                let src_row = &self.pixels[sy * self.w..(sy + 1) * self.w];
                let dst_row_start = (oy + y) * dst_w + ox;
                for x in 0..draw_w {
                    let sx = (x * self.w) / draw_w;
                    dst[dst_row_start + x] = src_row[sx];
                }
            }
            (ox, oy, draw_w, draw_h)
        }
    }
}

/// Precomputed ONCE at startup: cozy dark candlelit walnut cabin timber backdrop.
fn build_cabin_backdrop(w: usize, h: usize) -> Vec<u32> {
    let mut buf = vec![pal::CABIN_DARK; w * h];
    let cx = w as f32 * 0.44;
    let cy = h as f32 * 0.48;
    for y in 0..h {
        let plank = y / 18;
        let seam = y % 18 == 0;
        let hi_edge = y % 18 == 1;
        let base = if seam {
            pal::INK
        } else if hi_edge {
            0x211712
        } else if plank % 2 == 0 {
            0x18110E
        } else {
            0x150F0C
        };
        for x in 0..w {
            let mut col = base;
            if !seam {
                let joint_x = ((plank * 113 + 57) % w) as i32;
                if x as i32 == joint_x {
                    col = pal::INK;
                } else if (x * 7 + y * 13) % 37 == 0 && !hi_edge {
                    col = darken(col, 5);
                }
                let dx = (x as f32 - cx) / (w as f32 * 0.55);
                let dy = (y as f32 - cy) / (h as f32 * 0.62);
                let dist = (dx * dx + dy * dy).sqrt();
                let b = bayer2(x as i32, y as i32);
                if dist > 0.86 + b * 0.18 {
                    col = darken(col, 7);
                } else if dist < 0.42 + b * 0.14 {
                    col = lighten(col, 5);
                }
            }
            buf[y * w + x] = col;
        }
    }
    buf
}

#[inline]
pub fn bayer2(x: i32, y: i32) -> f32 {
    match ((x & 1), (y & 1)) {
        (0, 0) => 0.0,
        (1, 1) => 0.33,
        (1, 0) => 0.66,
        _ => 1.0,
    }
}

pub fn lighten(c: u32, delta: u32) -> u32 {
    let r = (((c >> 16) & 0xFF) + delta).min(255);
    let g = (((c >> 8) & 0xFF) + delta).min(255);
    let b = ((c & 0xFF) + delta).min(255);
    (r << 16) | (g << 8) | b
}

pub fn darken(c: u32, delta: u32) -> u32 {
    let r = ((c >> 16) & 0xFF).saturating_sub(delta);
    let g = ((c >> 8) & 0xFF).saturating_sub(delta);
    let b = (c & 0xFF).saturating_sub(delta);
    (r << 16) | (g << 8) | b
}
