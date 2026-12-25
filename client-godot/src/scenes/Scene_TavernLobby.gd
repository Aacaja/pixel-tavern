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

var actors: Array[ModernCharacterActor] = []
var actors_by_slot: Dictionary = {} # slot (int) -> ModernCharacterActor
var _actors_root: Node3D = null
var local_actor: ModernCharacterActor = null
var _gather_ring: MeshInstance3D = null
var _gather_mat: StandardMaterial3D = null
var _elapsed: float = 0.0
var _net_send_accum: float = 0.0
var _base_cam_pos: Vector3 = Vector3(0.0, 7.6, 12.2)
var input_blocked: bool = false

signal actor_chat_requested(actor: ModernCharacterActor, text: String)
signal actors_roster_rebuilt(actors: Array[ModernCharacterActor])


func get_scene_id() -> String:
	return "scene_tavern_lobby"


func get_display_name() -> String:
	return "Modern Pixel Tavern Lobby"


func on_load(player_list: Array, _match_config: Dictionary = {}) -> void:
	_setup_environment_and_camera()
	_setup_lighting_and_reflections()
	_load_dual_uv_glb_world()
	_build_central_gathering_pad()
	_setup_vfx_and_actors(player_list)
	QualityManager.quality_changed.connect(_on_quality_changed)
	_on_quality_changed(QualityManager.current_tier)


func _setup_environment_and_camera() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#0D111A")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#344058")
	env.ambient_light_energy = 0.45

	# Section 3.6: ACES Filmic + High-Threshold Selective HDR Bloom (1.25) + Crisp Color Grading
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.05
	env.tonemap_white = 4.2
	env.glow_enabled = true
	env.glow_hdr_threshold = 1.25
	env.glow_intensity = 0.45
	env.glow_bloom = 0.08
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SOFTLIGHT
	env.adjustment_enabled = true
	env.adjustment_contrast = 1.06
	env.adjustment_saturation = 1.05

	# Subtle atmospheric depth haze separating far urban rainy windows (Layer 4)
	env.fog_enabled = true
	env.fog_mode = Environment.FOG_MODE_DEPTH
	env.fog_light_color = Color("#182235")
	env.fog_depth_begin = 16.5
	env.fog_depth_end = 36.0
	env.fog_density = 0.26

	world_env = WorldEnvironment.new()
	world_env.name = "ModernHD2DEnvironment"
	world_env.environment = env
	add_child(world_env)

	# Section 3.2 & 3.6: Real Physical Depth of Field focused on Play Plane (~13.9m from camera)
	cam_attrs = CameraAttributesPractical.new()
	cam_attrs.dof_blur_near_enabled = true
	cam_attrs.dof_blur_near_distance = 9.2
	cam_attrs.dof_blur_near_transition = 2.8
	cam_attrs.dof_blur_far_enabled = true
	cam_attrs.dof_blur_far_distance = 18.0
	cam_attrs.dof_blur_far_transition = 6.5
	cam_attrs.dof_blur_amount = 0.08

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
	# Section 5.2: Strictly ONE shadow-casting main directional light (warm 3200K indoor key)
	dir_light = DirectionalLight3D.new()
	dir_light.name = "MainKeyDirectionalLight"
	dir_light.light_color = Color("#FFE4C0")
	dir_light.light_energy = 1.15
	dir_light.shadow_enabled = true
	dir_light.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	dir_light.directional_shadow_max_distance = 30.0
	dir_light.shadow_bias = 0.04
	dir_light.shadow_normal_bias = 1.2
	dir_light.shadow_blur = 1.5
	dir_light.rotation_degrees = Vector3(-52.0, -24.0, 0.0)
	add_child(dir_light)

	# Baked once cubemap reflection probe -> realistic reflections on polished terrazzo & steel at 0 runtime cost!
	reflection_probe = ReflectionProbe.new()
	reflection_probe.name = "TavernReflectionProbe"
	reflection_probe.position = Vector3(0.0, 2.2, -0.5)
	reflection_probe.size = Vector3(22.0, 7.0, 14.0)
	reflection_probe.update_mode = ReflectionProbe.UPDATE_ONCE
	reflection_probe.intensity = 0.72
	reflection_probe.interior = true
	reflection_probe.ambient_mode = ReflectionProbe.AMBIENT_ENVIRONMENT
	add_child(reflection_probe)

	# Hard-capped 4-slot dynamic light pool (NEVER exceeds hard ceiling of 6!)
	light_pool = LightPool.new()
	light_pool.name = "DynamicLightPool"
	add_child(light_pool)
	light_pool.setup(QualityManager.get_dynamic_light_budget())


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
	# Section 7.2: Spatial Glowing Floor Matchmaking Gathering Zone on Play Plane
	var torus := TorusMesh.new()
	torus.inner_radius = 2.15
	torus.outer_radius = 2.30
	torus.rings = 48
	torus.ring_segments = 8

	_gather_mat = StandardMaterial3D.new()
	_gather_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_gather_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_gather_mat.albedo_color = Color(0.18, 0.77, 0.71, 0.62)
	_gather_mat.emission_enabled = true
	_gather_mat.emission = AppConstants.UI_ACCENT_CYAN
	_gather_mat.emission_energy_multiplier = 1.65

	_gather_ring = MeshInstance3D.new()
	_gather_ring.name = "CentralGatheringPad"
	_gather_ring.mesh = torus
	_gather_ring.material_override = _gather_mat
	_gather_ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_gather_ring.position = Vector3(0.0, 0.02, 0.75)
	_gather_ring.scale = Vector3(1.0, 0.14, 1.0)
	add_child(_gather_ring)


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
		local_actor.trigger_hit_flash(0.14)
		vfx_mgr.spawn_party_burst(local_actor.global_position, local_actor.primary_color, false)
		GlobalPresentationBus.add_trauma(0.30)
		GlobalPresentationBus.trigger_hit_stop(0.045)
		if NetworkManager.is_authed:
			var aim_x := local_actor.position.x + (-2.5 if local_actor.facing_left else 2.5)
			NetworkManager.send_lobby_action("throw_mug", aim_x, local_actor.position.z)
	elif event.is_action_pressed("emote"):
		if NetworkManager.is_authed:
			NetworkManager.send_chat("现代写实 HD-2D · 60 FPS 拉满！")
		else:
			local_actor.trigger_wave_and_chat("现代写实 HD-2D · 60 FPS 拉满！")


func _process(delta: float) -> void:
	_elapsed += delta
	if GlobalPresentationBus.is_hit_stopped():
		_update_camera(delta)
		return

	# Local player movement input (WASD / Arrows)
	var move_in := Vector2.ZERO
	if not input_blocked:
		if Input.is_action_pressed("move_left"):
			move_in.x -= 1.0
		if Input.is_action_pressed("move_right"):
			move_in.x += 1.0
		if Input.is_action_pressed("move_up"):
			move_in.y -= 1.0
		if Input.is_action_pressed("move_down"):
			move_in.y += 1.0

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

	# Subtle priority-0 dynamic TV wall shimmer & DJ neon pulse inside LightPool (evicted immediately by VFX!)
	if light_pool != null:
		var tv_energy := 1.15 + sin(_elapsed * 7.5) * 0.20 + cos(_elapsed * 13.0) * 0.12
		light_pool.set_ambient_pulse("tv_wall", Vector3(5.8, 2.3, -4.6), Color("#2EC4B6"), tv_energy, 5.2, 0)
		var dj_hue := fposmod(_elapsed * 0.08, 1.0)
		light_pool.set_ambient_pulse("dj_booth", Vector3(-6.2, 1.8, -3.1), Color.from_hsv(dj_hue, 0.72, 1.0), 1.05, 4.8, 0)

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
