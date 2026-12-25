class_name NetworkTransport
extends RefCounted
## Abstract INetworkTransport Contract (Spec Section 6.2 & QA Redline #5).
## Gameplay & Lobby code NEVER calls WebSocketPeer or TCP directly;
## Stage 1 injects WebSocketDedicatedTransport (Phase 2), Stage 2 injects LocalLoopbackTransport.

signal connected
signal disconnected(reason: String)
signal packet_received(payload: PackedByteArray, is_binary: bool)


func connect_to_endpoint(_endpoint: String, _auth_token: String = "") -> Error:
	return ERR_UNAVAILABLE


func disconnect_from_endpoint() -> void:
	pass


func send_binary(_payload: PackedByteArray) -> Error:
	return ERR_UNAVAILABLE


func send_text(_json_text: String) -> Error:
	return ERR_UNAVAILABLE


func poll() -> void:
	pass


func is_transport_connected() -> bool:
	return false
