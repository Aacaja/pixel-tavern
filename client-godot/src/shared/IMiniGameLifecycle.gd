class_name IMiniGameLifecycle
extends Node3D
## Standard Pluggable Scene & Mini-Game Contract (Spec Section 7.1 & QA Redline #5).
## Both `Scene_TavernLobby` and every future `Scene_MiniGame_*` extend this lifecycle cleanly.

signal match_finished(result: Dictionary)


func get_scene_id() -> String:
	return "scene_base"


func get_display_name() -> String:
	return "Base Scene"


func on_load(_player_list: Array, _match_config: Dictionary = {}) -> void:
	pass


func on_rule_preview(_duration_sec: float = 3.0) -> void:
	pass


func on_gameplay_start() -> void:
	pass


func on_gameplay_end() -> Dictionary:
	return {}


func on_cleanup() -> void:
	pass
