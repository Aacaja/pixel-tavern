use crate::ui::canvas::{pal, Canvas};

const FONT_PBF_ZLIB: &[u8] = include_bytes!("../../assets/fusion_12px_zh.pbf.zlib");

#[derive(Clone, Copy)]
struct PbfGlyph {
    cp: u16,
    off: u32,
    w: u8,
    h: u8,
    xoff: i8,
    yoff: i8,
    adv: u8,
}

/// Pure 1-Bit Razor-Sharp Pixel Bitmap Font Engine (`Fusion Pixel 12px`, 20,822 CJK + ASCII glyphs).
/// Strict integer scales (`scale = 1 -> 12px`, `2 -> 24px`, `4 -> 48px`) with crisp breathing tracking:
/// ZERO fractional scaling blur, ZERO glued strokes, ZERO external OS font dependencies!
pub struct UiFont {
    ascent: i32,
    glyphs: Vec<PbfGlyph>,
    blob: Vec<u8>,
}

impl UiFont {
    pub fn load() -> Self {
        let raw = miniz_oxide::inflate::decompress_to_vec_zlib(FONT_PBF_ZLIB)
            .expect("decompress embedded pixel bitmap font");
        assert!(raw.len() >= 8 && &raw[0..4] == b"PBF1", "invalid PBF1 header");
        let ascent = raw[4] as i8 as i32;
        let count = u16::from_le_bytes([raw[6], raw[7]]) as usize;
        let index_start = 8;
        let index_len = count * 11;
        let mut glyphs = Vec::with_capacity(count);
        for i in 0..count {
            let p = index_start + i * 11;
            glyphs.push(PbfGlyph {
                cp: u16::from_le_bytes([raw[p], raw[p + 1]]),
                off: u32::from_le_bytes([raw[p + 2], raw[p + 3], raw[p + 4], raw[p + 5]]),
                w: raw[p + 6],
                h: raw[p + 7],
                xoff: raw[p + 8] as i8,
                yoff: raw[p + 9] as i8,
                adv: raw[p + 10],
            });
        }
        let blob = raw[index_start + index_len..].to_vec();
        Self { ascent, glyphs, blob }
    }

    #[inline]
    fn scale_for(px: u16) -> i32 {
        if px >= 36 {
            4
        } else if px >= 20 {
            2
        } else {
            1
        }
    }

    #[inline]
    fn default_tracking(scale: i32) -> i32 {
        match scale {
            1 => 1,
            2 => 2,
            _ => 4,
        }
    }

    pub fn char_advance(&self, ch: char, px: u16, _bold: bool) -> i32 {
        let s = Self::scale_for(px);
        let base = self.glyph_adv(ch);
        base * s + Self::default_tracking(s)
    }

    pub fn measure(&self, text: &str, px: u16, _bold: bool) -> i32 {
        let s = Self::scale_for(px);
        self.measure_tracked(text, px, false, Self::default_tracking(s))
    }

    pub fn measure_tracked(&self, text: &str, px: u16, _bold: bool, tracking: i32) -> i32 {
        let s = Self::scale_for(px);
        let mut total = 0;
        let count = text.chars().count();
        for (i, ch) in text.chars().enumerate() {
            let base = self.glyph_adv(ch);
            total += base * s;
            if i + 1 < count {
                total += tracking;
            }
        }
        total
    }

    #[inline]
    fn glyph_adv(&self, ch: char) -> i32 {
        match ch {
            '·' | '•' => 6,
            '×' => 8,
            _ => self.find(ch).map(|g| g.adv as i32).unwrap_or(6),
        }
    }

    /// Exact pixel-width CJK/ASCII auto-wrapping with closing-punctuation avoidance.
    pub fn wrap_lines(&self, text: &str, px: u16, bold: bool, max_w: i32) -> Vec<String> {
        let limit = max_w.max(40);
        let mut out = Vec::new();
        for paragraph in text.split('\n') {
            if paragraph.is_empty() {
                out.push(String::new());
                continue;
            }
            let mut cur = String::new();
            let mut cur_w = 0;
            for ch in paragraph.chars() {
                let cw = self.char_advance(ch, px, bold);
                let is_closing = matches!(
                    ch,
                    '，' | '。' | '、' | '；' | '：' | '！' | '？' | ')' | '）' | ']' | '」' | ',' | '.' | '!' | '?'
                );
                if cur_w + cw > limit && !cur.is_empty() && !is_closing {
                    out.push(cur);
                    cur = String::new();
                    cur_w = 0;
                    if ch == ' ' {
                        continue;
                    }
                }
                cur.push(ch);
                cur_w += cw;
            }
            if !cur.is_empty() {
                out.push(cur);
            }
        }
        if out.is_empty() {
            out.push(String::new());
        }
        out
    }

    pub fn draw(&self, canvas: &mut Canvas, x: i32, y: i32, text: &str, px: u16, bold: bool, color: u32) {
        let s = Self::scale_for(px);
        if bold && s == 1 {
            // Crisp 1px stepped pixel drop-shadow for emphasis (never smears strokes!)
            self.draw_alpha(canvas, x, y + 1, text, px, false, pal::SHADOW, 175, Self::default_tracking(s));
        }
        self.draw_alpha(canvas, x, y, text, px, false, color, 255, Self::default_tracking(s));
    }

    pub fn draw_clean(&self, canvas: &mut Canvas, x: i32, y: i32, text: &str, px: u16, color: u32) {
        let s = Self::scale_for(px);
        self.draw_alpha(canvas, x, y, text, px, false, color, 255, Self::default_tracking(s));
    }

    pub fn draw_tracked(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px: u16,
        shadow: bool,
        color: u32,
        tracking: i32,
    ) {
        let s = Self::scale_for(px);
        if shadow {
            self.draw_alpha(canvas, x, y + s.min(3), text, px, false, pal::SHADOW, 220, tracking);
        }
        self.draw_alpha(canvas, x, y, text, px, false, color, 255, tracking);
    }

    pub fn draw_alpha(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px: u16,
        _bold: bool,
        color: u32,
        alpha: u8,
        tracking: i32,
    ) {
        if alpha == 0 {
            return;
        }
        let s = Self::scale_for(px);
        let baseline = y + (self.ascent - 1) * s;
        let mut cx = x;
        for ch in text.chars() {
            if ch == '·' || ch == '•' {
                canvas.fill_rect_alpha(cx + 2 * s, y + 5 * s, 2 * s, 2 * s, color, alpha);
                cx += 6 * s + tracking;
                continue;
            }
            if ch == '×' {
                for i in 0..5 {
                    canvas.fill_rect_alpha(cx + (1 + i) * s, y + (4 + i) * s, s, s, color, alpha);
                    canvas.fill_rect_alpha(cx + (5 - i) * s, y + (4 + i) * s, s, s, color, alpha);
                }
                cx += 8 * s + tracking;
                continue;
            }
            if let Some(g) = self.find(ch) {
                let row_bytes = (g.w as usize).div_ceil(8);
                let gx0 = cx + g.xoff as i32 * s;
                let gy0 = baseline - (g.h as i32 + g.yoff as i32) * s;
                let base = g.off as usize;
                for ry in 0..(g.h as usize) {
                    let row_start = base + ry * row_bytes;
                    for rx in 0..(g.w as usize) {
                        let byte = self.blob[row_start + (rx >> 3)];
                        if (byte >> (7 - (rx & 7))) & 1 == 1 {
                            canvas.fill_rect_alpha(
                                gx0 + rx as i32 * s,
                                gy0 + ry as i32 * s,
                                s,
                                s,
                                color,
                                alpha,
                            );
                        }
                    }
                }
                cx += g.adv as i32 * s + tracking;
            } else {
                cx += 6 * s + tracking;
            }
        }
    }

    pub fn draw_centered(
        &self,
        canvas: &mut Canvas,
        cx: i32,
        y: i32,
        text: &str,
        px: u16,
        bold: bool,
        color: u32,
        shadow: bool,
    ) {
        let w = self.measure(text, px, bold);
        let x = cx - w / 2;
        if shadow {
            let s = Self::scale_for(px);
            self.draw_alpha(canvas, x, y + s.min(2), text, px, false, pal::SHADOW, 200, Self::default_tracking(s));
            self.draw_clean(canvas, x, y, text, px, color);
        } else {
            self.draw(canvas, x, y, text, px, bold, color);
        }
    }

    #[inline]
    pub fn line_height(px: u16) -> i32 {
        12 * Self::scale_for(px)
    }

    fn find(&self, ch: char) -> Option<PbfGlyph> {
        let code = u32::from(ch);
        if code > 0xFFFF {
            return None;
        }
        let target = code as u16;
        self.glyphs
            .binary_search_by_key(&target, |g| g.cp)
            .ok()
            .map(|idx| self.glyphs[idx])
    }
}
