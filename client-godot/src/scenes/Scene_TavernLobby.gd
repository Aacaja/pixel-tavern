class_name SceneTavernLobby
extends IMiniGameLifecycle
## Phase 1 Modern Realistic HD-2D Craft-Beer Tavern Greybox (Spec Sections 3, 4, 5 & 8).
## - Loads 3 dual-UV .glb static batches (32 px/m UV1 PBR + UV2 baked Lightmap).
## - 1 main shadow DirectionalLight3D + baked ReflectionProbe + 4-slot LightPool (cap 6).
## - Perspective Camera (FOV 34°, Pitch -28°), ACES Filmic, HDR Glow (threshold 1.25), Physical DoF.
## - 10 Modern HD-2D actors (1 local controllable + 9 AI roaming/dashing/chatting) + pooled HD VFX.

const SHELL_GLB := "res://assets/models/static_tavern_shell.glb"
const FURNITURE_GLB := "res://assets/models/static_tavern_furniture.glb"
const FOREGROUND_GLB := "res://assets/models/static_tavern_foreground.glb"
const KAYKIT_PROPS := "res://assets/models/props/kaykit/"
const KAYKIT_MUG_GLTF := "res://assets/models/props/kaykit/mug_full.gltf"
const VOLUMETRIC_BEAM_SHADER := preload("res://shaders/volumetric_beam.gdshader")
const PIXEL_PROP_SHADER := preload("res://shaders/pixel3d_hero.gdshader")
const PIXEL_OUTLINE_SHADER := preload("res://shaders/pixel3d_outline.gdshader")

const WALK_MIN := Vector2(-8.2, -2.1)
const WALK_MAX := Vector2(8.2, 3.8)

var camera: Camera3D
var world_env: WorldEnvironment
var cam_attrs: CameraAttributesPractical
var dir_light: DirectionalLight3D
var reflection_probe: ReflectionProbe
var light_pool: LightPool
var vfx_mgr: ModernVfxManager
var glb_loader: GlbDualUvLoader

# Living swaying hanging brass lanterns + warm bar hearth + table candles + Volumetric God Rays!
var _sway_lantern_l: Node3D = null
var _sway_lantern_c: Node3D = null
var _sway_lantern_r: Node3D = null
var _hearth_orb: MeshInstance3D = null
var _hearth_mat: StandardMaterial3D = null
var _candle_flames: Array[MeshInstance3D] = []
var _board_vp: SubViewport = null
var _board_rows_box: VBoxContainer = null

var actors: Array[ModernCharacterActor] = []
var actors_by_slot: Dictionary = {} # slot (int) -> ModernCharacterActor
var _actors_root: Node3D = null
var local_actor: ModernCharacterActor = null
var _gather_ring: MeshInstance3D = null
var _gather_mat: StandardMaterial3D = null
var _vote_pads: Array[Dictionary] = [] # [{id, label, pos, color, ring, mat}]
var _active_vote_id: String = ""
var _vote_charge: float = 0.0
var _vote_last_sec: int = -1
var _vote_armed: bool = false
var _last_prompt: String = ""
var _click_target: Vector3 = Vector3.ZERO
var _has_click_target: bool = false
var _click_marker: MeshInstance3D = null
var _elapsed: float = 0.0
var _net_send_accum: float = 0.0
var _base_cam_pos: Vector3 = Vector3(0.0, 7.6, 12.2)
var input_blocked: bool = false

# Phase 3 Interactive Tavern Micro-Toys (Craft Mugs, Rolling Keg Barrel, DJ Booth Mood)
var _toy_nodes: Dictionary = {} # toy_id (int) -> Node3D
var _offline_toys: Array[Dictionary] = []
var _dj_track_idx: int = 0
var _dj_mood_color: Color = AppConstants.UI_ACCENT_CYAN
var _dj_track_name: String = "Neon Craft Lo-Fi"

const DJ_TRACKS: Array = [
	{"name": "Neon Craft Lo-Fi", "color": Color("#2EC4B6")},
	{"name": "Midnight Synth Drive", "color": Color("#B565FF")},
	{"name": "Amber Taproom Groove", "color": Color("#FF9F1C")},
	{"name": "Hyper Fever Electro", "color": Color("#FF595E")},
]

signal actor_chat_requested(actor: ModernCharacterActor, text: String)
signal actors_roster_rebuilt(actors: Array[ModernCharacterActor])
signal dj_mood_changed(track_name: String, color: Color)
signal vote_status_changed(text: String)
signal spatial_prompt_changed(text: String)
signal request_launch_minigame(game_id: String)


func get_scene_id() -> String:
	return "scene_tavern_lobby"


func get_display_name() -> String:
	return "Modern Pixel Tavern Lobby"


func on_load(player_list: Array, _match_config: Dictionary = {}) -> void:
	_setup_environment_and_camera()
	_setup_lighting_and_reflections()
	_load_dual_uv_glb_world()
	_build_kaykit_tavern_props()
	_build_live_leaderboard_board()
	_build_central_gathering_pad()
	_build_click_marker()
	_build_lobby_micro_toys()
	_setup_vfx_and_actors(player_list)
	QualityManager.quality_changed.connect(_on_quality_changed)
	if not PlayerRegistry.roster_changed.is_connected(_refresh_leaderboard_board):
		PlayerRegistry.roster_changed.connect(_refresh_leaderboard_board)
	_refresh_leaderboard_board()
	_on_quality_changed(QualityManager.current_tier)


func _setup_environment_and_camera() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#0C0E18")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	# Warm cozy evening ambient shadow floor (rich midnight tavern depth -> swaying amber pools POP!)
	env.ambient_light_color = Color("#342428")
	env.ambient_light_energy = 0.22

	# Section 3.6: ACES Filmic + Rich Cozy Night Tavern Warmth + Selective HDR Candlelight Bloom
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.02
	env.tonemap_white = 4.2
	env.glow_enabled = true
	env.glow_hdr_threshold = 1.08
	env.glow_intensity = 0.62
	env.glow_bloom = 0.14
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SOFTLIGHT
	env.adjustment_enabled = true
	env.adjustment_contrast = 1.08
	env.adjustment_saturation = 1.12

	# Warm smoky tavern haze blending gently toward cool moonlit exterior windows
	env.fog_enabled = true
	env.fog_mode = Environment.FOG_MODE_DEPTH
	env.fog_light_color = Color("#241918")
	env.fog_depth_begin = 16.0
	env.fog_depth_end = 36.0
	env.fog_density = 0.28

	world_env = WorldEnvironment.new()
	world_env.name = "ModernHD2DEnvironment"
	world_env.environment = env
	add_child(world_env)

	# Section 3.2 & 3.6: Real Physical Depth of Field focused on Play Plane (~13.9m from camera)
	cam_attrs = CameraAttributesPractical.new()
	cam_attrs.dof_blur_near_enabled = true
	cam_attrs.dof_blur_near_distance = 9.0
	cam_attrs.dof_blur_near_transition = 2.8
	cam_attrs.dof_blur_far_enabled = true
	cam_attrs.dof_blur_far_distance = 18.5
	cam_attrs.dof_blur_far_transition = 6.5
	cam_attrs.dof_blur_amount = 0.07

	camera = Camera3D.new()
	camera.name = "HD2DPerspectiveCamera"
	camera.projection = Camera3D.PROJECTION_PERSPECTIVE
	camera.fov = AppConstants.CAMERA_FOV_DEG
	camera.near = 0.2
	camera.far = 80.0
	camera.attributes = cam_attrs
	camera.position = _base_cam_pos
	camera.rotation_degrees = Vector3(-AppConstants.CAMERA_PITCH_DEG, 0.0, 0.0)
	camera.current = true
	add_child(camera)


func _setup_lighting_and_reflections() -> void:
	# Section 5.2: Strictly ONE soft angled warm shadow-casting key light for crisp 3D hero shadows!
	dir_light = DirectionalLight3D.new()
	dir_light.name = "MainKeyDirectionalLight"
	dir_light.light_color = Color("#FFBE72")
	dir_light.light_energy = 0.38
	dir_light.shadow_enabled = true
	dir_light.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	dir_light.directional_shadow_max_distance = 30.0
	dir_light.shadow_bias = 0.04
	dir_light.shadow_normal_bias = 1.2
	dir_light.shadow_blur = 1.8
	dir_light.rotation_degrees = Vector3(-46.0, -26.0, 0.0)
	add_child(dir_light)

	# Baked once warm interior reflection probe -> soft satin warmth on oak planks & brass hardware
	reflection_probe = ReflectionProbe.new()
	reflection_probe.name = "TavernReflectionProbe"
	reflection_probe.position = Vector3(0.0, 2.2, -0.5)
	reflection_probe.size = Vector3(22.0, 7.0, 14.0)
	reflection_probe.update_mode = ReflectionProbe.UPDATE_ONCE
	reflection_probe.intensity = 0.42
	reflection_probe.interior = true
	reflection_probe.ambient_mode = ReflectionProbe.AMBIENT_ENVIRONMENT
	add_child(reflection_probe)

	# Hard-capped dynamic light pool (5 slots default, hard cap 6)
	light_pool = LightPool.new()
	light_pool.name = "DynamicLightPool"
	add_child(light_pool)
	light_pool.setup(QualityManager.get_dynamic_light_budget())

	_build_living_tavern_lights()


func _build_living_tavern_lights() -> void:
	# 1. Three swaying wrought-iron & brass chandeliers with warm Edison bulbs & golden Volumetric God Rays!
	_sway_lantern_l = _create_swaying_lantern(Vector3(-4.2, 4.95,  0.25), Color("#FFAC3E"), 0.0)
	_sway_lantern_c = _create_swaying_lantern(Vector3( 0.0, 5.20,  0.75), Color("#FFBC54"), 1.3)
	_sway_lantern_r = _create_swaying_lantern(Vector3( 4.2, 4.95,  0.25), Color("#FFAC3E"), 2.6)

	# 2. Gentle cool sapphire moonbeams slanting in from BOTH night windows (cozy night outside vs warm fire inside!)
	for side in [-1.0, 1.0]:
		var moon_beam := MeshInstance3D.new()
		var mcyl := CylinderMesh.new()
		mcyl.top_radius = 0.50
		mcyl.bottom_radius = 2.4
		mcyl.height = 7.0
		mcyl.cap_top = false
		mcyl.cap_bottom = false
		moon_beam.mesh = mcyl
		var mmat := ShaderMaterial.new()
		mmat.shader = VOLUMETRIC_BEAM_SHADER
		mmat.set_shader_parameter("beam_color", Color("#4B88F0"))
		mmat.set_shader_parameter("intensity", 0.16)
		mmat.set_shader_parameter("flicker_phase", 1.2 if side < 0 else 3.4)
		moon_beam.material_override = mmat
		moon_beam.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		moon_beam.position = Vector3(side * 7.6, 2.2, -0.2)
		moon_beam.rotation_degrees = Vector3(0.0, 0.0, -48.0 * side)
		add_child(moon_beam)

	# 3. Crackling glowing warm hearth brazier centerpiece on the craft bar!
	var brazier_bowl := MeshInstance3D.new()
	var bcyl := CylinderMesh.new()
	bcyl.top_radius = 0.30
	bcyl.bottom_radius = 0.22
	bcyl.height = 0.18
	brazier_bowl.mesh = bcyl
	var iron_mat := StandardMaterial3D.new()
	iron_mat.albedo_color = Color("#2C2420")
	iron_mat.metallic = 0.78
	iron_mat.roughness = 0.42
	brazier_bowl.material_override = iron_mat
	brazier_bowl.position = Vector3(0.0, 1.20, -3.55)
	add_child(brazier_bowl)

	var sph := SphereMesh.new()
	sph.radius = 0.23
	sph.height = 0.42
	_hearth_mat = StandardMaterial3D.new()
	_hearth_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_hearth_mat.albedo_color = Color("#FFAE3E")
	_hearth_mat.emission_enabled = true
	_hearth_mat.emission = Color("#FF6A14")
	_hearth_mat.emission_energy_multiplier = 3.6
	_hearth_orb = MeshInstance3D.new()
	_hearth_orb.name = "BarHearthFlame"
	_hearth_orb.mesh = sph
	_hearth_orb.material_override = _hearth_mat
	_hearth_orb.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_hearth_orb.position = Vector3(0.0, 1.44, -3.55)
	add_child(_hearth_orb)

	# 4. Warm flickering flame orbs nested inside KayKit triple candelabras, bar candles & mounted wall torches!
	_candle_flames.clear()
	var flame_positions: Array[Vector3] = [
		Vector3(-6.95, 1.38,  0.45), Vector3( 6.95, 1.38,  0.45), # Booth triple-candelabras
		Vector3(-2.35, 1.38, -3.38), Vector3( 2.35, 1.38, -3.38), # Craft bar counter candles
		Vector3(-3.20, 3.05, -5.06), Vector3( 3.20, 3.05, -5.06), # Mounted iron wall torches!
	]
	for fp in flame_positions:
		_spawn_flame_pearl(fp)


func _spawn_flame_pearl(pos: Vector3) -> void:
	var flame := MeshInstance3D.new()
	var fs := SphereMesh.new()
	fs.radius = 0.065
	fs.height = 0.145
	flame.mesh = fs
	var fmat := StandardMaterial3D.new()
	fmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	fmat.albedo_color = Color("#FFE28A")
	fmat.emission_enabled = true
	fmat.emission = Color("#FF881E")
	fmat.emission_energy_multiplier = 3.4
	flame.material_override = fmat
	flame.position = pos
	flame.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(flame)
	_candle_flames.append(flame)


func _apply_pixel_prop_style(node: Node) -> void:
	if node is MeshInstance3D:
		var mi := node as MeshInstance3D
		if mi.mesh != null:
			for s in range(mi.mesh.get_surface_count()):
				var orig := mi.mesh.surface_get_material(s)
				var tex: Texture2D = null
				var col := Color.WHITE
				if orig is BaseMaterial3D:
					var bm := orig as BaseMaterial3D
					tex = bm.albedo_texture
					col = bm.albedo_color
				var mat := ShaderMaterial.new()
				mat.shader = PIXEL_PROP_SHADER
				if tex != null:
					mat.set_shader_parameter("albedo_tex", tex)
				mat.set_shader_parameter("base_color", col)
				mat.set_shader_parameter("rim_color", Color("#FFB85C"))
				mat.set_shader_parameter("rim_strength", 0.14)
				mat.set_shader_parameter("dither_strength", 0.065)
				mat.set_shader_parameter("saturation_boost", 1.10)
				var out_mat := ShaderMaterial.new()
				out_mat.shader = PIXEL_OUTLINE_SHADER
				if tex != null:
					out_mat.set_shader_parameter("albedo_tex", tex)
				out_mat.set_shader_parameter("outline_width", 0.015)
				mat.next_pass = out_mat
				mi.set_surface_override_material(s, mat)
	for c in node.get_children():
		_apply_pixel_prop_style(c)


func _spawn_kaykit_prop(parent: Node3D, rel_file: String, pos: Vector3, rot_deg: Vector3 = Vector3.ZERO, scl: float = 1.0) -> Node3D:
	var full := KAYKIT_PROPS + rel_file
	if not ResourceLoader.exists(full):
		return null
	var packed := load(full) as PackedScene
	if packed == null:
		return null
	var inst := packed.instantiate() as Node3D
	inst.position = pos
	inst.rotation_degrees = rot_deg
	inst.scale = Vector3(scl, scl, scl)
	_apply_pixel_prop_style(inst)
	parent.add_child(inst)
	return inst


func _build_kaykit_tavern_props() -> void:
	var props := Node3D.new()
	props.name = "KayKitTavernProps"
	add_child(props)

	# Wall-mounted wrought-iron torches & crimson fantasy banners on brick pillars!
	_spawn_kaykit_prop(props, "torch_mounted.glb", Vector3(-3.20, 2.35, -5.22), Vector3(0.0, 0.0, 0.0), 0.72)
	_spawn_kaykit_prop(props, "torch_mounted.glb", Vector3( 3.20, 2.35, -5.22), Vector3(0.0, 0.0, 0.0), 0.72)
	_spawn_kaykit_prop(props, "banner_shield_red.glb", Vector3(-4.65, 2.45, -5.54), Vector3(0.0, 0.0, 0.0), 0.75)
	_spawn_kaykit_prop(props, "banner_patternA_red.glb", Vector3(-8.45, 2.55, -5.54), Vector3(0.0, 0.0, 0.0), 0.72)
	_spawn_kaykit_prop(props, "banner_patternA_red.glb", Vector3( 8.45, 2.55, -5.54), Vector3(0.0, 0.0, 0.0), 0.72)

	# Ornate brass triple-candelabras & frothy tavern mugs on left & right wooden booth tables!
	_spawn_kaykit_prop(props, "candle_triple.glb", Vector3(-6.95, 0.85, 0.45), Vector3(0.0, 22.0, 0.0), 0.88)
	_spawn_kaykit_prop(props, "candle_triple.glb", Vector3( 6.95, 0.85, 0.45), Vector3(0.0, -24.0, 0.0), 0.88)
	_spawn_kaykit_prop(props, "mug_full.gltf", Vector3(-6.75, 0.85, 1.05), Vector3(0.0, 35.0, 0.0), 0.70)
	_spawn_kaykit_prop(props, "bottle_A_labeled_brown.glb", Vector3(-7.10, 0.85, -0.15), Vector3(0.0, 15.0, 0.0), 0.85)
	_spawn_kaykit_prop(props, "mug_full.gltf", Vector3( 6.75, 0.85, 0.98), Vector3(0.0, -40.0, 0.0), 0.70)
	_spawn_kaykit_prop(props, "bottle_A_labeled_green.glb", Vector3( 7.05, 0.85, -0.18), Vector3(0.0, -18.0, 0.0), 0.85)

	# Sculpted craft ale bottles, mugs & candles along the walnut bar counter!
	_spawn_kaykit_prop(props, "candle_triple.glb", Vector3(-2.35, 1.13, -3.38), Vector3(0.0, 12.0, 0.0), 0.62)
	_spawn_kaykit_prop(props, "candle_triple.glb", Vector3( 2.35, 1.13, -3.38), Vector3(0.0, -14.0, 0.0), 0.62)
	_spawn_kaykit_prop(props, "bottle_A_labeled_brown.glb", Vector3(-1.65, 1.13, -3.28), Vector3(0.0, 20.0, 0.0), 0.82)
	_spawn_kaykit_prop(props, "bottle_A_labeled_green.glb", Vector3(-1.35, 1.13, -3.40), Vector3(0.0, -15.0, 0.0), 0.80)
	_spawn_kaykit_prop(props, "mug_full.gltf", Vector3( 1.55, 1.13, -3.22), Vector3(0.0, -28.0, 0.0), 0.68)
	_spawn_kaykit_prop(props, "bottle_A_labeled_brown.glb", Vector3( 1.88, 1.13, -3.38), Vector3(0.0, 42.0, 0.0), 0.84)

	# Cozy cellar barrel stacks, wooden crates & gleaming tavern gold chest in back corners!
	_spawn_kaykit_prop(props, "barrel_small_stack.glb", Vector3(-8.45, 0.0, -4.15), Vector3(0.0, 26.0, 0.0), 0.78)
	_spawn_kaykit_prop(props, "crates_stacked.glb", Vector3( 8.55, 0.0, -2.55), Vector3(0.0, -22.0, 0.0), 0.62)
	_spawn_kaykit_prop(props, "chest_gold.glb", Vector3( 5.85, 0.0, -4.45), Vector3(0.0, -14.0, 0.0), 0.74)


func _build_live_leaderboard_board() -> void:
	# Live 3D Tavern Leaderboard mounted inside the back-right TV wall frame (zero per-frame overhead!)
	_board_vp = SubViewport.new()
	_board_vp.name = "LiveLeaderboardViewport"
	_board_vp.size = Vector2i(320, 160)
	_board_vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_board_vp.transparent_bg = false
	add_child(_board_vp)

	var bg := ColorRect.new()
	bg.color = Color("#12101A")
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_board_vp.add_child(bg)

	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_top", 10)
	margin.add_theme_constant_override("margin_bottom", 10)
	_board_vp.add_child(margin)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 5)
	margin.add_child(vb)

	var hdr := Label.new()
	hdr.text = "TAVERN TOP 5  ·  今晚风云榜"
	hdr.add_theme_font_override("font", ModernTheme.get_bold_font())
	hdr.add_theme_font_size_override("font_size", 15)
	hdr.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER)
	vb.add_child(hdr)

	var sep := ColorRect.new()
	sep.custom_minimum_size = Vector2(0, 2)
	sep.color = Color("#FF9F1C88")
	vb.add_child(sep)

	_board_rows_box = VBoxContainer.new()
	_board_rows_box.add_theme_constant_override("separation", 3)
	vb.add_child(_board_rows_box)

	var screen_quad := QuadMesh.new()
	screen_quad.size = Vector2(3.12, 1.56)
	var smat := StandardMaterial3D.new()
	smat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	smat.albedo_texture = _board_vp.get_texture()
	smat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	smat.emission_enabled = true
	smat.emission_texture = _board_vp.get_texture()
	smat.emission_energy_multiplier = 0.72

	var screen_mesh := MeshInstance3D.new()
	screen_mesh.name = "LiveLeaderboardScreen"
	screen_mesh.mesh = screen_quad
	screen_mesh.material_override = smat
	screen_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	screen_mesh.position = Vector3(5.8, 2.45, -5.32)
	add_child(screen_mesh)


func _refresh_leaderboard_board() -> void:
	if _board_rows_box == null:
		return
	for c in _board_rows_box.get_children():
		c.queue_free()
	var profiles := PlayerRegistry.get_all_profiles().duplicate()
	profiles.sort_custom(func(a: PlayerProfile, b: PlayerProfile):
		if a.score != b.score:
			return a.score > b.score
		return a.slot < b.slot
	)
	for i in range(mini(5, profiles.size())):
		var p: PlayerProfile = profiles[i]
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		var sw := ColorRect.new()
		sw.custom_minimum_size = Vector2(10, 10)
		sw.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		sw.color = p.primary_color
		row.add_child(sw)
		var nm := Label.new()
		nm.text = "#%d %s%s" % [i + 1, p.display_name, " [MVP]" if p.is_mvp else ""]
		nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		nm.add_theme_font_override("font", ModernTheme.get_bold_font() if i == 0 else ModernTheme.get_sans_font())
		nm.add_theme_font_size_override("font_size", 13)
		nm.add_theme_color_override("font_color", AppConstants.UI_ACCENT_AMBER if i == 0 else AppConstants.UI_TEXT_PRIMARY)
		row.add_child(nm)
		var sc := Label.new()
		sc.text = "%d" % p.score
		sc.add_theme_font_override("font", ModernTheme.get_tabular_font())
		sc.add_theme_font_size_override("font_size", 13)
		sc.add_theme_color_override("font_color", AppConstants.UI_ACCENT_CYAN)
		row.add_child(sc)
		_board_rows_box.add_child(row)


func _create_swaying_lantern(pivot_pos: Vector3, glow_col: Color, phase: float) -> Node3D:
	var pivot := Node3D.new()
	pivot.position = pivot_pos
	add_child(pivot)

	# Sleek dark-steel suspension chain & industrial brass dome shade
	var rod := MeshInstance3D.new()
	var rcyl := CylinderMesh.new()
	rcyl.top_radius = 0.025
	rcyl.bottom_radius = 0.025
	rcyl.height = 1.05
	rod.mesh = rcyl
	rod.position = Vector3(0.0, -0.50, 0.0)
	var smat := StandardMaterial3D.new()
	smat.albedo_color = Color("#242832")
	smat.metallic = 0.85
	smat.roughness = 0.35
	rod.material_override = smat
	pivot.add_child(rod)

	var shade := MeshInstance3D.new()
	var scyl := CylinderMesh.new()
	scyl.top_radius = 0.08
	scyl.bottom_radius = 0.28
	scyl.height = 0.22
	shade.mesh = scyl
	shade.position = Vector3(0.0, -0.98, 0.0)
	shade.material_override = smat
	pivot.add_child(shade)

	# Warm amber Edison filament bulb nestled cleanly under brass shade
	var bulb := MeshInstance3D.new()
	var bsph := SphereMesh.new()
	bsph.radius = 0.11
	bsph.height = 0.22
	bulb.mesh = bsph
	bulb.position = Vector3(0.0, -1.12, 0.0)
	var bmat := StandardMaterial3D.new()
	bmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	bmat.albedo_color = Color("#FFCC66")
	bmat.emission_enabled = true
	bmat.emission = glow_col
	bmat.emission_energy_multiplier = 3.2
	bulb.material_override = bmat
	bulb.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pivot.add_child(bulb)

	# Soft translucent golden Volumetric God Ray cone sweeping down onto the play plane!
	var cone := MeshInstance3D.new()
	var ccyl := CylinderMesh.new()
	ccyl.top_radius = 0.22
	ccyl.bottom_radius = 2.55
	ccyl.height = 5.0
	ccyl.cap_top = false
	ccyl.cap_bottom = false
	cone.mesh = ccyl
	cone.position = Vector3(0.0, -3.55, 0.0)
	var cmat := ShaderMaterial.new()
	cmat.shader = VOLUMETRIC_BEAM_SHADER
	cmat.set_shader_parameter("beam_color", glow_col)
	cmat.set_shader_parameter("intensity", 0.22)
	cmat.set_shader_parameter("flicker_phase", phase)
	cone.material_override = cmat
	cone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pivot.add_child(cone)

	return pivot


func _load_dual_uv_glb_world() -> void:
	glb_loader = GlbDualUvLoader.new()
	var world_root := Node3D.new()
	world_root.name = "StaticTavernBatches"
	add_child(world_root)

	var shell := glb_loader.instantiate_glb(SHELL_GLB, true)
	shell.name = "TavernShellBatch"
	world_root.add_child(shell)

	var furniture := glb_loader.instantiate_glb(FURNITURE_GLB, true)
	furniture.name = "TavernFurnitureBatch"
	world_root.add_child(furniture)

	# Foreground ducts/planters do not need shadow casting
	var fg := glb_loader.instantiate_glb(FOREGROUND_GLB, false)
	fg.name = "TavernForegroundBatch"
	world_root.add_child(fg)


func _build_central_gathering_pad() -> void:
	# Section 7.2: Spatial Glowing Floor Matchmaking Ring + 3 Walk-In Mini-Game Vote Pads!
	var torus := TorusMesh.new()
	torus.inner_radius = 2.15
	torus.outer_radius = 2.30
	torus.rings = 48
	torus.ring_segments = 8

	_gather_mat = StandardMaterial3D.new()
	_gather_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_gather_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_gather_mat.albedo_color = Color(0.18, 0.77, 0.71, 0.52)
	_gather_mat.emission_enabled = true
	_gather_mat.emission = AppConstants.UI_ACCENT_CYAN
	_gather_mat.emission_energy_multiplier = 1.45

	_gather_ring = MeshInstance3D.new()
	_gather_ring.name = "CentralGatheringPad"
	_gather_ring.mesh = torus
	_gather_ring.material_override = _gather_mat
	_gather_ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_gather_ring.position = Vector3(0.0, 0.02, 0.75)
	_gather_ring.scale = Vector3(1.0, 0.14, 1.0)
	add_child(_gather_ring)

	# Three compact glowing walk-in game selection pads along the front edge of the tapestry rug!
	_vote_pads.clear()
	var defs: Array = [
		{"id": "neon_bomb",      "label": "高压霓虹炸弹", "pos": Vector3(-2.55, 0.022, 2.55), "color": AppConstants.UI_ACCENT_CORAL},
		{"id": "tactical_zones", "label": "10秒博弈站位", "pos": Vector3( 0.00, 0.022, 2.75), "color": AppConstants.UI_ACCENT_AMBER},
		{"id": "laser_party",    "label": "断电激光派对", "pos": Vector3( 2.55, 0.022, 2.55), "color": AppConstants.UI_ACCENT_CYAN},
	]
	for d in defs:
		var ptor := TorusMesh.new()
		ptor.inner_radius = 0.68
		ptor.outer_radius = 0.78
		ptor.rings = 24
		ptor.ring_segments = 6
		var col: Color = d["color"]
		var pmat := StandardMaterial3D.new()
		pmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		pmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		pmat.albedo_color = Color(col.r, col.g, col.b, 0.62)
		pmat.emission_enabled = true
		pmat.emission = col
		pmat.emission_energy_multiplier = 1.35
		var pmesh := MeshInstance3D.new()
		pmesh.name = "VotePad_" + str(d["id"])
		pmesh.mesh = ptor
		pmesh.material_override = pmat
		pmesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		pmesh.position = d["pos"]
		pmesh.scale = Vector3(1.0, 0.15, 1.0)
		add_child(pmesh)
		_vote_pads.append({
			"id": d["id"],
			"label": d["label"],
			"pos": d["pos"],
			"color": col,
			"ring": pmesh,
			"mat": pmat,
		})


func _build_click_marker() -> void:
	var torus := TorusMesh.new()
	torus.inner_radius = 0.24
	torus.outer_radius = 0.34
	torus.rings = 18
	torus.ring_segments = 6
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.albedo_color = Color("#FF9F1CCC")
	mat.emission_enabled = true
	mat.emission = AppConstants.UI_ACCENT_AMBER
	mat.emission_energy_multiplier = 2.2
	_click_marker = MeshInstance3D.new()
	_click_marker.name = "ClickMoveMarker"
	_click_marker.mesh = torus
	_click_marker.material_override = mat
	_click_marker.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_click_marker.scale = Vector3(1.0, 0.16, 1.0)
	_click_marker.visible = false
	add_child(_click_marker)


func set_click_move_target(world_pos: Vector3) -> void:
	_click_target = Vector3(
		clampf(world_pos.x, WALK_MIN.x, WALK_MAX.x),
		0.0,
		clampf(world_pos.z, WALK_MIN.y, WALK_MAX.y)
	)
	_has_click_target = true
	_vote_armed = true
	if _click_marker != null:
		_click_marker.position = Vector3(_click_target.x, 0.03, _click_target.z)
		_click_marker.visible = true


func handle_screen_click(screen_pos: Vector2, ui_size: Vector2) -> bool:
	if camera == null or local_actor == null or input_blocked:
		return false
	if ui_size.x <= 1.0 or ui_size.y <= 1.0:
		return false
	var vp_sz := camera.get_viewport().get_visible_rect().size
	var mapped := Vector2(screen_pos.x * (vp_sz.x / ui_size.x), screen_pos.y * (vp_sz.y / ui_size.y))
	var ray_orig := camera.project_ray_origin(mapped)
	var ray_dir := camera.project_ray_normal(mapped)
	if absf(ray_dir.y) < 0.001:
		return false
	var t := -ray_orig.y / ray_dir.y
	if t <= 0.0 or t > 45.0:
		return false
	var hit := ray_orig + ray_dir * t
	set_click_move_target(hit)
	TavernAudioBus.play_sfx("step", 0.08, -6.0)
	return true


func _build_lobby_micro_toys() -> void:
	_offline_toys = [
		{"toy_id": 1, "kind": "craft_mug", "x": -1.4, "y": 0.0, "z": -1.5, "vx": 0.0, "vy": 0.0, "vz": 0.0},
		{"toy_id": 2, "kind": "craft_mug", "x": 1.4, "y": 0.0, "z": -1.5, "vx": 0.0, "vy": 0.0, "vz": 0.0},
		{"toy_id": 3, "kind": "keg_barrel", "x": -3.2, "y": 0.0, "z": 2.2, "vx": 0.0, "vy": 0.0, "vz": 0.0},
	]
	apply_toys_sync(_offline_toys)


func _ensure_toy_node(toy_id: int, kind: String) -> Node3D:
	if _toy_nodes.has(toy_id):
		return _toy_nodes[toy_id]
	var root := Node3D.new()
	root.name = "LobbyToy_%d_%s" % [toy_id, kind]
	if kind == "craft_mug":
		var mug_packed := load(KAYKIT_MUG_GLTF) as PackedScene
		if mug_packed != null:
			var mug_inst := mug_packed.instantiate() as Node3D
			mug_inst.scale = Vector3(0.75, 0.75, 0.75)
			_apply_pixel_prop_style(mug_inst)
			root.add_child(mug_inst)
		else:
			var glass := MeshInstance3D.new()
			var cyl := CylinderMesh.new()
			cyl.top_radius = 0.13
			cyl.bottom_radius = 0.11
			cyl.height = 0.28
			glass.mesh = cyl
			glass.position.y = 0.14
			root.add_child(glass)
	else:
		# Rollable Artist-Sculpted KayKit Wooden Tavern Keg Barrel!
		var keg_path := KAYKIT_PROPS + "barrel_large_decorated.glb"
		var keg_packed := load(keg_path) as PackedScene if ResourceLoader.exists(keg_path) else null
		if keg_packed != null:
			var keg_inst := keg_packed.instantiate() as Node3D
			keg_inst.scale = Vector3(0.58, 0.58, 0.58)
			_apply_pixel_prop_style(keg_inst)
			root.add_child(keg_inst)
		else:
			var keg := MeshInstance3D.new()
			var kcyl := CylinderMesh.new()
			kcyl.top_radius = 0.36
			kcyl.bottom_radius = 0.36
			kcyl.height = 0.76
			keg.mesh = kcyl
			keg.position.y = 0.38
			root.add_child(keg)
	add_child(root)
	_toy_nodes[toy_id] = root
	return root


func apply_toys_sync(toys_list: Array) -> void:
	for item in toys_list:
		if not (item is Dictionary):
			continue
		var tid := int(item.get("toy_id", 0))
		var kind := str(item.get("kind", "craft_mug"))
		var node := _ensure_toy_node(tid, kind)
		node.position = Vector3(float(item.get("x", 0.0)), float(item.get("y", 0.0)), float(item.get("z", 0.0)))


func apply_dj_state(dj: Dictionary) -> void:
	_dj_track_idx = int(dj.get("track_idx", _dj_track_idx)) % DJ_TRACKS.size()
	_dj_track_name = str(dj.get("track_name", DJ_TRACKS[_dj_track_idx]["name"]))
	var hex := str(dj.get("mood_color", ""))
	_dj_mood_color = Color(hex) if not hex.is_empty() else DJ_TRACKS[_dj_track_idx]["color"]
	if _gather_mat != null:
		_gather_mat.albedo_color = Color(_dj_mood_color.r, _dj_mood_color.g, _dj_mood_color.b, 0.56)
		_gather_mat.emission = _dj_mood_color
	TavernAudioBus.play_bgm(_dj_track_idx)
	dj_mood_changed.emit(_dj_track_name, _dj_mood_color)


func cycle_dj_mood() -> void:
	if NetworkManager.is_authed:
		NetworkManager.send_lobby_action("dj_cycle")
		return
	_dj_track_idx = (_dj_track_idx + 1) % DJ_TRACKS.size()
	var t: Dictionary = DJ_TRACKS[_dj_track_idx]
	apply_dj_state({"track_idx": _dj_track_idx, "track_name": t["name"], "mood_color": (t["color"] as Color).to_html()})
	if local_actor != null:
		local_actor.trigger_wave_and_chat("DJ 切歌: %s 🎵" % _dj_track_name)


func apply_vote_state(vote: Dictionary) -> void:
	var ready: Array = vote.get("ready_slots", [])
	var cd := float(vote.get("countdown_secs", 0.0))
	if cd > 0.05:
		vote_status_changed.emit("集结完成 · %0.1fs 后开局!" % cd)
	elif not ready.is_empty():
		vote_status_changed.emit("中央集结区 %d / %d" % [ready.size(), actors.size()])
	else:
		vote_status_changed.emit("踏入中央光圈投票开局")


func _step_offline_toys(delta: float) -> void:
	if NetworkManager.is_authed:
		return
	for t in _offline_toys:
		if local_actor != null and t["kind"] == "keg_barrel":
			var dx: float = float(t["x"]) - local_actor.position.x
			var dz: float = float(t["z"]) - local_actor.position.z
			var d := Vector2(dx, dz).length()
			if d < 0.78 and d > 0.01:
				t["vx"] = (dx / d) * 6.2
				t["vz"] = (dz / d) * 6.2
				TavernAudioBus.play_sfx("bonk", 0.10)
				vfx_mgr.spawn_party_burst(Vector3(t["x"], 0.2, t["z"]), AppConstants.UI_ACCENT_AMBER, true)

		var spd := Vector2(float(t["vx"]), float(t["vz"])).length() + absf(float(t["vy"]))
		if spd > 0.04 or float(t["y"]) > 0.01:
			t["x"] = clampf(float(t["x"]) + float(t["vx"]) * delta, WALK_MIN.x, WALK_MAX.x)
			t["z"] = clampf(float(t["z"]) + float(t["vz"]) * delta, WALK_MIN.y, WALK_MAX.y)
			if float(t["y"]) > 0.0 or float(t["vy"]) != 0.0:
				t["vy"] = float(t["vy"]) - 11.0 * delta
				t["y"] = float(t["y"]) + float(t["vy"]) * delta
				if float(t["y"]) <= 0.0:
					t["y"] = 0.0
					t["vy"] = absf(float(t["vy"])) * 0.42 if absf(float(t["vy"])) > 1.2 else 0.0
			var damp := exp(-3.2 * delta)
			t["vx"] = float(t["vx"]) * damp
			t["vz"] = float(t["vz"]) * damp
			if t["kind"] == "craft_mug" and float(t["y"]) > 0.15:
				for a in actors:
					if not a.is_local and Vector2(a.position.x - float(t["x"]), a.position.z - float(t["z"])).length() < 0.68:
						a.trigger_hit_flash(0.18)
						TavernAudioBus.play_sfx("bonk", 0.12)
						vfx_mgr.spawn_party_burst(a.global_position, AppConstants.UI_ACCENT_AMBER, false)
						actor_chat_requested.emit(a, "哎哟！谁扔的精酿🍺")
						t["vx"] = -float(t["vx"]) * 0.3
						t["vz"] = -float(t["vz"]) * 0.3
		var node: Node3D = _toy_nodes.get(int(t["toy_id"]), null)
		if node != null:
			node.position = Vector3(float(t["x"]), float(t["y"]), float(t["z"]))


func _setup_vfx_and_actors(player_list: Array) -> void:
	vfx_mgr = ModernVfxManager.new()
	vfx_mgr.name = "ModernVfxManager"
	add_child(vfx_mgr)
	vfx_mgr.setup(light_pool)

	_actors_root = Node3D.new()
	_actors_root.name = "Players10"
	add_child(_actors_root)

	rebuild_actors(player_list)


func rebuild_actors(player_list: Array, server_positions: Dictionary = {}) -> void:
	if _actors_root == null:
		return
	for c in _actors_root.get_children():
		c.queue_free()
	actors.clear()
	actors_by_slot.clear()
	local_actor = null

	for i in range(player_list.size()):
		var profile: PlayerProfile = player_list[i]
		var actor := ModernCharacterActor.new()
		actor.name = "Player_%02d" % profile.slot
		var spawn: Vector3
		if server_positions.has(profile.slot):
			spawn = server_positions[profile.slot]
		else:
			var angle := (float(i) / maxf(1.0, float(player_list.size()))) * TAU
			var radius := 0.0 if i == 0 else randf_range(2.2, 4.4)
			spawn = Vector3(cos(angle) * radius, 0.0, 0.75 + sin(angle) * radius * 0.55)
		spawn.x = clampf(spawn.x, WALK_MIN.x, WALK_MAX.x)
		spawn.z = clampf(spawn.z, WALK_MIN.y, WALK_MAX.y)

		_actors_root.add_child(actor)
		actor.configure(profile, spawn)
		actor.request_chat_bubble.connect(_on_actor_chat)
		actor.request_party_burst.connect(_on_actor_burst)
		actors.append(actor)
		actors_by_slot[profile.slot] = actor
		if profile.is_local:
			local_actor = actor

	actors_roster_rebuilt.emit(actors)


func apply_binary_world_snapshot(players_data: Array) -> void:
	for p in players_data:
		var sl := int(p["slot"])
		var actor: ModernCharacterActor = actors_by_slot.get(sl, null)
		if actor == null:
			continue
		if actor.is_local:
			if bool(p["hit_flash"]):
				actor.trigger_hit_flash(0.14)
			continue
		actor.apply_network_state(
			p["pos"],
			int(p["facing_dir"]),
			int(p["anim_state"]),
			int(p["held_item_id"]),
			bool(p["hit_flash"])
		)


func show_slot_chat(slot: int, text: String) -> void:
	var actor: ModernCharacterActor = actors_by_slot.get(slot, null)
	if actor != null:
		actor_chat_requested.emit(actor, text)
		actor.wave_timer = 0.55
		vfx_mgr.spawn_party_burst(actor.global_position, actor.primary_color, false)


func _on_actor_chat(actor: ModernCharacterActor, text: String) -> void:
	actor_chat_requested.emit(actor, text)


func _on_actor_burst(actor: ModernCharacterActor, is_dash: bool) -> void:
	vfx_mgr.spawn_party_burst(actor.global_position, actor.primary_color, is_dash)
	if actor.is_local and not is_dash:
		GlobalPresentationBus.add_trauma(0.24)
		GlobalPresentationBus.trigger_hit_stop(0.04)


func _on_quality_changed(_tier: int) -> void:
	if world_env != null:
		QualityManager.apply_to_environment(world_env.environment, cam_attrs)
	if light_pool != null:
		light_pool.set_budget(QualityManager.get_dynamic_light_budget())


func _unhandled_input(event: InputEvent) -> void:
	if local_actor == null or input_blocked:
		return
	if event.is_action_pressed("dash"):
		local_actor.trigger_dash()
		GlobalPresentationBus.add_trauma(0.14)
		if NetworkManager.is_authed:
			NetworkManager.send_lobby_action("dash", local_actor.position.x, local_actor.position.z)
	elif event.is_action_pressed("interact"):
		trigger_context_interact()
	elif event.is_action_pressed("emote"):
		if NetworkManager.is_authed:
			NetworkManager.send_chat("干杯！今晚酒馆见！")
		else:
			local_actor.trigger_wave_and_chat("干杯！今晚酒馆见！")
	elif event is InputEventKey and event.pressed and not event.echo:
		match (event as InputEventKey).keycode:
			KEY_1:
				local_actor.trigger_emote("Cheer", 2.0, "干杯！冒险者们晚上好！")
			KEY_2:
				local_actor.trigger_emote("Interact", 2.0, "嘿！来打一局派对小游戏！")
			KEY_3:
				local_actor.trigger_emote("Action", 2.0, "看我职业招牌动作！")
			KEY_4:
				local_actor.trigger_emote("Jump", 1.8, "原地起飞！")
			KEY_5:
				local_actor.trigger_emote("Sit", 4.0, "坐下来歇会儿喝一杯~")
			KEY_6:
				local_actor.trigger_emote("Throw", 1.4, "接招！")


func trigger_context_interact() -> String:
	if local_actor == null:
		return ""
	# 1. DJ Booth -> cycle BGM track + tavern mood lighting!
	if local_actor.position.distance_to(Vector3(-6.2, 0.0, -2.2)) < 2.4:
		cycle_dj_mood()
		TavernAudioBus.play_sfx("cheer", 0.06)
		return "dj"
	# 2. Central Craft Bar Counter -> serve frothy craft ale & toast!
	if absf(local_actor.position.x) < 3.1 and local_actor.position.z < -1.35:
		var brews: Array[String] = ["来一杯蜂蜜琥珀IPA！干杯！", "冰镇黑啤泡沫拉满！", "老板，给全场再来一轮！"]
		local_actor.trigger_emote("Cheer", 2.0, brews[randi() % brews.size()])
		vfx_mgr.spawn_party_burst(local_actor.global_position + Vector3(0.0, 0.4, 0.0), AppConstants.UI_ACCENT_AMBER, false)
		return "bar_toast"
	# 3. Left / Right Candlelit Leather Booths -> sit & chill!
	if absf(local_actor.position.x) > 4.6 and local_actor.position.z > -1.3 and local_actor.position.z < 2.2:
		local_actor.trigger_emote("Sit", 5.0, "卡座烛光好暖和，歇会儿~")
		TavernAudioBus.play_sfx("step", 0.08)
		return "booth_sit"
	# 4. Open Tavern Floor -> throw Craft Beer Mug!
	local_actor.trigger_emote("Throw", 0.75)
	local_actor.trigger_hit_flash(0.14)
	vfx_mgr.spawn_party_burst(local_actor.global_position, local_actor.primary_color, false)
	GlobalPresentationBus.add_trauma(0.24)
	GlobalPresentationBus.trigger_hit_stop(0.038)
	var aim_x := local_actor.position.x + (-3.2 if local_actor.facing_left else 3.2)
	if NetworkManager.is_authed:
		NetworkManager.send_lobby_action("throw_mug", aim_x, local_actor.position.z)
	else:
		for t in _offline_toys:
			if t["kind"] == "craft_mug":
				t["x"] = local_actor.position.x
				t["y"] = 0.85
				t["z"] = local_actor.position.z
				t["vx"] = (-7.8 if local_actor.facing_left else 7.8)
				t["vy"] = 3.2
				t["vz"] = randf_range(-1.2, 1.2)
				break
	return "throw_mug"


func _update_spatial_prompts_and_vote_pads(delta: float, move_in: Vector2) -> void:
	if local_actor == null:
		return
	if move_in.length_squared() > 0.01:
		_vote_armed = true

	# Check 3 glowing spatial walk-in game vote pads!
	var hovered_pad: Dictionary = {}
	for pad in _vote_pads:
		var pp: Vector3 = pad["pos"]
		var d := Vector2(local_actor.position.x - pp.x, local_actor.position.z - pp.z).length()
		var pmat: StandardMaterial3D = pad["mat"]
		if d < 0.88:
			hovered_pad = pad
			pmat.emission_energy_multiplier = 2.6 + 0.6 * sin(_elapsed * 10.0)
		else:
			pmat.emission_energy_multiplier = 1.25 + 0.25 * sin(_elapsed * 3.0)

	var prompt := ""
	if not hovered_pad.is_empty():
		var pid: String = str(hovered_pad["id"])
		var plbl: String = str(hovered_pad["label"])
		if _vote_armed:
			if _active_vote_id != pid:
				_active_vote_id = pid
				_vote_charge = 0.0
				_vote_last_sec = 3
			_vote_charge += delta
			var rem := maxf(0.0, 2.5 - _vote_charge)
			var rem_i := int(ceilf(rem))
			if rem_i != _vote_last_sec and rem_i > 0:
				_vote_last_sec = rem_i
				TavernAudioBus.play_sfx("tick", 0.03)
			prompt = "已踏入【%s】集结光圈 · %.1fs 后自动开局!" % [plbl, rem]
			if _vote_charge >= 2.5:
				_vote_charge = 0.0
				_vote_armed = false
				TavernAudioBus.play_sfx("go", 0.02)
				request_launch_minigame.emit(pid)
		else:
			prompt = "【%s】光圈 · 移动站稳即可 2.5s 快速开局" % plbl
	else:
		_active_vote_id = ""
		_vote_charge = 0.0
		if local_actor.position.distance_to(Vector3(-6.2, 0.0, -2.2)) < 2.4:
			prompt = "[E] DJ 台 · 切换酒馆 BGM 与灯光氛围"
		elif absf(local_actor.position.x) < 3.1 and local_actor.position.z < -1.35:
			prompt = "[E] 精酿吧台 · 满上一杯冰镇麦酒干杯"
		elif absf(local_actor.position.x) > 4.6 and local_actor.position.z > -1.3 and local_actor.position.z < 2.2:
			prompt = "[E] 烛光卡座 · 坐下歇息聊天"

	if prompt != _last_prompt:
		_last_prompt = prompt
		spatial_prompt_changed.emit(prompt)


func _process(delta: float) -> void:
	_elapsed += delta
	if GlobalPresentationBus.is_hit_stopped():
		_update_camera(delta)
		return

	# Local player movement input (WASD / Arrows / Gamepad Left Stick / Click-to-Move!)
	var move_in := Vector2.ZERO
	if not input_blocked:
		move_in = Input.get_vector("move_left", "move_right", "move_up", "move_down")
		if move_in.length_squared() > 0.04:
			_has_click_target = false
			if _click_marker != null:
				_click_marker.visible = false
		elif _has_click_target and local_actor != null:
			var to_c := Vector2(_click_target.x - local_actor.position.x, _click_target.z - local_actor.position.z)
			if to_c.length() < 0.28:
				_has_click_target = false
				if _click_marker != null:
					_click_marker.visible = false
			else:
				move_in = to_c.normalized()
				if _click_marker != null:
					var s := 1.0 + 0.14 * sin(_elapsed * 9.0)
					_click_marker.scale = Vector3(s, 0.16, s)

	for actor in actors:
		actor.step_simulation(delta, move_in if actor.is_local else Vector2.ZERO, WALK_MIN, WALK_MAX)

	# 20Hz compact binary local position upload to Dedicated Server when authenticated
	if NetworkManager.is_authed and local_actor != null:
		_net_send_accum += delta
		if _net_send_accum >= 0.05:
			_net_send_accum = 0.0
			NetworkManager.send_player_input(
				Vector3(local_actor.position.x, local_actor.hop_y, local_actor.position.z),
				local_actor.get_facing_dir(),
				local_actor.get_network_anim_state(),
				local_actor.held_item_id
			)

	_step_offline_toys(delta)
	_update_spatial_prompts_and_vote_pads(delta, move_in)

	# Living Tavern Night Lighting: 3 swaying brass chandeliers + crackling bar hearth + flickering table candles!
	var sway_l := sin(_elapsed * 1.45)
	var sway_c := sin(_elapsed * 1.25 + 1.1)
	var sway_r := sin(_elapsed * 1.32 + 2.2)
	if _sway_lantern_l != null:
		_sway_lantern_l.rotation_degrees = Vector3(cos(_elapsed * 0.9) * 3.5, 0.0, sway_l * 7.8)
	if _sway_lantern_c != null:
		_sway_lantern_c.rotation_degrees = Vector3(cos(_elapsed * 0.8 + 0.7) * 3.0, 0.0, sway_c * 6.5)
	if _sway_lantern_r != null:
		_sway_lantern_r.rotation_degrees = Vector3(cos(_elapsed * 0.85 + 1.4) * 3.5, 0.0, sway_r * 7.8)

	var flame_wave := sin(_elapsed * 8.7) * 0.55 + sin(_elapsed * 17.3) * 0.30 + cos(_elapsed * 29.1) * 0.18
	if _hearth_orb != null:
		_hearth_orb.scale = Vector3(1.0 + flame_wave * 0.13, 1.0 + flame_wave * 0.24, 1.0 + flame_wave * 0.13)
		_hearth_mat.emission_energy_multiplier = 3.4 + flame_wave * 1.15

	for ci in range(_candle_flames.size()):
		var cf := _candle_flames[ci]
		var w := sin(_elapsed * (9.5 + ci * 1.3) + ci * 1.7) * 0.18
		cf.scale = Vector3(1.0 + w * 0.4, 1.0 + w, 1.0 + w * 0.4)

	if light_pool != null:
		# Slot 1: Fiery flickering center bar hearth light (rich midnight firelight pools without washout!)
		var hearth_pos := Vector3(sin(_elapsed * 11.0) * 0.16, 2.05 + cos(_elapsed * 14.0) * 0.08, -2.55)
		light_pool.set_ambient_pulse("bar_hearth", hearth_pos, Color("#FF741C"), 3.2 + flame_wave * 1.1, 9.6, 0)

		# Slot 2, 3 & 4: Three warm honey-gold swaying lantern pools dancing gently across the oak planks!
		var lp_l := Vector3(-4.2 + sway_l * 0.85, 2.95, 0.35 + cos(_elapsed * 0.9) * 0.35)
		var lp_c := Vector3( 0.0 + sway_c * 0.65, 3.15, 0.85 + cos(_elapsed * 0.8 + 0.7) * 0.28)
		var lp_r := Vector3( 4.2 + sway_r * 0.85, 2.95, 0.35 + cos(_elapsed * 0.85 + 1.4) * 0.35)
		light_pool.set_ambient_pulse("lantern_l", lp_l, Color("#FFA838"), 2.1 + sin(_elapsed * 5.2) * 0.38, 8.2, 0)
		light_pool.set_ambient_pulse("lantern_c", lp_c, Color("#FFB84D"), 1.9 + cos(_elapsed * 4.4 + 0.6) * 0.32, 8.2, 0)
		light_pool.set_ambient_pulse("lantern_r", lp_r, Color("#FFA838"), 2.1 + cos(_elapsed * 4.8 + 1.1) * 0.38, 8.2, 0)

		# Slot 5: Subtle cool twilight / DJ stage accent glow contrasting the warm golden wood!
		light_pool.set_ambient_pulse("dj_booth", Vector3(-6.2, 2.1, -2.2), _dj_mood_color, 1.45 + 0.35 * sin(_elapsed * 3.8), 6.8, 0)

	# Pulse central floor gathering pad
	if _gather_mat != null:
		_gather_mat.emission_energy_multiplier = 1.45 + 0.30 * sin(_elapsed * 3.0)

	_update_camera(delta)


func _update_camera(delta: float) -> void:
	if camera == null:
		return
	var follow_x := local_actor.position.x * 0.32 if local_actor != null else 0.0
	var follow_z := local_actor.position.z * 0.22 if local_actor != null else 0.0
	var target_pos := Vector3(follow_x, _base_cam_pos.y, _base_cam_pos.z + follow_z)
	var k := 1.0 - exp(-5.0 * delta)
	camera.position = camera.position.lerp(target_pos, k)

	var shake := GlobalPresentationBus.sample_camera_shake_offset()
	camera.h_offset = shake.x
	camera.v_offset = shake.y


func on_cleanup() -> void:
	if QualityManager.quality_changed.is_connected(_on_quality_changed):
		QualityManager.quality_changed.disconnect(_on_quality_changed)
	if PlayerRegistry.roster_changed.is_connected(_refresh_leaderboard_board):
		PlayerRegistry.roster_changed.disconnect(_refresh_leaderboard_board)
