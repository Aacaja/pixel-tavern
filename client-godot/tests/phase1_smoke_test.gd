extends Node
## Automated Phase 1 Headless Verification Scene (run via `godot --headless --path client-godot res://tests/Phase1SmokeTest.tscn`).
## Boots the full Godot 4.4 Autoload stack cleanly and validates all Phase 1 QA Redlines:
##   1. Dual-UV .glb meshes load cleanly with both UV1 & UV2 on every surface (Zero missing UV2).
##   2. Global PPU == 32.0 and 10 unique player colors configured.
##   3. LightPool enforces hard ceiling (<= 6) even under 20 simultaneous VFX burst requests.
##   4. ObjectPool reuses instances cleanly without unbounded allocation.
##   5. Scene_TavernLobby instantiates 10 actors, runs simulation ticks, and switches all 3 Quality tiers cleanly.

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
	print("=== Pixel Tavern v3 — Phase 1 Headless Verification ===")

	# 1. Verify global constants & 10-player palette
	_assert(is_equal_approx(AppConstants.PPU, 32.0), "Global PPU strictly locked at 32.0 px/m")
	_assert(AppConstants.PLAYER_COLORS.size() == 10, "10 distinct player colors registered")
	_assert(AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX <= 6, "Dynamic light pool hard cap <= 6")

	# 2. Verify ObjectPool zero-GC reuse
	var created_count := [0]
	var pool := ObjectPool.new(
		func():
			created_count[0] += 1
			return {"id": created_count[0]},
		func(_x): pass,
		4,
		6
	)
	var held := []
	for _i in range(10):
		held.append(pool.acquire())
	_assert(created_count[0] <= 6, "ObjectPool respects hard max_capacity=6 (created=%d)" % created_count[0])
	pool.release_all()
	_assert(pool.active_count() == 0 and pool.free_count() == 6, "ObjectPool release_all returns all items cleanly")

	# 3. Verify LightPool hard ceiling under 20 burst stress requests
	var lp := LightPool.new()
	add_child(lp)
	lp.setup(4)
	var granted := 0
	for i in range(20):
		if lp.request_flash(Vector3(i, 1.0, 0.0), Color.ORANGE, 2.0, 5.0, 1.0, 1):
			granted += 1
	_assert(granted == 4 and lp.get_active_count() == 4, "LightPool strictly caps active dynamic lights to 4 under 20 requests (active=%d)" % lp.get_active_count())
	lp.queue_free()

	# 4. Verify Main + Scene_TavernLobby full instantiation, dual-UV .glb surfaces & 10 actors
	var main_packed := load("res://src/scenes/Main.tscn") as PackedScene
	_assert(main_packed != null, "Main.tscn loaded cleanly")
	var main_inst := main_packed.instantiate()
	add_child(main_inst)

	await get_tree().process_frame
	await get_tree().process_frame

	var lobby := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	_assert(lobby != null, "Scene_TavernLobby mounted via IMiniGameLifecycle")
	_assert(lobby.actors.size() == 10, "Exactly 10 Modern HD-2D actors spawned (count=%d)" % lobby.actors.size())
	_assert(lobby.glb_loader.last_loaded_surfaces > 0, "Dual-UV .glb surfaces loaded (count=%d)" % lobby.glb_loader.last_loaded_surfaces)
	_assert(
		lobby.glb_loader.last_validated_uv2_surfaces == lobby.glb_loader.last_loaded_surfaces,
		"100%% of static .glb surfaces validated with BOTH UV1 and UV2 (%d/%d)" % [
			lobby.glb_loader.last_validated_uv2_surfaces,
			lobby.glb_loader.last_loaded_surfaces,
		]
	)

	# 5. Simulate bursts, chat bubbles, grayscale toggle, geometric wipe & cycle all 3 quality presets
	GlobalPresentationBus.toggle_grayscale()
	GlobalPresentationBus.toggle_grayscale()
	for tier in range(3):
		QualityManager.set_tier(tier)
		for actor in lobby.actors:
			actor.trigger_wave_and_chat("Stress test tick")
			actor.trigger_dash()
		await get_tree().process_frame

	_assert(
		lobby.light_pool.get_active_count() <= AppConstants.DYNAMIC_LIGHT_POOL_HARD_MAX,
		"Post-stress active dynamic lights within hard cap (%d <= 6)" % lobby.light_pool.get_active_count()
	)
	_assert(
		lobby.vfx_mgr.get_pool_total() <= 24,
		"ModernVfxManager particle pool stayed bounded (total=%d)" % lobby.vfx_mgr.get_pool_total()
	)

	main_inst.queue_free()
	await get_tree().process_frame

	if _failures.is_empty():
		print("=== ALL PHASE 1 VERIFICATION CHECKS PASSED ===")
		get_tree().quit(0)
	else:
		printerr("=== PHASE 1 VERIFICATION FAILED (%d errors) ===" % _failures.size())
		get_tree().quit(1)
