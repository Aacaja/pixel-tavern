class_name WebSocketDedicatedTransport
extends NetworkTransport
## Stage 1 Dedicated Server WebSocket Transport (implements abstract `NetworkTransport`).
## Connects cleanly over WS/WSS (works through reverse proxies & home NAT tunnels).
## Includes optional `sim_latency_ms` queue to verify 150-200ms WAN jitter smoothing!

var _peer: WebSocketPeer = null
var _was_open: bool = false
var _connecting: bool = false
var sim_latency_ms: int = 0
var _delayed_rx: Array[Dictionary] = []


func connect_to_endpoint(endpoint: String, _auth_token: String = "") -> Error:
	disconnect_from_endpoint()
	_peer = WebSocketPeer.new()
	_peer.inbound_buffer_size = 131072
	_peer.outbound_buffer_size = 131072
	var url := endpoint.strip_edges()
	if not url.begins_with("ws://") and not url.begins_with("wss://"):
		url = "ws://" + url
	var err := _peer.connect_to_url(url)
	if err == OK:
		_connecting = true
	return err


func disconnect_from_endpoint() -> void:
	if _peer != null:
		var st := _peer.get_ready_state()
		if st == WebSocketPeer.STATE_OPEN or st == WebSocketPeer.STATE_CONNECTING:
			_peer.close(1000, "client_disconnect")
	_peer = null
	_was_open = false
	_connecting = false
	_delayed_rx.clear()


func send_binary(payload: PackedByteArray) -> Error:
	if _peer == null or _peer.get_ready_state() != WebSocketPeer.STATE_OPEN:
		return ERR_CONNECTION_ERROR
	return _peer.send(payload, WebSocketPeer.WRITE_MODE_BINARY)


func send_text(json_text: String) -> Error:
	if _peer == null or _peer.get_ready_state() != WebSocketPeer.STATE_OPEN:
		return ERR_CONNECTION_ERROR
	return _peer.send_text(json_text)


func is_transport_connected() -> bool:
	return _peer != null and _peer.get_ready_state() == WebSocketPeer.STATE_OPEN


func poll() -> void:
	if _peer == null:
		return
	_peer.poll()
	var state := _peer.get_ready_state()
	if state == WebSocketPeer.STATE_OPEN:
		if not _was_open:
			_was_open = true
			_connecting = false
			connected.emit()

		var now_ms := Time.get_ticks_msec()
		while _peer.get_available_packet_count() > 0:
			var pkt := _peer.get_packet()
			var is_bin := not _peer.was_string_packet()
			if sim_latency_ms > 0:
				_delayed_rx.append({
					"deliver_at": now_ms + sim_latency_ms,
					"payload": pkt,
					"is_binary": is_bin,
				})
			else:
				packet_received.emit(pkt, is_bin)

		if not _delayed_rx.is_empty():
			var idx := 0
			while idx < _delayed_rx.size() and _delayed_rx[idx]["deliver_at"] <= now_ms:
				var item := _delayed_rx[idx]
				packet_received.emit(item["payload"], item["is_binary"])
				idx += 1
			if idx > 0:
				_delayed_rx = _delayed_rx.slice(idx)
	elif state == WebSocketPeer.STATE_CLOSING or state == WebSocketPeer.STATE_CLOSED:
		# Always drain any final server Error/Close packets before surfacing disconnect!
		while _peer.get_available_packet_count() > 0:
			var pkt := _peer.get_packet()
			var is_bin := not _peer.was_string_packet()
			packet_received.emit(pkt, is_bin)
		if state == WebSocketPeer.STATE_CLOSED and (_was_open or _connecting):
			var reason := _peer.get_close_reason()
			_was_open = false
			_connecting = false
			_delayed_rx.clear()
			disconnected.emit(reason if not reason.is_empty() else "closed")
