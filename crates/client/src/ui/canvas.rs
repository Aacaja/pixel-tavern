/// Exquisite Hi-Bit Pixel Art Pure-CPU Canvas (Native 16:9 `960 x 540`, 0% GPU!).
/// Crisp 2px pixel-beveled panels, recessed walnut-and-baize pixel tabletop, Bayer-dithered
/// candlelight backdrop with animated corner pixel candles, and razor-sharp nearest-neighbor
/// rotated pixel playing cards!
pub const LOGICAL_W: usize = 960;
pub const LOGICAL_H: usize = 540;

#[allow(dead_code)]
pub mod pal {
    pub const SHADOW: u32 = 0x070508;
    pub const VOID: u32 = 0x0B090C;
    pub const BG_WARM: u32 = 0x161115;

    // Smoked Pixel Obsidian Surfaces
    pub const SURFACE: u32 = 0x151118;
    pub const SURFACE_2: u32 = 0x1E1822;
    pub const SURFACE_3: u32 = 0x28202D;
    pub const RIM: u32 = 0x352B38;
    pub const RIM_HI: u32 = 0x564550;
    pub const INK: u32 = 0x09070A;

    // Recessed Pixel Walnut & Moss-Emerald Baize Tabletop
    pub const WOOD_DARK: u32 = 0x1A100C;
    pub const WOOD: u32 = 0x362218;
    pub const WOOD_HI: u32 = 0x593927;
    pub const FELT_EDGE: u32 = 0x0D1913;
    pub const FELT_MID: u32 = 0x14261D;
    pub const FELT_LIT: u32 = 0x1F392B;
    pub const BRASS: u32 = 0x735A30;

    // 3 Strict Semantic Accents: Antique Candle Gold, Oxblood Crimson, Verdigris Jade
    pub const GOLD_HI: u32 = 0xFCE29C;
    pub const GOLD: u32 = 0xF2C15A;
    pub const GOLD_DIM: u32 = 0xA67B2E;
    pub const GOLD_DARK: u32 = 0x3B2B14;

    pub const CRIMSON_HI: u32 = 0xFF6B78;
    pub const CRIMSON: u32 = 0xD93B49;
    pub const CRIMSON_DARK: u32 = 0x54141C;

    pub const JADE_HI: u32 = 0x7EE0AC;
    pub const JADE: u32 = 0x47B87D;
    pub const JADE_DARK: u32 = 0x153827;

    pub const PLUM: u32 = 0x9D6ED4;

    // Bone-Ivory Ceramic & Parchment
    pub const IVORY_HI: u32 = 0xFAF1DF;
    pub const IVORY: u32 = 0xEFE1C6;
    pub const IVORY_SHADE: u32 = 0xD8C29E;

    // Typography Hierarchy
    pub const TEXT: u32 = 0xF2EAE0;
    pub const TEXT_SUB: u32 = 0xA99E96;
    pub const TEXT_DIM: u32 = 0x6B615C;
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
    backdrop_cache: Vec<u32>,
    pub offset_x: i32,
    pub offset_y: i32,
}

impl Canvas {
    pub fn new(w: usize, h: usize) -> Self {
        let backdrop_cache = build_bayer_candlelight_backdrop(w, h);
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

    /// Blazing-fast memcpy of precomputed Bayer-dithered obsidian candlelight backdrop.
    pub fn clear_backdrop(&mut self) {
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
        self.fill_rect_alpha(x, y, w, h, color, 255);
    }

    pub fn fill_rect_alpha(&mut self, x: i32, y: i32, w: i32, h: i32, color: u32, alpha: u8) {
        if w <= 0 || h <= 0 || alpha == 0 {
            return;
        }
        let x0 = x.max(-self.offset_x);
        let y0 = y.max(-self.offset_y);
        let x1 = (x + w).min(self.w as i32 - self.offset_x);
        let y1 = (y + h).min(self.h as i32 - self.offset_y);
        if x0 >= x1 || y0 >= y1 {
            return;
        }
        if alpha == 255 {
            for py in y0..y1 {
                let row = (py + self.offset_y) as usize * self.w;
                for px in x0..x1 {
                    self.pixels[row + (px + self.offset_x) as usize] = color;
                }
            }
        } else {
            for py in y0..y1 {
                for px in x0..x1 {
                    self.blend_px(px, py, color, alpha);
                }
            }
        }
    }

    /// Crisp 2px pixel outline rectangle.
    pub fn stroke_rect(&mut self, r: Rect, thick: i32, color: u32, alpha: u8) {
        if r.w <= 0 || r.h <= 0 || thick <= 0 {
            return;
        }
        self.fill_rect_alpha(r.x, r.y, r.w, thick, color, alpha);
        self.fill_rect_alpha(r.x, r.y + r.h - thick, r.w, thick, color, alpha);
        self.fill_rect_alpha(r.x, r.y + thick, thick, r.h - thick * 2, color, alpha);
        self.fill_rect_alpha(r.x + r.w - thick, r.y + thick, thick, r.h - thick * 2, color, alpha);
    }

    /// Signature Hi-Bit Stepped Pixel Panel (2px border, top specular bevel, bottom shade bevel, stepped pixel drop shadow!).
    pub fn draw_pixel_panel(&mut self, r: Rect, fill: u32, border: u32, accent_glow: Option<u32>) {
        if let Some(g) = accent_glow {
            self.fill_rect_alpha(r.x - 4, r.y - 4, r.w + 8, r.h + 8, g, 26);
            self.fill_rect_alpha(r.x - 2, r.y - 2, r.w + 4, r.h + 4, g, 42);
        }
        // Crisp stepped pixel drop shadow
        self.fill_rect_alpha(r.x + 2, r.y + r.h, r.w, 6, pal::SHADOW, 200);
        self.fill_rect_alpha(r.x + r.w, r.y + 4, 4, r.h + 2, pal::SHADOW, 140);

        // Panel fill
        self.fill_rect_alpha(r.x, r.y, r.w, r.h, fill, 240);
        // Inner top highlight bevel & bottom dark bevel
        self.fill_rect_alpha(r.x + 2, r.y + 2, r.w - 4, 2, pal::IVORY_HI, 24);
        self.fill_rect_alpha(r.x + 2, r.y + r.h - 4, r.w - 4, 2, pal::SHADOW, 115);
        // Outer crisp 2px pixel rim
        self.stroke_rect(r, 2, border, 255);
    }

    /// Dashed pixel box for empty lobby seats or empty card slots.
    pub fn draw_dashed_box(&mut self, r: Rect, fill: u32, fill_a: u8, dash_col: u32) {
        self.fill_rect_alpha(r.x, r.y, r.w, r.h, fill, fill_a);
        let step = 10;
        let seg = 5;
        let mut x = r.x;
        while x < r.x + r.w {
            let len = seg.min(r.x + r.w - x);
            self.fill_rect_alpha(x, r.y, len, 2, dash_col, 145);
            self.fill_rect_alpha(x, r.y + r.h - 2, len, 2, dash_col, 145);
            x += step;
        }
        let mut y = r.y;
        while y < r.y + r.h {
            let len = seg.min(r.y + r.h - y);
            self.fill_rect_alpha(r.x, y, 2, len, dash_col, 145);
            self.fill_rect_alpha(r.x + r.w - 2, y, 2, len, dash_col, 145);
            y += step;
        }
    }

    /// Crisp pixel diamond (for Chronicle markers, brass track studs, header rules).
    pub fn draw_pixel_diamond(&mut self, cx: i32, cy: i32, r: i32, color: u32, alpha: u8) {
        for dy in -r..=r {
            let span = r - dy.abs();
            self.fill_rect_alpha(cx - span, cy + dy, span * 2 + 1, 1, color, alpha);
        }
    }

    /// Crisp pixel shockwave ring (2px pixel dots arranged in a stepped circle!).
    pub fn draw_pixel_ring(&mut self, cx: f32, cy: f32, radius: f32, color: u32, alpha: u8) {
        let count = ((radius * 0.55) as i32).clamp(16, 48);
        for i in 0..count {
            let a = (i as f32 / count as f32) * std::f32::consts::TAU;
            let px = (cx + a.cos() * radius).round() as i32;
            let py = (cy + a.sin() * radius).round() as i32;
            self.fill_rect_alpha(px - 1, py - 1, 3, 3, color, alpha);
        }
    }

    /// Recessed Carved Pixel Walnut & Bayer-Dithered Moss-Emerald Velvet Tabletop!
    pub fn draw_pixel_tabletop(&mut self, r: Rect, accent_border: Option<u32>) {
        if let Some(g) = accent_border {
            self.fill_rect_alpha(r.x - 4, r.y - 4, r.w + 8, r.h + 8, g, 32);
            self.fill_rect_alpha(r.x - 2, r.y - 2, r.w + 4, r.h + 4, g, 55);
        }
        // Deep stepped pixel drop shadow
        self.fill_rect_alpha(r.x + 2, r.y + r.h, r.w + 2, 8, pal::SHADOW, 220);

        // Outer carved pixel walnut rail
        self.fill_rect(r.x, r.y, r.w, r.h, pal::WOOD);
        self.fill_rect_alpha(r.x + 2, r.y + 2, r.w - 4, 2, pal::GOLD_HI, 48);
        self.fill_rect(r.x + 2, r.y + r.h - 4, r.w - 4, 2, pal::WOOD_DARK);
        self.stroke_rect(r, 2, accent_border.unwrap_or(pal::WOOD_HI), 255);

        // Recessed velvet baize well (8px inside wood rail)
        let felt = Rect::new(r.x + 8, r.y + 8, r.w - 16, r.h - 16);
        let cx = felt.x as f32 + felt.w as f32 * 0.5;
        let cy = felt.y as f32 + felt.h as f32 * 0.44;
        let rx = (felt.w as f32 * 0.55).max(1.0);
        let ry = (felt.h as f32 * 0.65).max(1.0);
        const BAYER: [i32; 16] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

        // Fill on 2x2 pixel blocks for ultra-fast & crisp pixel-art baize texture!
        let mut py = felt.y;
        while py < felt.y + felt.h {
            let ny = ((py as f32 - cy) / ry).abs();
            let mut px = felt.x;
            while px < felt.x + felt.w {
                let nx = ((px as f32 - cx) / rx).abs();
                let d = (nx * nx + ny * ny).sqrt();
                let bx = ((px - felt.x) / 2) & 3;
                let by = ((py - felt.y) / 2) & 3;
                let threshold = (BAYER[(by * 4 + bx) as usize] as f32 / 16.0 - 0.5) * 0.14;
                let t = (1.0 - d + threshold).clamp(0.0, 1.0);
                let col = if t > 0.62 {
                    pal::FELT_LIT
                } else if t > 0.28 {
                    pal::FELT_MID
                } else {
                    pal::FELT_EDGE
                };
                let bw = 2.min(felt.x + felt.w - px);
                let bh = 2.min(felt.y + felt.h - py);
                self.fill_rect(px, py, bw, bh, col);
                px += 2;
            }
            py += 2;
        }

        // Recessed inner drop shadow along top/sides of felt
        self.fill_rect_alpha(felt.x, felt.y, felt.w, 6, pal::SHADOW, 135);
        self.fill_rect_alpha(felt.x, felt.y, 4, felt.h, pal::SHADOW, 90);
        self.fill_rect_alpha(felt.x + felt.w - 4, felt.y, 4, felt.h, pal::SHADOW, 90);
        self.stroke_rect(felt, 2, 0x09120D, 255);

        // Inlaid antique-brass pixel track + 4 corner diamond studs
        let track = Rect::new(felt.x + 10, felt.y + 10, felt.w - 20, felt.h - 20);
        self.stroke_rect(track, 1, pal::BRASS, 155);
        for (dx, dy) in [
            (track.x + 1, track.y + 1),
            (track.x + track.w - 2, track.y + 1),
            (track.x + 1, track.y + track.h - 2),
            (track.x + track.w - 2, track.y + track.h - 2),
        ] {
            self.draw_pixel_diamond(dx, dy, 3, pal::GOLD_DIM, 220);
        }
    }

    /// Atmospheric Flickering Corner Pixel Candles (with circular Bayer-dithered warm halos & brass saucers!).
    pub fn draw_corner_candles(&mut self, phase: u32) {
        let positions = [(22, LOGICAL_H as i32 - 36, phase), (LOGICAL_W as i32 - 34, LOGICAL_H as i32 - 36, phase + 2)];
        let s = 3; // crisp 3px pixel block
        for (x, y, f) in positions {
            let flick = (f % 4) as i32;
            let rad = if flick == 0 { 11 } else if flick == 2 { 10 } else { 9 };
            let fcx = x + s;
            let fcy = y - s * 2;
            for dy in -rad..=rad {
                for dx in -rad..=rad {
                    let d = ((dx * dx + dy * dy) as f32).sqrt();
                    if d > rad as f32 {
                        continue;
                    }
                    if d > rad as f32 * 0.58 && ((dx + dy) & 1) != 0 {
                        continue;
                    }
                    let a = if d < 4.0 { 38 } else if d < 7.0 { 20 } else { 10 };
                    self.fill_rect_alpha(fcx + dx * s, fcy + dy * s, s, s, pal::GOLD, a);
                }
            }
            // Brass saucer dish
            self.fill_rect(x - 2 * s, y + 6 * s, 7 * s, s, 0x5C4321);
            self.fill_rect(x - s, y + 5 * s, 5 * s, s, 0xB88635);
            // Melted wax pillar
            self.fill_rect(x, y, 3 * s, 5 * s, 0xE8D7B8);
            self.fill_rect(x, y, s, 4 * s, pal::IVORY_HI);
            self.fill_rect(x + 2 * s, y + s, s, 4 * s, 0xC2A882);
            // Flickering pixel flame
            let fx = if flick == 1 { x } else if flick == 3 { x + 2 * s } else { x + s };
            self.fill_rect(x + s, y - 3 * s, s, 3 * s, 0xE87330);
            self.fill_rect(fx, y - 4 * s, s, 2 * s, 0xE87330);
            self.fill_rect(x + s, y - 2 * s, s, 2 * s, pal::GOLD_HI);
        }
    }

    /// Razor-sharp NEAREST-NEIGHBOR rotated RGBA pixel-art blitter (keeps crisp pixel blocks at any angle!).
    pub fn blit_rotated_nearest(
        &mut self,
        src: &[u32],
        sw: usize,
        sh: usize,
        dst_cx: f32,
        dst_cy: f32,
        angle_rad: f32,
        scale_x: f32,
        scale_y: f32,
    ) {
        if scale_x.abs() < 0.04 || scale_y.abs() < 0.04 {
            return;
        }
        let cos_a = angle_rad.cos();
        let sin_a = angle_rad.sin();
        let hw = sw as f32 * 0.5 * scale_x;
        let hh = sh as f32 * 0.5 * scale_y;
        let bound_x = hw.abs() * cos_a.abs() + hh.abs() * sin_a.abs() + 2.0;
        let bound_y = hw.abs() * sin_a.abs() + hh.abs() * cos_a.abs() + 2.0;

        let x0 = (dst_cx - bound_x).floor().max(0.0) as i32;
        let y0 = (dst_cy - bound_y).floor().max(0.0) as i32;
        let x1 = (dst_cx + bound_x).ceil().min(self.w as f32) as i32;
        let y1 = (dst_cy + bound_y).ceil().min(self.h as f32) as i32;

        let inv_sx = 1.0 / scale_x;
        let inv_sy = 1.0 / scale_y;
        let scx = sw as f32 * 0.5;
        let scy = sh as f32 * 0.5;

        for py in y0..y1 {
            let dy = (py as f32 + 0.5) - dst_cy;
            for px in x0..x1 {
                let dx = (px as f32 + 0.5) - dst_cx;
                let rx = (dx * cos_a + dy * sin_a) * inv_sx + scx;
                let ry = (-dx * sin_a + dy * cos_a) * inv_sy + scy;
                if rx < 0.0 || ry < 0.0 || rx >= sw as f32 || ry >= sh as f32 {
                    continue;
                }
                let p = src[(ry as usize) * sw + (rx as usize)];
                let a = ((p >> 24) & 0xFF) as u8;
                if a > 127 {
                    self.set_px(px, py, p & 0x00FF_FFFF);
                } else if a > 8 {
                    self.blend_px(px, py, p & 0x00FF_FFFF, a);
                }
            }
        }
    }

    /// Blit native 960x540 pixel canvas to physical window cleanly.
    pub fn blit_to_window(&self, dst: &mut [u32], dst_w: usize, dst_h: usize) -> (usize, usize, usize, usize) {
        if dst_w == self.w && dst_h == self.h {
            dst.copy_from_slice(&self.pixels);
            return (0, 0, dst_w, dst_h);
        }
        dst.fill(pal::VOID);
        if dst_w == 0 || dst_h == 0 {
            return (0, 0, 0, 0);
        }
        let scale = (dst_w as f32 / self.w as f32).min(dst_h as f32 / self.h as f32);
        let draw_w = ((self.w as f32 * scale).round() as usize).clamp(1, dst_w);
        let draw_h = ((self.h as f32 * scale).round() as usize).clamp(1, dst_h);
        let ox = (dst_w - draw_w) / 2;
        let oy = (dst_h - draw_h) / 2;

        for y in 0..draw_h {
            let sy = (y * self.h) / draw_h;
            let src_row = &self.pixels[sy * self.w..(sy + 1) * self.w];
            let dst_start = (oy + y) * dst_w + ox;
            for x in 0..draw_w {
                let sx = (x * self.w) / draw_w;
                dst[dst_start + x] = src_row[sx];
            }
        }
        (ox, oy, draw_w, draw_h)
    }
}

/// Precomputed ONCE at startup: authentic Bayer 4x4 pixel-dithered obsidian candlelight vignette (on 2x2 pixel grid!).
fn build_bayer_candlelight_backdrop(w: usize, h: usize) -> Vec<u32> {
    let mut buf = vec![pal::VOID; w * h];
    const BAYER: [i32; 16] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    let cx = w as f32 * 0.40;
    let cy = h as f32 * 0.46;
    let rx = w as f32 * 0.62;
    let ry = h as f32 * 0.72;

    let mut y = 0;
    while y < h {
        let mut x = 0;
        while x < w {
            let d = (((x as f32 - cx) / rx).hypot((y as f32 - cy) / ry)).min(1.5);
            let warm = (1.0 - d).max(0.0);
            let b = (BAYER[((y / 2) & 3) * 4 + ((x / 2) & 3)] as f32 / 16.0 - 0.5) * 0.09;
            let t = (warm * warm + b).clamp(0.0, 1.0);
            let r = (11.0 + t * 22.0) as u32;
            let g = (9.0 + t * 14.0) as u32;
            let bl = (12.0 + t * 10.0) as u32;
            let col = (r << 16) | (g << 8) | bl;
            for dy in 0..2 {
                if y + dy < h {
                    for dx in 0..2 {
                        if x + dx < w {
                            buf[(y + dy) * w + (x + dx)] = col;
                        }
                    }
                }
            }
            x += 2;
        }
        y += 2;
    }

    // Subtle static floating amber pixel ember motes (zero runtime cost!)
    let motes = [
        (88, 64, true), (212, 38, false), (410, 84, true), (676, 48, false),
        (890, 92, true), (156, 488, false), (620, 492, true), (796, 444, false),
    ];
    for &(mx, my, bright) in &motes {
        let col = if bright { 0x6B5129 } else { 0x45311B };
        for dy in 0..3 {
            for dx in 0..3 {
                if mx + dx < w && my + dy < h {
                    buf[(my + dy) * w + (mx + dx)] = col;
                }
            }
        }
    }
    buf
}
