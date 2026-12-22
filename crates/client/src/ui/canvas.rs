/// Pure-CPU pixel-art software framebuffer (0% GPU usage!).
/// Internal logical resolution: 340 x 420 pixels -> EXACT 2x integer scaled (680 x 840) on desktop!
pub const LOGICAL_W: usize = 340;
pub const LOGICAL_H: usize = 420;

/// Inscryption-inspired dark candlelit cabin & aged woodcut parchment palette (0x00RRGGBB).
pub mod pal {
    pub const INK: u32 = 0x090707;
    pub const CABIN_DARK: u32 = 0x120D0B;
    pub const CABIN_WOOD: u32 = 0x1D1511;
    pub const WOOD_DEEP: u32 = 0x2B1E17;
    pub const WOOD_MID: u32 = 0x453023;
    pub const WOOD_LIGHT: u32 = 0x6B4B36;
    pub const WOOD_RIM: u32 = 0x946A4B;

    // Aged dark moss/ochre cabin ritual mat (Inscryption tabletop!)
    pub const MAT_SHADOW: u32 = 0x161B15;
    pub const MAT_DARK: u32 = 0x1E251C;
    pub const MAT_MID: u32 = 0x273023;
    pub const MAT_WARM: u32 = 0x333B28;
    pub const SIGIL_LINE: u32 = 0x524A34;

    // Candlelight amber & antique brass
    pub const AMBER_BRIGHT: u32 = 0xFFE28A;
    pub const GOLD_BRIGHT: u32 = 0xF0B949;
    pub const GOLD_MID: u32 = 0xBA822B;
    pub const GOLD_DARK: u32 = 0x6B4315;

    // Inscryption blood ink & crimson wax
    pub const BLOOD_BRIGHT: u32 = 0xEC4646;
    pub const BLOOD_MID: u32 = 0xAD242A;
    pub const BLOOD_DARK: u32 = 0x591217;

    // Moss emerald / sage confirm
    pub const MOSS_BRIGHT: u32 = 0x65C779;
    pub const MOSS_MID: u32 = 0x368049;
    pub const MOSS_DARK: u32 = 0x1C4728;

    // Spirit cyan / violet accents
    pub const SPIRIT_BLUE: u32 = 0x73B8E6;
    pub const ROYAL_PURPLE: u32 = 0x8F4BA8;

    // Aged Inscryption parchment card stock
    pub const PARCHMENT_HI: u32 = 0xF2DFB8;
    pub const PARCHMENT: u32 = 0xE3C794;
    pub const PARCHMENT_MID: u32 = 0xCEAC74;
    pub const PARCHMENT_DARK: u32 = 0xA6814E;
    pub const CARD_INK: u32 = 0x1E1410;
    pub const CARD_BACK: u32 = 0x3D1719;
    pub const CARD_BACK_HI: u32 = 0x592225;

    // Crisp warm bone-ivory typography
    pub const BONE_LIGHT: u32 = 0xF2E5C9;
    pub const BONE_MUTED: u32 = 0xB8A386;
    pub const BONE_DIM: u32 = 0x75634F;
    pub const WHITE: u32 = 0xFFF7E6;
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
            pixels: vec![pal::INK; w * h],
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

    /// Inscryption-style carved timber & brass pixel frame:
    /// crisp ink outline, 3D carved top/left highlight & bottom/right shadow, subtle dithered depth, optional brass corner rivets!
    pub fn draw_carved_panel(
        &mut self,
        r: Rect,
        fill_top: u32,
        fill_bot: u32,
        border_hi: u32,
        border_lo: u32,
        rivets: bool,
    ) {
        // Hard pixel drop shadow
        self.fill_rect_alpha(r.x + 2, r.y + 2, r.w, r.h, pal::INK, 180);

        // Interior with subtle Bayer-dithered vertical tone transition for authentic pixel texture
        for py in (r.y + 2)..(r.y + r.h - 2) {
            let t = (py - r.y) as f32 / r.h.max(1) as f32;
            for px in (r.x + 2)..(r.x + r.w - 2) {
                let dither = bayer2(px, py);
                let col = if t > 0.55 + dither * 0.25 {
                    fill_bot
                } else {
                    fill_top
                };
                self.set_px(px, py, col);
            }
        }

        // Inner 3D carved bevel
        self.fill_rect(r.x + 2, r.y + 1, r.w - 4, 1, border_hi);
        self.fill_rect(r.x + 1, r.y + 2, 1, r.h - 4, border_hi);
        self.fill_rect(r.x + 2, r.y + r.h - 2, r.w - 4, 1, border_lo);
        self.fill_rect(r.x + r.w - 2, r.y + 2, 1, r.h - 4, border_lo);

        // Crisp notched pitch-black outer ink outline
        self.fill_rect(r.x + 1, r.y, r.w - 2, 1, pal::INK);
        self.fill_rect(r.x + 1, r.y + r.h - 1, r.w - 2, 1, pal::INK);
        self.fill_rect(r.x, r.y + 1, 1, r.h - 2, pal::INK);
        self.fill_rect(r.x + r.w - 1, r.y + 1, 1, r.h - 2, pal::INK);

        // 4 brass/bone rivets in corners
        if rivets && r.w >= 24 && r.h >= 20 {
            let coords = [
                (r.x + 3, r.y + 3),
                (r.x + r.w - 5, r.y + 3),
                (r.x + 3, r.y + r.h - 5),
                (r.x + r.w - 5, r.y + r.h - 5),
            ];
            for (rx, ry) in coords {
                self.fill_rect(rx, ry, 2, 2, pal::GOLD_DARK);
                self.set_px(rx, ry, pal::GOLD_BRIGHT);
            }
        }
    }

    /// Tactile Minecraft/Inscryption 3D carved pixel button with highlight lip & shaded bottom edge.
    pub fn draw_pixel_button(
        &mut self,
        r: Rect,
        bg: u32,
        hi: u32,
        sh: u32,
        frame: u32,
        hovered: bool,
        disabled: bool,
    ) {
        let (fill, top_hi, bot_sh, rim) = if disabled {
            (0x241D1A, 0x332924, 0x171210, 0x100C0B)
        } else if hovered {
            (lighten(bg, 18), lighten(hi, 22), sh, pal::AMBER_BRIGHT)
        } else {
            (bg, hi, sh, frame)
        };
        let dy = if hovered && !disabled { -1 } else { 0 };
        let rr = Rect::new(r.x, r.y + dy, r.w, r.h);

        // Ground shadow
        self.fill_rect_alpha(r.x + 1, r.y + 2, r.w, r.h, pal::INK, 190);
        // Body
        self.fill_rect(rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, fill);
        // Top 1px specular highlight & left bevel
        self.fill_rect(rr.x + 2, rr.y + 2, rr.w - 4, 1, top_hi);
        self.fill_rect(rr.x + 2, rr.y + 2, 1, rr.h - 5, top_hi);
        // Bottom 2px carved 3D thickness
        self.fill_rect(rr.x + 2, rr.y + rr.h - 4, rr.w - 4, 2, bot_sh);
        self.fill_rect(rr.x + rr.w - 3, rr.y + 3, 1, rr.h - 6, bot_sh);
        // Inner frame border
        self.stroke_rect(rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, rim);
        // Crisp notched outer ink outline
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

    /// Inscryption dark timber cabin wall backdrop with horizontal wood planks, nail heads & subtle candle vignette.
    pub fn draw_cabin_backdrop(&mut self) {
        let cx = self.w as f32 * 0.5;
        let cy = self.h as f32 * 0.45;
        for y in 0..self.h {
            let plank_idx = y / 18;
            let seam = y % 18 == 0;
            let highlight_row = y % 18 == 1;
            let base = if seam {
                pal::INK
            } else if highlight_row {
                0x261B15
            } else if plank_idx % 2 == 0 {
                0x1C1410
            } else {
                0x19120E
            };

            for x in 0..self.w {
                let mut col = base;
                if !seam {
                    // Subtle wood grain & staggered vertical plank joints
                    let joint_x = ((plank_idx * 97 + 41) % self.w) as i32;
                    if (x as i32 - joint_x).abs() == 0 {
                        col = pal::INK;
                    } else if ((x * 5 + y * 11) % 31 == 0) && !highlight_row {
                        col = darken(col, 6);
                    }
                    // Warm central lantern falloff via Bayer dithering
                    let dx = (x as f32 - cx) / cx;
                    let dy = (y as f32 - cy) / cy;
                    let dist = (dx * dx + dy * dy).sqrt();
                    let d = bayer2(x as i32, y as i32);
                    if dist > 0.92 + d * 0.2 {
                        col = darken(col, 9);
                    } else if dist < 0.45 + d * 0.15 {
                        col = lighten(col, 5);
                    }
                }
                self.pixels[y * self.w + x] = col;
            }
        }
    }

    /// Strict INTEGER pixel scaling (1x, 2x, 3x...) so every pixel is an exact razor-sharp square!
    /// Never distorts pixels with 1.5x fractional scaling.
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
                for rep_y in 0..int_scale {
                    let dst_row_start = (oy + sy * int_scale + rep_y) * dst_w + ox;
                    for sx in 0..self.w {
                        let px = src_row[sx];
                        let dx0 = dst_row_start + sx * int_scale;
                        for rep_x in 0..int_scale {
                            dst[dx0 + rep_x] = px;
                        }
                    }
                }
            }
            (ox, oy, draw_w, draw_h)
        } else {
            // Fallback only if window is shrunk smaller than 340x420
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
