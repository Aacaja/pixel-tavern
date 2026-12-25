"""
Pixel Tavern v3 — Blender Python (bpy) Asset Preparation Pipeline.

Implements Section 4.3 of the Modern HD-2D Architecture Spec:
  1. Apply Scale & Rotation cleanly across imported Blockbench / Crocotile meshes.
  2. Normalize pivot (origin) of `prop_*` meshes to bottom-center (X_mid, Y_mid, Z_min -> 0,0,0).
  3. Calibrate UV1 (`UVMap`) texel density strictly to global PPU (default 32 px/m).
  4. Merge `static_*` meshes by naming group & cull hidden downward/backside faces when flagged.
  5. Generate simplified convex/box collider meshes (`col_*`) for static props & obstacles.
  6. Generate non-overlapping UV2 (`UVLightmap`) with safe island margin for lightmap baking.
  7. Export clean binary `.glb` (glTF 2.0) without lossy pixel texture compression.

Usage:
  blender --background scene.blend --python tools/blender/prepare_assets.py -- \
      --out client-godot/assets/models/static_tavern_shell.glb --ppu 32 --tex-size 64
"""

import argparse
import math
import os
import sys

try:
    import bpy
    import bmesh
    from mathutils import Vector
except ImportError as exc:
    print("This script must be executed inside Blender (`blender --background --python ...`).")
    raise SystemExit(1) from exc


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser(description="Prepare Pixel Tavern HD-2D .glb assets.")
    parser.add_argument("--out", required=True, help="Output .glb path")
    parser.add_argument("--ppu", type=float, default=32.0, help="Global pixels per meter (default: 32)")
    parser.add_argument("--tex-size", type=float, default=64.0, help="Base pixel texture resolution (default: 64)")
    parser.add_argument("--uv2-margin", type=float, default=0.025, help="Lightmap UV2 island margin")
    parser.add_argument("--cull-bottom", action="store_true", help="Remove faces pointing strictly down (-Z) on floor/static shells")
    parser.add_argument("--make-colliders", action="store_true", help="Auto-generate simplified col_* bounding boxes for prop_* objects")
    return parser.parse_args(argv)


def ensure_object_mode():
    if bpy.context.active_object and bpy.context.active_object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")


def apply_transforms(objs):
    ensure_object_mode()
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objs:
        if obj.type == "MESH":
            obj.select_set(True)
    if objs:
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def normalize_bottom_center_pivot(obj):
    """Place object origin at horizontal center and lowest Z (ground contact = 0)."""
    if obj.type != "MESH" or not obj.data.vertices:
        return
    bbox = [Vector(corner) for corner in obj.bound_box]
    min_x = min(v.x for v in bbox)
    max_x = max(v.x for v in bbox)
    min_y = min(v.y for v in bbox)
    max_y = max(v.y for v in bbox)
    min_z = min(v.z for v in bbox)
    offset = Vector(((min_x + max_x) * 0.5, (min_y + max_y) * 0.5, min_z))
    for v in obj.data.vertices:
        v.co -= offset
    obj.data.update()
    obj.location += offset


def calibrate_uv1_texel_density(obj, ppu: float, tex_size: float):
    """Box-project UV1 strictly to world meters * (ppu / tex_size) so zero Mixels occur."""
    if obj.type != "MESH":
        return
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers[0]
    uv_layer.name = "UVMap"

    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_bm = bm.loops.layers.uv.verify()
    scale = ppu / tex_size  # UV units per meter (e.g., 32/64 = 0.5 UV per meter)

    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ax >= ay and ax >= az:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            # Snap to 1/tex_size pixel grid to prevent sub-texel bleeding
            u = round(u * tex_size) / tex_size
            v = round(v * tex_size) / tex_size
            loop[uv_bm].uv = (u, v)

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def cull_hidden_bottom_faces(obj):
    if obj.type != "MESH":
        return
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    to_del = [f for f in bm.faces if f.normal.z < -0.95]
    if to_del:
        bmesh.ops.delete(bm, geom=to_del, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def generate_uv2_lightmap(objs, margin: float):
    """Ensure UV2 (`UVLightmap`) exists and is packed cleanly without overlap."""
    ensure_object_mode()
    mesh_objs = [o for o in objs if o.type == "MESH" and not o.name.startswith("col_")]
    for obj in mesh_objs:
        mesh = obj.data
        if len(mesh.uv_layers) < 1:
            mesh.uv_layers.new(name="UVMap")
        if len(mesh.uv_layers) < 2:
            uv2 = mesh.uv_layers.new(name="UVLightmap")
        else:
            uv2 = mesh.uv_layers[1]
            uv2.name = "UVLightmap"
        mesh.uv_layers.active = uv2

    if not mesh_objs:
        return
    bpy.ops.object.select_all(action="DESELECT")
    for obj in mesh_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.lightmap_pack(
        PREF_CONTEXT="ALL_FACES",
        PREF_PACK_IN_ONE=True,
        PREF_NEW_UVLAYER=False,
        PREF_BOX_DIV=24,
        PREF_MARGIN_DIV=max(0.05, margin * 4.0),
    )
    bpy.ops.object.mode_set(mode="OBJECT")

    # Restore UV1 as active render UV while keeping UV2 intact for glTF TEXCOORD_1 export
    for obj in mesh_objs:
        obj.data.uv_layers.active_index = 0


def merge_static_batches():
    """Merge all `static_*` meshes by prefix group (e.g., `static_shell_*` -> `static_shell`)."""
    ensure_object_mode()
    groups = {}
    for obj in list(bpy.data.objects):
        if obj.type == "MESH" and obj.name.startswith("static_"):
            parts = obj.name.split("_")
            key = "_".join(parts[:2]) if len(parts) >= 2 else "static_batch"
            groups.setdefault(key, []).append(obj)

    merged = []
    for key, objs in groups.items():
        if len(objs) == 1:
            objs[0].name = key
            merged.append(objs[0])
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        active = bpy.context.active_object
        active.name = key
        merged.append(active)
    return merged


def create_simple_colliders(prop_objs):
    """Generate axis-aligned `col_*` collider meshes for `prop_*` objects."""
    created = []
    for obj in prop_objs:
        if obj.type != "MESH" or not obj.name.startswith("prop_"):
            continue
        col_name = "col_" + obj.name[len("prop_") :]
        if col_name in bpy.data.objects:
            continue
        corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
        min_v = Vector((min(v.x for v in corners), min(v.y for v in corners), min(v.z for v in corners)))
        max_v = Vector((max(v.x for v in corners), max(v.y for v in corners), max(v.z for v in corners)))
        center = (min_v + max_v) * 0.5
        size = max_v - min_v

        mesh = bpy.data.meshes.new(col_name)
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co.x *= max(0.05, size.x)
            v.co.y *= max(0.05, size.y)
            v.co.z *= max(0.05, size.z)
        bm.to_mesh(mesh)
        bm.free()

        col_obj = bpy.data.objects.new(col_name, mesh)
        col_obj.location = center
        bpy.context.collection.objects.link(col_obj)
        created.append(col_obj)
    return created


def export_glb(out_path: str):
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    ensure_object_mode()
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials="EXPORT",
        export_image_format="NONE",  # Preserve crisp external PNGs without lossy re-encoding
        export_yup=True,
        export_apply=True,
    )


def main():
    args = parse_args()
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    apply_transforms(mesh_objs)

    prop_objs = [o for o in mesh_objs if o.name.startswith("prop_")]
    for prop in prop_objs:
        normalize_bottom_center_pivot(prop)

    for obj in mesh_objs:
        if not obj.name.startswith("col_"):
            calibrate_uv1_texel_density(obj, args.ppu, args.tex_size)
            if args.cull_bottom and obj.name.startswith("static_"):
                cull_hidden_bottom_faces(obj)

    merge_static_batches()
    if args.make_colliders:
        create_simple_colliders(prop_objs)

    all_meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    generate_uv2_lightmap(all_meshes, args.uv2_margin)
    export_glb(args.out)
    print(f"[prepare_assets] Exported dual-UV GLB -> {args.out} (PPU={args.ppu})")


if __name__ == "__main__":
    main()
