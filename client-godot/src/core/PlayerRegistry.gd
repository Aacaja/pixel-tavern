extends Node
## Persistent Core — Centralized 10-Player Registry (Spec Section 7.1).
## Stores player profiles, unique 10-slot colorblind-safe colors, outfit styles, scores & MVP halo.

signal roster_changed

var _players: Dictionary = {} # slot (int) -> PlayerProfile
var local_slot: int = 0


func seed_greybox_roster() -> void:
	_players.clear()
	var names: Array[String] = [
		"YOU · 店长", "Kira", "Mochi", "Vex", "Sora",
		"Neko", "Taro", "Juno", "Boba", "Zed",
	]
	for i in range(AppConstants.MAX_PLAYERS):
		var p := PlayerProfile.new()
		p.slot = i
		p.player_id = "slot_%02d" % i
		p.display_name = names[i]
		p.primary_color = AppConstants.get_player_color(i)
		p.accent_color = AppConstants.get_player_color((i + 3) % AppConstants.MAX_PLAYERS)
		p.outfit_style = i % 4
		p.score = (10 - i) * 120 + (i * 37) % 90
		p.is_mvp = (i == 0)
		p.is_local = (i == 0)
		p.is_ai = (i != 0)
		_players[i] = p
	local_slot = 0
	roster_changed.emit()


func get_profile(slot: int) -> PlayerProfile:
	return _players.get(slot, null)


func get_all_profiles() -> Array[PlayerProfile]:
	var out: Array[PlayerProfile] = []
	for i in range(AppConstants.MAX_PLAYERS):
		if _players.has(i):
			out.append(_players[i])
	return out


func set_mvp(slot: int) -> void:
	for p in _players.values():
		p.is_mvp = (p.slot == slot)
	roster_changed.emit()
