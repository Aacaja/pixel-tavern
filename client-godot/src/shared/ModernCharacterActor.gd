class_name ModernCharacterActor
extends Node3D
## Modern Realistic HD-2D 2D-in-3D Character Actor (Spec Sections 3.1, 3.4, 5.2).
## - Uses ONE shared ShaderMaterial + shared Texture Atlas + per-instance uniforms (batching intact!).
## - Bottom-center anchor (0.5, 0) + 1/cos(28°) vertical perspective squash compensation.
## - 60 FPS smooth physics/dash/squash contrasted with crisp 8-12 FPS stepped pixel animations.
## - Switches cleanly between Alpha-Cutout real shadows (High/Med) and Blob floor shadow (Performance).

const SPRITE_SHADER_PATH := "res://shaders/hd2d_lit_sprite.gdshader"
const ATLAS_PATH := "res://assets/textures/characters/modern_char_atlas.png"
const MASK_PATH := "res://assets/textures/characters/modern_char_mask.png"

const ATLAS_COLS: int = 6
const ATLAS_ROWS: int = 4

# Shared static GPU resources across ALL 10 players (zero duplicate materials/meshes!)
static var _shared_mat: ShaderMaterial = null
static var _shared_quad: QuadMesh = null
static var _shared_blob_mesh: PlaneMesh = null
static var _shared_ring_mesh: TorusMesh = null

var slot: int = 0
var display_name: String = ""
var primary_color: Color = Color.WHITE
var accent_color: Color = Color.WHITE
var outfit_style: int = 0
var is_local: bool = false
var is_ai: bool = true
var is_remote_net: bool = false
var is_mvp: bool = false
var held_item_id: int = 0

var _net_target_pos: Vector3 = Vector3.ZERO
var _net_anim_state: int = 0

var velocity: Vector3 = Vector3.ZERO
var facing_left: bool = false
var dash_timer: float = 0.0
var dash_cooldown: float = 0.0
var wave_timer: float = 0.0
var hit_flash_timer: float = 0.0
var hop_y: float = 0.0
var hop_vy: float = 0.0
var squash: Vector2 = Vector2.ONE
var anim_clock: float = 0.0
var current_col: int = 0

# AI wandering parameters for Phase 1 10-player stress test
var _ai_target: Vector3 = Vector3.ZERO
var _ai_pause_timer: float = 0.0
var _ai_chat_timer: float = 1.5
var _ai_dash_timer: float = 3.0

var _sprite_mesh: MeshInstance3D
var _blob_shadow: MeshInstance3D
var _floor_ring: MeshInstance3D
var _ring_mat: StandardMaterial3D

signal request_chat_bubble(actor: ModernCharacterActor, text: String)
signal request_party_burst(actor: ModernCharacterActor, is_dash: bool)


static func _ensure_shared_gpu_resources() -> void:
	if _shared_mat == null:
		_shared_mat = ShaderMaterial.new()
		_shared_mat.shader = load(SPRITE_SHADER_PATH) as Shader
		_shared_mat.set_shader_parameter("atlas_tex", load(ATLAS_PATH))
		_shared_mat.set_shader_parameter("mask_tex", load(MASK_PATH))
		_shared_mat.set_shader_parameter("normal_up_tilt", 0.42)

	if _shared_quad == null:
		_shared_quad = QuadMesh.new()
		# Strict 32 px/m width & perspective-compensated height (1 / cos(28°))
		_shared_quad.size = Vector2(
			AppConstants.CHAR_WORLD_W,
			AppConstants.CHAR_WORLD_H * AppConstants.PERSPECTIVE_HEIGHT_COMP
		)

	if _shared_blob_mesh == null:
		_shared_blob_mesh = PlaneMesh.new()
		_shared_blob_mesh.size = Vector2(0.95, 0.58)

	if _shared_ring_mesh == null:
		_shared_ring_mesh = TorusMesh.new()
		_shared_ring_mesh.inner_radius = 0.42
		_shared_ring_mesh.outer_radius = 0.48
		_shared_ring_mesh.rings = 24
		_shared_ring_mesh.ring_segments = 6


func configure(profile: PlayerProfile, spawn_pos: Vector3) -> void:
	_ensure_shared_gpu_resources()
	slot = profile.slot
	display_name = profile.display_name
	primary_color = profile.primary_color
	accent_color = profile.accent_color
	outfit_style = profile.outfit_style % ATLAS_ROWS
	is_local = profile.is_local
	is_ai = profile.is_ai
	is_remote_net = (not profile.is_local) and (not profile.is_ai)
	is_mvp = profile.is_mvp
	position = spawn_pos
	_net_target_pos = spawn_pos
	_ai_target = spawn_pos
	_ai_chat_timer = randf_range(1.2, 5.5)
	_ai_dash_timer = randf_range(2.5, 6.5)

	_build_visuals()
	_apply_quality_shadows(QualityManager.use_realtime_sprite_shadows())
	if not QualityManager.quality_changed.is_connected(_on_quality_changed):
		QualityManager.quality_changed.connect(_on_quality_changed)


func _build_visuals() -> void:
	# 1. Main HD-2D Real-Time Lit Sprite Billboard (bottom-center anchored at y = 0!)
	_sprite_mesh = MeshInstance3D.new()
	_sprite_mesh.name = "LitSprite"
	_sprite_mesh.mesh = _shared_quad
	_sprite_mesh.material_override = _shared_mat
	_sprite_mesh.position.y = _shared_quad.size.y * 0.5
	_sprite_mesh.set_instance_shader_parameter("primary_color", primary_color)
	_sprite_mesh.set_instance_shader_parameter("accent_color", accent_color)
	_sprite_mesh.set_instance_shader_parameter("flip_x", 0.0)
	_sprite_mesh.set_instance_shader_parameter("hit_flash", 0.0)
	_update_frame_rect(0)
	add_child(_sprite_mesh)

	# 2. Lightweight Contact Blob Shadow (subtle grounding on High/Med, primary shadow on Performance tier)
	_blob_shadow = MeshInstance3D.new()
	_blob_shadow.name = "BlobShadow"
	_blob_shadow.mesh = _shared_blob_mesh
	_blob_shadow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_blob_shadow.position.y = 0.015
	var blob_mat := StandardMaterial3D.new()
	blob_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	blob_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	blob_mat.albedo_color = Color(0.03, 0.04, 0.07, 0.36)
	blob_mat.no_depth_test = false
	_blob_shadow.material_override = blob_mat
	add_child(_blob_shadow)

	# 3. Thin Modern 10-Player Readability Floor Ring (Section 3.5 & 3.7)
	_floor_ring = MeshInstance3D.new()
	_floor_ring.name = "PlayerColorRing"
	_floor_ring.mesh = _shared_ring_mesh
	_floor_ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_floor_ring.position.y = 0.022
	_floor_ring.scale = Vector3(1.0, 0.15, 1.0)
	_ring_mat = StandardMaterial3D.new()
	_ring_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_ring_mat.albedo_color = Color(primary_color.r, primary_color.g, primary_color.b, 0.72 if is_local else 0.48)
	_ring_mat.emission_enabled = true
	_ring_mat.emission = primary_color
	_ring_mat.emission_energy_multiplier = 1.35 if is_local else 0.85
	_floor_ring.material_override = _ring_mat
	add_child(_floor_ring)


func _on_quality_changed(_tier: int) -> void:
	_apply_quality_shadows(QualityManager.use_realtime_sprite_shadows())


func _apply_quality_shadows(realtime: bool) -> void:
	if _sprite_mesh != null:
		_sprite_mesh.cast_shadow = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if realtime
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)
	if _blob_shadow != null and _blob_shadow.material_override is StandardMaterial3D:
		var m := _blob_shadow.material_override as StandardMaterial3D
		m.albedo_color.a = 0.24 if realtime else 0.56


func trigger_dash() -> void:
	if dash_cooldown > 0.0:
		return
	dash_timer = 0.19
	dash_cooldown = 0.65
	squash = Vector2(1.26, 0.80)
	hit_flash_timer = 0.08
	hop_vy = 2.6
	request_party_burst.emit(self, true)


func trigger_wave_and_chat(msg: String = "") -> void:
	wave_timer = 0.72
	hop_vy = 3.2
	squash = Vector2(0.86, 1.20)
	var line := msg
	if line.is_empty():
		var phrases: Array[String] = [
			"开一把霓虹炸弹！", "这波精酿拉满 🍺", "60帧丝滑起飞", "快来中央集结区！",
			"谁把灯关了？！", "看我蛇皮走位", "DJ 切首炸的！", "MVP 稳了",
			"别传给我！！", "10人满员太热闹了",
		]
		line = phrases[randi() % phrases.size()]
	request_chat_bubble.emit(self, line)
	request_party_burst.emit(self, false)


func trigger_hit_flash(duration: float = 0.14) -> void:
	hit_flash_timer = maxf(hit_flash_timer, duration)
	squash = Vector2(1.30, 0.75)


func apply_network_state(target_pos: Vector3, facing_dir: int, anim_state: int, item_id: int, hit_flash: bool) -> void:
	_net_target_pos = target_pos
	facing_left = (facing_dir == 2 or facing_dir == 5 or facing_dir == 6)
	_net_anim_state = anim_state
	held_item_id = item_id
	if hit_flash and hit_flash_timer <= 0.02:
		trigger_hit_flash(0.14)


func get_network_anim_state() -> int:
	if wave_timer > 0.0:
		return 5
	if dash_timer > 0.0:
		return 2
	if Vector2(velocity.x, velocity.z).length() > 0.35:
		return 1
	return 0


func get_facing_dir() -> int:
	return 2 if facing_left else 3


func step_simulation(delta: float, input_dir: Vector2, bounds_min: Vector2, bounds_max: Vector2) -> void:
	if dash_cooldown > 0.0:
		dash_cooldown = maxf(0.0, dash_cooldown - delta)
	if dash_timer > 0.0:
		dash_timer = maxf(0.0, dash_timer - delta)
	if wave_timer > 0.0:
		wave_timer = maxf(0.0, wave_timer - delta)

	if is_remote_net:
		# Smooth 60 FPS spring interpolation absorbs 150-200ms WAN jitter cleanly without rubber-banding!
		var diff := _net_target_pos - position
		var dist := Vector2(diff.x, diff.z).length()
		if dist > 4.2:
			position = _net_target_pos
			velocity = Vector3.ZERO
		else:
			var k := 1.0 - exp(-15.0 * delta)
			var prev := position
			position.x = lerpf(position.x, _net_target_pos.x, k)
			position.z = lerpf(position.z, _net_target_pos.z, k)
			hop_y = lerpf(hop_y, _net_target_pos.y, k)
			velocity = (position - prev) / maxf(0.001, delta)
		var sk_net := 1.0 - exp(-13.0 * delta)
		squash = squash.lerp(Vector2.ONE, sk_net)
		var net_col := 0
		if _net_anim_state == 5:
			net_col = 5
		elif _net_anim_state == 2:
			net_col = 4
		elif _net_anim_state == 1 or Vector2(velocity.x, velocity.z).length() > 0.35:
			anim_clock += delta * AppConstants.CHAR_ANIM_WALK_FPS
			net_col = 2 + (int(anim_clock) % 2)
		else:
			anim_clock += delta * AppConstants.CHAR_ANIM_IDLE_FPS
			net_col = int(anim_clock) % 2
		if net_col != current_col:
			current_col = net_col
			_update_frame_rect(current_col)
		if hit_flash_timer > 0.0:
			hit_flash_timer = maxf(0.0, hit_flash_timer - delta)
			_sprite_mesh.set_instance_shader_parameter("hit_flash", clampf(hit_flash_timer / 0.14, 0.0, 1.0))
		else:
			_sprite_mesh.set_instance_shader_parameter("hit_flash", 0.0)
		_sprite_mesh.set_instance_shader_parameter("flip_x", 1.0 if facing_left else 0.0)
		_sprite_mesh.scale = Vector3(squash.x, squash.y, 1.0)
		_sprite_mesh.position.y = (_shared_quad.size.y * 0.5) * squash.y + hop_y
		return

	var move_dir := input_dir
	if is_ai:
		move_dir = _step_ai_brain(delta, bounds_min, bounds_max)

	var is_dashing := dash_timer > 0.0
	var speed := 9.2 if is_dashing else 4.2
	if move_dir.length_squared() > 0.01:
		move_dir = move_dir.normalized()
		velocity.x = move_dir.x * speed
		velocity.z = move_dir.y * speed
		if absf(move_dir.x) > 0.12:
			facing_left = move_dir.x < 0.0
	elif is_dashing:
		velocity.x = (-1.0 if facing_left else 1.0) * speed
		velocity.z = 0.0
	else:
		var damp := exp(-12.0 * delta)
		velocity.x *= damp
		velocity.z *= damp

	position.x = clampf(position.x + velocity.x * delta, bounds_min.x, bounds_max.x)
	position.z = clampf(position.z + velocity.z * delta, bounds_min.y, bounds_max.y)

	# Keep players cleanly outside central craft-bar counter & side leather booths
	if position.z < -2.2 and absf(position.x) < 3.4:
		position.z = -2.2
	if absf(position.x) > 5.8 and position.z > -1.3 and position.z < 2.2:
		position.x = signf(position.x) * 5.8

	# Vertical hop bounce
	if hop_y > 0.0 or hop_vy != 0.0:
		hop_vy -= 14.5 * delta
		hop_y += hop_vy * delta
		if hop_y <= 0.0:
			hop_y = 0.0
			hop_vy = 0.0
			squash = Vector2(1.18, 0.84)

	# Smooth 60 FPS squash & stretch recovery
	var sk := 1.0 - exp(-13.0 * delta)
	squash = squash.lerp(Vector2.ONE, sk)

	# Crisp 8-12 FPS stepped pixel character animation (dual framerate contrast!)
	var horiz_speed := Vector2(velocity.x, velocity.z).length()
	var next_col := 0
	if wave_timer > 0.0:
		next_col = 5
	elif is_dashing:
		next_col = 4
	elif horiz_speed > 0.35:
		anim_clock += delta * AppConstants.CHAR_ANIM_WALK_FPS
		next_col = 2 + (int(anim_clock) % 2)
	else:
		anim_clock += delta * AppConstants.CHAR_ANIM_IDLE_FPS
		next_col = int(anim_clock) % 2

	if next_col != current_col:
		current_col = next_col
		_update_frame_rect(current_col)

	# Hit-flash decay
	if hit_flash_timer > 0.0:
		hit_flash_timer = maxf(0.0, hit_flash_timer - delta)
		_sprite_mesh.set_instance_shader_parameter("hit_flash", clampf(hit_flash_timer / 0.14, 0.0, 1.0))
	else:
		_sprite_mesh.set_instance_shader_parameter("hit_flash", 0.0)

	_sprite_mesh.set_instance_shader_parameter("flip_x", 1.0 if facing_left else 0.0)
	_sprite_mesh.scale = Vector3(squash.x, squash.y, 1.0)
	_sprite_mesh.position.y = (_shared_quad.size.y * 0.5) * squash.y + hop_y


func _step_ai_brain(delta: float, bounds_min: Vector2, bounds_max: Vector2) -> Vector2:
	_ai_chat_timer -= delta
	if _ai_chat_timer <= 0.0:
		_ai_chat_timer = randf_range(3.8, 8.5)
		trigger_wave_and_chat()

	_ai_dash_timer -= delta
	if _ai_dash_timer <= 0.0:
		_ai_dash_timer = randf_range(3.2, 7.2)
		trigger_dash()

	if _ai_pause_timer > 0.0:
		_ai_pause_timer -= delta
		return Vector2.ZERO

	var to_target := Vector2(_ai_target.x - position.x, _ai_target.z - position.z)
	if to_target.length() < 0.45:
		_ai_pause_timer = randf_range(0.4, 1.8)
		_ai_target = Vector3(
			randf_range(bounds_min.x + 0.6, bounds_max.x - 0.6),
			0.0,
			randf_range(bounds_min.y + 0.6, bounds_max.y - 0.6)
		)
		return Vector2.ZERO
	return to_target.normalized()


func _update_frame_rect(col_idx: int) -> void:
	var cw := 1.0 / float(ATLAS_COLS)
	var rh := 1.0 / float(ATLAS_ROWS)
	_sprite_mesh.set_instance_shader_parameter(
		"frame_rect",
		Vector4(col_idx * cw, outfit_style * rh, cw, rh)
	)


func get_head_world_pos() -> Vector3:
	return global_position + Vector3(0.0, _shared_quad.size.y + hop_y + 0.22, 0.0)
