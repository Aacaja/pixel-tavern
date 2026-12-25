class_name SceneMiniGameNeonBomb
extends IMiniGameLifecycle
## First 60-Second High-Frequency Party Mini-Game: 《高压霓虹炸弹》(Spec Section 7.2B & Phase 3).
## Strictly implements `IMiniGameLifecycle` (ZERO coupling to `Scene_TavernLobby` internals!).
## - Reuses Shared Core Kit: dual-UV .glb arena, LightPool (hard cap <= 6), ModernVfxManager, ModernCharacterActor.
## - 3s Rule Preview -> 60s Dash-Pass Hot Potato -> Last 15s FEVER BLACKOUT (lights dim, coral safe ring shrinks).
## - Supports BOTH Online Dedicated Server authoritative state AND Offline 10-player AI play!

const SHELL_GLB := "res://assets/models/static_tavern_shell.glb"
const FURNITURE_GLB := "res://assets/models/static_tavern_furniture.glb"
const FOREGROUND_GLB := "res://assets/models/static_tavern_foreground.glb"

const ARENA_MIN := Vector2(-8.0, -2.0)
const ARENA_MAX := Vector2(8.0, 3.8)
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

var _safe_ring: MeshInstance3D
var _safe_ring_mat: StandardMaterial3D
var _bomb_meshes: Dictionary = {} # bomb_id -> MeshInstance3D

# Match state (driven by Rust ServerCore when online, or local simulation when offline!)
var _is_online_match: bool = false
var _phase: String = "preview" # "preview" | "playing" | "ended"
var _preview_left: float = 3.0
var _time_left: float = MATCH_DURATION
var _fever: bool = false
var _safe_radius: float = 8.4
var _alive_slots: Dictionary = {} # slot -> bool
var _bombs: Array[Dictionary] = [] # [{bomb_id, holder_slot, fuse_secs, pass_cd}]
var _passes_made: Dictionary = {}
var _clutch_passes: Dictionary = {}
var _elim_order: Dictionary = {}
var _elim_seq: int = 0
var _net_send_accum: float = 0.0
var _elapsed: float = 0.0


func get_scene_id() -> String:
	return "scene_minigame_neon_bomb"


func get_display_name() -> String:
	return "高压霓虹炸弹"


func on_load(player_list: Array, match_config: Dictionary = {}) -> void:
	_is_online_match = bool(match_config.get("online", NetworkManager.is_authed))
	_preview_left = float(match_config.get("rule_preview_secs", 3.0))
	_phase = "preview" if _preview_left > 0.05 else "playing"
	_time_left = float(match_config.get("duration_secs", MATCH_DURATION))
	_fever = false
	_safe_radius = 8.4
	_alive_slots.clear()
	_bombs.clear()
	_passes_made.clear()
	_clutch_passes.clear()
	_elim_order.clear()
	_elim_seq = 0

	_setup_camera_and_env()
	_setup_lighting_and_arena()
	_spawn_actors(player_list)
	_build_safe_ring()

	if not _is_online_match:
		_seed_offline_bombs()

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
	hud_updated.emit(_time_left, _count_alive(), actors.size(), _fever)


func on_gameplay_end() -> Dictionary:
	_phase = "ended"
	var standings: Array = []
	for a in actors:
		var alive: bool = bool(_alive_slots.get(a.slot, false))
		var p := PlayerRegistry.get_profile(a.slot)
		var base_score := p.score if p != null else 0
		var surv_pts := 300 if alive else int(_elim_order.get(a.slot, 1)) * 35
		var pass_pts := int(_passes_made.get(a.slot, 0)) * 25 + int(_clutch_passes.get(a.slot, 0)) * 80
		var delta := surv_pts + pass_pts
		var award := "绝境幸存者" if alive else ("极限甩锅手" if int(_clutch_passes.get(a.slot, 0)) > 0 else ("首爆倒霉蛋" if int(_elim_order.get(a.slot, 0)) == 1 else "霓虹跑者"))
		standings.append({
			"slot": a.slot,
			"display_name": a.display_name,
			"delta_score": delta,
			"total_score": base_score + delta,
			"award": award,
		})
	standings.sort_custom(func(a, b): return int(a["delta_score"]) > int(b["delta_score"]))
	var mvp_slot: int = -1
	if not standings.is_empty():
		mvp_slot = int(standings[0]["slot"])
		standings[0]["award"] = "MVP · 拆弹王"
	var result := {
		"game_id": "neon_bomb",
		"mvp_slot": mvp_slot,
		"standings": standings,
	}
	match_finished.emit(result)
	return result


func on_cleanup() -> void:
	if QualityManager.quality_changed.is_connected(_on_quality_changed):
		QualityManager.quality_changed.disconnect(_on_quality_changed)


func apply_server_minigame_state(state: Dictionary) -> void:
	_time_left = float(state.get("time_left", _time_left))
	var next_fever := bool(state.get("fever", false))
	if next_fever and not _fever:
		GlobalPresentationBus.add_trauma(0.45)
	_fever = next_fever
	_safe_radius = float(state.get("safe_radius", _safe_radius))

	var alive_arr: Array = state.get("alive_slots", [])
	for a in actors:
		var was_alive: bool = bool(_alive_slots.get(a.slot, true))
		var is_alive := alive_arr.has(a.slot) or alive_arr.has(float(a.slot))
		_alive_slots[a.slot] = is_alive
		a.visible = is_alive
		if was_alive and not is_alive:
			_trigger_explosion_vfx(a)

	_bombs.clear()
	for b in state.get("bombs", []):
		if b is Dictionary:
			_bombs.append({
				"bomb_id": int(b.get("bomb_id", 1)),
				"holder_slot": int(b.get("holder_slot", 0)),
				"fuse_secs": float(b.get("fuse_secs", 5.0)),
				"pass_cd": float(b.get("pass_cd", 0.0)),
			})
	hud_updated.emit(_time_left, _count_alive(), actors.size(), _fever)


func apply_binary_world_snapshot(players_data: Array) -> void:
	for p in players_data:
		var sl := int(p["slot"])
		var actor: ModernCharacterActor = actors_by_slot.get(sl, null)
		if actor == null or actor.is_local:
			continue
		actor.apply_network_state(p["pos"], int(p["facing_dir"]), int(p["anim_state"]), int(p["held_item_id"]), bool(p["hit_flash"]))


func _setup_camera_and_env() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#0B0E17")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#2C3852")
	env.ambient_light_energy = 0.42
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.05
	env.glow_enabled = true
	env.glow_hdr_threshold = 1.25
	env.glow_intensity = 0.50
	env.glow_bloom = 0.10
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SOFTLIGHT

	world_env = WorldEnvironment.new()
	world_env.environment = env
	add_child(world_env)

	cam_attrs = CameraAttributesPractical.new()
	cam_attrs.dof_blur_far_enabled = true
	cam_attrs.dof_blur_far_distance = 19.0
	cam_attrs.dof_blur_amount = 0.065

	camera = Camera3D.new()
	camera.projection = Camera3D.PROJECTION_PERSPECTIVE
	camera.fov = 36.0
	camera.position = Vector3(0.0, 8.6, 13.4)
	camera.rotation_degrees = Vector3(-32.0, 0.0, 0.0)
	camera.attributes = cam_attrs
	camera.current = true
	add_child(camera)


func _setup_lighting_and_arena() -> void:
	dir_light = DirectionalLight3D.new()
	dir_light.light_color = Color("#FFE4C0")
	dir_light.light_energy = 1.05
	dir_light.shadow_enabled = true
	dir_light.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	dir_light.directional_shadow_max_distance = 32.0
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


func _build_safe_ring() -> void:
	var torus := TorusMesh.new()
	torus.inner_radius = 0.96
	torus.outer_radius = 1.0
	torus.rings = 48
	torus.ring_segments = 8
	_safe_ring_mat = StandardMaterial3D.new()
	_safe_ring_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_safe_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_safe_ring_mat.albedo_color = Color(1.0, 0.35, 0.37, 0.65)
	_safe_ring_mat.emission_enabled = true
	_safe_ring_mat.emission = AppConstants.UI_ACCENT_CORAL
	_safe_ring_mat.emission_energy_multiplier = 2.2

	_safe_ring = MeshInstance3D.new()
	_safe_ring.mesh = torus
	_safe_ring.material_override = _safe_ring_mat
	_safe_ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_safe_ring.position = Vector3(0.0, 0.03, 0.75)
	_safe_ring.visible = false
	add_child(_safe_ring)


func _spawn_actors(player_list: Array) -> void:
	var root_node := Node3D.new()
	root_node.name = "ArenaPlayers"
	add_child(root_node)

	for i in range(player_list.size()):
		var p: PlayerProfile = player_list[i]
		var actor := ModernCharacterActor.new()
		var angle := (float(i) / maxf(1.0, float(player_list.size()))) * TAU
		var spawn := Vector3(cos(angle) * 3.8, 0.0, 0.75 + sin(angle) * 2.0)
		root_node.add_child(actor)
		actor.configure(p, spawn)
		actor.request_party_burst.connect(func(a: ModernCharacterActor, is_dash: bool):
			vfx_mgr.spawn_party_burst(a.global_position, a.primary_color, is_dash)
		)
		actors.append(actor)
		actors_by_slot[p.slot] = actor
		_alive_slots[p.slot] = true
		if p.is_local:
			local_actor = actor


func _seed_offline_bombs() -> void:
	var desired := 2 if _count_alive() >= 5 else (1 if _count_alive() >= 2 else 0)
	var fuse := 6.5 if _fever else 9.0
	while _bombs.size() < desired:
		var cands: Array[int] = []
		for a in actors:
			if bool(_alive_slots.get(a.slot, false)) and not _is_holding_bomb(a.slot):
				cands.append(a.slot)
		if cands.is_empty():
			break
		var pick := cands[randi() % cands.size()]
		_bombs.append({
			"bomb_id": _bombs.size() + 1,
			"holder_slot": pick,
			"fuse_secs": fuse,
			"pass_cd": 0.6,
		})


func _is_holding_bomb(slot: int) -> bool:
	for b in _bombs:
		if int(b["holder_slot"]) == slot:
			return true
	return false


func _count_alive() -> int:
	var n := 0
	for k in _alive_slots.keys():
		if bool(_alive_slots[k]):
			n += 1
	return n


func _trigger_explosion_vfx(victim: ModernCharacterActor) -> void:
	vfx_mgr.spawn_party_burst(victim.global_position, AppConstants.UI_ACCENT_CORAL, false)
	vfx_mgr.spawn_party_burst(victim.global_position + Vector3(0, 0.5, 0), AppConstants.UI_ACCENT_AMBER, false)
	GlobalPresentationBus.add_trauma(0.65)
	GlobalPresentationBus.trigger_hit_stop(0.055)
	actor_chat_requested.emit(victim, "BOOM!! 出局!")


func _on_quality_changed(_tier: int) -> void:
	if world_env != null:
		QualityManager.apply_to_environment(world_env.environment, cam_attrs)
	if light_pool != null:
		light_pool.set_budget(QualityManager.get_dynamic_light_budget())


func _unhandled_input(event: InputEvent) -> void:
	if _phase != "playing" or local_actor == null or not bool(_alive_slots.get(local_actor.slot, false)):
		return
	if event.is_action_pressed("dash"):
		local_actor.trigger_dash()
		GlobalPresentationBus.add_trauma(0.14)
		if _is_online_match:
			NetworkManager.send_minigame_action("pass_pulse", local_actor.position.x, local_actor.position.z)


func _process(delta: float) -> void:
	_elapsed += delta

	if _phase == "preview":
		_preview_left = maxf(0.0, _preview_left - delta)
		rule_preview_tick.emit(get_display_name(), _preview_left)
		if _preview_left <= 0.0:
			on_gameplay_start()
		_update_bomb_visuals(delta)
		return

	if _phase != "playing":
		return

	if GlobalPresentationBus.is_hit_stopped():
		return

	# Local player movement
	var move_in := Vector2.ZERO
	if local_actor != null and bool(_alive_slots.get(local_actor.slot, false)):
		if Input.is_action_pressed("move_left"):
			move_in.x -= 1.0
		if Input.is_action_pressed("move_right"):
			move_in.x += 1.0
		if Input.is_action_pressed("move_up"):
			move_in.y -= 1.0
		if Input.is_action_pressed("move_down"):
			move_in.y += 1.0

	for actor in actors:
		if not bool(_alive_slots.get(actor.slot, false)):
			continue
		if actor.is_ai and not _is_online_match:
			var ai_dir := _compute_bomb_ai_dir(actor)
			actor.is_ai = false
			actor.step_simulation(delta, ai_dir, ARENA_MIN, ARENA_MAX)
			actor.is_ai = true
		else:
			actor.step_simulation(delta, move_in if actor.is_local else Vector2.ZERO, ARENA_MIN, ARENA_MAX)

	# Online 20Hz position upload
	if _is_online_match and local_actor != null:
		_net_send_accum += delta
		if _net_send_accum >= 0.05:
			_net_send_accum = 0.0
			NetworkManager.send_player_input(
				Vector3(local_actor.position.x, local_actor.hop_y, local_actor.position.z),
				local_actor.get_facing_dir(),
				local_actor.get_network_anim_state(),
				4 if _is_holding_bomb(local_actor.slot) else 0
			)
	else:
		_step_offline_bomb_rules(delta)

	# Modern HD-2D Fever Blackout Lighting Transition (dims BOTH real-time key light AND baked lightmap!)
	var target_dir_energy := 0.14 if _fever else 1.05
	dir_light.light_energy = lerpf(dir_light.light_energy, target_dir_energy, 1.0 - exp(-5.0 * delta))
	world_env.environment.ambient_light_energy = lerpf(world_env.environment.ambient_light_energy, 0.10 if _fever else 0.42, 1.0 - exp(-5.0 * delta))
	if glb_loader != null:
		glb_loader.set_global_lightmap_multiplier(0.24 if _fever else 1.0)
	_safe_ring.visible = _fever
	if _fever:
		_safe_ring.scale = Vector3(_safe_radius, 0.15, _safe_radius * 0.65)
		_safe_ring_mat.emission_energy_multiplier = 2.2 + 0.6 * sin(_elapsed * 10.0)

	_update_bomb_visuals(delta)

	var shake := GlobalPresentationBus.sample_camera_shake_offset()
	camera.h_offset = shake.x
	camera.v_offset = shake.y


func _compute_bomb_ai_dir(actor: ModernCharacterActor) -> Vector2:
	var holding := _is_holding_bomb(actor.slot)
	var best_dir := Vector2.ZERO
	if holding:
		var best_dist := 999.0
		for other in actors:
			if other == actor or not bool(_alive_slots.get(other.slot, false)) or _is_holding_bomb(other.slot):
				continue
			var d := actor.position.distance_to(other.position)
			if d < best_dist:
				best_dist = d
				best_dir = Vector2(other.position.x - actor.position.x, other.position.z - actor.position.z)
		if best_dist < 2.6 and randf() < 0.04:
			actor.trigger_dash()
	else:
		# Flee nearest bomb holder & stay inside shrinking Fever ring
		for b in _bombs:
			var holder: ModernCharacterActor = actors_by_slot.get(int(b["holder_slot"]), null)
			if holder != null:
				var away := Vector2(actor.position.x - holder.position.x, actor.position.z - holder.position.z)
				if away.length() < 4.5:
					best_dir += away.normalized()
		var center_pull := Vector2(-actor.position.x, 0.75 - actor.position.z)
		if center_pull.length() > (_safe_radius * 0.75 if _fever else 5.0):
			best_dir += center_pull.normalized() * 1.4
	return best_dir.normalized() if best_dir.length_squared() > 0.01 else Vector2(sin(_elapsed + actor.slot), cos(_elapsed * 0.8 + actor.slot))


func _step_offline_bomb_rules(delta: float) -> void:
	_time_left = maxf(0.0, _time_left - delta)
	if not _fever and _time_left <= FEVER_AT:
		_fever = true
		GlobalPresentationBus.add_trauma(0.45)
	if _fever:
		var t := 1.0 - (_time_left / FEVER_AT)
		_safe_radius = 8.4 - t * 4.6

	for b in _bombs:
		b["pass_cd"] = maxf(0.0, float(b["pass_cd"]) - delta)
		if float(b["pass_cd"]) <= 0.0:
			var holder: ModernCharacterActor = actors_by_slot.get(int(b["holder_slot"]), null)
			if holder != null and bool(_alive_slots.get(holder.slot, false)):
				for other in actors:
					if other == holder or not bool(_alive_slots.get(other.slot, false)) or _is_holding_bomb(other.slot):
						continue
					if Vector2(other.position.x - holder.position.x, other.position.z - holder.position.z).length() <= 1.28:
						var clutch := float(b["fuse_secs"]) <= 2.2
						_passes_made[holder.slot] = int(_passes_made.get(holder.slot, 0)) + 1
						if clutch:
							_clutch_passes[holder.slot] = int(_clutch_passes.get(holder.slot, 0)) + 1
						b["holder_slot"] = other.slot
						b["pass_cd"] = 0.65
						other.trigger_hit_flash(0.16)
						vfx_mgr.spawn_party_burst(other.global_position, AppConstants.UI_ACCENT_CORAL, true)
						actor_chat_requested.emit(other, "接锅！！[!]")
						break

	var exploded: Array[int] = []
	for i in range(_bombs.size()):
		_bombs[i]["fuse_secs"] = maxf(0.0, float(_bombs[i]["fuse_secs"]) - delta)
		if float(_bombs[i]["fuse_secs"]) <= 0.0:
			exploded.append(i)

	for i in range(exploded.size() - 1, -1, -1):
		var b: Dictionary = _bombs[exploded[i]]
		_bombs.remove_at(exploded[i])
		var vslot := int(b["holder_slot"])
		_elim_seq += 1
		_elim_order[vslot] = _elim_seq
		_alive_slots[vslot] = false
		var victim: ModernCharacterActor = actors_by_slot.get(vslot, null)
		if victim != null:
			victim.visible = false
			_trigger_explosion_vfx(victim)

	var alive_n := _count_alive()
	hud_updated.emit(_time_left, alive_n, actors.size(), _fever)

	if _time_left <= 0.0 or alive_n <= 1:
		on_gameplay_end()
	elif not exploded.is_empty():
		_seed_offline_bombs()


func _update_bomb_visuals(_delta: float) -> void:
	# Hide unused bomb meshes, sync pulsing HDR bomb orb + high-priority LightPool glow on carriers!
	var active_ids: Dictionary = {}
	for b in _bombs:
		var bid := int(b["bomb_id"])
		active_ids[bid] = true
		var holder: ModernCharacterActor = actors_by_slot.get(int(b["holder_slot"]), null)
		if holder == null or not holder.visible:
			continue
		var orb: MeshInstance3D = _bomb_meshes.get(bid, null)
		if orb == null:
			orb = MeshInstance3D.new()
			var sph := SphereMesh.new()
			sph.radius = 0.24
			sph.height = 0.48
			orb.mesh = sph
			var mat := StandardMaterial3D.new()
			mat.albedo_color = AppConstants.UI_ACCENT_CORAL
			mat.emission_enabled = true
			mat.emission = AppConstants.UI_ACCENT_CORAL
			mat.emission_energy_multiplier = 3.2
			orb.material_override = mat
			orb.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			add_child(orb)
			_bomb_meshes[bid] = orb

		var fuse := float(b["fuse_secs"])
		var pulse_hz := 18.0 if fuse < 2.5 else 7.0
		var sc := 1.0 + 0.22 * sin(_elapsed * pulse_hz)
		orb.visible = true
		orb.position = holder.position + Vector3(0.0, 2.25 + 0.1 * sin(_elapsed * 5.0), 0.0)
		orb.scale = Vector3.ONE * sc

		# High-priority (3) glowing neon red dynamic light inside hard-capped LightPool!
		light_pool.set_ambient_pulse(
			"neon_bomb_%d" % bid,
			holder.position + Vector3(0.0, 1.5, 0.25),
			AppConstants.UI_ACCENT_CORAL,
			3.2 if _fever else 2.2,
			6.8 if _fever else 5.0,
			3
		)

	for bid in _bomb_meshes.keys():
		if not active_ids.has(bid):
			(_bomb_meshes[bid] as MeshInstance3D).visible = false
