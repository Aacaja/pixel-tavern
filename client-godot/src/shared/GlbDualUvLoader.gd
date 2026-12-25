class_name GlbDualUvLoader
extends RefCounted
## Dual-UV glTF 2.0 (.glb) Loader & Validator (Spec Section 4.1 & QA Redline #1).
## Verifies every static mesh primitive provides BOTH UV1 (32 px/m pixel PBR) and UV2 (baked Lightmap),
## and binds shared `modern_hd2d_surface.gdshader` ShaderMaterials to minimize GPU state switches.

const SURFACE_SHADER_PATH := "res://shaders/modern_hd2d_surface.gdshader"
const LIGHTMAP_PATH := "res://assets/textures/lightmaps/tavern_lightmap.png"
const PBR_BASE := "res://assets/textures/pbr/"

var _material_cache: Dictionary = {}
var _shader: Shader = null
var _lightmap_tex: Texture2D = null
var last_loaded_surfaces: int = 0
var last_validated_uv2_surfaces: int = 0


func _ensure_shared_resources() -> void:
	if _shader == null:
		_shader = load(SURFACE_SHADER_PATH) as Shader
	if _lightmap_tex == null and ResourceLoader.exists(LIGHTMAP_PATH):
		_lightmap_tex = load(LIGHTMAP_PATH) as Texture2D


func instantiate_glb(glb_path: String, cast_shadows: bool = true) -> Node3D:
	_ensure_shared_resources()
	var packed := load(glb_path) as PackedScene
	if packed == null:
		push_error("[GlbDualUvLoader] Failed to load GLB PackedScene: %s" % glb_path)
		return Node3D.new()

	var root := packed.instantiate() as Node3D
	_bind_materials_recursive(root, glb_path, cast_shadows)
	return root


func _bind_materials_recursive(node: Node, source_path: String, cast_shadows: bool) -> void:
	if node is MeshInstance3D:
		var mi := node as MeshInstance3D
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if cast_shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mesh := mi.mesh
		if mesh != null:
			for surf_idx in range(mesh.get_surface_count()):
				last_loaded_surfaces += 1
				var arrays := mesh.surface_get_arrays(surf_idx)
				var has_uv1: bool = arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] != null
				var has_uv2: bool = arrays.size() > Mesh.ARRAY_TEX_UV2 and arrays[Mesh.ARRAY_TEX_UV2] != null
				if has_uv1 and has_uv2:
					last_validated_uv2_surfaces += 1
				else:
					push_warning("[GlbDualUvLoader] QA Redline #1: Surface %d in %s missing dual UV (UV1=%s, UV2=%s)" % [surf_idx, source_path, str(has_uv1), str(has_uv2)])

				var orig_mat := mesh.surface_get_material(surf_idx)
				var mat_name := orig_mat.resource_name if orig_mat != null else ""
				var shader_mat := _get_or_create_material(mat_name)
				mi.set_surface_override_material(surf_idx, shader_mat)

	for child in node.get_children():
		_bind_materials_recursive(child, source_path, cast_shadows)


func _get_or_create_material(mat_name: String) -> ShaderMaterial:
	var key := mat_name if not mat_name.is_empty() else "mat_terrazzo_floor"
	if _material_cache.has(key):
		return _material_cache[key]

	var mat := ShaderMaterial.new()
	mat.shader = _shader
	if _lightmap_tex != null:
		mat.set_shader_parameter("lightmap_tex", _lightmap_tex)

	match key:
		"mat_terrazzo_floor":
			_bind_pbr(mat, "terrazzo", 0.36, 1.0, 0.0, 0.56, 0.0, true)
		"mat_tavern_rug":
			_bind_pbr(mat, "tavern_rug", 0.44, 1.0, 0.0, 0.54, 0.0, true)
		"mat_red_brick":
			_bind_pbr(mat, "brick", 0.68, 1.0, 0.0, 0.58, 0.0, true)
		"mat_walnut_wood":
			_bind_pbr(mat, "walnut", 0.38, 0.96, 0.0, 0.62, 0.0, true)
		"mat_brushed_steel":
			_bind_pbr(mat, "steel", 0.32, 0.95, 0.92, 0.52, 0.0, true)
		"mat_matte_leather":
			_bind_pbr(mat, "leather", 0.38, 1.0, 0.0, 0.58, 0.0, true)
		"mat_neon_emissive":
			_bind_pbr(mat, "neon_bar", 0.0, 0.85, 0.15, 0.45, 1.85, false, true)
		"mat_night_window":
			_bind_pbr(mat, "city_window", 0.0, 0.55, 0.0, 0.22, 1.25, false, true)
		_:
			_bind_pbr(mat, "terrazzo", 0.36, 1.0, 0.0, 0.56, 0.0, true)

	_material_cache[key] = mat
	return mat


func set_global_lightmap_multiplier(mul: float) -> void:
	for key in _material_cache.keys():
		var mat: ShaderMaterial = _material_cache[key]
		if mat != null:
			var base_lm := 0.55 if key == "mat_neon_emissive" else (0.25 if key == "mat_night_window" else 1.05)
			mat.set_shader_parameter("lightmap_strength", base_lm * mul)


func _bind_pbr(
	mat: ShaderMaterial,
	prefix: String,
	normal_scale: float,
	rough_mul: float,
	metal_mul: float,
	lm_strength: float,
	emissive_energy: float,
	has_normal: bool,
	has_emissive: bool = false
) -> void:
	mat.set_shader_parameter("albedo_tex", load(PBR_BASE + prefix + "_albedo.png"))
	mat.set_shader_parameter("roughness_tex", load(PBR_BASE + prefix + "_roughness.png"))
	if ResourceLoader.exists(PBR_BASE + prefix + "_metallic.png"):
		mat.set_shader_parameter("metallic_tex", load(PBR_BASE + prefix + "_metallic.png"))
	if has_normal and ResourceLoader.exists(PBR_BASE + prefix + "_normal.png"):
		mat.set_shader_parameter("normal_tex", load(PBR_BASE + prefix + "_normal.png"))
		mat.set_shader_parameter("use_normal_map", true)
	else:
		mat.set_shader_parameter("use_normal_map", false)
	if has_emissive and ResourceLoader.exists(PBR_BASE + prefix + "_emissive.png"):
		mat.set_shader_parameter("emissive_tex", load(PBR_BASE + prefix + "_emissive.png"))
	mat.set_shader_parameter("normal_scale", normal_scale)
	mat.set_shader_parameter("roughness_mul", rough_mul)
	mat.set_shader_parameter("metallic_mul", metal_mul)
	mat.set_shader_parameter("lightmap_strength", lm_strength)
	mat.set_shader_parameter("emissive_energy", emissive_energy)
	mat.set_shader_parameter("use_lightmap", true)
