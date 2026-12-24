use protocol::{StickerKind, VfxKind};

use crate::ui::canvas::{pal, Canvas, LOGICAL_H, LOGICAL_W};
use crate::ui::font::UiFont;

pub struct VfxParticle {
    pub x: f32,
    pub y: f32,
    pub vx: f32,
    pub vy: f32,
    pub g: f32,
    pub drag: f32,
    pub life: f32,
    pub max_life: f32,
    pub size: i32,
    pub colors: [u32; 3],
    pub spin: bool,
    pub phase: f32,
}

pub struct PixelBolt {
    pub pts: Vec<(i32, i32)>,
    pub branch: Vec<(i32, i32)>,
    pub life: f32,
    pub max_life: f32,
}

pub struct PixelSlash {
    pub x: f32,
    pub y: f32,
    pub angle: f32,
    pub len: f32,
    pub color: u32,
    pub life: f32,
    pub max_life: f32,
}

pub struct MagicRing {
    pub x: f32,
    pub y: f32,
    pub radius: f32,
    pub color: u32,
    pub life: f32,
    pub max_life: f32,
}

pub struct ExpandingRing {
    pub x: f32,
    pub y: f32,
    pub r: f32,
    pub max_r: f32,
    pub color: u32,
    pub life: f32,
    pub max_life: f32,
    pub oct: bool,
}

pub struct FloatPopup {
    pub x: f32,
    pub y: f32,
    pub text: String,
    pub color: u32,
    pub life: f32,
    pub max_life: f32,
}

pub struct PixelWipe {
    pub t: f32,
    pub dur: f32,
}

/// Native procedural pixel VFX engine (inspired by the 244-effect PixelFX library).
pub struct VfxEngine {
    pub particles: Vec<VfxParticle>,
    pub bolts: Vec<PixelBolt>,
    pub slashes: Vec<PixelSlash>,
    pub circles: Vec<MagicRing>,
    pub rings: Vec<ExpandingRing>,
    pub popups: Vec<FloatPopup>,
    pub wipe: Option<PixelWipe>,
    pub flash_color: u32,
    pub flash_alpha: f32,
    rng: u32,
}

impl VfxEngine {
    pub fn new() -> Self {
        Self {
            particles: Vec::new(),
            bolts: Vec::new(),
            slashes: Vec::new(),
            circles: Vec::new(),
            rings: Vec::new(),
            popups: Vec::new(),
            wipe: None,
            flash_color: pal::GOLD,
            flash_alpha: 0.0,
            rng: 0x9E37_79B9,
        }
    }

    fn next_f32(&mut self) -> f32 {
        self.rng = self.rng.wrapping_mul(1664525).wrapping_add(1013904223);
        ((self.rng >> 8) as f32) / 16_777_216.0
    }

    pub fn is_active(&self) -> bool {
        !self.particles.is_empty()
            || !self.bolts.is_empty()
            || !self.slashes.is_empty()
            || !self.circles.is_empty()
            || !self.rings.is_empty()
            || !self.popups.is_empty()
            || self.wipe.is_some()
            || self.flash_alpha > 0.01
    }

    pub fn trigger_wipe(&mut self) {
        self.wipe = Some(PixelWipe { t: 0.0, dur: 0.26 });
    }

    pub fn float_text(&mut self, x: f32, y: f32, text: impl Into<String>, color: u32) {
        self.popups.push(FloatPopup {
            x,
            y,
            text: text.into(),
            color,
            life: 0.0,
            max_life: 1.05,
        });
    }

    pub fn click_spark(&mut self, x: f32, y: f32) {
        for i in 0..6 {
            let ang = (i as f32 / 6.0) * std::f32::consts::TAU + 0.3;
            let spd = 42.0 + self.next_f32() * 44.0;
            self.push_part(VfxParticle {
                x,
                y,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd,
                g: 0.0,
                drag: 0.85,
                life: 0.0,
                max_life: 0.22,
                size: 3,
                colors: [pal::WHITE, pal::GOLD_HI, pal::GOLD],
                spin: false,
                phase: 0.0,
            });
        }
    }

    pub fn cast(&mut self, kind: VfxKind, x: f32, y: f32) {
        match kind {
            VfxKind::FireBurst => self.fire_burst(x, y, 1.15),
            VfxKind::Lightning => self.lightning(x, y),
            VfxKind::FrostNova => self.frost_nova(x, y, 1.1),
            VfxKind::SwordSlash => self.sword_slash(x, y, true),
            VfxKind::MagicCircle => self.magic_circle(x, y, 0xC98AFF),
            VfxKind::CoinRain => self.coin_rain(x, y),
            VfxKind::Confetti => self.confetti(x, y),
            VfxKind::PixelNuke => self.pixel_nuke(x, y),
        }
    }

    pub fn fire_burst(&mut self, x: f32, y: f32, scale: f32) {
        let count = (28.0 * scale) as usize;
        for _ in 0..count {
            let ang = self.next_f32() * std::f32::consts::TAU;
            let spd = (40.0 + self.next_f32() * 145.0) * scale;
            let sz = if self.next_f32() < 0.45 { 8 } else { 5 };
            let ml = 0.35 + self.next_f32() * 0.42;
            let px = x + (self.next_f32() - 0.5) * 24.0;
            let py = y + (self.next_f32() - 0.5) * 18.0;
            self.push_part(VfxParticle {
                x: px,
                y: py,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd - 70.0 * scale,
                g: -115.0,
                drag: 0.94,
                life: 0.0,
                max_life: ml,
                size: sz,
                colors: [0xFFF7D1, 0xFF9436, 0xD9362B],
                spin: false,
                phase: 0.0,
            });
        }
        self.rings.push(ExpandingRing {
            x,
            y,
            r: 10.0,
            max_r: 76.0 * scale,
            color: 0xFF9A3C,
            life: 0.0,
            max_life: 0.34,
            oct: false,
        });
        self.flash_color = 0xFF8A34;
        self.flash_alpha = 0.16;
    }

    pub fn lightning(&mut self, x: f32, y: f32) {
        let start_x = x + (self.next_f32() - 0.5) * 110.0;
        let mut pts = Vec::with_capacity(11);
        for i in 0..=10 {
            let t = i as f32 / 10.0;
            let jitter = if i == 0 || i == 10 {
                0.0
            } else {
                (self.next_f32() - 0.5) * 56.0
            };
            pts.push(((start_x + (x - start_x) * t + jitter) as i32, (8.0 + (y - 8.0) * t) as i32));
        }
        let mut branch = Vec::with_capacity(5);
        let (mut bx, mut by) = pts[5];
        let dir = if self.next_f32() < 0.5 { -1 } else { 1 };
        for _ in 0..5 {
            branch.push((bx, by));
            bx += dir * (14 + (self.next_f32() * 18.0) as i32);
            by += 16 + (self.next_f32() * 18.0) as i32;
        }
        self.bolts.push(PixelBolt {
            pts,
            branch,
            life: 0.0,
            max_life: 0.36,
        });
        self.rings.push(ExpandingRing {
            x,
            y,
            r: 8.0,
            max_r: 68.0,
            color: 0x8EF0FF,
            life: 0.0,
            max_life: 0.30,
            oct: true,
        });
        for i in 0..20 {
            let ang = self.next_f32() * std::f32::consts::TAU;
            let spd = 80.0 + self.next_f32() * 170.0;
            let ml = 0.28 + self.next_f32() * 0.24;
            self.push_part(VfxParticle {
                x,
                y,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd - 30.0,
                g: 320.0,
                drag: 0.94,
                life: 0.0,
                max_life: ml,
                size: if i % 2 == 0 { 5 } else { 3 },
                colors: [pal::WHITE, 0x9AF4FF, 0x3BB2FF],
                spin: false,
                phase: 0.0,
            });
        }
        self.flash_color = 0x9CF6FF;
        self.flash_alpha = 0.24;
    }

    pub fn frost_nova(&mut self, x: f32, y: f32, scale: f32) {
        self.rings.push(ExpandingRing {
            x,
            y,
            r: 10.0,
            max_r: 104.0 * scale,
            color: 0x8CEEFF,
            life: 0.0,
            max_life: 0.45,
            oct: true,
        });
        for i in 0..8 {
            let ang = (i as f32 / 8.0) * std::f32::consts::TAU;
            self.push_part(VfxParticle {
                x,
                y,
                vx: ang.cos() * 150.0 * scale,
                vy: ang.sin() * 150.0 * scale,
                g: 0.0,
                drag: 0.92,
                life: 0.0,
                max_life: 0.46,
                size: 6,
                colors: [pal::WHITE, 0xA4F4FF, 0x48B8F0],
                spin: false,
                phase: 0.0,
            });
        }
        self.flash_color = 0x78E2FF;
        self.flash_alpha = 0.14;
    }

    pub fn sword_slash(&mut self, x: f32, y: f32, heavy: bool) {
        self.slashes.push(PixelSlash {
            x,
            y,
            angle: -0.65,
            len: if heavy { 112.0 } else { 78.0 },
            color: if heavy { 0xFF6454 } else { 0xFFE394 },
            life: 0.0,
            max_life: 0.26,
        });
        self.slashes.push(PixelSlash {
            x,
            y,
            angle: 0.65,
            len: if heavy { 104.0 } else { 72.0 },
            color: pal::WHITE,
            life: -0.05,
            max_life: 0.26,
        });
        let n = if heavy { 26 } else { 14 };
        for i in 0..n {
            let ang = self.next_f32() * std::f32::consts::TAU;
            let spd = 95.0 + self.next_f32() * if heavy { 210.0 } else { 140.0 };
            let ml = 0.24 + self.next_f32() * 0.22;
            self.push_part(VfxParticle {
                x,
                y,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd,
                g: 220.0,
                drag: 0.92,
                life: 0.0,
                max_life: ml,
                size: if heavy && i % 3 == 0 { 6 } else { 3 },
                colors: if heavy {
                    [pal::WHITE, 0xFFDF78, 0xFF574D]
                } else {
                    [pal::WHITE, 0xFFE999, 0xF2A944]
                },
                spin: false,
                phase: 0.0,
            });
        }
        if heavy {
            self.flash_color = 0xFF7052;
            self.flash_alpha = 0.20;
        }
    }

    pub fn magic_circle(&mut self, x: f32, y: f32, color: u32) {
        self.circles.push(MagicRing {
            x,
            y,
            radius: 78.0,
            color,
            life: 0.0,
            max_life: 0.95,
        });
        for i in 0..18 {
            let ang = (i as f32 / 18.0) * std::f32::consts::TAU;
            let rad = 56.0 + self.next_f32() * 24.0;
            let vy = -65.0 - self.next_f32() * 80.0;
            let ml = 0.52 + self.next_f32() * 0.35;
            self.push_part(VfxParticle {
                x: x + ang.cos() * rad,
                y: y + ang.sin() * rad * 0.65,
                vx: 0.0,
                vy,
                g: -35.0,
                drag: 0.98,
                life: 0.0,
                max_life: ml,
                size: if i % 3 == 0 { 5 } else { 3 },
                colors: [pal::WHITE, color, 0x7848B8],
                spin: false,
                phase: 0.0,
            });
        }
    }

    pub fn shield_ring(&mut self, x: f32, y: f32) {
        self.rings.push(ExpandingRing {
            x,
            y,
            r: 18.0,
            max_r: 72.0,
            color: 0x64D0FF,
            life: 0.0,
            max_life: 0.42,
            oct: true,
        });
    }

    pub fn charge_aura(&mut self, x: f32, y: f32) {
        for i in 0..16 {
            let ox = (self.next_f32() - 0.5) * 70.0;
            let vy = -85.0 - self.next_f32() * 95.0;
            let ml = 0.42 + self.next_f32() * 0.25;
            self.push_part(VfxParticle {
                x: x + ox,
                y: y + 26.0,
                vx: 0.0,
                vy,
                g: -25.0,
                drag: 0.97,
                life: 0.0,
                max_life: ml,
                size: if i % 3 == 0 { 5 } else { 3 },
                colors: [pal::WHITE, 0x66F0B0, 0x289E76],
                spin: false,
                phase: 0.0,
            });
        }
    }

    pub fn coin_rain(&mut self, x: f32, y: f32) {
        for _ in 0..24 {
            let ox = (self.next_f32() - 0.5) * 180.0;
            let vx = (self.next_f32() - 0.5) * 140.0;
            let vy = -95.0 - self.next_f32() * 110.0;
            let ml = 0.85 + self.next_f32() * 0.45;
            let ph = self.next_f32() * 6.0;
            self.push_part(VfxParticle {
                x: x + ox,
                y: (y - 80.0).max(24.0),
                vx,
                vy,
                g: 420.0,
                drag: 0.99,
                life: 0.0,
                max_life: ml,
                size: 8,
                colors: [0xFFF6C2, 0xF7CF54, 0xC98A22],
                spin: true,
                phase: ph,
            });
        }
    }

    pub fn confetti(&mut self, x: f32, y: f32) {
        let cols = [0xFF6B8B, 0xFFD166, 0x66F0B0, 0x6AD8FF, 0xC98AFF, 0xFFF5DE];
        for i in 0..30 {
            let ang = -std::f32::consts::FRAC_PI_2 + (self.next_f32() - 0.5) * 2.2;
            let spd = 95.0 + self.next_f32() * 185.0;
            let ml = 0.8 + self.next_f32() * 0.45;
            let col = cols[i % cols.len()];
            self.push_part(VfxParticle {
                x,
                y,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd - 45.0,
                g: 240.0,
                drag: 0.97,
                life: 0.0,
                max_life: ml,
                size: 6,
                colors: [col, col, col],
                spin: false,
                phase: 0.0,
            });
        }
    }

    pub fn pixel_nuke(&mut self, x: f32, y: f32) {
        self.rings.push(ExpandingRing {
            x,
            y,
            r: 12.0,
            max_r: 180.0,
            color: 0xFFAE42,
            life: 0.0,
            max_life: 0.50,
            oct: false,
        });
        self.rings.push(ExpandingRing {
            x,
            y,
            r: 8.0,
            max_r: 128.0,
            color: 0xFFF3BE,
            life: 0.0,
            max_life: 0.38,
            oct: true,
        });
        for i in 0..48 {
            let ang = self.next_f32() * std::f32::consts::TAU;
            let spd = 50.0 + self.next_f32() * 270.0;
            let ml = 0.45 + self.next_f32() * 0.48;
            self.push_part(VfxParticle {
                x,
                y,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd - 40.0,
                g: if i < 16 { -60.0 } else { 200.0 },
                drag: 0.93,
                life: 0.0,
                max_life: ml,
                size: if i < 16 { 10 } else { 5 },
                colors: [pal::WHITE, 0xFF9C36, 0xD93228],
                spin: false,
                phase: 0.0,
            });
        }
        self.flash_color = 0xFFCF70;
        self.flash_alpha = 0.32;
    }

    fn push_part(&mut self, p: VfxParticle) {
        if self.particles.len() > 260 {
            self.particles.drain(0..32);
        }
        self.particles.push(p);
    }

    pub fn step(&mut self, dt: f32) {
        for p in &mut self.particles {
            p.life += dt;
            p.vx *= p.drag;
            p.vy = p.vy * p.drag + p.g * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if p.spin && p.y > (LOGICAL_H as f32 - 18.0) {
                p.y = LOGICAL_H as f32 - 18.0;
                p.vy = -p.vy.abs() * 0.45;
            }
        }
        self.particles.retain(|p| p.life < p.max_life);

        for b in &mut self.bolts {
            b.life += dt;
        }
        self.bolts.retain(|b| b.life < b.max_life);

        for s in &mut self.slashes {
            s.life += dt;
        }
        self.slashes.retain(|s| s.life < s.max_life);

        for c in &mut self.circles {
            c.life += dt;
        }
        self.circles.retain(|c| c.life < c.max_life);

        for r in &mut self.rings {
            r.life += dt;
        }
        self.rings.retain(|r| r.life < r.max_life);

        for pp in &mut self.popups {
            pp.life += dt;
        }
        self.popups.retain(|pp| pp.life < pp.max_life);

        if self.flash_alpha > 0.0 {
            self.flash_alpha = (self.flash_alpha - dt * 1.4).max(0.0);
        }

        if let Some(w) = &mut self.wipe {
            w.t += dt;
            if w.t >= w.dur {
                self.wipe = None;
            }
        }
    }

    pub fn render(&self, canvas: &mut Canvas, font: &UiFont) {
        // 1. Magic Circles
        for c in &self.circles {
            let p = (c.life / c.max_life).clamp(0.0, 1.0);
            let alpha = ((if p < 0.2 { p / 0.2 } else { (1.0 - p) / 0.8 }) * 230.0) as u8;
            let rot = c.life * 2.8;
            let rad = c.radius * (0.65 + 0.35 * (p * 4.0).min(1.0));
            let mut p1 = [(0i32, 0i32); 6];
            let mut p2 = [(0i32, 0i32); 6];
            for k in 0..6 {
                let a1 = rot + (k as f32 / 6.0) * std::f32::consts::TAU;
                let a2 = -rot * 1.4 + (k as f32 / 6.0) * std::f32::consts::TAU;
                p1[k] = ((c.x + a1.cos() * rad) as i32, (c.y + a1.sin() * rad * 0.65) as i32);
                p2[k] = ((c.x + a2.cos() * rad * 0.62) as i32, (c.y + a2.sin() * rad * 0.42) as i32);
            }
            for k in 0..6 {
                draw_px_line(canvas, p1[k].0, p1[k].1, p1[(k + 1) % 6].0, p1[(k + 1) % 6].1, c.color, 3, alpha);
                draw_px_line(canvas, p2[k].0, p2[k].1, p2[(k + 2) % 6].0, p2[(k + 2) % 6].1, pal::WHITE, 2, alpha);
            }
        }

        // 2. Expanding Shockwave / Frost / Shield Rings
        for rg in &self.rings {
            let p = (rg.life / rg.max_life).clamp(0.0, 1.0);
            let ease = 1.0 - (1.0 - p) * (1.0 - p);
            let rad = rg.r + (rg.max_r - rg.r) * ease;
            let alpha = ((1.0 - p) * 230.0) as u8;
            if rg.oct {
                let mut pts = [(0i32, 0i32); 8];
                for i in 0..8 {
                    let a = (i as f32 / 8.0) * std::f32::consts::TAU + std::f32::consts::FRAC_PI_8;
                    pts[i] = ((rg.x + a.cos() * rad) as i32, (rg.y + a.sin() * rad) as i32);
                }
                for i in 0..8 {
                    draw_px_line(canvas, pts[i].0, pts[i].1, pts[(i + 1) % 8].0, pts[(i + 1) % 8].1, rg.color, 3, alpha);
                }
            } else {
                canvas.draw_pixel_ring(rg.x, rg.y, rad, rg.color, alpha);
            }
        }

        // 3. Lightning Bolts
        for b in &self.bolts {
            let alpha = ((1.0 - (b.life / b.max_life).clamp(0.0, 1.0)) * 255.0) as u8;
            for w in b.pts.windows(2) {
                draw_px_line(canvas, w[0].0, w[0].1, w[1].0, w[1].1, 0x42CCFF, 7, alpha);
                draw_px_line(canvas, w[0].0, w[0].1, w[1].0, w[1].1, pal::WHITE, 3, alpha);
            }
            for w in b.branch.windows(2) {
                draw_px_line(canvas, w[0].0, w[0].1, w[1].0, w[1].1, 0x8EF0FF, 3, alpha);
            }
        }

        // 4. Sword Slashes
        for s in &self.slashes {
            if s.life < 0.0 {
                continue;
            }
            let p = (s.life / s.max_life).clamp(0.0, 1.0);
            let alpha = ((1.0 - p) * 255.0) as u8;
            let half = s.len * (0.4 + 0.6 * (p * 3.0).min(1.0));
            let x0 = (s.x - s.angle.cos() * half) as i32;
            let y0 = (s.y - s.angle.sin() * half) as i32;
            let x1 = (s.x + s.angle.cos() * half) as i32;
            let y1 = (s.y + s.angle.sin() * half) as i32;
            draw_px_line(canvas, x0, y0, x1, y1, s.color, 7, alpha);
            draw_px_line(canvas, x0, y0, x1, y1, pal::WHITE, 3, alpha);
        }

        // 5. Particles
        for pt in &self.particles {
            let p = (pt.life / pt.max_life).clamp(0.0, 1.0);
            let c_idx = ((p * 3.0) as usize).min(2);
            let alpha = if p > 0.72 {
                (((1.0 - p) / 0.28) * 255.0) as u8
            } else {
                255
            };
            let px = pt.x.round() as i32;
            let py = pt.y.round() as i32;
            if pt.spin {
                let w = (((pt.life * 14.0 + pt.phase).cos().abs() * pt.size as f32).round() as i32).max(2);
                canvas.fill_rect_alpha(px - w / 2, py - pt.size / 2, w, pt.size, pt.colors[c_idx], alpha);
            } else {
                let sz = pt.size.max(2);
                canvas.fill_rect_alpha(px - sz / 2, py - sz / 2, sz, sz, pt.colors[c_idx], alpha);
            }
        }

        // 6. Floating Pixel Popups
        for pp in &self.popups {
            let p = (pp.life / pp.max_life).clamp(0.0, 1.0);
            let py = (pp.y - p * 54.0) as i32;
            font.draw_centered(canvas, pp.x as i32, py, &pp.text, 16, true, pp.color, true);
        }

        // 7. Flash
        if self.flash_alpha > 0.01 {
            let a = (self.flash_alpha.clamp(0.0, 1.0) * 180.0) as u8;
            canvas.fill_rect_alpha(0, 0, LOGICAL_W as i32, LOGICAL_H as i32, self.flash_color, a);
        }

        // 8. Pixel Checkerboard Wipe
        if let Some(w) = &self.wipe {
            let half = w.dur * 0.5;
            let phase = if w.t < half {
                w.t / half
            } else {
                1.0 - (w.t - half) / half
            };
            let cell = 48;
            let cols = (LOGICAL_W as i32 + cell - 1) / cell;
            let rows = (LOGICAL_H as i32 + cell - 1) / cell;
            for r in 0..rows {
                for c in 0..cols {
                    let diag = (c as f32 / cols as f32 + r as f32 / rows as f32) * 0.5;
                    let local = (phase * 1.55 - diag * 0.55).clamp(0.0, 1.0);
                    let sz = (local * cell as f32).ceil() as i32;
                    if sz > 0 {
                        let off = (cell - sz) / 2;
                        canvas.fill_rect(c * cell + off, r * cell + off, sz, sz, 0x110D14);
                    }
                }
            }
        }
    }
}

fn draw_px_line(
    canvas: &mut Canvas,
    x0: i32,
    y0: i32,
    x1: i32,
    y1: i32,
    color: u32,
    size: i32,
    alpha: u8,
) {
    let dx = (x1 - x0).abs();
    let dy = (y1 - y0).abs();
    let sx = if x0 < x1 { 1 } else { -1 };
    let sy = if y0 < y1 { 1 } else { -1 };
    let mut err = dx - dy;
    let mut x = x0;
    let mut y = y0;
    let half = size / 2;
    let mut guard = 0;
    while guard < 1200 {
        guard += 1;
        canvas.fill_rect_alpha(x - half, y - half, size, size, color, alpha);
        if x == x1 && y == y1 {
            break;
        }
        let e2 = err * 2;
        if e2 > -dy {
            err -= dy;
            x += sx;
        }
        if e2 < dx {
            err += dx;
            y += sy;
        }
    }
}

/// Draw one of the 12 crisp 14x14 procedural pixel stickers on the native software Canvas!
pub fn draw_sticker_sprite(canvas: &mut Canvas, sticker: StickerKind, x: i32, y: i32, scale: i32) {
    let grid: [&str; 14] = match sticker {
        StickerKind::Laugh => [
            "....kkkkkk....",
            "..kkyyyyyykk..",
            ".kyyyyyyyyyyk.",
            ".kyykkyykkyyk.",
            "kyykkyyyykkyyk",
            "kybkyyyyyykbkk",
            "kbbkyyyyyykbbk",
            "kyykwwwwwwkyyk",
            "kyykwrrrrwkyyk",
            ".kyykrrrrkyyk.",
            ".kyyykkkkyyyk.",
            "..kkyyyyyykk..",
            "....kkkkkk....",
            "..............",
        ],
        StickerKind::Sus => [
            "....kkkkkk....",
            "..kkyyyyyykk..",
            ".kyyyyyyyyyyk.",
            ".kykkkkkkkkky.",
            "kyywwkkyywwkky",
            "kyywwkkyywwkky",
            "kyyyyyyyyyyyyk",
            "kyyyyyyyyyyyyk",
            "kyyyykkkkkkyyk",
            ".kyyyyyyyyyyk.",
            ".kyyyyyyyyyyk.",
            "..kkyyyyyykk..",
            "....kkkkkk....",
            "..............",
        ],
        StickerKind::Fire => [
            "......kk......",
            ".....krrk.....",
            "....krorkk....",
            "...krrorrrk...",
            "..krroyyrrrk..",
            "..krooyyorrk..",
            ".krrrooyyorrk.",
            ".krrrowwworrk.",
            ".krroowwwoork.",
            ".krrooyyyoork.",
            "..krrooooork..",
            "...krrrrrrk...",
            "....kkkkkk....",
            "..............",
        ],
        StickerKind::Skull => [
            "...kkkkkkkk...",
            "..kwwwwwwwwk..",
            ".kwwwwwwwwwwk.",
            ".kwwwwwwwwwwk.",
            "kwwkkwwwwkkwwk",
            "kwwkkwwwwkkwwk",
            "kwwwwwwwwwwwwk",
            ".kwwwwkkwwwwk.",
            ".kwwwwwwwwwwk.",
            "..kkwkwkwkwk..",
            "...kwkwkwkw...",
            "...kkkkkkkk...",
            "..............",
            "..............",
        ],
        StickerKind::Crown => [
            "..............",
            ".kk...kk...kk.",
            "kyyk.kyyk.kyyk",
            "kyyk.kyyk.kyyk",
            "kyyykkyykkyyyk",
            "kyyyyyyyyyyyyk",
            "kyryyybyyyryyk",
            "kyyyyyyyyyyyyk",
            "kooooooooooook",
            "kkyyyyyyyyyykk",
            ".kkkkkkkkkkkk.",
            "..............",
            "..............",
            "..............",
        ],
        StickerKind::Clown => [
            "..kk......kk..",
            ".krrk.kk.krrk.",
            "krrkwwwwwwkrrk",
            "krrkwwwwwwkrrk",
            ".kkwkwkkwkwkk.",
            "..kwkwwwwkwk..",
            "..kwwwrrwwwk..",
            "..kwwwrrwwwk..",
            "..kwrwwwwrwk..",
            "..kwrrrrrrwk..",
            "...kwwwwwwk...",
            "....kkkkkk....",
            "..............",
            "..............",
        ],
        StickerKind::Rage => [
            "..kk......kk..",
            ".krrk.kk.krrk.",
            ".krrrrrrrrrrk.",
            "krrkrrrrrrkrrk",
            "krrrkrrrrkrrrk",
            "krrywkrrkwyrrk",
            "krrrrrrrrrrrrk",
            "krrrkkkkkkrrrk",
            "krrkwwwwwwkrrk",
            ".krrkkkkkkrrk.",
            ".krrrrrrrrrrk.",
            "..kkrrrrrrkk..",
            "....kkkkkk....",
            "..............",
        ],
        StickerKind::Cry => [
            "....kkkkkk....",
            "..kkyyyyyykk..",
            ".kyyyyyyyyyyk.",
            ".kyykkkykkkyk.",
            "kyykyykyykyyyk",
            "kyykbkyykbkyyk",
            "kyykbkyykbkyyk",
            "kyykbkkkkbkyyk",
            "kyykbbwwbbkyyk",
            ".kykbbwwbbkyk.",
            ".kbbkkkkkkbbk.",
            "..kbbkkkkbbk..",
            "...kk....kk...",
            "..............",
        ],
        StickerKind::Gg => [
            "....kkkkkk....",
            "..kkyyyyyykk..",
            ".kyyyyyyyyyyk.",
            "kkkkkkkkkkkkkk",
            "kknnnkkyknnnkk",
            "kknwwkkyknwwkk",
            ".kkkkkkkkkkkk.",
            "kyyyyyyyyyyyyk",
            "kyyykyyyykyyyk",
            ".kyyykkkkyyyk.",
            ".kyyyyyyyyyyk.",
            "..kkyyyyyykk..",
            "....kkkkkk....",
            "..............",
        ],
        StickerKind::Hurry => [
            "......kk......",
            ".....kyyk.....",
            "....kyyyyk....",
            "...kyywwyk....",
            "..kyywwyk.....",
            ".kyyywwykkkk..",
            ".kkkkkkkkwwyk.",
            ".....kyywwyk..",
            "....kyywwyk...",
            "...kyywwyk....",
            "...kyyyyk.....",
            "....kyyk......",
            ".....kk.......",
            "..............",
        ],
        StickerKind::Rich => [
            "....kkkkkk....",
            "..kkyyyyyykk..",
            ".kyywwyyyyyyk.",
            ".kywyyyyooyyk.",
            "kywyykkkkyyoyk",
            "kyyykyyyykoyyk",
            "kyyykywwykoyyk",
            "kyyykyyyykoyyk",
            "kyyyykkyyyooyk",
            ".kyyyyoooyyyk.",
            ".kyyoooooooyk.",
            "..kkooooookk..",
            "....kkkkkk....",
            "..............",
        ],
        StickerKind::Heart => [
            "..............",
            "..kkk....kkk..",
            ".kpppk..kpppk.",
            "kpwwppkkpppppk",
            "kpwppppppppppk",
            "kppppppppppppk",
            "kppppppppppppk",
            ".kppppppppppk.",
            "..kppppppppk..",
            "...kppppppk...",
            "....kppppk....",
            ".....kppk.....",
            "......kk......",
            "..............",
        ],
    };

    for (ry, row) in grid.iter().enumerate() {
        for (rx, ch) in row.bytes().enumerate() {
            let col = match ch {
                b'k' => 0x140F17,
                b'w' => 0xFFF8EA,
                b'y' => 0xF6D265,
                b'o' => 0xE88B2A,
                b'r' => 0xE64545,
                b'b' => 0x5AD0FF,
                b'p' => 0xFF75A8,
                b'n' => 0x6E657A,
                _ => continue,
            };
            canvas.fill_rect(
                x + rx as i32 * scale,
                y + ry as i32 * scale,
                scale,
                scale,
                col,
            );
        }
    }
}
