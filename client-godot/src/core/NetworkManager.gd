extends Node
## Persistent Core — NetworkManager (Spec Sections 6.2 & 7.1).
## Owns the active `NetworkTransport` implementation (offline greybox stub in Phase 1;
## WebSocket Dedicated Server transport injected in Phase 2; LocalLoopback in Stage 2).

signal connection_state_changed(is_online: bool)
signal raw_packet_received(payload: PackedByteArray, is_binary: bool)

var transport: NetworkTransport = null
var room_code: String = ""
var is_online: bool = false


func set_transport(new_transport: NetworkTransport) -> void:
	if transport != null:
		transport.disconnect_from_endpoint()
	transport = new_transport
	if transport != null:
		transport.connected.connect(_on_connected)
		transport.disconnected.connect(_on_disconnected)
		transport.packet_received.connect(_on_packet_received)


func _on_connected() -> void:
	is_online = true
	connection_state_changed.emit(true)


func _on_disconnected(_reason: String) -> void:
	is_online = false
	connection_state_changed.emit(false)


func _on_packet_received(payload: PackedByteArray, is_binary: bool) -> void:
	raw_packet_received.emit(payload, is_binary)


func _process(_delta: float) -> void:
	if transport != null:
		transport.poll()
