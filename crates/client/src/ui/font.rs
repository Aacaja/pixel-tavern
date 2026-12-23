use std::cell::RefCell;
use std::collections::HashMap;
use std::fs;

use fontdue::{Font, FontSettings};

use crate::ui::canvas::{pal, Canvas};

const FALLBACK_PBF_ZLIB: &[u8] = include_bytes!("../../assets/fusion_12px_zh.pbf.zlib");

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

struct CachedRaster {
    width: usize,
    height: usize,
    xmin: i32,
    ymin: i32,
    advance: i32,
    bitmap: Vec<u8>,
}

/// High-craft native 1:1 Typography Engine for 960x540 desktop rendering.
/// Loads crisp OS CJK fonts (Windows Microsoft YaHei / macOS PingFang) at native 1:1 pixels
/// with zero scaling blur, plus embedded 20,822-glyph 1-bit pixel font as guaranteed fallback.
pub struct UiFont {
    regular: Option<Font>,
    bold: Option<Font>,
    cache: RefCell<HashMap<(char, u16, bool), CachedRaster>>,
    pbf_ascent: i32,
    pbf_glyphs: Vec<PbfGlyph>,
    pbf_blob: Vec<u8>,
}

impl UiFont {
    pub fn load() -> Self {
        let regular = load_first_font(&[
            "C:\\Windows\\Fonts\\msyh.ttc",
            "C:\\Windows\\Fonts\\msyhbd.ttc",
            "C:\\Windows\\Fonts\\simhei.ttf",
            "/System/Library/Fonts/PingFang.ttc",
            "/System/Library/Fonts/STHeiti Medium.ttc",
            "/System/Library/Fonts/Hiragino Sans GB.ttc",
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]);
        let bold = load_first_font(&[
            "C:\\Windows\\Fonts\\msyhbd.ttc",
            "C:\\Windows\\Fonts\\msyh.ttc",
            "/System/Library/Fonts/STHeiti Medium.ttc",
            "/System/Library/Fonts/PingFang.ttc",
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]);

        let raw = miniz_oxide::inflate::decompress_to_vec_zlib(FALLBACK_PBF_ZLIB)
            .expect("decompress fallback bitmap font");
        let pbf_ascent = raw[4] as i8 as i32;
        let count = u16::from_le_bytes([raw[6], raw[7]]) as usize;
        let index_start = 8;
        let index_len = count * 11;
        let mut pbf_glyphs = Vec::with_capacity(count);
        for i in 0..count {
            let p = index_start + i * 11;
            pbf_glyphs.push(PbfGlyph {
                cp: u16::from_le_bytes([raw[p], raw[p + 1]]),
                off: u32::from_le_bytes([raw[p + 2], raw[p + 3], raw[p + 4], raw[p + 5]]),
                w: raw[p + 6],
                h: raw[p + 7],
                xoff: raw[p + 8] as i8,
                yoff: raw[p + 9] as i8,
                adv: raw[p + 10],
            });
        }
        let pbf_blob = raw[index_start + index_len..].to_vec();

        Self {
            regular,
            bold,
            cache: RefCell::new(HashMap::new()),
            pbf_ascent,
            pbf_glyphs,
            pbf_blob,
        }
    }

    pub fn char_advance(&self, ch: char, px: u16, bold: bool) -> i32 {
        if self.has_sys_font(bold) {
            self.ensure_cached(ch, px, bold);
            let map = self.cache.borrow();
            if let Some(g) = map.get(&(ch, px, bold)) {
                return g.advance;
            }
        }
        let s = ((px as i32 + 5) / 12).max(1);
        self.find_pbf(ch).map(|g| g.adv as i32).unwrap_or(6) * s
    }

    pub fn measure(&self, text: &str, px: u16, bold: bool) -> i32 {
        text.chars().map(|c| self.char_advance(c, px, bold)).sum()
    }

    pub fn measure_tracked(&self, text: &str, px: u16, bold: bool, tracking: i32) -> i32 {
        let mut total = 0;
        let count = text.chars().count();
        for (i, c) in text.chars().enumerate() {
            total += self.char_advance(c, px, bold);
            if i + 1 < count {
                total += tracking;
            }
        }
        total
    }

    /// Exact pixel-width CJK/ASCII auto-wrapping with Chinese closing-punctuation avoidance.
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
        self.draw_alpha(canvas, x, y, text, px, bold, color, 255, 0);
    }

    pub fn draw_tracked(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px: u16,
        bold: bool,
        color: u32,
        tracking: i32,
    ) {
        self.draw_alpha(canvas, x, y, text, px, bold, color, 255, tracking);
    }

    pub fn draw_alpha(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px: u16,
        bold: bool,
        color: u32,
        alpha: u8,
        tracking: i32,
    ) {
        if alpha == 0 {
            return;
        }
        if self.has_sys_font(bold) {
            let baseline = y + (px as i32 * 82) / 100;
            let mut cx = x;
            for ch in text.chars() {
                self.ensure_cached(ch, px, bold);
                let map = self.cache.borrow();
                if let Some(g) = map.get(&(ch, px, bold)) {
                    let gx = cx + g.xmin;
                    let gy = baseline - g.height as i32 - g.ymin;
                    for row in 0..g.height {
                        let r_off = row * g.width;
                        for col in 0..g.width {
                            let ga = g.bitmap[r_off + col];
                            if ga > 8 {
                                let a = ((ga as u32 * alpha as u32) / 255) as u8;
                                canvas.blend_px(gx + col as i32, gy + row as i32, color, a);
                            }
                        }
                    }
                    cx += g.advance + tracking;
                } else {
                    cx += (px as i32 / 2) + tracking;
                }
            }
        } else {
            self.draw_pbf(canvas, x, y, text, px, color, alpha, tracking);
        }
    }

    pub fn draw_shadow(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px: u16,
        bold: bool,
        color: u32,
    ) {
        self.draw_alpha(canvas, x, y + 1, text, px, bold, pal::SHADOW, 180, 0);
        self.draw_alpha(canvas, x, y, text, px, bold, color, 255, 0);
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
            self.draw_shadow(canvas, x, y, text, px, bold, color);
        } else {
            self.draw(canvas, x, y, text, px, bold, color);
        }
    }

    fn has_sys_font(&self, bold: bool) -> bool {
        if bold {
            self.bold.is_some() || self.regular.is_some()
        } else {
            self.regular.is_some() || self.bold.is_some()
        }
    }

    fn ensure_cached(&self, ch: char, px: u16, bold: bool) {
        let key = (ch, px, bold);
        if self.cache.borrow().contains_key(&key) {
            return;
        }
        let font = if bold {
            self.bold.as_ref().or(self.regular.as_ref())
        } else {
            self.regular.as_ref().or(self.bold.as_ref())
        };
        let Some(font) = font else {
            return;
        };
        let (metrics, bitmap) = font.rasterize(ch, px as f32);
        let advance = (metrics.advance_width.round() as i32).max(1);
        self.cache.borrow_mut().insert(
            key,
            CachedRaster {
                width: metrics.width,
                height: metrics.height,
                xmin: metrics.xmin,
                ymin: metrics.ymin,
                advance,
                bitmap,
            },
        );
    }

    fn find_pbf(&self, ch: char) -> Option<PbfGlyph> {
        let code = u32::from(ch);
        if code > 0xFFFF {
            return None;
        }
        let target = code as u16;
        self.pbf_glyphs
            .binary_search_by_key(&target, |g| g.cp)
            .ok()
            .map(|idx| self.pbf_glyphs[idx])
    }

    fn draw_pbf(
        &self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px: u16,
        color: u32,
        alpha: u8,
        tracking: i32,
    ) {
        let s = ((px as i32 + 5) / 12).max(1);
        let baseline = y + (self.pbf_ascent - 2) * s;
        let mut cx = x;
        for ch in text.chars() {
            if let Some(g) = self.find_pbf(ch) {
                let row_bytes = (g.w as usize).div_ceil(8);
                let gx0 = cx + g.xoff as i32 * s;
                let gy0 = baseline - (g.h as i32 + g.yoff as i32) * s;
                let base = g.off as usize;
                for ry in 0..(g.h as usize) {
                    let row_start = base + ry * row_bytes;
                    for rx in 0..(g.w as usize) {
                        let byte = self.pbf_blob[row_start + (rx >> 3)];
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
}

fn load_first_font(paths: &[&str]) -> Option<Font> {
    for path in paths {
        if let Ok(bytes) = fs::read(path) {
            let settings = FontSettings {
                collection_index: 0,
                scale: 32.0,
                ..FontSettings::default()
            };
            if let Ok(font) = Font::from_bytes(bytes, settings) {
                return Some(font);
            }
        }
    }
    None
}
