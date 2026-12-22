use crate::ui::font::PixelFont;

/// Pure-CPU pixel-art software framebuffer (0% GPU usage!).
/// Internal logical resolution: 360 x 440 -> EXACT 2x integer scaled (720 x 880) on desktop!
pub const LOGICAL_W: usize = 360;
pub const LOGICAL_H: usize = 440;

/// Refined Minimalist TUI Terminal Palette (0x00RRGGBB).
/// Calm deep matte obsidian + razor-sharp box-drawing borders + curated high-contrast accents.
pub mod pal {
    pub const SHADOW: u32 = 0x050608;
    pub const BG: u32 = 0x0C0E13;
    pub const SURFACE: u32 = 0x12161E;
    pub const SURFACE_ALT: u32 = 0x181E29;
    pub const SURFACE_HI: u32 = 0x202736;

    pub const BORDER: u32 = 0x2A3242;
    pub const BORDER_HI: u32 = 0x4A5873;

    pub const FG: u32 = 0xE6EDF3;
    pub const FG_MUTED: u32 = 0x8B949E;
    pub const FG_DIM: u32 = 0x4E5768;

    pub const ACCENT: u32 = 0xE5C07B;     // Warm amber (turn, target, selected)
    pub const ACCENT_DIM: u32 = 0x3D321F;
    pub const DANGER: u32 = 0xF7768E;     // Crisp crimson (challenge, liar, shot)
    pub const DANGER_DIM: u32 = 0x3B1A24;
    pub const OK: u32 = 0x73DACA;         // Crisp mint (play, valid, online, safe)
    pub const OK_DIM: u32 = 0x173633;
    pub const INFO: u32 = 0x7AA2F7;       // Terminal blue (rules, system, logs)
    pub const INFO_DIM: u32 = 0x1B2845;
    pub const JOKER: u32 = 0xBB9AF7;      // Terminal violet (wildcard ★)

    pub const CARD_BG: u32 = 0xEDE8DC;    // Crisp minimal off-white card face
    pub const CARD_SHADE: u32 = 0xD8D1C2;
    pub const CARD_INK: u32 = 0x13161E;
    pub const CARD_BACK: u32 = 0x1B202C;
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
            pixels: vec![pal::BG; w * h],
            offset_x: 0,
            offset_y: 0,
        }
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

    /// Subtle matte TUI terminal canvas with ultra-faint pixel dot grid (1 dot every 16px).
    pub fn draw_tui_backdrop(&mut self) {
        self.pixels.fill(pal::BG);
        for y in (8..self.h).step_by(16) {
            for x in (8..self.w).step_by(16) {
                self.pixels[y * self.w + x] = 0x161B24;
            }
        }
    }

    /// Signature minimalist TUI box (`┌─ TITLE ───────────────┐`) with optional right tag!
    pub fn draw_tui_box(
        &mut self,
        r: Rect,
        fill: u32,
        border: u32,
        font: &PixelFont,
        title: Option<(&str, u32)>,
        right_tag: Option<(&str, u32)>,
    ) {
        self.fill_rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, fill);
        self.stroke_rect(r.x, r.y, r.w, r.h, border);
        // Subtle 1px inner corner accents for crisp terminal precision
        self.set_px(r.x, r.y, pal::BG);
        self.set_px(r.x + r.w - 1, r.y, pal::BG);
        self.set_px(r.x, r.y + r.h - 1, pal::BG);
        self.set_px(r.x + r.w - 1, r.y + r.h - 1, pal::BG);

        if let Some((t, col)) = title {
            let tw = font.measure(t, 1);
            let tx = r.x + 10;
            // Break the top border cleanly behind the embedded title
            self.fill_rect(tx - 3, r.y - 4, tw + 6, 10, fill);
            self.fill_rect(tx - 3, r.y - 5, tw + 6, 5, pal::BG);
            font.draw(self, tx, r.y - 6, t, 1, col);
        }

        if let Some((rt, col)) = right_tag {
            let rw = font.measure(rt, 1);
            let rx = r.x + r.w - rw - 10;
            self.fill_rect(rx - 3, r.y - 4, rw + 6, 10, fill);
            self.fill_rect(rx - 3, r.y - 5, rw + 6, 5, pal::BG);
            font.draw(self, rx, r.y - 6, rt, 1, col);
        }
    }

    /// Minimalist crisp TUI button with refined hover highlight & subtle left indicator bar.
    pub fn draw_tui_button(
        &mut self,
        r: Rect,
        fill: u32,
        border: u32,
        accent: u32,
        hovered: bool,
        disabled: bool,
    ) {
        let (bg, bd, bar) = if disabled {
            (pal::BG, 0x1E232E, 0x1E232E)
        } else if hovered {
            (lighten(fill, 16), accent, accent)
        } else {
            (fill, border, accent)
        };
        let dy = if hovered && !disabled { -1 } else { 0 };
        let rr = Rect::new(r.x, r.y + dy, r.w, r.h);

        if hovered && !disabled {
            self.fill_rect_alpha(r.x + 1, r.y + 2, r.w, r.h, pal::SHADOW, 140);
        }
        self.fill_rect(rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, bg);
        self.stroke_rect(rr.x, rr.y, rr.w, rr.h, bd);
        // Subtle 2px accent strip on left edge when active/enabled
        if !disabled && r.w >= 54 {
            self.fill_rect(rr.x + 1, rr.y + 2, 2, rr.h - 4, bar);
        }
        // Crisp 1px chamfered corners
        self.set_px(rr.x, rr.y, pal::BG);
        self.set_px(rr.x + rr.w - 1, rr.y, pal::BG);
        self.set_px(rr.x, rr.y + rr.h - 1, pal::BG);
        self.set_px(rr.x + rr.w - 1, rr.y + rr.h - 1, pal::BG);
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

    /// Strict INTEGER pixel scaling (1x, 2x, 3x...) so every pixel is an exact razor-sharp square.
    pub fn blit_to_window(&self, dst: &mut [u32], dst_w: usize, dst_h: usize) -> (usize, usize, usize, usize) {
        dst.fill(pal::BG);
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

pub fn lighten(c: u32, delta: u32) -> u32 {
    let r = (((c >> 16) & 0xFF) + delta).min(255);
    let g = (((c >> 8) & 0xFF) + delta).min(255);
    let b = ((c & 0xFF) + delta).min(255);
    (r << 16) | (g << 8) | b
}
