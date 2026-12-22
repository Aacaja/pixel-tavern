use std::collections::HashMap;
use std::fs;

use fontdue::{Font, FontSettings};

use crate::ui::canvas::{pal, Canvas};

struct CachedGlyph {
    width: usize,
    height: usize,
    xmin: i32,
    ymin: i32,
    advance: i32,
    bitmap: Vec<u8>,
}

/// Pure-Rust pixel-crisp text renderer.
/// Loads a system CJK font at runtime (zero MB added to binary!) with a built-in 5x7 ASCII bitmap fallback.
pub struct PixelFont {
    sys_font: Option<Font>,
    cache: HashMap<(char, u16), CachedGlyph>,
}

impl PixelFont {
    pub fn load() -> Self {
        let sys_font = load_system_font();
        Self {
            sys_font,
            cache: HashMap::new(),
        }
    }

    pub fn measure_width(&mut self, text: &str, px_size: u16) -> i32 {
        let mut w = 0;
        for ch in text.chars() {
            if let Some(g) = self.get_glyph(ch, px_size) {
                w += g.advance;
            } else {
                w += fallback_advance(ch, px_size);
            }
        }
        w
    }

    pub fn draw_text(&mut self, canvas: &mut Canvas, x: i32, y: i32, text: &str, px_size: u16, color: u32) {
        self.draw_text_impl(canvas, x, y, text, px_size, color, false);
    }

    pub fn draw_text_shadow(
        &mut self,
        canvas: &mut Canvas,
        x: i32,
        y: i32,
        text: &str,
        px_size: u16,
        color: u32,
    ) {
        self.draw_text_impl(canvas, x + 1, y + 1, text, px_size, pal::SHADOW, false);
        self.draw_text_impl(canvas, x, y, text, px_size, color, false);
    }

    pub fn draw_centered(
        &mut self,
        canvas: &mut Canvas,
        cx: i32,
        y: i32,
        text: &str,
        px_size: u16,
        color: u32,
        shadow: bool,
    ) {
        let w = self.measure_width(text, px_size);
        let x = cx - w / 2;
        if shadow {
            self.draw_text_shadow(canvas, x, y, text, px_size, color);
        } else {
            self.draw_text(canvas, x, y, text, px_size, color);
        }
    }

    fn draw_text_impl(
        &mut self,
        canvas: &mut Canvas,
        mut x: i32,
        y: i32,
        text: &str,
        px_size: u16,
        color: u32,
        _unused: bool,
    ) {
        let baseline = y + (px_size as i32 * 4) / 5;
        for ch in text.chars() {
            if let Some(g) = self.get_glyph(ch, px_size) {
                let gx = x + g.xmin;
                let gy = baseline - g.height as i32 - g.ymin;
                for row in 0..g.height {
                    for col in 0..g.width {
                        let a = g.bitmap[row * g.width + col];
                        if a >= 96 {
                            // Crisp pixel-art alpha quantization so text stays razor sharp.
                            let sharp_a = if a >= 170 { 255 } else { a };
                            canvas.blend_px(gx + col as i32, gy + row as i32, color, sharp_a);
                        }
                    }
                }
                x += g.advance;
            } else {
                draw_fallback_char(canvas, x, y + 1, ch, px_size, color);
                x += fallback_advance(ch, px_size);
            }
        }
    }

    fn get_glyph(&mut self, ch: char, px_size: u16) -> Option<&CachedGlyph> {
        let key = (ch, px_size);
        if !self.cache.contains_key(&key) {
            let font = self.sys_font.as_ref()?;
            let (metrics, bitmap) = font.rasterize(ch, px_size as f32);
            let advance = (metrics.advance_width.round() as i32).max(1);
            self.cache.insert(
                key,
                CachedGlyph {
                    width: metrics.width,
                    height: metrics.height,
                    xmin: metrics.xmin,
                    ymin: metrics.ymin,
                    advance,
                    bitmap,
                },
            );
        }
        self.cache.get(&key)
    }
}

fn load_system_font() -> Option<Font> {
    let candidates: &[&str] = &[
        // Windows Chinese fonts (primary gaming target)
        "C:\\Windows\\Fonts\\msyhbd.ttc",
        "C:\\Windows\\Fonts\\msyh.ttc",
        "C:\\Windows\\Fonts\\simhei.ttf",
        "C:\\Windows\\Fonts\\simsun.ttc",
        "C:\\Windows\\Fonts\\seguisym.ttf",
        "C:\\Windows\\Fonts\\arial.ttf",
        // macOS Chinese fonts (dev & server host)
        "/System/Library/Fonts/PingFang.ttc",
        "/System/Library/Fonts/STHeiti Medium.ttc",
        "/System/Library/Fonts/STHeiti Light.ttc",
        "/System/Library/Fonts/Hiragino Sans GB.ttc",
        "/Library/Fonts/Arial Unicode.ttf",
        // Linux / Docker fonts (headless visual verification)
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
        "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ];

    for path in candidates {
        if let Ok(bytes) = fs::read(path) {
            let settings = FontSettings {
                collection_index: 0,
                scale: 24.0,
                ..FontSettings::default()
            };
            if let Ok(font) = Font::from_bytes(bytes, settings) {
                return Some(font);
            }
        }
    }
    None
}

fn fallback_advance(ch: char, px_size: u16) -> i32 {
    let scale = (px_size / 8).max(1) as i32;
    if ch.is_ascii() {
        6 * scale
    } else {
        8 * scale
    }
}

/// Tiny built-in 5x7 ASCII bitmap fallback so buttons/numbers still render even without any OS font.
fn draw_fallback_char(canvas: &mut Canvas, x: i32, y: i32, ch: char, px_size: u16, color: u32) {
    let scale = (px_size / 8).max(1) as i32;
    let rows = ascii_5x7(ch.to_ascii_uppercase());
    for (r, bits) in rows.iter().enumerate() {
        for c in 0..5 {
            if (bits >> (4 - c)) & 1 == 1 {
                canvas.fill_rect(x + c * scale, y + r as i32 * scale, scale, scale, color);
            }
        }
    }
}

fn ascii_5x7(ch: char) -> [u8; 7] {
    match ch {
        'A' => [0x0E, 0x11, 0x11, 0x1F, 0x11, 0x11, 0x11],
        'B' => [0x1E, 0x11, 0x11, 0x1E, 0x11, 0x11, 0x1E],
        'C' => [0x0E, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0E],
        'D' => [0x1C, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1C],
        'E' => [0x1F, 0x10, 0x10, 0x1E, 0x10, 0x10, 0x1F],
        'F' => [0x1F, 0x10, 0x10, 0x1E, 0x10, 0x10, 0x10],
        'G' => [0x0E, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0F],
        'H' => [0x11, 0x11, 0x11, 0x1F, 0x11, 0x11, 0x11],
        'I' => [0x0E, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0E],
        'J' => [0x07, 0x02, 0x02, 0x02, 0x12, 0x12, 0x0C],
        'K' => [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
        'L' => [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1F],
        'M' => [0x11, 0x1B, 0x15, 0x15, 0x11, 0x11, 0x11],
        'N' => [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
        'O' => [0x0E, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0E],
        'P' => [0x1E, 0x11, 0x11, 0x1E, 0x10, 0x10, 0x10],
        'Q' => [0x0E, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0D],
        'R' => [0x1E, 0x11, 0x11, 0x1E, 0x14, 0x12, 0x11],
        'S' => [0x0F, 0x10, 0x10, 0x0E, 0x01, 0x01, 0x1E],
        'T' => [0x1F, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
        'U' => [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0E],
        'V' => [0x11, 0x11, 0x11, 0x11, 0x11, 0x0A, 0x04],
        'W' => [0x11, 0x11, 0x11, 0x15, 0x15, 0x1B, 0x11],
        'X' => [0x11, 0x11, 0x0A, 0x04, 0x0A, 0x11, 0x11],
        'Y' => [0x11, 0x11, 0x0A, 0x04, 0x04, 0x04, 0x04],
        'Z' => [0x1F, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1F],
        '0' => [0x0E, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0E],
        '1' => [0x04, 0x0C, 0x04, 0x04, 0x04, 0x04, 0x0E],
        '2' => [0x0E, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1F],
        '3' => [0x1E, 0x01, 0x01, 0x0E, 0x01, 0x01, 0x1E],
        '4' => [0x02, 0x06, 0x0A, 0x12, 0x1F, 0x02, 0x02],
        '5' => [0x1F, 0x10, 0x1E, 0x01, 0x01, 0x11, 0x0E],
        '6' => [0x06, 0x08, 0x10, 0x1E, 0x11, 0x11, 0x0E],
        '7' => [0x1F, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
        '8' => [0x0E, 0x11, 0x11, 0x0E, 0x11, 0x11, 0x0E],
        '9' => [0x0E, 0x11, 0x11, 0x0F, 0x01, 0x02, 0x0C],
        '!' => [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
        ':' => [0x00, 0x04, 0x00, 0x00, 0x00, 0x04, 0x00],
        '.' => [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x04],
        '-' => [0x00, 0x00, 0x00, 0x1F, 0x00, 0x00, 0x00],
        '/' => [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
        '%' => [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
        ' ' => [0x00; 7],
        _ => [0x1F, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1F],
    }
}
