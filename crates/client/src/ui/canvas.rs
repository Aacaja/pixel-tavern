/// Pure-CPU pixel-art software framebuffer (0% GPU usage!).
/// Internal logical resolution: 320 x 460 pixels, crisp nearest-neighbor scaled to window.
pub const LOGICAL_W: usize = 320;
pub const LOGICAL_H: usize = 460;

/// Cozy dark retro pixel tavern color palette (0x00RRGGBB).
pub mod pal {
    pub const BG_DEEP: u32 = 0x130F12;
    pub const BG_WOOD: u32 = 0x1D161A;
    pub const PANEL_BG: u32 = 0x261C20;
    pub const PANEL_DARK: u32 = 0x1A1317;
    pub const WOOD_DARK: u32 = 0x3A251D;
    pub const WOOD_MID: u32 = 0x5C3B2B;
    pub const WOOD_LIGHT: u32 = 0x8A5D40;

    pub const FELT_DARK: u32 = 0x142E24;
    pub const FELT_MID: u32 = 0x1A3B2E;
    pub const FELT_LIGHT: u32 = 0x224A3A;

    pub const GOLD_BRIGHT: u32 = 0xF5C857;
    pub const GOLD_MID: u32 = 0xD19334;
    pub const GOLD_DARK: u32 = 0x7A4B1B;

    pub const RED_BRIGHT: u32 = 0xFF5A65;
    pub const RED_MID: u32 = 0xCC2E3E;
    pub const RED_DARK: u32 = 0x6E1823;

    pub const GREEN_BRIGHT: u32 = 0x52D68A;
    pub const GREEN_MID: u32 = 0x2E9B5E;
    pub const GREEN_DARK: u32 = 0x1A5936;

    pub const BLUE_BRIGHT: u32 = 0x6EB5FF;
    pub const BLUE_MID: u32 = 0x3B73B5;

    pub const PURPLE_BRIGHT: u32 = 0xC678FF;
    pub const PURPLE_MID: u32 = 0x7D3FA8;

    pub const CARD_BG: u32 = 0xF7EFDA;
    pub const CARD_SHADE: u32 = 0xE2D3B3;
    pub const CARD_INK: u32 = 0x22191D;
    pub const CARD_BACK: u32 = 0x6A1B2B;
    pub const CARD_BACK_TRIM: u32 = 0xD9A243;

    pub const TEXT_LIGHT: u32 = 0xF5ECD8;
    pub const TEXT_MUTED: u32 = 0xB5A495;
    pub const TEXT_DIM: u32 = 0x786862;
    pub const SHADOW: u32 = 0x090608;
    pub const WHITE: u32 = 0xFFFFFF;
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
    pub offset_x: i32,
    pub offset_y: i32,
}

impl Canvas {
    pub fn new(w: usize, h: usize) -> Self {
        Self {
            w,
            h,
            pixels: vec![pal::BG_DEEP; w * h],
            offset_x: 0,
            offset_y: 0,
        }
    }

    pub fn clear(&mut self, color: u32) {
        self.pixels.fill(color);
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
        for px in x..(x + w) {
            self.set_px(px, y, color);
            self.set_px(px, y + h - 1, color);
        }
        for py in y..(y + h) {
            self.set_px(x, py, color);
            self.set_px(x + w - 1, py, color);
        }
    }

    /// Crisp pixel-art panel with 1px notched corners, subtle bevel, and drop shadow.
    pub fn draw_pixel_panel(
        &mut self,
        r: Rect,
        fill: u32,
        border: u32,
        top_highlight: Option<u32>,
    ) {
        // Drop shadow
        self.fill_rect_alpha(r.x + 2, r.y + 2, r.w, r.h, pal::SHADOW, 145);
        // Interior (skip 4 extreme corners for crisp pixel chamfer)
        self.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, fill);
        // Top & bottom border
        self.fill_rect(r.x + 1, r.y, r.w - 2, 1, border);
        self.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, border);
        // Left & right border
        self.fill_rect(r.x, r.y + 1, 1, r.h - 2, border);
        self.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, border);
        // Inner top highlight bevel
        if let Some(hi) = top_highlight {
            self.fill_rect(r.x + 2, r.y + 1, r.w - 4, 1, hi);
        }
    }

    /// Crisp pixel-art button with tactile 3D bottom lip & hover/pressed shift.
    pub fn draw_pixel_button(
        &mut self,
        r: Rect,
        bg: u32,
        highlight: u32,
        shadow: u32,
        border: u32,
        hovered: bool,
        disabled: bool,
    ) {
        let (fill, hi, sh, bd) = if disabled {
            (0x2D262A, 0x393136, 0x1E181C, 0x161215)
        } else if hovered {
            (lighten(bg, 18), lighten(highlight, 18), shadow, pal::GOLD_BRIGHT)
        } else {
            (bg, highlight, shadow, border)
        };
        let dy = if hovered && !disabled { -1 } else { 0 };
        let rr = Rect::new(r.x, r.y + dy, r.w, r.h);

        self.fill_rect_alpha(r.x + 1, r.y + 2, r.w, r.h, pal::SHADOW, 160);
        self.fill_rect(rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, fill);
        // Top highlight strip
        self.fill_rect(rr.x + 2, rr.y + 1, rr.w - 4, 1, hi);
        // Bottom 2px depth lip
        self.fill_rect(rr.x + 1, rr.y + rr.h - 3, rr.w - 2, 2, sh);
        // Chamfered outer pixel outline
        self.fill_rect(rr.x + 1, rr.y, rr.w - 2, 1, bd);
        self.fill_rect(rr.x + 1, rr.y + rr.h - 1, rr.w - 2, 1, bd);
        self.fill_rect(rr.x, rr.y + 1, 1, rr.h - 2, bd);
        self.fill_rect(rr.x + rr.w - 1, rr.y + 1, 1, rr.h - 2, bd);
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

    /// Subtle warm tavern wood planks background with vignette and checkered felt table.
    pub fn draw_tavern_backdrop(&mut self) {
        for y in 0..self.h {
            // Subtle horizontal plank bands
            let plank = (y / 14) % 2;
            let seam = y % 14 == 0;
            let base = if seam {
                0x110C0F
            } else if plank == 0 {
                0x1A1317
            } else {
                0x1E161B
            };
            for x in 0..self.w {
                // Slight dithered wood grain
                let grain = ((x * 7 + y * 13) % 29 == 0) as u32;
                self.pixels[y * self.w + x] = if grain == 1 && !seam {
                    darken(base, 5)
                } else {
                    base
                };
            }
        }
    }

    /// Crisp nearest-neighbor scale from logical canvas into destination physical buffer.
    pub fn blit_to_window(&self, dst: &mut [u32], dst_w: usize, dst_h: usize) -> (usize, usize, usize, usize) {
        dst.fill(pal::BG_DEEP);
        if dst_w == 0 || dst_h == 0 {
            return (0, 0, 0, 0);
        }
        // Preserve aspect ratio cleanly while filling as much of the window as possible.
        let scale_x = dst_w as f32 / self.w as f32;
        let scale_y = dst_h as f32 / self.h as f32;
        let scale = scale_x.min(scale_y);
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
