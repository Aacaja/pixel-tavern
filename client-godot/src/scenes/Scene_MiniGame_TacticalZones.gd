class_name SceneMiniGameTacticalZones
extends IMiniGameLifecycle
## Second 60-Second High-Frequency Light-Tactics Mini-Game: 《10 秒极速博弈站位》(Spec 7.2B).
## Strictly extends `IMiniGameLifecycle` (zero coupling to Lobby or NeonBomb!).
## 3 glowing floor tactical pads: VAULT (<=2 split 900, >=3 alarm 0), SAFE (+120), RAID (+260 if vault open).

const SHELL_GLB := "res://assets/models/static_tavern_shell.glb"
const FURNITURE_GLB := "res://assets/models/static_tavern_furniture.glb"
const FOREGROUND_GLB := "res://assets/models/static_tavern_foreground.glb"

const ARENA_MIN := Vector2(-8.0, -2.0)
const ARENA_MAX := Vector2(8.0, 3.8)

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

var _is_online: bool = false
var _phase: String = "preview"
var _preview_left: float = 3.0
var _round: int = 1
var _round_time: float = 10.0
var _scores: Dictionary = {}
var _heists: Dictionary = {}
var _alarms: Dictionary = {}
var _ai_targets: Dictionary = {}
var _net_send_accum: float = 0.0


func get_scene_id() -> String:
	return "scene_minigame_tactical_zones"


func get_display_name() -> String:
	return "10 秒极速博弈站位"


func on_load(player_list: Array, match_config: Dictionary = {}) -> void:
	_is_online = bool(match_config.get("online", NetworkManager.is_authed))
	_preview_left = float(match_config.get("rule_preview_secs", 3.0))
	_phase = "preview" if _preview_left > 0.05 else "playing"
	_round = 1
	_round_time = float(match_config.get("round_secs", 10.0))
	_scores.clear()
	_heists.clear()
	_alarms.clear()

	_setup_env_and_arena()
	_build_three_tactical_zones()
	_spawn_actors(player_list)
	_pick_ai_round_bluffs()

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
	hud_updated.emit(_round_time, _round, 5, _round == 5)


func on_gameplay_end() -> Dictionary:
	_phase = "ended"
	var standings: Array = []
	for a in actors:
		var prof := PlayerRegistry.get_profile(a.slot)
		var base := prof.score if prof != null else 0
		var delta := int(_scores.get(a.slot, 0))
		var award := "华尔街大鳄" if int(_heists.get(a.slot, 0)) >= 2 else ("警报磁铁" if int(_alarms.get(a.slot, 0)) >= 2 else "稳健博弈手")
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
		standings[0]["award"] = "MVP · 轻兵法大师"
	var res := {"game_id": "tactical_zones", "mvp_slot": mvp_slot, "standings": standings}
	match_finished.emit(res)
	return res


func on_cleanup() -> void:
	if QualityManager.quality_changed.is_connected(_on_quality_changed):
		QualityManager.quality_changed.disconnect(_on_quality_changed)


func apply_server_minigame_state(state: Dictionary) -> void:
	_round = int(state.get("round", _round))
	_round_time = float(state.get("time_left", _round_time))
	hud_updated.emit(_round_time, _round, int(state.get("total_rounds", 5)), bool(state.get("fever", false)))


func apply_binary_world_snapshot(players_data: Array) -> void:
	for p in players_data:
		var actor: ModernCharacterActor = actors_by_slot.get(int(p["slot"]), null)
		if actor != null and not actor.is_local:
			actor.apply_network_state(p["pos"], int(p["facing_dir"]), int(p["anim_state"]), int(p["held_item_id"]), bool(p["hit_flash"]))


func _setup_env_and_arena() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#0D111A")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#344058")
	env.ambient_light_energy = 0.45
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.glow_enabled = true
	env.glow_hdr_threshold = 1.25
	env.glow_intensity = 0.45
	world_env = WorldEnvironment.new()
	world_env.environment = env
	add_child(world_env)

	cam_attrs = CameraAttributesPractical.new()
	camera = Camera3D.new()
	camera.projection = Camera3D.PROJECTION_PERSPECTIVE
	camera.fov = 36.0
	camera.position = Vector3(0.0, 8.8, 13.5)
	camera.rotation_degrees = Vector3(-32.0, 0.0, 0.0)
	camera.attributes = cam_attrs
	camera.current = true
	add_child(camera)

	dir_light = DirectionalLight3D.new()
	dir_light.light_color = Color("#FFE4C0")
	dir_light.light_energy = 1.08
	dir_light.shadow_enabled = true
	dir_light.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	dir_light.rotation_degrees = Vector3(-52.0, -24.0, 0.0)
	add_child(dir_light)

	light_pool = LightPool.new()
	add_child(light_pool)
	light_pool.setup(QualityManager.get_dynamic_light_budget())

	vfx_mgr = ModernVfxManager.new()
	add_child(vfx_mgr)
	vfx_mgr.setup(light_pool)

	glb_loader = GlbDualUvLoader.new()
	add_child(glb_loader.instantiate_glb(SHELL_GLB, true))
	add_child(glb_loader.instantiate_glb(FURNITURE_GLB, true))
	add_child(glb_loader.instantiate_glb(FOREGROUND_GLB, false))


func _build_three_tactical_zones() -> void:
	# Left: VAULT (Amber Gold), Center: SAFE (Electric Teal), Right: RAID (Coral Red)
	var specs := [
		{"x": -5.2, "col": AppConstants.UI_ACCENT_AMBER},
		{"x":  0.0, "col": AppConstants.UI_ACCENT_CYAN},
		{"x":  5.2, "col": AppConstants.UI_ACCENT_CORAL},
	]
	for sp in specs:
		var plane := PlaneMesh.new()
		plane.size = Vector2(4.2, 4.6)
		var mat := StandardMaterial3D.new()
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		var c: Color = sp["col"]
		mat.albedo_color = Color(c.r, c.g, c.b, 0.24)
		mat.emission_enabled = true
		mat.emission = c
		mat.emission_energy_multiplier = 1.45
		var mi := MeshInstance3D.new()
		mi.mesh = plane
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.position = Vector3(float(sp["x"]), 0.025, 0.85)
		add_child(mi)


func _spawn_actors(player_list: Array) -> void:
	var root := Node3D.new()
	add_child(root)
	for i in range(player_list.size()):
		var p: PlayerProfile = player_list[i]
		var actor := ModernCharacterActor.new()
		root.add_child(actor)
		actor.configure(p, Vector3(randf_range(-2.0, 2.0), 0.0, randf_range(-0.5, 2.2)))
		actors.append(actor)
		actors_by_slot[p.slot] = actor
		_scores[p.slot] = 0
		if p.is_local:
			local_actor = actor


func _pick_ai_round_bluffs() -> void:
	var centers: Array[float] = [-5.2, 0.0, 5.2]
	for a in actors:
		if a.is_ai:
			var z_pick: float = centers[randi() % 3]
			_ai_targets[a.slot] = Vector2(z_pick + randf_range(-1.4, 1.4), randf_range(-0.6, 2.4))


func _on_quality_changed(_tier: int) -> void:
	if world_env != null:
		QualityManager.apply_to_environment(world_env.environment, cam_attrs)
	if light_pool != null:
		light_pool.set_budget(QualityManager.get_dynamic_light_budget())


func _process(delta: float) -> void:
	if _phase == "preview":
		_preview_left = maxf(0.0, _preview_left - delta)
		rule_preview_tick.emit(get_display_name(), _preview_left)
		if _preview_left <= 0.0:
			on_gameplay_start()
		return
	if _phase != "playing":
		return

	var move_in := Vector2.ZERO
	if local_actor != null:
		if Input.is_action_pressed("move_left"): move_in.x -= 1.0
		if Input.is_action_pressed("move_right"): move_in.x += 1.0
		if Input.is_action_pressed("move_up"): move_in.y -= 1.0
		if Input.is_action_pressed("move_down"): move_in.y += 1.0

	for a in actors:
		if a.is_ai and not _is_online:
			var tgt: Vector2 = _ai_targets.get(a.slot, Vector2.ZERO)
			var to_t := Vector2(tgt.x - a.position.x, tgt.y - a.position.z)
			a.is_ai = false
			a.step_simulation(delta, to_t.normalized() if to_t.length() > 0.35 else Vector2.ZERO, ARENA_MIN, ARENA_MAX)
			a.is_ai = true
		else:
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
		return

	_round_time = maxf(0.0, _round_time - delta)
	hud_updated.emit(_round_time, _round, 5, _round == 5)
	if _round_time <= 0.0:
		_resolve_offline_round()
		if _round >= 5:
			on_gameplay_end()
		else:
			_round += 1
			_round_time = 10.0
			_pick_ai_round_bluffs()


func _resolve_offline_round() -> void:
	var vault: Array[ModernCharacterActor] = []
	var safe: Array[ModernCharacterActor] = []
	var raid: Array[ModernCharacterActor] = []
	for a in actors:
		if a.position.x < -2.4:
			vault.append(a)
		elif a.position.x > 2.4:
			raid.append(a)
		else:
			safe.append(a)

	var mult := 2 if _round == 5 else 1
	if vault.size() >= 3:
		GlobalPresentationBus.add_trauma(0.42)
		for a in vault:
			a.trigger_hit_flash(0.20)
			_alarms[a.slot] = int(_alarms.get(a.slot, 0)) + 1
			vfx_mgr.spawn_party_burst(a.global_position, AppConstants.UI_ACCENT_CORAL, false)
			actor_chat_requested.emit(a, "🚨 金库超载 0 分!")
	elif not vault.is_empty():
		var share := int(900 / vault.size()) * mult
		for a in vault:
			_scores[a.slot] = int(_scores.get(a.slot, 0)) + share
			_heists[a.slot] = int(_heists.get(a.slot, 0)) + 1
			vfx_mgr.spawn_party_burst(a.global_position, AppConstants.UI_ACCENT_AMBER, false)
			actor_chat_requested.emit(a, "+%d 金库到手!" % share)
		for a in raid:
			_scores[a.slot] = int(_scores.get(a.slot, 0)) + 260 * mult
			_heists[a.slot] = int(_heists.get(a.slot, 0)) + 1
			vfx_mgr.spawn_party_burst(a.global_position, AppConstants.UI_ACCENT_CORAL, true)
			actor_chat_requested.emit(a, "+%d 顺手劫掠!" % (260 * mult))
	for a in safe:
		_scores[a.slot] = int(_scores.get(a.slot, 0)) + 120 * mult
