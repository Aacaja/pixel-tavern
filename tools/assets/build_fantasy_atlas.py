#!/usr/bin/env python3
"""
Build Crisp Animated Octopath-Style HD-2D Fantasy Hero Atlas & 3D Normal Map.
Takes the 5 generated #FF00FF chroma-key fantasy hero images, removes magenta background
via exterior flood-fill + edge spill desaturation, places each hero bottom-centered in 96x96 cells,
synthesizes 6 snappy HD-2D animation frames (Idle0, Idle1, Walk0, Walk1, Dash, Cheer),
and computes a genuine 3D spherical/relief pixel Normal Map for dynamic swaying tavern lighting!
"""

import math
from collections import deque
from pathlib import Path
from PIL import Image

HERO_INPUTS = [
    "/shots_src/hero_paladin_1798179394009.jpg",
    "/shots_src/hero_mage_1798179383162.jpg",
    "/shots_src/hero_rogue_1798179385734.jpg",
    "/shots_src/hero_bard_1798179392945.jpg",
    "/shots_src/hero_alchemist_1798179388925.jpg",
]

OUT_ATLAS = Path("/work/client-godot/assets/textures/characters/fantasy_heroes_atlas.png")
OUT_NORMAL = Path("/work/client-godot/assets/textures/characters/fantasy_heroes_normal.png")

CELL_W = 96
CELL_H = 96
COLS = 6
ROWS = len(HERO_INPUTS)


def is_magenta_bg(r: int, g: int, b: int, strict: bool = False) -> bool:
    # Detect pure #FF00FF and JPEG compression halo around magenta
    mag_strength = min(r, b) - g
    if strict:
        return r > 175 and b > 175 and g < 95 and mag_strength > 95
    return r > 140 and b > 140 and g < 130 and mag_strength > 55


def extract_hero(path: str) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    # Downsample slightly first to clean JPEG blocks cleanly, keeping crisp pixel art edges
    w, h = im.size
    px = im.load()

    # Exterior flood-fill from all 4 borders to remove ONLY background magenta (protects interior clothes!)
    visited = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))

    while q:
        x, y = q.popleft()
        if x < 0 or x >= w or y < 0 or y >= h or visited[y][x]:
            continue
        r, g, b, _ = px[x, y]
        if is_magenta_bg(r, g, b, strict=False):
            visited[y][x] = True
            px[x, y] = (0, 0, 0, 0)
            q.append((x + 1, y))
            q.append((x - 1, y))
            q.append((x, y + 1))
            q.append((x, y - 1))

    # Also clean enclosed background pockets (e.g. between legs / arms / staff) using strict magenta check
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and is_magenta_bg(r, g, b, strict=True):
                px[x, y] = (0, 0, 0, 0)

    # Despill 2px border halo around transparent pixels so zero pink fringe survives!
    to_clean = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            adj_trans = (
                px[x - 1, y][3] == 0 or px[x + 1, y][3] == 0 or
                px[x, y - 1][3] == 0 or px[x, y + 1][3] == 0
            )
            if adj_trans and (min(r, b) - g) > 28:
                to_clean.append((x, y))
    for x, y in to_clean:
        r, g, b, a = px[x, y]
        if (min(r, b) - g) > 55:
            px[x, y] = (0, 0, 0, 0)
        else:
            # Clamp magenta spill down to dark outline tone
            cap = g + 12
            px[x, y] = (min(r, cap), g, min(b, cap), 255)

    # Crop tight around non-transparent pixels
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)

    # Fit cleanly into CELL_W x CELL_H with 4px top breathing headroom & feet flush at bottom y=CELL_H-1
    bw, bh = im.size
    target_h = CELL_H - 6
    target_w = CELL_W - 6
    scale = min(target_w / bw, target_h / bh)
    nw = max(1, int(round(bw * scale)))
    nh = max(1, int(round(bh * scale)))
    # NEAREST keeps authentic crisp Octopath pixel-art edges!
    resized = im.resize((nw, nh), Image.Resampling.NEAREST)

    # Re-threshold alpha strictly to binary cutout (zero semi-transparent blurry halo!)
    rpx = resized.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = rpx[x, y]
            if a < 140 or (min(r, b) - g) > 48:
                rpx[x, y] = (0, 0, 0, 0)
            else:
                rpx[x, y] = (r, g, b, 255)

    cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    ox = (CELL_W - nw) // 2
    oy = CELL_H - nh
    cell.paste(resized, (ox, oy), resized)
    return cell


def make_anim_frame(base: Image.Image, col: int) -> Image.Image:
    """Synthesize snappy 8-12 FPS HD-2D animation frames while keeping crisp nearest-neighbor pixels."""
    if col == 0:
        return base.copy()

    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    bpx = base.load()
    opx = out.load()

    if col == 1:
        # Idle breathing: upper 72% drops gently by 1px while boots stay planted!
        split_y = int(CELL_H * 0.74)
        for y in range(CELL_H):
            for x in range(CELL_W):
                sy = y - 1 if y < split_y else y
                if 0 <= sy < CELL_H:
                    opx[x, y] = bpx[x, sy]
        return out

    if col in (2, 3):
        # Energetic JRPG walk stride: slight 2px bounce + alternating left/right foot stride & torso sway
        dir_s = -1 if col == 2 else 1
        split_y = int(CELL_H * 0.72)
        for y in range(CELL_H):
            for x in range(CELL_W):
                if y < split_y:
                    sx = x - dir_s
                    sy = y + 2
                else:
                    # Shear lower legs slightly for crisp alternating stride
                    is_left_half = x < CELL_W // 2
                    foot_lift = 2 if (is_left_half == (col == 2)) else 0
                    sx = x + (dir_s if is_left_half else -dir_s)
                    sy = y + foot_lift
                if 0 <= sx < CELL_W and 0 <= sy < CELL_H:
                    opx[x, y] = bpx[sx, sy]
        return out

    if col == 4:
        # Heroic forward-leaning dash!
        for y in range(CELL_H):
            t = 1.0 - (y / float(CELL_H))
            shift_x = int(round(t * 7.0)) - 2
            sy = min(CELL_H - 1, y + 2)
            for x in range(CELL_W):
                sx = x - shift_x
                if 0 <= sx < CELL_W:
                    opx[x, y] = bpx[sx, sy]
        return out

    # col == 5: Joyful hop cheer!
    for y in range(CELL_H):
        sy = y + 4
        if 0 <= sy < CELL_H:
            for x in range(CELL_W):
                opx[x, y] = bpx[x, sy]
    return out


def compute_normal_cell(cell: Image.Image) -> Image.Image:
    """
    Generate a genuine 3D rounded/beveled pixel Normal Map from sprite silhouette + luminance relief!
    Gives dynamic swaying tavern lights real directional wrap across armor, faces, hats, and capes!
    """
    px = cell.load()
    nrm = Image.new("RGBA", (CELL_W, CELL_H), (128, 128, 255, 255))
    npx = nrm.load()

    # Compute simple bounding center of opaque silhouette for cylindrical 3D wrap
    xs = [x for y in range(CELL_H) for x in range(CELL_W) if px[x, y][3] > 128]
    ys = [y for y in range(CELL_H) for x in range(CELL_W) if px[x, y][3] > 128]
    if not xs:
        return nrm
    cx = (min(xs) + max(xs)) * 0.5
    half_w = max(8.0, (max(xs) - min(xs)) * 0.5)
    cy = (min(ys) + max(ys)) * 0.5
    half_h = max(8.0, (max(ys) - min(ys)) * 0.5)

    def luma(x: int, y: int) -> float:
        if x < 0 or x >= CELL_W or y < 0 or y >= CELL_H or px[x, y][3] < 128:
            return 0.0
        r, g, b, _ = px[x, y]
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255.0

    for y in range(CELL_H):
        for x in range(CELL_W):
            if px[x, y][3] < 128:
                npx[x, y] = (128, 128, 255, 0)
                continue
            # Cylindrical character volume normal (makes side lights sweep naturally across body!)
            nx_vol = max(-0.75, min(0.75, (x - cx) / half_w * 0.65))
            ny_vol = max(-0.45, min(0.45, -(y - cy) / half_h * 0.30))
            # Fine pixel-art bump relief from luminance gradient
            dx = (luma(x - 1, y) - luma(x + 1, y)) * 0.45
            dy = (luma(x, y - 1) - luma(x, y + 1)) * 0.45
            nx = nx_vol + dx
            ny = ny_vol + dy
            nz = math.sqrt(max(0.15, 1.0 - min(0.85, nx * nx + ny * ny)))
            inv = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz)
            r = int((nx * inv * 0.5 + 0.5) * 255)
            g = int((ny * inv * 0.5 + 0.5) * 255)
            b = int((nz * inv * 0.5 + 0.5) * 255)
            npx[x, y] = (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)), 255)
    return nrm


def main():
    atlas = Image.new("RGBA", (CELL_W * COLS, CELL_H * ROWS), (0, 0, 0, 0))
    normal_atlas = Image.new("RGBA", (CELL_W * COLS, CELL_H * ROWS), (128, 128, 255, 0))

    for row, src in enumerate(HERO_INPUTS):
        base = extract_hero(src)
        for col in range(COLS):
            frame = make_anim_frame(base, col)
            nrm = compute_normal_cell(frame)
            atlas.paste(frame, (col * CELL_W, row * CELL_H))
            normal_atlas.paste(nrm, (col * CELL_W, row * CELL_H))

    OUT_ATLAS.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(OUT_ATLAS)
    normal_atlas.save(OUT_NORMAL)
    print(f"[build_fantasy_atlas] Saved {OUT_ATLAS} ({atlas.size}) and {OUT_NORMAL}!")


if __name__ == "__main__":
    main()
