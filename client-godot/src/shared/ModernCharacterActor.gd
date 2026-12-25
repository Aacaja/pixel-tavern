class_name ModernCharacterActor
extends Node3D
## Stylized 3D Fantasy HD-2D Character Actor (Blender Rigged .glb + 9 Skeletal Animations).
## - Instantiates real 3D chibi-JRPG hero models modeled & rigged in Blender (`hero_*.glb`).
## - Drives 9 rich skeletal animations (`Idle`, `Walk`, `Dash`, `Wave`, `Cheer`, `Dance`, `Action`, `Sit`, `Stun`)
##   with smooth crossfades, full 3D Y-axis facing rotation, real 3D shadows & 60 FPS spring squash/hop.
## - Shares cached PackedScenes + contact blob shadow + 10-player colorblind-safe floor ring for 60 FPS batching.

const HERO_GLB_PATHS: Array[String] = [
	"res://assets/models/characters/hero_paladin.glb",
	"res://assets/models/characters/hero_mage.glb",
	"res://assets/models/characters/hero_rogue.glb",
	"res://assets/models/characters/hero_bard.glb",
	"res://assets/models/characters/hero_alchemist.glb",
]

const HERO_CLASS_TITLES: Array[String] = [
	"圣殿骑士", "奥术魔导", "影刃游侠", "酒馆诗人", "猫耳炼金",
]

# Shared static GPU resources across ALL 10 players (zero duplicate PackedScenes/meshes!)
static var _cached_hero_scenes: Dictionary = {} # int -> PackedScene
static var _shared_blob_mesh: PlaneMesh = null
static var _shared_ring_mesh: TorusMesh = null
static var _shared_crown_mesh: CylinderMesh = null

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
var _facing_yaw: float = 0.0
var dash_timer: float = 0.0
var dash_cooldown: float = 0.0
var wave_timer: float = 0.0
var emote_anim: String = ""
var emote_timer: float = 0.0
var hit_flash_timer: float = 0.0
var hop_y: float = 0.0
var hop_vy: float = 0.0
var squash: Vector2 = Vector2.ONE
var current_anim: String = ""

# Lively AI tavern companion state (strolling, dancing, waving, cheering, flourishing, sitting!)
var _ai_target: Vector3 = Vector3.ZERO
var _ai_pause_timer: float = 0.0
var _ai_chat_timer: float = 1.5
var _ai_dash_timer: float = 3.0
var _ai_emote_timer: float = 2.0

var _model_pivot: Node3D
var _hero_instance: Node3D
var _anim_player: AnimationPlayer
var _hero_meshes: Array[MeshInstance3D] = []
var _blob_shadow: MeshInstance3D
var _floor_ring: MeshInstance3D
var _ring_mat: StandardMaterial3D
var _mvp_crown: MeshInstance3D = null

signal request_chat_bubble(actor: ModernCharacterActor, text: String)
signal request_party_burst(actor: ModernCharacterActor, is_dash: bool)


static func _ensure_shared_gpu_resources() -> void:
	if _shared_blob_mesh == null:
		_shared_blob_mesh = PlaneMesh.new()
		_shared_blob_mesh.size = Vector2(1.02, 0.72)

	if _shared_ring_mesh == null:
		_shared_ring_mesh = TorusMesh.new()
		_shared_ring_mesh.inner_radius = 0.44
		_shared_ring_mesh.outer_radius = 0.50
		_shared_ring_mesh.rings = 24
		_shared_ring_mesh.ring_segments = 6

	if _shared_crown_mesh == null:
		_shared_crown_mesh = CylinderMesh.new()
		_shared_crown_mesh.top_radius = 0.16
		_shared_crown_mesh.bottom_radius = 0.11
		_shared_crown_mesh.height = 0.14
		_shared_crown_mesh.radial_segments = 6


static func _get_hero_scene(style_idx: int) -> PackedScene:
	var idx := posmod(style_idx, HERO_GLB_PATHS.size())
	if not _cached_hero_scenes.has(idx):
		_cached_hero_scenes[idx] = load(HERO_GLB_PATHS[idx]) as PackedScene
	return _cached_hero_scenes[idx]


func configure(profile: PlayerProfile, spawn_pos: Vector3) -> void:
	_ensure_shared_gpu_resources()
	slot = profile.slot
	display_name = profile.display_name
	primary_color = profile.primary_color
	accent_color = profile.accent_color
	outfit_style = posmod(profile.outfit_style, HERO_GLB_PATHS.size())
	is_local = profile.is_local
	is_ai = profile.is_ai
	is_remote_net = (not profile.is_local) and (not profile.is_ai)
	is_mvp = profile.is_mvp
	position = spawn_pos
	_net_target_pos = spawn_pos
	_ai_target = spawn_pos
	_facing_yaw = randf_range(-0.45, 0.45) if not is_local else 0.18
	_ai_chat_timer = randf_range(1.6, 5.8)
	_ai_dash_timer = randf_range(4.2, 8.5)
	_ai_emote_timer = randf_range(0.8, 3.2)

	_build_visuals()
	_apply_quality_shadows(QualityManager.use_realtime_sprite_shadows())
	if not QualityManager.quality_changed.is_connected(_on_quality_changed):
		QualityManager.quality_changed.connect(_on_quality_changed)

	# Kick off varied initial tavern poses so the room feels alive from Frame 1!
	if is_ai:
		var boot_emotes: Array[String] = ["Idle", "Action", "Dance", "Wave", "Cheer", "Action", "Sit", "Dance", "Wave", "Idle"]
		var chosen := boot_emotes[slot % boot_emotes.size()]
		if chosen != "Idle":
			emote_anim = chosen
			emote_timer = randf_range(2.2, 4.5)
			_play_anim(chosen, 0.0)
		else:
			_play_anim("Idle", 0.0)
	else:
		_play_anim("Idle", 0.0)


func _build_visuals() -> void:
	# 1. Real 3D Blender Rigged Fantasy Hero Model (bottom-center anchored at y = 0!)
	_model_pivot = Node3D.new()
	_model_pivot.name = "Hero3DPivot"
	_model_pivot.scale = Vector3(1.12, 1.12, 1.12)
	_model_pivot.rotation.y = _facing_yaw
	add_child(_model_pivot)

	var packed := _get_hero_scene(outfit_style)
	if packed != null:
		_hero_instance = packed.instantiate() as Node3D
		_hero_instance.name = "HeroModel"
		_model_pivot.add_child(_hero_instance)
		_hero_meshes.clear()
		_collect_meshes_and_anim(_hero_instance)

	# Enable smooth looping on every Blender-exported skeletal animation clip!
	if _anim_player != null:
		for anim_name in _anim_player.get_animation_list():
			var anim := _anim_player.get_animation(anim_name)
			if anim != null:
				anim.loop_mode = Animation.LOOP_LINEAR

	# Optional floating golden MVP crown above the reigning tavern champion!
	if is_mvp:
		_mvp_crown = MeshInstance3D.new()
		_mvp_crown.name = "MvpCrown"
		_mvp_crown.mesh = _shared_crown_mesh
		_mvp_crown.position = Vector3(0.0, 1.98, 0.0)
		var cmat := StandardMaterial3D.new()
		cmat.albedo_color = Color("#FFD447")
		cmat.metallic = 0.85
		cmat.roughness = 0.22
		cmat.emission_enabled = true
		cmat.emission = Color("#FFAE22")
		cmat.emission_energy_multiplier = 1.4
		_mvp_crown.material_override = cmat
		_model_pivot.add_child(_mvp_crown)

	# 2. Soft Ground Contact Shadow (grounds feet onto warm wood planks & doubles as Performance-tier shadow)
	_blob_shadow = MeshInstance3D.new()
	_blob_shadow.name = "BlobShadow"
	_blob_shadow.mesh = _shared_blob_mesh
	_blob_shadow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_blob_shadow.position.y = 0.018
	var blob_mat := StandardMaterial3D.new()
	blob_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	blob_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	blob_mat.albedo_color = Color(0.08, 0.04, 0.02, 0.34)
	_blob_shadow.material_override = blob_mat
	add_child(_blob_shadow)

	# 3. Sleek 10-Player Colorblind-Safe Floor Identification Ring (Section 3.5 & 3.7)
	_floor_ring = MeshInstance3D.new()
	_floor_ring.name = "PlayerColorRing"
	_floor_ring.mesh = _shared_ring_mesh
	_floor_ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_floor_ring.position.y = 0.024
	_floor_ring.scale = Vector3(1.0, 0.14, 1.0)
	_ring_mat = StandardMaterial3D.new()
	_ring_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_ring_mat.albedo_color = Color(primary_color.r, primary_color.g, primary_color.b, 0.72 if is_local else 0.48)
	_ring_mat.emission_enabled = true
	_ring_mat.emission = primary_color
	_ring_mat.emission_energy_multiplier = 1.25 if is_local else 0.80
	_floor_ring.material_override = _ring_mat
	add_child(_floor_ring)


func _collect_meshes_and_anim(node: Node) -> void:
	if node is AnimationPlayer and _anim_player == null:
		_anim_player = node as AnimationPlayer
	elif node is MeshInstance3D:
		var mi := node as MeshInstance3D
		_hero_meshes.append(mi)
	for c in node.get_children():
		_collect_meshes_and_anim(c)


func _play_anim(anim_name: String, blend: float = 0.14) -> void:
	if _anim_player == null:
		return
	var target := anim_name
	if not _anim_player.has_animation(target):
		target = "Idle"
	if target == current_anim and _anim_player.is_playing():
		return
	current_anim = target
	_anim_player.play(target, blend)
	# Randomize phase slightly for AI dancers/idlers so 10 heroes never move in robotic lockstep!
	if is_ai and blend == 0.0:
		var a := _anim_player.get_animation(target)
		if a != null and a.length > 0.1:
			_anim_player.seek(randf_range(0.0, a.length), true)


func get_available_animations() -> PackedStringArray:
	if _anim_player == null:
		return PackedStringArray()
	return _anim_player.get_animation_list()


func _on_quality_changed(_tier: int) -> void:
	_apply_quality_shadows(QualityManager.use_realtime_sprite_shadows())


func _apply_quality_shadows(realtime: bool) -> void:
	var mode := (
		GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		if realtime
		else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	)
	for mi in _hero_meshes:
		if is_instance_valid(mi):
			mi.cast_shadow = mode
	if _blob_shadow != null and _blob_shadow.material_override is StandardMaterial3D:
		var m := _blob_shadow.material_override as StandardMaterial3D
		m.albedo_color.a = 0.24 if realtime else 0.56


func trigger_dash() -> void:
	if dash_cooldown > 0.0:
		return
	dash_timer = 0.24
	dash_cooldown = 0.65
	emote_timer = 0.0
	emote_anim = ""
	squash = Vector2(1.22, 0.84)
	hit_flash_timer = 0.08
	hop_vy = 2.5
	request_party_burst.emit(self, true)


func trigger_emote(anim_name: String, duration: float = 2.6, chat_msg: String = "") -> void:
	emote_anim = anim_name
	emote_timer = duration
	if anim_name == "Wave" or anim_name == "Cheer":
		wave_timer = maxf(wave_timer, 0.72)
		hop_vy = 2.8 if anim_name == "Cheer" else 1.8
		squash = Vector2(0.88, 1.16)
	elif anim_name == "Action":
		squash = Vector2(1.14, 0.90)
	_play_anim(anim_name, 0.10)
	if not chat_msg.is_empty():
		request_chat_bubble.emit(self, chat_msg)
	if anim_name in ["Cheer", "Action"]:
		request_party_burst.emit(self, false)


func trigger_wave_and_chat(msg: String = "") -> void:
	wave_timer = 1.15
	emote_anim = "Wave"
	emote_timer = 1.35
	hop_vy = 2.4
	squash = Vector2(0.88, 1.16)
	var line := msg
	if line.is_empty():
		var phrases: Array[String] = [
			"来干一杯热麦酒！", "这暖木酒馆氛围太棒了", "看我 3D 招牌动作！", "快来地毯集结开局！",
			"吟游诗人弹首欢快的！", "炉火暖洋洋的真舒服", "谁要来场博弈站位？", "今晚 MVP 必是我！",
			"一起跳支酒馆舞吧！", "10人满员太热闹了",
		]
		line = phrases[randi() % phrases.size()]
	request_chat_bubble.emit(self, line)
	request_party_burst.emit(self, false)


func trigger_hit_flash(duration: float = 0.16) -> void:
	hit_flash_timer = maxf(hit_flash_timer, duration)
	squash = Vector2(1.26, 0.78)
	if duration >= 0.18:
		emote_anim = "Stun"
		emote_timer = 0.95


func set_showcase_pose(anim_name: String, yaw_deg: float, seek_t: float = 0.35) -> void:
	emote_anim = anim_name
	emote_timer = 6.0
	_facing_yaw = deg_to_rad(yaw_deg)
	if _model_pivot != null:
		_model_pivot.rotation.y = _facing_yaw
	_play_anim(anim_name, 0.0)
	if _anim_player != null and _anim_player.has_animation(anim_name):
		var a := _anim_player.get_animation(anim_name)
		_anim_player.seek(fmod(seek_t, maxf(0.05, a.length)), true)


func apply_network_state(target_pos: Vector3, facing_dir: int, anim_state: int, item_id: int, hit_flash: bool) -> void:
	_net_target_pos = target_pos
	facing_left = (facing_dir == 2 or facing_dir == 5 or facing_dir == 6)
	_net_anim_state = anim_state
	held_item_id = item_id
	if hit_flash and hit_flash_timer <= 0.02:
		trigger_hit_flash(0.16)


func get_network_anim_state() -> int:
	if emote_timer > 0.0:
		match emote_anim:
			"Sit": return 3
			"Action": return 4
			"Wave", "Cheer", "Dance": return 5
			"Stun": return 6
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
	if emote_timer > 0.0:
		emote_timer = maxf(0.0, emote_timer - delta)
		if emote_timer <= 0.0:
			emote_anim = ""

	if is_remote_net:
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

		var target_yaw := -0.75 if facing_left else 0.75
		if Vector2(velocity.x, velocity.z).length() > 0.4:
			target_yaw = atan2(velocity.x, velocity.z)
		_facing_yaw = lerp_angle(_facing_yaw, target_yaw, 1.0 - exp(-12.0 * delta))

		var net_anim := "Idle"
		match _net_anim_state:
			2: net_anim = "Dash"
			3: net_anim = "Sit"
			4: net_anim = "Action"
			5: net_anim = "Wave"
			6: net_anim = "Stun"
			_:
				net_anim = "Walk" if Vector2(velocity.x, velocity.z).length() > 0.35 else "Idle"
		_play_anim(net_anim, 0.12)
		_apply_pivot_transform(delta)
		return

	var move_dir := input_dir
	if is_ai:
		move_dir = _step_ai_brain(delta, bounds_min, bounds_max)
	elif move_dir.length_squared() > 0.04 and emote_timer > 0.0 and emote_anim != "Stun":
		# Moving manually cancels idle emotes cleanly!
		emote_timer = 0.0
		emote_anim = ""

	var is_dashing := dash_timer > 0.0
	var speed := 9.0 if is_dashing else 4.1
	if move_dir.length_squared() > 0.01:
		move_dir = move_dir.normalized()
		velocity.x = move_dir.x * speed
		velocity.z = move_dir.y * speed
		if absf(move_dir.x) > 0.12:
			facing_left = move_dir.x < 0.0
		var move_yaw := atan2(move_dir.x, move_dir.y)
		_facing_yaw = lerp_angle(_facing_yaw, move_yaw, 1.0 - exp(-11.0 * delta))
	elif is_dashing:
		velocity.x = (-1.0 if facing_left else 1.0) * speed
		velocity.z = 0.0
		_facing_yaw = lerp_angle(_facing_yaw, -PI * 0.5 if facing_left else PI * 0.5, 1.0 - exp(-14.0 * delta))
	else:
		var damp := exp(-12.0 * delta)
		velocity.x *= damp
		velocity.z *= damp
		# When standing/emoting, gently turn slightly toward the tavern camera so faces & weapons shine!
		if emote_timer > 0.0:
			var friendly_yaw := -0.24 if facing_left else 0.24
			_facing_yaw = lerp_angle(_facing_yaw, friendly_yaw, 1.0 - exp(-6.0 * delta))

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
			squash = Vector2(1.14, 0.88)

	# Smooth 60 FPS squash & stretch recovery
	var sk := 1.0 - exp(-13.0 * delta)
	squash = squash.lerp(Vector2.ONE, sk)

	# Select active 3D skeletal animation clip!
	var horiz_speed := Vector2(velocity.x, velocity.z).length()
	var next_anim := "Idle"
	if is_dashing:
		next_anim = "Dash"
	elif emote_timer > 0.0 and not emote_anim.is_empty():
		next_anim = emote_anim
	elif wave_timer > 0.0:
		next_anim = "Wave"
	elif horiz_speed > 0.38:
		next_anim = "Walk"
	else:
		next_anim = "Idle"
	_play_anim(next_anim, 0.14)

	_apply_pivot_transform(delta)


func _apply_pivot_transform(delta: float) -> void:
	if hit_flash_timer > 0.0:
		hit_flash_timer = maxf(0.0, hit_flash_timer - delta)
	if _model_pivot != null:
		var pulse := 1.0 + (0.08 * sin(hit_flash_timer * 48.0) if hit_flash_timer > 0.0 else 0.0)
		_model_pivot.scale = Vector3(1.12 * squash.x * pulse, 1.12 * squash.y, 1.12 * squash.x * pulse)
		_model_pivot.position.y = hop_y
		_model_pivot.rotation.y = _facing_yaw
	if _mvp_crown != null:
		_mvp_crown.rotation.y += delta * 1.8


func _step_ai_brain(delta: float, bounds_min: Vector2, bounds_max: Vector2) -> Vector2:
	_ai_chat_timer -= delta
	if _ai_chat_timer <= 0.0:
		_ai_chat_timer = randf_range(4.2, 9.0)
		trigger_wave_and_chat()

	_ai_emote_timer -= delta
	if _ai_emote_timer <= 0.0 and emote_timer <= 0.0:
		_ai_emote_timer = randf_range(3.0, 6.2)
		var pool_emotes: Array[String] = ["Dance", "Action", "Cheer", "Wave", "Sit"]
		# Bias each fantasy class toward its favorite expressive tavern behavior!
		var fav := pool_emotes[(slot + randi() % 3) % pool_emotes.size()]
		trigger_emote(fav, randf_range(2.2, 3.8))
		_ai_pause_timer = maxf(_ai_pause_timer, 2.2)

	_ai_dash_timer -= delta
	if _ai_dash_timer <= 0.0 and emote_timer <= 0.0:
		_ai_dash_timer = randf_range(4.8, 9.2)
		trigger_dash()

	if _ai_pause_timer > 0.0 or emote_timer > 0.0:
		_ai_pause_timer = maxf(0.0, _ai_pause_timer - delta)
		return Vector2.ZERO

	var to_target := Vector2(_ai_target.x - position.x, _ai_target.z - position.z)
	if to_target.length() < 0.45:
		_ai_pause_timer = randf_range(0.6, 2.0)
		_ai_target = Vector3(
			randf_range(bounds_min.x + 0.8, bounds_max.x - 0.8),
			0.0,
			randf_range(bounds_min.y + 0.6, bounds_max.y - 0.6)
		)
		return Vector2.ZERO
	return to_target.normalized()


func get_head_world_pos() -> Vector3:
	return global_position + Vector3(0.0, 1.92 + hop_y, 0.0)
