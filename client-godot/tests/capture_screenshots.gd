extends Node
## Live Visual QA Screenshot Capture Scene (renders real 1280x720 frames via Vulkan Lavapipe / OpenGL3 + Xvfb).

const OUT_DIR := "/out"


func _ready() -> void:
	call_deferred("_capture_all")


func _settle(frames: int = 8) -> void:
	for _i in range(frames):
		await get_tree().process_frame


func _save_shot(filename: String) -> void:
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	if img != null:
		var err := img.save_png(OUT_DIR.path_join(filename))
		print("[SHOT] Saved %s (%dx%d, err=%d)" % [filename, img.get_width(), img.get_height(), err])
	else:
		push_error("[SHOT] Null viewport image for %s" % filename)


func _capture_all() -> void:
	var main_packed := load("res://src/scenes/Main.tscn") as PackedScene
	var main_inst := main_packed.instantiate()
	add_child(main_inst)

	# 1. Modern HD-2D Craft-Beer Tavern Lobby (10 players + pill bubbles + micro-toys + Cycles lightmap!)
	await _settle(14)
	var lobby := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	if lobby != null:
		lobby.actors[0].trigger_wave_and_chat("现代写实 HD-2D · 60 FPS 拉满！")
		if lobby.actors.size() > 2:
			lobby.actors[2].trigger_wave_and_chat("来中央集结区开霓虹炸弹！")
		if lobby.actors.size() > 5:
			lobby.actors[5].trigger_wave_and_chat("这波 Cycles 烘焙质感绝了！")
		lobby.actors[0].trigger_dash()
	await _settle(10)
	await _save_shot("01_modern_tavern_lobby.png")

	# 2. Spotlight Wardrobe Overlay (F8)
	main_inst._open_wardrobe()
	await _settle(6)
	await _save_shot("02_spotlight_wardrobe.png")
	main_inst._wardrobe_overlay.hide_modal()
	await _settle(4)

	# 3. F4 Grayscale Readability Self-Check
	GlobalPresentationBus.toggle_grayscale()
	await _settle(6)
	await _save_shot("03_grayscale_readability.png")
	GlobalPresentationBus.toggle_grayscale()
	await _settle(4)

	# 4. 《高压霓虹炸弹》 FEVER BLACKOUT (last 15s darkened arena + shrinking coral ring + glowing bombs!)
	main_inst.mount_scene(main_inst.NEON_BOMB_SCENE, {
		"online": false,
		"rule_preview_secs": 0.0,
		"duration_secs": 14.5,
	})
	await _settle(18)
	await _save_shot("04_neon_bomb_fever.png")

	# 5. 《10 秒极速博弈站位》 (Vault / Safe / Raid 3 tactical glowing zones!)
	main_inst.mount_scene(main_inst.TACTICAL_ZONES_SCENE, {
		"online": false,
		"rule_preview_secs": 0.0,
		"round_secs": 8.5,
	})
	await _settle(14)
	await _save_shot("05_tactical_zones.png")

	main_inst.queue_free()
	await _settle(2)
	get_tree().quit(0)
