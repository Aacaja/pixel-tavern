class_name SceneMiniGameLaserParty
extends IMiniGameLifecycle
## Third 60-Second High-Frequency Pluggable Mini-Game: 《断电危机 · 激光派对》 (Spec 7.2B).
## Strictly extends `IMiniGameLifecycle` (zero coupling to TavernLobby or other mini-games!).
## - Darkened blackout tavern arena showcasing glowing sweeping neon laser beams + lightning rings!
## - 1.5s amber telegraph -> active rotating lethal cyan/coral beams (dual beams in last 15s FEVER!).
## - Dash-shove knockback lets 10 players bump rivals toward the sweeping laser!

const SHELL_GLB := "res://assets/models/static_tavern_shell.glb"
const FURNITURE_GLB := "res://assets/models/static_tavern_furniture.glb"
const FOREGROUND_GLB := "res://assets/models/static_tavern_foreground.glb"

const ARENA_MIN := Vector2(-8.0, -2.0)
const ARENA_MAX := Vector2(8.0, 3.8)
const ARENA_CENTER := Vector3(0.0, 0.0, 0.85)
const MATCH_DURATION: float = 60.0
const FEVER_AT: float = 15.0

signal rule_preview_tick(title: String, secs_left: float)
signal rule_preview_done
signal hud_updated(time_left: float, alive_count: int, total_count: int, is_fever: bool)
signal actor_chat_requested(actor: ModernCharacterActor, text: String)

var camera: Camera3D
var world_env: WorldEnvironment
var cam_attrs: CameraAttributesPractical
var dir_light: DirectionalLight3D
var light_pool: LightPool
var vfx_mgr: ModernVfxManager
var glb_loader: GlbDualUvLoader

var actors: Array[ModernCharacterActor] = []
var actors_by_slot: Dictionary = {}
var local_actor: ModernCharacterActor = null

var _beam_pivot: Node3D
var _beam_a: MeshInstance3D
var _beam_b: MeshInstance3D
var _beam_mat_a: StandardMaterial3D
var _beam_mat_b: StandardMaterial3D
var _hazard_nodes: Dictionary = {} # id -> {mesh, mat}

var _is_online: bool = false
var _phase: String = "preview"
var _preview_left: float = 3.0
var _time_left: float = MATCH_DURATION
var _fever: bool = false
var _beam_angle: float = 0.35
var _beam_speed: float = 0.72
var _beam_active: bool = false
var _beam_telegraph: float = 1.4
var _alive_slots: Dictionary = {}
var _hits_taken: Dictionary = {}
var _invuln: Dictionary = {}
var _elim_order: Dictionary = {}
var _elim_seq: int = 0
var _hazards: Array[Dictionary] = []
var _next_haz_id: int = 1
var _haz_cd: float = 1.8
var _net_send_accum: float = 0.0
var _elapsed: float = 0.0


func get_scene_id() -> String:
	return "scene_minigame_laser_party"


func get_display_name() -> String:
	return "断电危机 · 激光派对"


func on_load(player_list: Array, match_config: Dictionary = {}) -> void:
	_is_online = bool(match_config.get("online", NetworkManager.is_authed))
	_preview_left = float(match_config.get("rule_preview_secs", 3.0))
	_phase = "preview" if _preview_left > 0.05 else "playing"
	_time_left = float(match_config.get("duration_secs", MATCH_DURATION))
	_fever = (_time_left <= FEVER_AT)
	_beam_angle = 0.42
	_beam_speed = 1.25 if _fever else 0.72
	_beam_active = (_time_left < MATCH_DURATION - 1.5)
	_beam_telegraph = 0.0 if _beam_active else 1.4
	_alive_slots.clear()
	_hits_taken.clear()
	_invuln.clear()
	_elim_order.clear()
	_elim_seq = 0
	_hazards.clear()

	_setup_env_and_arena()
	_build_laser_rig()
	_spawn_actors(player_list)

	if _fever:
		# Seed 2 dramatic hazard rings right away if launched directly into Fever showcase!
		_spawn_hazard(Vector3(-3.2, 0.0, 1.4), true)
		_spawn_hazard(Vector3( 3.4, 0.0, 0.2), false)

	QualityManager.quality_changed.connect(_on_quality_changed)
	_on_quality_changed(QualityManager.current_tier)
	if _phase == "preview":
		on_rule_preview(_preview_left)
	else:
		on_gameplay_start()


func on_rule_preview(duration_sec: float = 3.0) -> void:
	_preview_left = duration_sec
	_phase = "preview"
	rule_preview_tick.emit(get_display_name(), _preview_left)


func on_gameplay_start() -> void:
	_phase = "playing"
	rule_preview_done.emit()
	TavernAudioBus.play_bgm(3 if _fever else 1)
	hud_updated.emit(_time_left, _count_alive(), actors.size(), _fever)


func on_gameplay_end() -> Dictionary:
	_phase = "ended"
	var standings: Array = []
	for a in actors:
		var alive := bool(_alive_slots.get(a.slot, false))
		var prof := PlayerRegistry.get_profile(a.slot)
		var base := prof.score if prof != null else 0
		var delta := (380 if alive else int(_elim_order.get(a.slot, 1)) * 45)
		var award := "激光舞王" if alive else ("擦弹高手" if int(_elim_order.get(a.slot, 0)) >= 5 else "高压触电王")
		standings.append({
			"slot": a.slot,
			"display_name": a.display_name,
			"delta_score": delta,
			"total_score": base + delta,
			"award": award,
		})
	standings.sort_custom(func(a, b): return int(a["delta_score"]) > int(b["delta_score"]))
	var mvp_slot := -1
	if not standings.is_empty():
		mvp_slot = int(standings[0]["slot"])
		standings[0]["award"] = "MVP · 断电之王"
	var res := {"game_id": "laser_party", "mvp_slot": mvp_slot, "standings": standings}
	match_finished.emit(res)
	return res


func on_cleanup() -> void:
	if QualityManager.quality_changed.is_connected(_on_quality_changed):
		QualityManager.quality_changed.disconnect(_on_quality_changed)
	TavernAudioBus.play_bgm(0)


func apply_binary_world_snapshot(players_data: Array) -> void:
	for p in players_data:
		var sl := int(p["slot"])
		var actor: ModernCharacterActor = actors_by_slot.get(sl, null)
		if actor != null and not actor.is_local:
			actor.apply_network_state(p["pos"], int(p["facing_dir"]), int(p["anim_state"]), int(p["held_item_id"]), bool(p["hit_flash"]))


func apply_server_minigame_state(state: Dictionary) -> void:
	_time_left = float(state.get("time_left", _time_left))
	_fever = bool(state.get("fever", _fever))
	_beam_angle = float(state.get("beam_angle", _beam_angle))
	_beam_active = bool(state.get("beam_active", _beam_active))
	var alive_arr: Array = state.get("alive_slots", [])
	for a in actors:
		var is_al := alive_arr.has(a.slot)
		_alive_slots[a.slot] = is_al
		a.visible = is_al
	hud_updated.emit(_time_left, _count_alive(), actors.size(), _fever)


func _setup_env_and_arena() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#05070E")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#161D36")
	env.ambient_light_energy = 0.14
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.05
	env.glow_enabled = true
	env.glow_hdr_threshold = 1.05
	env.glow_intensity = 0.72
	env.glow_bloom = 0.16

	world_env = WorldEnvironment.new()
	world_env.environment = env
	add_child(world_env)

	cam_attrs = CameraAttributesPractical.new()
	camera = Camera3D.new()
	camera.projection = Camera3D.PROJECTION_PERSPECTIVE
	camera.fov = 36.0
	camera.position = Vector3(0.0, 9.2, 12.6)
	camera.rotation_degrees = Vector3(-34.0, 0.0, 0.0)
	camera.attributes = cam_attrs
	camera.current = true
	add_child(camera)

	dir_light = DirectionalLight3D.new()
	dir_light.light_color = Color("#6A8EFF")
	dir_light.light_energy = 0.28
	dir_light.shadow_enabled = true
	dir_light.rotation_degrees = Vector3(-52.0, -25.0, 0.0)
	add_child(dir_light)

	light_pool = LightPool.new()
	add_child(light_pool)
	light_pool.setup(QualityManager.get_dynamic_light_budget())

	glb_loader = GlbDualUvLoader.new()
	add_child(glb_loader.instantiate_glb(SHELL_GLB, true))
	add_child(glb_loader.instantiate_glb(FURNITURE_GLB, true))
	add_child(glb_loader.instantiate_glb(FOREGROUND_GLB, false))
	# Dramatic blackout dimming so sweeping neon laser beams & 3D heroes shine!
	glb_loader.set_global_lightmap_multiplier(0.24)

	vfx_mgr = ModernVfxManager.new()
	add_child(vfx_mgr)
	vfx_mgr.setup(light_pool)


func _build_laser_rig() -> void:
	_beam_pivot = Node3D.new()
	_beam_pivot.name = "LaserEmitterPivot"
	_beam_pivot.position = Vector3(ARENA_CENTER.x, 0.58, ARENA_CENTER.z)
	add_child(_beam_pivot)

	# Glowing central disco-reactor emitter core
	var core := MeshInstance3D.new()
	var cs := SphereMesh.new()
	cs.radius = 0.34
	cs.height = 0.68
	core.mesh = cs
	var cmat := StandardMaterial3D.new()
	cmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	cmat.albedo_color = Color("#2EC4B6")
	cmat.emission_enabled = true
	cmat.emission = Color("#2EC4B6")
	cmat.emission_energy_multiplier = 3.2
	core.material_override = cmat
	_beam_pivot.add_child(core)

	# Primary sweeping laser beam (18m full arena span!)
	_beam_a = MeshInstance3D.new()
	var cyl_a := CylinderMesh.new()
	cyl_a.top_radius = 0.11
	cyl_a.bottom_radius = 0.11
	cyl_a.height = 17.5
	_beam_a.mesh = cyl_a
	_beam_a.rotation_degrees = Vector3(0.0, 0.0, 90.0)
	_beam_mat_a = StandardMaterial3D.new()
	_beam_mat_a.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_beam_mat_a.albedo_color = Color("#2EC4B6")
	_beam_mat_a.emission_enabled = true
	_beam_mat_a.emission = Color("#2EC4B6")
	_beam_mat_a.emission_energy_multiplier = 3.6
	_beam_a.material_override = _beam_mat_a
	_beam_a.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_beam_pivot.add_child(_beam_a)

	# Secondary Fever cross-laser beam (activates during last 15s FEVER TIME!)
	_beam_b = MeshInstance3D.new()
	_beam_b.mesh = cyl_a
	_beam_b.rotation_degrees = Vector3(90.0, 0.0, 0.0)
	_beam_mat_b = StandardMaterial3D.new()
	_beam_mat_b.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_beam_mat_b.albedo_color = Color("#FF595E")
	_beam_mat_b.emission_enabled = true
	_beam_mat_b.emission = Color("#FF595E")
	_beam_mat_b.emission_energy_multiplier = 4.0
	_beam_b.material_override = _beam_mat_b
	_beam_b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_beam_b.visible = _fever
	_beam_pivot.add_child(_beam_b)


func _spawn_actors(player_list: Array) -> void:
	for i in range(player_list.size()):
		var prof: PlayerProfile = player_list[i]
		var actor := ModernCharacterActor.new()
		var ang := (float(i) / maxf(1.0, float(player_list.size()))) * TAU
		var spawn := Vector3(cos(ang) * 4.4, 0.0, ARENA_CENTER.z + sin(ang) * 2.1)
		add_child(actor)
		actor.configure(prof, spawn)
		actor.request_party_burst.connect(func(a: ModernCharacterActor, is_dash: bool):
			vfx_mgr.spawn_party_burst(a.global_position, a.primary_color, is_dash)
		)
		actors.append(actor)
		actors_by_slot[prof.slot] = actor
		_alive_slots[prof.slot] = true
		_hits_taken[prof.slot] = 0
		_invuln[prof.slot] = 1.2
		if prof.is_local:
			local_actor = actor


func _spawn_hazard(pos: Vector3, armed_now: bool = false) -> void:
	var id := _next_haz_id
	_next_haz_id += 1
	var torus := TorusMesh.new()
	torus.inner_radius = 1.25
	torus.outer_radius = 1.45
	torus.rings = 28
	torus.ring_segments = 6
	var hmat := StandardMaterial3D.new()
	hmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	hmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	hmat.albedo_color = Color("#FF595ECC") if armed_now else Color("#FF9F1CAA")
	hmat.emission_enabled = true
	hmat.emission = AppConstants.UI_ACCENT_CORAL if armed_now else AppConstants.UI_ACCENT_AMBER
	hmat.emission_energy_multiplier = 3.2 if armed_now else 1.8
	var mesh := MeshInstance3D.new()
	mesh.mesh = torus
	mesh.material_override = hmat
	mesh.position = Vector3(pos.x, 0.04, pos.z)
	mesh.scale = Vector3(1.0, 0.14, 1.0)
	add_child(mesh)
	_hazards.append({"id": id, "x": pos.x, "z": pos.z, "radius": 1.45, "ttl": 0.45 if armed_now else 1.65, "armed": armed_now})
	_hazard_nodes[id] = {"mesh": mesh, "mat": hmat}


func _on_quality_changed(_tier: int) -> void:
	if world_env != null:
		QualityManager.apply_to_environment(world_env.environment, cam_attrs)
	if light_pool != null:
		light_pool.set_budget(QualityManager.get_dynamic_light_budget())


func _count_alive() -> int:
	var c := 0
	for v in _alive_slots.values():
		if bool(v):
			c += 1
	return c


func _point_beam_dist(px: float, pz: float, ang: float) -> float:
	var dx := px - ARENA_CENTER.x
	var dz := pz - ARENA_CENTER.z
	return absf(dx * (-sin(ang)) + dz * cos(ang))


func _unhandled_input(event: InputEvent) -> void:
	if local_actor == null or _phase != "playing" or not bool(_alive_slots.get(local_actor.slot, false)):
		return
	if event.is_action_pressed("dash"):
		local_actor.trigger_dash()
		GlobalPresentationBus.add_trauma(0.16)
		# Party Shove: dashing close to another hero bumps them sideways!
		for other in actors:
			if other != local_actor and bool(_alive_slots.get(other.slot, false)):
				var dvec := other.position - local_actor.position
				var d := Vector2(dvec.x, dvec.z).length()
				if d < 1.35 and d > 0.01:
					var dir := Vector2(dvec.x, dvec.z).normalized()
					other.position.x = clampf(other.position.x + dir.x * 1.45, ARENA_MIN.x, ARENA_MAX.x)
					other.position.z = clampf(other.position.z + dir.y * 1.45, ARENA_MIN.y, ARENA_MAX.y)
					other.trigger_hit_flash(0.18)
					TavernAudioBus.play_sfx("bonk", 0.10)
					actor_chat_requested.emit(other, "别推我进激光！！")


func _process(delta: float) -> void:
	_elapsed += delta
	if _phase == "preview":
		_preview_left -= delta
		rule_preview_tick.emit(get_display_name(), maxf(0.0, _preview_left))
		if _preview_left <= 0.0:
			on_gameplay_start()
		return
	if _phase != "playing":
		return

	var move_in := Vector2.ZERO
	if Input.is_action_pressed("move_left"): move_in.x -= 1.0
	if Input.is_action_pressed("move_right"): move_in.x += 1.0
	if Input.is_action_pressed("move_up"): move_in.y -= 1.0
	if Input.is_action_pressed("move_down"): move_in.y += 1.0

	for a in actors:
		if not bool(_alive_slots.get(a.slot, false)):
			continue
		a.step_simulation(delta, move_in if a.is_local else Vector2.ZERO, ARENA_MIN, ARENA_MAX)

	if _is_online and local_actor != null:
		_net_send_accum += delta
		if _net_send_accum >= 0.05:
			_net_send_accum = 0.0
			NetworkManager.send_player_input(
				Vector3(local_actor.position.x, local_actor.hop_y, local_actor.position.z),
				local_actor.get_facing_dir(),
				local_actor.get_network_anim_state(),
				0
			)
	else:
		_step_offline_lasers(delta)

	# Animate visual sweeping laser rig & pooled dynamic laser light!
	_beam_pivot.rotation.y = -_beam_angle
	_beam_b.visible = _fever
	var beam_col := AppConstants.UI_ACCENT_CORAL if _fever else (AppConstants.UI_ACCENT_CYAN if _beam_active else AppConstants.UI_ACCENT_AMBER)
	_beam_mat_a.albedo_color = beam_col
	_beam_mat_a.emission = beam_col
	_beam_mat_a.emission_energy_multiplier = 4.2 if _beam_active else (1.4 + 0.8 * sin(_elapsed * 18.0))

	if light_pool != null:
		var tip_pos := Vector3(ARENA_CENTER.x + cos(_beam_angle) * 4.5, 1.3, ARENA_CENTER.z + sin(_beam_angle) * 2.5)
		light_pool.set_ambient_pulse("laser_core", Vector3(ARENA_CENTER.x, 1.4, ARENA_CENTER.z), beam_col, 3.6, 10.0, 2)
		light_pool.set_ambient_pulse("laser_sweep", tip_pos, AppConstants.UI_ACCENT_CORAL if _fever else AppConstants.UI_ACCENT_CYAN, 2.8, 7.5, 1)


func _step_offline_lasers(delta: float) -> void:
	_time_left = maxf(0.0, _time_left - delta)
	if not _fever and _time_left <= FEVER_AT:
		_fever = true
		_beam_speed = 1.25
		TavernAudioBus.play_sfx("fever", 0.02)
		TavernAudioBus.play_bgm(3)

	if not _beam_active:
		_beam_telegraph -= delta
		if _beam_telegraph <= 0.0:
			_beam_active = true
			TavernAudioBus.play_sfx("laser", 0.05)
	else:
		_beam_angle += _beam_speed * delta

	_haz_cd -= delta
	if _haz_cd <= 0.0 and _hazards.size() < (4 if _fever else 2):
		_haz_cd = 1.2 if _fever else 2.0
		_spawn_hazard(Vector3(randf_range(-5.8, 5.8), 0.0, randf_range(-0.8, 2.8)), false)

	for i in range(_hazards.size() - 1, -1, -1):
		var h := _hazards[i]
		h["ttl"] = float(h["ttl"]) - delta
		var hid: int = int(h["id"])
		var rec: Dictionary = _hazard_nodes.get(hid, {})
		if not bool(h["armed"]) and float(h["ttl"]) <= 0.45:
			h["armed"] = true
			TavernAudioBus.play_sfx("laser", 0.12, -3.0)
			vfx_mgr.spawn_party_burst(Vector3(float(h["x"]), 0.4, float(h["z"])), AppConstants.UI_ACCENT_CORAL, false)
			if rec.has("mat"):
				var hm: StandardMaterial3D = rec["mat"]
				hm.albedo_color = Color("#FF595EEE")
				hm.emission = AppConstants.UI_ACCENT_CORAL
				hm.emission_energy_multiplier = 3.8
		if float(h["ttl"]) <= 0.0:
			if rec.has("mesh"):
				(rec["mesh"] as Node).queue_free()
			_hazard_nodes.erase(hid)
			_hazards.remove_at(i)

	for a in actors:
		if not bool(_alive_slots.get(a.slot, false)):
			continue
		var inv: float = float(_invuln.get(a.slot, 0.0))
		if inv > 0.0:
			_invuln[a.slot] = maxf(0.0, inv - delta)
			continue
		var hit := false
		if _beam_active:
			var d1 := _point_beam_dist(a.position.x, a.position.z, _beam_angle)
			var d2 := _point_beam_dist(a.position.x, a.position.z, _beam_angle + PI * 0.5) if _fever else 99.0
			if d1 < 0.42 or d2 < 0.42:
				hit = true
		for h in _hazards:
			if bool(h["armed"]):
				if Vector2(a.position.x - float(h["x"]), a.position.z - float(h["z"])).length() <= float(h["radius"]):
					hit = true
		if hit:
			var ht: int = int(_hits_taken.get(a.slot, 0)) + 1
			_hits_taken[a.slot] = ht
			_invuln[a.slot] = 1.25
			a.trigger_hit_flash(0.22)
			vfx_mgr.spawn_party_burst(a.global_position, AppConstants.UI_ACCENT_CORAL, false)
			if a.is_local:
				GlobalPresentationBus.add_trauma(0.35)
			if ht >= 2:
				_alive_slots[a.slot] = false
				_elim_seq += 1
				_elim_order[a.slot] = _elim_seq
				a.visible = false
				actor_chat_requested.emit(a, "被激光烤熟了！")

	hud_updated.emit(_time_left, _count_alive(), actors.size(), _fever)
	if _time_left <= 0.0 or (actors.size() > 1 and _count_alive() <= 1):
		on_gameplay_end()
