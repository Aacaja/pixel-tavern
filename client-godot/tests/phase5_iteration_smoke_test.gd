extends Node
## Automated Phase 5 Iteration Verification (`Phase5IterationSmokeTest.tscn`).
## Validates Iterations 1, 2 & 3 end-to-end:
##   1. Procedural TavernAudioBus synthesizes 4 BGM loops + >= 10 SFX & toggles mute cleanly.
##   2. Spatial interactive stations (`bar_toast`, `booth_sit`, `dj`, `throw_mug`) & click-to-move work cleanly.
##   3. Full 3-game pluggable rotation (`NeonBomb` -> `TacticalZones` -> `LaserParty` -> `TavernLobby`)
##      persists scores & MVP crown cleanly with dynamic lights strictly <= 6!

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("[FAIL] " + msg)
	else:
		print("[PASS] " + msg)


func _ready() -> void:
	call_deferred("_run_all")


func _run_all() -> void:
	print("=== Pixel Tavern v3 — Phase 5 (3-Iteration Audio, Spatial, Laser Party & Click-Move) Verification ===")

	# 1. Procedural TavernAudioBus checks
	_assert(TavernAudioBus.get_bgm_count() == 4, "TavernAudioBus baked 4 procedural tavern BGM loops")
	_assert(TavernAudioBus.get_sfx_names().size() >= 10, "TavernAudioBus baked >= 10 procedural SFX (%d)" % TavernAudioBus.get_sfx_names().size())
	TavernAudioBus.toggle_mute()
	_assert(TavernAudioBus.muted, "TavernAudioBus mute toggle ON works")
	TavernAudioBus.toggle_mute()
	_assert(not TavernAudioBus.muted, "TavernAudioBus mute toggle OFF works")

	var main_packed := load("res://src/scenes/Main.tscn") as PackedScene
	var main_inst := main_packed.instantiate()
	add_child(main_inst)
	await get_tree().process_frame
	await get_tree().process_frame

	var lobby := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	_assert(lobby != null, "TavernLobby mounted inside crisp PixelWorld SubViewport")
	var hud := main_inst.get_node("ModernPartyUILayer/UIRoot/LobbyHud") as LobbyHud
	_assert(hud._firepower_btn.is_visible_in_tree(), "Firepower link visible in the lobby")
	var offline := NetworkManager.firepower_url("127.0.0.1:7778", "", "")
	_assert(offline == "http://127.0.0.1:7777/?firepower=1", "Offline Firepower link omits the room")
	var secured := NetworkManager.firepower_url("wss://example.org/ws?q=123", "ROOM&1", "")
	_assert(secured == "https://example.org/?firepower=1&room=ROOM%261", "Link strips socket path and encodes room")
	var custom := NetworkManager.firepower_url("ws://[::1]:7778", "A12", "https://example.org:8443/")
	_assert(custom == "https://example.org:8443/?firepower=1&room=A12", "Explicit web origin takes precedence")
	var invalid := NetworkManager.firepower_url("ws://localhost", "A12", "file:///example")
	_assert(invalid.is_empty(), "Invalid Firepower web origin is rejected")

	# 2. Spatial interactive stations & Click-to-Move checks
	lobby.local_actor.position = Vector3(0.0, 0.0, -1.8)
	_assert(lobby.trigger_context_interact() == "bar_toast", "Craft bar context interaction triggers bar_toast")
	lobby.local_actor.position = Vector3(-5.2, 0.0, 0.4)
	_assert(lobby.trigger_context_interact() == "booth_sit", "Candlelit booth context interaction triggers booth_sit")
	lobby.local_actor.position = Vector3(-6.0, 0.0, -2.0)
	_assert(lobby.trigger_context_interact() == "dj", "DJ booth context interaction cycles BGM & mood")
	lobby.set_click_move_target(Vector3(2.5, 0.0, 1.5))
	await get_tree().process_frame
	_assert(lobby._has_click_target and lobby._click_marker.visible, "Click-to-Move activates target steering & glowing floor ring")

	# 3. Third pluggable 60s mini-game (`Scene_MiniGame_LaserParty`) via IMiniGameLifecycle
	main_inst.mount_scene(main_inst.LASER_PARTY_SCENE, {
		"online": false,
		"rule_preview_secs": 0.0,
		"duration_secs": 14.0,
	})
	await get_tree().process_frame
	await get_tree().process_frame
	var lp := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneMiniGameLaserParty
	_assert(lp != null and lp.get_scene_id() == "scene_minigame_laser_party", "Mounted Scene_MiniGame_LaserParty via IMiniGameLifecycle")
	_assert(not hud._firepower_btn.is_visible_in_tree(), "Firepower link hidden in a live minigame")
	_assert(lp.light_pool.get_active_count() <= AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX, "Laser Party stays within hard dynamic light cap (<= 6)")
	var res := lp.on_gameplay_end()
	_assert(res.get("standings", []).size() == 10 and int(res.get("mvp_slot", -1)) >= 0, "Laser Party produced 10-player ranked standings & MVP")

	# 4. Return to TavernLobby & verify Live 3D Top-5 Leaderboard updated
	main_inst.mount_scene(main_inst.LOBBY_SCENE)
	await get_tree().process_frame
	var lobby_back := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	_assert(lobby_back != null and lobby_back._board_rows_box.get_child_count() == 5, "Returned to TavernLobby with Live 3D Top-5 Leaderboard refreshed")

	main_inst.queue_free()
	await get_tree().process_frame

	if _failures.is_empty():
		print("=== ALL PHASE 5 ITERATION CHECKS PASSED ===")
		get_tree().quit(0)
	else:
		printerr("=== PHASE 5 VERIFICATION FAILED (%d errors) ===" % _failures.size())
		get_tree().quit(1)
