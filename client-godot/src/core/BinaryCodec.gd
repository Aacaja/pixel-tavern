class_name BinaryCodec
extends RefCounted
## Byte-for-byte compatible compact binary codec matching `crates/server_core/src/binary.rs`.
## 10 players @ 20Hz = 124 bytes/snapshot -> ~2.48 KB/s per client on home broadband!

const MSG_C2S_INPUT: int = 0x01
const MSG_S2C_WORLD_SNAPSHOT: int = 0x02
const MSG_PING: int = 0x03
const MSG_PONG: int = 0x04

const FLAG_ONLINE: int = 1 << 0
const FLAG_MVP: int = 1 << 1
const FLAG_HIT_FLASH: int = 1 << 2
const FLAG_ELIMINATED: int = 1 << 3


static func to_fixed_pos(meters: float) -> int:
	if is_nan(meters) or is_inf(meters):
		return 0
	return clampi(int(round(meters * 100.0)), -32000, 32000)


static func from_fixed_pos(fp: int) -> float:
	return float(fp) * 0.01


static func encode_c2s_input(pos: Vector3, facing_dir: int, anim_state: int, held_item_id: int, client_seq: int) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(12)
	buf.encode_u8(0, MSG_C2S_INPUT)
	buf.encode_s16(1, to_fixed_pos(pos.x))
	buf.encode_s16(3, to_fixed_pos(pos.y))
	buf.encode_s16(5, to_fixed_pos(pos.z))
	buf.encode_u8(7, facing_dir & 0xFF)
	buf.encode_u8(8, anim_state & 0xFF)
	buf.encode_u8(9, held_item_id & 0xFF)
	buf.encode_u16(10, client_seq & 0xFFFF)
	return buf


static func decode_s2c_snapshot(bytes: PackedByteArray) -> Dictionary:
	if bytes.size() < 4 or bytes.decode_u8(0) != MSG_S2C_WORLD_SNAPSHOT:
		return {}
	var seq_tick := bytes.decode_u16(1)
	var count := bytes.decode_u8(3)
	if bytes.size() < 4 + count * 12:
		return {}
	var players: Array = []
	for i in range(count):
		var o := 4 + i * 12
		var flags := bytes.decode_u16(o + 10)
		players.append({
			"slot": bytes.decode_u8(o),
			"pos": Vector3(
				from_fixed_pos(bytes.decode_s16(o + 1)),
				from_fixed_pos(bytes.decode_s16(o + 3)),
				from_fixed_pos(bytes.decode_s16(o + 5))
			),
			"facing_dir": bytes.decode_u8(o + 7),
			"anim_state": bytes.decode_u8(o + 8),
			"held_item_id": bytes.decode_u8(o + 9),
			"flags": flags,
			"online": (flags & FLAG_ONLINE) != 0,
			"is_mvp": (flags & FLAG_MVP) != 0,
			"hit_flash": (flags & FLAG_HIT_FLASH) != 0,
		})
	return {"seq_tick": seq_tick, "players": players}


static func encode_ping(client_ts_ms: int) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(9)
	buf.encode_u8(0, MSG_PING)
	buf.encode_u64(1, client_ts_ms)
	return buf


static func decode_pong(bytes: PackedByteArray) -> int:
	if bytes.size() < 9 or bytes.decode_u8(0) != MSG_PONG:
		return -1
	return bytes.decode_u64(1)
