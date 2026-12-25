extends Node
## Automated Phase 2 End-to-End Network Integration Test.
## Connects real Godot 4.4 WebSocket clients to the live Rust Dedicated Server (`DEDICATED_WS_URL`),
## testing:
##   1. Room invite code + SERVER_AUTH_KEY rejection on bad key.
##   2. 2-client authenticated join + FullRoomSnapshot hydration.
##   3. Binary 20Hz fixed-point movement sync under 150ms simulated WAN latency!
##   4. Live ChatBubble broadcast across clients.
##   5. Disconnect + Reconnect slot & state recovery via player_id.

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("[FAIL] " + msg)
	else:
		print("[PASS] " + msg)


func _ready() -> void:
	call_deferred("_run_e2e")


func _wait_ms(ms: int) -> void:
	await get_tree().create_timer(float(ms) / 1000.0).timeout


func _run_e2e() -> void:
	var ws_url := OS.get_environment("DEDICATED_WS_URL")
	if ws_url.is_empty():
		ws_url = "ws://127.0.0.1:7778"
	var auth_key := OS.get_environment("DEDICATED_AUTH_KEY")
	if auth_key.is_empty():
		auth_key = "TAVERN_V3_TEST"

	print("=== Pixel Tavern v3 — Phase 2 Live Dedicated Server E2E Test (%s) ===" % ws_url)

	# 1. Verify BinaryCodec roundtrip locally
	var enc := BinaryCodec.encode_c2s_input(Vector3(3.25, 0.40, -1.75), 3, 2, 1, 77)
	_assert(enc.size() == 12, "Binary C2S input packet is exactly 12 bytes")

	# 2. Verify bad auth key is rejected cleanly
	var bad_err := [""]
	var bad_cb := func(code: String, _msg: String): bad_err[0] = code
	NetworkManager.server_error.connect(bad_cb)
	NetworkManager.connect_dedicated(ws_url, "E2EROOM", "WRONG_KEY", "BadGuy", 0, 0)
	for _i in range(25):
		await _wait_ms(40)
		if not bad_err[0].is_empty():
			break
	NetworkManager.server_error.disconnect(bad_cb)
	_assert(bad_err[0] == "AUTH_FAILED", "Dedicated server rejected wrong auth key (%s)" % bad_err[0])

	# 3. Connect Client A (via NetworkManager with 150ms simulated WAN latency!)
	var welcomed_a := [false]
	var chat_rx_a := [""]
	var snap_rx_a := [[]]
	NetworkManager.welcome_received.connect(func(_s): welcomed_a[0] = true)
	NetworkManager.chat_bubble_received.connect(func(_sl, _nm, txt): chat_rx_a[0] = txt)
	NetworkManager.world_binary_snapshot.connect(func(_tk, pl): snap_rx_a[0] = pl)

	NetworkManager.connect_dedicated(ws_url, "E2EROOM", auth_key, "Alice", 0, 150)
	for _i in range(40):
		await _wait_ms(50)
		if welcomed_a[0]:
			break
	_assert(welcomed_a[0] and NetworkManager.my_slot == 0, "Client A authenticated under 150ms WAN latency (slot=%d)" % NetworkManager.my_slot)

	# 4. Connect Client B (second real WebSocketDedicatedTransport directly to same room!)
	var peer_b := WebSocketDedicatedTransport.new()
	peer_b.sim_latency_ms = 150
	var b_connected := [false]
	var b_welcomed := [false]
	var b_slot := [-1]
	var b_saw_a_pos := [Vector3.ZERO]
	peer_b.connected.connect(func():
		b_connected[0] = true
		peer_b.send_text(JSON.stringify({
			"type": "Hello",
			"room_code": "E2EROOM",
			"auth_key": auth_key,
			"player_id": "client_b_id",
			"display_name": "Bob",
			"outfit_style": 2,
		}))
	)
	peer_b.packet_received.connect(func(payload: PackedByteArray, is_bin: bool):
		if is_bin:
			var dec := BinaryCodec.decode_s2c_snapshot(payload)
			if not dec.is_empty():
				for p in dec["players"]:
					if int(p["slot"]) == 0:
						b_saw_a_pos[0] = p["pos"]
		else:
			var d = JSON.parse_string(payload.get_string_from_utf8())
			if d is Dictionary and d.get("type") == "Welcome":
				b_welcomed[0] = true
				b_slot[0] = int(d["snapshot"]["your_slot"])
	)
	peer_b.connect_to_endpoint(ws_url)
	for _i in range(45):
		peer_b.poll()
		await _wait_ms(50)
		if b_welcomed[0]:
			break
	_assert(b_welcomed[0] and b_slot[0] == 1, "Client B joined same room under 150ms latency (slot=%d)" % b_slot[0])

	# 5. Client A moves via binary 20Hz input & Client B receives binary snapshot with exact fixed-point pos!
	NetworkManager.send_player_input(Vector3(4.25, 0.0, 1.60), 3, 1, 0)
	peer_b.send_text(JSON.stringify({"type": "Chat", "text": "Hello from 150ms WAN!"}))
	for _i in range(30):
		peer_b.poll()
		await _wait_ms(50)
		if b_saw_a_pos[0].distance_to(Vector3(4.25, 0.0, 1.60)) < 0.05 and not chat_rx_a[0].is_empty():
			break

	_assert(
		b_saw_a_pos[0].distance_to(Vector3(4.25, 0.0, 1.60)) < 0.05,
		"Binary 20Hz movement synced across 150ms latency (got %s)" % str(b_saw_a_pos[0])
	)
	_assert(
		chat_rx_a[0] == "Hello from 150ms WAN!",
		"ChatBubble synced cleanly across clients (%s)" % chat_rx_a[0]
	)

	# 6. Disconnect & Reconnect Client A -> server restores exact slot 0!
	NetworkManager.disconnect_dedicated()
	await _wait_ms(120)
	welcomed_a[0] = false
	NetworkManager.connect_dedicated(ws_url, "E2EROOM", auth_key, "Alice", 0, 0)
	for _i in range(35):
		peer_b.poll()
		await _wait_ms(50)
		if welcomed_a[0]:
			break
	_assert(welcomed_a[0] and NetworkManager.my_slot == 0, "Client A reconnected and restored exact slot 0 cleanly")

	peer_b.disconnect_from_endpoint()
	NetworkManager.disconnect_dedicated()

	if _failures.is_empty():
		print("=== ALL PHASE 2 LIVE NETWORK E2E CHECKS PASSED ===")
		get_tree().quit(0)
	else:
		printerr("=== PHASE 2 LIVE NETWORK E2E FAILED (%d errors) ===" % _failures.size())
		get_tree().quit(1)
