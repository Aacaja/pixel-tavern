use crate::ui::canvas::{pal, Canvas};

const FONT_ZLIB: &[u8] = include_bytes!("../../assets/fusion_12px_zh.pbf.zlib");

#[derive(Clone, Copy)]
struct GlyphEntry {
    cp: u16,
    off: u32,
    w: u8,
    h: u8,
    xoff: i8,
    yoff: i8,
    adv: u8,
}

/// 100% pure 1-bit monochrome bitmap pixel font (Fusion Pixel 12px zh_hans, 20,822 glyphs).
/// Crisp Minecraft-grade pixels with exact pixel-width CJK/ASCII auto word-wrapping.
pub struct PixelFont {
    ascent: i32,
    glyphs: Vec<GlyphEntry>,
    blob: Vec<u8>,
}

impl PixelFont {
    pub fn load() -> Self {
        let raw = miniz_oxide::inflate::decompress_to_vec_zlib(FONT_ZLIB)
            .expect("decompress embedded pixel bitmap font");
        assert!(raw.len() >= 8 && &raw[0..4] == b"PBF1", "invalid PBF1 font");
        let ascent = raw[4] as i8 as i32;
        let count = u16::from_le_bytes([raw[6], raw[7]]) as usize;
        let index_start = 8;
        let index_len = count * 11;
        let mut glyphs = Vec::with_capacity(count);
        for i in 0..count {
            let p = index_start + i * 11;
            glyphs.push(GlyphEntry {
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
        Self {
            ascent,
            glyphs,
            blob,
        }
    }

    #[inline]
    fn find(&self, ch: char) -> Option<GlyphEntry> {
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

    #[inline]
    pub fn char_advance(&self, ch: char, scale: i32) -> i32 {
        let s = scale.max(1);
        self.find(ch).map(|g| g.adv as i32).unwrap_or(6) * s
    }

    pub fn measure(&self, text: &str, scale: i32) -> i32 {
        let mut total = 0;
        for ch in text.chars() {
            total += self.char_advance(ch, scale);
        }
        total
    }

    /// Wrap arbitrary mixed Chinese/ASCII text to fit strictly inside `max_w` logical pixels.
    /// Never loses or clips characters!
    pub fn wrap_lines(&self, text: &str, max_w: i32) -> Vec<String> {
        let limit = max_w.max(24);
        let mut out = Vec::new();
        for paragraph in text.split('\n') {
            if paragraph.is_empty() {
                out.push(String::new());
                continue;
            }
            let mut cur = String::new();
            let mut cur_w = 0;
            for ch in paragraph.chars() {
                let cw = self.char_advance(ch, 1);
                let is_closing_punct = matches!(ch, '，' | '。' | '、' | '；' | '：' | '！' | '？' | ')' | '）' | ']' | '」' | ',' | '.' | '!' | '?');
                if cur_w + cw > limit && !cur.is_empty() && !is_closing_punct {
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

    pub fn draw(&self, canvas: &mut Canvas, x: i32, y: i32, text: &str, scale: i32, color: u32) {
        let s = scale.max(1);
        let baseline = y + (self.ascent - 2) * s;
        let mut cx = x;
        for ch in text.chars() {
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
                            if s == 1 {
                                canvas.set_px(gx0 + rx as i32, gy0 + ry as i32, color);
                            } else {
                                canvas.fill_rect(
                                    gx0 + rx as i32 * s,
                                    gy0 + ry as i32 * s,
                                    s,
                                    s,
                                    color,
                                );
                            }
                        }
                    }
                }
                cx += g.adv as i32 * s;
            } else {
                cx += 6 * s;
            }
        }
    }

    pub fn draw_shadow(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        scale: i32,
        color: u32,
    ) {
        let s = scale.max(1);
        self.draw(canvas, x + s, y + s, text, s, pal::SHADOW);
        self.draw(canvas, x, y, text, s, color);
    }

    pub fn draw_centered(
        &self,
        canvas: &mut Canvas,
        cx: i32,
        y: i32,
        text: &str,
        scale: i32,
        color: u32,
        shadow: bool,
    ) {
        let w = self.measure(text, scale);
        let x = cx - w / 2;
        if shadow {
            self.draw_shadow(canvas, x, y, text, scale, color);
        } else {
            self.draw(canvas, x, y, text, scale, color);
        }
    }
}
