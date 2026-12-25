extends Node
## Automated Phase 3 Full Closed-Loop Verification Scene (`Phase3LoopSmokeTest.tscn`).
## Verifies the complete Phase 3 integration:
##   1. Modern Tavern Lobby micro-toys (DJ mood cycle, craft mugs, rolling keg barrel).
##   2. Pluggable IMiniGameLifecycle transition via Modern Geometric Wipe -> Scene_MiniGame_NeonBomb.
##   3. Rule Preview -> Gameplay -> MatchResult Podium (MVP & Awards) -> Return to Lobby with MVP halo.
##   4. Live Rust Dedicated Server DJ + Toys + NeonBomb scene transition sync when `DEDICATED_WS_URL` is set.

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
	print("=== Pixel Tavern v3 — Phase 3 Full Closed-Loop Verification ===")

	var main_packed := load("res://src/scenes/Main.tscn") as PackedScene
	var main_inst := main_packed.instantiate()
	add_child(main_inst)
	await get_tree().process_frame
	await get_tree().process_frame

	# 1. Verify Lobby micro-toys & DJ cycle
	var lobby := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	_assert(lobby != null, "Initial scene is Scene_TavernLobby")
	_assert(lobby._toy_nodes.size() == 3, "All 3 interactive tavern micro-toys spawned (mugs + keg barrel)")
	var prev_dj := lobby._dj_track_name
	lobby.cycle_dj_mood()
	_assert(lobby._dj_track_name != prev_dj, "DJ booth cycled track & lighting mood (%s -> %s)" % [prev_dj, lobby._dj_track_name])

	# 2. Transition directly into Scene_MiniGame_NeonBomb via IMiniGameLifecycle
	main_inst.mount_scene(main_inst.NEON_BOMB_SCENE, {
		"online": false,
		"rule_preview_secs": 0.05,
		"duration_secs": 16.0,
	})
	await get_tree().process_frame
	await get_tree().process_frame

	var nb := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneMiniGameNeonBomb
	_assert(nb != null and nb.get_scene_id() == "scene_minigame_neon_bomb", "Mounted Scene_MiniGame_NeonBomb via IMiniGameLifecycle")
	_assert(nb.actors.size() == 10, "10 players spawned in Neon Bomb arena")
	_assert(nb.light_pool.get_active_count() <= AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX, "Neon Bomb dynamic lights stay within hard cap (<= 6)")

	# 3. Complete match -> verify MatchResult Podium & MVP halo assignment
	var res: Dictionary = nb.on_gameplay_end()
	await get_tree().process_frame
	var standings: Array = res.get("standings", [])
	_assert(standings.size() == 10, "MatchResult generated ranked standings for all 10 players")
	var mvp_slot := int(res.get("mvp_slot", -1))
	_assert(mvp_slot >= 0 and PlayerRegistry.get_profile(mvp_slot).is_mvp, "MVP halo persisted in PlayerRegistry for slot %d" % mvp_slot)

	# 4. Return to Tavern Lobby cleanly
	main_inst.mount_scene(main_inst.LOBBY_SCENE)
	await get_tree().process_frame
	var lobby_back := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	_assert(lobby_back != null and lobby_back.actors_by_slot[mvp_slot].is_mvp, "Returned cleanly to Scene_TavernLobby with winner MVP halo active!")

	# 5. Live Dedicated Server Phase 3 check (DJ + Toys + NeonBomb transition) if server URL provided
	var ws_url := OS.get_environment("DEDICATED_WS_URL")
	if not ws_url.is_empty():
		var dj_rx := [""]
		var scene_rx := [""]
		NetworkManager.dj_updated.connect(func(d): dj_rx[0] = str(d.get("track_name", "")))
		NetworkManager.scene_transition_received.connect(func(sid, _gid, _r): scene_rx[0] = sid)
		NetworkManager.connect_dedicated(ws_url, "P3ROOM", OS.get_environment("DEDICATED_AUTH_KEY"), "Host", 0, 0)
		for _i in range(30):
			await get_tree().create_timer(0.05).timeout
			if NetworkManager.is_authed:
				break
		_assert(NetworkManager.is_authed, "Connected to live Dedicated Server for Phase 3 check")
		NetworkManager.send_lobby_action("dj_cycle")
		NetworkManager.send_lobby_action("throw_mug", 2.0, 0.5)
		NetworkManager.send_lobby_action("force_start_minigame")
		for _i in range(30):
			await get_tree().create_timer(0.05).timeout
			if not dj_rx[0].is_empty() and not scene_rx[0].is_empty():
				break
		_assert(not dj_rx[0].is_empty(), "Dedicated server synced DJ mood change (%s)" % dj_rx[0])
		_assert(scene_rx[0] == "scene_minigame_neon_bomb", "Dedicated server triggered authoritative SceneTransition -> %s" % scene_rx[0])
		NetworkManager.disconnect_dedicated()

	main_inst.queue_free()
	await get_tree().process_frame

	if _failures.is_empty():
		print("=== ALL PHASE 3 CLOSED-LOOP CHECKS PASSED ===")
		get_tree().quit(0)
	else:
		printerr("=== PHASE 3 VERIFICATION FAILED (%d errors) ===" % _failures.size())
		get_tree().quit(1)
