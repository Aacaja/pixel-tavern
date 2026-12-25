"""
Pixel Tavern v3 — Phase 4 Production Blender Cycles Modern Craft-Tavern Builder.

Runs headless inside Blender (`blender --background --python tools/blender/build_modern_tavern.py`)
to procedurally model detailed low-poly beveled modern industrial craft-bar architecture & hero furniture,
calibrate UV1 (`UVMap`) strictly to 32 px/m (ZERO Mixels!), unwrap non-overlapping UV2 (`UVLightmap`),
bake a REAL Blender Cycles multi-bounce warm/cool Lightmap (`1024x1024`), and export 3 static batched `.glb` files:
  - client-godot/assets/models/static_tavern_shell.glb
  - client-godot/assets/models/static_tavern_furniture.glb
  - client-godot/assets/models/static_tavern_foreground.glb
  - client-godot/assets/textures/lightmaps/tavern_lightmap.png
"""

import math
import os
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODELS_DIR = os.path.join(ROOT, "client-godot", "assets", "models")
LM_PATH = os.path.join(ROOT, "client-godot", "assets", "textures", "lightmaps", "tavern_lightmap.png")

PPU = 32.0
TEX_SIZE = 64.0
UV_SCALE = PPU / TEX_SIZE  # 0.5 UV per meter -> exact 32 px/m!


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_mat(name: str, base_rgba=(0.75, 0.75, 0.75, 1.0), metallic=0.0, roughness=0.6):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = base_rgba
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
    return mat


def make_box_mesh(name: str, loc, size, mat_name: str, bevel_w: float = 0.0, rot_deg=(0, 0, 0)):
    """Create a Blender mesh object at world Y-up coordinates converted cleanly into Blender Z-up."""
    # Convert Godot/glTF (X, Y_up, Z_fwd) -> Blender (X, -Z, Y_up) so glTF export_yup=True maps 1:1!
    gx, gy, gz = loc
    sx, sy, sz = size
    bl_loc = (gx, -gz, gy)
    bl_size = (sx, sz, sy)

    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= bl_size[0]
        v.co.y *= bl_size[1]
        v.co.z *= bl_size[2]
    if bevel_w > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel_w, segments=1, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = bl_loc
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(get_or_create_mat(mat_name))
    return obj


def make_cyl_mesh(name: str, loc, radius: float, height: float, mat_name: str, segs: int = 12):
    gx, gy, gz = loc
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=radius, radius2=radius, depth=height)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = (gx, -gz, gy)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(get_or_create_mat(mat_name))
    return obj


def join_group(objs, final_name: str):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1:
        bpy.ops.object.join()
    merged = bpy.context.active_object
    merged.name = final_name
    merged.data.name = final_name + "_Mesh"
    return merged


def build_uv1_32ppu(obj):
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers[0].name = "UVMap"

    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * UV_SCALE, co.y * UV_SCALE
            elif ax >= ay and ax >= az:
                u, v = co.y * UV_SCALE, co.z * UV_SCALE
            else:
                u, v = co.x * UV_SCALE, co.z * UV_SCALE
            u = round(u * TEX_SIZE) / TEX_SIZE
            v = round(v * TEX_SIZE) / TEX_SIZE
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def pack_shared_uv2(objs):
    for o in objs:
        if len(o.data.uv_layers) < 2:
            uv2 = o.data.uv_layers.new(name="UVLightmap")
        else:
            uv2 = o.data.uv_layers[1]
            uv2.name = "UVLightmap"
        o.data.uv_layers.active = uv2

    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.lightmap_pack(
        PREF_CONTEXT="ALL_FACES",
        PREF_PACK_IN_ONE=True,
        PREF_NEW_UVLAYER=False,
        PREF_BOX_DIV=24,
        PREF_MARGIN_DIV=0.14,
    )
    bpy.ops.object.mode_set(mode="OBJECT")


def add_modern_cycles_lights():
    # Cozy moonlit tavern night ambient (warm hearth shadows + cool twilight exterior depth!)
    world = bpy.data.worlds.new("ModernTavernWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.09, 0.08, 0.14, 1.0)
        bg.inputs["Strength"].default_value = 0.18

    # Rich layered warm tavern night lighting (2300K-2900K candlelight & oak bounce) vs cool moonlit windows (6500K)
    specs = [
        ("Hearth_Bar_Glow",   "POINT", ( 0.0, 1.95, -3.0), (1.00, 0.56, 0.20), 260.0, 0.34),
        ("Center_Chandelier", "POINT", ( 0.0, 3.65,  0.6), (1.00, 0.68, 0.32), 230.0, 0.35),
        ("Lantern_Pool_L",    "POINT", (-4.3, 3.25,  0.3), (1.00, 0.64, 0.28), 195.0, 0.32),
        ("Lantern_Pool_R",    "POINT", ( 4.3, 3.25,  0.3), (1.00, 0.64, 0.28), 195.0, 0.32),
        ("Booth_Candle_L",    "POINT", (-6.9, 1.35,  0.4), (1.00, 0.54, 0.18),  85.0, 0.18),
        ("Booth_Candle_R",    "POINT", ( 6.9, 1.35,  0.4), (1.00, 0.54, 0.18),  85.0, 0.18),
        ("Bar_Backlight",     "AREA",  ( 0.0, 2.30, -4.4), (1.00, 0.64, 0.26), 190.0, 1.6),
        ("Sconce_Wall_L",     "POINT", (-3.2, 2.65, -4.9), (1.00, 0.58, 0.22), 105.0, 0.20),
        ("Sconce_Wall_R",     "POINT", ( 3.2, 2.65, -4.9), (1.00, 0.58, 0.22), 105.0, 0.20),
        ("Window_Moon_L",     "AREA",  (-8.8, 2.70,  0.0), (0.30, 0.56, 1.00), 120.0, 2.2),
        ("Window_Moon_R",     "AREA",  ( 8.8, 2.70,  0.0), (0.30, 0.56, 1.00), 110.0, 2.2),
    ]
    for name, ltype, (gx, gy, gz), col, energy, size in specs:
        ldata = bpy.data.lights.new(name=name, type=ltype)
        ldata.color = col
        ldata.energy = energy
        if ltype == "POINT":
            ldata.shadow_soft_size = size
        else:
            ldata.size = size
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = (gx, -gz, gy)
        bpy.context.collection.objects.link(lobj)


def bake_cycles_lightmap(objs, res: int = 1024, samples: int = 48):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 3
    scene.cycles.use_denoising = False  # Fast reliable headless CPU bake across all Debian builds
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False
    scene.render.bake.margin = 10

    img = bpy.data.images.new("TavernCyclesLightmap", width=res, height=res, alpha=False)
    img.colorspace_settings.name = "sRGB"

    temp_nodes = []
    for mat in bpy.data.materials:
        mat.use_nodes = True
        nt = mat.node_tree
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        nt.nodes.active = node
        temp_nodes.append((nt, node))

    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
        o.data.uv_layers.active = o.data.uv_layers["UVLightmap"]
    bpy.context.view_layer.objects.active = objs[0]

    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, use_clear=True)

    os.makedirs(os.path.dirname(LM_PATH), exist_ok=True)
    img.filepath_raw = LM_PATH
    img.file_format = "PNG"
    img.save()

    for nt, node in temp_nodes:
        nt.nodes.remove(node)
    for o in objs:
        o.data.uv_layers.active_index = 0


def export_single_glb(obj, out_path: str):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    kwargs = dict(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials="EXPORT",
        export_yup=True,
    )
    bpy.ops.export_scene.gltf(**kwargs)


def main():
    clear_scene()

    # Pre-register warm diffuse proxies so Cycles bakes lush honey-oak & firelight indirect bounce!
    get_or_create_mat("mat_terrazzo_floor", (0.72, 0.52, 0.34, 1.0), 0.0, 0.78)
    get_or_create_mat("mat_tavern_rug", (0.64, 0.28, 0.26, 1.0), 0.0, 0.92)
    get_or_create_mat("mat_red_brick", (0.68, 0.44, 0.36, 1.0), 0.0, 0.85)
    get_or_create_mat("mat_walnut_wood", (0.62, 0.45, 0.32, 1.0), 0.0, 0.58)
    get_or_create_mat("mat_brushed_steel", (0.70, 0.68, 0.66, 1.0), 0.2, 0.34)
    get_or_create_mat("mat_matte_leather", (0.54, 0.36, 0.28, 1.0), 0.0, 0.80)
    get_or_create_mat("mat_neon_emissive", (0.38, 0.34, 0.32, 1.0), 0.0, 0.16)
    get_or_create_mat("mat_night_window", (0.18, 0.26, 0.42, 1.0), 0.0, 0.15)

    # 1. Static Shell (Cozy Warm Honey-Oak Planks + Tapestry Rugs + Exposed Brick & Timber Framing)
    shell_parts = [
        make_box_mesh("Floor", (0, -0.1, 0), (20.0, 0.2, 12.0), "mat_terrazzo_floor"),
        make_box_mesh("CentralTavernRug", (0.0, 0.008, 0.75), (6.8, 0.016, 3.8), "mat_tavern_rug", 0.006),
        make_box_mesh("BoothRugL", (-6.3, 0.007, 0.4), (2.2, 0.014, 3.6), "mat_tavern_rug", 0.005),
        make_box_mesh("BoothRugR", ( 6.3, 0.007, 0.4), (2.2, 0.014, 3.6), "mat_tavern_rug", 0.005),
        make_box_mesh("BackWall_L", (-6.4, 2.4, -5.8), (7.2, 4.8, 0.4), "mat_red_brick"),
        make_box_mesh("BackWall_C", ( 0.0, 2.4, -5.8), (5.6, 4.8, 0.4), "mat_red_brick"),
        make_box_mesh("BackWall_R", ( 6.4, 2.4, -5.8), (7.2, 4.8, 0.4), "mat_red_brick"),
        make_box_mesh("SideL_Back", (-9.8, 2.4, -4.4), (0.4, 4.8, 3.2), "mat_red_brick"),
        make_box_mesh("SideL_Win",  (-9.65, 2.4, 0.0), (0.14, 4.2, 5.6), "mat_night_window"),
        make_box_mesh("SideL_Front", (-9.8, 2.4, 4.4), (0.4, 4.8, 3.2), "mat_red_brick"),
        make_box_mesh("SideR_Back", ( 9.8, 2.4, -4.4), (0.4, 4.8, 3.2), "mat_red_brick"),
        make_box_mesh("SideR_Win",  ( 9.65, 2.4, 0.0), (0.14, 4.2, 5.6), "mat_night_window"),
        make_box_mesh("SideR_Front", ( 9.8, 2.4, 4.4), (0.4, 4.8, 3.2), "mat_red_brick"),
        make_box_mesh("BackWin_L",  (-6.2, 3.1, -5.56), (3.8, 2.2, 0.08), "mat_night_window"),
        make_box_mesh("BackWin_R",  ( 6.2, 3.1, -5.56), (3.8, 2.2, 0.08), "mat_night_window"),
        make_box_mesh("Wainscot",   ( 0.0, 0.45, -5.52), (19.2, 0.9, 0.14), "mat_walnut_wood", 0.02),
    ]
    for px in (-9.4, -3.2, 3.2, 9.4):
        shell_parts.append(make_box_mesh(f"Beam_{px}", (px, 2.4, -5.42), (0.38, 4.8, 0.38), "mat_brushed_steel", 0.03))
    for step_i in range(6):
        shell_parts.append(make_box_mesh(f"Stair_{step_i}", (7.8 + step_i * 0.28, 0.22 + step_i * 0.32, -4.4), (0.36, 0.12, 1.2), "mat_walnut_wood", 0.015))
    shell_parts.append(make_box_mesh("StairRail", (8.5, 1.35, -3.82), (2.1, 0.08, 0.08), "mat_brushed_steel", 0.01))
    shell_obj = join_group(shell_parts, "StaticTavernShell")

    # 2. Static Furniture (Detailed beveled craft bar, brass footrail, 4 draft taps, tufted booths, DJ booth, LED TV wall)
    furn_parts = [
        make_box_mesh("BarApron", (0.0, 0.50, -3.6), (5.8, 1.0, 0.9), "mat_brushed_steel", 0.02),
        make_box_mesh("BarTop",   (0.0, 1.06, -3.55), (6.15, 0.15, 1.18), "mat_walnut_wood", 0.03),
        make_box_mesh("BarFootRail", (0.0, 0.18, -3.02), (5.8, 0.07, 0.07), "mat_brushed_steel", 0.01),
        make_box_mesh("BarBackShelf", (0.0, 2.25, -5.40), (4.8, 2.4, 0.32), "mat_neon_emissive", 0.02),
        make_cyl_mesh("TapPostL", (-0.8, 1.48, -3.45), 0.08, 0.72, "mat_brushed_steel"),
        make_cyl_mesh("TapPostR", ( 0.8, 1.48, -3.45), 0.08, 0.72, "mat_brushed_steel"),
        make_box_mesh("TapBridge", (0.0, 1.78, -3.45), (1.88, 0.16, 0.16), "mat_brushed_steel", 0.02),
    ]
    for tx in (-0.54, -0.18, 0.18, 0.54):
        furn_parts.append(make_cyl_mesh(f"TapHandle_{tx}", (tx, 1.94, -3.38), 0.035, 0.24, "mat_walnut_wood", 8))
    for sx in (-2.2, -1.1, 0.0, 1.1, 2.2):
        furn_parts.append(make_cyl_mesh(f"StoolLeg_{sx}", (sx, 0.34, -2.55), 0.07, 0.68, "mat_brushed_steel", 10))
        furn_parts.append(make_cyl_mesh(f"StoolSeat_{sx}", (sx, 0.72, -2.55), 0.23, 0.10, "mat_walnut_wood", 12))
    for side in (-1.0, 1.0):
        bx = side * 7.2
        furn_parts.append(make_box_mesh(f"BoothSeat_{side}", (bx + side * 0.9, 0.30, 0.4), (0.88, 0.60, 3.2), "mat_matte_leather", 0.04))
        furn_parts.append(make_box_mesh(f"BoothBack_{side}", (bx + side * 1.26, 0.88, 0.4), (0.28, 0.95, 3.2), "mat_matte_leather", 0.04))
        furn_parts.append(make_box_mesh(f"BoothTableLeg_{side}", (bx - side * 0.25, 0.38, 0.4), (0.24, 0.76, 1.6), "mat_brushed_steel", 0.02))
        furn_parts.append(make_box_mesh(f"BoothTableTop_{side}", (bx - side * 0.25, 0.80, 0.4), (1.08, 0.11, 2.45), "mat_walnut_wood", 0.025))
    # DJ Booth & Modern LED Leaderboard TV Wall
    furn_parts.append(make_box_mesh("DjBody", (-6.2, 0.58, -3.8), (2.25, 1.16, 1.02), "mat_brushed_steel", 0.03))
    furn_parts.append(make_box_mesh("DjFrontLed", (-6.2, 0.72, -3.26), (1.85, 0.65, 0.06), "mat_neon_emissive"))
    furn_parts.append(make_box_mesh("TvFrame", (5.8, 2.45, -5.46), (3.45, 1.90, 0.14), "mat_brushed_steel", 0.02))
    furn_parts.append(make_box_mesh("TvScreen", (5.8, 2.45, -5.36), (3.15, 1.58, 0.04), "mat_neon_emissive"))
    furn_obj = join_group(furn_parts, "StaticTavernFurniture")

    # 3. Foreground Industrial Framing (Framed cleanly at top lens edge & bottom corners, ZERO mid-screen obstruction!)
    fg_parts = [
        make_box_mesh("FgDuct", (0.0, 6.25, 5.2), (22.0, 0.30, 0.30), "mat_brushed_steel", 0.02),
        make_box_mesh("FgPlanterL", (-8.8, 0.55, 5.5), (2.2, 1.05, 0.55), "mat_walnut_wood", 0.03),
        make_box_mesh("FgPlanterR", ( 8.8, 0.55, 5.5), (2.2, 1.05, 0.55), "mat_walnut_wood", 0.03),
    ]
    for lx in (-4.8, 0.0, 4.8):
        fg_parts.append(make_cyl_mesh(f"PendantShade_{lx}", (lx, 5.75, 4.9), 0.34, 0.22, "mat_brushed_steel", 12))
    fg_obj = join_group(fg_parts, "StaticTavernForeground")

    all_objs = [shell_obj, furn_obj, fg_obj]
    for o in all_objs:
        build_uv1_32ppu(o)

    pack_shared_uv2(all_objs)
    add_modern_cycles_lights()
    bake_cycles_lightmap(all_objs, res=1024, samples=48)

    export_single_glb(shell_obj, os.path.join(MODELS_DIR, "static_tavern_shell.glb"))
    export_single_glb(furn_obj, os.path.join(MODELS_DIR, "static_tavern_furniture.glb"))
    export_single_glb(fg_obj, os.path.join(MODELS_DIR, "static_tavern_foreground.glb"))
    print("[build_modern_tavern] Blender Cycles baked 1024x1024 UV2 lightmap & exported 3 dual-UV .glb batches!")


if __name__ == "__main__":
    main()
