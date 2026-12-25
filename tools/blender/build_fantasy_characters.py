"""
Pixel Tavern v3 — Real 3D Stylized Fantasy JRPG Heroes Builder (Blender 3.4.1 Headless).

Models 5 distinct, charming, articulated chibi-JRPG 3D fantasy heroes directly in Blender,
paints crisp expressive JRPG anime/pixel face textures, rigs every hero with a shared 12-bone
Armature (`Skeleton3D`), authors 9 distinct skeletal animations (`Idle`, `Walk`, `Dash`, `Wave`,
`Cheer`, `Dance`, `Action`, `Sit`, `Stun`), and exports clean glTF 2.0 `.glb` files:
  - client-godot/assets/models/characters/hero_paladin.glb
  - client-godot/assets/models/characters/hero_mage.glb
  - client-godot/assets/models/characters/hero_rogue.glb
  - client-godot/assets/models/characters/hero_bard.glb
  - client-godot/assets/models/characters/hero_alchemist.glb

Run inside Docker (`pixel-tavern-blender:local`):
  blender --background --python tools/blender/build_fantasy_characters.py
"""

import math
import os
import struct
import zlib

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_MODELS = os.path.join(ROOT, "client-godot", "assets", "models", "characters")
OUT_FACES = os.path.join(ROOT, "client-godot", "assets", "textures", "characters", "faces")

FPS = 24


# =============================================================================
# 1. Crisp JRPG Chibi Face Texture Generator (Pure Python RGBA PNG, 128x128)
# =============================================================================
def write_png(path: str, w: int, h: int, buf: bytearray) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = bytearray()
    stride = w * 4
    for y in range(h):
        raw.append(0)
        raw.extend(buf[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def make_jrpg_face_png(
    path: str,
    skin_rgb=(245, 206, 178),
    eye_rgb=(46, 118, 224),
    brow_rgb=(92, 62, 42),
    blush_rgb=(238, 138, 134),
    smile_style: str = "happy",
) -> None:
    """Paint a charming HD-2D JRPG chibi face onto a 128x128 UV-mapped sphere texture.
    Front of head maps around u=0.50 (x=64), v=0.52 (y=66)."""
    w, h = 128, 128
    buf = bytearray(w * h * 4)

    def set_px(x: int, y: int, r: int, g: int, b: int, a: int = 255):
        if 0 <= x < w and 0 <= y < h:
            i = (y * w + x) * 4
            buf[i] = max(0, min(255, r))
            buf[i + 1] = max(0, min(255, g))
            buf[i + 2] = max(0, min(255, b))
            buf[i + 3] = a

    def blend_px(x: int, y: int, r: int, g: int, b: int, alpha: float):
        if 0 <= x < w and 0 <= y < h:
            i = (y * w + x) * 4
            inv = 1.0 - alpha
            buf[i] = int(buf[i] * inv + r * alpha)
            buf[i + 1] = int(buf[i + 1] * inv + g * alpha)
            buf[i + 2] = int(buf[i + 2] * inv + b * alpha)
            buf[i + 3] = 255

    # Soft warm skin base with subtle chin/top gradient
    sr, sg, sb = skin_rgb
    for y in range(h):
        shade = 1.0 - 0.08 * abs(y / h - 0.5)
        for x in range(w):
            set_px(x, y, int(sr * shade), int(sg * shade), int(sb * shade), 255)

    def fill_ellipse(cx: float, cy: float, rx: float, ry: float, rgb, alpha: float = 1.0):
        for y in range(int(cy - ry - 2), int(cy + ry + 3)):
            for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if d <= 1.0:
                    if alpha >= 0.999:
                        set_px(x, y, rgb[0], rgb[1], rgb[2], 255)
                    else:
                        fall = (1.0 - d) * alpha
                        blend_px(x, y, rgb[0], rgb[1], rgb[2], fall)

    # Soft rosy anime cheeks (bold enough to read cleanly from HD-2D tavern camera!)
    fill_ellipse(46.0, 77.5, 6.2, 3.6, blush_rgb, 0.52)
    fill_ellipse(82.0, 77.5, 6.2, 3.6, blush_rgb, 0.52)

    # Expressive big JRPG eyes (slightly larger & clearer from camera distance!)
    er, eg, eb = eye_rgb
    dark_eye = (max(12, er // 4), max(12, eg // 4), max(18, eb // 3))
    bright_eye = (min(255, er + 72), min(255, eg + 72), min(255, eb + 72))
    lash = (28, 20, 26)

    for side, ex in ((-1, 51.0), (1, 77.0)):
        # Crisp white sclera
        fill_ellipse(ex, 65.5, 6.4, 7.6, (254, 254, 255))
        # Colored iris
        fill_ellipse(ex - side * 0.4, 66.2, 4.9, 6.2, eye_rgb)
        # Bright lower iris crescent
        fill_ellipse(ex - side * 0.4, 68.8, 3.4, 2.7, bright_eye)
        # Deep pupil center
        fill_ellipse(ex - side * 0.4, 65.4, 2.5, 3.3, dark_eye)
        # Thick upper eyelash arch
        for dx in range(-7, 8):
            lx = int(ex + dx)
            ly = int(58.4 + (dx * dx) * 0.062)
            set_px(lx, ly, *lash)
            set_px(lx, ly + 1, *lash)
            set_px(lx, ly + 2, *lash)
        # Bright anime specular eye catchlights!
        fill_ellipse(ex - 1.9, 62.6, 1.9, 1.9, (255, 255, 255))
        fill_ellipse(ex + 1.8, 68.8, 1.1, 1.1, (255, 255, 255))
        # Expressive eyebrows above eyes
        for dx in range(-5, 6):
            bx = int(ex + dx)
            tilt = -0.16 * side * dx if smile_style == "confident" else 0.05 * dx * dx
            by = int(52.8 + tilt)
            set_px(bx, by, *brow_rgb)
            set_px(bx, by + 1, *brow_rgb)

    # Subtle cute nose dot
    blend_px(64, 73, 192, 136, 112, 0.70)
    blend_px(64, 74, 192, 136, 112, 0.55)

    # Charming JRPG mouth (y=79..83)
    mouth_col = (146, 62, 62)
    if smile_style == "cat":
        # Cute ":3" cat smile for Cat-Ear Alchemist!
        for dx in range(-6, 7):
            mx = 64 + dx
            my = int(80.6 - abs(abs(dx) - 3.0) * 0.48)
            set_px(mx, my, *mouth_col)
            set_px(mx, my + 1, *mouth_col)
    elif smile_style == "confident":
        # Cheerful confident JRPG grin (curves UP on the right!)
        for dx in range(-5, 6):
            mx = 64 + dx
            my = int(81.0 - dx * 0.22 - (dx * dx) * 0.07)
            set_px(mx, my, *mouth_col)
            set_px(mx, my + 1, *mouth_col)
    else:
        # Warm happy smile (curves UP at both corners!)
        for dx in range(-5, 6):
            mx = 64 + dx
            my = int(79.2 + (25 - dx * dx) * 0.11)
            set_px(mx, my, *mouth_col)
            set_px(mx, my + 1, *mouth_col)

    write_png(path, w, h, buf)


# =============================================================================
# 2. Blender Material & Stylized Geometry Helpers
# =============================================================================
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name: str, rgba, roughness=0.65, metallic=0.0, emission_rgba=None, emission_strength=0.0, image_path=None):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular" in bsdf.inputs:
        bsdf.inputs["Specular"].default_value = 0.35
    if emission_rgba is not None and emission_strength > 0.0:
        bsdf.inputs["Emission"].default_value = emission_rgba
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if image_path is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.load(image_path, check_existing=True)
        img.pack()
        tex.image = img
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def create_smooth_part(
    name: str,
    bone_name: str,
    mat,
    prim: str,
    loc=(0, 0, 0),
    scale=(1, 1, 1),
    rot_deg=(0, 0, 0),
    segs=14,
    rings=10,
    radius1=1.0,
    radius2=0.6,
    depth=1.0,
    subsurf=0,
    bevel_w=0.0,
    face_uv=False,
    smooth=True,
):
    """Create a sculpted Blender mesh part in Blender Z-up coordinates (facing -Y so glTF export faces +Z!)."""
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm = bmesh.new()
    if prim == "sphere":
        bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    elif prim == "cone":
        bmesh.ops.create_cone(
            bm, cap_ends=True, cap_tris=False, segments=segs, radius1=radius1, radius2=radius2, depth=depth
        )
    elif prim == "cube":
        bmesh.ops.create_cube(bm, size=1.0)
    elif prim == "icosphere":
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)

    # Apply local non-uniform scale & bevel before transform
    for v in bm.verts:
        v.co.x *= scale[0]
        v.co.y *= scale[1]
        v.co.z *= scale[2]

    if bevel_w > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel_w, segments=2, affect="EDGES", clamp_overlap=True)

    # Optional spherical front-facing UV projection for the JRPG head face texture!
    if face_uv:
        uv_layer = bm.loops.layers.uv.verify()
        for f in bm.faces:
            for loop in f.loops:
                co = loop.vert.co
                # Front of head is -Y in Blender (which exports to +Z in glTF!)
                ang = math.atan2(co.x, -co.y)  # 0 at front (-Y), +pi/2 at +X
                u = 0.5 + (ang / (math.pi * 1.15))
                nrm_z = co.z / max(0.001, scale[2])
                v = 0.5 + math.asin(max(-1.0, min(1.0, nrm_z))) / math.pi
                loop[uv_layer].uv = (max(0.01, min(0.99, u)), max(0.01, min(0.99, v)))
    else:
        uv_layer = bm.loops.layers.uv.verify()
        for f in bm.faces:
            for loop in f.loops:
                loop[uv_layer].uv = (0.5, 0.5)

    # Apply rotation & world position
    rot_m = Euler(tuple(math.radians(a) for a in rot_deg), "XYZ").to_matrix().to_4x4()
    trans_m = Matrix.Translation(Vector(loc))
    bmesh.ops.transform(bm, matrix=trans_m @ rot_m, verts=bm.verts)

    if smooth:
        for f in bm.faces:
            f.smooth = True

    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)

    if subsurf > 0:
        mod = obj.modifiers.new("Subsurf", "SUBSURF")
        mod.levels = subsurf
        mod.render_levels = subsurf
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier="Subsurf")

    # Tag the target Armature bone via vertex group (rigid 1.0 skinning -> zero distortion, single batched mesh!)
    vg = obj.vertex_groups.new(name=bone_name)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    return obj


# =============================================================================
# 3. Shared 12-Bone Chibi-JRPG Armature + 9 Expressive Animations
# =============================================================================
BONE_DEFS = {
    # name: (head, tail, parent) — Blender Z-up, facing -Y (glTF +Z forward!)
    "Root":       ((0.0, 0.0, 0.00), (0.0, 0.0, 0.18), None),
    "Hips":       ((0.0, 0.0, 0.44), (0.0, 0.0, 0.58), "Root"),
    "Torso":      ((0.0, 0.0, 0.58), (0.0, 0.0, 0.92), "Hips"),
    "Head":       ((0.0, 0.0, 0.92), (0.0, 0.0, 1.38), "Torso"),
    "Cape":       ((0.0, 0.14, 0.86), (0.0, 0.24, 0.34), "Torso"),
    "Arm_L":      ((-0.23, 0.0, 0.86), (-0.34, 0.0, 0.54), "Torso"),
    "Hand_L":     ((-0.34, 0.0, 0.54), (-0.36, -0.10, 0.44), "Arm_L"),
    "Arm_R":      (( 0.23, 0.0, 0.86), ( 0.34, 0.0, 0.54), "Torso"),
    "Hand_R":     (( 0.34, 0.0, 0.54), ( 0.36, -0.10, 0.44), "Arm_R"),
    "Leg_L":      ((-0.11, 0.0, 0.44), (-0.12, 0.0, 0.06), "Hips"),
    "Leg_R":      (( 0.11, 0.0, 0.44), ( 0.12, 0.0, 0.06), "Hips"),
    "Tail":       ((0.0, 0.15, 0.46), (0.0, 0.42, 0.62), "Hips"),
}


def build_armature(name: str):
    arm_data = bpy.data.armatures.new(name + "_Armature")
    arm_obj = bpy.data.objects.new(name + "_Rig", arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")

    ebones = {}
    for bname, (head, tail, _parent) in BONE_DEFS.items():
        eb = arm_data.edit_bones.new(bname)
        eb.head = Vector(head)
        eb.tail = Vector(tail)
        ebones[bname] = eb

    for bname, (_head, _tail, parent) in BONE_DEFS.items():
        if parent is not None:
            ebones[bname].parent = ebones[parent]

    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def set_pose_key(arm_obj, frame: int, pose_dict: dict):
    """Apply XYZ degree rotations and optional location offsets to pose bones & insert smooth keyframes."""
    for bname, vals in pose_dict.items():
        pb = arm_obj.pose.bones.get(bname)
        if pb is None:
            continue
        pb.rotation_mode = "XYZ"
        rot = vals.get("rot", (0.0, 0.0, 0.0))
        loc = vals.get("loc", None)
        pb.rotation_euler = Euler((math.radians(rot[0]), math.radians(rot[1]), math.radians(rot[2])), "XYZ")
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)
        if loc is not None:
            pb.location = Vector(loc)
            pb.keyframe_insert(data_path="location", frame=frame)


def reset_pose(arm_obj):
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
        pb.location = Vector((0.0, 0.0, 0.0))
        pb.scale = Vector((1.0, 1.0, 1.0))


def author_all_animations(arm_obj, class_id: str):
    """Author 9 rich, expressive 3D skeletal animations cleanly pushed onto NLA tracks for glTF export."""
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="POSE")
    bpy.context.scene.render.fps = FPS

    if not arm_obj.animation_data:
        arm_obj.animation_data_create()

    def build_action(act_name: str, end_frame: int, keyframes: list):
        act = bpy.data.actions.new(name=act_name)
        arm_obj.animation_data.action = act
        reset_pose(arm_obj)
        # Ensure all bones get clean neutral rest keys at start/end so clips never bleed!
        neutral = {b: {"rot": (0, 0, 0), "loc": (0, 0, 0)} for b in BONE_DEFS}
        set_pose_key(arm_obj, 1, neutral)
        set_pose_key(arm_obj, end_frame, neutral)

        for frame, pdict in keyframes:
            set_pose_key(arm_obj, frame, pdict)

        # Smooth Bezier interpolation for lively organic motion
        for fcu in act.fcurves:
            for kp in fcu.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "AUTO_CLAMPED"
                kp.handle_right_type = "AUTO_CLAMPED"

        track = arm_obj.animation_data.nla_tracks.new()
        track.name = act_name
        strip = track.strips.new(act_name, 1, act)
        strip.action_frame_start = 1
        strip.action_frame_end = end_frame
        arm_obj.animation_data.action = None

    # 1. Idle (48f = 2.0s) — Lively breathing, gentle look-around, swaying cape/tail & relaxed weapon poise
    build_action("Idle", 49, [
        (1,  {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (2, 0, 0)}, "Head": {"rot": (0, 0, -5)},
              "Arm_L": {"rot": (6, 0, -8)}, "Arm_R": {"rot": (-8, 0, 8)}, "Cape": {"rot": (6, 0, 0)}, "Tail": {"rot": (0, 0, -14)}}),
        (13, {"Hips": {"loc": (0, 0, 0.032)}, "Torso": {"rot": (-2, 0, 2)}, "Head": {"rot": (-3, 0, 6)},
              "Arm_L": {"rot": (-4, 0, -12)}, "Arm_R": {"rot": (-14, 0, 12)}, "Cape": {"rot": (12, 0, 4)}, "Tail": {"rot": (8, 0, 14)}}),
        (25, {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (2, 0, 0)}, "Head": {"rot": (2, 0, 8)},
              "Arm_L": {"rot": (6, 0, -8)}, "Arm_R": {"rot": (-6, 0, 8)}, "Cape": {"rot": (6, 0, -3)}, "Tail": {"rot": (0, 0, -16)}}),
        (37, {"Hips": {"loc": (0, 0, 0.028)}, "Torso": {"rot": (-2, 0, -2)}, "Head": {"rot": (-2, 0, -8)},
              "Arm_L": {"rot": (-2, 0, -11)}, "Arm_R": {"rot": (-12, 0, 11)}, "Cape": {"rot": (11, 0, -4)}, "Tail": {"rot": (6, 0, 16)}}),
        (49, {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (2, 0, 0)}, "Head": {"rot": (0, 0, -5)},
              "Arm_L": {"rot": (6, 0, -8)}, "Arm_R": {"rot": (-8, 0, 8)}, "Cape": {"rot": (6, 0, 0)}, "Tail": {"rot": (0, 0, -14)}}),
    ])

    # 2. Walk (16f = 0.67s) — Energetic jaunty JRPG stride!
    build_action("Walk", 17, [
        (1,  {"Hips": {"loc": (0, 0, 0.00), "rot": (0, 0, 6)}, "Torso": {"rot": (8, 0, -6)},
              "Leg_L": {"rot": (34, 0, 0)}, "Leg_R": {"rot": (-32, 0, 0)},
              "Arm_L": {"rot": (-28, 0, -8)}, "Arm_R": {"rot": (24, 0, 8)},
              "Cape": {"rot": (20, 0, 5)}, "Tail": {"rot": (-8, 0, 18)}}),
        (5,  {"Hips": {"loc": (0, 0, 0.065), "rot": (0, 0, 0)}, "Torso": {"rot": (5, 0, 0)},
              "Leg_L": {"rot": (0, 0, 0)}, "Leg_R": {"rot": (0, 0, 0)},
              "Arm_L": {"rot": (0, 0, -10)}, "Arm_R": {"rot": (0, 0, 10)},
              "Cape": {"rot": (28, 0, 0)}, "Tail": {"rot": (6, 0, 0)}}),
        (9,  {"Hips": {"loc": (0, 0, 0.00), "rot": (0, 0, -6)}, "Torso": {"rot": (8, 0, 6)},
              "Leg_L": {"rot": (-32, 0, 0)}, "Leg_R": {"rot": (34, 0, 0)},
              "Arm_L": {"rot": (24, 0, -8)}, "Arm_R": {"rot": (-28, 0, 8)},
              "Cape": {"rot": (20, 0, -5)}, "Tail": {"rot": (-8, 0, -18)}}),
        (13, {"Hips": {"loc": (0, 0, 0.065), "rot": (0, 0, 0)}, "Torso": {"rot": (5, 0, 0)},
              "Leg_L": {"rot": (0, 0, 0)}, "Leg_R": {"rot": (0, 0, 0)},
              "Arm_L": {"rot": (0, 0, -10)}, "Arm_R": {"rot": (0, 0, 10)},
              "Cape": {"rot": (28, 0, 0)}, "Tail": {"rot": (6, 0, 0)}}),
        (17, {"Hips": {"loc": (0, 0, 0.00), "rot": (0, 0, 6)}, "Torso": {"rot": (8, 0, -6)},
              "Leg_L": {"rot": (34, 0, 0)}, "Leg_R": {"rot": (-32, 0, 0)},
              "Arm_L": {"rot": (-28, 0, -8)}, "Arm_R": {"rot": (24, 0, 8)},
              "Cape": {"rot": (20, 0, 5)}, "Tail": {"rot": (-8, 0, 18)}}),
    ])

    # 3. Dash (12f = 0.5s) — Dynamic forward-leaning anime sprint with cape streaming back!
    build_action("Dash", 13, [
        (1,  {"Hips": {"loc": (0, 0, 0.04)}, "Torso": {"rot": (26, 0, -8)}, "Head": {"rot": (-18, 0, 4)},
              "Leg_L": {"rot": (52, 0, 0)}, "Leg_R": {"rot": (-46, 0, 0)},
              "Arm_L": {"rot": (-54, 0, -12)}, "Arm_R": {"rot": (44, 0, 14)},
              "Cape": {"rot": (52, 0, 6)}, "Tail": {"rot": (-24, 0, 14)}}),
        (7,  {"Hips": {"loc": (0, 0, 0.09)}, "Torso": {"rot": (28, 0, 8)}, "Head": {"rot": (-20, 0, -4)},
              "Leg_L": {"rot": (-46, 0, 0)}, "Leg_R": {"rot": (52, 0, 0)},
              "Arm_L": {"rot": (44, 0, -12)}, "Arm_R": {"rot": (-54, 0, 14)},
              "Cape": {"rot": (58, 0, -6)}, "Tail": {"rot": (-26, 0, -14)}}),
        (13, {"Hips": {"loc": (0, 0, 0.04)}, "Torso": {"rot": (26, 0, -8)}, "Head": {"rot": (-18, 0, 4)},
              "Leg_L": {"rot": (52, 0, 0)}, "Leg_R": {"rot": (-46, 0, 0)},
              "Arm_L": {"rot": (-54, 0, -12)}, "Arm_R": {"rot": (44, 0, 14)},
              "Cape": {"rot": (52, 0, 6)}, "Tail": {"rot": (-24, 0, 14)}}),
    ])

    # 4. Wave (28f = 1.17s) — Cheerful tavern greeting! High raised arm waving side to side
    build_action("Wave", 29, [
        (1,  {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (-4, -6, 0)}, "Head": {"rot": (-4, 8, 6)},
              "Arm_R": {"rot": (-138, 12, 24)}, "Hand_R": {"rot": (0, 0, 18)}, "Arm_L": {"rot": (12, 0, -24)},
              "Cape": {"rot": (10, 0, -6)}, "Tail": {"rot": (12, 0, 22)}}),
        (8,  {"Hips": {"loc": (0, 0, 0.04)}, "Torso": {"rot": (-6, 5, 0)}, "Head": {"rot": (-6, -8, -4)},
              "Arm_R": {"rot": (-146, -18, 42)}, "Hand_R": {"rot": (0, 0, -22)}, "Arm_L": {"rot": (14, 0, -26)},
              "Cape": {"rot": (14, 0, 6)}, "Tail": {"rot": (16, 0, -24)}}),
        (15, {"Hips": {"loc": (0, 0, 0.01)}, "Torso": {"rot": (-4, -6, 0)}, "Head": {"rot": (-4, 8, 6)},
              "Arm_R": {"rot": (-138, 14, 18)}, "Hand_R": {"rot": (0, 0, 20)}, "Arm_L": {"rot": (12, 0, -24)},
              "Cape": {"rot": (10, 0, -6)}, "Tail": {"rot": (12, 0, 24)}}),
        (22, {"Hips": {"loc": (0, 0, 0.04)}, "Torso": {"rot": (-6, 5, 0)}, "Head": {"rot": (-6, -8, -4)},
              "Arm_R": {"rot": (-146, -16, 40)}, "Hand_R": {"rot": (0, 0, -20)}, "Arm_L": {"rot": (14, 0, -26)},
              "Cape": {"rot": (14, 0, 6)}, "Tail": {"rot": (16, 0, -22)}}),
        (29, {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (-4, -6, 0)}, "Head": {"rot": (-4, 8, 6)},
              "Arm_R": {"rot": (-138, 12, 24)}, "Hand_R": {"rot": (0, 0, 18)}, "Arm_L": {"rot": (12, 0, -24)},
              "Cape": {"rot": (10, 0, -6)}, "Tail": {"rot": (12, 0, 22)}}),
    ])

    # 5. Cheer (24f = 1.0s) — Joyful tavern victory jump with both arms flung triumphantly skyward!
    build_action("Cheer", 25, [
        (1,  {"Hips": {"loc": (0, 0, -0.05)}, "Torso": {"rot": (12, 0, 0)}, "Leg_L": {"rot": (-14, 0, 0)}, "Leg_R": {"rot": (-14, 0, 0)},
              "Arm_L": {"rot": (24, 0, -18)}, "Arm_R": {"rot": (24, 0, 18)}, "Cape": {"rot": (14, 0, 0)}}),
        (10, {"Hips": {"loc": (0, 0, 0.28)}, "Torso": {"rot": (-12, 0, 0)}, "Head": {"rot": (-12, 0, 0)},
              "Leg_L": {"rot": (22, 0, -10)}, "Leg_R": {"rot": (22, 0, 10)},
              "Arm_L": {"rot": (-152, 0, -26)}, "Arm_R": {"rot": (-152, 0, 26)},
              "Cape": {"rot": (44, 0, 0)}, "Tail": {"rot": (24, 0, 0)}}),
        (18, {"Hips": {"loc": (0, 0, 0.02)}, "Torso": {"rot": (6, 0, 0)}, "Head": {"rot": (-4, 0, 0)},
              "Leg_L": {"rot": (-8, 0, 0)}, "Leg_R": {"rot": (-8, 0, 0)},
              "Arm_L": {"rot": (-124, 0, -20)}, "Arm_R": {"rot": (-124, 0, 20)},
              "Cape": {"rot": (18, 0, 0)}, "Tail": {"rot": (10, 0, 18)}}),
        (25, {"Hips": {"loc": (0, 0, -0.05)}, "Torso": {"rot": (12, 0, 0)}, "Leg_L": {"rot": (-14, 0, 0)}, "Leg_R": {"rot": (-14, 0, 0)},
              "Arm_L": {"rot": (24, 0, -18)}, "Arm_R": {"rot": (24, 0, 18)}, "Cape": {"rot": (14, 0, 0)}}),
    ])

    # 6. Dance (28f = 1.17s) — Infectious rhythmic tavern jig! Alternating hip groove, knee hop & arm bounce!
    build_action("Dance", 29, [
        (1,  {"Hips": {"loc": (-0.06, 0, 0.00), "rot": (0, -10, 14)}, "Torso": {"rot": (-6, 12, -10)}, "Head": {"rot": (4, -10, 8)},
              "Arm_L": {"rot": (-118, 0, -26)}, "Arm_R": {"rot": (-24, 0, 22)},
              "Leg_L": {"rot": (18, 0, -8)}, "Leg_R": {"rot": (-12, 0, 6)},
              "Cape": {"rot": (16, 14, -12)}, "Tail": {"rot": (14, 0, 32)}}),
        (8,  {"Hips": {"loc": (0.00, 0, 0.11), "rot": (0, 0, 0)}, "Torso": {"rot": (4, 0, 0)}, "Head": {"rot": (-6, 0, 0)},
              "Arm_L": {"rot": (-72, 0, -18)}, "Arm_R": {"rot": (-72, 0, 18)},
              "Leg_L": {"rot": (-6, 0, 0)}, "Leg_R": {"rot": (-6, 0, 0)},
              "Cape": {"rot": (28, 0, 0)}, "Tail": {"rot": (22, 0, 0)}}),
        (15, {"Hips": {"loc": (0.06, 0, 0.00), "rot": (0, 10, -14)}, "Torso": {"rot": (-6, -12, 10)}, "Head": {"rot": (4, 10, -8)},
              "Arm_L": {"rot": (-24, 0, -22)}, "Arm_R": {"rot": (-118, 0, 26)},
              "Leg_L": {"rot": (-12, 0, -6)}, "Leg_R": {"rot": (18, 0, 8)},
              "Cape": {"rot": (16, -14, 12)}, "Tail": {"rot": (14, 0, -32)}}),
        (22, {"Hips": {"loc": (0.00, 0, 0.11), "rot": (0, 0, 0)}, "Torso": {"rot": (4, 0, 0)}, "Head": {"rot": (-6, 0, 0)},
              "Arm_L": {"rot": (-72, 0, -18)}, "Arm_R": {"rot": (-72, 0, 18)},
              "Leg_L": {"rot": (-6, 0, 0)}, "Leg_R": {"rot": (-6, 0, 0)},
              "Cape": {"rot": (28, 0, 0)}, "Tail": {"rot": (22, 0, 0)}}),
        (29, {"Hips": {"loc": (-0.06, 0, 0.00), "rot": (0, -10, 14)}, "Torso": {"rot": (-6, 12, -10)}, "Head": {"rot": (4, -10, 8)},
              "Arm_L": {"rot": (-118, 0, -26)}, "Arm_R": {"rot": (-24, 0, 22)},
              "Leg_L": {"rot": (18, 0, -8)}, "Leg_R": {"rot": (-12, 0, 6)},
              "Cape": {"rot": (16, 14, -12)}, "Tail": {"rot": (14, 0, 32)}}),
    ])

    # 7. Action (24f = 1.0s) — Class-Tailored Fantasy Flourish! (Sword salute / Arcane cast / Lute strum / Potion toast)
    if class_id == "bard":
        # Energetic tavern lute strum!
        build_action("Action", 25, [
            (1,  {"Hips": {"loc": (0, 0, 0.02)}, "Torso": {"rot": (-6, 8, -10)}, "Head": {"rot": (-8, -6, 10)},
                  "Arm_L": {"rot": (-62, 18, 12)}, "Arm_R": {"rot": (-74, -22, -16)}, "Cape": {"rot": (16, 0, 8)}}),
            (7,  {"Hips": {"loc": (0, 0, 0.07)}, "Torso": {"rot": (-10, -8, 12)}, "Head": {"rot": (-12, 8, -10)},
                  "Arm_L": {"rot": (-68, 22, 16)}, "Arm_R": {"rot": (-42, -12, -8)}, "Cape": {"rot": (24, 0, -8)}}),
            (13, {"Hips": {"loc": (0, 0, 0.02)}, "Torso": {"rot": (-6, 8, -10)}, "Head": {"rot": (-8, -6, 10)},
                  "Arm_L": {"rot": (-62, 18, 12)}, "Arm_R": {"rot": (-78, -24, -18)}, "Cape": {"rot": (16, 0, 8)}}),
            (19, {"Hips": {"loc": (0, 0, 0.08)}, "Torso": {"rot": (-12, -10, 14)}, "Head": {"rot": (-10, 10, -12)},
                  "Arm_L": {"rot": (-70, 24, 18)}, "Arm_R": {"rot": (-40, -10, -6)}, "Cape": {"rot": (26, 0, -10)}}),
            (25, {"Hips": {"loc": (0, 0, 0.02)}, "Torso": {"rot": (-6, 8, -10)}, "Head": {"rot": (-8, -6, 10)},
                  "Arm_L": {"rot": (-62, 18, 12)}, "Arm_R": {"rot": (-74, -22, -16)}, "Cape": {"rot": (16, 0, 8)}}),
        ])
    elif class_id == "mage":
        # Majestic staff raise & arcane channel (held cleanly to the right side, face 100% visible!)
        build_action("Action", 25, [
            (1,  {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (4, 0, 10)}, "Arm_R": {"rot": (-28, 0, 22)}, "Arm_L": {"rot": (-24, 0, -20)}}),
            (10, {"Hips": {"loc": (0, 0, 0.12)}, "Torso": {"rot": (-10, 0, -8)}, "Head": {"rot": (-8, 0, 0)},
                  "Arm_R": {"rot": (-62, -14, 34)}, "Arm_L": {"rot": (-86, 0, -34)}, "Cape": {"rot": (34, 0, 0)}}),
            (17, {"Hips": {"loc": (0, 0, 0.08)}, "Torso": {"rot": (-6, 0, -4)}, "Head": {"rot": (-6, 0, 0)},
                  "Arm_R": {"rot": (-52, -10, 28)}, "Arm_L": {"rot": (-74, 0, -26)}, "Cape": {"rot": (26, 0, 0)}}),
            (25, {"Hips": {"loc": (0, 0, 0.00)}, "Torso": {"rot": (4, 0, 10)}, "Arm_R": {"rot": (-28, 0, 22)}, "Arm_L": {"rot": (-24, 0, -20)}}),
        ])
    else:
        # Heroic weapon/potion flourish & tavern toast lunge!
        build_action("Action", 25, [
            (1,  {"Hips": {"loc": (0, 0, -0.02)}, "Torso": {"rot": (6, 0, 22)}, "Head": {"rot": (0, 0, -12)},
                  "Arm_R": {"rot": (-120, 0, 32)}, "Arm_L": {"rot": (-36, 0, -18)}, "Cape": {"rot": (16, 0, 14)}}),
            (9,  {"Hips": {"loc": (0, -0.08, 0.06)}, "Torso": {"rot": (16, 0, -28)}, "Head": {"rot": (-6, 0, 16)},
                  "Arm_R": {"rot": (-32, -16, -24)}, "Arm_L": {"rot": (-64, 0, -32)},
                  "Leg_L": {"rot": (-22, 0, 0)}, "Leg_R": {"rot": (24, 0, 0)}, "Cape": {"rot": (38, 0, -16)}, "Tail": {"rot": (16, 0, -28)}}),
            (17, {"Hips": {"loc": (0, -0.04, 0.03)}, "Torso": {"rot": (-8, 0, -8)}, "Head": {"rot": (-8, 0, 0)},
                  "Arm_R": {"rot": (-132, 0, 16)}, "Arm_L": {"rot": (-42, 0, -20)}, "Cape": {"rot": (22, 0, 0)}, "Tail": {"rot": (12, 0, 20)}}),
            (25, {"Hips": {"loc": (0, 0, -0.02)}, "Torso": {"rot": (6, 0, 22)}, "Head": {"rot": (0, 0, -12)},
                  "Arm_R": {"rot": (-120, 0, 32)}, "Arm_L": {"rot": (-36, 0, -18)}, "Cape": {"rot": (16, 0, 14)}}),
        ])

    # 8. Sit (48f = 2.0s) — Cozy tavern lounge seated pose with gently swinging feet!
    build_action("Sit", 49, [
        (1,  {"Hips": {"loc": (0, 0, -0.18)}, "Torso": {"rot": (-6, 0, 0)}, "Head": {"rot": (2, 4, -6)},
              "Leg_L": {"rot": (-82, 0, -6)}, "Leg_R": {"rot": (-72, 0, 6)},
              "Arm_L": {"rot": (-24, 0, -10)}, "Arm_R": {"rot": (-28, 0, 10)}, "Cape": {"rot": (22, 0, 0)}, "Tail": {"rot": (10, 0, -18)}}),
        (25, {"Hips": {"loc": (0, 0, -0.16)}, "Torso": {"rot": (-10, 0, 2)}, "Head": {"rot": (-2, -4, 6)},
              "Leg_L": {"rot": (-72, 0, -6)}, "Leg_R": {"rot": (-84, 0, 6)},
              "Arm_L": {"rot": (-30, 0, -12)}, "Arm_R": {"rot": (-20, 0, 12)}, "Cape": {"rot": (26, 0, 4)}, "Tail": {"rot": (14, 0, 20)}}),
        (49, {"Hips": {"loc": (0, 0, -0.18)}, "Torso": {"rot": (-6, 0, 0)}, "Head": {"rot": (2, 4, -6)},
              "Leg_L": {"rot": (-82, 0, -6)}, "Leg_R": {"rot": (-72, 0, 6)},
              "Arm_L": {"rot": (-24, 0, -10)}, "Arm_R": {"rot": (-28, 0, 10)}, "Cape": {"rot": (22, 0, 0)}, "Tail": {"rot": (10, 0, -18)}}),
    ])

    # 9. Stun (20f = 0.83s) — Comedic dizzy tavern wobble (when hit by flying craft mug or bomb blast!)
    build_action("Stun", 21, [
        (1,  {"Hips": {"loc": (-0.04, 0, 0.00)}, "Torso": {"rot": (14, -18, 0)}, "Head": {"rot": (18, 16, 0)},
              "Arm_L": {"rot": (-42, 0, -48)}, "Arm_R": {"rot": (-42, 0, 48)}, "Cape": {"rot": (22, 16, 0)}}),
        (6,  {"Hips": {"loc": (0.00, 0.04, 0.02)}, "Torso": {"rot": (-14, 0, 0)}, "Head": {"rot": (-16, 0, 14)},
              "Arm_L": {"rot": (-62, 0, -56)}, "Arm_R": {"rot": (-24, 0, 56)}, "Cape": {"rot": (10, 0, 0)}}),
        (11, {"Hips": {"loc": (0.04, 0, 0.00)}, "Torso": {"rot": (14, 18, 0)}, "Head": {"rot": (18, -16, 0)},
              "Arm_L": {"rot": (-24, 0, -56)}, "Arm_R": {"rot": (-62, 0, 56)}, "Cape": {"rot": (22, -16, 0)}}),
        (16, {"Hips": {"loc": (0.00, -0.04, 0.02)}, "Torso": {"rot": (18, 0, 0)}, "Head": {"rot": (22, 0, -14)},
              "Arm_L": {"rot": (-48, 0, -44)}, "Arm_R": {"rot": (-48, 0, 44)}, "Cape": {"rot": (32, 0, 0)}}),
        (21, {"Hips": {"loc": (-0.04, 0, 0.00)}, "Torso": {"rot": (14, -18, 0)}, "Head": {"rot": (18, 16, 0)},
              "Arm_L": {"rot": (-42, 0, -48)}, "Arm_R": {"rot": (-42, 0, 48)}, "Cape": {"rot": (22, 16, 0)}}),
    ])

    bpy.ops.object.mode_set(mode="OBJECT")


# =============================================================================
# 4. Build Each Detailed 3D Fantasy Hero Class in Blender!
# =============================================================================
HERO_SPECS = [
    {
        "id": "paladin",
        "filename": "hero_paladin.glb",
        "skin": (246, 210, 182),
        "eye": (42, 128, 232),
        "brow": (166, 126, 54),
        "smile": "confident",
        "hair": (0.92, 0.75, 0.34, 1.0),
        "primary": (0.76, 0.80, 0.88, 1.0),   # Polished silver knight armor
        "primary_metal": 0.72,
        "primary_rough": 0.30,
        "secondary": (0.14, 0.34, 0.74, 1.0), # Royal cobalt cloak & tunic
        "accent": (0.94, 0.74, 0.22, 1.0),    # Gleaming gold trim
        "pants": (0.18, 0.22, 0.34, 1.0),
        "boots": (0.58, 0.62, 0.70, 1.0),
        "glow": (0.28, 0.86, 1.00, 1.0),
    },
    {
        "id": "mage",
        "filename": "hero_mage.glb",
        "skin": (248, 214, 190),
        "eye": (132, 82, 236),
        "brow": (122, 108, 148),
        "smile": "happy",
        "hair": (0.78, 0.76, 0.92, 1.0),      # Starlight silver-lavender hair
        "primary": (0.18, 0.20, 0.48, 1.0),   # Deep starlight indigo robe
        "primary_metal": 0.0,
        "primary_rough": 0.76,
        "secondary": (0.34, 0.22, 0.62, 1.0), # Mystic violet mantle & hat
        "accent": (0.95, 0.76, 0.28, 1.0),    # Golden star trim
        "pants": (0.16, 0.14, 0.28, 1.0),
        "boots": (0.36, 0.22, 0.16, 1.0),
        "glow": (0.24, 0.92, 1.00, 1.0),      # Cyan arcane crystal orb
    },
    {
        "id": "rogue",
        "filename": "hero_rogue.glb",
        "skin": (238, 196, 168),
        "eye": (44, 188, 118),
        "brow": (42, 40, 48),
        "smile": "confident",
        "hair": (0.14, 0.14, 0.19, 1.0),      # Raven black hair
        "primary": (0.15, 0.38, 0.28, 1.0),   # Forest emerald leather tunic
        "primary_metal": 0.0,
        "primary_rough": 0.70,
        "secondary": (0.78, 0.18, 0.22, 1.0), # Crimson adventure scarf!
        "accent": (0.48, 0.30, 0.18, 1.0),    # Tooled brown leather straps
        "pants": (0.18, 0.20, 0.24, 1.0),
        "boots": (0.32, 0.20, 0.14, 1.0),
        "glow": (0.20, 0.95, 0.56, 1.0),      # Emerald dagger runes
    },
    {
        "id": "bard",
        "filename": "hero_bard.glb",
        "skin": (245, 206, 178),
        "eye": (214, 126, 44),
        "brow": (118, 58, 36),
        "smile": "happy",
        "hair": (0.58, 0.26, 0.15, 1.0),      # Warm chestnut-auburn hair
        "primary": (0.74, 0.18, 0.24, 1.0),   # Warm crimson Renaissance doublet
        "primary_metal": 0.0,
        "primary_rough": 0.72,
        "secondary": (0.14, 0.52, 0.48, 1.0), # Emerald-teal capelet
        "accent": (0.96, 0.86, 0.54, 1.0),    # Cream ruffles & brass buttons
        "pants": (0.28, 0.22, 0.20, 1.0),
        "boots": (0.44, 0.26, 0.16, 1.0),
        "glow": (1.00, 0.78, 0.32, 1.0),      # Golden musical shimmer
    },
    {
        "id": "alchemist",
        "filename": "hero_alchemist.glb",
        "skin": (248, 212, 188),
        "eye": (236, 146, 38),
        "brow": (122, 74, 44),
        "smile": "cat",
        "hair": (0.58, 0.36, 0.20, 1.0),      # Warm caramel cat-ear hair
        "primary": (0.90, 0.86, 0.78, 1.0),   # Cream alchemist coat/apron
        "primary_metal": 0.0,
        "primary_rough": 0.78,
        "secondary": (0.18, 0.56, 0.58, 1.0), # Teal craft tunic underneath
        "accent": (0.86, 0.62, 0.22, 1.0),    # Brass goggles & buckles
        "pants": (0.28, 0.24, 0.26, 1.0),
        "boots": (0.46, 0.28, 0.18, 1.0),
        "glow": (1.00, 0.42, 0.66, 1.0),      # Glowing rose-amber potion flask!
    },
]


def build_hero_glb(spec: dict):
    clear_scene()
    cid = spec["id"]

    # 1. Paint unique expressive JRPG face PNG for this hero
    face_png = os.path.join(OUT_FACES, f"face_{cid}.png")
    make_jrpg_face_png(
        face_png,
        skin_rgb=spec["skin"],
        eye_rgb=spec["eye"],
        brow_rgb=spec["brow"],
        smile_style=spec["smile"],
    )

    # 2. Create rich stylized PBR materials
    sr, sg, sb = [c / 255.0 for c in spec["skin"]]
    m_face = make_mat(f"{cid}_face", (1, 1, 1, 1), roughness=0.72, image_path=face_png)
    m_skin = make_mat(f"{cid}_skin", (sr, sg, sb, 1.0), roughness=0.72)
    m_hair = make_mat(f"{cid}_hair", spec["hair"], roughness=0.58)
    m_prim = make_mat(f"{cid}_primary", spec["primary"], roughness=spec["primary_rough"], metallic=spec["primary_metal"])
    m_sec = make_mat(f"{cid}_secondary", spec["secondary"], roughness=0.74)
    m_acc = make_mat(f"{cid}_accent", spec["accent"], roughness=0.35, metallic=0.55)
    m_pants = make_mat(f"{cid}_pants", spec["pants"], roughness=0.78)
    m_boots = make_mat(f"{cid}_boots", spec["boots"], roughness=0.52, metallic=0.2 if cid == "paladin" else 0.0)
    m_wood = make_mat(f"{cid}_wood", (0.48, 0.28, 0.14, 1.0), roughness=0.62)
    m_steel = make_mat(f"{cid}_steel", (0.84, 0.87, 0.92, 1.0), roughness=0.22, metallic=0.88)
    m_glow = make_mat(f"{cid}_glow", spec["glow"], roughness=0.18, emission_rgba=spec["glow"], emission_strength=2.4)
    m_pink = make_mat(f"{cid}_pink", (0.94, 0.64, 0.68, 1.0), roughness=0.78)

    parts = []

    # ---- BASE CHIBI-JRPG ANATOMY (Shared cohesive proportions ~1.58m tall!) ----
    # Rounded charming head (y_z = 1.18, slightly wider/cuter chibi oval)
    parts.append(create_smooth_part("HeadBase", "Head", m_face, "sphere", (0, 0, 1.18), (0.255, 0.245, 0.255), segs=20, rings=14, face_uv=True))
    # Back hair helmet volume + sculpted front bangs + side locks
    parts.append(create_smooth_part("HairCrown", "Head", m_hair, "sphere", (0, 0.03, 1.22), (0.275, 0.265, 0.260), segs=18, rings=12))
    for bx, bz, ry in ((-0.12, 1.32, 16), (0.0, 1.35, 0), (0.12, 1.32, -16)):
        parts.append(create_smooth_part(f"Bang_{bx}", "Head", m_hair, "sphere", (bx, -0.21, bz), (0.095, 0.065, 0.095), (12, ry, 0), segs=10, rings=8))
    for side in (-1, 1):
        parts.append(create_smooth_part(f"SideLock_{side}", "Head", m_hair, "sphere", (side * 0.23, -0.05, 1.13), (0.075, 0.09, 0.155), (0, 0, side * -8), segs=10, rings=8))
        # Cute little sculpted ears (peeking lightly)
        parts.append(create_smooth_part(f"Ear_{side}", "Head", m_skin, "sphere", (side * 0.245, 0.0, 1.15), (0.045, 0.045, 0.055), segs=8, rings=6))

    # Neck collar
    parts.append(create_smooth_part("Neck", "Torso", m_skin, "cone", (0, 0, 0.93), (0.08, 0.08, 0.10), radius1=1.0, radius2=0.95, segs=10))

    # Torso & Tunic Skirt
    parts.append(create_smooth_part("Chest", "Torso", m_prim, "cone", (0, 0, 0.74), (0.21, 0.16, 0.36), radius1=1.06, radius2=0.88, segs=14))
    parts.append(create_smooth_part("Pelvis", "Hips", m_sec if cid != "paladin" else m_prim, "sphere", (0, 0, 0.52), (0.21, 0.16, 0.14), segs=12, rings=8))
    # Waist belt & brass buckle
    parts.append(create_smooth_part("Belt", "Hips", m_acc if cid == "rogue" else m_boots, "cone", (0, 0, 0.56), (0.228, 0.175, 0.075), radius1=1.0, radius2=1.0, segs=14))
    parts.append(create_smooth_part("Buckle", "Hips", m_acc, "cube", (0, -0.175, 0.56), (0.085, 0.035, 0.075), bevel_w=0.012))

    # Flared skirt / robe hem (Mage & Alchemist have fuller robes; Paladin/Bard/Rogue have jaunty tunic hem)
    skirt_z = 0.38 if cid == "mage" else 0.44
    skirt_h = 0.36 if cid == "mage" else 0.22
    skirt_r1 = 1.38 if cid == "mage" else 1.24
    parts.append(create_smooth_part("TunicHem", "Hips", m_prim if cid in ("mage", "alchemist") else m_sec, "cone", (0, 0, skirt_z), (0.22, 0.17, skirt_h), radius1=skirt_r1, radius2=0.96, segs=16))

    # Articulated Legs & Boots
    for side, bname in ((-1, "Leg_L"), (1, "Leg_R")):
        lx = side * 0.115
        parts.append(create_smooth_part(f"Thigh_{bname}", bname, m_pants, "cone", (lx, 0.0, 0.31), (0.075, 0.075, 0.24), radius1=0.90, radius2=1.0, segs=10))
        parts.append(create_smooth_part(f"BootShaft_{bname}", bname, m_boots, "cone", (lx, 0.0, 0.14), (0.082, 0.088, 0.20), radius1=1.0, radius2=0.94, segs=10))
        parts.append(create_smooth_part(f"BootToe_{bname}", bname, m_boots, "sphere", (lx, -0.045, 0.068), (0.082, 0.125, 0.068), segs=10, rings=8))
        parts.append(create_smooth_part(f"BootCuff_{bname}", bname, m_acc, "cone", (lx, 0.0, 0.23), (0.090, 0.095, 0.042), radius1=1.0, radius2=1.0, segs=10))

    # Articulated Arms, Shoulders & Hands
    for side, ab, hb in ((-1, "Arm_L", "Hand_L"), (1, "Arm_R", "Hand_R")):
        sx = side * 0.245
        parts.append(create_smooth_part(f"Shoulder_{ab}", ab, m_sec if cid != "paladin" else m_prim, "sphere", (sx, 0.0, 0.85), (0.095, 0.095, 0.095), segs=10, rings=8))
        parts.append(create_smooth_part(f"Sleeve_{ab}", ab, m_prim, "cone", (side * 0.295, 0.0, 0.69), (0.065, 0.065, 0.28), (0, side * -14, 0), radius1=1.05, radius2=0.92, segs=10))
        parts.append(create_smooth_part(f"Cuff_{hb}", hb, m_acc, "cone", (side * 0.33, -0.02, 0.56), (0.072, 0.072, 0.055), (0, side * -14, 0), radius1=1.0, radius2=1.0, segs=10))
        parts.append(create_smooth_part(f"Hand_{hb}", hb, m_skin if cid != "paladin" else m_boots, "sphere", (side * 0.345, -0.04, 0.50), (0.062, 0.068, 0.062), segs=10, rings=8))

    # ---- CLASS-SPECIFIC HERO ACCESSORIES, HEADGEAR & 3D WEAPONS/PROPS! ----
    if cid == "paladin":
        # Golden Knight Crown Circlet + Twin Wing Plumes!
        parts.append(create_smooth_part("CrownBand", "Head", m_acc, "cone", (0, 0, 1.38), (0.26, 0.25, 0.07), radius1=1.0, radius2=1.04, segs=16))
        parts.append(create_smooth_part("CrownGem", "Head", m_glow, "icosphere", (0, -0.255, 1.40), (0.045, 0.03, 0.055)))
        for side in (-1, 1):
            parts.append(create_smooth_part(f"WingPlume_{side}", "Head", m_sec, "cone", (side * 0.28, 0.04, 1.46), (0.06, 0.14, 0.22), (24, side * -32, 0), radius1=0.9, radius2=0.15, segs=10))
            # Armored Pauldron rims
            parts.append(create_smooth_part(f"Pauldron_{side}", f"Arm_{'L' if side < 0 else 'R'}", m_acc, "sphere", (side * 0.27, 0.0, 0.88), (0.115, 0.115, 0.075), (0, side * -20, 0), segs=12, rings=8))
        # Flowing Royal Cobalt Knight Cape!
        parts.append(create_smooth_part("KnightCape", "Cape", m_sec, "cube", (0, 0.22, 0.58), (0.44, 0.045, 0.58), (-12, 0, 0), bevel_w=0.018))
        parts.append(create_smooth_part("CapeGoldTrim", "Cape", m_acc, "cube", (0, 0.26, 0.31), (0.46, 0.055, 0.055), (-12, 0, 0), bevel_w=0.01))
        # Left Hand: Royal Kite Shield with Gold Cross & Glowing Gem
        parts.append(create_smooth_part("ShieldBody", "Hand_L", m_sec, "cube", (-0.42, -0.14, 0.54), (0.06, 0.30, 0.42), (0, 0, -18), bevel_w=0.02))
        parts.append(create_smooth_part("ShieldCrossV", "Hand_L", m_acc, "cube", (-0.44, -0.15, 0.54), (0.05, 0.06, 0.34), (0, 0, -18), bevel_w=0.01))
        parts.append(create_smooth_part("ShieldCrossH", "Hand_L", m_acc, "cube", (-0.44, -0.15, 0.58), (0.05, 0.24, 0.06), (0, 0, -18), bevel_w=0.01))
        parts.append(create_smooth_part("ShieldGem", "Hand_L", m_glow, "icosphere", (-0.46, -0.16, 0.58), (0.035, 0.045, 0.045)))
        # Right Hand: Gleaming Broadsword!
        parts.append(create_smooth_part("SwordGrip", "Hand_R", m_wood, "cone", (0.37, -0.14, 0.50), (0.028, 0.028, 0.20), (-58, 0, 0), radius1=1.0, radius2=1.0, segs=8))
        parts.append(create_smooth_part("SwordGuard", "Hand_R", m_acc, "cube", (0.37, -0.22, 0.55), (0.18, 0.045, 0.05), (-58, 0, 0), bevel_w=0.012))
        parts.append(create_smooth_part("SwordBlade", "Hand_R", m_steel, "cube", (0.37, -0.45, 0.70), (0.075, 0.026, 0.58), (-58, 0, 0), bevel_w=0.01))
        parts.append(create_smooth_part("SwordTip", "Hand_R", m_steel, "cone", (0.37, -0.71, 0.87), (0.045, 0.022, 0.14), (-58, 0, 0), radius1=1.0, radius2=0.05, segs=6))

    elif cid == "mage":
        # Iconic Oversized Crooked Pointed Wizard Hat + Glowing Crystal Ribbon!
        parts.append(create_smooth_part("HatBrim", "Head", m_prim, "cone", (0, 0.02, 1.38), (0.46, 0.45, 0.055), (10, 0, 0), radius1=1.0, radius2=0.92, segs=22))
        parts.append(create_smooth_part("HatBand", "Head", m_acc, "cone", (0, 0.02, 1.44), (0.26, 0.25, 0.085), (10, 0, 0), radius1=1.02, radius2=0.92, segs=18))
        parts.append(create_smooth_part("HatConeBase", "Head", m_prim, "cone", (0, 0.04, 1.58), (0.25, 0.24, 0.30), (14, 0, 0), radius1=1.0, radius2=0.48, segs=16))
        parts.append(create_smooth_part("HatConeTip", "Head", m_sec, "cone", (0.05, 0.16, 1.77), (0.12, 0.12, 0.24), (42, -16, 0), radius1=1.0, radius2=0.08, segs=12))
        parts.append(create_smooth_part("HatStarGem", "Head", m_glow, "icosphere", (0, -0.22, 1.44), (0.042, 0.032, 0.042)))
        # Starlight Mantle & Flowing Cape
        parts.append(create_smooth_part("MageMantle", "Torso", m_sec, "cone", (0, 0.02, 0.84), (0.31, 0.24, 0.16), radius1=1.06, radius2=0.72, segs=16))
        parts.append(create_smooth_part("MageCape", "Cape", m_sec, "cube", (0, 0.22, 0.56), (0.42, 0.04, 0.56), (-10, 0, 0), bevel_w=0.016))
        # Right Hand: Carved Oak Arcane Staff with Levitating Cyan Crystal!
        parts.append(create_smooth_part("StaffShaft", "Hand_R", m_wood, "cone", (0.40, -0.14, 0.68), (0.032, 0.032, 1.24), (-14, 0, 0), radius1=0.9, radius2=1.15, segs=10))
        parts.append(create_smooth_part("StaffRing", "Hand_R", m_acc, "cone", (0.40, -0.29, 1.28), (0.11, 0.06, 0.16), (-14, 0, 0), radius1=0.65, radius2=1.1, segs=10))
        parts.append(create_smooth_part("ArcaneOrb", "Hand_R", m_glow, "icosphere", (0.40, -0.32, 1.38), (0.105, 0.105, 0.125)))

    elif cid == "rogue":
        # Emerald Adventure Hood framing back & crown cleanly (100% revealing eyes & confident grin!)
        parts.append(create_smooth_part("RogueHood", "Head", m_prim, "sphere", (0, 0.115, 1.24), (0.305, 0.275, 0.295), segs=18, rings=12))
        parts.append(create_smooth_part("HoodPeak", "Head", m_prim, "cone", (0, 0.32, 1.27), (0.16, 0.16, 0.24), (72, 0, 0), radius1=1.0, radius2=0.18, segs=10))
        parts.append(create_smooth_part("CrimsonScarf", "Torso", m_sec, "cone", (0, 0.0, 0.91), (0.24, 0.21, 0.12), radius1=1.06, radius2=0.96, segs=16))
        parts.append(create_smooth_part("ScarfTail1", "Cape", m_sec, "cube", (-0.06, 0.22, 0.66), (0.13, 0.038, 0.48), (-16, 8, 0), bevel_w=0.012))
        parts.append(create_smooth_part("ScarfTail2", "Cape", m_sec, "cube", ( 0.08, 0.24, 0.72), (0.11, 0.034, 0.38), (-22, -12, 0), bevel_w=0.012))
        # Dual Curved Silver Rune Daggers!
        for side, hb in ((-1, "Hand_L"), (1, "Hand_R")):
            dx = side * 0.37
            parts.append(create_smooth_part(f"DaggerGrip_{hb}", hb, m_acc, "cone", (dx, -0.10, 0.49), (0.024, 0.024, 0.14), (-64, side * 12, 0), radius1=1.0, radius2=1.0, segs=8))
            parts.append(create_smooth_part(f"DaggerGem_{hb}", hb, m_glow, "icosphere", (dx, -0.17, 0.52), (0.035, 0.035, 0.035)))
            parts.append(create_smooth_part(f"DaggerBlade_{hb}", hb, m_steel, "cone", (dx, -0.34, 0.59), (0.042, 0.018, 0.34), (-64, side * 12, 0), radius1=1.0, radius2=0.08, segs=6))

    elif cid == "bard":
        # Jaunty Renaissance Beret Cap with Tall Sweeping Cream Feather!
        parts.append(create_smooth_part("BardCap", "Head", m_prim, "sphere", (0.04, 0.02, 1.40), (0.31, 0.30, 0.13), (8, -14, 0), segs=16, rings=10))
        parts.append(create_smooth_part("BardFeather", "Head", m_acc, "cone", (0.24, 0.06, 1.56), (0.045, 0.09, 0.34), (16, -34, 0), radius1=0.6, radius2=0.12, segs=10))
        parts.append(create_smooth_part("CapBrooch", "Head", m_glow, "icosphere", (0.18, -0.18, 1.41), (0.042, 0.032, 0.042)))
        # Cream Renaissance Ruffle Collar + Emerald-Teal Capelet!
        parts.append(create_smooth_part("RuffleCollar", "Torso", m_acc, "cone", (0, 0, 0.90), (0.23, 0.20, 0.085), radius1=1.1, radius2=0.85, segs=16))
        parts.append(create_smooth_part("BardCape", "Cape", m_sec, "cube", (-0.04, 0.21, 0.62), (0.38, 0.04, 0.48), (-14, 8, 0), bevel_w=0.016))
        # Detailed 3D Wooden Tavern Lute slung cleanly across chest (Torso-mounted so Arm_R strums cleanly!)
        parts.append(create_smooth_part("LuteBody", "Torso", m_wood, "sphere", (0.10, -0.22, 0.62), (0.15, 0.09, 0.18), (0, 32, 0), segs=14, rings=10))
        parts.append(create_smooth_part("LuteHole", "Torso", m_pants, "sphere", (0.09, -0.30, 0.62), (0.05, 0.02, 0.05), segs=10, rings=6))
        parts.append(create_smooth_part("LuteNeck", "Torso", m_wood, "cube", (-0.08, -0.22, 0.80), (0.05, 0.036, 0.30), (0, 36, 0), bevel_w=0.008))
        parts.append(create_smooth_part("LuteStrings", "Torso", m_acc, "cube", (0.01, -0.26, 0.70), (0.038, 0.012, 0.40), (0, 34, 0)))

    elif cid == "alchemist":
        # Twin Sculpted 3D Fluffy Cat Ears (outer hair + soft pink inner!)
        for side in (-1, 1):
            parts.append(create_smooth_part(f"CatEarOuter_{side}", "Head", m_hair, "cone", (side * 0.17, 0.01, 1.46), (0.095, 0.075, 0.19), (6, side * -18, 0), radius1=1.0, radius2=0.12, segs=10))
            parts.append(create_smooth_part(f"CatEarInner_{side}", "Head", m_pink, "cone", (side * 0.17, -0.028, 1.45), (0.058, 0.032, 0.12), (6, side * -18, 0), radius1=1.0, radius2=0.14, segs=8))
        # Brass Steampunk Alchemy Goggles on Forehead!
        parts.append(create_smooth_part("GoggleStrap", "Head", m_boots, "cone", (0, 0.0, 1.33), (0.27, 0.26, 0.055), radius1=1.0, radius2=1.0, segs=16))
        for side in (-1, 1):
            parts.append(create_smooth_part(f"GoggleRim_{side}", "Head", m_acc, "cone", (side * 0.095, -0.24, 1.34), (0.078, 0.078, 0.055), (90, side * 12, 0), radius1=1.0, radius2=1.0, segs=12))
            parts.append(create_smooth_part(f"GoggleLens_{side}", "Head", m_glow, "sphere", (side * 0.095, -0.26, 1.34), (0.058, 0.032, 0.058), segs=10, rings=8))
        # Animated Curved 3D Cat Tail!
        parts.append(create_smooth_part("CatTailBase", "Tail", m_hair, "cone", (0, 0.26, 0.48), (0.052, 0.052, 0.30), (62, 0, 0), radius1=0.95, radius2=0.82, segs=10))
        parts.append(create_smooth_part("CatTailTip", "Tail", m_hair, "sphere", (0, 0.41, 0.60), (0.056, 0.056, 0.11), (18, 0, 0), segs=10, rings=8))
        # Right Hand: Glowing Rose-Amber Alchemy Potion Flask with Cork!
        parts.append(create_smooth_part("FlaskBulb", "Hand_R", m_glow, "sphere", (0.37, -0.14, 0.56), (0.105, 0.105, 0.105), segs=12, rings=10))
        parts.append(create_smooth_part("FlaskNeck", "Hand_R", m_steel, "cone", (0.37, -0.14, 0.69), (0.042, 0.042, 0.09), radius1=1.0, radius2=1.1, segs=10))
        parts.append(create_smooth_part("FlaskCork", "Hand_R", m_wood, "cone", (0.37, -0.14, 0.74), (0.038, 0.038, 0.045), radius1=0.9, radius2=1.05, segs=8))

    # 3. Join all parts into ONE single multi-material skinned mesh (ultra-fast rendering!)
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    hero_mesh = bpy.context.active_object
    hero_mesh.name = f"Hero_{cid}_Mesh"
    hero_mesh.data.name = f"Hero_{cid}_Data"

    # 4. Build Shared 12-Bone Armature & Bind Skinned Mesh
    arm_obj = build_armature(f"Hero_{cid}")
    hero_mesh.parent = arm_obj
    mod = hero_mesh.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj

    # 5. Author all 9 rich skeletal animations on NLA tracks!
    author_all_animations(arm_obj, cid)

    # 6. Export clean glTF 2.0 Binary (.glb) with embedded face texture, skinning & all 9 animations!
    os.makedirs(OUT_MODELS, exist_ok=True)
    out_path = os.path.join(OUT_MODELS, spec["filename"])
    bpy.ops.object.select_all(action="DESELECT")
    arm_obj.select_set(True)
    hero_mesh.select_set(True)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_yup=True,
        export_animations=True,
        export_nla_strips=True,
        export_skins=True,
        export_force_sampling=True,
        export_frame_step=1,
    )
    print(f"[build_fantasy_characters] Exported rigged 3D hero -> {out_path} (verts={len(hero_mesh.data.vertices)}, anims=9)")


def main():
    for spec in HERO_SPECS:
        build_hero_glb(spec)
    print("[build_fantasy_characters] ALL 5 rigged 3D fantasy heroes built successfully in Blender!")


if __name__ == "__main__":
    main()
