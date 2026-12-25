extends Node
## Live Visual QA Screenshot Capture Scene (renders real 1280x720 frames via OpenGL3 + Xvfb).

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

	# 1. Warm Wood-Floor Night Tavern Lobby + 10 Real Blender 3D Fantasy Heroes showing varied animations!
	await _settle(14)
	var lobby := main_inst.get_node("ActiveSceneHost").get_child(0) as SceneTavernLobby
	if lobby != null:
		# Arrange heroes cleanly on the warm oak floor & woven tapestry rug performing distinct 3D poses!
		var showcase_spots: Array = [
			{"pos": Vector3(-0.3, 0.0, 0.9),  "anim": "Wave",   "yaw": 12.0,  "t": 0.35},
			{"pos": Vector3(-2.4, 0.0, 0.4),  "anim": "Action", "yaw": 24.0,  "t": 0.42}, # Mage casting staff!
			{"pos": Vector3( 2.3, 0.0, 0.5),  "anim": "Dance",  "yaw": -18.0, "t": 0.15}, # Rogue dancing!
			{"pos": Vector3(-4.2, 0.0, 1.4),  "anim": "Action", "yaw": 28.0,  "t": 0.25}, # Bard strumming lute!
			{"pos": Vector3( 1.2, 0.0, -1.2), "anim": "Cheer",  "yaw": -10.0, "t": 0.40}, # Cat-Ear Alchemist cheering!
			{"pos": Vector3(-1.8, 0.0, -1.3), "anim": "Action", "yaw": 16.0,  "t": 0.38}, # Paladin sword flourish!
			{"pos": Vector3( 4.1, 0.0, 1.5),  "anim": "Dance",  "yaw": -28.0, "t": 0.62},
			{"pos": Vector3(-5.1, 0.0, -0.6), "anim": "Sit",    "yaw": 35.0,  "t": 0.50},
			{"pos": Vector3( 5.0, 0.0, -0.5), "anim": "Wave",   "yaw": -35.0, "t": 0.30},
			{"pos": Vector3( 0.0, 0.0, 2.5),  "anim": "Cheer",  "yaw": 4.0,   "t": 0.42},
		]
		for i in range(mini(lobby.actors.size(), showcase_spots.size())):
			var sp: Dictionary = showcase_spots[i]
			lobby.actors[i].position = sp["pos"]
			lobby.actors[i].set_showcase_pose(sp["anim"], sp["yaw"], sp["t"])
		lobby.actors[0].trigger_wave_and_chat("Blender 3D 奇幻英雄 + 9 套动作！")
		if lobby.actors.size() > 3:
			lobby.actors[3].trigger_emote("Action", 4.0, "吟游诗人奏响酒馆之夜！")
		if lobby.actors.size() > 4:
			lobby.actors[4].trigger_emote("Cheer", 4.0, "暖木地板+摇曳烛火太有氛围了！")
	await _settle(8)
	await _save_shot("01_modern_tavern_lobby.png")

	# 2. Close-Up 3D Hero Showcase (all 5 Blender classes side-by-side on the warm tapestry rug under golden firelight!)
	if lobby != null:
		var saved_cam_pos := lobby._base_cam_pos
		var saved_cam_rot := lobby.camera.rotation_degrees
		# Line up all 5 Blender hero classes (Paladin, Mage, Rogue, Bard, Alchemist) cleanly centered in frame!
		var lineup: Array = [
			{"pos": Vector3(-2.45, 0.0, 1.05), "anim": "Action", "yaw": 16.0,  "t": 0.42}, # Paladin sword/shield
			{"pos": Vector3(-1.22, 0.0, 0.92), "anim": "Action", "yaw": 8.0,   "t": 0.42}, # Mage glowing arcane staff
			{"pos": Vector3( 0.00, 0.0, 0.85), "anim": "Dance",  "yaw": 0.0,   "t": 0.14}, # Rogue twin daggers (eyes clear!)
			{"pos": Vector3( 1.22, 0.0, 0.92), "anim": "Action", "yaw": -10.0, "t": 0.25}, # Bard strumming wooden lute
			{"pos": Vector3( 2.45, 0.0, 1.05), "anim": "Cheer",  "yaw": -16.0, "t": 0.42}, # Cat-Ear Alchemist potion
		]
		for i in range(5):
			if i < lobby.actors.size():
				lobby.actors[i].position = lineup[i]["pos"]
				lobby.actors[i].set_showcase_pose(lineup[i]["anim"], lineup[i]["yaw"], lineup[i]["t"])
		# Push other 5 actors further back so the 5 hero classes shine cleanly!
		for i in range(5, lobby.actors.size()):
			lobby.actors[i].position = Vector3(-4.5 + (i - 5) * 2.2, 0.0, -1.6)
		lobby._base_cam_pos = Vector3(0.0, 3.05, 6.95)
		lobby.camera.position = lobby._base_cam_pos
		lobby.camera.rotation_degrees = Vector3(-16.0, 0.0, 0.0)
		lobby.cam_attrs.dof_blur_near_enabled = false
		lobby.cam_attrs.dof_blur_far_enabled = false
		await _settle(10)
		await _save_shot("06_3d_heroes_closeup.png")
		# Restore lobby camera
		lobby._base_cam_pos = saved_cam_pos
		lobby.camera.position = saved_cam_pos
		lobby.camera.rotation_degrees = saved_cam_rot
		lobby.cam_attrs.dof_blur_near_enabled = true
		lobby.cam_attrs.dof_blur_far_enabled = true

	# 3. Spotlight Wardrobe Overlay (F8) with 3D Action Preview buttons
	main_inst._open_wardrobe()
	await _settle(6)
	await _save_shot("02_spotlight_wardrobe.png")
	main_inst._wardrobe_overlay.hide_modal()
	await _settle(4)

	# 4. F4 Grayscale Readability Self-Check
	GlobalPresentationBus.toggle_grayscale()
	await _settle(6)
	await _save_shot("03_grayscale_readability.png")
	GlobalPresentationBus.toggle_grayscale()
	await _settle(4)

	# 5. 《高压霓虹炸弹》 FEVER BLACKOUT
	main_inst.mount_scene(main_inst.NEON_BOMB_SCENE, {
		"online": false,
		"rule_preview_secs": 0.0,
		"duration_secs": 14.5,
	})
	await _settle(18)
	await _save_shot("04_neon_bomb_fever.png")

	# 6. 《10 秒极速博弈站位》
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
