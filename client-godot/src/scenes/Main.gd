extends Node
## Persistent Root Scene & Three-Layer Orchestrator (Spec Section 7.1 & Phase 3).
## Hosts pluggable scenes (`IMiniGameLifecycle`: `Scene_TavernLobby`, `Scene_MiniGame_NeonBomb`),
## 0.8s Modern Geometric Fast-Wipe transitions, fullscreen post-process overlay,
## Modern Party UI (`LobbyHud`, `PartyOverlays`, `ConnectOverlay`, `PillBubblePool`, `PerfHud`).

const LOBBY_SCENE := preload("res://src/scenes/Scene_TavernLobby.tscn")
const NEON_BOMB_SCENE := preload("res://src/scenes/Scene_MiniGame_NeonBomb.tscn")
const TACTICAL_ZONES_SCENE := preload("res://src/scenes/Scene_MiniGame_TacticalZones.tscn")
const LASER_PARTY_SCENE := preload("res://src/scenes/Scene_MiniGame_LaserParty.tscn")
const POST_OVERLAY_SHADER := preload("res://shaders/post_overlays.gdshader")

const PIXEL_PRESETS: Array = [
	{"name": "精致像素", "size": Vector2i(480, 270)},
	{"name": "经典像素", "size": Vector2i(384, 216)},
	{"name": "细腻像素", "size": Vector2i(640, 360)},
]

var _scene_host: SubViewport
var _pixel_display: TextureRect
var _pixel_preset_idx: int = 0
var _active_scene: IMiniGameLifecycle = null
var _ui_layer: CanvasLayer
var _post_rect: ColorRect
var _post_mat: ShaderMaterial
var _bubble_pool: PillBubblePool
var _lobby_hud: LobbyHud
var _party_overlays: PartyOverlays
var _perf_hud: PerfHud
var _connect_overlay: ConnectOverlay
var _wardrobe_overlay: WardrobeOverlay

var _result_return_timer: float = 0.0


func _ready() -> void:
	PlayerRegistry.seed_greybox_roster()

	# Crisp Pixel-Art 3D SubViewport (renders ALL 3D heroes + warm oak tavern onto one unified pixel grid!)
	# Keeps the node name "ActiveSceneHost" directly under Main for 100% test & lifecycle compatibility.
	_scene_host = SubViewport.new()
	_scene_host.name = "ActiveSceneHost"
	_scene_host.own_world_3d = true
	_scene_host.size = PIXEL_PRESETS[_pixel_preset_idx]["size"]
	_scene_host.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_scene_host.msaa_3d = Viewport.MSAA_DISABLED
	_scene_host.screen_space_aa = Viewport.SCREEN_SPACE_AA_DISABLED
	_scene_host.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	add_child(_scene_host)

	# Nearest-neighbor crisp pixel upscaler layer (layer 0 -> behind PostOverlay & crisp HD Modern Party UI!)
	var pixel_layer := CanvasLayer.new()
	pixel_layer.name = "PixelWorldDisplayLayer"
	pixel_layer.layer = 0
	add_child(pixel_layer)

	_pixel_display = TextureRect.new()
	_pixel_display.name = "PixelWorldRect"
	_pixel_display.texture = _scene_host.get_texture()
	_pixel_display.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_pixel_display.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_pixel_display.stretch_mode = TextureRect.STRETCH_SCALE
	_pixel_display.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_pixel_display.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pixel_layer.add_child(_pixel_display)

	# Fullscreen Vignette + F4 Grayscale Readability Inspector + Modern Geometric Wipe Transition
	var post_layer := CanvasLayer.new()
	post_layer.name = "PostOverlayLayer"
	post_layer.layer = 5
	add_child(post_layer)

	_post_mat = ShaderMaterial.new()
	_post_mat.shader = POST_OVERLAY_SHADER
	_post_mat.set_shader_parameter("vignette_strength", 0.20)
	_post_mat.set_shader_parameter("grayscale_amount", 0.0)
	_post_mat.set_shader_parameter("wipe_progress", 0.0)

	_post_rect = ColorRect.new()
	_post_rect.name = "PostOverlayRect"
	_post_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_post_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_post_rect.material = _post_mat
	post_layer.add_child(_post_rect)

	# Modern Party UI Layer (single full-rect Control root so every child anchor centers cleanly at 1280x720!)
	_ui_layer = CanvasLayer.new()
	_ui_layer.name = "ModernPartyUILayer"
	_ui_layer.layer = 10
	add_child(_ui_layer)

	var ui_root := Control.new()
	ui_root.name = "UIRoot"
	ui_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_ui_layer.add_child(ui_root)

	_bubble_pool = PillBubblePool.new()
	_bubble_pool.name = "PillBubblePool"
	ui_root.add_child(_bubble_pool)
	_bubble_pool.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	_lobby_hud = LobbyHud.new()
	_lobby_hud.name = "LobbyHud"
	_lobby_hud.quality_button_pressed.connect(func(): QualityManager.cycle_tier())
	_lobby_hud.grayscale_button_pressed.connect(func(): GlobalPresentationBus.toggle_grayscale())
	_lobby_hud.wipe_preview_pressed.connect(func(): GlobalPresentationBus.play_geometric_wipe())
	_lobby_hud.connect_button_pressed.connect(func(): _connect_overlay.show_modal())
	_lobby_hud.firepower_pressed.connect(_open_firepower)
	_lobby_hud.dj_button_pressed.connect(_on_dj_button_pressed)
	_lobby_hud.play_neon_bomb_pressed.connect(func(): start_minigame("neon_bomb"))
	_lobby_hud.play_tactical_zones_pressed.connect(func(): start_minigame("tactical_zones"))
	_lobby_hud.play_laser_party_pressed.connect(func(): start_minigame("laser_party"))
	_lobby_hud.wardrobe_button_pressed.connect(_open_wardrobe)
	_lobby_hud.pixel_mode_pressed.connect(cycle_pixel_preset)
	_lobby_hud.mute_button_pressed.connect(func(): TavernAudioBus.toggle_mute())
	ui_root.add_child(_lobby_hud)
	_lobby_hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	_party_overlays = PartyOverlays.new()
	_party_overlays.name = "PartyOverlays"
	_party_overlays.skip_result_pressed.connect(func(): return_to_lobby_with_wipe())
	ui_root.add_child(_party_overlays)
	_party_overlays.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	_perf_hud = PerfHud.new()
	_perf_hud.name = "PerfHud"
	ui_root.add_child(_perf_hud)
	_perf_hud.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	_perf_hud.offset_left = -286
	_perf_hud.offset_top = 16
	_perf_hud.offset_right = -18

	_connect_overlay = ConnectOverlay.new()
	_connect_overlay.name = "ConnectOverlay"
	_connect_overlay.connect_submitted.connect(func(url: String, code: String, key: String, pname: String, style: int):
		NetworkManager.connect_dedicated(url, code, key, pname, style)
	)
	_connect_overlay.disconnect_requested.connect(func():
		NetworkManager.disconnect_dedicated()
		PlayerRegistry.seed_greybox_roster()
		return_to_lobby_with_wipe()
	)
	_connect_overlay.chat_submitted.connect(_on_local_chat_submitted)
	ui_root.add_child(_connect_overlay)
	_connect_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	_wardrobe_overlay = WardrobeOverlay.new()
	_wardrobe_overlay.name = "WardrobeOverlay"
	_wardrobe_overlay.profile_applied.connect(_on_wardrobe_applied)
	_wardrobe_overlay.preview_emote_requested.connect(func(anim_name: String):
		if _active_scene is SceneTavernLobby:
			var lobby := _active_scene as SceneTavernLobby
			if lobby.local_actor != null:
				lobby.local_actor.trigger_emote(anim_name, 3.0)
	)
	ui_root.add_child(_wardrobe_overlay)
	_wardrobe_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	GlobalPresentationBus.grayscale_toggled.connect(_on_grayscale_toggled)
	GlobalPresentationBus.wipe_progress_changed.connect(_on_wipe_progress)

	NetworkManager.welcome_received.connect(_on_server_snapshot)
	NetworkManager.full_snapshot_received.connect(_on_server_snapshot)
	NetworkManager.world_binary_snapshot.connect(_on_binary_world_snapshot)
	NetworkManager.chat_bubble_received.connect(_on_server_chat_bubble)
	NetworkManager.dj_updated.connect(_on_server_dj_updated)
	NetworkManager.toys_updated.connect(_on_server_toys_updated)
	NetworkManager.vote_updated.connect(_on_server_vote_updated)
	NetworkManager.scene_transition_received.connect(_on_server_scene_transition)
	NetworkManager.minigame_state_received.connect(_on_server_minigame_state)
	NetworkManager.match_result_received.connect(_on_match_result)
	NetworkManager.server_error.connect(_on_server_error)

	mount_scene(LOBBY_SCENE)


func mount_scene(packed_scene: PackedScene, match_config: Dictionary = {}) -> void:
	if _active_scene != null:
		_active_scene.on_cleanup()
		_active_scene.queue_free()
		_active_scene = null

	_result_return_timer = 0.0
	_party_overlays.hide_all()

	var inst := packed_scene.instantiate() as IMiniGameLifecycle
	_scene_host.add_child(inst)
	inst.on_load(PlayerRegistry.get_all_profiles(), match_config)
	_active_scene = inst

	if inst is SceneTavernLobby:
		var lobby := inst as SceneTavernLobby
		_lobby_hud.set_lobby_controls_visible(true)
		_bubble_pool.setup(lobby.camera, lobby.actors)
		lobby.actors_roster_rebuilt.connect(func(new_actors: Array[ModernCharacterActor]):
			_bubble_pool.setup(lobby.camera, new_actors)
		)
		lobby.actor_chat_requested.connect(func(actor: ModernCharacterActor, txt: String):
			_bubble_pool.show_bubble(actor, txt)
		)
		lobby.dj_mood_changed.connect(func(track_name: String, _col: Color):
			_lobby_hud.set_dj_label(track_name)
		)
		lobby.spatial_prompt_changed.connect(func(txt: String):
			_lobby_hud.set_spatial_prompt(txt)
		)
		lobby.request_launch_minigame.connect(func(game_id: String):
			start_minigame(game_id)
		)
		_perf_hud.bind_sources(
			lobby.light_pool,
			lobby.vfx_mgr,
			_bubble_pool,
			lobby.glb_loader.last_validated_uv2_surfaces,
			lobby.glb_loader.last_loaded_surfaces
		)
	elif inst is SceneMiniGameNeonBomb:
		var nb := inst as SceneMiniGameNeonBomb
		_lobby_hud.set_lobby_controls_visible(false)
		_bubble_pool.setup(nb.camera, nb.actors)
		nb.rule_preview_tick.connect(func(title: String, secs: float):
			_party_overlays.show_rule_preview(title, secs)
		)
		nb.rule_preview_done.connect(func():
			_party_overlays.hide_rule_preview()
		)
		nb.hud_updated.connect(func(tl: float, alive: int, total: int, fever: bool):
			_party_overlays.update_match_hud(tl, alive, total, fever)
		)
		nb.actor_chat_requested.connect(func(actor: ModernCharacterActor, txt: String):
			_bubble_pool.show_bubble(actor, txt)
		)
		nb.match_finished.connect(_on_match_result)
		_perf_hud.bind_sources(
			nb.light_pool,
			nb.vfx_mgr,
			_bubble_pool,
			nb.glb_loader.last_validated_uv2_surfaces,
			nb.glb_loader.last_loaded_surfaces
		)
	elif inst is SceneMiniGameTacticalZones:
		var tz := inst as SceneMiniGameTacticalZones
		_lobby_hud.set_lobby_controls_visible(false)
		_bubble_pool.setup(tz.camera, tz.actors)
		tz.rule_preview_tick.connect(func(title: String, secs: float):
			_party_overlays.show_rule_preview(title, secs)
		)
		tz.rule_preview_done.connect(func():
			_party_overlays.hide_rule_preview()
		)
		tz.hud_updated.connect(func(tl: float, r_idx: int, total_r: int, fever: bool):
			_party_overlays.update_match_hud(tl, r_idx, total_r, fever)
		)
		tz.actor_chat_requested.connect(func(actor: ModernCharacterActor, txt: String):
			_bubble_pool.show_bubble(actor, txt)
		)
		tz.match_finished.connect(_on_match_result)
		_perf_hud.bind_sources(
			tz.light_pool,
			tz.vfx_mgr,
			_bubble_pool,
			tz.glb_loader.last_validated_uv2_surfaces,
			tz.glb_loader.last_loaded_surfaces
		)
	elif inst is SceneMiniGameLaserParty:
		var lp := inst as SceneMiniGameLaserParty
		_lobby_hud.set_lobby_controls_visible(false)
		_bubble_pool.setup(lp.camera, lp.actors)
		lp.rule_preview_tick.connect(func(title: String, secs: float):
			_party_overlays.show_rule_preview(title, secs)
		)
		lp.rule_preview_done.connect(func():
			_party_overlays.hide_rule_preview()
		)
		lp.hud_updated.connect(func(tl: float, alive: int, total: int, fever: bool):
			_party_overlays.update_match_hud(tl, alive, total, fever)
		)
		lp.actor_chat_requested.connect(func(actor: ModernCharacterActor, txt: String):
			_bubble_pool.show_bubble(actor, txt)
		)
		lp.match_finished.connect(_on_match_result)
		_perf_hud.bind_sources(
			lp.light_pool,
			lp.vfx_mgr,
			_bubble_pool,
			lp.glb_loader.last_validated_uv2_surfaces,
			lp.glb_loader.last_loaded_surfaces
		)


func start_minigame(game_id: String, rule_preview_secs: float = 3.0, duration_secs: float = 60.0) -> void:
	if NetworkManager.is_authed:
		var code := 0
		if game_id == "tactical_zones":
			code = 1
		elif game_id == "laser_party":
			code = 2
		NetworkManager.send_lobby_action("force_start_minigame", 0.0, 0.0, code)
		return
	GlobalPresentationBus.play_geometric_wipe(func():
		if game_id == "tactical_zones":
			mount_scene(TACTICAL_ZONES_SCENE, {"online": false, "rule_preview_secs": rule_preview_secs})
		elif game_id == "laser_party":
			mount_scene(LASER_PARTY_SCENE, {
				"online": false,
				"rule_preview_secs": rule_preview_secs,
				"duration_secs": duration_secs,
			})
		else:
			mount_scene(NEON_BOMB_SCENE, {
				"online": false,
				"rule_preview_secs": rule_preview_secs,
				"duration_secs": duration_secs,
			})
	)


func _open_wardrobe() -> void:
	_wardrobe_overlay.open_for(PlayerRegistry.get_profile(PlayerRegistry.local_slot))


func _on_wardrobe_applied(new_name: String, outfit_style: int, color_idx: int) -> void:
	var prof := PlayerRegistry.get_profile(PlayerRegistry.local_slot)
	if prof != null:
		prof.display_name = new_name
		prof.outfit_style = outfit_style % 5
		prof.primary_color = AppConstants.get_player_color(color_idx)
		prof.accent_color = AppConstants.get_player_color((color_idx + 3) % AppConstants.MAX_PLAYERS)
		PlayerRegistry.roster_changed.emit()
	if NetworkManager.is_authed:
		NetworkManager.send_update_profile(new_name, outfit_style)
	elif _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).rebuild_actors(PlayerRegistry.get_all_profiles())


func return_to_lobby_with_wipe() -> void:
	_result_return_timer = 0.0
	GlobalPresentationBus.play_geometric_wipe(func():
		mount_scene(LOBBY_SCENE)
	)


func _on_dj_button_pressed() -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).cycle_dj_mood()


func _on_server_snapshot(snapshot: Dictionary) -> void:
	_connect_overlay.hide_modal()
	PlayerRegistry.apply_server_snapshot(snapshot)
	var pos_map: Dictionary = {}
	for item in snapshot.get("players", []):
		if item is Dictionary:
			pos_map[int(item.get("slot", 0))] = Vector3(
				float(item.get("x", 0.0)),
				float(item.get("y", 0.0)),
				float(item.get("z", 0.0))
			)
	if _active_scene is SceneTavernLobby:
		var lobby := _active_scene as SceneTavernLobby
		lobby.rebuild_actors(PlayerRegistry.get_all_profiles(), pos_map)
		if snapshot.has("dj"):
			lobby.apply_dj_state(snapshot["dj"])
		if snapshot.has("toys"):
			lobby.apply_toys_sync(snapshot["toys"])
		if snapshot.has("vote"):
			lobby.apply_vote_state(snapshot["vote"])


func _on_binary_world_snapshot(_seq_tick: int, players: Array) -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).apply_binary_world_snapshot(players)
	elif _active_scene is SceneMiniGameNeonBomb:
		(_active_scene as SceneMiniGameNeonBomb).apply_binary_world_snapshot(players)
	elif _active_scene is SceneMiniGameTacticalZones:
		(_active_scene as SceneMiniGameTacticalZones).apply_binary_world_snapshot(players)
	elif _active_scene is SceneMiniGameLaserParty:
		(_active_scene as SceneMiniGameLaserParty).apply_binary_world_snapshot(players)


func _on_server_chat_bubble(slot: int, _display_name: String, text: String) -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).show_slot_chat(slot, text)


func _on_server_dj_updated(dj: Dictionary) -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).apply_dj_state(dj)


func _on_server_toys_updated(toys: Array) -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).apply_toys_sync(toys)


func _on_server_vote_updated(vote: Dictionary) -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).apply_vote_state(vote)


func _on_server_scene_transition(scene_id: String, _game_id: String, rule_preview_secs: float) -> void:
	GlobalPresentationBus.play_geometric_wipe(func():
		if scene_id == "scene_minigame_neon_bomb":
			mount_scene(NEON_BOMB_SCENE, {"online": true, "rule_preview_secs": rule_preview_secs})
		elif scene_id == "scene_minigame_tactical_zones":
			mount_scene(TACTICAL_ZONES_SCENE, {"online": true, "rule_preview_secs": rule_preview_secs})
		elif scene_id == "scene_minigame_laser_party":
			mount_scene(LASER_PARTY_SCENE, {"online": true, "rule_preview_secs": rule_preview_secs})
		else:
			mount_scene(LOBBY_SCENE)
	)


func _on_server_minigame_state(state: Dictionary) -> void:
	if _active_scene is SceneMiniGameNeonBomb:
		(_active_scene as SceneMiniGameNeonBomb).apply_server_minigame_state(state)
	elif _active_scene is SceneMiniGameTacticalZones:
		(_active_scene as SceneMiniGameTacticalZones).apply_server_minigame_state(state)
	elif _active_scene is SceneMiniGameLaserParty:
		(_active_scene as SceneMiniGameLaserParty).apply_server_minigame_state(state)


func _on_match_result(result: Dictionary) -> void:
	var standings: Array = result.get("standings", [])
	for s in standings:
		if s is Dictionary:
			var prof := PlayerRegistry.get_profile(int(s.get("slot", 0)))
			if prof != null:
				prof.score = int(s.get("total_score", prof.score))
	var mvp = result.get("mvp_slot", null)
	if mvp != null and int(mvp) >= 0:
		PlayerRegistry.set_mvp(int(mvp))

	_result_return_timer = 8.0
	TavernAudioBus.play_sfx("victory", 0.02)
	_party_overlays.show_match_result(standings, _result_return_timer)


func _on_server_error(_code: String, message: String) -> void:
	_connect_overlay.show_error(message)


func _open_firepower() -> void:
	var url := NetworkManager.firepower_url(
		NetworkManager.endpoint_url,
		NetworkManager.room_code if NetworkManager.is_authed else "",
		OS.get_environment("TAVERN_FIREPOWER_URL")
	)
	if url.is_empty():
		_connect_overlay.show_error("请检查专服地址，或将 TAVERN_FIREPOWER_URL 设为网页服务的 HTTP 或 HTTPS 地址。")
	elif OS.shell_open(url) != OK:
		_connect_overlay.show_error("浏览器打开失败，请手动访问 " + url)


func _on_local_chat_submitted(text: String) -> void:
	if NetworkManager.is_authed:
		NetworkManager.send_chat(text)
	elif _active_scene is SceneTavernLobby:
		var lobby := _active_scene as SceneTavernLobby
		if lobby.local_actor != null:
			lobby.local_actor.trigger_wave_and_chat(text)


func _process(delta: float) -> void:
	if _active_scene is SceneTavernLobby:
		(_active_scene as SceneTavernLobby).input_blocked = _connect_overlay.is_typing() or _wardrobe_overlay.is_open()
	if _result_return_timer > 0.0:
		_result_return_timer = maxf(0.0, _result_return_timer - delta)
		_party_overlays.update_result_countdown(_result_return_timer)
		if _result_return_timer <= 0.0 and not NetworkManager.is_authed:
			return_to_lobby_with_wipe()


func _on_grayscale_toggled(enabled: bool) -> void:
	_post_mat.set_shader_parameter("grayscale_amount", 1.0 if enabled else 0.0)


func _on_wipe_progress(p: float) -> void:
	_post_mat.set_shader_parameter("wipe_progress", p)


func cycle_pixel_preset() -> void:
	_pixel_preset_idx = (_pixel_preset_idx + 1) % PIXEL_PRESETS.size()
	var preset: Dictionary = PIXEL_PRESETS[_pixel_preset_idx]
	_scene_host.size = preset["size"]
	if _lobby_hud != null:
		_lobby_hud.set_pixel_label(str(preset["name"]))


func set_pixel_preset(idx: int) -> void:
	_pixel_preset_idx = posmod(idx, PIXEL_PRESETS.size())
	var preset: Dictionary = PIXEL_PRESETS[_pixel_preset_idx]
	_scene_host.size = preset["size"]
	if _lobby_hud != null:
		_lobby_hud.set_pixel_label(str(preset["name"]))


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		var key := (event as InputEventKey).keycode
		if key == KEY_F3:
			cycle_pixel_preset()
			return
		elif key == KEY_M and not _connect_overlay.is_typing() and not _wardrobe_overlay.is_open():
			TavernAudioBus.toggle_mute()
			return
		elif key == KEY_F2:
			if _connect_overlay.is_typing():
				_connect_overlay.hide_modal()
			else:
				_connect_overlay.show_modal()
			return
		elif key == KEY_F7:
			if _active_scene is SceneTavernLobby and not _connect_overlay.is_typing() and not _wardrobe_overlay.is_open():
				start_minigame("neon_bomb")
			return
		elif key == KEY_F8:
			if _wardrobe_overlay.is_open():
				_wardrobe_overlay.hide_modal()
			elif not _connect_overlay.is_typing():
				_open_wardrobe()
			return
		elif key == KEY_F9:
			if _active_scene is SceneTavernLobby and not _connect_overlay.is_typing() and not _wardrobe_overlay.is_open():
				start_minigame("tactical_zones")
			return
		elif key == KEY_F10:
			if _active_scene is SceneTavernLobby and not _connect_overlay.is_typing() and not _wardrobe_overlay.is_open():
				start_minigame("laser_party")
			return
		elif key == KEY_ENTER or key == KEY_KP_ENTER:
			if not _connect_overlay.is_typing() and not _wardrobe_overlay.is_open():
				_connect_overlay.open_chat()
				return
		elif key == KEY_ESCAPE:
			if _connect_overlay.is_typing() or _wardrobe_overlay.is_open():
				_connect_overlay.hide_modal()
				_connect_overlay.close_chat()
				_wardrobe_overlay.hide_modal()
				return

	if _connect_overlay.is_typing() or _wardrobe_overlay.is_open():
		return

	if event.is_action_pressed("toggle_perf"):
		_perf_hud.visible = not _perf_hud.visible
	elif event.is_action_pressed("toggle_grayscale"):
		GlobalPresentationBus.toggle_grayscale()
	elif event.is_action_pressed("cycle_quality"):
		QualityManager.cycle_tier()
	elif event.is_action_pressed("trigger_wipe"):
		GlobalPresentationBus.play_geometric_wipe()
		return

	# Click-to-Move on tavern floor (left click outside modals/HUD buttons)
	if event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_LEFT and mb.pressed and _active_scene is SceneTavernLobby:
			(_active_scene as SceneTavernLobby).handle_screen_click(mb.position, get_viewport().get_visible_rect().size)
			return

	# Forward gameplay hotkeys cleanly into the PixelWorld SubViewport!
	if _scene_host != null:
		_scene_host.push_input(event)
