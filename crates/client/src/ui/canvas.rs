/// High-Craft Pure-CPU Native 16:9 (960 x 540) Anti-Aliased Software Canvas (0% GPU!).
/// Supports analytical SDF rounded rectangles, Fresnel smoked-glass panels, soft multi-layer shadows,
/// smooth bilinear affine-rotated cards, and precomputed organic film-grain obsidian candlelight backdrop.
pub const LOGICAL_W: usize = 960;
pub const LOGICAL_H: usize = 540;

/// Restrained Modern Noir × Inscryption Candlelight & Smoked-Glass Palette (0x00RRGGBB).
#[allow(dead_code)]
pub mod pal {
    pub const SHADOW: u32 = 0x040305;
    pub const BG_EDGE: u32 = 0x09080B;
    pub const BG_DEEP: u32 = 0x0E0C10;
    pub const BG_WARM: u32 = 0x1A1412;

    // Smoked Obsidian Glass surfaces
    pub const GLASS_DARK: u32 = 0x131116;
    pub const GLASS_MID: u32 = 0x1B1820;
    pub const GLASS_HI: u32 = 0x25212C;
    pub const GLASS_RIM_TOP: u32 = 0x5A4E4C;
    pub const GLASS_RIM: u32 = 0x2E2833;

    // Candlelit Ritual Tabletop (deep walnut rail + muted forest-emerald velvet felt)
    pub const TABLE_WOOD_HI: u32 = 0x3D2E25;
    pub const TABLE_WOOD: u32 = 0x261C17;
    pub const TABLE_WOOD_DARK: u32 = 0x140E0C;
    pub const TABLE_RIM: u32 = 0x4D3B2C;
    pub const TABLE_EDGE: u32 = 0x0C1511;
    pub const TABLE_MID: u32 = 0x13221B;
    pub const TABLE_CENTER: u32 = 0x1D3327;
    pub const TABLE_LINE: u32 = 0x5C4A32;

    // Restrained Antique Champagne Gold & Warm Amber
    pub const AMBER: u32 = 0xF5D58E;
    pub const GOLD: u32 = 0xD6A957;
    pub const GOLD_DIM: u32 = 0x7A5C2C;

    // Deep Cinema Oxblood Crimson
    pub const CRIMSON_HI: u32 = 0xE6505A;
    pub const CRIMSON: u32 = 0xA82B36;
    pub const CRIMSON_DARK: u32 = 0x4E141A;

    // Calm Verdigris / Sage Emerald (restrained, never loud neon!)
    pub const SAGE_HI: u32 = 0x76CFA0;
    pub const SAGE: u32 = 0x45996F;
    pub const SAGE_DARK: u32 = 0x1A3829;

    // Restrained Arcane Violet / Slate Blue
    pub const PLUM: u32 = 0x9B6BC9;
    pub const COBALT: u32 = 0x6F9CE6;

    // Luxury Bone-Ivory Ceramic (primary buttons & parchment cards)
    pub const IVORY_HI: u32 = 0xFAF3E6;
    pub const IVORY: u32 = 0xEFE4CF;
    pub const IVORY_SHADE: u32 = 0xD9C8AA;
    pub const IVORY_DARK: u32 = 0xB39E7C;
    pub const INK: u32 = 0x141116;

    // Typography hierarchy
    pub const TEXT: u32 = 0xF0EAE0;
    pub const TEXT_SUB: u32 = 0xA69C92;
    pub const TEXT_DIM: u32 = 0x665E58;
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

    pub fn center(&self) -> (f32, f32) {
        (self.x as f32 + self.w as f32 * 0.5, self.y as f32 + self.h as f32 * 0.5)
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
        let backdrop_cache = build_obsidian_candlelight_backdrop(w, h);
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

    /// Blazing-fast memcpy of precomputed warm obsidian candlelight backdrop + film grain.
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
        for py in y..(y + h) {
            for px in x..(x + w) {
                self.blend_px(px, py, color, alpha);
            }
        }
    }

    /// Analytical anti-aliased SDF rounded rectangle with optional 1px hairline stroke & top Fresnel catch.
    pub fn draw_rounded_rect(
        &mut self,
        r: Rect,
        radius: f32,
        fill: u32,
        fill_alpha: u8,
        border: Option<(u32, u8)>,
        fresnel_top: Option<(u32, u8)>,
    ) {
        if r.w <= 0 || r.h <= 0 {
            return;
        }
        let rad = radius.min(r.w as f32 * 0.5).min(r.h as f32 * 0.5);
        let hw = r.w as f32 * 0.5;
        let hh = r.h as f32 * 0.5;
        let cx = r.x as f32 + hw;
        let cy = r.y as f32 + hh;
        let bx = hw - rad;
        let by = hh - rad;

        let x0 = (r.x - 1).max(0);
        let y0 = (r.y - 1).max(0);
        let x1 = (r.x + r.w + 1).min(self.w as i32);
        let y1 = (r.y + r.h + 1).min(self.h as i32);

        for py in y0..y1 {
            let dy_raw = (py as f32 + 0.5) - cy;
            let qy = dy_raw.abs() - by;
            let top_factor = ((1.0 - ((py - r.y) as f32 / (r.h.max(1) as f32 * 0.35))).clamp(0.0, 1.0));
            for px in x0..x1 {
                let qx = ((px as f32 + 0.5) - cx).abs() - bx;
                let dist = qx.max(0.0).hypot(qy.max(0.0)) + qx.max(qy).min(0.0) - rad;

                // Anti-aliased coverage (0.0 outside .. 1.0 inside)
                let cov = (0.5 - dist).clamp(0.0, 1.0);
                if cov <= 0.004 {
                    continue;
                }

                if fill_alpha > 0 {
                    let a = (cov * fill_alpha as f32).round() as u8;
                    self.blend_px(px, py, fill, a);
                }

                // Crisp 1px anti-aliased inner hairline border
                if dist > -1.35 && dist <= 0.45 {
                    let ring = (1.0 - (dist + 0.45).abs() / 0.95).clamp(0.0, 1.0);
                    if let Some((bcol, ba)) = border {
                        let a = (ring * ba as f32).round() as u8;
                        self.blend_px(px, py, bcol, a);
                    }
                    // Top Fresnel luminous catch (Apple Liquid Glass / Obsidian Ceramic rim!)
                    if top_factor > 0.05 {
                        if let Some((fcol, fa)) = fresnel_top {
                            let a = (ring * top_factor * fa as f32).round() as u8;
                            self.blend_px(px, py, fcol, a);
                        }
                    }
                }
            }
        }
    }

    /// Soft feathered ambient drop shadow under elevated panels & cards.
    pub fn draw_soft_shadow(&mut self, r: Rect, radius: f32, spread: i32, offset_y: i32, max_alpha: u8) {
        let sr = Rect::new(r.x - spread, r.y + offset_y - spread / 2, r.w + spread * 2, r.h + spread * 2);
        let rad = (radius + spread as f32).min(sr.w as f32 * 0.5).min(sr.h as f32 * 0.5);
        let hw = r.w as f32 * 0.5;
        let hh = r.h as f32 * 0.5;
        let cx = r.x as f32 + hw;
        let cy = (r.y + offset_y) as f32 + hh;
        let bx = (hw - radius).max(0.0);
        let by = (hh - radius).max(0.0);
        let inv_blur = 1.0 / (spread.max(1) as f32 * 1.45);

        let x0 = sr.x.max(0);
        let y0 = sr.y.max(0);
        let x1 = (sr.x + sr.w).min(self.w as i32);
        let y1 = (sr.y + sr.h).min(self.h as i32);
        let _ = rad;

        for py in y0..y1 {
            let qy = ((py as f32 + 0.5) - cy).abs() - by;
            for px in x0..x1 {
                let qx = ((px as f32 + 0.5) - cx).abs() - bx;
                let dist = qx.max(0.0).hypot(qy.max(0.0)) + qx.max(qy).min(0.0) - radius;
                if dist <= 0.0 {
                    self.blend_px(px, py, pal::SHADOW, max_alpha);
                } else {
                    let t = (1.0 - dist * inv_blur).clamp(0.0, 1.0);
                    if t > 0.01 {
                        let a = (t * t * max_alpha as f32) as u8;
                        self.blend_px(px, py, pal::SHADOW, a);
                    }
                }
            }
        }
    }

    /// Signature Atelier Smoked-Glass Panel (multi-layer shadow + translucent obsidian fill + Fresnel top rim).
    pub fn draw_glass_panel(
        &mut self,
        r: Rect,
        radius: f32,
        fill: u32,
        alpha: u8,
        accent_border: Option<u32>,
    ) {
        self.draw_soft_shadow(r, radius, 8, 5, 115);
        let border = accent_border.unwrap_or(pal::GLASS_RIM);
        let border_a = if accent_border.is_some() { 215 } else { 185 };
        let fresnel_col = accent_border.unwrap_or(pal::AMBER);
        let fresnel_a = if accent_border.is_some() { 110 } else { 42 };
        self.draw_rounded_rect(
            r,
            radius,
            fill,
            alpha,
            Some((border, border_a)),
            Some((fresnel_col, fresnel_a)),
        );
    }

    /// Soft radial atmospheric light glow (for candle pools, crimson danger aura, gold accents).
    pub fn draw_radial_glow(&mut self, cx: i32, cy: i32, radius: i32, color: u32, max_alpha: u8) {
        if radius <= 0 || max_alpha == 0 {
            return;
        }
        let r2 = (radius * radius) as f32;
        let x0 = (cx - radius).max(0);
        let y0 = (cy - radius).max(0);
        let x1 = (cx + radius).min(self.w as i32);
        let y1 = (cy + radius).min(self.h as i32);
        for py in y0..y1 {
            let dy = (py - cy) as f32;
            let dy2 = dy * dy;
            for px in x0..x1 {
                let dx = (px - cx) as f32;
                let d2 = dx * dx + dy2;
                if d2 < r2 {
                    let t = 1.0 - (d2 / r2).sqrt();
                    let a = (t * t * max_alpha as f32) as u8;
                    self.blend_px(px, py, color, a);
                }
            }
        }
    }

    /// Anti-aliased SDF filled circle.
    pub fn draw_aa_circle(&mut self, cx: f32, cy: f32, radius: f32, color: u32, alpha: u8) {
        let x0 = (cx - radius - 1.5).floor().max(0.0) as i32;
        let y0 = (cy - radius - 1.5).floor().max(0.0) as i32;
        let x1 = (cx + radius + 1.5).ceil().min(self.w as f32) as i32;
        let y1 = (cy + radius + 1.5).ceil().min(self.h as f32) as i32;
        for py in y0..y1 {
            let dy = (py as f32 + 0.5) - cy;
            for px in x0..x1 {
                let dx = (px as f32 + 0.5) - cx;
                let d = dx.hypot(dy) - radius;
                let cov = (0.5 - d).clamp(0.0, 1.0);
                if cov > 0.01 {
                    self.blend_px(px, py, color, (cov * alpha as f32) as u8);
                }
            }
        }
    }

    /// Anti-aliased SDF capsule line segment.
    pub fn draw_aa_line(
        &mut self,
        x0: f32,
        y0: f32,
        x1: f32,
        y1: f32,
        thickness: f32,
        color: u32,
        alpha: u8,
    ) {
        let half = thickness * 0.5;
        let pad = half + 1.5;
        let min_x = (x0.min(x1) - pad).floor().max(0.0) as i32;
        let min_y = (y0.min(y1) - pad).floor().max(0.0) as i32;
        let max_x = (x0.max(x1) + pad).ceil().min(self.w as f32) as i32;
        let max_y = (y0.max(y1) + pad).ceil().min(self.h as f32) as i32;
        let vx = x1 - x0;
        let vy = y1 - y0;
        let len2 = (vx * vx + vy * vy).max(0.0001);
        for py in min_y..max_y {
            let fy = py as f32 + 0.5;
            for px in min_x..max_x {
                let fx = px as f32 + 0.5;
                let t = (((fx - x0) * vx + (fy - y0) * vy) / len2).clamp(0.0, 1.0);
                let dx = fx - (x0 + vx * t);
                let dy = fy - (y0 + vy * t);
                let d = dx.hypot(dy) - half;
                let cov = (0.5 - d).clamp(0.0, 1.0);
                if cov > 0.01 {
                    self.blend_px(px, py, color, (cov * alpha as f32) as u8);
                }
            }
        }
    }

    /// Anti-aliased SDF filled diamond (lozenge) for tarot emblems & status dots.
    pub fn draw_aa_diamond(&mut self, cx: f32, cy: f32, rx: f32, ry: f32, color: u32, alpha: u8) {
        let x0 = (cx - rx - 1.5).floor().max(0.0) as i32;
        let y0 = (cy - ry - 1.5).floor().max(0.0) as i32;
        let x1 = (cx + rx + 1.5).ceil().min(self.w as f32) as i32;
        let y1 = (cy + ry + 1.5).ceil().min(self.h as f32) as i32;
        let scale = rx.min(ry).max(1.0);
        for py in y0..y1 {
            let dy = ((py as f32 + 0.5) - cy).abs() / ry.max(0.5);
            for px in x0..x1 {
                let dx = ((px as f32 + 0.5) - cx).abs() / rx.max(0.5);
                let d = (dx + dy - 1.0) * scale * 0.707;
                let cov = (0.5 - d).clamp(0.0, 1.0);
                if cov > 0.01 {
                    self.blend_px(px, py, color, (cov * alpha as f32) as u8);
                }
            }
        }
    }

    /// Anti-aliased SDF filled triangle (winding-independent via edge distances).
    pub fn draw_aa_triangle(
        &mut self,
        ax: f32,
        ay: f32,
        bx: f32,
        by: f32,
        cx: f32,
        cy: f32,
        color: u32,
        alpha: u8,
    ) {
        let min_x = (ax.min(bx).min(cx) - 1.5).floor().max(0.0) as i32;
        let min_y = (ay.min(by).min(cy) - 1.5).floor().max(0.0) as i32;
        let max_x = (ax.max(bx).max(cx) + 1.5).ceil().min(self.w as f32) as i32;
        let max_y = (ay.max(by).max(cy) + 1.5).ceil().min(self.h as f32) as i32;

        // Ensure counter-clockwise orientation for consistent signed edge distances
        let area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        let (p0, p1, p2) = if area >= 0.0 {
            ((ax, ay), (bx, by), (cx, cy))
        } else {
            ((ax, ay), (cx, cy), (bx, by))
        };

        let edge_dist = |px: f32, py: f32, u: (f32, f32), v: (f32, f32)| -> f32 {
            let ex = v.0 - u.0;
            let ey = v.1 - u.1;
            let len = ex.hypot(ey).max(0.0001);
            ((px - u.0) * ey - (py - u.1) * ex) / len
        };

        for py in min_y..max_y {
            let fy = py as f32 + 0.5;
            for px in min_x..max_x {
                let fx = px as f32 + 0.5;
                let d0 = edge_dist(fx, fy, p0, p1);
                let d1 = edge_dist(fx, fy, p1, p2);
                let d2 = edge_dist(fx, fy, p2, p0);
                let d = d0.max(d1).max(d2);
                let cov = (0.5 - d).clamp(0.0, 1.0);
                if cov > 0.01 {
                    self.blend_px(px, py, color, (cov * alpha as f32) as u8);
                }
            }
        }
    }

    /// Sculpted Recessed Walnut-and-Velvet Noir Tavern Tabletop (depth, inner lip shadow, brass track!).
    pub fn draw_recessed_tabletop(&mut self, r: Rect, accent_glow: Option<u32>) {
        // Grounded deep cast shadow
        self.draw_soft_shadow(r, 24.0, 14, 8, 165);
        if let Some(g) = accent_glow {
            self.draw_radial_glow(r.x + r.w / 2, r.y + r.h / 2, (r.w as f32 * 0.48) as i32, g, 30);
        }

        // Outer beveled smoked-walnut wooden table rail
        self.draw_rounded_rect(
            r,
            24.0,
            pal::TABLE_WOOD,
            252,
            Some((accent_glow.unwrap_or(pal::TABLE_RIM), 215)),
            Some((pal::AMBER, 82)),
        );
        // Inner dark walnut lip bevel
        let lip = Rect::new(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
        self.draw_rounded_rect(
            lip,
            20.0,
            pal::TABLE_WOOD_DARK,
            245,
            Some((0x080607, 230)),
            None,
        );

        // Recessed velvet baize well with overhead candlelit radial gradient + subtle velvet nap
        let felt = Rect::new(r.x + 8, r.y + 8, r.w - 16, r.h - 16);
        let rad = 17.0f32;
        let hw = felt.w as f32 * 0.5;
        let hh = felt.h as f32 * 0.5;
        let cx = felt.x as f32 + hw;
        let cy = felt.y as f32 + hh;
        let bx = (hw - rad).max(0.0);
        let by = (hh - rad).max(0.0);
        let x0 = felt.x.max(0);
        let y0 = felt.y.max(0);
        let x1 = (felt.x + felt.w).min(self.w as i32);
        let y1 = (felt.y + felt.h).min(self.h as i32);

        for py in y0..y1 {
            let fy = py as f32 + 0.5;
            let qy = (fy - cy).abs() - by;
            let ny = (fy - (cy - hh * 0.12)) / (hh * 1.15);
            for px in x0..x1 {
                let fx = px as f32 + 0.5;
                let qx = (fx - cx).abs() - bx;
                let dist = qx.max(0.0).hypot(qy.max(0.0)) + qx.max(qy).min(0.0) - rad;
                let cov = (0.5 - dist).clamp(0.0, 1.0);
                if cov <= 0.01 {
                    continue;
                }
                let nx = (fx - cx) / (hw * 0.95);
                let radial = (1.0 - (nx * nx + ny * ny).sqrt()).clamp(0.0, 1.0);
                let pool = radial.powf(1.35);
                let mut col = mix_color(pal::TABLE_EDGE, pal::TABLE_CENTER, pool);
                // Subtle diagonal woven baize texture
                if ((px + py) & 3) == 0 {
                    col = mix_color(col, pal::TABLE_MID, 0.25);
                }
                // Recessed inner drop shadow along outer 10px of felt edge
                if dist > -10.0 {
                    let edge_t = ((dist + 10.0) / 10.0).clamp(0.0, 1.0);
                    col = mix_color(col, pal::SHADOW, edge_t * 0.62);
                }
                self.blend_px(px, py, col, (cov * 255.0) as u8);
            }
        }

        // Delicate inlaid antique-brass ritual track & 4 corner diamond studs
        let track = Rect::new(felt.x + 12, felt.y + 11, felt.w - 24, felt.h - 22);
        self.draw_rounded_rect(track, 13.0, 0, 0, Some((pal::TABLE_LINE, 145)), Some((pal::GOLD, 55)));
        for (dx, dy) in [
            (track.x + 12, track.y + 12),
            (track.x + track.w - 12, track.y + 12),
            (track.x + 12, track.y + track.h - 12),
            (track.x + track.w - 12, track.y + track.h - 12),
        ] {
            self.draw_aa_diamond(dx as f32, dy as f32, 3.2, 3.2, pal::GOLD_DIM, 155);
        }
    }

    /// Anti-aliased SDF ring outline (for shockwaves & metallic rings).
    pub fn draw_aa_ring(&mut self, cx: f32, cy: f32, radius: f32, thickness: f32, color: u32, alpha: u8) {
        let half = thickness * 0.5;
        let outer = radius + half + 1.5;
        let x0 = (cx - outer).floor().max(0.0) as i32;
        let y0 = (cy - outer).floor().max(0.0) as i32;
        let x1 = (cx + outer).ceil().min(self.w as f32) as i32;
        let y1 = (cy + outer).ceil().min(self.h as f32) as i32;
        for py in y0..y1 {
            let dy = (py as f32 + 0.5) - cy;
            for px in x0..x1 {
                let dx = (px as f32 + 0.5) - cx;
                let d = (dx.hypot(dy) - radius).abs() - half;
                let cov = (0.5 - d).clamp(0.0, 1.0);
                if cov > 0.01 {
                    self.blend_px(px, py, color, (cov * alpha as f32) as u8);
                }
            }
        }
    }

    /// Draw a smooth rotated offscreen RGBA sprite (for tilted fanned 3D playing cards!).
    /// `src` stores packed `0xAARRGGBB` pixels of size `sw x sh`.
    pub fn blit_rotated_rgba(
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
        if scale_x.abs() < 0.02 || scale_y.abs() < 0.02 {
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
                // Inverse rotate into source card coordinates
                let rx = (dx * cos_a + dy * sin_a) * inv_sx + scx;
                let ry = (-dx * sin_a + dy * cos_a) * inv_sy + scy;
                if rx < 0.0 || ry < 0.0 || rx >= (sw as f32 - 1.0) || ry >= (sh as f32 - 1.0) {
                    continue;
                }
                let ix = rx as usize;
                let iy = ry as usize;
                let fx = rx - ix as f32;
                let fy = ry - iy as f32;

                let p00 = src[iy * sw + ix];
                let p10 = src[iy * sw + ix + 1];
                let p01 = src[(iy + 1) * sw + ix];
                let p11 = src[(iy + 1) * sw + ix + 1];

                // Fast bilinear interpolation of ARGB
                let w00 = (1.0 - fx) * (1.0 - fy);
                let w10 = fx * (1.0 - fy);
                let w01 = (1.0 - fx) * fy;
                let w11 = fx * fy;

                let a = (((p00 >> 24) & 0xFF) as f32 * w00
                    + ((p10 >> 24) & 0xFF) as f32 * w10
                    + ((p01 >> 24) & 0xFF) as f32 * w01
                    + ((p11 >> 24) & 0xFF) as f32 * w11) as u8;
                if a < 4 {
                    continue;
                }
                let r = (((p00 >> 16) & 0xFF) as f32 * w00
                    + ((p10 >> 16) & 0xFF) as f32 * w10
                    + ((p01 >> 16) & 0xFF) as f32 * w01
                    + ((p11 >> 16) & 0xFF) as f32 * w11) as u32;
                let g = (((p00 >> 8) & 0xFF) as f32 * w00
                    + ((p10 >> 8) & 0xFF) as f32 * w10
                    + ((p01 >> 8) & 0xFF) as f32 * w01
                    + ((p11 >> 8) & 0xFF) as f32 * w11) as u32;
                let b = ((p00 & 0xFF) as f32 * w00
                    + (p10 & 0xFF) as f32 * w10
                    + (p01 & 0xFF) as f32 * w01
                    + (p11 & 0xFF) as f32 * w11) as u32;

                self.blend_px(px, py, (r << 16) | (g << 8) | b, a);
            }
        }
    }

    /// Blit native 960x540 canvas to physical window (fast 1:1 direct copy when matched, clean aspect fit when resized).
    pub fn blit_to_window(&self, dst: &mut [u32], dst_w: usize, dst_h: usize) -> (usize, usize, usize, usize) {
        if dst_w == self.w && dst_h == self.h {
            dst.copy_from_slice(&self.pixels);
            return (0, 0, dst_w, dst_h);
        }
        dst.fill(pal::BG_EDGE);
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

/// Precomputed ONCE at startup: atmospheric obsidian candlelight studio backdrop with fine organic film grain.
fn build_obsidian_candlelight_backdrop(w: usize, h: usize) -> Vec<u32> {
    let mut buf = vec![pal::BG_EDGE; w * h];
    let cx1 = w as f32 * 0.36;
    let cy1 = h as f32 * 0.44;
    let cx2 = w as f32 * 0.78;
    let cy2 = h as f32 * 0.25;

    let mut hash_state: u32 = 0xA511_E9B3;
    for y in 0..h {
        for x in 0..w {
            let d1 = (((x as f32 - cx1) / (w as f32 * 0.55)).hypot((y as f32 - cy1) / (h as f32 * 0.65))).clamp(0.0, 1.4);
            let d2 = (((x as f32 - cx2) / (w as f32 * 0.45)).hypot((y as f32 - cy2) / (h as f32 * 0.55))).clamp(0.0, 1.4);

            // Warm candlelight amber-umber glow on left/center table, subtle cool midnight slate on right
            let warm = (1.0 - d1).max(0.0).powf(1.8);
            let cool = (1.0 - d2).max(0.0).powf(2.0);

            hash_state = hash_state.wrapping_mul(1664525).wrapping_add(1013904223);
            let grain = (((hash_state >> 24) & 0x07) as i32) - 3;

            let r = (10.0 + warm * 28.0 + cool * 6.0) as i32 + grain;
            let g = (10.0 + warm * 20.0 + cool * 9.0) as i32 + grain;
            let b = (13.0 + warm * 14.0 + cool * 18.0) as i32 + grain;

            let rr = r.clamp(5, 255) as u32;
            let gg = g.clamp(5, 255) as u32;
            let bb = b.clamp(7, 255) as u32;
            buf[y * w + x] = (rr << 16) | (gg << 8) | bb;
        }
    }
    // Subtle soft atmospheric warm candlelit bokeh motes baked into static backdrop (0% runtime CPU!)
    let motes: &[(f32, f32, f32, u8)] = &[
        (92.0, 96.0, 26.0, 10),
        (430.0, 74.0, 32.0, 8),
        (160.0, 470.0, 38.0, 11),
        (595.0, 495.0, 34.0, 9),
        (890.0, 118.0, 28.0, 7),
        (780.0, 480.0, 30.0, 8),
    ];
    for &(mx, my, rad, max_a) in motes {
        let x0 = (mx - rad).floor().max(0.0) as usize;
        let y0 = (my - rad).floor().max(0.0) as usize;
        let x1 = (mx + rad).ceil().min(w as f32) as usize;
        let y1 = (my + rad).ceil().min(h as f32) as usize;
        for y in y0..y1 {
            for x in x0..x1 {
                let d = (x as f32 - mx).hypot(y as f32 - my) / rad;
                if d < 1.0 {
                    let t = (1.0 - d).powf(2.0);
                    let a = (t * max_a as f32) as u32;
                    let dst = buf[y * w + x];
                    let dr = (dst >> 16) & 0xFF;
                    let dg = (dst >> 8) & 0xFF;
                    let db = dst & 0xFF;
                    let rr = (dr + (245 * a) / 255).min(255);
                    let gg = (dg + (185 * a) / 255).min(255);
                    let bb = (db + (110 * a) / 255).min(255);
                    buf[y * w + x] = (rr << 16) | (gg << 8) | bb;
                }
            }
        }
    }
    buf
}

pub fn mix_color(a: u32, b: u32, t: f32) -> u32 {
    let k = t.clamp(0.0, 1.0);
    let ar = ((a >> 16) & 0xFF) as f32;
    let ag = ((a >> 8) & 0xFF) as f32;
    let ab = (a & 0xFF) as f32;
    let br = ((b >> 16) & 0xFF) as f32;
    let bg = ((b >> 8) & 0xFF) as f32;
    let bb = (b & 0xFF) as f32;
    let r = (ar + (br - ar) * k).round() as u32;
    let g = (ag + (bg - ag) * k).round() as u32;
    let bl = (ab + (bb - ab) * k).round() as u32;
    (r << 16) | (g << 8) | bl
}

#[allow(dead_code)]
pub fn lighten(c: u32, delta: u32) -> u32 {
    let r = (((c >> 16) & 0xFF) + delta).min(255);
    let g = (((c >> 8) & 0xFF) + delta).min(255);
    let b = ((c & 0xFF) + delta).min(255);
    (r << 16) | (g << 8) | b
}
