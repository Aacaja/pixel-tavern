extends Node
## Persistent Core — NetworkManager (Spec Sections 6.2 & 7.1).
## Owns the active `NetworkTransport` (Stage 1 WebSocket Dedicated Server / Stage 2 Loopback),
## manages room code auth, 20Hz binary movement uploads, RTT heartbeat, auto-reconnect,
## and clean signal dispatch to the active scene.

signal connection_state_changed(is_online: bool, status_text: String)
signal welcome_received(snapshot: Dictionary)
signal full_snapshot_received(snapshot: Dictionary)
signal world_binary_snapshot(seq_tick: int, players: Array)
signal chat_bubble_received(slot: int, display_name: String, text: String)
signal lobby_action_received(ev: Dictionary)
signal dj_updated(dj: Dictionary)
signal toys_updated(toys: Array)
signal vote_updated(vote: Dictionary)
signal scene_transition_received(scene_id: String, game_id: String, rule_preview_secs: float)
signal minigame_state_received(state: Dictionary)
signal match_result_received(result: Dictionary)
signal server_error(code: String, message: String)

var transport: NetworkTransport = null
var is_online: bool = false
var is_authed: bool = false
var rtt_ms: int = 0
var my_slot: int = 0

var endpoint_url: String = "ws://127.0.0.1:7778"
var room_code: String = "PUB01"
var auth_key: String = ""
var player_id: String = ""
var display_name: String = "店长"
var outfit_style: int = 0

var _want_connected: bool = false
var _reconnect_timer: float = 0.0
var _ping_timer: float = 0.0
var _client_seq: int = 0


func _ready() -> void:
	player_id = "p_%08x_%04x" % [randi(), randi() & 0xFFFF]


func set_transport(new_transport: NetworkTransport) -> void:
	if transport != null:
		if transport.connected.is_connected(_on_connected):
			transport.connected.disconnect(_on_connected)
		if transport.disconnected.is_connected(_on_disconnected):
			transport.disconnected.disconnect(_on_disconnected)
		if transport.packet_received.is_connected(_on_packet_received):
			transport.packet_received.disconnect(_on_packet_received)
		transport.disconnect_from_endpoint()
	transport = new_transport
	if transport != null:
		transport.connected.connect(_on_connected)
		transport.disconnected.connect(_on_disconnected)
		transport.packet_received.connect(_on_packet_received)


func connect_dedicated(url: String, code: String, key: String, pname: String, style: int, sim_latency: int = 0) -> Error:
	endpoint_url = url.strip_edges()
	room_code = code.strip_edges().to_upper()
	auth_key = key.strip_edges()
	display_name = pname.strip_edges() if not pname.strip_edges().is_empty() else "酒馆常客"
	outfit_style = style % 5
	_want_connected = true
	_reconnect_timer = 0.0

	var ws := WebSocketDedicatedTransport.new()
	ws.sim_latency_ms = sim_latency
	set_transport(ws)
	connection_state_changed.emit(false, "正在连接专服...")
	return transport.connect_to_endpoint(endpoint_url, auth_key)


func disconnect_dedicated() -> void:
	_want_connected = false
	is_online = false
	is_authed = false
	if transport != null:
		transport.disconnect_from_endpoint()
	connection_state_changed.emit(false, "离线灰盒模式")


## The web game runs on the web server. Only carry over the public host and room.
func firepower_url(endpoint: String, room: String, web_origin: String) -> String:
	var source := web_origin.strip_edges()
	var use_web_origin := not source.is_empty()
	if not use_web_origin:
		source = endpoint.strip_edges()
		if not source.contains("://"):
			source = "ws://" + source
	var address := RegEx.create_from_string(
		r"\A(https?|wss?)://([A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*|\[[0-9a-fA-F:]+\])(?::([0-9]{1,5}))?([/?#].*)?\z"
	).search(source)
	if address == null:
		return ""
	var scheme := address.get_string(1)
	var host := address.get_string(2)
	var port := address.get_string(3)
	if not port.is_empty() and (port.to_int() < 1 or port.to_int() > 65535):
		return ""
	if use_web_origin:
		if scheme not in ["http", "https"] or address.get_string(4) not in ["", "/"]:
			return ""
		source = source.trim_suffix("/")
	elif scheme == "wss":
		source = "https://" + host
	elif scheme == "ws":
		source = "http://" + host + ":7777"
	else:
		return ""
	var url := source + "/?firepower=1"
	if not room.is_empty():
		url += "&room=" + room.uri_encode()
	return url


func send_player_input(pos: Vector3, facing_dir: int, anim_state: int, held_item_id: int = 0) -> void:
	if not is_authed or transport == null:
		return
	_client_seq = (_client_seq + 1) & 0xFFFF
	var bytes := BinaryCodec.encode_c2s_input(pos, facing_dir, anim_state, held_item_id, _client_seq)
	transport.send_binary(bytes)


func send_chat(text: String) -> void:
	if not is_authed or transport == null:
		return
	transport.send_text(JSON.stringify({"type": "Chat", "text": text}))


func send_lobby_action(kind: String, target_x: float = 0.0, target_z: float = 0.0, extra: int = 0) -> void:
	if not is_authed or transport == null:
		return
	transport.send_text(JSON.stringify({
		"type": "LobbyAction",
		"kind": kind,
		"target_x": target_x,
		"target_z": target_z,
		"extra": extra,
	}))


func send_minigame_action(kind: String, x: float = 0.0, z: float = 0.0) -> void:
	if not is_authed or transport == null:
		return
	transport.send_text(JSON.stringify({
		"type": "MiniGameAction",
		"kind": kind,
		"x": x,
		"z": z,
	}))


func send_update_profile(new_name: String, new_style: int) -> void:
	display_name = new_name
	outfit_style = new_style % 5
	if not is_authed or transport == null:
		return
	transport.send_text(JSON.stringify({
		"type": "UpdateProfile",
		"display_name": display_name,
		"outfit_style": outfit_style,
	}))


func _on_connected() -> void:
	is_online = true
	_reconnect_timer = 0.0
	_ping_timer = 0.0
	connection_state_changed.emit(true, "已连接，正在鉴权...")
	transport.send_text(JSON.stringify({
		"type": "Hello",
		"room_code": room_code,
		"auth_key": auth_key,
		"player_id": player_id,
		"display_name": display_name,
		"outfit_style": outfit_style,
	}))


func _on_disconnected(reason: String) -> void:
	is_online = false
	is_authed = false
	if _want_connected and reason != "auth_failed" and reason != "server_full":
		_reconnect_timer = 2.0
		connection_state_changed.emit(false, "连接断开，2 秒后重连...")
	else:
		_want_connected = false
		connection_state_changed.emit(false, "已断开 (%s)" % reason)


func _on_packet_received(payload: PackedByteArray, is_binary: bool) -> void:
	if is_binary:
		if payload.is_empty():
			return
		var tag := payload.decode_u8(0)
		if tag == BinaryCodec.MSG_PONG:
			var sent_ts := BinaryCodec.decode_pong(payload)
			if sent_ts >= 0:
				rtt_ms = maxi(0, Time.get_ticks_msec() - sent_ts)
		elif tag == BinaryCodec.MSG_S2C_WORLD_SNAPSHOT:
			var snap := BinaryCodec.decode_s2c_snapshot(payload)
			if not snap.is_empty():
				world_binary_snapshot.emit(snap["seq_tick"], snap["players"])
		return

	var text := payload.get_string_from_utf8()
	var parsed = JSON.parse_string(text)
	if not (parsed is Dictionary):
		return
	var msg: Dictionary = parsed
	var msg_type: String = str(msg.get("type", ""))
	match msg_type:
		"Welcome":
			is_authed = true
			var snap: Dictionary = msg.get("snapshot", {})
			room_code = str(snap.get("room_code", room_code))
			my_slot = int(snap.get("your_slot", 0))
			connection_state_changed.emit(true, "房间 %s · P%d" % [room_code, my_slot + 1])
			welcome_received.emit(snap)
		"FullSnapshot":
			var snap: Dictionary = msg.get("snapshot", {})
			my_slot = int(snap.get("your_slot", my_slot))
			full_snapshot_received.emit(snap)
		"ChatBubble":
			chat_bubble_received.emit(int(msg.get("slot", 0)), str(msg.get("display_name", "")), str(msg.get("text", "")))
		"LobbyActionEvent":
			lobby_action_received.emit(msg)
		"DjUpdated":
			dj_updated.emit(msg.get("dj", {}))
		"ToysUpdated":
			toys_updated.emit(msg.get("toys", []))
		"VoteUpdated":
			vote_updated.emit(msg.get("vote", {}))
		"SceneTransition":
			scene_transition_received.emit(
				str(msg.get("scene_id", "scene_tavern_lobby")),
				str(msg.get("game_id", "")),
				float(msg.get("rule_preview_secs", 0.0))
			)
		"MiniGameState":
			minigame_state_received.emit(msg.get("state", {}))
		"MatchResult":
			match_result_received.emit(msg)
		"Error":
			var code := str(msg.get("code", "ERR"))
			var message := str(msg.get("message", "未知错误"))
			if code == "AUTH_FAILED" or code == "ROOM_FULL":
				_want_connected = false
			server_error.emit(code, message)


func _process(delta: float) -> void:
	if transport != null:
		transport.poll()

	if is_online and transport != null:
		_ping_timer += delta
		if _ping_timer >= 3.0:
			_ping_timer = 0.0
			transport.send_binary(BinaryCodec.encode_ping(Time.get_ticks_msec()))
	elif _want_connected and _reconnect_timer > 0.0:
		_reconnect_timer -= delta
		if _reconnect_timer <= 0.0 and transport != null:
			connection_state_changed.emit(false, "正在重连专服...")
			transport.connect_to_endpoint(endpoint_url, auth_key)
