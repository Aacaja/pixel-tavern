#!/usr/bin/env python3
"""
Pixel Tavern v3 — Zero-Dependency Phase 1 Asset Generator.

Generates spec-compliant Modern HD-2D greybox assets for Godot 4.4:
  1. Strict 32 px/m pixel-art PBR texture sets (Albedo, Normal, Roughness, Metallic, Emissive)
     for all 6 modern craft-bar/industrial materials (Section 3.3).
  2. Real binary glTF 2.0 `.glb` static batches with DUAL UV CHANNELS (Section 4.1):
       - TEXCOORD_0 (UV1): exact 32 px/m pixel-grid aligned UVs (ZERO Mixels!).
       - TEXCOORD_1 (UV2): non-overlapping lightmap UVs with safe island margins.
     Outputs:
       - static_tavern_shell.glb       (terrazzo floor, brick walls, ceiling beams, rain window, stairs)
       - static_tavern_furniture.glb   (walnut bar, backlit bottle shelves, steel taps, leather booths, TV wall, neon frames)
       - static_tavern_foreground.glb  (Layer 1 overhead steel ducts, pendant shades, planters)
  3. Analytically pre-baked UV2 static Lightmap + Contact AO PNG (`tavern_lightmap.png`)
     modeling 2700K-3500K warm Edison/bar lights + 5500K-7500K cool urban rain window & neon bounce.
  4. Shared 2.5-3 head-tall Modern Pixel Character Atlas (`36x56 px` per frame = 1.125m x 1.75m at 32 px/m):
       - `modern_char_atlas.png` (base albedo with selective outlining, 6 columns x 4 rows)
       - `modern_char_mask.png`  (RGB palette-swap tint mask: R=jacket/primary, G=accent/accessory, B=hair/trim)

Runs with Python 3 standard library ONLY (no Pillow/numpy required).
"""

import json
import math
import os
import random
import struct
import zlib
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parents[2]
ASSETS_DIR = ROOT / "client-godot" / "assets"
MODELS_DIR = ASSETS_DIR / "models"
PBR_DIR = ASSETS_DIR / "textures" / "pbr"
LM_DIR = ASSETS_DIR / "textures" / "lightmaps"
CHAR_DIR = ASSETS_DIR / "textures" / "characters"

PPU = 32.0          # Global locked Pixels Per Meter (Section 3.1)
TILE_PX = 64        # Seamless PBR pixel texture size -> 2.0m x 2.0m in world space!
UV_PER_METER = PPU / TILE_PX  # 0.5 UV units per meter


# =============================================================================
# 1. Pure-Python PNG Encoder (RGBA8)
# =============================================================================
def write_png(path: Path, width: int, height: int, pixels: bytearray) -> None:
    """Write an uncompressed-filter RGBA8 PNG cleanly without external dependencies."""
    assert len(pixels) == width * height * 4
    path.parent.mkdir(parents=True, exist_ok=True)

    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)  # Filter type 0 (None)
        raw.extend(pixels[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=9)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    path.write_bytes(png)


class Canvas:
    def __init__(self, w: int, h: int, fill=(0, 0, 0, 255)):
        self.w = w
        self.h = h
        self.buf = bytearray(w * h * 4)
        self.fill(fill)

    def fill(self, rgba):
        r, g, b, a = rgba
        row = bytes([r, g, b, a]) * self.w
        for y in range(self.h):
            self.buf[y * self.w * 4 : (y + 1) * self.w * 4] = row

    def set_px(self, x: int, y: int, rgba):
        if 0 <= x < self.w and 0 <= y < self.h:
            i = (y * self.w + x) * 4
            self.buf[i] = max(0, min(255, int(rgba[0])))
            self.buf[i + 1] = max(0, min(255, int(rgba[1])))
            self.buf[i + 2] = max(0, min(255, int(rgba[2])))
            self.buf[i + 3] = max(0, min(255, int(rgba[3])))

    def rect(self, x: int, y: int, w: int, h: int, rgba):
        for yy in range(max(0, y), min(self.h, y + h)):
            for xx in range(max(0, x), min(self.w, x + w)):
                self.set_px(xx, yy, rgba)

    def save(self, path: Path):
        write_png(path, self.w, self.h, self.buf)


def height_to_normal(height_grid: List[List[float]], strength: float) -> Canvas:
    h = len(height_grid)
    w = len(height_grid[0])
    c = Canvas(w, h, (128, 128, 255, 255))
    for y in range(h):
        for x in range(w):
            hl = height_grid[y][(x - 1) % w]
            hr = height_grid[y][(x + 1) % w]
            hu = height_grid[(y - 1) % h][x]
            hd = height_grid[(y + 1) % h][x]
            dx = (hl - hr) * strength
            dy = (hu - hd) * strength
            dz = 1.0
            inv = 1.0 / math.sqrt(dx * dx + dy * dy + dz * dz)
            nx = int((dx * inv * 0.5 + 0.5) * 255)
            ny = int((dy * inv * 0.5 + 0.5) * 255)
            nz = int((dz * inv * 0.5 + 0.5) * 255)
            c.set_px(x, y, (nx, ny, nz, 255))
    return c


# =============================================================================
# 2. Modern Realistic Pixel PBR Texture Generator (Section 3.3, 64x64 @ 32 px/m)
# =============================================================================
def generate_pbr_textures() -> None:
    rng = random.Random(20260301)

    # 2.1 Warm Aged Honey-Oak Wide-Plank Tavern Floor (matte oiled wood, roughness 0.72-0.84, ZERO cold black glare!)
    albedo = Canvas(TILE_PX, TILE_PX, (124, 78, 44, 255))
    rough = Canvas(TILE_PX, TILE_PX, (196, 196, 196, 255))
    metal = Canvas(TILE_PX, TILE_PX, (0, 0, 0, 255))
    hgrid = [[0.55 for _ in range(TILE_PX)] for _ in range(TILE_PX)]
    plank_tones = [
        (134, 86, 48), (118, 72, 40), (144, 94, 54), (112, 68, 38),
        (128, 82, 46), (138, 88, 50), (120, 74, 42), (132, 84, 48),
    ]
    for p_idx in range(8):
        y0 = p_idx * 8
        br, bg, bb = plank_tones[p_idx]
        joint_x = (p_idx * 23 + 12) % TILE_PX
        for dy in range(8):
            yy = y0 + dy
            for x in range(TILE_PX):
                is_h_seam = (dy == 0)
                is_v_seam = (x == joint_x)
                if is_h_seam or is_v_seam:
                    albedo.set_px(x, yy, (58, 34, 20, 255))
                    rough.set_px(x, yy, (230, 230, 230, 255))
                    hgrid[yy][x] = 0.22
                else:
                    # Organic warm honey-oak woodgrain fibers + gentle knot ripple
                    grain = int(math.sin((x + p_idx * 17) * 0.28 + math.sin(dy * 0.8) * 1.4) * 6) + rng.randint(-3, 3)
                    bevel_shade = 5 if dy == 1 else (-6 if dy == 7 else 0)
                    r = br + grain + bevel_shade
                    g = bg + int(grain * 0.72) + bevel_shade
                    b = bb + int(grain * 0.45) + (bevel_shade // 2)
                    albedo.set_px(x, yy, (r, g, b, 255))
                    rv = 184 + rng.randint(-12, 24)  # ~0.72-0.82 warm matte oiled wood (NO mirror black glare!)
                    rough.set_px(x, yy, (rv, rv, rv, 255))
                    hgrid[yy][x] = 0.58 + grain * 0.012
        # Subtle rustic wrought-iron plank nails flanking each end-seam
        for nx in ((joint_x - 2) % TILE_PX, (joint_x + 2) % TILE_PX):
            for ny in (y0 + 2, y0 + 5):
                albedo.set_px(nx, ny, (68, 44, 30, 255))
                hgrid[ny][nx] = 0.38
    albedo.save(PBR_DIR / "terrazzo_albedo.png")
    height_to_normal(hgrid, 1.8).save(PBR_DIR / "terrazzo_normal.png")
    rough.save(PBR_DIR / "terrazzo_roughness.png")
    metal.save(PBR_DIR / "terrazzo_metallic.png")

    # 2.1b Cozy Woven Crimson & Gold Tavern Tapestry Rug (matte cloth roughness 0.90-0.96)
    rug_alb = Canvas(TILE_PX, TILE_PX, (124, 32, 36, 255))
    rug_rgh = Canvas(TILE_PX, TILE_PX, (236, 236, 236, 255))
    rug_met = Canvas(TILE_PX, TILE_PX, (0, 0, 0, 255))
    rug_hg = [[0.5 for _ in range(TILE_PX)] for _ in range(TILE_PX)]
    for y in range(TILE_PX):
        for x in range(TILE_PX):
            weave = 6 if ((x + y) % 2 == 0) else -6
            bx = min(x, TILE_PX - 1 - x)
            by = min(y, TILE_PX - 1 - y)
            bmin = min(bx, by)
            if bmin in (2, 3, 7):
                # Warm antique gold woven border
                rug_alb.set_px(x, y, (214 + weave, 162 + weave, 68 + weave // 2, 255))
                rug_hg[y][x] = 0.70
            elif bmin in (4, 5, 6):
                # Deep midnight-navy inner trim band
                rug_alb.set_px(x, y, (42 + weave, 46, 68 + weave, 255))
                rug_hg[y][x] = 0.56
            elif ((x % 16 == 8 and abs(y % 16 - 8) <= 3) or (y % 16 == 8 and abs(x % 16 - 8) <= 3)):
                # Warm amber-gold diamond tapestry weave pattern
                rug_alb.set_px(x, y, (194 + weave, 134 + weave, 56, 255))
                rug_hg[y][x] = 0.65
            else:
                # Rich warm burgundy tavern carpet field
                rug_alb.set_px(x, y, (126 + weave + rng.randint(-3, 3), 34 + weave // 2, 38 + weave // 2, 255))
                rug_hg[y][x] = 0.48 + weave * 0.015
            rv = 232 + rng.randint(-8, 12)
            rug_rgh.set_px(x, y, (rv, rv, rv, 255))
    rug_alb.save(PBR_DIR / "tavern_rug_albedo.png")
    height_to_normal(rug_hg, 2.2).save(PBR_DIR / "tavern_rug_normal.png")
    rug_rgh.save(PBR_DIR / "tavern_rug_roughness.png")
    rug_met.save(PBR_DIR / "tavern_rug_metallic.png")

    # 2.2 Weathered Industrial Red Brick Wall (roughness 0.78-0.92, metallic 0)
    albedo = Canvas(TILE_PX, TILE_PX, (64, 58, 60, 255))
    rough = Canvas(TILE_PX, TILE_PX, (220, 220, 220, 255))
    metal = Canvas(TILE_PX, TILE_PX, (0, 0, 0, 255))
    hgrid = [[0.25 for _ in range(TILE_PX)] for _ in range(TILE_PX)]
    brick_pal = [
        (114, 58, 50), (104, 52, 46), (122, 64, 54), (94, 48, 44), (110, 56, 52),
    ]
    for row in range(8):
        y0 = row * 8
        offset = (row % 2) * 8
        for col_i in range(4):
            x0 = (col_i * 16 + offset) % TILE_PX
            br, bg, bb = brick_pal[(row * 3 + col_i) % len(brick_pal)]
            for dy in range(1, 8):
                for dx in range(1, 16):
                    xx = (x0 + dx) % TILE_PX
                    yy = y0 + dy
                    jit = rng.randint(-6, 6)
                    shade = 4 if dy == 1 else (-6 if dy == 7 else 0)
                    albedo.set_px(xx, yy, (br + jit + shade, bg + jit + shade, bb + jit + shade, 255))
                    rv = 200 + rng.randint(0, 32)
                    rough.set_px(xx, yy, (rv, rv, rv, 255))
                    hgrid[yy][xx] = 0.78 + jit * 0.015
    albedo.save(PBR_DIR / "brick_albedo.png")
    height_to_normal(hgrid, 3.2).save(PBR_DIR / "brick_normal.png")
    rough.save(PBR_DIR / "brick_roughness.png")
    metal.save(PBR_DIR / "brick_metallic.png")

    # 2.3 Satin Walnut Wood (modern craft bar top & paneling, roughness 0.42-0.60)
    albedo = Canvas(TILE_PX, TILE_PX, (92, 60, 42, 255))
    rough = Canvas(TILE_PX, TILE_PX, (124, 124, 124, 255))
    metal = Canvas(TILE_PX, TILE_PX, (0, 0, 0, 255))
    hgrid = [[0.55 for _ in range(TILE_PX)] for _ in range(TILE_PX)]
    for plank in range(8):
        y0 = plank * 8
        tone = rng.randint(-8, 8)
        for dy in range(8):
            for x in range(TILE_PX):
                yy = y0 + dy
                if dy == 7:
                    albedo.set_px(x, yy, (54, 34, 24, 255))
                    rough.set_px(x, yy, (180, 180, 180, 255))
                    hgrid[yy][x] = 0.25
                else:
                    grain = int(math.sin((x + plank * 11) * 0.35 + dy * 0.7) * 5) + rng.randint(-2, 2)
                    albedo.set_px(x, yy, (96 + tone + grain, 63 + tone + grain, 43 + tone + grain // 2, 255))
                    rv = 114 + rng.randint(-10, 16)  # ~0.45 satin lacquer
                    rough.set_px(x, yy, (rv, rv, rv, 255))
                    hgrid[yy][x] = 0.60 + grain * 0.012
    albedo.save(PBR_DIR / "walnut_albedo.png")
    height_to_normal(hgrid, 1.8).save(PBR_DIR / "walnut_normal.png")
    rough.save(PBR_DIR / "walnut_roughness.png")
    metal.save(PBR_DIR / "walnut_metallic.png")

    # 2.4 Brushed Stainless Steel / Gunmetal (draft taps, ducts, frames, roughness 0.20-0.34, metallic 0.90)
    albedo = Canvas(TILE_PX, TILE_PX, (148, 156, 168, 255))
    rough = Canvas(TILE_PX, TILE_PX, (64, 64, 64, 255))
    metal = Canvas(TILE_PX, TILE_PX, (236, 236, 236, 255))
    hgrid = [[0.5 for _ in range(TILE_PX)] for _ in range(TILE_PX)]
    for y in range(TILE_PX):
        streak = rng.randint(-9, 9)
        for x in range(TILE_PX):
            j = rng.randint(-3, 3)
            v = 148 + streak + j
            if x == 0 or y == 0:
                v -= 28
                hgrid[y][x] = 0.30
            else:
                hgrid[y][x] = 0.52 + streak * 0.008
            albedo.set_px(x, y, (v - 4, v, v + 6, 255))
            rv = 58 + abs(streak) * 2 + rng.randint(0, 10)
            rough.set_px(x, y, (rv, rv, rv, 255))
    albedo.save(PBR_DIR / "steel_albedo.png")
    height_to_normal(hgrid, 1.5).save(PBR_DIR / "steel_normal.png")
    rough.save(PBR_DIR / "steel_roughness.png")
    metal.save(PBR_DIR / "steel_metallic.png")

    # 2.5 Warm Saddle-Leather / Aged Cognac Booths (cozy night tavern seating, roughness 0.72-0.86)
    albedo = Canvas(TILE_PX, TILE_PX, (96, 54, 36, 255))
    rough = Canvas(TILE_PX, TILE_PX, (198, 198, 198, 255))
    metal = Canvas(TILE_PX, TILE_PX, (0, 0, 0, 255))
    hgrid = [[0.6 for _ in range(TILE_PX)] for _ in range(TILE_PX)]
    for y in range(TILE_PX):
        for x in range(TILE_PX):
            tx = x % 16
            ty = y % 16
            seam = (tx == 0 or ty == 0)
            tuft = (abs(tx - 8) <= 1 and abs(ty - 8) <= 1)
            j = rng.randint(-3, 3)
            if seam or tuft:
                albedo.set_px(x, y, (56, 30, 20, 255))
                rough.set_px(x, y, (230, 230, 230, 255))
                hgrid[y][x] = 0.25
            else:
                albedo.set_px(x, y, (98 + j, 56 + j, 36 + j // 2, 255))
                rv = 188 + rng.randint(-10, 18)
                rough.set_px(x, y, (rv, rv, rv, 255))
                hgrid[y][x] = 0.66 + j * 0.01
    albedo.save(PBR_DIR / "leather_albedo.png")
    height_to_normal(hgrid, 2.0).save(PBR_DIR / "leather_normal.png")
    rough.save(PBR_DIR / "leather_roughness.png")
    metal.save(PBR_DIR / "leather_metallic.png")

    # 2.6 Modern Neon / Backlit Craft-Bottle Shelf & LED Display Wall (Emissive + Crisp Glass)
    albedo = Canvas(TILE_PX, TILE_PX, (22, 26, 36, 255))
    emissive = Canvas(TILE_PX, TILE_PX, (0, 0, 0, 255))
    rough = Canvas(TILE_PX, TILE_PX, (28, 28, 28, 255))
    metal = Canvas(TILE_PX, TILE_PX, (40, 40, 40, 255))
    # Horizontal backlit shelf rails & colorful glass craft bottles
    for shelf_y in (18, 42):
        albedo.rect(0, shelf_y, TILE_PX, 3, (96, 66, 44, 255))
        # Warm 3000K LED strip underneath each shelf
        emissive.rect(1, shelf_y - 2, TILE_PX - 2, 2, (255, 178, 86, 255))
        albedo.rect(1, shelf_y - 2, TILE_PX - 2, 2, (255, 204, 130, 255))
        # Crisp pixel glass bottles
        bottle_cols = [(255, 168, 52), (46, 208, 192), (242, 92, 96), (255, 214, 92), (120, 180, 255)]
        for bi in range(8):
            bx = 3 + bi * 8
            col = bottle_cols[(bi + shelf_y) % len(bottle_cols)]
            albedo.rect(bx + 1, shelf_y - 12, 4, 10, (*col, 255))
            albedo.rect(bx + 2, shelf_y - 15, 2, 3, (*col, 255))
            emissive.rect(bx + 2, shelf_y - 10, 2, 7, (col[0] // 2, col[1] // 2, col[2] // 2, 255))
            albedo.set_px(bx + 1, shelf_y - 11, (255, 255, 255, 255))
    # Electric cyan + amber neon top trim
    emissive.rect(2, 2, 28, 2, (46, 232, 218, 255))
    albedo.rect(2, 2, 28, 2, (160, 255, 248, 255))
    emissive.rect(34, 2, 28, 2, (255, 159, 28, 255))
    albedo.rect(34, 2, 28, 2, (255, 224, 150, 255))
    albedo.save(PBR_DIR / "neon_bar_albedo.png")
    emissive.save(PBR_DIR / "neon_bar_emissive.png")
    rough.save(PBR_DIR / "neon_bar_roughness.png")
    metal.save(PBR_DIR / "neon_bar_metallic.png")

    # 2.7 Rainy Urban Night Window Backdrop (Cool 6500K skyline + warm bokeh streetlamps)
    albedo = Canvas(TILE_PX, TILE_PX, (18, 28, 46, 255))
    emissive = Canvas(TILE_PX, TILE_PX, (14, 24, 44, 255))
    rough = Canvas(TILE_PX, TILE_PX, (22, 22, 22, 255))
    for y in range(TILE_PX):
        t = y / (TILE_PX - 1)
        r = int(14 + t * 14)
        g = int(24 + t * 22)
        b = int(46 + t * 34)
        albedo.rect(0, y, TILE_PX, 1, (r, g, b, 255))
        emissive.rect(0, y, TILE_PX, 1, (int(r * 0.8), int(g * 0.9), int(b * 1.1), 255))
    # Distant city towers
    towers = [(2, 22, 10, 42), (14, 14, 11, 50), (27, 26, 9, 38), (38, 10, 12, 54), (52, 20, 10, 44)]
    for tx, ty, tw, th in towers:
        albedo.rect(tx, ty, tw, th, (12, 18, 30, 255))
        emissive.rect(tx, ty, tw, th, (8, 14, 26, 255))
        for wy in range(ty + 3, 60, 4):
            for wx in range(tx + 2, tx + tw - 2, 3):
                if rng.random() < 0.42:
                    wc = (255, 198, 118, 255) if rng.random() < 0.65 else (112, 220, 255, 255)
                    albedo.set_px(wx, wy, wc)
                    emissive.set_px(wx, wy, wc)
    # Dark steel window mullions
    albedo.rect(0, 0, TILE_PX, 2, (26, 30, 38, 255))
    albedo.rect(0, 31, TILE_PX, 2, (26, 30, 38, 255))
    albedo.rect(0, 0, 2, TILE_PX, (26, 30, 38, 255))
    albedo.rect(31, 0, 2, TILE_PX, (26, 30, 38, 255))
    emissive.rect(0, 0, TILE_PX, 2, (0, 0, 0, 255))
    emissive.rect(0, 31, TILE_PX, 2, (0, 0, 0, 255))
    emissive.rect(0, 0, 2, TILE_PX, (0, 0, 0, 255))
    emissive.rect(31, 0, 2, TILE_PX, (0, 0, 0, 255))
    albedo.save(PBR_DIR / "city_window_albedo.png")
    emissive.save(PBR_DIR / "city_window_emissive.png")
    rough.save(PBR_DIR / "city_window_roughness.png")


# =============================================================================
# 3. Real Binary glTF 2.0 (.glb) Dual-UV Mesh Builder + Analytical UV2 Lightmap
# =============================================================================
class FaceRecord:
    __slots__ = ("mat", "p0", "p1", "p2", "p3", "n", "u_axis", "v_axis", "w", "h", "uv2_rect")

    def __init__(self, mat, p0, p1, p2, p3, n, u_axis, v_axis, w, h):
        self.mat = mat
        self.p0 = p0
        self.p1 = p1
        self.p2 = p2
        self.p3 = p3
        self.n = n
        self.u_axis = u_axis
        self.v_axis = v_axis
        self.w = w
        self.h = h
        self.uv2_rect = (0.0, 0.0, 0.0, 0.0)


def add_box(
    faces: List[FaceRecord],
    mat: str,
    cx: float,
    cy: float,
    cz: float,
    sx: float,
    sy: float,
    sz: float,
    skip_faces: Tuple[str, ...] = (),
    face_mats: Dict[str, str] = None,
):
    """Add an axis-aligned box with exact 32 px/m UV1 dimensions and outward normals."""
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    x0, x1 = cx - hx, cx + hx
    y0, y1 = cy - hy, cy + hy
    z0, z1 = cz - hz, cz + hz
    fmap = face_mats or {}

    # (name, p0, p1, p2, p3, normal, u_axis, v_axis, w, h) — CCW winding
    defs = [
        ("top",    (x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0), (0, 1, 0),  (1, 0, 0),  (0, 0, -1), sx, sz),
        ("bottom", (x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (0, -1, 0), (1, 0, 0),  (0, 0, 1),  sx, sz),
        ("front",  (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), (0, 0, 1),  (1, 0, 0),  (0, 1, 0),  sx, sy),
        ("back",   (x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0), (0, 0, -1), (-1, 0, 0), (0, 1, 0),  sx, sy),
        ("right",  (x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (1, 0, 0),  (0, 0, -1), (0, 1, 0),  sz, sy),
        ("left",   (x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0), (-1, 0, 0), (0, 0, 1),  (0, 1, 0),  sz, sy),
    ]
    for name, p0, p1, p2, p3, n, ua, va, w, h in defs:
        if name in skip_faces:
            continue
        faces.append(FaceRecord(fmap.get(name, mat), p0, p1, p2, p3, n, ua, va, w, h))


def pack_uv2_grid(faces: List[FaceRecord]) -> None:
    """Pack all faces into non-overlapping grid cells in [0,1]^2 with 4% safe margin."""
    count = max(1, len(faces))
    cols = math.ceil(math.sqrt(count))
    rows = math.ceil(count / cols)
    cell_w = 1.0 / cols
    cell_h = 1.0 / rows
    pad_x = cell_w * 0.08
    pad_y = cell_h * 0.08
    for idx, f in enumerate(faces):
        c = idx % cols
        r = idx // cols
        f.uv2_rect = (
            c * cell_w + pad_x,
            r * cell_h + pad_y,
            (c + 1) * cell_w - pad_x,
            (r + 1) * cell_h - pad_y,
        )


def bake_analytical_lightmap(faces: List[FaceRecord], out_path: Path, res: int = 512) -> None:
    """
    Analytically bake Modern Realistic Warm (2800K-3300K) + Cool Urban Window/Neon (6000K-7000K)
    irradiance + soft floor/wall contact AO into UV2 lightmap texture!
    """
    # Virtual static bake lights: (pos, color_rgb, intensity, radius)
    bake_lights = [
        # Warm Edison pendant lamps (3000K)
        ((-4.6, 3.8, -0.6), (1.00, 0.76, 0.50), 1.45, 7.5),
        (( 0.0, 3.9,  0.4), (1.00, 0.80, 0.58), 1.75, 8.8),
        (( 4.6, 3.8, -0.6), (1.00, 0.76, 0.50), 1.45, 7.5),
        # Warm craft-bar backlit strip (2800K)
        (( 0.0, 2.0, -4.1), (1.00, 0.66, 0.34), 1.55, 6.2),
        # Cool urban rain window light from left/back windows (6500K)
        ((-8.2, 2.6, -2.5), (0.44, 0.68, 1.00), 1.35, 9.0),
        (( 8.2, 2.6, -2.5), (0.44, 0.68, 1.00), 1.15, 8.5),
        # Modern neon accents (Electric Teal & Coral Red)
        (( 5.2, 2.6, -4.8), (0.18, 0.88, 0.82), 1.15, 5.8),
        ((-5.2, 2.6, -4.8), (1.00, 0.38, 0.42), 0.95, 5.5),
    ]

    canvas = Canvas(res, res, (62, 66, 78, 255))

    def eval_point(px: float, py: float, pz: float, nx: float, ny: float, nz: float):
        # Balanced modern urban ambient fill (cool slate shadow floor + warm indoor bounce)
        lr = 0.24 + max(0.0, ny) * 0.14
        lg = 0.25 + max(0.0, ny) * 0.14
        lb = 0.30 + max(0.0, ny) * 0.13

        for (lx, ly, lz), (cr, cg, cb), inten, rad in bake_lights:
            dx, dy, dz = lx - px, ly - py, lz - pz
            dist2 = dx * dx + dy * dy + dz * dz
            dist = math.sqrt(dist2) + 1e-4
            if dist > rad:
                continue
            ndotl = max(0.0, (dx * nx + dy * ny + dz * nz) / dist)
            # Soft wrapped diffuse + smooth inverse-square falloff
            wrap = ndotl * 0.78 + 0.22
            falloff = max(0.0, 1.0 - (dist / rad) ** 2)
            att = inten * wrap * (falloff * falloff) / (1.0 + dist2 * 0.08)
            lr += cr * att
            lg += cg * att
            lb += cb * att

        # Soft architectural contact AO near floor-wall junctions & room corners
        ao = 1.0
        if ny > 0.5:  # Floor
            d_wall = min(abs(pz + 5.6), abs(px + 9.4), abs(px - 9.4))
            ao *= 0.72 + 0.28 * min(1.0, d_wall / 1.4)
            # Subtle shadow under bar counter & booths
            if -5.1 < pz < -3.0 and abs(px) < 3.5:
                ao *= 0.65
            if abs(px) > 5.6 and -1.8 < pz < 2.2:
                ao *= 0.76
        elif abs(ny) < 0.5:  # Vertical walls & counters
            ao *= 0.74 + 0.26 * min(1.0, py / 0.85)
            ao *= 0.80 + 0.20 * min(1.0, abs(4.6 - py) / 0.9)

        lr *= ao
        lg *= ao
        lb *= ao
        # Soft Reinhard compression into [0..1] sRGB lightmap range (with 1.4x headroom decoded in shader)
        def enc(v: float) -> int:
            mapped = v / (1.0 + v * 0.35)
            srgb = pow(max(0.0, min(1.0, mapped / 1.35)), 1.0 / 2.2)
            return int(srgb * 255)

        return (enc(lr), enc(lg), enc(lb), 255)

    for f in faces:
        u0, v0, u1, v1 = f.uv2_rect
        x0 = max(0, int(math.floor(u0 * res)) - 2)
        x1 = min(res - 1, int(math.ceil(u1 * res)) + 2)
        y0 = max(0, int(math.floor(v0 * res)) - 2)
        y1 = min(res - 1, int(math.ceil(v1 * res)) + 2)
        du = max(1e-5, u1 - u0)
        dv = max(1e-5, v1 - v0)

        p0, p1, p2, p3 = f.p0, f.p1, f.p2, f.p3
        nx, ny, nz = f.n
        for py_i in range(y0, y1 + 1):
            # Flip V because PNG y=0 is top while glTF UV v=0 is top!
            v_norm = max(0.0, min(1.0, ((py_i + 0.5) / res - v0) / dv))
            for px_i in range(x0, x1 + 1):
                u_norm = max(0.0, min(1.0, ((px_i + 0.5) / res - u0) / du))
                # Bilinear world position on quad (p0=BL, p1=BR, p2=TR, p3=TL)
                wx = (1 - u_norm) * (1 - v_norm) * p0[0] + u_norm * (1 - v_norm) * p1[0] + u_norm * v_norm * p2[0] + (1 - u_norm) * v_norm * p3[0]
                wy = (1 - u_norm) * (1 - v_norm) * p0[1] + u_norm * (1 - v_norm) * p1[1] + u_norm * v_norm * p2[1] + (1 - u_norm) * v_norm * p3[1]
                wz = (1 - u_norm) * (1 - v_norm) * p0[2] + u_norm * (1 - v_norm) * p1[2] + u_norm * v_norm * p2[2] + (1 - u_norm) * v_norm * p3[2]
                canvas.set_px(px_i, py_i, eval_point(wx, wy, wz, nx, ny, nz))

    canvas.save(out_path)


def write_glb(path: Path, node_name: str, faces: List[FaceRecord]) -> None:
    """
    Export a spec-compliant binary glTF 2.0 `.glb` grouping faces by material into minimal primitives
    with POSITION, NORMAL, TANGENT, TEXCOORD_0 (32 px/m UV1), TEXCOORD_1 (non-overlapping UV2), and INDICES.
    """
    by_mat: Dict[str, List[FaceRecord]] = {}
    for f in faces:
        by_mat.setdefault(f.mat, []).append(f)

    mat_names = sorted(by_mat.keys())
    bin_buf = bytearray()
    buffer_views = []
    accessors = []
    primitives = []
    materials = [{"name": m, "pbrMetallicRoughness": {"baseColorFactor": [1, 1, 1, 1]}} for m in mat_names]

    def append_bytes(data: bytes, target: int) -> int:
        while len(bin_buf) % 4 != 0:
            bin_buf.append(0)
        offset = len(bin_buf)
        bin_buf.extend(data)
        bv_idx = len(buffer_views)
        buffer_views.append({
            "buffer": 0,
            "byteOffset": offset,
            "byteLength": len(data),
            "target": target,
        })
        return bv_idx

    for mat_idx, mname in enumerate(mat_names):
        mfaces = by_mat[mname]
        pos_data = bytearray()
        nrm_data = bytearray()
        tan_data = bytearray()
        uv1_data = bytearray()
        uv2_data = bytearray()
        idx_data = bytearray()

        min_p = [1e9, 1e9, 1e9]
        max_p = [-1e9, -1e9, -1e9]
        vert_count = 0

        for f in mfaces:
            u1_max = round(f.w * UV_PER_METER * TILE_PX) / TILE_PX
            v1_max = round(f.h * UV_PER_METER * TILE_PX) / TILE_PX
            u2_0, v2_0, u2_1, v2_1 = f.uv2_rect
            pts = (f.p0, f.p1, f.p2, f.p3)
            uv1s = ((0.0, v1_max), (u1_max, v1_max), (u1_max, 0.0), (0.0, 0.0))
            uv2s = ((u2_0, v2_0), (u2_1, v2_0), (u2_1, v2_1), (u2_0, v2_1))

            for p, uv1, uv2 in zip(pts, uv1s, uv2s):
                pos_data.extend(struct.pack("<fff", p[0], p[1], p[2]))
                nrm_data.extend(struct.pack("<fff", f.n[0], f.n[1], f.n[2]))
                tan_data.extend(struct.pack("<ffff", f.u_axis[0], f.u_axis[1], f.u_axis[2], 1.0))
                uv1_data.extend(struct.pack("<ff", uv1[0], uv1[1]))
                uv2_data.extend(struct.pack("<ff", uv2[0], uv2[1]))
                for k in range(3):
                    min_p[k] = min(min_p[k], p[k])
                    max_p[k] = max(max_p[k], p[k])

            base = vert_count
            idx_data.extend(struct.pack("<HHHHHH", base, base + 1, base + 2, base, base + 2, base + 3))
            vert_count += 4

        bv_pos = append_bytes(bytes(pos_data), 34962)
        bv_nrm = append_bytes(bytes(nrm_data), 34962)
        bv_tan = append_bytes(bytes(tan_data), 34962)
        bv_uv1 = append_bytes(bytes(uv1_data), 34962)
        bv_uv2 = append_bytes(bytes(uv2_data), 34962)
        bv_idx = append_bytes(bytes(idx_data), 34963)

        acc_pos = len(accessors)
        accessors.append({"bufferView": bv_pos, "componentType": 5126, "count": vert_count, "type": "VEC3", "min": min_p, "max": max_p})
        acc_nrm = len(accessors)
        accessors.append({"bufferView": bv_nrm, "componentType": 5126, "count": vert_count, "type": "VEC3"})
        acc_tan = len(accessors)
        accessors.append({"bufferView": bv_tan, "componentType": 5126, "count": vert_count, "type": "VEC4"})
        acc_uv1 = len(accessors)
        accessors.append({"bufferView": bv_uv1, "componentType": 5126, "count": vert_count, "type": "VEC2"})
        acc_uv2 = len(accessors)
        accessors.append({"bufferView": bv_uv2, "componentType": 5126, "count": vert_count, "type": "VEC2"})
        acc_idx = len(accessors)
        accessors.append({"bufferView": bv_idx, "componentType": 5123, "count": len(mfaces) * 6, "type": "SCALAR"})

        primitives.append({
            "attributes": {
                "POSITION": acc_pos,
                "NORMAL": acc_nrm,
                "TANGENT": acc_tan,
                "TEXCOORD_0": acc_uv1,
                "TEXCOORD_1": acc_uv2,
            },
            "indices": acc_idx,
            "material": mat_idx,
        })

    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)

    gltf = {
        "asset": {"version": "2.0", "generator": "PixelTavern-v3-DualUV-Generator"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"name": node_name, "mesh": 0}],
        "meshes": [{"name": node_name + "_Mesh", "primitives": primitives}],
        "materials": materials,
        "buffers": [{"byteLength": len(bin_buf)}],
        "bufferViews": buffer_views,
        "accessors": accessors,
    }
    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_buf)
    header = struct.pack("<III", 0x46546C67, 2, total_len)
    chunk_json = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
    chunk_bin = struct.pack("<II", len(bin_buf), 0x004E4942) + bytes(bin_buf)

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(header + chunk_json + chunk_bin)


def generate_tavern_glbs() -> None:
    # -------------------------------------------------------------------------
    # Batch 1: Modern Craft-Beer Industrial Tavern Shell (`static_tavern_shell.glb`)
    # -------------------------------------------------------------------------
    shell_faces: List[FaceRecord] = []

    # Polished terrazzo floor (20m x 12m, clean low-contrast play plane)
    add_box(shell_faces, "mat_terrazzo_floor", 0.0, -0.1, 0.0, 20.0, 0.2, 12.0, skip_faces=("bottom", "back", "front", "left", "right"))

    # Back red-brick architectural wall (left & right wings flanking central backlit bar + windows)
    add_box(shell_faces, "mat_red_brick", -6.4, 2.4, -5.8, 7.2, 4.8, 0.4, skip_faces=("bottom", "back"))
    add_box(shell_faces, "mat_red_brick",  0.0, 2.4, -5.8, 5.6, 4.8, 0.4, skip_faces=("bottom", "back"))
    add_box(shell_faces, "mat_red_brick",  6.4, 2.4, -5.8, 7.2, 4.8, 0.4, skip_faces=("bottom", "back"))

    # Side industrial walls with rain-streaked floor-to-ceiling night windows (Layer 4 backdrop!)
    add_box(shell_faces, "mat_red_brick", -9.8, 2.4, -4.4, 0.4, 4.8, 3.2, skip_faces=("bottom", "left"))
    add_box(shell_faces, "mat_night_window", -9.65, 2.4, 0.0, 0.15, 4.2, 5.6, skip_faces=("bottom", "left", "top"))
    add_box(shell_faces, "mat_red_brick", -9.8, 2.4, 4.4, 0.4, 4.8, 3.2, skip_faces=("bottom", "left"))

    add_box(shell_faces, "mat_red_brick", 9.8, 2.4, -4.4, 0.4, 4.8, 3.2, skip_faces=("bottom", "right"))
    add_box(shell_faces, "mat_night_window", 9.65, 2.4, 0.0, 0.15, 4.2, 5.6, skip_faces=("bottom", "right", "top"))
    add_box(shell_faces, "mat_red_brick", 9.8, 2.4, 4.4, 0.4, 4.8, 3.2, skip_faces=("bottom", "right"))

    # Upper back-wall rain night windows (peek of rainy urban night skyline behind bar)
    add_box(shell_faces, "mat_night_window", -6.2, 3.1, -5.58, 3.8, 2.2, 0.1, skip_faces=("bottom", "back"))
    add_box(shell_faces, "mat_night_window",  6.2, 3.1, -5.58, 3.8, 2.2, 0.1, skip_faces=("bottom", "back"))

    # Industrial brushed-steel structural I-beam pillars & wainscot baseboard
    for px in (-9.4, -3.2, 3.2, 9.4):
        add_box(shell_faces, "mat_brushed_steel", px, 2.4, -5.45, 0.36, 4.8, 0.36, skip_faces=("bottom", "top"))
    add_box(shell_faces, "mat_walnut_wood", 0.0, 0.45, -5.55, 19.2, 0.9, 0.12, skip_faces=("bottom", "back"))

    # Right-back mezzanine steel staircase silhouette (Midground storytelling!)
    for step_i in range(6):
        add_box(
            shell_faces,
            "mat_walnut_wood",
            7.8 + step_i * 0.28,
            0.22 + step_i * 0.32,
            -4.4,
            0.35,
            0.12,
            1.2,
            skip_faces=("bottom",),
        )
    add_box(shell_faces, "mat_brushed_steel", 8.5, 1.3, -3.82, 2.0, 0.08, 0.08, skip_faces=("bottom",))

    # -------------------------------------------------------------------------
    # Batch 2: Modern Craft Bar, Draft Taps, Booths & LED Wall (`static_tavern_furniture.glb`)
    # -------------------------------------------------------------------------
    furn_faces: List[FaceRecord] = []

    # Central craft-beer bar counter (walnut top + dark steel apron + backlit bottle shelf behind)
    add_box(furn_faces, "mat_brushed_steel", 0.0, 0.50, -3.6, 5.8, 1.0, 0.9, skip_faces=("bottom", "top"))
    add_box(furn_faces, "mat_walnut_wood",   0.0, 1.06, -3.55, 6.1, 0.14, 1.15, skip_faces=("bottom",))
    # Backlit craft-beer bottle wall behind bar
    add_box(furn_faces, "mat_neon_emissive", 0.0, 2.25, -5.42, 4.8, 2.4, 0.3, skip_faces=("bottom", "back"))
    # Brushed stainless steel 4-tap craft beer tower
    add_box(furn_faces, "mat_brushed_steel", -0.8, 1.48, -3.45, 0.18, 0.72, 0.18, skip_faces=("bottom",))
    add_box(furn_faces, "mat_brushed_steel",  0.8, 1.48, -3.45, 0.18, 0.72, 0.18, skip_faces=("bottom",))
    add_box(furn_faces, "mat_brushed_steel",  0.0, 1.78, -3.45, 1.85, 0.16, 0.18, skip_faces=("bottom",))

    # 5 Modern steel-and-walnut bar stools in front of bar counter
    for sx in (-2.2, -1.1, 0.0, 1.1, 2.2):
        add_box(furn_faces, "mat_brushed_steel", sx, 0.34, -2.55, 0.16, 0.68, 0.16, skip_faces=("bottom",))
        add_box(furn_faces, "mat_walnut_wood",   sx, 0.72, -2.55, 0.42, 0.10, 0.42, skip_faces=("bottom",))

    # Left & Right matte leather booths + walnut cocktail tables (Midground social zones)
    for side in (-1.0, 1.0):
        bx = side * 7.2
        # Booth bench & backrest
        add_box(furn_faces, "mat_matte_leather", bx + side * 0.9, 0.30, 0.4, 0.85, 0.60, 3.2, skip_faces=("bottom",))
        add_box(furn_faces, "mat_matte_leather", bx + side * 1.25, 0.85, 0.4, 0.25, 0.90, 3.2, skip_faces=("bottom",))
        # Walnut booth table
        add_box(furn_faces, "mat_brushed_steel", bx - side * 0.25, 0.38, 0.4, 0.24, 0.76, 1.6, skip_faces=("bottom",))
        add_box(furn_faces, "mat_walnut_wood",   bx - side * 0.25, 0.80, 0.4, 1.05, 0.10, 2.4, skip_faces=("bottom",))

    # DJ Booth / Jukebox corner (Back-Left interactive station!)
    add_box(furn_faces, "mat_brushed_steel", -6.2, 0.58, -3.8, 2.2, 1.16, 1.0, skip_faces=("bottom",))
    add_box(furn_faces, "mat_neon_emissive", -6.2, 0.72, -3.28, 1.8, 0.65, 0.06, skip_faces=("bottom", "back"))

    # Large Modern LED Leaderboard / Voting TV Wall (Back-Right)
    add_box(furn_faces, "mat_brushed_steel", 5.8, 2.45, -5.48, 3.4, 1.85, 0.14, skip_faces=("bottom", "back"))
    add_box(furn_faces, "mat_neon_emissive", 5.8, 2.45, -5.39, 3.1, 1.55, 0.04, skip_faces=("bottom", "back"))

    # -------------------------------------------------------------------------
    # Batch 3: Layer 1 Foreground Framing (`static_tavern_foreground.glb`)
    # -------------------------------------------------------------------------
    fg_faces: List[FaceRecord] = []
    # Overhead industrial steel ventilation pipe & hanging pendant shades near upper lens edge
    add_box(fg_faces, "mat_brushed_steel", 0.0, 4.45, 4.6, 20.0, 0.32, 0.32)
    for lx in (-4.6, 0.0, 4.6):
        add_box(fg_faces, "mat_brushed_steel", lx, 4.0, 4.2, 0.62, 0.26, 0.62)
    # Corner foreground low planters/partitions (bottom corners, softly DoF blurred, never blocking center!)
    add_box(fg_faces, "mat_walnut_wood", -8.4, 0.55, 5.4, 2.4, 1.1, 0.6, skip_faces=("bottom",))
    add_box(fg_faces, "mat_walnut_wood",  8.4, 0.55, 5.4, 2.4, 1.1, 0.6, skip_faces=("bottom",))

    # Pack UV2 jointly across shell + furniture so a single shared UV2 lightmap texture covers all static meshes!
    all_static = shell_faces + furn_faces + fg_faces
    pack_uv2_grid(all_static)
    bake_analytical_lightmap(all_static, LM_DIR / "tavern_lightmap.png", res=512)

    write_glb(MODELS_DIR / "static_tavern_shell.glb", "StaticTavernShell", shell_faces)
    write_glb(MODELS_DIR / "static_tavern_furniture.glb", "StaticTavernFurniture", furn_faces)
    write_glb(MODELS_DIR / "static_tavern_foreground.glb", "StaticTavernForeground", fg_faces)


# =============================================================================
# 4. Shared Modern Realistic Pixel Character Atlas (36x56 px @ 32 px/m = 1.75m!)
#    2.5-3 head-tall modern streetwear proportions + Selective Outlining + Palette Mask
# =============================================================================
def generate_character_atlas() -> None:
    fw, fh = 36, 56
    cols = 6  # Idle0, Idle1, Walk0, Walk1, Dash, Wave/Emote
    rows = 4  # Style 0: Hoodie, Style 1: Bomber Jacket, Style 2: Street Trench, Style 3: Craft Apron
    albedo = Canvas(fw * cols, fh * rows, (0, 0, 0, 0))
    mask = Canvas(fw * cols, fh * rows, (0, 0, 0, 0))

    def draw_px(ox: int, oy: int, x: int, y: int, col, mcol=(0, 0, 0, 255)):
        albedo.set_px(ox + x, oy + y, (*col, 255))
        mask.set_px(ox + x, oy + y, (*mcol, 255))

    def draw_rect(ox: int, oy: int, x: int, y: int, w: int, h: int, col, mcol=(0, 0, 0, 255)):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                draw_px(ox, oy, xx, yy, col, mcol)

    skin = (232, 192, 162)
    skin_sh = (196, 152, 124)
    skin_out = (112, 78, 62)       # Selective warm skin outline (NOT harsh black!)
    hair = (44, 42, 52)
    hair_hi = (72, 70, 86)
    pants = (38, 44, 56)
    pants_hi = (56, 64, 80)
    shoe = (226, 228, 234)
    shoe_sole = (46, 50, 60)

    # Neutral light grey base on tintable areas so shader multiplies cleanly with 10-player accent colors!
    jacket_base = (212, 216, 224)
    jacket_sh = (156, 162, 174)
    jacket_out = (72, 78, 92)      # Selective tinted outline
    accent_base = (236, 238, 242)

    for row in range(rows):
        for col in range(cols):
            ox, oy = col * fw, row * fh
            bob = 1 if col == 1 else (0 if col != 4 else 2)
            lean = 2 if col == 4 else 0
            leg_l = -2 if col == 2 else (2 if col == 3 else (-3 if col == 4 else 0))
            leg_r = -leg_l
            wave = (col == 5)

            # ---- LEGS & MODERN SNEAKERS (y = 38..55, anchored cleanly at bottom y=55!) ----
            lx = 12 + lean // 2
            rx = 19 + lean // 2
            # Left leg
            draw_rect(ox, oy, lx, 38 + bob, 5, 13 + min(0, leg_l), pants)
            draw_rect(ox, oy, lx + 1, 39 + bob, 2, 11 + min(0, leg_l), pants_hi)
            # Right leg
            draw_rect(ox, oy, rx, 38 + bob, 5, 13 + min(0, leg_r), pants)
            draw_rect(ox, oy, rx + 1, 39 + bob, 2, 11 + min(0, leg_r), pants_hi)
            # Sneakers (bottom row y=55 sits flush on ground)
            ly_shoe = min(51, 51 + min(0, leg_l))
            ry_shoe = min(51, 51 + min(0, leg_r))
            draw_rect(ox, oy, lx - 1, ly_shoe, 6, 3, shoe)
            draw_rect(ox, oy, lx - 1, ly_shoe + 3, 6, 1, shoe_sole)
            draw_rect(ox, oy, rx, ry_shoe, 6, 3, shoe)
            draw_rect(ox, oy, rx, ry_shoe + 3, 6, 1, shoe_sole)

            # ---- TORSO / MODERN STREETWEAR JACKET (y = 21..39, R channel tint mask!) ----
            tx = 10 + lean
            ty = 21 + bob
            # Selective outer silhouette (slightly darker, inherits tint softly)
            draw_rect(ox, oy, tx - 1, ty, 18, 18, jacket_out, (190, 0, 0, 255))
            draw_rect(ox, oy, tx, ty + 1, 16, 16, jacket_base, (255, 0, 0, 255))
            # Right-side shadow fold for depth
            draw_rect(ox, oy, tx + 11, ty + 2, 5, 15, jacket_sh, (255, 0, 0, 255))

            # Style-specific modern silhouette accents (G channel secondary accent mask!)
            if row == 0:  # Street Hoodie + white drawstrings + front pocket
                draw_rect(ox, oy, tx + 3, ty + 10, 10, 5, jacket_sh, (255, 0, 0, 255))
                draw_rect(ox, oy, tx + 6, ty + 2, 1, 6, accent_base, (0, 255, 0, 255))
                draw_rect(ox, oy, tx + 9, ty + 2, 1, 6, accent_base, (0, 255, 0, 255))
            elif row == 1:  # Bomber Jacket + metallic zipper & collar rib
                draw_rect(ox, oy, tx + 7, ty + 1, 2, 16, accent_base, (0, 255, 0, 255))
                draw_rect(ox, oy, tx, ty + 15, 16, 2, (48, 52, 62))
            elif row == 2:  # Long Modern Trench / Overshirt
                draw_rect(ox, oy, tx, ty + 16, 16, 5, jacket_base, (255, 0, 0, 255))
                draw_rect(ox, oy, tx + 5, ty + 1, 6, 14, (42, 46, 58))
                draw_rect(ox, oy, tx + 7, ty + 3, 2, 3, accent_base, (0, 255, 0, 255))
            else:  # Craft-Bar Bartender Apron over Crisp Shirt
                draw_rect(ox, oy, tx, ty + 1, 16, 6, (230, 232, 236))
                draw_rect(ox, oy, tx + 3, ty + 6, 10, 14, jacket_base, (255, 0, 0, 255))
                draw_rect(ox, oy, tx + 2, ty + 12, 12, 2, accent_base, (0, 255, 0, 255))

            # ---- ARMS (swinging / waving) ----
            arm_l_y = ty + 2 + (1 if leg_r > 0 else 0)
            arm_r_y = ty - 7 if wave else ty + 2 + (1 if leg_l > 0 else 0)
            draw_rect(ox, oy, tx - 3, arm_l_y, 3, 11, jacket_base, (255, 0, 0, 255))
            draw_rect(ox, oy, tx - 3, arm_l_y + 11, 3, 3, skin)
            if wave:
                draw_rect(ox, oy, tx + 16, arm_r_y, 3, 11, jacket_base, (255, 0, 0, 255))
                draw_rect(ox, oy, tx + 16, arm_r_y - 3, 3, 3, skin)
            else:
                draw_rect(ox, oy, tx + 16, arm_r_y, 3, 11, jacket_sh, (255, 0, 0, 255))
                draw_rect(ox, oy, tx + 16, arm_r_y + 11, 3, 3, skin_sh)

            # ---- HEAD & MODERN HAIRSTYLE / ACCESSORY (y = 5..21 -> ~2.8 head-tall!) ----
            hx = 12 + lean
            hy = 7 + bob
            # Neck
            draw_rect(ox, oy, hx + 4, hy + 12, 4, 3, skin_sh)
            # Selective face silhouette
            draw_rect(ox, oy, hx, hy + 2, 12, 11, skin_out)
            draw_rect(ox, oy, hx + 1, hy + 3, 10, 9, skin)
            draw_rect(ox, oy, hx + 8, hy + 4, 3, 7, skin_sh)
            # Expressive modern eyes (clean, crisp)
            draw_rect(ox, oy, hx + 3, hy + 7, 2, 2, (28, 30, 38))
            draw_rect(ox, oy, hx + 7, hy + 7, 2, 2, (28, 30, 38))
            draw_px(ox, oy, hx + 3, hy + 7, (255, 255, 255))
            draw_px(ox, oy, hx + 7, hy + 7, (255, 255, 255))

            # Hair & Modern Accessories (B channel subtle hair tint / G channel headgear accent)
            draw_rect(ox, oy, hx - 1, hy - 1, 14, 5, hair, (0, 0, 120, 255))
            draw_rect(ox, oy, hx, hy, 12, 3, hair_hi, (0, 0, 120, 255))
            draw_rect(ox, oy, hx - 1, hy + 2, 2, 5, hair, (0, 0, 120, 255))
            draw_rect(ox, oy, hx + 11, hy + 2, 2, 5, hair, (0, 0, 120, 255))

            if row == 0:  # Modern Beanie accent
                draw_rect(ox, oy, hx, hy - 3, 12, 3, accent_base, (0, 255, 0, 255))
            elif row == 1:  # Over-ear Studio Headphones
                draw_rect(ox, oy, hx - 2, hy + 4, 2, 5, accent_base, (0, 255, 0, 255))
                draw_rect(ox, oy, hx + 12, hy + 4, 2, 5, accent_base, (0, 255, 0, 255))
                draw_rect(ox, oy, hx + 1, hy - 2, 10, 1, accent_base, (0, 255, 0, 255))
            elif row == 2:  # Sleek Modern Shades
                draw_rect(ox, oy, hx + 2, hy + 6, 8, 3, (24, 28, 38))
                draw_rect(ox, oy, hx + 3, hy + 7, 2, 1, (110, 224, 255))
                draw_rect(ox, oy, hx + 7, hy + 7, 2, 1, (110, 224, 255))

    albedo.save(CHAR_DIR / "modern_char_atlas.png")
    mask.save(CHAR_DIR / "modern_char_mask.png")


def main():
    generate_pbr_textures()
    generate_tavern_glbs()
    generate_character_atlas()
    print("[generate_greybox_assets] Generated all Modern HD-2D PBR textures, dual-UV .glb meshes, UV2 lightmap, and 36x56 character atlas!")


if __name__ == "__main__":
    main()
