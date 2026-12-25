"""
Pixel Tavern v3 — Blender Cycles Static Lightmap Baker (UV2).

Sets up Modern Realistic Warm/Cool tavern lighting (2700K-3500K Edison pendants & bar strips
contrasted against 5500K-7500K cool urban night window & neon bounce) and bakes combined
indirect + direct diffuse lighting into UV2 (`UVLightmap`) as a crisp linear PNG/EXR lightmap.

Usage:
  blender --background tavern_scene.blend --python tools/blender/bake_lightmap.py -- \
      --out client-godot/assets/textures/lightmaps/tavern_lightmap.png --res 1024 --samples 128
"""

import argparse
import os
import sys

try:
    import bpy
except ImportError as exc:
    print("This script must be executed inside Blender (`blender --background --python ...`).")
    raise SystemExit(1) from exc


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser(description="Bake Cycles UV2 static lightmap for Pixel Tavern.")
    parser.add_argument("--out", required=True, help="Output lightmap PNG path")
    parser.add_argument("--res", type=int, default=1024, help="Lightmap texture resolution (default: 1024)")
    parser.add_argument("--samples", type=int, default=128, help="Cycles samples (default: 128)")
    parser.add_argument("--margin", type=int, default=8, help="Bake dilation margin in pixels")
    return parser.parse_args(argv)


def configure_cycles(samples: int):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 2
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False  # Pure irradiance lightmap multiplied with UV1 Albedo in Godot!


def ensure_default_modern_lights():
    """If the blend file has no lights yet, create canonical warm/cool modern tavern bake lights."""
    if any(o.type == "LIGHT" for o in bpy.data.objects):
        return

    lights = [
        # 3000K Warm Edison pendant lamps over bar & play plane
        ("Bake_Edison_Left", "POINT", (-4.8, 0.5, 4.1), (1.0, 0.74, 0.48), 180.0, 0.35),
        ("Bake_Edison_Center", "POINT", (0.0, 0.2, 4.2), (1.0, 0.78, 0.54), 220.0, 0.4),
        ("Bake_Edison_Right", "POINT", (4.8, 0.5, 4.1), (1.0, 0.74, 0.48), 180.0, 0.35),
        # 2800K Warm backlit craft-bar shelf glow
        ("Bake_BarStrip", "AREA", (0.0, 4.2, 1.9), (1.0, 0.65, 0.32), 140.0, 0.5),
        # 6500K Cool rainy city window bounce from far right/back
        ("Bake_CityWindow", "AREA", (-7.5, 3.8, 2.4), (0.50, 0.72, 1.0), 160.0, 1.2),
        # Subtle cyan/coral modern neon bounce
        ("Bake_NeonCyan", "POINT", (5.4, 4.1, 2.3), (0.18, 0.85, 0.80), 85.0, 0.25),
        ("Bake_NeonCoral", "POINT", (-5.4, 4.1, 2.3), (1.0, 0.35, 0.37), 65.0, 0.25),
    ]
    for name, ltype, loc, col, energy, radius in lights:
        ldata = bpy.data.lights.new(name=name, type=ltype)
        ldata.color = col
        ldata.energy = energy
        if ltype == "POINT":
            ldata.shadow_soft_size = radius
        elif ltype == "AREA":
            ldata.size = radius * 3.0
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        lobj.location = loc
        bpy.context.collection.objects.link(lobj)


def bake_static_meshes(out_path: str, res: int, margin: int):
    img = bpy.data.images.new("TavernLightmap", width=res, height=res, alpha=False, float_buffer=False)
    img.colorspace_settings.name = "sRGB"

    static_objs = [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("static_")]
    if not static_objs:
        raise RuntimeError("No `static_*` mesh objects found to bake.")

    temp_nodes = []
    bpy.ops.object.select_all(action="DESELECT")
    for obj in static_objs:
        obj.select_set(True)
        mesh = obj.data
        uv2 = mesh.uv_layers.get("UVLightmap")
        if uv2 is None:
            raise RuntimeError(f"Object `{obj.name}` is missing UV2 (`UVLightmap`). Run prepare_assets.py first.")
        mesh.uv_layers.active = uv2
        for slot in obj.material_slots:
            mat = slot.material
            if not mat:
                continue
            mat.use_nodes = True
            nt = mat.node_tree
            tex_node = nt.nodes.new("ShaderNodeTexImage")
            tex_node.image = img
            nt.nodes.active = tex_node
            temp_nodes.append((nt, tex_node))

    bpy.context.view_layer.objects.active = static_objs[0]
    bpy.context.scene.render.bake.margin = margin
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, use_clear=True)

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    img.filepath_raw = out_path
    img.file_format = "PNG"
    img.save()

    # Clean up temporary bake target nodes & restore UV1 active
    for nt, node in temp_nodes:
        nt.nodes.remove(node)
    for obj in static_objs:
        obj.data.uv_layers.active_index = 0


def main():
    args = parse_args()
    configure_cycles(args.samples)
    ensure_default_modern_lights()
    bake_static_meshes(args.out, args.res, args.margin)
    print(f"[bake_lightmap] Baked UV2 Cycles lightmap ({args.res}x{args.res}) -> {args.out}")


if __name__ == "__main__":
    main()
